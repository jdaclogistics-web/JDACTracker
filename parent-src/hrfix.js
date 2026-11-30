/* ===== Client CRM / Job-seeker CRM: drag cards between stages (mouse and touch) ===== */
const _crmBoardDD=crmBoard;crmBoard=function(L,stg,kind){let i=0;return _crmBoardDD(L,stg,kind).replace(/<div class="kcol" style="min-height:0">/g,()=>`<div class="kcol crmdrop" style="min-height:0" data-st="${h(stg[i++]||'')}" data-k="${kind}">`).replace('<div class="kb crm">','<div class="kb crm crmdd">')};
(()=>{let d=null;
 document.addEventListener('pointerdown',e=>{const c=e.target.closest('.crmdd .kc[data-a="hrLeadOpen"]');if(!c||e.button>0)return;d={c,x:e.clientX,y:e.clientY,on:false,id:e.pointerId}},true);
 document.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.on){if(Math.hypot(dx,dy)<8)return;if(e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx)*1.3&&!d.hold){d=null;return}d.on=true;const r=d.c.getBoundingClientRect();d.g=d.c.cloneNode(true);Object.assign(d.g.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',zIndex:9999,pointerEvents:'none',transform:'rotate(2deg)',boxShadow:'0 14px 30px rgba(15,23,42,.25)',opacity:.95});d.ox=d.x-r.left;d.oy=d.y-r.top;document.body.appendChild(d.g);d.c.style.opacity=.35}
  e.preventDefault();d.g.style.left=(e.clientX-d.ox)+'px';d.g.style.top=(e.clientY-d.oy)+'px';
  document.querySelectorAll('.crmdrop.over').forEach(x=>x.classList.remove('over'));const t=document.elementFromPoint(e.clientX,e.clientY);const col=t&&t.closest('.crmdrop');if(col)col.classList.add('over');
  const kb=d.c.closest('.kb');if(kb){const r=kb.getBoundingClientRect();if(e.clientX>r.right-40)kb.scrollLeft+=12;else if(e.clientX<r.left+40)kb.scrollLeft-=12}},{passive:false});
 const end=e=>{if(!d||e.pointerId!==d.id)return;const D0=d;d=null;if(!D0.on)return;D0.g.remove();D0.c.style.opacity='';document.querySelectorAll('.crmdrop.over').forEach(x=>x.classList.remove('over'));
  const t=document.elementFromPoint(e.clientX,e.clientY),col=t&&t.closest('.crmdrop');const stop=ev=>{ev.stopPropagation();ev.preventDefault()};document.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>document.removeEventListener('click',stop,true),300);
  if(!col)return;const k=D0.c.dataset.k,l=LK(k).find(x=>x.id===D0.c.dataset.id),st=col.dataset.st;if(!l||!st||l.st===st)return;
  l.log=l.log||[];l.log.push({at:new Date().toISOString(),by:S.me,t:`Moved ${l.st} → ${st}`});l.st=st;save();render();toast(`${k==='e'?(l.co||l.n):l.n} → ${st}`)};
 document.addEventListener('pointerup',end,true);document.addEventListener('pointercancel',e=>{if(d&&d.on){d.g.remove();d.c.style.opacity=''}d=null},true)})();
