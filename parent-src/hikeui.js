/* ===================== Salary hike from the Employee Master (11 Dec, Darshan) =====================
   • The edit (pen) sheet starts with a "Salary & hikes" card: current salary, past hikes, and
     "Give a hike / appraisal" (new salary or %, from which month, reason). Darshan's hikes are approved at once.
   • In the Employee Master list, everyone with a hike in the last 12 months shows a green "↑ 10% · Dec 26" tag
     next to their salary — so you can see at a glance whom you gave a hike or appraisal.
   • Hikes are now saved on the server (all devices see them) and the new salary goes to the employee record. */
const hkLast=id=>(D.hikes||[]).filter(k=>k.eid===id&&k.st==='Approved'&&isSalChange(k.type)).sort((a,b)=>b.eff.localeCompare(a.eff))[0];
const hkPct=k=>k&&k.old?Math.round((k.nw-k.old)/k.old*1000)/10:null;
const hkMon=d=>new Date(d+'T12:00:00').toLocaleDateString('en-IN',{month:'short',year:'2-digit'});
/* ---- server sync ---- */
async function hkPut(k){if(typeof LIVE==='undefined'||!LIVE||!LV.ok)return;try{await lapi('PUT','/api/admin/hikes/'+encodeURIComponent(k.id),k)}catch(x){toast('Hike not saved on the server: '+x.message)}}
async function hkSalPush(k){if(typeof LIVE==='undefined'||!LIVE||!LV.ok||k.st!=='Approved'||!isSalChange(k.type))return;const x=D.emp.find(e=>e.id===k.eid);if(!x||!x.rid||!x.sal)return;try{await lapi('PATCH','/api/admin/employees/'+x.rid,{salary_inhand:x.sal,...(k.desig?{designation:x.desig}:{})})}catch(e){toast('Salary not updated on the server: '+e.message)}}
const hkWrap=name=>{const f=A[name];if(!f)return;A[name]=function(){const before=JSON.stringify(D.hikes||[]);const r=f.apply(this,arguments);try{const old=new Map(JSON.parse(before).map(k=>[k.id,JSON.stringify(k)]));(D.hikes||[]).forEach(k=>{if(old.get(k.id)!==JSON.stringify(k)){hkPut(k);hkSalPush(k)}})}catch(x){}return r}};
['hkSave','hkOk','hkNo'].forEach(hkWrap);
let HKL=0;
{const _r=render;render=function(){const o=_r.apply(this,arguments);if(!HKL&&typeof LIVE!=='undefined'&&LIVE&&LV.ok&&isAdm()){HKL=1;lapi('GET','/api/admin/hikes').then(r=>{const srv=r.hikes||[],ids=new Set(srv.map(k=>k.id));const local=(D.hikes||[]).filter(k=>!ids.has(k.id));D.hikes=[...srv,...local];local.forEach(hkPut);save();try{_r()}catch(x){}try{hkDecorate()}catch(x){}}).catch(()=>{HKL=0})}try{hkDecorate()}catch(x){}return o}}
/* ---- Employee Master list: hike tag next to the salary ---- */
function hkDecorate(){if(S.v!=='people')return;const tb=document.querySelector('#main .xsheet.master table');if(!tb||tb.dataset.hk===String((D.hikes||[]).length))return;tb.dataset.hk=String((D.hikes||[]).length);
 const ths=[...tb.querySelectorAll('thead th')],si=ths.findIndex(t=>t.textContent.trim()==='Salary');if(si<0)return;const yr=addD(TODAY,-365);
 tb.querySelectorAll('tbody tr').forEach(tr=>{const b=tr.querySelector('[data-id]');if(!b)return;const k=hkLast(b.dataset.id);const td=tr.children[si];if(!td||td.querySelector('.hkchip'))return;
  if(k&&k.eff>=yr){const p=hkPct(k);td.insertAdjacentHTML('beforeend',`<span class="hkchip" title="${h(k.type)} from ${fmt(k.eff)}: ${inr(k.old)} → ${inr(k.nw)}${k.why?' · '+h(k.why):''}">↑ ${p!=null?p+'%':h(k.type)} · ${hkMon(k.eff)}</span>`);tr.classList.add('hkrow')}})}
