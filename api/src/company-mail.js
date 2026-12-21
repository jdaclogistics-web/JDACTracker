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
  'CREATE TABLE IF NOT EXISTS company_mail(emp INTEGER PRIMARY KEY,email TEXT UNIQUE NOT NULL,iv TEXT NOT NULL,cipher TEXT NOT NULL,enabled INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS company_mail_log(id INTEGER PRIMARY KEY,actor INTEGER,emp INTEGER,action TEXT,at TEXT DEFAULT CURRENT_TIMESTAMP)'
]
export function registerCompanyMail(on,{authUser,json,HttpError},transport=wire){
  const initialized=new WeakSet()
  on('POST','/api/company-mail',async(env,req)=>{
    const me=await authUser(env,req)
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
    const id=b.emp??me.id
    const deny=()=>fail(403,'Mailbox access denied')
    if(!Number.isSafeInteger(id)||(!admin && (id!==me.id || !['status','list','open','star','move','send','draft'].includes(action))))deny()
    const log=op=>q('INSERT INTO company_mail_log(actor,emp,action) VALUES(?,?,?)',me.id,id,op)
    if(action==='status'){
      const own=await q('SELECT email,enabled FROM company_mail WHERE emp=?',me.id).first()
      return respond({admin,ready,email:own?.enabled?own.email:null})
    }
    if(admin && action==='directory'){
      const {results}=await db.prepare('SELECT e.id,e.name,m.email,m.enabled FROM employees e LEFT JOIN company_mail m ON e.id=m.emp WHERE e.active=1 ORDER BY e.name').all()
      return respond({rows:results,adminId:me.id})
    }
    if(admin && action==='activity'){
      const {results}=await db.prepare('SELECT a.name actor,e.name owner,l.action,l.at FROM company_mail_log l JOIN employees a ON a.id=l.actor JOIN employees e ON e.id=l.emp ORDER BY l.id DESC LIMIT 100').all()
      return respond({rows:results})
    }
    if(!await q('SELECT id FROM employees WHERE id=? AND active=1',id).first())deny()
    if(admin && action==='disable'){
      await db.batch([q('UPDATE company_mail SET enabled=0 WHERE emp=?',id),log('disable')])
      return respond({ok:true})
    }
    const row=await q('SELECT * FROM company_mail WHERE emp=?',id).first()
    try{
      if(admin && action==='connect'){
        const email=String(b.email||'').trim().toLowerCase(),password=b.password
        if(!wire.address(email)||!email.endsWith('@jdac.in')||typeof password!=='string'||!password||password.length>256||/[\x00\r\n]/.test(password))fail(400,'Enter a valid @jdac.in mailbox and password')
        if(await q('SELECT emp FROM company_mail WHERE email=? AND emp<>?',email,id).first())fail(409,'Already assigned to another employee')
        await log('verify connection').run()
        await transport.imap({email,password},async cmd=>cmd('EXAMINE INBOX'))
        await transport.smtp({email,password})
        const [iv,cipher]=await vault(env.MAIL_VAULT_KEY,id,email,password)
        await db.batch([q('INSERT INTO company_mail VALUES(?,?,?,?,1) ON CONFLICT(emp) DO UPDATE SET email=excluded.email,iv=excluded.iv,cipher=excluded.cipher,enabled=1',id,email,iv,cipher),log('connect')])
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
