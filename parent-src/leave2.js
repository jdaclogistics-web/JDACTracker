/* ===================== Leave ↔ Tasks (Darshan, 9 Dec) =====================
   1. Leave is applied (by the employee, or HR adds it) → HR Desk · Leave requests, one line per leave (from–to).
   2. The line shows how many of that person's tasks fall on those days.
   3. Nameera opens the Leave plan: for every task → Move the date · Give to someone · Keep (will finish before leave).
      Every choice is written in the task's history.
   4. Approve (paid / unpaid) or Reject. Approved days are marked L/A on the attendance sheet.
   5. From then on, if anyone gives that person a task on a leave day, a warning comes up with the same 3 choices,
      and the person shows "🌴 On leave" in the task window and the people lists. */
const lvR=(f,t)=>f===t?fmt(f):fmt(f)+' – '+fmt(t);
const lvDays=(f,t)=>Math.round((new Date(t+'T12:00:00')-new Date(f+'T12:00:00'))/864e5)+1;
/* every pending/approved leave day we know of: [{k,d,st}] */
function lv2Days(){const M=new Map();
 (D.leave||[]).forEach(l=>{if(!['Pending','Approved'].includes(l.st)||!l.from)return;for(let d=l.from;d<=(l.to||l.from);d=addD(d,1)){const x=M.get(l.k+'|'+d);if(!x||l.st==='Approved')M.set(l.k+'|'+d,{k:l.k,d,st:l.st})}});
 (D.lvUp||[]).forEach(x=>{const o=M.get(x.k+'|'+x.d);if(!o||x.st==='Approved')M.set(x.k+'|'+x.d,x)});return [...M.values()]}
/* person's leaves grouped into ranges */
function lv2Ranges(k){const L=lv2Days().filter(x=>x.k===k).sort((a,b)=>a.d.localeCompare(b.d)),R=[];
 L.forEach(x=>{const r=R[R.length-1];if(r&&addD(r.to,1)===x.d&&r.st===x.st)r.to=x.d;else R.push({k,from:x.d,to:x.d,st:x.st})});return R}
const lv2RangeOn=(k,d)=>d?lv2Ranges(k).find(r=>d>=r.from&&d<=r.to):null;
/* the days a task is worked on: start..due (no start → the due day only), max 14 days */
function lv2Win(t){const e=t.due;if(!e)return [];let s=t.start&&t.start<=e?t.start:e;if(lvDays(s,e)>14)s=addD(e,-13);const o=[];for(let d=s;d<=e;d=addD(d,1))o.push(d);return o}
const lv2Key=(k,f,t)=>k+'|'+f+'|'+t;
/* tasks of person k that fall in [f,t] */
function lv2Tasks(k,f,t){return (D.tasks||[]).filter(x=>x.st!=='Done'&&!x.del&&(x.o===k||(x.with||[]).includes(k))&&lv2Win(x).some(d=>d>=f&&d<=t))}
/* 9 Dec (Darshan): a task moved past the leave starts the day after the leave, so it is no longer in the leave plan */
function lv2Past(t,to){if(!to||!t.due||t.due<=to)return;if(!t.start||t.start<=to){const s1=addD(to,1);t.start=s1<=t.due?s1:t.due}}
const lv2Kept=(x,k,f,t)=>(x.lvKeep||[]).includes(lv2Key(k,f,t));
const lv2Open=(k,f,t)=>lv2Tasks(k,f,t).filter(x=>!lv2Kept(x,k,f,t));
/* first working day after the leave (skips Sunday) */
const lv2After=t=>{let d=addD(t,1);if(new Date(d+'T12:00:00').getDay()===0)d=addD(d,1);return d};
/* ---------- HR Desk · Leave requests: one line per leave, with the task clash ---------- */
function lv2Groups(){const L=(D.leave||[]).slice().sort((a,b)=>a.k.localeCompare(b.k)||a.from.localeCompare(b.from)),G=[];
 L.forEach(l=>{const g=G[G.length-1];if(g&&g.k===l.k&&g.st===l.st&&g.why===l.why&&(g.type||'')===(l.type||'')&&addD(g.to,1)===l.from&&g.paid===l.paid){g.to=l.to||l.from;g.ids.push(l.id)}
  else G.push({id:l.id,ids:[l.id],k:l.k,from:l.from,to:l.to||l.from,st:l.st,why:l.why,type:l.type,at:l.at,paid:l.paid})});
 return G.sort((a,b)=>(a.st==='Pending'?0:1)-(b.st==='Pending'?0:1)||(a.st==='Pending'?a.from.localeCompare(b.from):b.from.localeCompare(a.from)))}