/* ---- edit sheet: Salary & hikes card ---- */
{const _ee=A.empEdit;A.empEdit=function(e){const o=_ee.apply(this,arguments);try{const x=D.emp.find(y=>y.id===e.dataset.id),sh=document.querySelector('#ov .sheet');if(x&&sh&&!sh.querySelector('.hkcard')){
 const L=(D.hikes||[]).filter(k=>k.eid===x.id&&isSalChange(k.type)).sort((a,b)=>b.eff.localeCompare(a.eff)),last=L.find(k=>k.st==='Approved'),wait=L.find(k=>/^Waiting/.test(k.st));
 const card=`<div class="hkcard"><div class="hkc-h"><div><small>SALARY &amp; HIKES</small><b>${x.sal?inr(x.sal)+' / month':'Salary not set'}</b>${last?`<span>Last: <b style="color:#1F9D55">↑ ${hkPct(last)!=null?hkPct(last)+'%':last.type}</b> from ${fmt(last.eff)} (${inr(last.old)} → ${inr(last.nw)})</span>`:'<span>No hike given yet</span>'}${wait?`<span style="color:#B54708">⏳ ${h(wait.type)} to ${inr(wait.nw)} waiting for approval</span>`:''}</div>
  <button class="btn hkc-go" data-a="hkFor" data-id="${x.id}">💹 Give a hike / appraisal</button></div>
  ${L.length?`<div class="hkc-l">${L.slice(0,4).map(k=>`<div><span>${fmt(k.eff)}</span><b>${h(k.type)}</b><span>${inr(k.old)} → <b>${inr(k.nw)}</b></span><em class="${k.st==='Approved'?'ok':k.st==='Rejected'?'no':'w'}">${k.st==='Approved'?'+'+hkPct(k)+'%':h(k.st)}</em></div>`).join('')}</div>`:''}</div>`;
 const h2=sh.querySelector('h2')?sh.querySelector('h2').closest('.efh')||sh.querySelector('h2'):null;if(h2)h2.insertAdjacentHTML('afterend',card);else sh.insertAdjacentHTML('afterbegin',card)}}catch(x){}return o}}
