/* ===================== Exit plan (Darshan, 18 Dec) =====================
   When someone leaves, their work is settled BEFORE the login is switched off — the same way as a leave plan.
   Employee Master → Status → "Exited" opens the Exit plan when the person still has work:
     1. Projects they own → pick the new owner (required).
     2. Open tasks they own → Give to someone · or Delete.
     3. Tasks they help on → take them off.
   "Finish exit" only works when everything is settled; then the login is switched off as before.
   Every choice is written in the task's history. */
const XP={k:'',id:'',ok:''};
const xpPpl=k=>(typeof tkStaffKeys==='function'?tkStaffKeys():(D.emp||[]).filter(e=>e.st==='Active').map(e=>e.k)).filter(p=>p&&p!==k).sort((a,b)=>nmF(a).localeCompare(nmF(b)));
const xpOwn=p=>{try{return typeof tkPjOwn==='function'?tkPjOwn(p):p.own}catch(e){return p.own}};
function xpWork(k){
 const T=(D.tasks||[]).filter(t=>t&&!t.del&&t.st!=='Done');
 return {pj:(D.tkProj||[]).filter(p=>p&&!p.arch&&!p.mergedInto&&p.st!=='Done'&&xpOwn(p)===k),
  own:T.filter(t=>t.o===k),help:T.filter(t=>t.o!==k&&(t.with||[]).includes(k))}}
const xpLeft=w=>w.pj.length+w.own.length+w.help.length;
function xpOpts(k,sel){return `<option value="">Choose…</option>`+xpPpl(k).map(p=>`<option value="${p}"${p===sel?' selected':''}>${h(nmF(p))}</option>`).join('')}
function xpDraw(){const k=XP.k,e=(D.emp||[]).find(x=>x.id===XP.id)||{n:nmF(k)},w=xpWork(k),n=xpLeft(w),first=String(e.n||nmF(k)).split(' ')[0];
 const sec=(t,c,body)=>`<div class="xp-s"><div class="xp-h"><b>${t}</b><span class="${c?'bad':'ok'}">${c?c+' to settle':'✓ settled'}</span></div>${body}</div>`;
 const pj=w.pj.map(p=>`<div class="xp-r"><div class="xp-t"><b>${h(p.n||p.name||'Project')}</b><small>Project owner</small></div><select data-xpo="${p.id}" aria-label="New owner of ${h(p.n||'')}">${xpOpts(k)}</select></div>`).join('');
 const own=w.own.map(t=>`<div class="xp-r"><div class="xp-t"><b>${h(t.t)}</b><small>${t.due?'due '+fmt(t.due):'no due date'}${t.st?' · '+h(t.st):''}</small></div><select data-xpg="${t.id}" aria-label="Give ${h(t.t)} to">${xpOpts(k)}</select><button class="btn sm sec xp-del" data-a="xpDel" data-id="${t.id}">Delete</button></div>`).join('');
 const help=w.help.map(t=>`<div class="xp-r"><div class="xp-t"><b>${h(t.t)}</b><small>Owner: ${h(nmF(t.o))}</small></div><button class="btn sm sec" data-a="xpOff" data-id="${t.id}">Take ${h(first)} off</button></div>`).join('');
 sheet(`<div class="xp"><h3>Exit plan · ${h(e.n||nmF(k))}</h3><p class="mut sm">Settle ${h(first)}'s work before the login is switched off. Every change is written in the task history.</p>
  <div class="xp-sum ${n?'bad':'ok'}">${n?`⚠ ${n} item${n>1?'s':''} still with ${h(first)}`:`✓ Everything is settled — ${h(first)} can be exited`}</div>
  ${w.own.length>1?`<div class="xp-all"><span>Give all ${w.own.length} tasks to</span><select data-xpall="1">${xpOpts(k)}</select></div>`:''}
  ${sec('Projects '+h(first)+' owns',w.pj.length,pj||'<p class="mut sm">None</p>')}
  ${sec('Open tasks '+h(first)+' owns',w.own.length,own||'<p class="mut sm">None</p>')}
  ${sec('Tasks '+h(first)+' helps on',w.help.length,(w.help.length>1?`<button class="btn sm sec" data-a="xpOffAll" style="margin-bottom:6px">Take ${h(first)} off all ${w.help.length}</button>`:'')+(help||'<p class="mut sm">None</p>'))}
  <div class="xp-ft"><button class="btn sec" data-a="closeM">Later</button><button class="btn ${n?'dis':''}" data-a="xpFinish" ${n?'aria-disabled="true"':''}>Finish exit · switch off login</button></div></div>`)}