pLeave=function(){const G=lv2Groups(),adm=isAdm();
 const steps=[['1','Leave comes in','Staff apply in their app, or HR adds it here'],['2','See the clash','Their tasks on those days are counted'],['3','Settle the tasks','Move date · give to someone · keep — with the team head'],['4','Approve','Marked L / A on attendance; nobody can give them work on those days without a warning']];
 return `<div class="lv2how">${steps.map(s=>`<div><i>${s[0]}</i><b>${s[1]}</b><span>${s[2]}</span></div>`).join('')}</div>
 <div class="mtool"><span class="sm mut">Tap a leave to open its plan.</span><span class="sp"></span><button class="btn sm sec" data-a="leaveNew">${ic('plus')}Add leave for someone</button></div>
 <div class="lv2list">${G.map(g=>{const e=empOf(g.k)||{n:nm(g.k),id:''},all=lv2Tasks(g.k,g.from,g.to),open=all.filter(x=>!lv2Kept(x,g.k,g.from,g.to)),past=g.to<TODAY,live=['Pending','Approved'].includes(g.st)&&!past;
  const clash=!live?'':open.length?`<span class="lv2cl bad">⚠ ${open.length} task${open.length>1?'s':''} to settle</span>`:all.length?`<span class="lv2cl ok">✓ ${all.length} task${all.length>1?'s':''} settled</span>`:`<span class="lv2cl ok">✓ No tasks on these days</span>`;
  return `<button class="lv2row ${g.st}" data-a="lv2Plan" data-g="${g.id}"><span class="lv2p">${av(e.n)}<span><b>${h(e.n)}</b><small>${h((P[g.k]||{}).team||e.desig||'')}</small></span></span>
  <span class="lv2d"><b>${lvR(g.from,g.to)}</b><small>${g.type==='Half day'?'Half day':lvDays(g.from,g.to)+' day'+(lvDays(g.from,g.to)>1?'s':'')} · ${h(g.why||'')}</small></span>
  <span class="lv2s">${pill(g.st==='Pending'?'Waiting for approval':g.st+(g.paid===false?' · unpaid':''),g.st==='Approved'?'g':g.st==='Rejected'?'r':'a')}${clash}</span><span class="lv2go">›</span></button>`}).join('')||empty('No leave requests')}</div>`};
