import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {makeD1} from './d1shim.mjs'
import {registerCompanyMail} from '../src/company-mail.js'
import {compose,readBox,append} from '../src/mail-wire.js'
import PostalMime from 'postal-mime'
const DB=makeD1(fileURLToPath(new URL('../schema.sql',import.meta.url)))
const env={DB,MAIL_VAULT_KEY:crypto.getRandomValues(new Uint8Array(32)).toBase64?.()||Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64')}
const roles=['boss','employee','employee','hr','developer']
for(const [i,role] of roles.entries())await DB.prepare("INSERT INTO employees (username,name,pass_hash,role,team) VALUES(?,?,'locked',?,'Office')").bind('usr'+i,'Person '+i,role).run()
class HttpError extends Error {constructor(status,msg){super(msg);this.status=status}}
let handler,actor,delivered
const pw='fake-fixture-☀'
registerCompanyMail((m,p,fn)=>{handler=fn},{authUser:async()=>({id:actor,role:roles[actor-1]}),json:x=>x,HttpError},{
  imap:async(a,f)=>{assert.equal(a.password,pw);return f(async()=>({rows:[]}))},
  smtp:async(a,msg)=>{assert.equal(a.password,pw);if(msg)delivered=msg.raw},
  readBox:async()=>({items:[]}),append:async()=>{}
})
async function call(emp,action,extra={}){
  actor=emp
  return handler(env,new Request('https://test.invalid',{method:'POST',body:JSON.stringify({action,...extra})}))
}
const mailbox='sample@jdac.in',settings={emp:2,email:mailbox,password:pw}
assert.equal((await call(1,'status')).admin,true)
for(const e of [2,3,4,5]){
  assert.equal((await call(e,'status')).admin,false)
  for(const a of ['directory','connect','disable','activity'])await assert.rejects(call(e,a,settings),{status:403})
}
await assert.rejects(call(1,'connect',{...settings,email:'a@other.test'}),{status:400})
await call(1,'connect',settings)
assert.equal((await call(2,'status')).email,mailbox)
assert.equal((await call(3,'status')).email,null)
await assert.rejects(call(1,'connect',{...settings,emp:3}),{status:409})
assert(!JSON.stringify(await DB.prepare('SELECT * FROM company_mail').all()).includes(pw))
assert(!JSON.stringify(await call(1,'directory')).includes('cipher'))
await call(2,'list',{mailbox})
await call(1,'open',{emp:2,mailbox,uid:1})
await assert.rejects(call(3,'list',{mailbox,emp:2}),{status:403})
await assert.rejects(call(2,'list',{mailbox:'another@jdac.in'}),{status:403})
const msg={mailbox,to:'b@example.com',subject:'বাংলা mail',text:'Test body',attachment:{name:'data.txt',data:'YQ=='}}
await call(2,'send',{...msg,from:'spoof@jdac.in'})
const parsed=await PostalMime.parse(delivered)
assert.equal(parsed.from.address,mailbox)
assert.equal(parsed.subject,msg.subject)
assert.equal(parsed.text.trim(),msg.text)
assert.equal(parsed.attachments[0].filename,'data.txt')
assert.throws(()=>compose(mailbox,{...msg,to:'x@example.com\r\nBCC: invalid'}))
await DB.prepare('CREATE TABLE IF NOT EXISTS it_partner_users (id INTEGER PRIMARY KEY,username TEXT,name TEXT,token_version INTEGER,active INTEGER)').run()
await DB.prepare("INSERT INTO it_partner_users(id,username,name,token_version,active) VALUES(2,'partner1','Person 1',1,1),(3,'partner2','Person 1',1,1)").run()
const {signToken}=await import('../src/lib.js')
env.TOKEN_SECRET='test-session-secret'
async function partner(pu,action,extra={},tv=1){
  const token=await signToken({pu,sub:0,tv,exp:Date.now()+60000},env.TOKEN_SECRET)
  return handler(env,new Request('https://test.invalid',{method:'POST',headers:{Authorization:'Bearer '+token},body:JSON.stringify({action,...extra})}))
}
assert.equal((await partner(2,'status')).email,null)
await assert.rejects(partner(2,'directory'),{status:403})
await assert.rejects(partner(2,'status',{},0),{status:401})
await assert.rejects(call(2,'link',{retainer:-2,mailbox}),{status:403})
await call(1,'link',{emp:2,retainer:-2,mailbox})
assert.equal((await partner(2,'status')).email,mailbox)
assert.equal((await partner(3,'status')).email,null)
assert.equal((await call(1,'directory')).rows.find(r=>r.id===-2).owner,2)
await partner(2,'list',{mailbox})
await partner(2,'send',msg)
await assert.rejects(partner(2,'list',{mailbox,emp:1}),{status:403})
await call(1,'connect',{emp:-3,email:'retainer@jdac.in',password:pw})
assert.equal((await partner(3,'status')).email,'retainer@jdac.in')
assert.equal((await call(3,'status')).email,null)
await assert.rejects(call(1,'link',{emp:2,retainer:-3,mailbox}),{status:409})
await call(1,'disable',{emp:2})
assert.equal((await partner(2,'status')).email,null)
await assert.rejects(partner(2,'list',{mailbox}),{status:403})
await call(1,'link',{emp:2,retainer:0})
await DB.prepare('UPDATE it_partner_users SET active=0 WHERE id=3').run()
await assert.rejects(partner(3,'status'),{status:401})
await assert.rejects(call(2,'send',msg),{status:403})
await call(1,'list',{emp:2,mailbox})
const logs=await call(1,'activity')
assert(logs.rows.some(r=>r.action==='open requested'&&r.actor==='Person 0'&&r.owner==='Person 1'))
assert(!JSON.stringify(logs).includes(pw))
const stub=async cmd=>/^(EXAMINE|SELECT) INBOX$/.test(cmd)?{rows:['* 1 EXISTS','* OK [UIDVALIDITY 14]']}:{blocks:[{head:'* 1 FETCH (UID 12 BODY[]',data:new TextEncoder().encode(delivered)}]}
const first=await readBox(stub,{folder:'inbox'})
assert.equal(first.items[0].uid,12)
const opened=await readBox(stub,{folder:'inbox',uid:12,validity:'14'})
assert.equal(opened.attachments[0].data,'YQ==')
await assert.rejects(readBox(stub,{folder:'inbox',uid:12,validity:'16'}))
await append(async cmd=>{if(cmd.startsWith('LIST'))return {rows:['* LIST (\\Sent) "." "INBOX.Sent"']};assert(cmd.startsWith('APPEND "INBOX.Sent"'))},'sent',delivered)
await DB.prepare("UPDATE employees SET role='boss' WHERE id=3").run()
assert.equal((await call(1,'status')).admin,false)
await assert.rejects(call(1,'directory'),{status:403})
{const m2=compose(mailbox,{to:'a@x.com, b@y.com',cc:'c@z.com',subject:'Hi',text:'t',attachments:[{name:'a.txt',data:'YQ=='},{name:'b.txt',data:'Yg=='}]})
assert.deepEqual(m2.rcpt,['a@x.com','b@y.com','c@z.com']);assert(/\r\nCc: c@z.com\r\n/.test(m2.raw));assert.equal((m2.raw.match(/Content-Disposition: attachment/g)||[]).length,2)
assert.throws(()=>compose(mailbox,{to:'a@x.com, bad',subject:'',text:''}))}
console.log('Mail access, encryption, audit, MIME and folder tests passed. No external mail sent.')