const xpWhy=()=>'Exit of '+nmF(XP.k);
const xpSync=()=>{save();try{if(typeof tksPush==='function')tksPush(true)}catch(x){}try{if(typeof tsPush==='function')tsPush()}catch(x){}};
function xpGive(t,to){const old=t.o;t.o=to;t.with=(t.with||[]).filter(x=>x!==to&&x!==XP.k);tkLog(t,{k:'ev',e:'own',t:'Given to '+nmF(to)+' (was '+nmF(old)+')',why:xpWhy()})}
document.addEventListener('change',ev=>{const s=ev.target;if(!s||!s.dataset||!XP.k||!s.value)return;
 if(s.dataset.xpo){const p=(D.tkProj||[]).find(x=>x.id===s.dataset.xpo);if(!p)return;p.own=s.value;const em=(typeof TS!=='undefined'&&TS.emp&&TS.emp[s.value])||null;if(em)p.ownEmp=em.id;else delete p.ownEmp;toast('Owner: '+nmF(s.value));xpSync();xpDraw();return}
 if(s.dataset.xpg){const t=(D.tasks||[]).find(x=>x.id===s.dataset.xpg);if(!t)return;xpGive(t,s.value);toast('Given to '+nmF(s.value));xpSync();xpDraw();return}
 if(s.dataset.xpall){xpWork(XP.k).own.forEach(t=>xpGive(t,s.value));toast('All given to '+nmF(s.value));xpSync();xpDraw()}});
A.xpDel=e=>{const t=(D.tasks||[]).find(x=>x.id===e.dataset.id);if(!t)return;if(!confirm('Delete "'+t.t+'"? It goes to the Trash.'))return;
 D.trash=D.trash||[];D.tasks=D.tasks.filter(x=>x!==t);D.trash.push({t,at:new Date().toISOString(),delBy:S.me,why:xpWhy(),exit:1});toast('Deleted');xpSync();xpDraw()};
const xpOff=t=>{t.with=(t.with||[]).filter(x=>x!==XP.k);tkLog(t,{k:'ev',e:'cc',t:nmF(XP.k)+' taken off this task',why:xpWhy()})};
A.xpOff=e=>{const t=(D.tasks||[]).find(x=>x.id===e.dataset.id);if(!t)return;xpOff(t);xpSync();xpDraw()};
A.xpOffAll=()=>{xpWork(XP.k).help.forEach(xpOff);xpSync();xpDraw()};
A.xpFinish=()=>{const w=xpWork(XP.k),n=xpLeft(w);if(n)return toast('Settle the '+n+' item'+(n>1?'s':'')+' above first');
 const sel=document.querySelector(`select[data-ch="empSt"][data-id="${XP.id}"]`);XP.ok=XP.id;closeM();
 if(sel){sel.value='Exited';sel.dispatchEvent(new Event('change',{bubbles:true}))}else toast('Work settled · now set the status to Exited');
 setTimeout(()=>{XP.ok=''},1500)};
A.xpOpen=e=>{const em=(D.emp||[]).find(x=>x.id===(e.dataset?e.dataset.id:e));if(!em)return;XP.k=em.k;XP.id=em.id;xpDraw()};
/* Employee Master status drop-down → Exited: open the plan first when work is left (runs before the old handler) */
document.addEventListener('change',ev=>{const t=ev.target;if(!t||!t.dataset||t.dataset.ch!=='empSt'||t.value!=='Exited')return;
 const em=(D.emp||[]).find(x=>x.id===t.dataset.id);if(!em||XP.ok===em.id||!isAdm())return;const w=xpWork(em.k);if(!xpLeft(w))return;
 ev.stopImmediatePropagation();t.value=em.st||'Active';XP.k=em.k;XP.id=em.id;xpDraw()},true);
document.head.insertAdjacentHTML('beforeend',`<style>
.xp h3{margin:0 0 4px}.xp-sum{margin:10px 0;padding:10px 12px;border-radius:10px;font-weight:700;font-size:13.5px}.xp-sum.bad{background:#FEF3F2;color:#B42318}.xp-sum.ok{background:#ECFDF3;color:#067647}
.xp-s{margin:12px 0}.xp-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}.xp-h span{font-size:12px;font-weight:700}.xp-h .bad{color:#B42318}.xp-h .ok{color:#067647}
.xp-r{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--line,#EAECF0);flex-wrap:wrap}.xp-t{flex:1;min-width:160px}.xp-t b{display:block;font-size:13.5px;line-height:1.3}.xp-t small{color:var(--mut,#667085)}
.xp-r select,.xp-all select{min-width:150px;max-width:200px}.xp-all{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:13px;font-weight:600;flex-wrap:wrap}
.xp-ft{display:flex;justify-content:flex-end;gap:8px;margin-top:14px;position:sticky;bottom:0;background:var(--card,#fff);padding-top:8px}.xp-ft .dis{opacity:.45}
</style>`);
