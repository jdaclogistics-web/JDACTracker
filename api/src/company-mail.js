import {verifyToken} from './lib.js'
import * as wire from './mail-wire.js'

const utf=new TextEncoder()
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
async function vault(secret,id,email,pw,stored){
  const key=await crypto.subtle.importKey('raw',decode(secret),'AES-GCM',false,['encrypt','decrypt'])
  const iv=stored?decode(stored.iv):crypto.getRandomValues(new Uint8Array(12))
  const opts={name:'AES-GCM',iv,additionalData:utf.encode('mail:'+id+':'+email)}
  if(stored)return new TextDecoder().decode(await crypto.subtle.decrypt(opts,key,decode(stored.cipher)))
  return [wire.b64(iv),wire.b64(new Uint8Array(await crypto.subtle.encrypt(opts,key,utf.encode(pw))))]
}
const schema=[
  'CREATE TABLE IF NOT EXISTS company_mail_links(retainer INTEGER PRIMARY KEY, owner INTEGER UNIQUE NOT NULL, email TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS company_mail(emp INTEGER PRIMARY KEY,email TEXT UNIQUE NOT NULL,iv TEXT NOT NULL,cipher TEXT NOT NULL,enabled INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS company_mail_log(id INTEGER PRIMARY KEY,actor INTEGER,emp INTEGER,action TEXT,at TEXT DEFAULT CURRENT_TIMESTAMP)'
]
export function registerCompanyMail(on,{authUser,json,HttpError},transport=wire){
  const initialized=new WeakSet()
  on('POST','/api/company-mail',async(env,req)=>{
    // Mail-only identity namespace: positive employee IDs, negative partner login IDs.
    const token=(req.headers.get('Authorization')||'').replace(/^Bearer\s+/i,'')
    const claims=token?await verifyToken(token,env.TOKEN_SECRET).catch(()=>null):null
    let me
    if(claims?.pu){
      if(!Number.isSafeInteger(claims.pu)||claims.pu<1||claims.sub!==0||!(claims.exp>Date.now()))throw new HttpError(401,'Login again')
      const partner=await env.DB.prepare('SELECT id,token_version FROM it_partner_users WHERE active=1 AND id=?').bind(claims.pu).first()
      if(!partner||partner.token_version!==claims.tv)throw new HttpError(401,'Login again')
      me={id:-partner.id,role:'partner'}
    }else me=await authUser(env,req)
    // Only the unique active boss account, never the person selected in the UI.
    const admin=me.role==='boss' && (await env.DB.prepare("SELECT count(*) n FROM employees WHERE role='boss' AND active=1").first()).n===1
    const ready=/^[a-zA-Z0-9+/]{43}=$/.test(env.MAIL_VAULT_KEY||'')
    const respond=data=>json(data,200,{'Cache-Control':'private, no-store'})
    const fail=(status,msg)=>{throw new HttpError(status,msg)}
    if(+req.headers.get('Content-Length')>5000000)fail(413,'Attachment too large')
    const b=await req.json().catch(()=>null)
    if(!b||typeof b!=='object')fail(400,'Invalid request')
    const {action}=b
    if(!ready && action==='status')return respond({admin,ready:false})
    if(!ready)fail(503,'Mail setup is pending')
    const db=env.DB
    if(!initialized.has(db)){
      await db.batch(schema.map(s=>db.prepare(s)))
      initialized.add(db)
    }
    const q=(s,...args)=>db.prepare(s).bind(...args)
    const linked=me.id<0?await q("SELECT l.owner,l.email FROM company_mail_links l JOIN employees e ON e.id=l.owner AND e.active=1 AND e.role<>'boss' JOIN company_mail m ON m.emp=l.owner AND m.email=l.email WHERE l.retainer=?",me.id).first():null
    const ownId=linked?.owner??me.id
    const id=b.emp??ownId
    const deny=()=>fail(403,'Mailbox access denied')
    if(!Number.isSafeInteger(id)||(!admin && (id!==ownId || !['status','list','open','star','move','send','draft'].includes(action))))deny()
    const log=op=>q('INSERT INTO company_mail_log(actor,emp,action) VALUES(?,?,?)',me.id,id,op)
    if(action==='status'){
      const own=await q('SELECT email,enabled FROM company_mail WHERE emp=?',ownId).first()
      return respond({admin,ready,email:own?.enabled?own.email:null})
    }
    if(admin && (action==='directory'||action==='activity')){
      const partners=await db.prepare("SELECT 1 AS present FROM sqlite_master WHERE type='table' AND name='it_partner_users'").first()
      const people="SELECT id,name,active FROM employees WHERE id>0"+(partners?" UNION ALL SELECT -id, name || ' · Retainer (' || username || ')',active FROM it_partner_users WHERE id>0":"")
      if(action==='directory'){
        const {results}=await db.prepare('WITH people AS ('+people+') SELECT e.id,e.name,m.email,m.enabled,l.retainer,r.owner FROM people e LEFT JOIN company_mail m ON e.id=m.emp LEFT JOIN company_mail_links l ON l.owner=e.id LEFT JOIN company_mail_links r ON r.retainer=e.id WHERE e.active=1 ORDER BY e.name').all()
        return respond({rows:results,adminId:me.id})
      }
      const {results}=await db.prepare('WITH people AS ('+people+') SELECT a.name actor,e.name owner,l.action,l.at FROM company_mail_log l JOIN people a ON a.id=l.actor JOIN people e ON e.id=l.emp ORDER BY l.id DESC LIMIT 100').all()
      return respond({rows:results})
    }
    if(!id||!await q(id<0?'SELECT id FROM it_partner_users WHERE id=? AND active=1':'SELECT id FROM employees WHERE id=? AND active=1',Math.abs(id)).first())deny()
    if(admin&&action==='link'){
      const r=b.retainer
      if(id<=0||id===me.id||!Number.isSafeInteger(r)||r>0)deny()
      const auditLink=q('INSERT INTO company_mail_log(actor,emp,action) VALUES(?,?,?)',me.id,id,'retainer login '+r)
      if(!r){
        await db.batch([q('DELETE FROM company_mail_links WHERE owner=?',id),auditLink])
        return respond({ok:true})
      }
      const valid=await q("SELECT m.email FROM company_mail m JOIN employees e ON e.id=m.emp WHERE m.emp=? AND e.role<>'boss' AND m.enabled=1 AND m.email=?",id,b.mailbox).first()
      if(!valid||!await q('SELECT id FROM it_partner_users WHERE active=1 AND id=?',-r).first())deny()
      if(await q('SELECT emp FROM company_mail WHERE emp=? UNION ALL SELECT owner FROM company_mail_links WHERE retainer=? AND owner<>?',r,r,id).first())fail(409,'Retainer already assigned')
      await db.batch([q('INSERT INTO company_mail_links(retainer,owner,email) VALUES(?,?,?) ON CONFLICT(owner) DO UPDATE SET retainer=excluded.retainer,email=excluded.email',r,id,valid.email),auditLink])
      return respond({ok:true})
    }
    if(admin && action==='disable'){
      await db.batch([q('UPDATE company_mail SET enabled=0 WHERE emp=?',id),log('disable')])
      return respond({ok:true})
    }
    const row=await q('SELECT * FROM company_mail WHERE emp=?',id).first()
    try{
      if(admin && action==='connect'){
        if(id<0&&await q('SELECT owner FROM company_mail_links WHERE retainer=?',id).first())fail(409,'Unlink this login from its employee first')
        const email=String(b.email||'').trim().toLowerCase(),password=b.password
        if(!wire.address(email)||!email.endsWith('@jdac.in')||typeof password!=='string'||!password||password.length>256||/[\x00\r\n]/.test(password))fail(400,'Enter a valid @jdac.in mailbox and password')
        if(await q('SELECT emp FROM company_mail WHERE email=? AND emp<>?',email,id).first())fail(409,'Already assigned to another employee')
        await log('verify connection').run()
        await transport.imap({email,password},async cmd=>cmd('EXAMINE INBOX'))
        await transport.smtp({email,password})
        const [iv,cipher]=await vault(env.MAIL_VAULT_KEY,id,email,password)
        await db.batch([q('DELETE FROM company_mail_links WHERE owner=? AND email<>?',id,email),q('INSERT INTO company_mail VALUES(?,?,?,?,1) ON CONFLICT(emp) DO UPDATE SET email=excluded.email,iv=excluded.iv,cipher=excluded.cipher,enabled=1',id,email,iv,cipher),log('connect')])
        return respond({ok:true})
      }
      if(!row || (!admin&&!row.enabled) || row.email!==b.mailbox)deny()
      if(!['list','open','star','move','send','draft'].includes(action))deny()
      await log(action+' requested').run()
      const account={email:row.email,password:await vault(env.MAIL_VAULT_KEY,id,row.email,null,row)}
      if(['list','open','star','move'].includes(action)){
        if(action==='open'&&!b.uid)fail(400,'Message required')
        return respond(await transport.imap(account,cmd=>transport.readBox(cmd,{...b,uid:action==='list'?null:b.uid})))
      }
      const message=wire.compose(row.email,b)
      if(action==='send'){
        await transport.smtp(account,message)
        try{
          await log('sent').run()
          await transport.imap(account,cmd=>transport.append(cmd,'sent',message.raw))
        }catch{return respond({ok:true,warning:'Message accepted by SMTP. Sent copy or log incomplete. Do not resend.'})}
      }else await transport.imap(account,cmd=>transport.append(cmd,'drafts',message.raw))
      return respond({ok:true})
    }catch(e){
      if(e instanceof HttpError)throw e
      fail(502,e instanceof wire.MailFailure?e.message:'Mail connection failed. Check credentials and server availability.')
    }
  })
}