/* ---------- the Leave plan ---------- */
const lv2G=id=>lv2Groups().find(g=>g.id===id||g.ids.includes(id));
function lv2PlanHTML(g){const e=empOf(g.k)||{n:nm(g.k)},all=lv2Tasks(g.k,g.from,g.to),adm=isAdm();
 const open=all.filter(x=>!lv2Kept(x,g.k,g.from,g.to)),kept=all.filter(x=>lv2Kept(x,g.k,g.from,g.to)),nd=lv2After(g.to);
 const row=x=>{const helper=x.o!==g.k,ppl=tkTeamPPL(x).filter(p=>p!==g.k&&P[p]&&!lv2RangeOn(p,x.due)),tm=(D.projects||[]).find(p=>p.id===x.proj);
  return `<div class="lv2t"><div class="lv2tt"><button class="lnk" data-a="lv2Task" data-id="${x.id}">${h(x.t)}</button><small>${tm?h(String(tm.n||'').replace(/^xenmag$/i,'IT Team'))+' · ':''}due <b class="${x.due>=g.from&&x.due<=g.to?'red':''}">${fmt(x.due)}</b>${helper?' · '+h(nmF(g.k))+' is helping':''}</small></div>
  ${adm||x.by===S.me?`<div class="lv2a"><label>Move to<input type="date" value="${nd}" min="${TODAY}" data-lv2mv="${x.id}" data-g="${g.id}"></label><button class="btn sm sec" data-a="lv2Mv" data-id="${x.id}" data-g="${g.id}">Move</button>
  ${helper?`<button class="btn sm sec" data-a="lv2Rm" data-id="${x.id}" data-g="${g.id}">Take ${h(nmF(g.k))} off it</button>`:`<select data-lv2to="${x.id}" data-g="${g.id}" aria-label="Give to"><option value="">Give to…</option>${ppl.map(p=>`<option value="${p}">${h(nmF(p))}</option>`).join('')}</select>`}
  <button class="btn sm sec" data-a="lv2Keep" data-id="${x.id}" data-g="${g.id}" title="${h(nmF(g.k))} will finish it before the leave">Keep</button></div>`:''}</div>`};
 return `<div class="lv2pl"><div class="row nw" style="gap:12px;margin-bottom:6px;padding-right:44px">${av(e.n,'l')}<div style="flex:1"><h2 style="margin:0">${h(e.n)} — leave plan</h2><div class="mut sm">${lvR(g.from,g.to)} · ${g.type==='Half day'?'half day':lvDays(g.from,g.to)+(lvDays(g.from,g.to)>1?' days':' day')} · ${h(g.why||'')}</div></div>${pill(g.st==='Pending'?'Waiting for approval':g.st,g.st==='Approved'?'g':g.st==='Rejected'?'r':'a')}</div>
 <div class="lv2box"><b>${open.length?`⚠ ${open.length} task${open.length>1?'s':''} on these days — settle each one`:all.length?'✓ All tasks on these days are settled':'✓ No tasks on these days'}</b><span>Decide with the team head: move the date to after the leave, give it to someone in the team, or keep it if ${h(nmF(g.k))} will finish it before leaving. Each choice is written in the task's history.</span></div>
 ${open.map(row).join('')}
 ${kept.length?`<div class="lv2kh">Kept with ${h(nmF(g.k))} (will finish before leave)</div>${kept.map(x=>`<div class="lv2t done"><div class="lv2tt"><button class="lnk" data-a="lv2Task" data-id="${x.id}">${h(x.t)}</button><small>due ${fmt(x.due)}</small></div><button class="lnk" data-a="lv2Undo" data-id="${x.id}" data-g="${g.id}">Undo</button></div>`).join('')}`:''}
 ${g.st==='Pending'&&adm?`<div class="lv2ft"><button class="btn g" data-a="lv2Ap" data-g="${g.id}" data-c="L">Approve · paid</button><button class="btn sec" data-a="lv2Ap" data-g="${g.id}" data-c="A">Approve · unpaid</button><button class="btn sec" data-a="lv2Rj" data-g="${g.id}">Reject</button></div>`:''}
 ${g.st==='Approved'&&adm&&g.to>=TODAY?`<div class="lv2ft"><span class="mut sm" style="flex:1">Approved. Anyone giving ${h(nmF(g.k))} a task on these days now gets a warning.</span></div>`:''}</div>`}
A.lv2Plan=e=>{const g=lv2G(e.dataset.g);if(!g)return toast('Leave not found');S.lv2g=g.id;sheet(lv2PlanHTML(g));const s=document.querySelector('.sheet');if(s)s.classList.add('lv2sheet')};
const lv2Re=()=>{const g=S.lv2g&&lv2G(S.lv2g);const s=document.querySelector('.sheet.lv2sheet');if(g&&s){const x=s.querySelector('.lv2pl');if(x)x.outerHTML=lv2PlanHTML(g)}render()};
const lv2Why=g=>nmF(g.k)+' on leave '+lvR(g.from,g.to);
const lv2T=id=>(D.tasks||[]).find(x=>x.id===id);
A.lv2Task=e=>{closeM();A.tOpen({dataset:{id:e.dataset.id}})};
A.lv2Mv=e=>{const t=lv2T(e.dataset.id),g=lv2G(e.dataset.g);if(!t||!g)return;const i=document.querySelector(`[data-lv2mv="${t.id}"]`),v=i&&i.value;if(!v)return toast('Pick a date');
 const old=t.due;t.due=v;if(t.start&&t.start>v)delete t.start;lv2Past(t,g.to);tkLog(t,{k:'ev',e:'due',t:'Due '+fmt(old)+' → '+fmt(v),why:lv2Why(g)});save();toast('Moved to '+fmt(v));lv2Re()};