document.head.insertAdjacentHTML('beforeend',`<style>.crmdd .kc{touch-action:pan-y;user-select:none;cursor:grab!important}.crmdd .kc:active{cursor:grabbing!important}.crmdrop{transition:background .12s,box-shadow .12s}.crmdrop.over{background:#EEF4FF!important;box-shadow:inset 0 0 0 2px #2F6BE0;border-radius:14px}</style>`);
/* ===== HR Desk: one teal family — full on Attendance & Leave, lighter on Employee Master, lightest on Payroll & Rewards ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
#main .hrg button[data-t="ga"],#main .hrsub button:nth-child(1),#main .hrcard:nth-child(1){--c1:#0B5E58!important;--c2:#14A396!important;--t:#E3F5F2!important;--tx:#fff}
#main .hrg button[data-t="ge"],#main .hrsub button:nth-child(2),#main .hrcard:nth-child(2){--c1:#2B8F86!important;--c2:#55C2B6!important;--t:#EBF8F6!important;--tx:#fff}
#main .hrg button[data-t="gp"],#main .hrsub button:nth-child(3),#main .hrcard:nth-child(3){--c1:#6BBFB6!important;--c2:#9EDCD3!important;--t:#F1FAF8!important;--tx:#0B4A45}
#main .hrsub button:nth-child(4){--c1:#97D3CB!important;--c2:#C4EAE4!important;--t:#F5FCFB!important;--tx:#0B4A45}
#main .hrg button,#main .hrsub button{color:#0B5E58!important}
#main .hrg button.on,#main .hrsub button.on{color:var(--tx)!important}
#main .hrcard b{color:#0B5E58!important}
#main .stats>*:nth-child(n){border-top-color:#14A396!important;background:linear-gradient(180deg,#F0FAF8,#fff)!important}
#main .stats>*:nth-child(2n){border-top-color:#55C2B6!important;background:linear-gradient(180deg,#F5FCFB,#fff)!important}
</style>`);
/* Attendance sheet: compact search beside the Excel button instead of a full-width bar */
const _renderHQ=render;render=function(){const a=document.activeElement,fid=a&&a.id==='aq'?[a.selectionStart,a.selectionEnd]:null;const r=_renderHQ.apply(this,arguments);
 try{if(S.v==='people'){const s=document.querySelector('#main .search input#aq');if(s){const box=s.closest('.search'),row=box.previousElementSibling,x=row&&[...row.querySelectorAll('button')].find(b=>/Excel/.test(b.innerText));if(x){box.classList.add('hrsq');s.placeholder='Search…';x.parentNode.insertBefore(box,x)}if(fid){s.focus();try{s.setSelectionRange(fid[0],fid[1])}catch(e){}}}}}catch(e){}return r};
document.head.insertAdjacentHTML('beforeend',`<style>#main .search.hrsq{margin:0 8px 0 auto!important;width:200px;flex:none;height:40px;border-radius:12px}#main .search.hrsq input{font-size:13.5px}html.mob #main .search.hrsq{width:130px;margin-right:6px!important}</style>`);
/* ===== Add / edit employee: premium teal pop-up · auto ID · designation suggestions · city dropdown · emergency contact ===== */
const EF_CITY=['Pune Camp','Goa','Mumbai'];
const efDesigs=()=>[...new Set(['Customer Success Executive','Customer Success Manager','Operations Executive','Operations Manager','Warehouse Manager','Warehouse Associate','Delivery Associate','Marketing Executive','Performance Marketer','Graphic Designer','Video Editor','HR Executive','HR Manager','Accountant','Accounts Manager','Business Development Executive','Admin Executive',...(D.emp||[]).map(e=>e.desig).filter(Boolean)])].sort();
const efSec=(n,t)=>`</div><div class="pefs"><div class="pcft"><span>${n}</span>${t}</div>`;
const _empFormP=empForm;empForm=function(e){const x=e||{};let o=_empFormP(e);
 const cur=x.city&&!EF_CITY.includes(x.city)?x.city:null,cv=x.city&&EF_CITY.includes(x.city)?x.city:'Pune Camp';
 o=o.replace(/<label>City<\/label><div class="chips[^"]*" id="ef-c"[\s\S]*?<\/div>(?=\s*<label>Shift time)/,`<label for="ef-c2">City / office *</label><select id="ef-c2">${[...EF_CITY,...(cur?[cur]:[])].map(c=>`<option ${c===(cur||cv)?'selected':''}>${h(c)}</option>`).join('')}</select>`);
 o=o.replace('<input id="ef-d" ','<input id="ef-d" list="ef-dl" autocomplete="off" ').replace('placeholder="e.g. Warehouse Incharge">',`placeholder="Start typing… e.g. Cus">`+`<datalist id="ef-dl">${efDesigs().map(d=>`<option value="${h(d)}">`).join('')}</datalist>`);
 o=o.replace('<input id="ef-id" value=','<input id="ef-id" class="efauto" value=').replace('<label for="ef-id">Employee ID</label>','<label for="ef-id">Employee ID <em class="efa">auto</em></label>');
 const emg=`<div class="grid g2"><div><label for="ef-en">Emergency contact person</label><input id="ef-en" value="${h(x.ecn||'')}" placeholder="Name · relation"></div><div><label for="ef-ep">Emergency contact number</label><input id="ef-ep" inputmode="tel" value="${h(x.ecp||'')}" placeholder="+91"></div></div>`;
 o=o.replace('<label>Status</label>',efSec(2,'Employment & contact')+'<label>Status</label>');
 o=o.replace(/(<label for="ef-l">Reports to<\/label><select id="ef-l">[\s\S]*?<\/select><\/div><\/div>)/,`$1${emg}`);
 o=o.replace(/<label for="ef-c2">/,efSec(3,'Location & shift')+'<label for="ef-c2">');
 o=o.replace('<div class="grid g2"><div><label for="ef-s">',efSec(4,'Salary & documents')+'<div class="grid g2"><div><label for="ef-s">');
 return `<div class="pefs"><div class="pcft"><span>1</span>Basic details</div>${o}</div>`};