A.hkFor=e=>{const id=e.dataset.id;A.hkNew({dataset:{id}});setTimeout(()=>{const s=document.getElementById('hk-e');if(s&&s.value!==id){s.value=id;s.dispatchEvent(new Event('change',{bubbles:true}))}},0)};
document.head.insertAdjacentHTML('beforeend',`<style>
.hkchip{display:inline-block;margin-left:6px;background:#E7F6EE;color:#1E7A4C;border-radius:999px;padding:1px 8px;font-size:11.5px;font-weight:800;white-space:nowrap;cursor:help}
.xsheet.master tr.hkrow td.stk b{color:#1E7A4C}
.hkcard{border:1px solid #CDEBDB;background:linear-gradient(135deg,#F2FBF6,#fff);border-radius:14px;padding:12px 14px;margin:10px 0 14px;transition:transform .16s,box-shadow .16s}.hkcard:hover{transform:scale(1.01);box-shadow:0 12px 26px -16px rgba(16,24,40,.35)}
.hkc-h{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.hkc-h>div{flex:1;min-width:200px;display:flex;flex-direction:column;gap:2px}.hkc-h small{font-size:10.5px;font-weight:800;letter-spacing:.06em;color:#1E7A4C}.hkc-h>div>b{font:800 18px Outfit,sans-serif;color:#101828}.hkc-h span{font-size:12.5px;color:#475467}
.hkc-go{background:#1F9D55!important;border-color:#1F9D55!important;white-space:nowrap}
.hkc-l{margin-top:10px;border-top:1px dashed #CDEBDB;padding-top:8px;display:flex;flex-direction:column;gap:4px}.hkc-l>div{display:grid;grid-template-columns:110px 90px 1fr auto;gap:8px;font-size:12.5px;align-items:center}.hkc-l em{font-style:normal;font-weight:800;font-size:11.5px;border-radius:999px;padding:1px 8px}.hkc-l em.ok{background:#E7F6EE;color:#1E7A4C}.hkc-l em.no{background:#FEE4E2;color:#B42318}.hkc-l em.w{background:#FEF0C7;color:#B54708}
</style>`);
/* 11 Dec (Darshan): Offer letter / Appointment / Docs — each click just changes the status, no window:
   Allotted (Submitted for docs) → Pending → N/A → back. Files are attached from the edit (pen) window → 📎 Documents. */
{const _eo=A.edOpen;A.edOpen=function(e){if(!(e&&e.classList&&e.classList.contains('edc')))return _eo.apply(this,arguments);
 const id=e.dataset.id,f=e.dataset.f,x=D.emp.find(y=>y.id===id);if(!x)return;const yes=f==='docs'?'Submitted':'Allotted',C=f==='docs'?[yes,'Pending']:[yes,'Pending','N/A'];
 const cur=x[f]==='—'?'N/A':x[f],nx=C[(C.indexOf(cur)+1)%C.length]||yes;x[f]=nx;logA('Employee '+x.id+' '+f+' → '+nx);save();/* update the cell in place — no re-draw, so the table stays where you scrolled */const tn=[...e.childNodes].find(n=>n.nodeType===3);if(tn)tn.nodeValue=nx;else e.insertBefore(document.createTextNode(nx),e.firstChild);e.classList.toggle('on',nx===yes);e.classList.toggle('na',nx==='N/A');toast(ED_T[f]+' · '+x.n.split(' ')[0]+': '+nx)}}
