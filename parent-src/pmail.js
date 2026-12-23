/* ===================== PHONE MAIL v3 — the real company mailbox (23 Dec) =====================
   On a phone the Mail tab now opens the signed-in company mailbox (e.g. darshan@jdac.in), the same one
   the web panel uses, instead of the in-app Tracker messages. Gmail-like: search · folders drawer ·
   list · full-screen reader · full-screen compose with a proper To/Cc box (suggestions only while
   typing, chips, Backspace removes). Tracker messages stay one tap away in the drawer. */
const PM={root:null,f:'inbox',q:'',items:[],count:0,page:0,unread:0,busy:false,err:'',cache:{},seq:0,cur:null,t:0};
const pmOn=()=>{try{return isMob()&&!S.pmOld&&window.jdMail&&jdMail.acc()&&jdMail.acc().email}catch(e){return false}};
const pmBox=()=>((window.jdMail&&jdMail.acc())||{}).email||'';
const PMF={inbox:['Inbox','mail'],starred:['Starred','star'],sent:['Sent','send'],drafts:['Drafts','doc'],trash:['Trash','trash']};
const pmWhen=d=>{const x=new Date(d);if(isNaN(x))return '';const n=new Date();if(x.toDateString()===n.toDateString())return x.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});return x.toLocaleDateString('en-GB',x.getFullYear()===n.getFullYear()?{day:'numeric',month:'short'}:{day:'numeric',month:'short',year:'2-digit'})};
const pmName=(name,addr)=>{if(name)return name;const a=String(addr||'');const st=(typeof STAFF!=='undefined'?STAFF:[]).find(k=>MADDR(k)===a.toLowerCase());if(st)return nmF(st);return a.split('@')[0]||'Unknown'};

/* contacts for the To box: the team + everyone seen in the mailbox */
const pmCt=()=>{const m=new Map();try{(STAFF||[]).forEach(k=>m.set(MADDR(k),{e:MADDR(k),n:nmF(k)||k}))}catch(e){}
 try{(JSON.parse(localStorage.getItem('pm_ct')||'[]')).forEach(c=>{if(c&&c.e&&!m.has(c.e))m.set(c.e,c)})}catch(e){}return [...m.values()]};
const pmLearn=list=>{try{const old=JSON.parse(localStorage.getItem('pm_ct')||'[]'),m=new Map(old.map(c=>[c.e,c]));list.forEach(c=>{if(c.e&&/@/.test(c.e))m.set(c.e.toLowerCase(),{e:c.e.toLowerCase(),n:c.n||m.get(c.e.toLowerCase())?.n||''})});localStorage.setItem('pm_ct',JSON.stringify([...m.values()].slice(-400)))}catch(e){}};
const pmEmailOk=s=>/^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$/i.test(s);

function pmEl(){if(PM.root)return PM.root;const r=PM.root=document.createElement('div');r.className='pm';r.addEventListener('click',pmClick);r.addEventListener('input',e=>{if(e.target.id==='pm-q'){clearTimeout(PM.t);PM.t=setTimeout(()=>{PM.q=e.target.value.trim();pmLoad(true)},450)}});
 r.addEventListener('keydown',e=>{if(e.target.id==='pm-q'&&e.key==='Enter'){e.preventDefault();clearTimeout(PM.t);PM.q=e.target.value.trim();e.target.blur();pmLoad(true)}});
 const sc=()=>{if(PM.busy||PM.items.length>=PM.count)return;if(innerHeight+scrollY>document.documentElement.scrollHeight-500){PM.page++;pmLoad(false)}};addEventListener('scroll',()=>{if(r.isConnected)sc()},{passive:true});
 pmPaint();pmLoad(true);setInterval(()=>{if(r.isConnected&&!document.hidden&&!PM.busy&&PM.page===0&&!PM.q&&!document.getElementById('pmr')&&!document.getElementById('pmc'))pmLoad(true,true)},60000);return r}