const efHead=(t,s)=>`<div class="pcf pef"><div class="pcfh"><i>${ic('users')}</i><div><h2>${t}</h2><small>${s}</small></div></div>`;
A.empNew=()=>sheet(`${efHead('Add employee','Employee ID is created automatically')}${empForm()}<p class="xs mut" style="margin:10px 2px">Saving creates their tracker login (mobile + OTP) and sends the onboarding link for bank, PAN, documents and policies.</p><button class="btn w pcfgo" data-a="empSave">${ic('check')}Add employee</button></div>`);
A.empEdit=e=>{const x=D.emp.find(y=>y.id===e.dataset.id);sheet(`${efHead('Edit · '+h(x.n),h(x.id)+' · '+h(x.desig||''))}${empForm(x)}<button class="btn w pcfgo" style="margin-top:12px" data-a="empSave" data-id="${x.id}">${ic('check')}Save changes</button></div>`)};
const _empSaveP=A.empSave;A.empSave=e=>{const g=id=>{const z=document.getElementById(id);return z?z.value.trim():''},city=g('ef-c2'),ecn=g('ef-en'),ecp=g('ef-ep'),id=e.dataset.id,n0=D.emp.length;
 _empSaveP(e);const x=id?D.emp.find(y=>y.id===id):(D.emp.length>n0?D.emp[D.emp.length-1]:null);if(!x)return;if(city)x.city=city;x.ecn=ecn;x.ecp=ecp;
 if(!id&&D.joiners&&D.joiners[0]&&D.joiners[0].n===x.n&&city)D.joiners[0].loc=city;save();render()};
document.head.insertAdjacentHTML('beforeend',`<style>
.pef .pcfh{background:linear-gradient(135deg,#073B37,#0B5E58 55%,#14A396)!important;box-shadow:0 10px 24px rgba(11,94,88,.28)!important}
.pefs{background:linear-gradient(180deg,#FFFFFF,#F6FBFA);border:1px solid #DCEBE8;border-radius:16px;padding:12px 14px 14px;margin-bottom:10px}
.pefs:nth-of-type(odd){background:linear-gradient(180deg,#F4FBFA,#EEF8F6);border-color:#CDE7E2}
.pef .pcft{color:#0B5E58}.pef .pcft span{background:linear-gradient(135deg,#0B5E58,#14A396)}
.pef input:focus,.pef select:focus{border-color:#14A396!important;box-shadow:0 0 0 3px rgba(20,163,150,.15)!important}
.pef select{border-radius:11px!important;border:1px solid #D5DEE8!important;background:#fff!important}
.pef .pcfgo{background:linear-gradient(135deg,#073B37,#0B5E58 50%,#14A396)!important;box-shadow:0 10px 22px rgba(11,94,88,.3)!important}
.efauto{background:#EEF8F6!important;color:#0B5E58!important;font-weight:700;letter-spacing:.04em}
.efa{font-style:normal;font-size:10px;font-weight:700;background:#14A396;color:#fff;border-radius:999px;padding:1px 7px;margin-left:4px;vertical-align:1px}
#main .page-h .btn[data-a="empNew"],#main button[data-a="empNew"]{background:linear-gradient(135deg,#0B5E58,#14A396)!important;border:0!important;box-shadow:0 6px 16px rgba(11,94,88,.25)}
</style>`);
/* People no longer working with JDAC: hidden from New task "Who?" and every assign list */
const GONE2=[...GONE,'jayshree','rehan','raihan'];
let isGone=k=>{const n=((P[k]&&P[k].n)||k||'').toLowerCase().split(' ')[0];return GONE2.includes(String(k).toLowerCase())||GONE2.includes(n)||(D.emp||[]).some(e=>e.k===k&&e.st==='Exited')};
const _assignableG=assignable;assignable=function(){return _assignableG().filter(k=>!isGone(k))};
/* server logins load after start-up, so clear ex-staff from STAFF before every screen draw */
const _renderGone=render;render=function(){try{for(let i=STAFF.length-1;i>=0;i--){const k=STAFF[i];if(!(typeof TOP!=='undefined'&&TOP.includes(k))&&isGone(k))STAFF.splice(i,1)}}catch(e){}return _renderGone.apply(this,arguments)};
/* ===== CRM customer pop-up: clearer, more attractive ===== */
const _cmDrawerP=cmDrawer;cmDrawer=function(c){return _cmDrawerP(c)
 .replace('<button class="lnk" style="margin-top:6px" data-a="cmTab" data-t="chat">Open the full WhatsApp chat →</button>',`<button class="cmwa" data-a="cmTab" data-t="chat"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>Open full WhatsApp chat</button>`)
 .replace('<div class="cmdl">Latest messages</div>','<div class="cmdl">Latest messages</div>')};
