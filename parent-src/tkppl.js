/* ===================== 9 Dec (Darshan) — people on a task =====================
   • Assignee is multi-select everywhere (task window, list view, phone list): pick 2–3 people; the first stays the
     main assignee, the rest are "working with". The list shows "Swapnil +2"; hover (or long-press) shows all names.
   • The same picker lists people who were only added to the chat (copied). Untick anyone to take them off the task —
     the task then leaves their panel (old assignees are no longer kept on the task silently).
   • @mention in a task's comment box: type @ and pick a name; the tagged people get a phone alert that opens the task.
   • Teams: being given a task never makes anyone a team member. Snehal Z = Accounts, Snehal B = HR. A person sees a
     team in their list when they have a task there, and inside it only their own tasks.
   • Company "General (all companies)" for tasks that are not for one company. */
const tkAss=t=>[t.o,...(t.with||[])].filter((k,i,a)=>k&&a.indexOf(k)===i);
function tkWhoLbl(t){const A0=tkAss(t);return A0.length?nmF(A0[0])+(A0.length>1?' +'+(A0.length-1):''):'—'}
function tkWhoTip(t){const A0=tkAss(t);return A0.length?'Assigned to: '+A0.map(nmF).join(', '):'Nobody yet'}
const tkCanPpl=t=>isAdm()||t.o===S.me||t.by===S.me;
/* ---- the picker ---- */
A.tkPpl=e=>{const t=(D.tasks||[]).find(x=>x.id===(e.dataset.id||S.tkId));if(!t)return;if(!tkCanPpl(t))return toast('Only the person who gave this task can change who is on it');
 const back=!!document.querySelector('#ov .tkw');const ass=tkAss(t),cc=(t.cc||[]).filter(k=>!ass.includes(k));
 const all=(typeof tkAllPeople==='function'?tkAllPeople():STAFF).filter(k=>P[k]);
 const team=new Set(typeof tkTeamPeople==='function'?tkTeamPeople(t.proj):[]);
 const order=[...ass,...all.filter(k=>!ass.includes(k)&&team.has(k)),...all.filter(k=>!ass.includes(k)&&!team.has(k))].filter((k,i,a)=>a.indexOf(k)===i);
 const li=(k,on,nm2)=>`<label class="tkpp-r" data-nm="${h(nmF(k).toLowerCase())}"><input type="checkbox" name="${nm2}" value="${k}" ${on?'checked':''}>${av(nm(k))}<span><b>${h(nmF(k))}</b><small>${h(((P[k]||{}).r||'').split('·')[0].trim())}${team.has(k)?'':' · other team'}</small></span></label>`;
 sheet(`<div class="tkpp" data-id="${t.id}" data-back="${back?1:''}"><h2>Who is doing this task?</h2><p class="mut sm">Tick everyone who works on it. The first ticked person is the main assignee. Untick to take someone off — the task leaves their panel.</p>
  <input class="tkpp-q" placeholder="Search people…" aria-label="Search people" autocomplete="off">
  <div class="tkpp-l">${order.map(k=>li(k,ass.includes(k),'tkppA')).join('')}</div>
  ${cc.length?`<div class="tkpp-h">Only in the chat (can read and reply)</div><div class="tkpp-l">${cc.map(k=>li(k,true,'tkppC')).join('')}</div>`:''}
  <button class="btn w" style="margin-top:12px" data-a="tkPplGo" data-id="${t.id}">Save</button></div>`)};
/* 15 Dec fix: search in "Who is doing this task?" did not narrow the list (typed, pasted or autofilled text). Filter on every
   kind of text change, match name + role, hide with a class that can't be overridden, and hide empty group headings. */