/* 11 Dec (Darshan): Employee Master page — zoom + shadow on every option: team tabs, Org chart / Login / Work access cards, Active/Exited/All, birthdays, table rows */
document.head.insertAdjacentHTML('beforeend',`<style>
.hrg>button,.hrcard,.hrback,.mtool .chips>button,.mtool .chip,.bdline,.ocard,.hrsub>button{transition:transform .18s cubic-bezier(.2,.8,.2,1),box-shadow .18s,background .18s}
.hrg>button:hover{transform:translateY(-2px) scale(1.02);box-shadow:0 14px 28px -14px rgba(0,110,120,.55);z-index:1;position:relative}
.hrcard{box-shadow:0 2px 6px -3px rgba(16,40,80,.15)}
.hrcard:hover,.hrback:hover{transform:translateY(-3px) scale(1.03);box-shadow:0 16px 30px -14px rgba(16,60,120,.45)}
.hrcard.on{box-shadow:0 10px 24px -12px rgba(0,120,130,.6)}
.mtool .chips>button:hover,.mtool .chip:hover,.hrsub>button:hover{transform:translateY(-2px) scale(1.06);box-shadow:0 10px 20px -10px rgba(36,64,142,.5)}
.bdline:hover{transform:scale(1.01);box-shadow:0 12px 24px -14px rgba(200,120,0,.5)}
.ocard:hover{transform:translateY(-2px) scale(1.04);box-shadow:0 14px 26px -12px rgba(16,40,80,.4)}
#main .mtbl tbody tr,#main table tbody tr{transition:transform .14s,box-shadow .14s,background .14s}
#main table tbody tr:hover{background:#F4F8FF;box-shadow:0 8px 18px -12px rgba(36,64,142,.45);transform:scale(1.003);position:relative;z-index:1}
#main td .tgl,#main td .edc{transition:transform .14s,box-shadow .14s}#main td .tgl:hover{transform:scale(1.1);box-shadow:0 6px 14px -6px rgba(0,0,0,.3)}
@media (prefers-reduced-motion:reduce){.hrg>button,.hrcard,.mtool .chips>button,.ocard,#main table tbody tr{transition:none!important;transform:none!important}}
</style>`);
/* 11 Dec (Darshan): attendance sheet — "NS" replaced by a clear "⏳ Not in yet" mark (day not started yet) */
ACODE.NS=['Not started their day yet','r'];
function nsFix(){document.querySelectorAll('button.ac.NS,span.ac.NS').forEach(b=>{if(b.dataset.ns)return;b.dataset.ns=1;b.innerHTML='Not in';b.title=(b.title||'').replace('Not started','Not started their day yet')})}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{nsFix()}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>.ac.NS{display:inline-flex;align-items:center;justify-content:center;line-height:1;font-size:9.5px!important;font-weight:800;letter-spacing:-.1px;white-space:nowrap;padding:0 3px!important;min-width:40px;background:#FFF1E6!important;color:#C2410C!important;border:1px dashed #F59E0B!important}.ac.NS small{font-size:8.5px;font-weight:800;letter-spacing:.2px;margin-top:1px;text-transform:uppercase}</style>`);
/* 11 Dec (Darshan): upcoming birthdays move up into the HR Desk header (next to the search bar), with a clean date badge */
{const _pv=V.people;V.people=function(){let o=_pv.apply(this,arguments);/* 18 Dec: on every HR Desk tab */if(!['nameera','darshan'].includes(S.me))return o;
 const L=D.emp.filter(e=>e.st==='Active'&&e.dob&&empBdayIn(e.dob)<=30).sort((a,b)=>empBdayIn(a.dob)-empBdayIn(b.dob)).slice(0,4);
 o=o.replace(/<div class="bdline">[\s\S]*?<\/div>/,'');if(!L.length)return o;
 const pill=e=>{const n=empBdayIn(e.dob),d=new Date(addD(TODAY,n)+'T12:00:00'),w=n===0?'Today 🎉':n===1?'Tomorrow':d.toLocaleDateString('en-IN',{weekday:'long'});
  return `<button class="bdp ${n<=1?'soon':''}" data-a="empView" data-id="${e.id}" title="${h(e.n)} · birthday ${d.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}"><em><b>${d.getDate()}</b>${d.toLocaleDateString('en-IN',{month:'short'})}</em><span><b>${h(e.n.split(' ').slice(0,2).join(' '))}</b><small>${w}</small></span></button>`};
 const bar=`<div class="bdhd" aria-label="Upcoming birthdays"><span class="bdic">🎂</span>${L.map(pill).join('')}</div>`;
 return o.replace(/(<div class="hrxh-t">[\s\S]*?<\/small><\/div><\/div>)/,'$1'+bar)}}
document.head.insertAdjacentHTML('beforeend',`<style>
@media(min-width:901px){.hrxh{flex-wrap:nowrap!important}.hrxh .hrxh-s{flex:0 1 270px}.hrxh:has(.bdhd) .hrxh-t small{display:none}.hrxh .hrxh-t{flex:none}}
.bdhd{display:flex;align-items:center;gap:8px;flex:1 1 0;min-width:0;overflow-x:auto;scrollbar-width:none;padding:2px 4px}.bdhd::-webkit-scrollbar{display:none}
.bdic{font-size:20px;flex:none;filter:drop-shadow(0 2px 6px rgba(255,190,90,.5))}
.bdp{display:flex;align-items:center;gap:9px;flex:none;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:5px 12px 5px 5px;color:#fff;cursor:pointer;font:inherit;text-align:left;transition:transform .16s,box-shadow .16s,background .16s}
.bdp:hover{transform:translateY(-2px) scale(1.04);background:rgba(255,255,255,.14);box-shadow:0 12px 24px -12px rgba(0,0,0,.6)}
.bdp em{display:flex;flex-direction:column;align-items:center;justify-content:center;width:38px;height:38px;border-radius:10px;background:linear-gradient(160deg,#FFB547,#FF7A45);color:#fff;font-style:normal;font-size:9.5px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;line-height:1}
.bdp em b{font-size:16px;letter-spacing:0;margin-bottom:1px}.bdp>span{display:flex;flex-direction:column;line-height:1.2}.bdp>span b{font-size:13px;white-space:nowrap}.bdp small{font-size:11px;color:#B9C6E4}
.bdp.soon{border-color:#FFB547;background:rgba(255,181,71,.16)}.bdp.soon small{color:#FFD27A;font-weight:700}
@media(max-width:900px){.bdhd{order:3;flex-basis:100%}}
</style>`);

/* 11 Dec (Darshan): attendance sheet — no small red (late) / blue (edited) dots; hover still tells it */
document.head.insertAdjacentHTML('beforeend','<style>.ac.lt:after,.ac.ed:before{display:none!important}</style>');
/* Employee Master: "Login" column → "App" — Using app / Not signed in yet (fills itself when they sign in to the phone app) */
{const _pm=pMaster;pMaster=function(){let o=_pm.apply(this,arguments);return o.replace(/>Login<\/th>/,' title="Has this person signed in to the JDAC phone app?">App</th>').replace(/>Logged in</g,'>Using app<').replace(/>Not yet</g,'>Not signed in yet<')}}
/* 11 Dec (Darshan): attendance sheet — today's count strip (Present · Not in yet · Leave · Absent); tap "Not in yet" to see only them.
   P / HD / L / A / Pay days numbers made big and bold. */
{const _pv=V.people;V.people=function(){let o=_pv.apply(this,arguments);if(S.ptab!=='att')return o;
 const A0=D.emp.filter(e=>e.st==='Active'),s=e=>attOf(e,TODAY),n=f=>A0.filter(e=>f(s(e))).length;
 const ni=n(x=>x==='NS'),pr=n(x=>x==='P'||x==='HD'),lv=n(x=>x==='L'||x==='WO'||x==='H'),ab=n(x=>x==='A');
 const strip=`<div class="atstrip"><span class="atl">Today</span><span class="atk g"><b>${pr}</b>Present</span><button class="atk r ${S.attNI?'on':''}" data-a="attNIT" aria-pressed="${!!S.attNI}"><b>${ni}</b>Not in yet${S.attNI?' · showing only them ✕':' · tap to see'}</button><span class="atk b"><b>${lv}</b>Leave / off</span><span class="atk a"><b>${ab}</b>Absent</span></div>`;
 return o.replace('<div class="xsheet"><table>',strip+'<div class="xsheet atsheet"><table>')}}
A.attNIT=()=>{S.attNI=!S.attNI;render()};
function attNIfix(){if(S.ptab!=='att')return;document.querySelectorAll('.atsheet tbody tr').forEach(tr=>{tr.style.display=S.attNI&&!tr.querySelector(`button.ac.NS[data-d="${TODAY}"]`)?'none':''})}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{attNIfix()}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
.atstrip{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 10px}.atl{font-size:12px;font-weight:800;color:#667085;text-transform:uppercase;letter-spacing:.5px;margin-right:2px}
.atk{display:inline-flex;align-items:center;gap:7px;border-radius:12px;padding:7px 12px;font-size:13px;font-weight:700;border:1px solid transparent;font-family:inherit;transition:transform .16s,box-shadow .16s}
.atk b{font-size:18px;line-height:1}.atk.g{background:#E8F7EE;color:#1F7A45}.atk.b{background:#EAF1FF;color:#24408E}.atk.a{background:#FDECEC;color:#B42318}
.atk.r{background:#FFF1E6;color:#C2410C;border:1px dashed #F59E0B;cursor:pointer}.atk.r.on{background:#C2410C;color:#fff;border-style:solid}.atk.r:hover{transform:translateY(-2px) scale(1.04);box-shadow:0 10px 20px -10px rgba(194,65,12,.6)}
.atsheet tbody td:nth-last-child(-n+5){font-size:16px!important;font-weight:800!important}
.atsheet thead th:nth-last-child(-n+5){font-size:13px!important;font-weight:800!important;color:#1E2B6B!important}
</style>`);
/* 11 Dec (Darshan): Group by "＋ Add level" — a proper button with a dropdown card (zoom + shadow on each choice), Tasks and CRM list */
function tkgAddFix(){document.querySelectorAll('.tkg-add select:not([data-nice])').forEach(sel=>{sel.dataset.nice=1;sel.style.display='none';
 const opts=[...sel.options].filter(o=>o.value);if(!opts.length)return;
 sel.insertAdjacentHTML('afterend',`<button type="button" class="tkg-addb" aria-haspopup="true" aria-expanded="false"><span>＋</span>Add level</button><div class="tkg-addm" role="menu" hidden><div class="tkg-addh">Group the list by…</div>${opts.map(o=>`<button type="button" role="menuitem" data-v="${h(o.value)}">${h(o.textContent)}</button>`).join('')}</div>`);
 const b=sel.parentNode.querySelector('.tkg-addb'),m=sel.parentNode.querySelector('.tkg-addm');
 b.onclick=e=>{e.stopPropagation();m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden))};
 m.onclick=e=>{const x=e.target.closest('button[data-v]');if(!x)return;m.hidden=true;sel.value=x.dataset.v;sel.dispatchEvent(new Event('change',{bubbles:true}))}})}
document.addEventListener('click',e=>{if(!e.target.closest('.tkg-add'))document.querySelectorAll('.tkg-addm:not([hidden])').forEach(m=>m.hidden=true)});
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{tkgAddFix()}catch(x){}return o}}
/* birthday date badges: each one its own colour */
const BD_COL=[['#EC4899','#BE185D'],['#8B5CF6','#6D28D9'],['#14B8A6','#0F766E'],['#F59E0B','#C2410C']];
function bdColor(){document.querySelectorAll('.bdhd .bdp').forEach((p,i)=>{const c=BD_COL[i%BD_COL.length],em=p.querySelector('em');if(em)em.style.background=`linear-gradient(160deg,${c[0]},${c[1]})`;p.style.borderColor=c[0]+'99'})}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{bdColor()}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
.tkg-add{position:relative}
.tkg-addb{display:inline-flex;align-items:center;gap:7px;border:1.5px dashed #9DB4F0;background:#F4F7FF;color:#24408E;border-radius:999px;padding:6px 14px 6px 8px;font:inherit;font-size:13px;font-weight:800;cursor:pointer;transition:transform .16s,box-shadow .16s,background .16s}
.tkg-addb span{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#2F6BE0;color:#fff;font-size:14px;line-height:1}
.tkg-addb:hover,.tkg-addb[aria-expanded="true"]{transform:translateY(-1px) scale(1.04);background:#fff;border-style:solid;box-shadow:0 10px 22px -12px rgba(36,64,142,.55)}
.tkg-addm{position:absolute;right:0;top:calc(100% + 8px);z-index:60;min-width:220px;background:#fff;border:1px solid #E4E7EC;border-radius:16px;padding:8px;box-shadow:0 24px 48px -18px rgba(16,40,80,.45);animation:tkgin .16s ease-out}
.tkg-addh{font-size:11px;font-weight:800;color:#98A2B3;text-transform:uppercase;letter-spacing:.5px;padding:4px 10px 6px}
.tkg-addm button{display:block;width:100%;text-align:left;border:0;background:none;border-radius:10px;padding:9px 12px;font:inherit;font-size:13.5px;font-weight:600;color:#1E2B6B;cursor:pointer;transition:transform .14s,box-shadow .14s,background .14s}
.tkg-addm button:hover{background:#F0F5FF;transform:scale(1.04);box-shadow:0 8px 18px -10px rgba(36,64,142,.5)}
@keyframes tkgin{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
</style>`);