function pmPaint(){const r=PM.root;if(!r)return;const L=PM.items,qv=PM.q;
 const row=m=>{const n=pmName(m.name,m.contact);return `<button class="pm-row ${m.seen?'':'un'}" data-pm="open" data-uid="${m.uid}">${av(n)}<div class="pm-tx"><div class="pm-1"><b>${h(n)}</b><span>${h(pmWhen(m.date))}</span></div><div class="pm-2">${h(m.subject||'(no subject)')}</div></div><i class="pm-st ${m.star?'on':''}" data-pm="star" data-uid="${m.uid}" role="button" aria-label="Star">${m.star?'★':'☆'}</i></button>`};
 r.innerHTML=`<div class="pm-sb"><button data-pm="drawer" aria-label="Folders">${ic('menu')}</button><input id="pm-q" type="search" value="${h(qv)}" placeholder="Search in mail" enterkeyhint="search" autocomplete="off">${qv?`<button data-pm="qx" aria-label="Clear">×</button>`:`<button data-pm="ref" aria-label="Refresh" class="${PM.busy?'spin':''}">↻</button>`}</div>
 <div class="pm-chips">${Object.entries(PMF).filter(([k])=>k!=='trash').map(([k,[n]])=>`<button class="${PM.f===k?'on':''}" data-pm="f" data-f="${k}">${n}${k==='inbox'&&PM.unread?` <em>${PM.unread}</em>`:''}</button>`).join('')}</div>
 <div class="pm-lab">${qv?`${PM.count} result${PM.count===1?'':'s'} for “${h(qv)}”`:h(PMF[PM.f][0])}<span>${h(pmBox())}</span></div>
 ${PM.err?`<div class="pm-err">${h(PM.err)} <button data-pm="ref">Try again</button></div>`:''}
 <div class="pm-list">${L.map(row).join('')}${!PM.busy&&L.length&&L.length<PM.count?`<button class="pm-more" data-pm="more">Load older mail</button>`:''}${PM.busy?`<div class="pm-load">${L.length?'Loading more…':'Loading mail…'}</div>`:(!L.length&&!PM.err?`<div class="pm-empty">${ic(qv?'search':'mail')}<b>${qv?'No mail found':'Nothing here'}</b></div>`:'')}</div>
 <button class="pm-fab" data-pm="new">${ic('edit')}Compose</button>`;
 if(qv&&document.activeElement&&document.activeElement.id==='pm-q'){}}

async function pmLoad(reset,quiet){const n=++PM.seq;if(reset){PM.page=0;const c=!PM.q&&PM.cache[PM.f];if(c&&!quiet){PM.items=c.items;PM.count=c.count}else if(!quiet){PM.items=[];PM.count=0}}
 PM.busy=true;PM.err='';if(!quiet)pmKeepQ(pmPaint);
 try{const d=await jdMail.req({action:'list',mailbox:pmBox(),folder:PM.f,page:PM.page,query:PM.q});if(n!==PM.seq)return;
  PM.items=PM.page?PM.items.concat(d.items):d.items;PM.count=d.count;if(typeof d.unread==='number'){PM.unread=d.unread;pmBadge()}
  if(!PM.q&&PM.page===0)PM.cache[PM.f]={items:d.items,count:d.count};pmLearn(d.items.map(m=>({e:m.contact,n:m.name})))}
 catch(e){if(n===PM.seq)PM.err=e.message||'Could not load mail'}
 if(n===PM.seq){PM.busy=false;pmKeepQ(pmPaint)}}
/* keep the search box focus and caret while the list repaints */
function pmKeepQ(fn){const a=document.activeElement,f=a&&a.id==='pm-q',p=f?a.selectionStart:0,v=f?a.value:null;fn();if(f){const x=document.getElementById('pm-q');if(x){x.value=v;x.focus();try{x.setSelectionRange(p,p)}catch(e){}}}}
function pmBadge(){document.querySelectorAll('.mctabs [data-t="email"],.mctop3 [data-t="email"]').forEach(b=>{let em=b.querySelector('em');if(!PM.unread){em&&em.remove();return}if(!em){em=document.createElement('em');b.append(em)}em.textContent=PM.unread})}

function pmClick(e){const b=e.target.closest('[data-pm]');if(!b)return;const k=b.dataset.pm;e.stopPropagation();
 if(k==='star'){e.preventDefault();const m=PM.items.find(x=>x.uid==b.dataset.uid);if(m)pmStar(m);return}
 if(k==='open'){const m=PM.items.find(x=>x.uid==b.dataset.uid);if(m)pmOpen(m);return}
 if(k==='f'){PM.f=b.dataset.f;PM.q='';pmLoad(true);scrollTo(0,0);return}
 if(k==='ref'){pmLoad(true);return}
 if(k==='more'){PM.page++;pmLoad(false);return}
 if(k==='qx'){PM.q='';pmLoad(true);return}
 if(k==='new'){pmCompose({});return}
 if(k==='drawer'){pmDrawer();return}}

function pmDrawer(){document.getElementById('pmdr')&&document.getElementById('pmdr').remove();
 document.body.insertAdjacentHTML('beforeend',`<div id="pmdr" class="mg-dr" style="display:block"><nav><div class="mg-drh"><b>JDAC Mail</b><small>${h(pmBox())}</small></div>${Object.entries(PMF).map(([k,[n,i]])=>`<button class="${PM.f===k?'on':''}" data-f="${k}">${ic(i)}<span>${n}</span>${k==='inbox'&&PM.unread?`<em>${PM.unread}</em>`:''}</button>`).join('')}<button data-old="1">${ic('chat')}<span>Tracker messages</span></button><div class="mg-drf">Your company mailbox · only you can see it</div></nav></div>`);
 const d=document.getElementById('pmdr');d.onclick=e=>{const b=e.target.closest('button');if(e.target===d){d.remove();return}if(!b)return;d.remove();if(b.dataset.old){S.pmOld=1;S.mf2='in';render();toast('Tracker messages · open ☰ › Company mail to go back');return}PM.f=b.dataset.f;PM.q='';pmLoad(true);scrollTo(0,0)}}