function tkppFilter(inp){const box=inp.closest('.tkpp');if(!box)return;const q=inp.value.trim().toLowerCase();
 box.querySelectorAll('.tkpp-r').forEach(r=>{const t=((r.dataset.nm||'')+' '+r.textContent).toLowerCase();r.classList.toggle('tkpp-x',!!q&&!t.includes(q))});
 box.querySelectorAll('.tkpp-l').forEach(l=>{const any=[...l.querySelectorAll('.tkpp-r')].some(r=>!r.classList.contains('tkpp-x'));l.classList.toggle('tkpp-x',!any);const hd=l.previousElementSibling;if(hd&&hd.classList.contains('tkpp-h'))hd.classList.toggle('tkpp-x',!any)})}
['input','keyup','change','search','compositionend','paste'].forEach(ev=>document.addEventListener(ev,e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('tkpp-q'))setTimeout(()=>tkppFilter(t),0)},true));
document.head.insertAdjacentHTML('beforeend','<style>.tkpp .tkpp-x{display:none!important}</style>');
A.tkPplGo=e=>{const t=(D.tasks||[]).find(x=>x.id===e.dataset.id);if(!t)return;const box=document.querySelector('.tkpp'),back=box&&box.dataset.back;
 const sel=[...document.querySelectorAll('.tkpp input[name=tkppA]:checked')].map(x=>x.value),keepC=[...document.querySelectorAll('.tkpp input[name=tkppC]:checked')].map(x=>x.value);
 if(!sel.length)return toast('Tick at least one person');
 const before=[...new Set([...tkAss(t),...(t.cc||[])])],main=sel.includes(t.o)?t.o:sel[0];
 const oldO=t.o;t.o=main;t.with=sel.filter(k=>k!==main);
 const after=new Set([...sel,...keepC]);t.cc=(t.cc||[]).filter(k=>after.has(k)&&!sel.includes(k));
 const added=sel.filter(k=>!before.includes(k)),gone=before.filter(k=>!after.has(k));
 const lg=o=>{try{tkLog(t,o)}catch(x){}};
 if(oldO!==main)lg({k:'ev',e:'own',t:'Main assignee → '+nmF(main)});
 if(added.length)lg({k:'ev',e:'cc',t:'added '+added.map(nmF).join(', ')});
 if(gone.length)lg({k:'ev',e:'cc',t:'removed '+gone.map(nmF).join(', ')});
 (t.check||[]).forEach(c=>{if(c.o&&gone.includes(c.o))c.o=main});
 save();toast(sel.length>1?'Assigned to '+sel.map(nmF).join(', '):'Assigned to '+nmF(main));closeM();
 if(back)A.tOpen({dataset:{id:t.id}});render()};
A.tkCc=e=>A.tkPpl(e);
/* ---- swap the old single-person selects for the picker ---- */
function tkPplSwap(root){(root||document).querySelectorAll('select[data-tkge="o"]:not([data-pp]),#tkreasS:not([data-pp])').forEach(s=>{const t=(D.tasks||[]).find(x=>x.id===s.dataset.id);if(!t)return;s.dataset.pp=1;
  const b=document.createElement('button');b.type='button';b.dataset.a='tkPpl';b.dataset.id=t.id;b.title=tkWhoTip(t);b.setAttribute('aria-label','Change who is doing this task');
  const inWin=s.id==='tkreasS',inPh=!!s.closest('.mlr-o');
  if(inWin||inPh){b.className='tkpb-ov';const lab=s.closest('.mlr-o');if(lab){const sp=lab.querySelector('span');if(sp)sp.textContent=tkWhoLbl(t);lab.title=tkWhoTip(t)}}
  else{b.className='tkpb';b.innerHTML=`<span>${h(tkWhoLbl(t))}</span><em>▾</em>`}
  s.style.display='none';s.insertAdjacentElement('afterend',b)});
 (root||document).querySelectorAll('#ov .w3who:not([data-pp])').forEach(r=>{const b=r.querySelector('[data-a="tkPpl"]');const t=b&&(D.tasks||[]).find(x=>x.id===b.dataset.id);if(!t)return;r.dataset.pp=1;const tx=r.querySelector('.w3txt');if(tx)tx.textContent=tkAss(t).length?tkWhoLbl(t):'Nobody yet';r.title=tkWhoTip(t);
  const l=r.querySelector('.w3l');if(l&&tkAss(t).length>1&&!/people/.test(l.textContent))l.firstChild.textContent='Assignees';
  const v=r.querySelector('.w3v');if(v&&tkAss(t).length>1&&!v.querySelector('.tkpp-av'))v.insertAdjacentHTML('afterbegin',`<span class="tkpp-av">${tkAss(t).slice(1,4).map(k=>av(nm(k))).join('')}</span>`)})}