document.addEventListener('change',e=>{const s=e.target;if(!s||!s.dataset||!s.dataset.lv2to||!s.value)return;const t=lv2T(s.dataset.lv2to),g=lv2G(s.dataset.g);if(!t||!g)return;
 const old=t.o;t.o=s.value;t.with=(t.with||[]).filter(k=>k!==s.value);tkLog(t,{k:'ev',e:'own',t:'Given to '+nmF(s.value)+' (was '+nmF(old)+')',why:lv2Why(g)});save();toast('Given to '+nmF(s.value));lv2Re()});
A.lv2Rm=e=>{const t=lv2T(e.dataset.id),g=lv2G(e.dataset.g);if(!t||!g)return;t.with=(t.with||[]).filter(k=>k!==g.k);tkLog(t,{k:'ev',e:'cc',t:nmF(g.k)+' taken off this task',why:lv2Why(g)});save();lv2Re()};
A.lv2Keep=e=>{const t=lv2T(e.dataset.id),g=lv2G(e.dataset.g);if(!t||!g)return;(t.lvKeep=t.lvKeep||[]).push(lv2Key(g.k,g.from,g.to));tkLog(t,{k:'ev',e:'cc',t:'Stays with '+nmF(g.k)+' — will finish before the leave',why:lv2Why(g)});save();lv2Re()};
A.lv2Undo=e=>{const t=lv2T(e.dataset.id),g=lv2G(e.dataset.g);if(!t||!g)return;t.lvKeep=(t.lvKeep||[]).filter(x=>x!==lv2Key(g.k,g.from,g.to));save();lv2Re()};
/* approve / reject the whole leave (all its days) */
A.lv2Ap=async e=>{const g=lv2G(e.dataset.g);if(!g)return;const n=lv2Open(g.k,g.from,g.to).length;
 if(n&&!confirm(n+' task'+(n>1?'s are':' is')+' still not settled for these days. Approve anyway?'))return;
 const L=g.ids.map(id=>D.leave.find(x=>x.id===id)).filter(Boolean),code=e.dataset.c==='A'?'A':'L';
 try{for(const l of L)if(l.rid&&LIVE)await lapi('POST','/api/admin/leaves/'+l.rid+'/decide',{status:'Approved'})}catch(x){return toast('Not saved: '+x.message)}
 const em=empOf(g.k);L.forEach(l=>{l.st='Approved';l.paid=code==='L';if(em){D.attx[em.id]=D.attx[em.id]||{};for(let d=l.from;d<=l.to;d=addD(d,1))D.attx[em.id][d]=l.type==='Half day'?'HD':code}});
 try{logA('Leave approved · '+nm(g.k)+' '+lvR(g.from,g.to))}catch(x){}save();toast('Approved · '+nmF(g.k)+' '+lvR(g.from,g.to));const ng=lv2G(L[0].id);if(ng){S.lv2g=ng.id}lv2Re()};
A.lv2Rj=async e=>{const g=lv2G(e.dataset.g);if(!g)return;if(!confirm('Reject '+nmF(g.k)+'’s leave '+lvR(g.from,g.to)+'?'))return;const L=g.ids.map(id=>D.leave.find(x=>x.id===id)).filter(Boolean);
 try{for(const l of L)if(l.rid&&LIVE)await lapi('POST','/api/admin/leaves/'+l.rid+'/decide',{status:'Rejected'})}catch(x){return toast('Not saved: '+x.message)}
 L.forEach(l=>l.st='Rejected');save();closeM();render();toast('Rejected · '+nmF(g.k)+' is told')};