document.head.insertAdjacentHTML('beforeend',`<style>
.cmd{border-radius:22px!important;overflow-x:hidden;overflow-y:auto;border:1px solid #E3E8F2!important;box-shadow:0 24px 60px rgba(15,23,42,.18)!important;padding:0!important;background:#fff}
.cmd>*:not(.cmdh){margin-left:16px;margin-right:16px}
.cmdh{background:linear-gradient(135deg,#0F2A5F,#1E3A8A 60%,#2F5BD8);color:#fff;padding:18px 16px!important;margin:0 0 14px!important;position:relative}
.cmdh b{color:#fff;font-size:17px}.cmdh .xs.mut{color:#C9D6F5!important}.cmdh .xs.mut span{color:#fff!important;background:rgba(255,255,255,.16);padding:1px 8px;border-radius:999px;margin-left:2px}
.cmdh .sfav.big{background:#fff!important;color:#1E3A8A!important;box-shadow:0 0 0 3px rgba(255,255,255,.25)}
.cmd .cmdh button.ib{background:rgba(255,255,255,.18)!important;color:#fff!important;border:1px solid rgba(255,255,255,.35)!important;width:34px;height:34px;border-radius:999px!important;font-size:15px}
.cmda{display:grid!important;grid-template-columns:1fr 1fr;gap:8px}
.cmda .btn{height:44px;border-radius:12px!important;font-size:14.5px!important;justify-content:center}
.cmda .btn:first-child{background:linear-gradient(135deg,#15803D,#22C55E)!important;border:0!important;box-shadow:0 6px 14px rgba(34,197,94,.3)}
.cmda .btn.sec{background:#ECFDF3!important;color:#128C7E!important;border:1px solid #A7E9C9!important}
.cmdg{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px!important}
.cmdg label{background:#F6F8FC;border:1px solid #E3E8F2;border-radius:12px;padding:8px 10px;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:#64748B;font-weight:700}
.cmdg select{border:0!important;background:transparent!important;padding:2px 0!important;height:auto!important;font-size:14px!important;font-weight:700;color:#0F172A;text-transform:none;letter-spacing:0;box-shadow:none!important}
.cmdt{display:flex;gap:4px;background:#F1F4FA;border-radius:12px;padding:4px;margin-top:14px!important;border:0!important}
.cmdt button{flex:1;border:0!important;border-radius:9px!important;padding:7px 4px!important;font-size:12.5px!important;color:#475569!important;background:none}
.cmdt button.on{background:#fff!important;color:#1E3A8A!important;box-shadow:0 2px 6px rgba(15,23,42,.1);font-weight:700}
.cmsum{display:grid!important;grid-template-columns:1fr 1fr;gap:8px;background:none!important;padding:0!important;margin-top:12px}
.cmsum>div{display:flex!important;flex-direction:column;gap:3px;background:#F8FAFD;border:1px solid #E8EDF5;border-radius:12px;padding:9px 11px}
.cmsum>div>span{font-size:10.5px!important;letter-spacing:.06em;color:#64748B!important;font-weight:700}
.cmsum>div>div{font-size:13.5px;font-weight:600;color:#0F172A}
.cmsum>div:nth-child(2){grid-column:1/-1}
.cmsum>div:last-child{grid-column:1/-1;background:linear-gradient(135deg,#FFF7ED,#FFEDD5);border-color:#FDBA74}
.cmsum>div:last-child>div{color:#C2410C!important;font-size:14.5px;font-weight:800}
.cmdm{background:#EFEAE2 radial-gradient(rgba(0,0,0,.035) 1px,transparent 1px) 0 0/14px 14px!important;border-radius:14px!important;padding:10px!important}
.cmbb{background:#fff!important;border-radius:10px 10px 10px 2px!important;box-shadow:0 1px 1px rgba(0,0,0,.08)}
.cmbb.me{background:#D9FDD3!important;border-radius:10px 10px 2px 10px!important}
.cmwa{display:flex;align-items:center;justify-content:center;gap:8px;width:calc(100% - 32px);height:46px;margin:12px 16px 16px!important;border:0;border-radius:13px;background:linear-gradient(135deg,#128C7E,#25D366);color:#fff;font:700 14.5px Inter,sans-serif;cursor:pointer;box-shadow:0 8px 18px rgba(37,211,102,.3);transition:transform .12s,filter .12s}
.cmwa:hover{transform:translateY(-1px);filter:brightness(1.05)}
.cmd .cmdl{margin-top:14px!important;font-size:10.5px;letter-spacing:.07em;color:#64748B}
</style>`);
/* Dashboard: faint JDAC "The Logistics Aggregator" logo watermark in the background */
document.documentElement.style.setProperty('--jdwm',`url("${JLOGO}")`);
const _renderWM=render;render=function(){const r=_renderWM.apply(this,arguments);try{document.body.classList.toggle('jdwm',S.v==='home')}catch(e){}return r};
document.head.insertAdjacentHTML('beforeend',`<style>
body.jdwm #main{position:relative;isolation:isolate}
body.jdwm #main::before{content:'';position:fixed;z-index:30;mix-blend-mode:multiply;pointer-events:none;left:calc(50% + 125px);top:52%;width:min(620px,56vw);aspect-ratio:480/144;transform:translate(-50%,-50%) rotate(-12deg);background:var(--jdwm) center/contain no-repeat;opacity:.05;filter:grayscale(.2)}
html.mob body.jdwm #main::before{left:50%;width:82vw;opacity:.06}
</style>`);
/* Tasks: picking a team/project chip (e.g. SMM) shows who is in it, with Manage members for admins */
const _renderPM=render;render=function(){const r=_renderPM.apply(this,arguments);try{if(S.v==='tasks'&&S.kp&&S.kp!=='all'){const p=D.projects.find(x=>x.id===S.kp),ch0=document.querySelector('#main .kchips'),ch=ch0&&(ch0.closest('.tteam')||ch0);if(p&&ch&&!document.querySelector('#main .pjmem')){const M=(p.m||[]).filter(k=>P[k]&&!isGone(k));
 ch.insertAdjacentHTML('afterend',`<div class="pjmem" style="--pc:${projCol(p.id)}"><b>${h(p.n)} team · ${M.length}</b><div class="pjml">${M.map(k=>`<span class="pjmp">${av(nm(k),'s')}${h(nmF(k))}<small>${h((P[k].r||'').split('·')[0].trim())}</small></span>`).join('')}</div>${isAdm()?`<button class="btn sm sec" data-a="projMem" data-id="${p.id}">${ic('users')}Manage members</button>`:''}</div>`)}}}catch(e){}return r};