new MutationObserver(()=>{try{tkPplSwap()}catch(x){}}).observe(document.body,{childList:true,subtree:true});
/* ---- @mention in the task comment box ---- */
const tkMenPpl=()=>(typeof tkAllPeople==='function'?tkAllPeople():STAFF).filter(k=>P[k]&&k!==S.me);
function tkMenBox(x){const v=x.value.slice(0,x.selectionStart),m=v.match(/(^|\s)@([A-Za-zऀ-ॿ]*)$/);let pop=document.getElementById('tkmen');
 if(!m){if(pop)pop.remove();return}const q=m[2].toLowerCase(),L=tkMenPpl().filter(k=>nmF(k).toLowerCase().split(/\s+/).some(w=>w.startsWith(q))||nmF(k).toLowerCase().startsWith(q)).slice(0,7);
 if(!L.length){if(pop)pop.remove();return}
 if(!pop){pop=document.createElement('div');pop.id='tkmen';pop.className='tkmen';x.parentElement.style.position='relative';x.parentElement.appendChild(pop)}
 pop.innerHTML=L.map((k,i)=>`<button type="button" class="${i?'':'on'}" data-men="${k}">${av(nm(k))}<b>${h(nmF(k))}</b><small>${h(((P[k]||{}).r||'').split('·')[0].trim())}</small></button>`).join('')}
function tkMenPick(x,k){const pos=x.selectionStart,v=x.value,pre=v.slice(0,pos).replace(/@([A-Za-zऀ-ॿ]*)$/,'@'+nmF(k)+' ');x.value=pre+v.slice(pos);x.focus();x.setSelectionRange(pre.length,pre.length);const p=document.getElementById('tkmen');if(p)p.remove();
 x.dataset.men=[...new Set([...(x.dataset.men||'').split(',').filter(Boolean),k])].join(',')}
const tkIsBox=el=>el&&el.tagName==='TEXTAREA'&&(el.id==='tkx'||!!el.closest('.tkc,.w4R,.tkw'));
document.addEventListener('input',e=>{if(tkIsBox(e.target))tkMenBox(e.target)});
document.addEventListener('keydown',e=>{const pop=document.getElementById('tkmen');if(!pop||!tkIsBox(e.target))return;const B=[...pop.querySelectorAll('button')],i=B.findIndex(b=>b.classList.contains('on'));
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=(i+(e.key==='ArrowDown'?1:B.length-1))%B.length;B.forEach((b,j)=>b.classList.toggle('on',j===n))}
 else if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();e.stopPropagation();tkMenPick(e.target,(B[i]||B[0]).dataset.men)}else if(e.key==='Escape')pop.remove()},true);