/* old per-day buttons (if anything still calls them) open the plan instead */
A.lvAp=e=>A.lv2Plan({dataset:{g:e.dataset.id}});A.lvRj=e=>A.lv2Rj({dataset:{g:e.dataset.id}});
/* HR adds leave for someone else → saved on the server too */
{const _s=A.lvSave;A.lvSave=async e=>{const k=val('lk')||S.me,f=val('lf'),t=val('lt')||f,why=val('lw'),ty=pick1('ltp')||'Full day';const n=D.leave.length;
 if(k===S.me||!LIVE||!isAdm())return _s(e);
 if(!f)return toast('Pick a date');if(t<f)return toast('End date is before start');if(!why)return toast('Add a reason');const em=empOf(k);if(!em||!em.rid)return toast('This person has no login yet');
 try{await lapi('POST','/api/admin/leaves',{emp_id:em.rid,from:f,to:t,kind:ty,reason:why})}catch(x){return toast('Not saved: '+x.message)}
 D.leave.push({id:nid('LV'),k,from:f,to:t,why,type:ty,st:'Pending',at:TODAY});save();toast('Leave added · waiting for approval');try{await lvLoad()}catch(x){}
 const g=lv2Groups().find(g=>g.k===k&&g.from<=f&&g.to>=f);if(g)A.lv2Plan({dataset:{g:g.id}});else{closeM();render()}}}
/* ---------- live: who is on leave, for everyone; group days into one request ---------- */
if(typeof LIVE!=='undefined'&&LIVE){const _ld=lvLoad;lvLoad=async function(){const r=await _ld.apply(this,arguments);
 try{const u=await lapi('GET','/api/leaves/upcoming');D.lvUp=(u.leaves||[]).map(x=>({k:lvKey({id:x.emp_id,name:x.name,username:x.username}),d:x.date,st:x.status}));render()}catch(x){}return r}}
/* ---------- warnings when work lands on a leave day ---------- */
const lv2Sig=t=>[t.o,(t.with||[]).join(','),t.start||'',t.due||'',(t.lvKeep||[]).join(',')].join('|');
let lv2Snap=null,lv2N=0;
function lv2Hits(t){if(!t||t.st==='Done'||t.del)return [];const W=lv2Win(t),o=[];[t.o,...(t.with||[])].filter(Boolean).forEach(k=>{const r=W.map(d=>lv2RangeOn(k,d)).find(Boolean);if(r&&!lv2Kept(t,k,r.from,r.to)&&r.to>=TODAY)o.push({k,...r})});return o}
function lv2Check(){const T=D.tasks||[];if(!lv2Snap){lv2Snap=new Map(T.map(t=>[t.id,lv2Sig(t)]));lv2N=T.length;return}
 const grew=T.length-lv2N,warn=[];T.forEach(t=>{const s=lv2Sig(t),o=lv2Snap.get(t.id);if(o===s)return;lv2Snap.set(t.id,s);
  if(o===undefined&&!(grew>0&&grew<=2&&t.by===S.me))return;lv2Hits(t).forEach(x=>warn.push({t,...x}))});lv2N=T.length;if(warn.length)lv2Warn(warn[0])}
function lv2Warn(w){const g=lv2Groups().find(g=>g.k===w.k&&g.from<=w.from&&g.to>=w.from);document.getElementById('lv2w')?.remove();
 document.body.insertAdjacentHTML('beforeend',`<div id="lv2w" role="alert"><b>🌴 ${h(nmF(w.k))} is on leave ${lvR(w.from,w.to)}${w.st==='Pending'?' (waiting for approval)':''}</b><span>“${h(w.t.t.slice(0,70))}” is due ${fmt(w.t.due)}. Move the date, give it to someone else, or keep it if it will be done before the leave.</span>
 <div><button class="btn sm" data-a="lv2WMv" data-id="${w.t.id}" data-d="${lv2After(w.to)}">Move to ${fmt(lv2After(w.to))}</button>${g?`<button class="btn sm sec" data-a="lv2WPlan" data-g="${g.id}">Open leave plan</button>`:''}<button class="btn sm sec" data-a="lv2WKeep" data-id="${w.t.id}" data-k="${w.k}" data-f="${w.from}" data-t="${w.to}">Keep</button></div><button class="lv2wx" data-a="lv2WX" aria-label="Close">✕</button></div>`)}