document.head.insertAdjacentHTML('beforeend',`<style>
.pjmem{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 0 12px;padding:10px 12px;border-radius:14px;background:#fff;border:1px solid var(--line);border-left:4px solid var(--pc)}
.pjmem>b{font-size:13px;white-space:nowrap}.pjml{display:flex;gap:6px;flex-wrap:wrap;flex:1}
.pjmp{display:inline-flex;align-items:center;gap:6px;background:#F6F8FC;border:1px solid #E6EAF2;border-radius:999px;padding:3px 10px 3px 3px;font-size:12.5px;font-weight:600}
.pjmp small{font-weight:500;color:var(--mut);font-size:11px}
html.mob .pjmp small{display:none}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>html.mob .pjmem{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center}html.mob .pjml{grid-column:1/-1;grid-row:2;flex-wrap:wrap}html.mob .pjmem .btn{height:32px;font-size:12px!important;padding:0 10px!important}html.mob .pjmp{padding:2px 9px 2px 2px;font-size:12px}html.mob .pjmp .av{width:22px;height:22px;font-size:9px}</style>`);
/* Exited people: visible only in HR Desk → Employee Master (Exited / All). Everywhere else they are removed. */
const GONE3=[...new Set([...GONE2,...(typeof EMP_GONE!=='undefined'?EMP_GONE:[]),'tanuja'])];
const lvN=s=>String(s||'').toLowerCase().replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim();
isGone=function(k){if(!k||k===S.me||k==='darshan'||k==='nameera'||(typeof TOP!=='undefined'&&TOP.includes(k)))return false;const pn=lvN((P[k]&&P[k].n)||k),f=pn.split(' ')[0],E=D.emp||[];
 if(E.some(e=>e.k===k&&e.st==='Active'))return false;
 if(E.some(e=>e.k===k&&e.st==='Exited'))return true;
 if(GONE3.includes(String(k).toLowerCase())||GONE3.includes(f))return true;
 if(f==='om'&&!['omadsul','omparvate'].includes(k))return true;
 return E.some(e=>e.st==='Exited'&&lvN(e.n)===pn)&&!E.some(e=>e.st==='Active'&&lvN(e.n)===pn)};
