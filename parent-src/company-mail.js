;(() => {
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const icon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>'
  const token=()=>localStorage.getItem('jdac_token')
  let authKey, access, checking, dialog, endpoint, last=0
  async function request(data){
    if(!authKey||token()!==authKey)throw Error('Please reopen Mail')
    const r=await fetch(endpoint+'/api/company-mail',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+authKey},body:JSON.stringify(data)})
    if(token()!==authKey)throw Error('Session changed')
    const result=await r.json()
    if(!r.ok)throw Error(result.error||'Please try again')
    return result
  }
  function install(api){
    endpoint=api
    const key=token()
    if(key!==authKey){
      dialog?.close()
      document.querySelectorAll('[data-company-mail]').forEach(b=>b.remove())
      access=null;authKey=key;last=0
    }
    if(!key)return
    if(!checking && Date.now()-last>60000){
      checking=true;last=Date.now()
      request({action:'status'}).then(a=>{
        if(key!==token())return
        access=a
        if(!a.email&&!a.admin){dialog?.close();document.querySelectorAll('[data-company-mail]').forEach(b=>b.remove())}
        install(api)
      }).catch(()=>{}).finally(()=>{checking=false})
    }
    if(!access?.admin&&!access?.email)return
    if(access.admin){
      document.querySelectorAll('nav [data-company-mail],.sb-nav [data-company-mail],.bnav [data-company-mail]').forEach(b=>b.remove())
      const side=document.querySelector('.mail .mside')
      const phone=document.querySelector('nav.nav [data-tab="chat"].on') && document.getElementById('hout')
      const target=side||phone
      if(target && !document.querySelector('[data-company-mail="inside"]')){
        const btn=document.createElement('button')
        btn.type='button';btn.dataset.companyMail='inside'
        btn.className=side?'btn w':''
        btn.textContent=side?'Company Mail':'Mail'
        btn.onclick=e=>{e.stopPropagation();openMail()}
        if(side)side.prepend(btn)
        else phone.before(btn)
      }
      return
    }
    document.querySelectorAll('.sb-nav [data-v="tasks"],nav.nav [data-tab="tasks"],.bnav [data-v="tasks"]').forEach(task=>{
      if(task.parentNode.querySelector('[data-company-mail]'))return
      const btn=document.createElement('button')
      btn.type='button';btn.title='Mail';btn.dataset.companyMail='true'
      btn.innerHTML=icon+'<span>Mail</span>'
      btn.onclick=e=>{e.stopPropagation();openMail()}
      task.after(btn)
    })
  }
  document.addEventListener('click',e=>{
    if(!access?.admin||authKey!==token())return
    if(!e.target.closest('button[data-a="chm"][data-t="email"],button[data-a="mcTab"][data-t="email"]'))return
    setTimeout(()=>{if(access?.admin&&authKey===token())openMail()},0)
  },true)
  window.installCompanyMail=install
  window.addEventListener('jdac-logout',()=>{dialog?.close();access=null;authKey=null;last=0;document.querySelectorAll('[data-company-mail]').forEach(b=>b.remove())})
  window.addEventListener('storage',e=>{if(e.key==='jdac_token'||!e.key)dialog?.close()})
  function openMail(){
    if(dialog?.open)return
    const d=dialog=document.createElement('dialog')
    d.className='jd-mail'
    d.innerHTML=`<style>
    .jd-mail{width:min(950px,96vw);height:min(740px,92dvh);padding:0;border:none;border-radius:18px;margin:auto;color:#19304d;background:white;font:15px/1.5 system-ui;text-align:left}
    .jd-mail::backdrop{background:#10223b75}
    .jd-mail header,.jd-mail section,.jd-mail .tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
    .jd-mail header{background:#142e57;color:white;padding:15px 20px;position:static}
    .jd-mail section{padding:12px 18px;border-bottom:1px solid #dae3ec;background:#f4f7fc}
    .jd-mail article{padding:18px;overflow-wrap:anywhere}
    .jd-mail button,.jd-mail input,.jd-mail select,.jd-mail textarea{font:inherit;border:1px solid #cdd9e8;border-radius:9px;padding:8px 12px;color:#163257;background:white;max-width:100%;box-sizing:border-box;cursor:pointer}
    .jd-mail button:hover,.jd-mail .primary{background:#1859bc;color:white}
    .jd-mail button:disabled{opacity:.6}
    .jd-mail input,.jd-mail textarea,.jd-mail select{display:block;width:100%;cursor:auto}
    .jd-mail label{display:block;margin:12px 0;font-size:14px}
    .jd-mail .msg{display:grid;width:100%;gap:3px;text-align:left;margin:7px 0}
    .jd-mail small{font-size:13px;color:#52657d}
    .jd-mail pre{white-space:pre-wrap;font:inherit}
    .jd-mail [role=status]:not(:empty){display:block;padding:10px 18px;background:#fff5dc;color:#774200}
    </style><header><strong style="flex:1">Company Mail</strong><button id="exit">Close</button></header>
    <section><button id="own">My Mail</button></section><div role="status"></div><article></article>`
    document.body.append(d);d.showModal()
    const q=s=>d.querySelector(s), area=q('article'),bar=q('section'),notice=q('[role=status]')
    const button=(title,fn,primary=false)=>{
      const el=document.createElement('button');el.type='button';el.textContent=title
      if(primary)el.className='primary'
      el.onclick=fn;return el
    }
    let seq=0, account, current, folder, page, busy=false
    const sessionGuard=setInterval(()=>{if(token()!==authKey)d.close()},1000)
    d.onclose=()=>{clearInterval(sessionGuard);seq++;d.remove();if(dialog===d)dialog=null}
    q('#exit').onclick=()=>d.close()
    function screen(html){
      seq++;area.innerHTML=html;notice.textContent='';d.scrollTop=0
    }
    async function run(data,done){
      if(busy)return
      const n=++seq
      notice.textContent='Connecting…'
      try{
        const result=await request(data)
        if(n!==seq||!d.open)return
        notice.textContent=''
        done(result)
      }catch(e){if(n===seq)notice.textContent=e.message}
    }
    function mine(){
      screen('')
      run({action:'status'},a=>{
        access=a
        if(a.email)box({email:a.email})
        else if(a.admin&&a.ready)directory(true,true)
        else screen(a.ready?'Your mailbox has not been connected. Contact your admin.':'Server setup pending.')
      })
    }
    q('#own').onclick=mine
    function directory(settings,own=false){
      screen('')
      run({action:'directory'},({rows,adminId})=>{
        const choices=settings?rows:rows.filter(r=>r.email)
        screen('<label>Employee<select><option value="">Select employee</option></select></label><div id="config"></div>')
        const pick=q('select')
        choices.forEach(r=>pick.add(new Option(r.name+' · '+(r.email||'Not connected')+(r.email&&!r.enabled?' (access off)':''),r.id)))
        pick.onchange=()=>{
          const r=choices.find(x=>x.id===Number(pick.value)),cfg=q('#config')
          cfg.replaceChildren();notice.textContent=''
          if(!r)return
          if(!settings)return box(r)
          cfg.innerHTML=`<form autocomplete="off"><b>${escape(r.name)}</b> · ${r.email?(r.enabled?'Connected':'Employee access off'):'Not connected'}
          <label>Company email<input type="email" name="email" required value="${escape(r.email||(r.id===adminId?'darshan@jdac.in':''))}" placeholder="name@jdac.in"></label>
          <label>Mailbox password<input type="password" name="password" autocomplete="new-password" required maxlength="256"></label>
          <small>Save verifies both servers and enables Mail. Disabling access keeps the mailbox in cPanel and available to the authorised admin.</small>
          <div class="tools"><button class="primary">Save &amp; Connect</button></div></form>`
          const form=q('form')
          form.onsubmit=e=>{
            e.preventDefault()
            const data=Object.fromEntries(new FormData(form))
            form.elements.password.value=''
            mutate({action:'connect',emp:r.id,...data},'Mailbox connected. Access enabled.')
          }
          if(r.enabled)q('.tools').append(button('Disable employee access',()=>{
            if(confirm('Disable Tracker mail access for '+r.name+'?'))mutate({action:'disable',emp:r.id},'Employee access disabled.')
          }))
        }
        if(own && choices.some(r=>r.id===adminId)){
          pick.value=String(adminId)
          pick.onchange()
        }
      })
    }
    async function mutate(data,message){
      if(busy)return
      busy=true
      const n=++seq
      notice.textContent='Working…'
      d.querySelectorAll('button,select').forEach(x=>x.disabled=true)
      try {
        const result=await request(data)
        if(n===seq)screen('<b>'+escape(result.warning||message)+'</b>')
      }catch(e){notice.textContent=e.message+(data.action==='send'?' Check Sent before retrying.':'')}
      finally{busy=false;d.querySelectorAll('button,select').forEach(x=>x.disabled=false)}
    }
    function box(r){
      account={emp:r.id,mailbox:r.email}
      list('inbox',0)
    }
    function tools(){
      const div=document.createElement('div')
      div.className='tools'
      for(const key of ['inbox','sent','drafts'])div.append(button(key[0].toUpperCase()+key.slice(1),()=>list(key,0),key===folder))
      div.append(button('Compose',()=>write()),button('Refresh',()=>list(folder,page)))
      area.append(div)
    }
    function list(f,p){
      folder=f;page=p
      screen('<b>'+escape(account.mailbox)+'</b>')
      tools()
      run({...account,action:'list',folder,page},({items,count})=>{
        if(!items.length)area.append('No messages')
        for(const item of items){
          const btn=button('',()=>read(item))
          btn.className='msg'
          btn.innerHTML='<small>'+escape(item.contact)+' · '+escape(item.date)+'</small><b>'+escape(item.subject||'(No subject)')+'</b>'
          area.append(btn)
        }
        if(p>0)area.append(button('Newer',()=>list(f,p-1)))
        if((p+1)*15<count)area.append(button('Older',()=>list(f,p+1)))
      })
    }
    function read(item){
      screen('');area.append(button('Back',()=>list(folder,page)))
      run({...account,action:'open',folder,uid:item.uid,validity:item.validity},m=>{
        current=m
        area.insertAdjacentHTML('beforeend',`<h3>${escape(m.subject)}</h3><small>From ${escape(m.from)} · To ${escape(m.to)} · ${escape(m.date)}</small><pre>${escape(m.text)}</pre>`)
        for(const a of m.attachments)area.append(button('Download '+a.name,()=>{
          const link=document.createElement('a')
          link.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(a.data),c=>c.charCodeAt(0))],{type:'application/octet-stream'}))
          link.download=a.name.replace(/[\\/]/g,'_');link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
        }))
        area.append(button('Reply',()=>write('reply')),button('Forward',()=>write('forward')))
        if(folder==='drafts')area.append(button('Edit as new',()=>write('draft')))
      })
    }
    function write(mode){
      const m=mode?current:{},reply=mode==='reply',draft=mode==='draft'
      screen(`<form><b>From ${escape(account.mailbox)}</b>
       <label>To<input required type="email" name="to" placeholder="One recipient"></label>
       <label>Subject<input name="subject" maxlength="180"></label>
       <label>Message<textarea rows="9" name="text" maxlength="150000"></textarea></label>
       <label>Attach one file (up to 3 MB)<input type="file"></label>
       ${mode&&m.attachments.length?'<small>Original attachments are not included. Attach a file again if needed.</small>':''}
       <div class="tools"><button class="primary">Send</button></div></form>`)
      const form=q('form')
      form.elements.to.value=(reply?m.from:draft?m.to:'')||''
      form.elements.subject.value=(reply?'Re: ':mode==='forward'?'Fwd: ':'')+(m.subject||'')
      form.elements.text.value=(mode&&!draft?'\n\n--- '+m.from+' · '+m.date+' ---\n':'')+(m.text||'')
      async function submit(action){
        if(!form.reportValidity())return
        const file=q('[type=file]').files[0],payload={...account,action,...Object.fromEntries(new FormData(form))}
        if(file){
          if(file.size>3*1024*1024){notice.textContent='Choose a file up to 3 MB';return}
          const a=new Uint8Array(await file.arrayBuffer())
          let s=''
          for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192))
          payload.attachment={name:file.name,data:btoa(s)}
        }
        if(!form.isConnected)return
        if(action==='send'&&!confirm('Send from '+payload.mailbox+' to '+payload.to+'?'))return
        await mutate(payload,action==='send'?'Message sent.':'Draft saved.')
      }
      form.onsubmit=e=>{e.preventDefault();submit('send')}
      q('.tools').append(button('Save draft',()=>submit('draft')),button('Cancel',()=>list(folder,page)))
    }
    if(access.admin)bar.append(button('All Employee Mail',()=>directory(false)),button('Mail Settings',()=>directory(true)),button('Activity log',()=>{
      screen('')
      run({action:'activity'},({rows})=>screen(rows.map(r=>'<p>'+escape(r.at)+' UTC · '+escape(r.actor)+' → '+escape(r.owner)+' · '+escape(r.action)+'</p>').join('')||'No activity'))
    }))
    mine()
  }
  if(typeof render==='function' && typeof LV!=='undefined'){
    const original=render
    render=function(){
      const result=original.apply(this,arguments)
      if(LIVE&&LV.ok&&LV.me)install(API)
      else {dialog?.close();access=null;authKey=null;last=0}
      return result
    }
    if(LIVE&&LV.ok&&LV.me)install(API)
  }
})()