document.addEventListener('mousedown',e=>{const b=e.target.closest&&e.target.closest('[data-men]');if(!b)return;e.preventDefault();const x=b.closest('.tkmen').parentElement.querySelector('textarea');if(x)tkMenPick(x,b.dataset.men)},true);
/* who was tagged in a message → alert + they become part of the task chat */
function tkMenFind(txt){return tkMenPpl().concat(S.me?[]:[]).filter(k=>new RegExp('@'+nmF(k).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![A-Za-z])','i').test(txt))}
{const _snd=A.tkSend;A.tkSend=function(e){const t=(D.tasks||[]).find(x=>x.id===(e.dataset.id||S.tkId)),x=document.getElementById('tkx'),v=(x&&x.value||'').trim();const r=_snd.apply(this,arguments);
 try{if(t&&v&&/@/.test(v)){const K=tkMenFind(v);if(K.length){const m=[...(t.log||[])].reverse().find(l=>l.k==='msg'&&l.t===v);if(m)m.men=K;
  K.forEach(k=>{if(!tkAss(t).includes(k)&&k!==(t.by||'darshan')&&!(t.cc||[]).includes(k))(t.cc=t.cc||[]).push(k)});save();
  if(typeof LIVE!=='undefined'&&LIVE&&typeof lapi==='function'){lapi('POST','/api/tasks/mention',{taskId:t.id,title:t.t,text:v,keys:K,names:K.map(nmF),ids:K.map(k=>typeof TS!=='undefined'&&TS.emp&&TS.emp[k]?TS.emp[k].id:null).filter(Boolean)})
   .then(r=>{const no=(r&&r.noapp)||[];if(r&&!r.people)toast('Tagged '+K.map(nmF).join(', ')+' — but could not find them on the server');else if(no.length)toast('Tagged ✓ · no phone alert for '+no.join(', ')+': alerts are not switched on in their JDAC app yet',6000);else toast('Tagged '+K.map(nmF).join(', ')+' · phone alert sent 🔔')}).catch(x=>toast('Tagged, but the alert failed: '+x.message))}
  else toast('Tagged '+K.map(nmF).join(', '))}}
  /* 15 Dec (Darshan): every message in a task's chat alerts everyone on that task (owner, working with, giver, people in the chat) — not only @tags */
  if(t&&v&&typeof LIVE!=='undefined'&&LIVE&&typeof lapi==='function'){const tagged=/@/.test(v)?tkMenFind(v):[];const W=[...new Set([...tkAss(t),t.by||'darshan',...(t.cc||[])])].filter(k=>k&&k!==S.me&&!tagged.includes(k));
   if(W.length)lapi('POST','/api/tasks/mention',{kind:'msg',taskId:t.id,title:t.t,text:v,keys:W,names:W.map(nmF),ids:W.map(k=>typeof TS!=='undefined'&&TS.emp&&TS.emp[k]?TS.emp[k].id:null).filter(Boolean)}).catch(()=>{})}
 }catch(x){}return r}}
/* highlight @names in the comments */
new MutationObserver(()=>{try{document.querySelectorAll('#ov .tkw .tkb:not([data-mh]), #ov .tkw .w4m:not([data-mh]), #ov .tkw .tkmsg:not([data-mh])').forEach(el=>{el.dataset.mh=1;if(!/@/.test(el.textContent))return;
  tkMenPpl().concat([S.me]).filter(Boolean).forEach(k=>{const n=nmF(k);el.querySelectorAll('*').forEach(()=>{});el.innerHTML=el.innerHTML.split('@'+h(n)).join(`<b class="tkmen-at${k===S.me?' me':''}">@${h(n)}</b>`)})})}catch(x){}}).observe(document.body,{childList:true,subtree:true});
/* open a task straight from an alert (phone app → panel, or ?task= link) */
function tkOpenFromAlert(id){if(!id)return false;const t=(D.tasks||[]).find(x=>String(x.id)===String(id)||String(x.rid||'')===String(id));if(!t)return false;S.v='tasks';try{render()}catch(x){}A.tOpen({dataset:{id:t.id}});return true}
window.addEventListener('message',e=>{const d=e.data||{};if(d.jdacOpenTask){if(d.jdacBack)NFB.shell=1;let n=0;const tr=()=>{if(!tkOpenFromAlert(d.jdacOpenTask)&&++n<10)setTimeout(tr,700)};tr()}});
setTimeout(function chk(){let id=null;try{id=new URLSearchParams(location.search).get('task')||localStorage.getItem('jdac_open_task')}catch(x){}if(!id)return;let n=0;const tr=()=>{if(tkOpenFromAlert(id)){try{localStorage.removeItem('jdac_open_task')}catch(x){}}else if(++n<12)setTimeout(tr,800)};tr()},900);
/* ---- one-time clean-ups asked for on 9 Dec ---- */
function tkFix9(){let ch=0;const once=(k,f)=>{try{if(localStorage.getItem('fx9_'+k))return;if(f()){localStorage.setItem('fx9_'+k,1)}}catch(x){}};
 (D.tasks||[]).forEach(t=>{
  if(/bahiram/i.test(t.t||'')&&t.o!=='atmaram')once('atm_'+t.id,()=>{const a=(t.with||[]).includes('atmaram')||(t.cc||[]).includes('atmaram');if(a){t.with=(t.with||[]).filter(k=>k!=='atmaram');t.cc=(t.cc||[]).filter(k=>k!=='atmaram');(t.check||[]).forEach(c=>{if(c.o==='atmaram')c.o=t.o});try{tkLog(t,{k:'ev',e:'cc',t:'removed Atmaram (added by mistake)'})}catch(x){}ch=1}return true});
  if(/^pay .*salar/i.test(t.t||''))once('sal_'+t.id,()=>{if(t.co!=='gen'){t.co='gen';ch=1}return true})});
 (D.projects||[]).forEach(p=>{if(!Array.isArray(p.m))return;const isHR=/^(hr|hrt)$/.test(p.id)||/^hr( team)?$/i.test((p.n||'').trim()),isAcc=/^(acc|acct|accounts?)$/i.test(p.id)||/^accounts?( team)?$/i.test((p.n||'').trim());
  if(isHR&&p.m.includes('snehalz')){p.m=p.m.filter(k=>k!=='snehalz');ch=1}if(isAcc&&p.m.includes('snehalb')){p.m=p.m.filter(k=>k!=='snehalb');ch=1}});
 if(ch)try{save()}catch(x){}}
{const _r2=render;render=function(){try{tkFix9()}catch(x){}return _r2.apply(this,arguments)}}
/* a person sees a team in their list when they have a task there (they do not become a member) */
{const _mp=myProjects;myProjects=function(){const L=_mp.apply(this,arguments);if(isAdm()||!S.me||(typeof isZen==='function'&&isZen()))return L;
 const have=new Set((D.tasks||[]).filter(t=>!t.del&&(t.o===S.me||(t.with||[]).includes(S.me)||(t.check||[]).some(c=>c.o===S.me))).map(t=>t.proj));
 return L.concat((D.projects||[]).filter(p=>have.has(p.id)&&!L.includes(p)))}}
document.head.insertAdjacentHTML('beforeend',`<style>
.tkpb{display:inline-flex;align-items:center;gap:4px;border:0!important;background:transparent!important;box-shadow:none!important;min-height:0!important;font:inherit;font-weight:600;color:#101828;cursor:pointer;padding:2px 4px;border-radius:6px;max-width:100%;white-space:nowrap}
.tkpb:hover{background:#F2F4F7}.tkpb span{overflow:hidden;text-overflow:ellipsis}.tkpb em{font-style:normal;color:#98A2B3;font-size:10px}
.tkpb-ov{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:0;margin:0;padding:0;background:transparent;z-index:2}
.mlr-o{position:relative}#ov .w3who{position:relative}#ov .w3who .tkpb-ov{inset:-28px -10px -8px -10px;width:auto;height:auto}
.tkpp-av{display:inline-flex;margin-right:2px}.tkpp-av .av{margin-left:-6px;box-shadow:0 0 0 2px #fff}
.tkpp-q{width:100%;margin:6px 0 8px}.tkpp-l{display:flex;flex-direction:column;gap:2px;max-height:46vh;overflow:auto}
#ov .tkpp .tkpp-r{display:flex!important;flex-direction:row!important;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;cursor:pointer;margin:0!important;font-weight:500;text-transform:none;letter-spacing:0}
.tkpp-r:hover{background:#F5F8FF}#ov .tkpp .tkpp-r input{width:18px!important;height:18px!important;min-height:0!important;margin:0!important;flex:none;accent-color:#24408E}.tkpp-r span{display:flex;flex-direction:column;min-width:0}.tkpp-r b{font-size:14px;color:#101828}.tkpp-r small{font-size:11.5px;color:#667085}
.tkpp-h{margin:12px 0 4px;font-size:11px;font-weight:700;color:#667085;text-transform:uppercase;letter-spacing:.04em}
.tkmen{position:absolute;left:0;bottom:100%;margin-bottom:6px;background:#fff;border:1px solid #E4E7EC;border-radius:12px;box-shadow:0 12px 32px rgba(16,24,40,.16);padding:4px;min-width:230px;z-index:50}
.tkmen button{display:flex;align-items:center;gap:8px;width:100%;border:0;background:transparent;padding:6px 8px;border-radius:8px;cursor:pointer;text-align:left}
.tkmen button.on,.tkmen button:hover{background:#EEF4FF}.tkmen b{font-size:13.5px;color:#101828}.tkmen small{font-size:11px;color:#98A2B3;margin-left:auto}
.tkmen-at{color:#1D4ED8;background:#EEF4FF;border-radius:4px;padding:0 3px;font-weight:600}.tkmen-at.me{background:#FEF3C7;color:#92400E}
</style>`);
/* ---- Company: tap a company to set it, tap the same company again to clear it (no "General" option) ---- */
const tkCoNm=k=>k&&k!=='gen'&&CO[k]?CO[k].n:'—';
function tkCoSwap(root){(root||document).querySelectorAll('select[data-ch="tkwCo"]:not([data-cp])').forEach(s=>{const t=(D.tasks||[]).find(x=>x.id===s.dataset.id);if(!t)return;s.dataset.cp=1;
  const k=typeof tkCoOf==='function'?tkCoOf(t):(t.co==='gen'?'':t.co);const b=document.createElement('button');b.type='button';b.className='tkcpb';b.dataset.a='tkCoRow';b.dataset.id=t.id;b.disabled=s.disabled;
  b.innerHTML=`${s.closest('.tkg-tmw')?'':`<i style="background:${(CO[k]||{}).c||'#D0D5DD'}"></i>`}<span>${h(tkCoNm(k))}</span>`;b.title=k?'Tap the same company again to remove it':'No company — general task';s.style.display='none';s.insertAdjacentElement('afterend',b)})}
new MutationObserver(()=>{try{tkCoSwap()}catch(x){}}).observe(document.body,{childList:true,subtree:true});
A.tkCoRow=e=>{const t=(D.tasks||[]).find(x=>x.id===e.dataset.id);if(!t)return;document.querySelectorAll('.tkcpm').forEach(x=>x.remove());
 const cur=typeof tkCoOf==='function'?tkCoOf(t):t.co,K=typeof COK!=='undefined'?COK:Object.keys(CO||{}),r=e.getBoundingClientRect();
 const m=document.createElement('div');m.className='tkcpm';m.innerHTML=`<small>Tap the same company again to remove it</small>`+K.map(k=>`<button type="button" class="${k===cur?'on':''}" data-co="${k}" data-id="${t.id}"><i style="background:${(CO[k]||{}).c||'#98A2B3'}"></i>${h(CO[k].n)}${k===cur?'<b>✓</b>':''}</button>`).join('');
 document.body.appendChild(m);const top=Math.min(r.bottom+4,innerHeight-m.offsetHeight-8);m.style.top=Math.max(8,top)+'px';m.style.left=Math.min(r.left,innerWidth-m.offsetWidth-8)+'px'};
document.addEventListener('mousedown',e=>{const m=document.querySelector('.tkcpm');if(!m)return;const b=e.target.closest&&e.target.closest('.tkcpm [data-co]');if(!b){if(!e.target.closest('.tkcpm')&&!e.target.closest('.tkcpb'))m.remove();return}e.preventDefault();
 const t=(D.tasks||[]).find(x=>x.id===b.dataset.id);m.remove();if(!t)return;const cur=typeof tkCoOf==='function'?tkCoOf(t):t.co,k=b.dataset.co,nw=k===cur?'gen':k;
 t.co=nw;try{tkLog(t,{k:'ev',e:'own',t:nw==='gen'?'Company removed ('+tkCoNm(cur)+')':'Company: '+tkCoNm(cur)+' → '+tkCoNm(nw)})}catch(x){}save();toast(nw==='gen'?'Company removed':'Company: '+tkCoNm(nw));
 if(document.querySelector('#ov .tkw')&&S.tkId===t.id){try{tkRe(t)}catch(x){A.tOpen({dataset:{id:t.id}})}}render()},true);
document.addEventListener('scroll',()=>document.querySelectorAll('.tkcpm').forEach(x=>x.remove()),true);
document.head.insertAdjacentHTML('beforeend',`<style>
.tkcpb{display:inline-flex;align-items:center;gap:6px;border:0!important;background:transparent!important;box-shadow:none!important;min-height:0!important;padding:2px 4px!important;font:inherit;font-weight:600;color:#101828;cursor:pointer;border-radius:6px;max-width:100%;white-space:nowrap}
.tkcpb:hover{background:#F2F4F7!important}.tkcpb span{overflow:hidden;text-overflow:ellipsis}.tkcpb i{width:8px;height:8px;border-radius:50%;flex:none}.tkcpb:disabled{cursor:default}
.tkcpm{position:fixed;z-index:9999;background:#fff;border:1px solid #E4E7EC;border-radius:12px;box-shadow:0 12px 32px rgba(16,24,40,.18);padding:6px;min-width:220px}
.tkcpm small{display:block;font-size:11px;color:#98A2B3;padding:2px 8px 6px}
.tkcpm button{display:flex;align-items:center;gap:8px;width:100%;border:0;background:transparent;padding:8px 10px;border-radius:8px;cursor:pointer;font-size:13.5px;font-weight:600;color:#101828;text-align:left}
.tkcpm button:hover{background:#F5F8FF}.tkcpm button.on{background:#EEF4FF}.tkcpm button i{width:9px;height:9px;border-radius:50%;flex:none}.tkcpm button b{margin-left:auto;color:#24408E}
</style>`);
/* ---- Team manager (9 Dec, Darshan): Manage members → pick a manager; the manager sees every task of that team ---- */
A.projMem=e=>{const p=D.projects.find(x=>x.id===e.dataset.id);if(!p)return;const M=(p.m||[]).filter(k=>P[k]),all=(typeof tkAllPeople==='function'?tkAllPeople():STAFF).filter(k=>P[k]);
 sheet(`<h2>${h(p.n)} · members</h2><p class="mut sm">Members see this team. Each member sees only the tasks they are on — the manager sees every task of the team.</p>
 <label for="pm-lead">Team manager</label><select id="pm-lead"><option value="">— No manager —</option>${[...new Set([...M,...all])].map(k=>`<option value="${k}" ${p.lead===k?'selected':''}>${h(nmF(k))}${M.includes(k)?'':' (will be added to the team)'}</option>`).join('')}</select>
 <label style="margin-top:12px">Members</label>${pickList('pm-m',p.m)}<button class="btn w" style="margin-top:12px" data-a="projMemSave" data-id="${p.id}">Save</button>`)};
A.projMemSave=async e=>{const p=D.projects.find(x=>x.id===e.dataset.id);if(!p)return;const lead=(document.getElementById('pm-lead')||{}).value||null;
 p.m=[...new Set(['darshan','nameera',...chkd('pm-m'),...(lead?[lead]:[])])];p.lead=lead;save();closeM();render();
 if(typeof LIVE!=='undefined'&&LIVE&&p.lid&&typeof TS!=='undefined'){try{await lapi('POST','/api/admin/project-members',{project_id:p.lid,emp_ids:p.m.map(k=>TS.emp[k]&&TS.emp[k].id).filter(Boolean),manager_emp:lead&&TS.emp[lead]?TS.emp[lead].id:null});toast(lead?'Saved · '+nmF(lead)+' is the manager of '+p.n:'Members saved')}catch(x){toast('Not saved on the server: '+x.message)}}
 else toast(lead?nmF(lead)+' is the manager of '+p.n:'Members saved')};