const goneSweep=()=>{try{for(let i=STAFF.length-1;i>=0;i--)if(isGone(STAFF[i]))STAFF.splice(i,1);Object.keys(P).forEach(k=>{if(isGone(k))delete P[k]});(D.projects||[]).forEach(p=>{if(p.m)p.m=p.m.filter(k=>!isGone(k))});(D.groups||[]).forEach(g=>{if(g.m)g.m=g.m.filter(k=>!isGone(k))})}catch(e){}};
const _myTasksG=myTasks;myTasks=function(){return _myTasksG().filter(t=>!t.o||P[t.o]||t.o===S.me)};
const _renderG2=render;render=function(){goneSweep();return _renderG2.apply(this,arguments)};
/* ===== CRM board: stage headings as coloured title bars, cleaner lead cards ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.cmcol{background:linear-gradient(180deg,color-mix(in srgb,var(--c) 7%,#fff),#F7F9FC 120px)!important;border:1px solid color-mix(in srgb,var(--c) 18%,#E5E9F2)!important;border-radius:16px!important}
.cmh{background:linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 70%,#fff))!important;color:#fff!important;border-radius:12px!important;padding:10px 12px!important;margin:-2px -2px 10px!important;box-shadow:0 6px 14px color-mix(in srgb,var(--c) 28%,transparent);align-items:center}
.cmh i{display:none!important}.cmh b{color:#fff!important;font:800 13.5px Inter,sans-serif!important;letter-spacing:.02em;text-transform:uppercase}
.cmh span{background:rgba(255,255,255,.25)!important;color:#fff!important;font-weight:800!important;border-radius:999px!important;min-width:24px;text-align:center;padding:1px 8px!important}
.cmc{border-radius:14px!important;border:1px solid #E6EAF2!important;border-left:4px solid var(--c)!important;box-shadow:0 2px 8px rgba(15,23,42,.05)!important;transition:transform .12s,box-shadow .12s}
.cmc:hover{transform:translateY(-1px);box-shadow:0 10px 20px rgba(15,23,42,.10)!important}
.cmc .cmn b{font-size:14px!important}.cmc .sfav{box-shadow:0 0 0 2px #fff,0 0 0 3px color-mix(in srgb,var(--c) 45%,#fff)}
.cmdrop{border:1.5px dashed color-mix(in srgb,var(--c) 40%,#CBD5E1)!important;border-radius:12px!important;color:color-mix(in srgb,var(--c) 70%,#64748B)!important}
</style>`);
/* ===== Elegant pop-ups: New task and New WhatsApp chat / seller ===== */
function premiumSheet(title,sub,col){const sh=document.querySelector('#ov .sheet');if(!sh||sh.dataset.prem)return;sh.dataset.prem=1;const h2=sh.querySelector('h2');if(!h2)return;
 const hd=document.createElement('div');hd.className='pmh';hd.style.setProperty('--fc',col);hd.innerHTML=`<div><h2>${h(title||h2.textContent)}</h2><small>${h(sub)}</small></div>`;h2.replaceWith(hd);
 const card=document.createElement('div');card.className='pmc';const kids=[...sh.children].filter(x=>x!==hd&&!x.classList.contains('x'));let btn=null;kids.forEach(k=>{if(k.matches('button.btn.w')&&!btn){btn=k;return}card.appendChild(k)});hd.after(card);if(btn){btn.classList.add('pmgo');btn.style.setProperty('--fc',col);card.after(btn)}sh.classList.add('pms');sh.style.setProperty('--fc',col)}