A.lv2WX=()=>document.getElementById('lv2w')?.remove();
A.lv2WMv=e=>{const t=lv2T(e.dataset.id);if(!t)return;const hit=lv2Hits(t),old=t.due;t.due=e.dataset.d;if(t.start&&t.start>t.due)delete t.start;hit.forEach(x=>lv2Past(t,x.to));tkLog(t,{k:'ev',e:'due',t:'Due '+fmt(old)+' → '+fmt(t.due),why:'on leave'});A.lv2WX();save();render();try{if(document.querySelector('#ov .tkw'))tkRe(t)}catch(x){}toast('Moved to '+fmt(t.due))};
A.lv2WKeep=e=>{const t=lv2T(e.dataset.id);if(!t)return;(t.lvKeep=t.lvKeep||[]).push(lv2Key(e.dataset.k,e.dataset.f,e.dataset.t));tkLog(t,{k:'ev',e:'cc',t:'Stays with '+nmF(e.dataset.k)+' — will finish before the leave'});A.lv2WX();save();render()};
A.lv2WPlan=e=>{A.lv2WX();A.lv2Plan(e)};
{const _sv=save;save=function(){const r=_sv.apply(this,arguments);try{lv2Check()}catch(x){console.warn(x)}return r}}
/* ---------- show "🌴 on leave" in the task window and the people lists ---------- */
function lv2Mark(){try{
 document.querySelectorAll('#ov .w3who .w3l').forEach(v=>{const w=v.closest('.tkw'),id=w&&(w.querySelector('[data-id]')||{}).dataset,t=id&&lv2T(id.id);if(!t)return;const x=lv2Hits(t).find(y=>y.k===t.o),c=v.querySelector('.lv2c');
  if(x&&!c){v.insertAdjacentHTML('beforeend',` <span class="lv2c" title="${h(nmF(t.o))} is on leave ${lvR(x.from,x.to)}">🌴 on leave</span>`);v.closest('.w3r').title=nmF(t.o)+' is on leave '+lvR(x.from,x.to)}else if(!x&&c)c.remove()});
 document.querySelectorAll('#tkreasS, select[data-tkge="o"], select[data-lv2to]').forEach(s=>{const t=lv2T(s.dataset.id||s.dataset.lv2to);if(!t)return;const W=lv2Win(t);
  [...s.options].forEach(o=>{if(!o.value)return;const base=o.dataset.lvb||(o.dataset.lvb=o.textContent);const r=W.map(d=>lv2RangeOn(o.value,d)).find(Boolean);const tx=r?base+'  — 🌴 on leave '+lvR(r.from,r.to):base;if(o.textContent!==tx)o.textContent=tx})})}catch(x){}}