async function pmStar(m){const was=m.star;m.star=!was;pmPaint();try{await jdMail.req({action:'star',mailbox:pmBox(),folder:PM.f==='starred'?'inbox':PM.f,uid:m.uid,validity:m.validity,flag:!was});delete PM.cache.starred}catch(e){m.star=was;pmPaint();toast(e.message||'Could not star')}}

/* ---------- reader ---------- */
async function pmOpen(m){if(!m.seen&&PM.f==='inbox'&&PM.unread){PM.unread--;pmBadge()}m.seen=true;pmPaint();const id='pmr';document.getElementById(id)&&document.getElementById(id).remove();
 const fold=PM.f==='starred'?'inbox':PM.f;
 document.body.insertAdjacentHTML('beforeend',`<div id="${id}" class="pm-full"><div class="pm-bar"><button data-x="back" aria-label="Back">${ic('back')}</button><span class="sp"></span><button data-x="star" aria-label="Star" class="pm-bst ${m.star?'on':''}">${m.star?'★':'☆'}</button><button data-x="del" aria-label="${PM.f==='trash'?'Restore':'Delete'}">${ic(PM.f==='trash'?'reply':'trash')}</button></div><div class="pm-rd"><h1>${h(m.subject||'(no subject)')}</h1><div class="pm-load">Opening…</div></div></div>`);
 const w=document.getElementById(id);history.pushState({pm:1},'');
 w.onclick=async e=>{const b=e.target.closest('[data-x]');if(!b)return;const x=b.dataset.x;
  if(x==='back'){pmClose(id);return}
  if(x==='star'){await pmStar(m);b.textContent=m.star?'★':'☆';b.classList.toggle('on',m.star);return}
  if(x==='del'){b.disabled=true;try{await jdMail.req({action:'move',mailbox:pmBox(),folder:fold,uid:m.uid,validity:m.validity});PM.items=PM.items.filter(i=>i!==m);PM.count--;PM.cache={};pmPaint();pmClose(id);toast(PM.f==='trash'?'Moved back to Inbox':'Moved to Trash')}catch(er){b.disabled=false;toast(er.message)}return}
  if(x==='att'){const a=(w._msg.attachments||[])[+b.dataset.i];if(!a)return;const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(a.data),c=>c.charCodeAt(0))],{type:'application/octet-stream'}));l.download=String(a.name).replace(/[\\/]/g,'_');document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(l.href),60000);return}
  const g=w._msg;if(!g)return;pmFrom(x==='all'?'all':x==='fwd'?'forward':'reply',g)};
 try{const g=await jdMail.req({action:'open',mailbox:pmBox(),folder:fold,uid:m.uid,validity:m.validity});if(!w.isConnected)return;w._msg=g;
  const nm2=pmName(g.fromName||m.name,g.from),meL=pmBox().toLowerCase(),toTxt=String(g.to||'').split(',').map(s=>s.trim()).filter(Boolean).map(s=>s.toLowerCase()===meL?'me':pmName('',s)).join(', ');
  const body=g.html?`<iframe class="pm-html" sandbox="allow-popups allow-popups-to-escape-sandbox" srcdoc="${h('<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><base target="_blank"><style>body{margin:0;font:15px/1.5 -apple-system,Roboto,Arial,sans-serif;color:#1f2937;overflow-wrap:anywhere}img{max-width:100%;height:auto}table{max-width:100%!important}</style>'+g.html)}"></iframe>`:`<div class="pm-txt">${h(g.text||'(no text)')}</div>`;
  const att=(g.attachments||[]).map((a,i)=>`<button class="pm-att" data-x="att" data-i="${i}">${ic('clip')}<span>${h(a.name)}</span><small>${Math.max(1,Math.round(a.data.length*.75/1024))} KB</small></button>`).join('');
  w.querySelector('.pm-rd').innerHTML=`<h1>${h(g.subject||'(no subject)')}</h1><div class="pm-from">${av(nm2)}<div><b>${h(nm2)}</b> <small>${h(pmWhen(g.date||m.date))}</small><div class="pm-to">${h(g.from||'')}<br>to ${h(toTxt)}${g.cc?` · cc ${h(g.cc)}`:''}</div></div></div>${body}${att?`<div class="pm-atts">${att}</div>`:''}<div class="pm-acts"><button data-x="reply">${ic('reply')}Reply</button>${String(g.to||'').includes(',')||g.cc?`<button data-x="all">${ic('reply')}Reply all</button>`:''}<button data-x="fwd">${ic('send')}Forward</button></div>`;
  const fr=w.querySelector('.pm-html');if(fr)fr.onload=()=>{try{fr.style.height=(fr.contentDocument.documentElement.scrollHeight+20)+'px'}catch(e){fr.style.height='70vh'}};
  if(fr)setTimeout(()=>{if(fr.style.height==='')fr.style.height='70vh'},1500);}
 catch(e){const r=w.querySelector('.pm-rd');if(r)r.innerHTML+=`<div class="pm-err">${h(e.message||'Could not open')}</div>`}}