const _tNewP=A.tNew;A.tNew=e=>{_tNewP(e);premiumSheet('New task','Give it to someone · they get notified with the details','#1E3A8A')};
const _waNewP=A.waNew;A.waNew=e=>{_waNewP(e);const seg=typeof cmSeg==='function'?cmSeg():'';premiumSheet((S.cmco==='log'||!S.cmco)&&seg!=='tr'?'New seller · WhatsApp chat':'New WhatsApp chat','Starts the chat with an approved WhatsApp template','#128C7E')};
document.head.insertAdjacentHTML('beforeend',`<style>
.sheet.pms{max-width:620px}
.pmh{margin:-6px -6px 14px;padding:16px 18px;border-radius:18px;background:linear-gradient(135deg,color-mix(in srgb,var(--fc) 75%,#000),var(--fc) 60%,color-mix(in srgb,var(--fc) 70%,#fff));color:#fff;box-shadow:0 10px 24px color-mix(in srgb,var(--fc) 28%,transparent)}
.pmh h2{margin:0;color:#fff!important;font-size:19px}.pmh small{opacity:.85;font-size:12.5px}
.pmc{background:linear-gradient(180deg,#fff,color-mix(in srgb,var(--fc) 4%,#F8FAFD));border:1px solid color-mix(in srgb,var(--fc) 14%,#E5E9F2);border-radius:16px;padding:6px 14px 14px}
.pms label{font-weight:600;color:#334155}.pms input,.pms select,.pms textarea{border-radius:11px!important;border:1px solid #D5DEE8!important;background:#fff!important}
.pms input:focus,.pms select:focus,.pms textarea:focus{border-color:var(--fc)!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--fc) 15%,transparent)!important;outline:0}
.pms .chips button.on{background:var(--fc)!important;border-color:var(--fc)!important;color:#fff!important}
.pmgo{margin-top:12px!important;height:48px;border:0!important;border-radius:13px!important;background:linear-gradient(135deg,color-mix(in srgb,var(--fc) 80%,#000),var(--fc))!important;font-size:15px!important;box-shadow:0 10px 22px color-mix(in srgb,var(--fc) 30%,transparent)}
</style>`);
/* ===== Add employee: picking a designation fills the usual settings automatically ===== */
const EF_RULES=[[/warehouse|delivery|rider|picker|loader|packer/i,{u:'Warehouse · Pune',c:'Pune Camp',t:'camp',loc:'Anywhere',hol:'No public holidays (weekly off only)'}],[/goa|govaa/i,{u:'Goa Team',c:'Goa',t:'goa',loc:'Anywhere',hol:'No public holidays (weekly off only)'}],[/customer success|cse|support|tele/i,{u:'Customer Success',c:'Pune Camp',t:'ho',loc:'Office only',hol:'Gets public holidays'}],[/market|design|video|social|content|seo/i,{u:'Marketing',c:'Pune Camp',t:'ho',loc:'Office only',hol:'Gets public holidays'}],[/account/i,{u:'Accounts',c:'Pune Camp',t:'ho',loc:'Office only',hol:'Gets public holidays'}],[/\bhr\b|human|recruit/i,{u:'HR',c:'Pune Camp',t:'ho',loc:'Office only',hol:'Gets public holidays'}],[/operation|ops|coordinator/i,{u:'Operations',c:'Pune Camp',t:'ho',loc:'Office only',hol:'Gets public holidays'}]];
const efSetChip=(id,val)=>{const b=document.getElementById(id);if(!b)return;b.querySelectorAll('button[data-k]').forEach(x=>{const on=x.dataset.k===val;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})};
document.addEventListener('change',e=>{if(e.target.id!=='ef-d')return;const v=e.target.value,r=EF_RULES.find(([re])=>re.test(v));if(!r)return;const o=r[1];
 const u=document.getElementById('ef-u');if(u)u.value=o.u;const c=document.getElementById('ef-c2');if(c)c.value=o.c;efSetChip('ef-t',SHIFT[o.t]);efSetChip('ef-loc',o.loc);efSetChip('ef-hol',o.hol);
 const n=document.querySelector('.pef .efauto-note');const msg=`Filled for ${v}: ${o.u} · ${o.c} · ${SHIFT[o.t]} · attendance ${o.loc.toLowerCase()} · ${/No public/.test(o.hol)?'no public holidays':'public holidays'} — change anything if needed`;if(n)n.textContent=msg;else e.target.closest('.pefs').insertAdjacentHTML('beforeend',`<p class="efauto-note">${h(msg)}</p>`)});