new MutationObserver(()=>{clearTimeout(lv2Mark.t);lv2Mark.t=setTimeout(lv2Mark,40)}).observe(document.body,{childList:true,subtree:true});
document.head.insertAdjacentHTML('beforeend',`<style>
.lv2how{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:4px 0 14px}
.lv2how>div{background:#fff;border:1px solid #E4E7EC;border-radius:12px;padding:10px 12px;display:grid;grid-template-columns:26px 1fr;column-gap:8px;row-gap:2px;align-items:center}
.lv2how i{grid-row:span 2;width:26px;height:26px;border-radius:50%;background:#24408E;color:#fff;font-style:normal;font-weight:800;font-size:12px;display:grid;place-items:center}
.lv2how b{font-size:13px}.lv2how span{font-size:11.5px;color:#667085;line-height:1.35}
.lv2list{display:flex;flex-direction:column;gap:8px}
.lv2row{display:grid;grid-template-columns:minmax(170px,1.1fr) minmax(200px,1.4fr) auto 16px;gap:14px;align-items:center;width:100%;text-align:left;background:#fff;border:1px solid #E4E7EC;border-radius:12px;padding:10px 14px;cursor:pointer;font:inherit;color:inherit}
.lv2row:hover{border-color:#B9C6E4;background:#FAFBFF}.lv2row.Pending{border-left:4px solid #F59E0B}.lv2row.Approved{border-left:4px solid #16A34A}.lv2row.Rejected{opacity:.65}
.lv2p{display:flex;gap:10px;align-items:center;min-width:0}.lv2p span{display:flex;flex-direction:column;min-width:0}.lv2p small,.lv2d small{color:#667085;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lv2d{display:flex;flex-direction:column;min-width:0}.lv2d b{font-size:14px}
.lv2s{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;align-items:center}.lv2go{color:#98A2B3;font-size:20px}
.lv2cl{font-size:12px;font-weight:700;border-radius:20px;padding:3px 9px;white-space:nowrap}.lv2cl.bad{background:#FEF3F2;color:#B42318}.lv2cl.ok{background:#ECFDF3;color:#067647}
.sheet.lv2sheet{max-width:min(760px,96vw)!important}
.lv2box{background:#F5F8FF;border:1px solid #D6E2FF;border-radius:12px;padding:10px 14px;margin:12px 0;display:flex;flex-direction:column;gap:3px}.lv2box span{font-size:12.5px;color:#475467}
.lv2t{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;border:1px solid #E4E7EC;border-radius:12px;padding:10px 12px;margin-bottom:8px;background:#fff}
.lv2t.done{background:#F9FAFB}.lv2tt{display:flex;flex-direction:column;min-width:0;flex:1 1 240px}.lv2tt .lnk{text-align:left;font-weight:700;font-size:14px;padding:0}.lv2tt small{color:#667085;font-size:12px}.lv2tt .red{color:#C0392B}
.lv2a{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.lv2a label{display:flex;align-items:center;gap:6px;font-size:12px;color:#667085;margin:0}
.lv2a input[type=date]{height:32px;min-height:0;margin:0;font-size:13px;padding:0 8px;width:auto}.lv2a select{height:32px;min-height:0;margin:0;font-size:13px;width:auto;max-width:160px;padding:0 8px}
.lv2kh{font-size:12px;font-weight:700;color:#667085;margin:14px 0 6px;text-transform:uppercase;letter-spacing:.04em}
.lv2ft{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid #E4E7EC}
.lv2c{text-transform:none;letter-spacing:0;font-size:10.5px;font-weight:700;color:#B42318;background:#FEF3F2;border-radius:10px;padding:1px 7px;white-space:nowrap;position:relative;z-index:1}
#lv2w{position:fixed;right:18px;bottom:18px;z-index:9999;max-width:400px;background:#fff;border:1px solid #FECDCA;border-left:5px solid #F04438;border-radius:14px;box-shadow:0 12px 32px rgba(16,24,40,.18);padding:14px 40px 14px 16px;display:flex;flex-direction:column;gap:6px}
#lv2w span{font-size:13px;color:#475467}#lv2w>div{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}.lv2wx{position:absolute;top:8px;right:8px;border:0;background:none;font-size:14px;color:#98A2B3;cursor:pointer;width:28px;height:28px}
@media(max-width:760px){.lv2how{grid-template-columns:1fr 1fr;gap:6px}.lv2how span{display:none}.lv2how>div{padding:8px 10px}.lv2row{grid-template-columns:1fr 16px;gap:6px}.lv2row .lv2d,.lv2row .lv2s{grid-column:1}.lv2row .lv2go{grid-row:1;grid-column:2}.lv2s{justify-content:flex-start}#lv2w{left:10px;right:10px;bottom:80px;max-width:none}}
</style>`);