/* reply / reply all / forward text, shared by the phone reader and the web mailbox */
function pmFrom(mode,g){g=g||{};const q=`\n\n— On ${g.date?new Date(g.date).toLocaleString('en-IN'):''}, ${g.from||''} wrote:\n`+(g.text||'').split('\n').map(l=>'> '+l).join('\n');
 const re=s=>/^re:/i.test(s||'')?s:'Re: '+(s||''),me=pmBox().toLowerCase();
 if(mode==='reply')return pmCompose({to:[g.from],subject:re(g.subject),text:q});
 if(mode==='all'){const all=[g.from,...String(g.to||'').split(','),...String(g.cc||'').split(',')].map(s=>s.trim().toLowerCase()).filter(s=>s&&s!==me);return pmCompose({to:[all[0]],cc:[...new Set(all.slice(1))],subject:re(g.subject),text:q})}
 if(mode==='forward')return pmCompose({subject:(/^fwd?:/i.test(g.subject||'')?'':'Fwd: ')+(g.subject||''),text:`\n\n---------- Forwarded message ----------\nFrom: ${g.from||''}\nDate: ${g.date||''}\nSubject: ${g.subject||''}\nTo: ${g.to||''}\n\n${g.text||''}`,att:g.attachments});
 if(mode==='draft')return pmCompose({to:String(g.to||'').split(',').map(s=>s.trim()).filter(Boolean),subject:g.subject||'',text:g.text||''});
 return pmCompose({})}
window.pmComposeFrom=(mode,msg)=>pmFrom(mode,msg);
function pmClose(id){const w=document.getElementById(id);if(w)w.remove();if(history.state&&history.state.pm){PM.skip=1;history.back()}}
addEventListener('popstate',()=>{if(PM.skip){PM.skip=0;return}const c=document.getElementById('pmc'),r=document.getElementById('pmr');if(c){c.remove();return}if(r)r.remove()});