document.head.insertAdjacentHTML('beforeend',`<style>.efauto-note{margin:10px 0 0;background:#ECFDF5;border:1px solid #A7F3D0;color:#065F46;border-radius:10px;padding:8px 10px;font-size:12.5px}</style>`);

/* ===== Teams: Snehal B = HR recruiter (HR team) · Snehal Z = accountant (Accounts team) ===== */
(function teamFix(){try{let ch=0;(D.projects||[]).forEach(p=>{if(!Array.isArray(p.m))return;const isHR=/^(hr|hrt)$/.test(p.id)||/^hr( team)?$/i.test((p.n||'').trim()),isAcc=/^(acc|acct|accounts?)$/i.test(p.id)||/^accounts?( team)?$/i.test((p.n||'').trim());
  if(isHR){['darshan','nameera','snehalb'].forEach(k=>{if(!p.m.includes(k)){p.m.push(k);ch=1}});if(p.m.includes('snehalz')){p.m=p.m.filter(k=>k!=='snehalz');ch=1}}
  if(isAcc){['darshan','nameera','snehalz'].forEach(k=>{if(!p.m.includes(k)){p.m.push(k);ch=1}})}});
 if(P.snehalz&&!/account/i.test(P.snehalz.r||'')){P.snehalz.r='Accountant';ch=1}if(P.snehalb&&!/hr|recruit/i.test(P.snehalb.r||'')){P.snehalb.r='HR · Recruiter';ch=1}
 if(ch)save()}catch(e){}})();
/* ===== New task "Who?": always possible to pick anyone active, not only the team ===== */
const tkOthers=()=>{const all=(typeof assignable==='function'?assignable():STAFF).filter(k=>P[k]&&!isGone(k));const shown=[...document.querySelectorAll('#nwho button[data-k]')].map(b=>b.dataset.k);return all.filter(k=>!shown.includes(k))};
const tkOthersUI=()=>`<div class="tkox"><select id="tkox" aria-label="Assign to someone else"><option value="">＋ Someone else…</option></select></div>`;
const tkOthersFill=()=>{const s=document.getElementById('tkox');if(!s)return;if(!document.getElementById('nwho')){s.parentElement.style.display='none';return}const L=tkOthers();s.innerHTML=`<option value="">＋ Someone else… (${L.length})</option>`+L.map(k=>`<option value="${k}">${h(nm(k))}${P[k].r?' · '+h(String(P[k].r).split('·')[0].trim()):''}</option>`).join('');s.parentElement.style.display=L.length?'':'none'};
const _tNewO=A.tNew;A.tNew=e=>{_tNewO(e);setTimeout(tkOthersFill,0)};
new MutationObserver(()=>{const w=document.getElementById('tkfwho');if(w&&!document.getElementById('tkox')){w.insertAdjacentHTML('afterend',tkOthersUI());tkOthersFill()}const b=document.getElementById('nwho'),s=document.getElementById('tkox');if(b&&s&&s.dataset.n!==String(b.children.length)){s.dataset.n=b.children.length;tkOthersFill()}}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('change',e=>{if(e.target.id==='tkfteam'||e.target.id==='npp'||(e.target.dataset&&e.target.dataset.ch==='tkfteam'))setTimeout(tkOthersFill,30);if(e.target.id!=='tkox'||!e.target.value)return;const k=e.target.value,box=document.getElementById('nwho');if(!box)return;
 const b=document.createElement('button');b.type='button';b.dataset.a='pick';b.dataset.k=k;b.textContent=nmF(k);const multi=box.dataset.multi==='1';if(!multi)box.querySelectorAll('button').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false')});b.className='on';b.setAttribute('aria-pressed','true');box.appendChild(b);
 const no=document.getElementById('no');if(no&&(!multi||!box.querySelector('button.on:not([data-k="'+k+'"])')))no.value=k;tkOthersFill()});
document.head.insertAdjacentHTML('beforeend',`<style>.tkox{margin-top:8px}.tkox select{height:40px;border-radius:999px!important;border:1.5px dashed #94A3B8!important;background:#fff!important;color:#1E3A8A;font-weight:600;padding:0 14px!important;width:auto;max-width:100%}</style>`);
