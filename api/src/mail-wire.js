import PostalMime from 'postal-mime'

const utf = new TextEncoder()
const text = bytes => new TextDecoder().decode(bytes)
export const b64 = bytes => {
  let s = ''
  for (let i=0;i<bytes.length;i+=8192) s+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(s)
}
const encode = s => b64(utf.encode(s))
export const address = s => typeof s==='string' && s.length<=254 && /^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@(?:[a-z0-9-]+\.)+[a-z]{2,63}$/i.test(s)
const quote = s => '"'+s.replace(/["\\]/g,'\\$&')+'"'
const folders = {inbox:'INBOX',sent:'INBOX.Sent',drafts:'INBOX.Drafts',trash:'INBOX.Trash'}
export class MailFailure extends Error {}
function ensure(ok) { if (!ok) throw new MailFailure('Mail server rejected the request. Check the connection and mailbox settings.') }

async function channel(port, run) {
  const {connect}=await import('cloudflare:sockets')
  const socket=connect({hostname:'jdac.in',port},{secureTransport:'on'})
  const reader=socket.readable.getReader(), writer=socket.writable.getWriter()
  let buf=new Uint8Array(), total=0
  const timer=setTimeout(()=>socket.close().catch(()=>{}),24000)
  async function pull(){
    const {done,value}=await reader.read()
    ensure(!done && (total+=value.length)<12*1024*1024)
    if (!buf.length) {buf=value;return}
    const next=new Uint8Array(buf.length+value.length)
    next.set(buf);next.set(value,buf.length);buf=next
  }
  async function line(){
    while(buf.indexOf(10)<0){ensure(buf.length<65536);await pull()}
    const i=buf.indexOf(10), s=text(buf.subarray(0,i)).replace(/\r$/,'')
    buf=buf.subarray(i+1)
    return s
  }
  async function take(n){
    if(n>8*1024*1024) throw new MailFailure('This message exceeds 8 MB.')
    const bytes=new Uint8Array(n)
    for(let i=0;i<n;){
      if(!buf.length) await pull()
      const count=Math.min(n-i,buf.length)
      bytes.set(buf.subarray(0,count),i);i+=count;buf=buf.subarray(count)
    }
    return bytes
  }
  try{return await run({line,take,send:s=>writer.write(utf.encode(s+'\r\n'))})}
  finally{clearTimeout(timer);reader.releaseLock();writer.releaseLock();await socket.close().catch(()=>{})}
}

export async function imap(account, fn){
  return channel(993,async ({line,take,send})=>{
    ensure(/^\* OK/i.test(await line()))
    let num=0
    async function command(cmd,literal){
      const tag='T'+(++num), rows=[], blocks=[]
      await send(tag+' '+cmd)
      for(;;){
        const s=await line()
        if(s.startsWith(tag+' ')){ensure(s.startsWith(tag+' OK'));return {rows,blocks}}
        if(s.startsWith('+')){ensure(literal!=null);await send(literal);literal=null;continue}
        rows.push(s)
        const match=s.match(/\{(\d+)\}$/)
        if(match) blocks.push({head:s,data:await take(Number(match[1]))})
      }
    }
    await command('LOGIN '+quote(account.email)+' '+quote(account.password))
    return fn(command)
  })
}

async function folder(cmd,key){
  ensure(Object.hasOwn(folders,key))
  if(key==='inbox') return 'INBOX'
  const {rows}=await cmd('LIST "" "*"')
  const parsed=rows.map(s=>s.match(/^\* LIST \(([^)]*)\) (?:"."|NIL) "?([^"]+)"?$/i)).filter(Boolean)
  const match=parsed.find(m=>m[1].toLowerCase().split(' ').includes('\\'+key)) ||
    parsed.find(m=>[folders[key].toLowerCase(),key,'inbox/'+key].includes(m[2].toLowerCase()))
  if(!match) throw new MailFailure('Mailbox folder unavailable: '+key)
  return quote(match[2])
}

export async function readBox(cmd,{folder:key,uid,page=0,validity,query='',action,flag}){
  const editing=action==='star'||action==='move'
  const starred=key==='starred'
  if(starred)key='inbox'
  const dest=action==='move'?await folder(cmd,key==='trash'?'inbox':'trash'):null
  let unread
  if(uid==null&&!editing){
    try{
      const status=await cmd('STATUS INBOX (UNSEEN)')
      const value=status.rows.join(' ').match(/\bUNSEEN\s+(\d+)\b/i)
      if(value)unread=Number(value[1])
    }catch{/* Keep the folder usable when STATUS is unavailable. */}
  }
  const {rows}=await cmd((editing||uid!=null?'SELECT ':'EXAMINE ')+await folder(cmd,key))
  let count=Number(rows.join(' ').match(/\* (\d+) EXISTS/i)?.[1]||0)
  const epoch=rows.join(' ').match(/UIDVALIDITY (\d+)/i)?.[1]
  if(uid!=null||editing){
    ensure(epoch && epoch===validity && Number.isSafeInteger(uid) && uid>0)
    if(editing){
      if(dest)await cmd('UID MOVE '+uid+' '+dest)
      else{
        ensure(typeof flag==='boolean')
        await cmd('UID STORE '+uid+(flag?' +':' -')+'FLAGS.SILENT (\\Flagged)')
      }
      return {ok:true}
    }
    const {blocks}=await cmd('UID FETCH '+uid+' (UID BODY.PEEK[])')
    ensure(blocks.length===1)
    const m=await PostalMime.parse(blocks[0].data)
    try{await cmd('UID STORE '+uid+' +FLAGS.SILENT (\\Seen)')}catch{/* opened mail shows as read; keep reading if the server refuses */}
    return {subject:m.subject,from:m.from?.address,to:m.to?.map(a=>a.address).join(', '),cc:(m.cc||[]).map(a=>a.address).join(', '),fromName:m.from?.name||'',date:m.date,html:m.html?String(m.html).slice(0,400000):'',
      text:m.text||'',attachments:m.attachments.map(a=>({name:a.filename||'attachment',data:b64(new Uint8Array(a.content))}))}
  }
  ensure(Number.isSafeInteger(page)&&page>=0)
  ensure(typeof query==='string' && query.length<=120 && !/[\x00-\x1f\x7f]/.test(query))
  let ids
  if(starred||query){
    const {rows:found}=await cmd('UID SEARCH '+(query?'CHARSET UTF-8 ':'')+(starred?'FLAGGED ':'')+(query?'TEXT '+quote(query):''))
    ids=(found.find(x=>/^\* SEARCH\b/i.test(x))||'').split(/\s+/).slice(2).filter(x=>/^[1-9]\d*$/.test(x))
    count=ids.length
  }
  const end=count-page*15
  if(end<=0)return {items:[],count,unread}
  const range=ids?'UID FETCH '+ids.slice(Math.max(0,end-15),end).join(','):'FETCH '+Math.max(1,end-14)+':'+end
  const {blocks}=await cmd(range+' (UID FLAGS BODY.PEEK[HEADER.FIELDS (DATE SUBJECT FROM TO)])')
  const items=[]
  for(const block of blocks.reverse()){
    const id=Number(block.head.match(/UID (\d+)/i)?.[1])
    ensure(id && epoch)
    const m=await PostalMime.parse(block.data)
    items.push({uid:id,validity:epoch,subject:m.subject,date:m.date,star:/\\Flagged\b/i.test(block.head),seen:/\\Seen\b/i.test(block.head),contact:key==='inbox'||key==='trash'?m.from?.address:m.to?.[0]?.address,name:(key==='inbox'||key==='trash'?m.from?.name:m.to?.[0]?.name)||''})
  }
  return {items,count,unread}
}

export function compose(from,b){
  // 23 Dec: several To and Cc addresses (comma separated), like any mail app
  const list=v=>String(v||'').split(/[,;]/).map(x=>x.trim()).filter(Boolean)
  const toL=list(b.to),ccL=list(b.cc),to=toL.join(', '),cc=ccL.join(', ')
  ensure(toL.length>=1&&toL.length+ccL.length<=20&&[...toL,...ccL].every(address))
  ensure(address(from)&&typeof b.subject==='string'&&b.subject.length<=180&&!/[\r\n]/.test(b.subject))
  ensure(typeof b.text==='string'&&b.text.length<=150000)
  const id=crypto.randomUUID(), boundary='mail_'+id
  const fold=s=>s.match(/.{1,76}/g)?.join('\r\n')||''
  const subject=(Array.from(b.subject).join('').match(/.{1,14}/gu)||[]).map(s=>'=?UTF-8?B?'+encode(s)+'?=').join('\r\n ')
  const lines=['From: '+from,'To: '+to,...(cc?['Cc: '+cc]:[]),'Subject: '+subject,'Date: '+new Date().toUTCString(),
    'Message-ID: <'+id+'@jdac.in>','MIME-Version: 1.0','Content-Type: multipart/mixed; boundary="'+boundary+'"','',
    '--'+boundary,'Content-Type: text/plain; charset=utf-8','Content-Transfer-Encoding: base64','',fold(encode(b.text))]
  const files=b.attachments?(Array.isArray(b.attachments)?b.attachments:[]):(b.attachment?[b.attachment]:[])
  ensure(files.length<=5&&files.reduce((n,f)=>n+String(f&&f.data||'').length,0)<=4200000)
  for(const f of files){
    const {name,data}=f
    ensure(typeof data==='string' && data.length<=4200000 && /^[A-Za-z0-9+/]*={0,2}$/.test(data))
    lines.push('--'+boundary,'Content-Type: application/octet-stream','Content-Disposition: attachment; filename="'+String(name).replace(/[^a-zA-Z0-9_. -]/g,'_').slice(0,100)+'"','Content-Transfer-Encoding: base64','',fold(data))
  }
  lines.push('--'+boundary+'--','')
  return {to,rcpt:[...new Set([...toL,...ccL])],raw:lines.join('\r\n')}
}

export async function smtp(account,message){
  return channel(465,async({line,send})=>{
    async function expect(code){
      for(;;){const s=await line();ensure(+s.slice(0,3)===code);if(s[3]!=='-')return}
    }
    await expect(220);await send('EHLO jdac.in');await expect(250)
    await send('AUTH LOGIN');await expect(334)
    await send(encode(account.email));await expect(334)
    await send(encode(account.password));await expect(235)
    if(!message)return
    await send('MAIL FROM:<'+account.email+'>');await expect(250)
    for(const r of message.rcpt||[message.to]){await send('RCPT TO:<'+r+'>');await expect(250)}
    await send('DATA');await expect(354)
    await send(message.raw.replace(/^\./gm,'..')+'.');await expect(250)
  })
}
export async function append(cmd,key,raw){
  const path=await folder(cmd,key)
  await cmd('APPEND '+path+' ('+(key==='drafts'?'\\Draft':'\\Seen')+') {'+utf.encode(raw).length+'}',raw)
}