/* ---------- compose ---------- */
function pmCompose(o){document.getElementById('pmc')&&document.getElementById('pmc').remove();const files=(o.att||[]).map(a=>({name:a.name,data:a.data}));
 document.body.insertAdjacentHTML('beforeend',`<div id="pmc" class="pm-full pm-cmp"><div class="pm-bar"><button data-x="close" aria-label="Close">${ic('back')}</button><b>${o.subject&&/^re:/i.test(o.subject)?'Reply':o.subject&&/^fwd?:/i.test(o.subject)?'Forward':'New email'}</b><span class="sp"></span><label class="pm-ib" aria-label="Attach">${ic('clip')}<input type="file" multiple hidden data-x="file"></label><button data-x="send" class="pm-snd" aria-label="Send">${ic('send')}</button></div>
 <div class="pm-f"><span>From</span><div class="pm-fromv">${h(pmBox())}</div></div>
 <div class="pm-f pm-rc" data-k="to"><span>To</span><div class="pm-chipsbox"></div><button class="pm-ccb" data-x="cc">Cc</button></div>
 <div class="pm-f pm-rc" data-k="cc" ${o.cc&&o.cc.length?'':'hidden'}><span>Cc</span><div class="pm-chipsbox"></div></div>
 <div class="pm-sug" hidden></div>
 <div class="pm-f"><input id="pmc-s" placeholder="Subject" value="${h(o.subject||'')}" maxlength="180" autocomplete="off"></div>
 <div class="pm-files"></div>
 <textarea id="pmc-b" placeholder="Compose email">${h(o.text||'')}</textarea><div class="pm-note" role="status"></div></div>`);
 const w=document.getElementById('pmc'),R={to:[...(o.to||[])].filter(Boolean),cc:[...(o.cc||[])].filter(Boolean)},sug=w.querySelector('.pm-sug'),note=w.querySelector('.pm-note');history.pushState({pm:1},'');
 let act=null,hi=0,hits=[];
 const box=k=>w.querySelector(`.pm-rc[data-k="${k}"] .pm-chipsbox`);
 const draw=k=>{const b=box(k),inp=b.querySelector('input'),val=inp?inp.value:'';b.innerHTML=R[k].map((e,i)=>{const c=pmCt().find(x=>x.e===e.toLowerCase());return `<span class="pm-chip ${pmEmailOk(e)?'':'bad'}" title="${h(e)}">${h(c&&c.n?c.n:e)}<i data-x="rm" data-k="${k}" data-i="${i}" role="button" aria-label="Remove">×</i></span>`}).join('')+`<input data-k="${k}" type="email" inputmode="email" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next">`;const n=b.querySelector('input');n.value=val;return n};
 const add=(k,s)=>{s=String(s||'').trim().replace(/^<|>$/g,'').replace(/[,;]+$/,'');if(!s)return;if(!R[k].some(x=>x.toLowerCase()===s.toLowerCase()))R[k].push(s)};
 const hide=()=>{sug.hidden=true;sug.innerHTML='';hits=[]};
 const show=inp=>{const t=inp.value.trim().toLowerCase();if(!t){hide();return}const used=new Set([...R.to,...R.cc].map(x=>x.toLowerCase()));
  hits=pmCt().filter(c=>!used.has(c.e)&&(c.e.startsWith(t)||(c.n||'').toLowerCase().split(/\s+/).some(w2=>w2.startsWith(t))||(c.n||'').toLowerCase().startsWith(t))).slice(0,6);
  if(!hits.length){hide();return}hi=0;const row=inp.closest('.pm-rc');row.after(sug);
  sug.innerHTML=hits.map((c,i)=>`<button data-x="pick" data-i="${i}" class="${i===hi?'on':''}">${av(c.n||c.e)}<div><b>${h(c.n||c.e.split('@')[0])}</b><small>${h(c.e)}</small></div></button>`).join('');sug.hidden=false};
 const commit=inp=>{const k=inp.dataset.k,v=inp.value.trim();if(!v)return false;v.split(/[,;\s]+/).forEach(s=>add(k,s));inp.value='';hide();const n=draw(k);n.focus();return true};
 const pick=i=>{const c=hits[i];if(!c||!act)return;const k=act.dataset.k;add(k,c.e);act.value='';hide();act=draw(k);act.focus()};
 ['to','cc'].forEach(draw);
 w.addEventListener('input',e=>{const t=e.target;if(t.matches('.pm-chipsbox input')){act=t;if(/[,;]\s*$/.test(t.value)){commit(t);return}show(t)}});
 w.addEventListener('focusin',e=>{if(e.target.matches('.pm-chipsbox input'))act=e.target});
 /* leaving the To/Cc box turns typed text into a chip, without pulling the cursor back */
 w.addEventListener('focusout',e=>{const t=e.target;if(!t.matches('.pm-chipsbox input'))return;if(e.relatedTarget&&sug.contains(e.relatedTarget))return;setTimeout(()=>{if(sug.contains(document.activeElement))return;const k=t.dataset.k;if(t.isConnected&&t.value.trim()){t.value.split(/[,;\s]+/).forEach(x=>add(k,x));t.value='';draw(k)}hide()},150)});
 w.addEventListener('keydown',e=>{const t=e.target;if(!t.matches('.pm-chipsbox input'))return;const k=t.dataset.k;
  if(!sug.hidden&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();hi=(hi+(e.key==='ArrowDown'?1:hits.length-1))%hits.length;sug.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',i===hi));return}
  if(e.key==='Enter'||e.key==='Tab'){if(!sug.hidden&&hits.length){e.preventDefault();pick(hi);return}if(t.value.trim()){e.preventDefault();commit(t);return}if(e.key==='Enter'){e.preventDefault();w.querySelector('#pmc-s').focus()}return}
  if(e.key==='Backspace'&&!t.value&&R[k].length){e.preventDefault();R[k].pop();draw(k).focus();hide()}});
 w.addEventListener('mousedown',e=>{if(e.target.closest('.pm-sug'))e.preventDefault()});
 w.addEventListener('click',async e=>{const b=e.target.closest('[data-x]');if(!b){const rc=e.target.closest('.pm-rc');if(rc){const i=rc.querySelector('.pm-chipsbox input');i&&i.focus()}return}const x=b.dataset.x;
  if(x==='pick'){pick(+b.dataset.i);return}
  if(x==='rm'){R[b.dataset.k].splice(+b.dataset.i,1);draw(b.dataset.k).focus();return}
  if(x==='cc'){const r=w.querySelector('.pm-rc[data-k="cc"]');r.hidden=false;b.remove();r.querySelector('input').focus();return}
  if(x==='close'){if(w.querySelector('#pmc-b').value.trim()!==(o.text||'').trim())pmSend('draft',true);pmClose('pmc');return}
  if(x==='rmf'){files.splice(+b.dataset.i,1);drawF();return}
  if(x==='send'){pmSend('send')}});
 w.querySelector('[data-x="file"]').onchange=async e=>{for(const f of e.target.files){const tot=files.reduce((n,a)=>n+a.data.length*.75,0)+f.size;if(files.length>=5||tot>3*1024*1024){toast('Up to 5 files, 3 MB in all');break}const a=new Uint8Array(await f.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));files.push({name:f.name,data:btoa(s)})}e.target.value='';drawF()};
 const drawF=()=>{w.querySelector('.pm-files').innerHTML=files.map((f,i)=>`<span class="pm-fl">${ic('clip')}<span>${h(f.name)}</span><small>${Math.max(1,Math.round(f.data.length*.75/1024))} KB</small><i data-x="rmf" data-i="${i}" role="button" aria-label="Remove">×</i></span>`).join('')};drawF();
 async function pmSend(action,silent){['to','cc'].forEach(k=>{const i=box(k).querySelector('input');if(i&&i.value.trim()){i.value.split(/[,;\s]+/).forEach(s=>add(k,s));i.value=''}});
  if(action==='send'){const bad=[...R.to,...R.cc].filter(s=>!pmEmailOk(s));if(!R.to.length){note.textContent='Add at least one recipient';draw('to').focus();return}if(bad.length){note.textContent='Check this address: '+bad[0];['to','cc'].forEach(draw);return}}
  if(action==='draft'&&!R.to.filter(pmEmailOk).length){return}
  const sb=w.querySelector('.pm-snd');if(sb)sb.disabled=true;if(!silent)note.textContent='Sending…';
  const subject=w.querySelector('#pmc-s').value.replace(/[\r\n]+/g,' ').slice(0,180),text=w.querySelector('#pmc-b').value;
  const job=jdMail.req({action,mailbox:pmBox(),to:R.to.filter(pmEmailOk).join(', '),cc:R.cc.filter(pmEmailOk).join(', '),subject,text,attachments:files});
  if(silent){job.then(()=>toast('Saved to Drafts')).catch(()=>{});return}
  try{const r=await job;pmLearn([...R.to,...R.cc].map(e=>({e})));delete PM.cache.sent;pmClose('pmc');toast(r&&r.warning?'Sent · '+r.warning:'Sent ✓')}
  catch(er){if(sb)sb.disabled=false;note.textContent=(er.message||'Could not send')+' — check Sent before trying again.'}}
 setTimeout(()=>{const f=R.to.length?w.querySelector('#pmc-b'):box('to').querySelector('input');if(f){f.focus();if(f.id==='pmc-b')try{f.setSelectionRange(0,0)}catch(e){}}},60)}

/* ---------- hook into the phone Mail tab ---------- */
{const _mm=mMail;mMail=function(){if(!pmOn())return _mm.apply(this,arguments);return '<div id="pm-slot"></div>'}}
{const _mt=mTabs;mTabs=function(){const o=_mt.apply(this,arguments);if(!pmOn())return o;return o.replace(/(data-t="email"[^>]*>[\s\S]*?Mail(?:<\/span>)?)<em>\d+<\/em>/,'$1')}}
/* company-mail.js already signs in on every render; on a phone drop its extra nav buttons (Mail lives under Chat) */
const pmInstall=()=>{if(isMob()&&!document.documentElement.classList.contains('inapp'))document.querySelectorAll('.bnav [data-company-mail],nav [data-company-mail]').forEach(b=>b.remove());document.querySelectorAll('.sb-nav [data-company-mail]').forEach(b=>b.classList.toggle('on',S.v==='chat'&&S.chm==='email'))};
new MutationObserver(()=>{pmInstall();const s=document.getElementById('pm-slot');if(s&&!s.contains(PM.root)){s.append(pmEl());pmBadge()}}).observe(document.body,{childList:true,subtree:true});
/* the mailbox status arrives a moment after sign-in: repaint once it does */
{let tries=0;const iv=setInterval(()=>{tries++;if(pmOn()&&S.chm==='email'&&!document.getElementById('pm-slot')&&typeof render==='function')render();if(tries>40||(window.jdMail&&jdMail.acc()))clearInterval(iv)},700)}
/* Tracker messages screen: one tap back to the company mailbox */
{const _mm2=mMail;mMail=function(){const o=_mm2.apply(this,arguments);if(isMob()&&S.pmOld&&window.jdMail&&jdMail.acc()&&jdMail.acc().email)return `<button class="pm-back" data-a="pmBackReal">${ic('mail')}Back to ${h(jdMail.acc().email)}</button>`+o;return o}}
A.pmBackReal=()=>{S.pmOld=0;render()};
/* the Mail button (web sidebar, app nav) opens this same screen: Communication › Mail */
window.jdacOpenMail=()=>{S.v='chat';S.chm='email';S.pmOld=0;S.mid=null;try{closeM()}catch(e){}render();scrollTo(0,0)};
/* the in-app Compose button opens the real compose when the company mailbox is on */
{const _mn=A.mNew;A.mNew=e=>{if(pmOn()&&!(e&&e.dataset&&e.dataset.id))return pmCompose({});return _mn(e)}}

document.head.insertAdjacentHTML('beforeend',`<style>
.pm{padding:0 0 120px}
.pm-sb{display:flex;align-items:center;gap:4px;background:#EDF1F8;border-radius:28px;margin:6px 12px 8px;padding:4px 6px}
.pm-sb button{border:0;background:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:#334;font-size:20px}
.pm-sb button.spin{animation:pmspin 1s linear infinite}@keyframes pmspin{to{transform:rotate(360deg)}}
.pm-sb input{flex:1;border:0;background:none;font:inherit;font-size:16px;padding:8px 4px;min-width:0;outline:0}
.pm-chips{display:flex;gap:8px;overflow-x:auto;padding:2px 12px 6px;scrollbar-width:none}.pm-chips::-webkit-scrollbar{display:none}
.pm-chips button{flex:none;border:1px solid #D7DEE9;background:#fff;border-radius:18px;padding:6px 14px;font:inherit;font-size:14px;color:#334}
.pm-chips button.on{background:#E3ECFF;border-color:#B9CCF5;color:#0B2A6F;font-weight:600}
.pm-chips em{font-style:normal;background:#0B4B7A;color:#fff;border-radius:9px;padding:0 6px;font-size:11px;margin-left:3px}
.pm-lab{display:flex;justify-content:space-between;gap:8px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6B7280;padding:6px 16px 4px}.pm-lab span{text-transform:none;letter-spacing:0;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pm-list{background:#fff}.pm-more{display:block;margin:12px auto;border:1px solid #D7DEE9;background:#fff;border-radius:20px;padding:9px 18px;font:inherit;font-size:14px;color:#0B4B7A;font-weight:600}
.pm-row{display:flex;gap:12px;align-items:center;width:100%;text-align:left;border:0;border-bottom:1px solid #F0F2F5;background:#fff;padding:10px 14px;font:inherit;color:#1f2937}
.pm-row:active{background:#F3F6FB}.pm-row .av{width:38px;height:38px;flex:none;font-size:15px}
.pm-tx{flex:1;min-width:0}.pm-1{display:flex;gap:8px;align-items:baseline}.pm-1 b{flex:1;font-weight:500;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pm-1 span{font-size:12px;color:#6B7280;flex:none}
.pm-2{font-size:14px;color:#4B5563;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:1px}
.pm-row.un .pm-1 b,.pm-row.un .pm-2,.pm-row.un .pm-1 span{font-weight:700;color:#111827}
.pm-st{font-style:normal;font-size:20px;color:#9CA3AF;padding:4px;flex:none}.pm-st.on{color:#F4B400}
.pm-load,.pm-empty{text-align:center;color:#6B7280;padding:28px 0;font-size:14px}.pm-empty{display:grid;gap:6px;justify-items:center;padding:60px 0}
.pm-err{margin:8px 12px;padding:10px 12px;border-radius:10px;background:#FFF5DC;color:#774200;font-size:13px}.pm-err button{border:0;background:none;color:#0B4B7A;font-weight:700;font:inherit}
.pm-fab{position:fixed;right:16px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:44;border:0;background:#C9DBFF;color:#0B2A6F;border-radius:16px;padding:14px 18px;font:inherit;font-size:15px;font-weight:700;display:flex;gap:8px;align-items:center;box-shadow:0 4px 14px rgba(11,42,111,.18)}
.pm-full{position:fixed;inset:0;z-index:9990;background:#fff;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-bottom:env(safe-area-inset-bottom)}
.pm-bar{position:sticky;top:0;z-index:2;background:#fff;display:flex;align-items:center;gap:2px;padding:calc(6px + env(safe-area-inset-top)) 6px 6px;border-bottom:1px solid #F0F2F5}
.pm-bar b{font-size:17px;margin-left:4px}.pm-bar .sp{flex:1}
.pm-bar button,.pm-ib{border:0;background:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:#374151;font-size:20px;cursor:pointer}
.pm-bar button:disabled{opacity:.4}.pm-snd{color:#1A56DB!important}.pm-bst.on{color:#F4B400!important}
.pm-rd{padding:12px 16px 30px}.pm-rd h1{font-size:20px;font-weight:600;line-height:1.3;margin:4px 0 14px;overflow-wrap:anywhere}
.pm-from{display:flex;gap:10px;align-items:flex-start;margin-bottom:14px}.pm-from .av{width:40px;height:40px;flex:none}.pm-from b{font-size:15px}.pm-from small{color:#6B7280;font-size:12px}
.pm-to{font-size:12px;color:#6B7280;overflow-wrap:anywhere;margin-top:2px}
.pm-txt{white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;line-height:1.55;color:#1f2937}
.pm-html{width:100%;border:0;min-height:120px;display:block}
.pm-atts{display:grid;gap:8px;margin-top:16px}.pm-att,.pm-fl{display:flex;align-items:center;gap:8px;border:1px solid #E1E6EE;border-radius:12px;padding:10px 12px;background:#fff;font:inherit;font-size:14px;text-align:left;color:#1f2937}
.pm-att span,.pm-fl span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pm-att small,.pm-fl small{color:#6B7280}.pm-fl i{font-style:normal;font-size:18px;padding:0 4px;color:#6B7280}
.pm-acts{display:flex;gap:10px;margin-top:22px;flex-wrap:wrap}.pm-acts button{flex:1;min-width:100px;display:flex;align-items:center;justify-content:center;gap:6px;border:1px solid #D7DEE9;border-radius:22px;background:#fff;padding:11px 10px;font:inherit;font-size:14px;font-weight:600;color:#1f2937}
.pm-f{display:flex;align-items:center;gap:10px;border-bottom:1px solid #F0F2F5;padding:4px 16px;min-height:52px}
.pm-f[hidden]{display:none}.pm-rc{align-items:flex-start}.pm-rc>span{padding-top:15px}.pm-rc .pm-ccb{margin-top:6px}.pm-f>span{color:#6B7280;font-size:15px;width:44px;flex:none}.pm-fromv{font-size:15px;overflow:hidden;text-overflow:ellipsis}
.pm-f input,#pmc-s{border:0;outline:0;background:none;font:inherit;font-size:16px;padding:10px 0;flex:1;min-width:60px;width:100%}
.pm-chipsbox{flex:1;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 0;min-width:0}
.pm-chipsbox input{flex:1;min-width:90px;padding:6px 0}
.pm-chip{display:inline-flex;align-items:center;gap:4px;background:#EEF2F8;border:1px solid #DCE3EE;border-radius:16px;padding:3px 4px 3px 10px;font-size:14px;max-width:100%}
.pm-chip.bad{background:#FDECEC;border-color:#F5B5B5;color:#9B1C1C}.pm-chip i{font-style:normal;font-size:16px;width:22px;height:22px;display:grid;place-items:center;border-radius:50%;color:#6B7280}
.pm-ccb{border:0;background:none;color:#6B7280;font:inherit;font-size:15px;padding:8px 4px}
.pm-sug{margin:0 12px;border:1px solid #E1E6EE;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.12);background:#fff;overflow:hidden;position:relative;z-index:3}
.pm-sug button{display:flex;gap:10px;align-items:center;width:100%;border:0;background:#fff;padding:9px 12px;text-align:left;font:inherit}
.pm-sug button.on,.pm-sug button:active{background:#EEF4FF}.pm-sug .av{width:32px;height:32px;font-size:13px;flex:none}
.pm-sug b{display:block;font-size:14px;font-weight:600}.pm-sug small{display:block;font-size:12px;color:#6B7280}
.pm-files{display:grid;gap:6px;padding:0 12px}.pm-files:not(:empty){padding:8px 12px}
#pmc-b{display:block;width:100%;min-height:50vh;border:0;outline:0;resize:none;font:inherit;font-size:16px;line-height:1.5;padding:12px 16px;box-sizing:border-box}
.pm-note{padding:0 16px 20px;color:#9B1C1C;font-size:13px}
.pm-back{display:flex;gap:8px;align-items:center;margin:6px 12px;border:1px solid #B9CCF5;background:#E3ECFF;color:#0B2A6F;border-radius:12px;padding:10px 12px;font:inherit;font-size:14px;font-weight:600;width:calc(100% - 24px)}
html.mob .pm~.mcompose{display:none}
/* web: compose opens as a window at the bottom right, like Gmail */
html:not(.mob) #pmc{inset:auto 24px 0 auto;width:min(600px,calc(100vw - 48px));height:min(660px,88vh);border-radius:14px 14px 0 0;box-shadow:0 10px 40px rgba(0,0,0,.28);border:1px solid #DCE3EE}
html:not(.mob) #pmc .pm-bar{background:#F2F6FC;border-radius:14px 14px 0 0;padding:4px 6px}html:not(.mob) #pmc-b{min-height:300px}
</style>`);
