/* ===== Subtasks with their own date + person, and "My work" (1 Dec 2026) =====
   Every checklist item is a subtask: tick, title, optional due date, optional person.
   "My work" (next to the Tasks search) lists my open tasks AND the subtasks given to me, by team. */
const sbCan=t=>isAdm()||[t.o,t.by,...(t.with||[]),...(t.cc||[])].includes(S.me);
const sbPeople=t=>{const ppl=new Set([t.o,t.by,...(t.with||[])].filter(Boolean));const pr=(D.projects||[]).find(p=>p.id===t.proj);(pr&&pr.m||[]).forEach(k=>ppl.add(k));tkStaffKeys().forEach(k=>ppl.add(k));const A=new Set(tkStaffKeys());return [...ppl].filter(k=>P[k]&&A.has(k)).sort((a,b)=>nmF(a).localeCompare(nmF(b)))};
const SBI={mine:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1M8.5 11l1.6 1.6L13 9.7M8.5 16.5h7"/></svg>',cal:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
 usr:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c1.2-3.6 4-5.4 7-5.4s5.8 1.8 7 5.4"/></svg>',
 lst:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6l1.5 1.5L7 5M3 12.5 4.5 14 7 11.5M11 6h10M11 12.5h10M11 19h10"/></svg>'};
S.sbCol=S.sbCol||{};
function sbHTML(t){const C=t.check||[],n=C.length,dn=C.filter(c=>c.d).length,can=sbCan(t),col=S.sbCol[t.id];
 const rows=C.map((c,i)=>{const late=!c.d&&c.due&&c.due<TODAY;
  return `<div class="sbr ${c.d?'dn':''} ${late?'late':''}" ${can?`draggable="true" data-sbdrag="${i}"`:''} data-tid="${t.id}">${can?'<span class="sbgrip" aria-hidden="true">⠿</span>':'<span class="sbgrip"></span>'}
  <input type="checkbox" class="sbcb" data-ch="tck" data-id="${t.id}" data-i="${i}" ${c.d?'checked':''} aria-label="Done">
  <span class="sbt" ${can?`data-a="sbEdit" data-id="${t.id}" data-i="${i}" title="Click to edit"`:''}>${h(c.t)}</span>
  ${can?`<button class="sbx" data-a="sbDel" data-id="${t.id}" data-i="${i}" title="Remove" aria-label="Remove">×</button>`:''}
  <button class="sbic ${c.due?'set':''} ${late?'late':''}" ${can?`data-a="sbDatePop" data-id="${t.id}" data-i="${i}"`:'disabled'} title="${c.due?'Due '+fmt(c.due):'Set date'}">${c.due?`<b>${fmt(c.due)}</b>`:SBI.cal}</button>
  <button class="sbic ${c.o?'set who':''}" ${can?`data-a="sbWhoPop" data-id="${t.id}" data-i="${i}"`:'disabled'} title="${c.o?h(nmF(c.o)):'Assign'}">${c.o?av(nm(c.o),'s'):SBI.usr}</button></div>`}).join('');
 return `<div class="tksec tksub"><div class="sbhd" data-a="sbCol" data-id="${t.id}"><span class="sbli">${SBI.lst}</span><b>SUBTASKS</b><span class="sbbar"><i style="width:${n?Math.round(dn/n*100):0}%"></i></span><span class="sbn">(${dn}/${n})</span><span class="sbch ${col?'':'open'}">⌄</span></div>
 ${col?'':`<div class="sbrows">${rows}</div>${can?`<div class="sbnew"><span>＋</span><input id="sbnew" data-id="${t.id}" placeholder="Add a subtask — press Enter" autocomplete="off"></div>`:''}`}</div>`}
{const _w=tkWin;tkWin=function(t){let o=_w.apply(this,arguments);o=o.replace(/<div class="tkck">[\s\S]*?<\/label><\/div>/,'');const k='<div class="tksec"><div class="tksh"><b>Attachments';const i=o.indexOf(k);return i>=0?o.slice(0,i)+sbHTML(t)+o.slice(i):o+sbHTML(t)}}
const sbT=e=>D.tasks.find(x=>x.id===e.dataset.id);
const sbSave=(t,msg)=>{if(msg)tkLog(t,{k:'ev',e:'sub',t:msg});save();tkRe(t)};
A.sbCol=e=>{S.sbCol[e.dataset.id]=!S.sbCol[e.dataset.id];const t=sbT(e);if(t)tkRe(t)};
/* popovers (date / person) */
const sbPopClose=()=>document.querySelectorAll('.sbpop').forEach(x=>x.remove());
function sbPop(btn,html){sbPopClose();const r=btn.getBoundingClientRect(),d=document.createElement('div');d.className='sbpop';d.innerHTML=html;document.body.appendChild(d);
 const w=d.offsetWidth,hgt=d.offsetHeight;let x=Math.min(r.right-w,innerWidth-w-8),y=r.bottom+6;if(y+hgt>innerHeight-8)y=Math.max(8,r.top-hgt-6);d.style.left=Math.max(8,x)+'px';d.style.top=y+'px';return d}
document.addEventListener('mousedown',e=>{if(!e.target.closest('.sbpop')&&!e.target.closest('[data-a="sbDatePop"],[data-a="sbWhoPop"]'))sbPopClose()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')sbPopClose()});
const sbNextSat=()=>{let d=TODAY;for(let k=0;k<7;k++){d=addD(TODAY,k);if(new Date(d+'T12:00').getDay()===6)break}return d};
A.sbDatePop=e=>{const t=sbT(e),i=+e.dataset.i,c=t&&t.check[i];if(!c)return;
 const q=[['Today',TODAY],['Tomorrow',addD(TODAY,1)],['This weekend',sbNextSat()],['Next week',addD(TODAY,7)],['In 2 weeks',addD(TODAY,14)]];
 const d=sbPop(e,`<div class="sbph">Subtask date</div>${q.map(([l,v])=>`<button class="sbq" data-v="${v}"><span>${l}</span><small>${fmt(v)}</small></button>`).join('')}<label class="sbpd"><span>Pick a date</span><input type="date" value="${c.due||''}"></label>${c.due?'<button class="sbclr">Remove date</button>':''}`);
 const set=v=>{if(v)c.due=v;else delete c.due;sbPopClose();sbSave(t,'Subtask "'+c.t.slice(0,60)+'" date → '+(v?fmt(v):'none'))};
 d.querySelectorAll('.sbq').forEach(b=>b.onclick=()=>set(b.dataset.v));d.querySelector('.sbclr')&&(d.querySelector('.sbclr').onclick=()=>set(''));
 const inp=d.querySelector('input[type=date]');inp.onchange=()=>set(inp.value);inp.onclick=()=>{try{inp.showPicker()}catch(_){}}};
A.sbWhoPop=e=>{const t=sbT(e),i=+e.dataset.i,c=t&&t.check[i];if(!c)return;const pp=sbPeople(t);
 const d=sbPop(e,`<div class="sbph">Assign subtask</div><input class="sbps" placeholder="Search people…"><div class="sbpl">${pp.map(k=>`<button class="sbpp ${c.o===k?'on':''}" data-k="${k}">${av(nm(k),'s')}<span>${h(nmF(k))}</span>${c.o===k?'<em>✓</em>':''}</button>`).join('')}</div>${c.o?'<button class="sbclr">Unassign</button>':''}`);
 const set=v=>{if(v)c.o=v;else delete c.o;sbPopClose();sbSave(t,'Subtask "'+c.t.slice(0,60)+'" → '+(v?nmF(v):'nobody'))};
 d.querySelectorAll('.sbpp').forEach(b=>b.onclick=()=>set(b.dataset.k));d.querySelector('.sbclr')&&(d.querySelector('.sbclr').onclick=()=>set(''));
 const s=d.querySelector('.sbps');s.focus();s.oninput=()=>{const v=s.value.toLowerCase();d.querySelectorAll('.sbpp').forEach(b=>b.style.display=b.textContent.toLowerCase().includes(v)?'':'none')}};
/* click text → edit in place */
A.sbEdit=e=>{const t=sbT(e),i=+e.dataset.i,c=t&&t.check[i];if(!c||e.querySelector('input'))return;const old=c.t;e.innerHTML=`<input class="sbin" value="${h(old)}">`;const inp=e.querySelector('input');inp.focus();inp.select();
 let done=false;const fin=ok=>{if(done)return;done=true;const v=inp.value.trim();if(ok&&v&&v!==old){c.t=v.slice(0,200);sbSave(t,'Subtask renamed: '+v.slice(0,80))}else tkRe(t)};
 inp.onkeydown=k=>{if(k.key==='Enter'){k.preventDefault();fin(true)}if(k.key==='Escape')fin(false)};inp.onblur=()=>fin(true)};
document.addEventListener('change',e=>{const d=e.target.dataset||{};if(d.ch!=='tck')return;const t=D.tasks.find(x=>x.id===d.id);const c=t&&(t.check||[])[+d.i];if(!c)return;
 setTimeout(()=>{tkLog(t,{k:'ev',e:'sub',t:(c.d?'☑ Done: ':'☐ Reopened: ')+c.t});save();if(document.querySelector('.tkw'))tkRe(t)},0)});
document.addEventListener('keydown',e=>{if(e.target.id!=='sbnew'||e.key!=='Enter')return;e.preventDefault();const v=e.target.value.trim();if(!v)return;const t=D.tasks.find(x=>x.id===e.target.dataset.id);if(!t)return;
 (t.check=t.check||[]).push({t:v.slice(0,200),d:false});sbSave(t,'＋ Subtask: '+v.slice(0,80));setTimeout(()=>document.getElementById('sbnew')?.focus(),30)});
A.sbDel=e=>{const t=sbT(e);if(!t)return;const c=t.check[+e.dataset.i];if(!c||!confirm('Remove subtask "'+c.t+'"?'))return;t.check.splice(+e.dataset.i,1);sbSave(t,'Removed subtask: '+c.t.slice(0,80))};
/* drag to reorder */
let sbDrag=null;
document.addEventListener('dragstart',e=>{const r=e.target.closest&&e.target.closest('[data-sbdrag]');if(!r)return;sbDrag={tid:r.dataset.tid,i:+r.dataset.sbdrag};r.classList.add('drag');try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','sb')}catch(_){}});
document.addEventListener('dragover',e=>{if(!sbDrag)return;const r=e.target.closest&&e.target.closest('[data-sbdrag]');if(r&&r.dataset.tid===sbDrag.tid){e.preventDefault();document.querySelectorAll('.sbr.over').forEach(x=>x.classList.remove('over'));r.classList.add('over')}});
document.addEventListener('drop',e=>{if(!sbDrag)return;const r=e.target.closest&&e.target.closest('[data-sbdrag]');const s=sbDrag;sbDrag=null;if(!r||r.dataset.tid!==s.tid)return;e.preventDefault();const t=D.tasks.find(x=>x.id===s.tid);const to=+r.dataset.sbdrag;if(!t||to===s.i)return tkRe(t);
 const [m]=t.check.splice(s.i,1);t.check.splice(to,0,m);sbSave(t,'')});
document.addEventListener('dragend',()=>{sbDrag=null;document.querySelectorAll('.sbr.drag,.sbr.over').forEach(x=>x.classList.remove('drag','over'))});
if(typeof TA_TYPES!=='undefined'&&!TA_TYPES.some(x=>x[0]==='sub'))TA_TYPES.splice(3,0,['sub','Subtasks','☑️']);

/* ---- My work: its own Tasks tab. Big tasks and their subtasks, clearly apart, with pending counts ---- */
S.mw=S.mw||{who:'',f:'open',open:{}};
{const _tv=A.tkV;A.tkV=function(e){if(e.dataset.t==='mine'){S.tkview='mine';S.ttab='proj';render();scrollTo(0,0);return}return _tv.apply(this,arguments)}}
const mwWk=()=>addD(TODAY,6);
const mwPass=(due,f)=>f==='due'?due&&due<=TODAY:f==='late'?due&&due<TODAY:f==='today'?due===TODAY:f==='week'?due&&due>=TODAY&&due<=mwWk():true;
function mwData(who){const src=isAdm()?D.tasks:myTasks();
 const tasks=src.filter(t=>t.o===who&&t.st!=='Done');
 const subs=[];src.forEach(t=>{if(t.st==='Done')return;(t.check||[]).forEach((c,i)=>{if(c.d)return;if(c.o===who||(!c.o&&t.o===who))subs.push({t,c,i,due:c.due||'',mine:c.o===who})})});
 return {tasks,subs}}
function mwPage(){const who=S.mw.who||S.me,f=S.mw.f,{tasks,subs}=mwData(who);
 const cT={open:tasks.length,late:tasks.filter(t=>t.due&&t.due<TODAY).length,today:tasks.filter(t=>t.due===TODAY).length,week:tasks.filter(t=>mwPass(t.due,'week')).length};
 const cS={open:subs.length,late:subs.filter(x=>x.due&&x.due<TODAY).length,today:subs.filter(x=>x.due===TODAY).length,week:subs.filter(x=>mwPass(x.due,'week')).length,nod:subs.filter(x=>!x.due).length};
 const ppl=isAdm()?tkStaffKeys().sort((a,b)=>nmF(a).localeCompare(nmF(b))):[];
 const dchip=(d,late)=>`<span class="mwdt ${late?'late':d===TODAY?'tod':''}">${d?(late?'⚠ ':'')+fmt(d):'No date'}</span>`;
 const subRow=x=>`<div class="mwsub${x.due&&x.due<=TODAY?' mwhl':''}" data-a="tOpen" data-id="${x.t.id}"><span class="mwtag s">SUBTASK</span><input type="checkbox" data-ch="tck" data-id="${x.t.id}" data-i="${x.i}" onclick="event.stopPropagation()"><span class="mwst">${h(String(x.c.t||''))}</span>${x.c.o?`<span class="mwav" title="${h(nmF(x.c.o))}">${av(nm(x.c.o),'s')}</span>`:''}${dchip(x.due,x.due&&x.due<TODAY)}</div>`;
 const subPass=t=>subs.some(x=>x.t.id===t.id&&mwPass(x.due,f));
 const T=tasks.filter(t=>mwPass(t.due,f)||(f!=='open'&&subPass(t))).sort((a,b)=>String(a.due||'9').localeCompare(String(b.due||'9')));
 const G={};T.forEach(t=>{(G[t.proj||'']=G[t.proj||'']||[]).push(t)});
 const taskCard=t=>{const C=t.check||[],n=C.length,dn=C.filter(c=>c.d).length,pend=subs.filter(x=>x.t.id===t.id&&mwPass(x.due,f==='open'?'open':'open')),op=S.mw.open[t.id]!==false,late=t.due&&t.due<TODAY;
  const urg=late?'late':t.due===TODAY?'tod':t.due&&t.due<=mwWk()?'wk':'';
  return `<div class="mwtask ${urg}${t.due&&t.due<=TODAY?' mwhl':''}" style="--pc:${typeof projCol==='function'?projCol(t.proj||''):'#64748B'}"><div class="mwth"><span class="mwtag t">TASK</span><button class="mwtt" data-a="tOpen" data-id="${t.id}">${h(String(t.t||'Untitled'))}</button>${dchip(t.due,late)}</div>
  <div class="mwtm"><span class="mwst2">${h(t.st)}</span>${n?`<span class="mwpb"><i style="width:${Math.round(dn/n*100)}%"></i></span><span class="mwpc">${dn}/${n} subtasks done</span>${n-dn?`<button class="mwtog" data-a="mwTog" data-id="${t.id}">${op?'▾':'▸'} ${n-dn} pending</button>`:'<span class="mwok">✓ all subtasks done</span>'}`:'<span class="mwpc mut">No subtasks</span>'}</div>
  ${n&&op?`<div class="mwsubs">${C.map((c,i)=>c.d||(f!=='open'&&!mwPass(c.due||'',f)&&!mwPass(t.due,f))?'':subRow({t,c,i,due:c.due||''})).join('')}</div>`:''}</div>`};
 const others=subs.filter(x=>x.t.o!==who&&mwPass(x.due,f)).sort((a,b)=>String(a.due||'9').localeCompare(String(b.due||'9')));
 const card=(k,l,c,ex)=>`<div class="mwsum ${k}"><div class="mwsl">${l}</div><div class="mwsn">${c.open}<small>pending</small></div><div class="mwsc"><span class="${c.late?'bad':''}">⚠ ${c.late} overdue</span><span>📅 ${c.today} today</span><span>🗓 ${c.week} next 7 days</span>${ex||''}</div></div>`;
 const all=tasks.length+subs.length,dueN=cT.late+cS.late+cT.today+cS.today,hr=new Date().getHours(),hi=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
 const tile=(k,ic,l,n,sub)=>`<button class="mwtile ${k} ${f===k?'on':''}" data-a="mwF" data-k="${k}"><span class="mwti">${ic}</span><b>${n}</b><span class="mwtl">${l}</span><small>${sub}</small></button>`;
 return `<div class="mwpage"><div class="mwhero"><div><div class="mwhi">${who===S.me?hi+', '+h(String(nmF(S.me)).split(' ')[0]):h(nmF(who))+'’s work'}</div><h2>${dueN?`<button class="mwhl2" data-a="mwF" data-k="due" title="Show them">${dueN} thing${dueN>1?'s':''} need${dueN>1?'':'s'} attention today <span>Show ›</span></button>`:all?'You are on track — nothing due today ✨':'All clear — no pending work 🎉'}</h2><p>${tasks.length} task${tasks.length===1?'':'s'} · ${subs.length} subtask${subs.length===1?'':'s'} pending${cT.late+cS.late?` · <b>${cT.late+cS.late} overdue</b>`:''}</p></div>${ppl.length?mwPickBtn(who,ppl):''}</div>
 <div class="mwtiles">${tile('due','🔥','Due now',dueN,'overdue + today')}${tile('late','⚠️','Overdue',cT.late+cS.late,`${cT.late} tasks · ${cS.late} subtasks`)}${tile('today','📅','Today',cT.today+cS.today,`${cT.today} tasks · ${cS.today} subtasks`)}${tile('week','🗓️','Next 7 days',cT.week+cS.week,'coming up')}${tile('open','📋','All open',all,`${cS.nod} subtasks without date`)}</div>
 <div class="mwhd">${{open:'All open tasks',due:'Due now — overdue + today',late:'Overdue',today:'Due today',week:'Next 7 days'}[f]||'Tasks'} <span>${T.length}</span></div>
 ${T.length?Object.entries(G).sort((a,b)=>String(projN(a[0])||'~').localeCompare(String(projN(b[0])||'~'))).map(([k,xs])=>`<div class="mwgrp"><i class="mwdot" style="--pc:${typeof projCol==='function'?projCol(k):'#64748B'}"></i>${h(projN(k)||'No team')} · ${xs.length}</div>${xs.map(taskCard).join('')}`).join(''):'<div class="taempty">No tasks here 🎉</div>'}
 <div class="mwhd">Subtasks in other people’s tasks <span>${others.length}</span></div>
 ${others.length?`<div class="mwtask">${others.map(x=>`${subRow(x)}<div class="mwin">in <button class="lnk" data-a="tOpen" data-id="${x.t.id}">${h(String(x.t.t||'').slice(0,80))}</button> · ${h(projN(x.t.proj)||'No team')} · owner ${h(nmF(x.t.o))}</div>`).join('')}</div>`:'<div class="taempty">None</div>'}
 </div>`}
A.mwF=e=>{S.mw.f=e.dataset.k;render();if(/due|late|today/.test(e.dataset.k))mwFlash();else setTimeout(()=>{const x=document.querySelector('.mwpage .mwhd');x&&x.scrollIntoView({behavior:'smooth',block:'start'})},60)};A.mwTog=e=>{S.mw.open[e.dataset.id]=S.mw.open[e.dataset.id]===false;render()};
A.mwOpenPanel=()=>{S.tkview='mine';S.ttab='proj';S.v='tasks';if(mwN())S.mw.f='due';mwMarkSeen();render();scrollTo(0,0);mwFlash()};
/* the due items glow for a few seconds and the first one is brought into view */
function mwFlash(){setTimeout(()=>{const x=document.querySelectorAll('.mwpage .mwhl');if(!x.length)return;x.forEach(e=>e.classList.add('mwglow'));x[0].scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>x.forEach(e=>e.classList.remove('mwglow')),4200)},60)}
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.ch==='mwWho'){S.mw.who=e.target.value;render()}});
{const _v=V.tasks;V.tasks=function(){if(isMob()||tkView()!=='mine')return _v.apply(this,arguments);let body;try{body=mwPage()}catch(err){console.error('My work',err);body=`<div class="mwpage"><h2>My work</h2><p class="mut">Could not load: ${h(String(err&&err.message||err))}</p></div>`}mwMarkSeen();let head='';try{head=tkHeadHTML('')}catch(_){}return head+body}}
/* due items (overdue + today); the red number counts only those not seen yet today — opening My work clears it */
const mwDueKeys=()=>{const {tasks,subs}=mwData(S.me);return tasks.filter(t=>t.due&&t.due<=TODAY).map(t=>'t'+t.id).concat(subs.filter(x=>x.due&&x.due<=TODAY).map(x=>'s'+x.t.id+':'+x.i))};
const mwSeen=()=>{try{const o=JSON.parse(localStorage.getItem('mwSeen')||'{}');return o.d===TODAY?new Set(o.k||[]):new Set()}catch(e){return new Set()}};
function mwMarkSeen(){try{const k=mwDueKeys(),o=mwSeen();k.forEach(x=>o.add(x));localStorage.setItem('mwSeen',JSON.stringify({d:TODAY,k:[...o]}))}catch(e){}}
const mwN=()=>{const s=mwSeen();return mwDueKeys().filter(k=>!s.has(k)).length};
{const _h=tkHeadHTML;tkHeadHTML=function(){let o=_h.apply(this,arguments);if(isMob())return o;const n=mwN();
 const btn=`<button class="tkbell mwic ${tkView()==='mine'?'on':''}" data-a="mwOpenPanel" title="My work — all my tasks and subtasks" aria-label="My work${n?', '+n+' due':''}">${SBI.mine}${n?`<em style="background:#D92D20">${n>99?'99+':n}</em>`:''}</button>`;return o.replace('<div class="tkhs">',btn+'<div class="tkhs">')}}
document.head.insertAdjacentHTML('beforeend',`<style>
.tksub{padding-top:12px}
.sbhd{display:flex;align-items:center;gap:10px;cursor:pointer;user-select:none;padding:2px 0 8px}.sbli{color:#667085;display:flex}.sbhd b{font-size:13.5px;letter-spacing:.04em;color:#101828;font-weight:600}
.sbbar{flex:1;height:7px;background:#EEF2F6;border-radius:9px;overflow:hidden;margin:0 4px}.sbbar i{display:block;height:100%;background:#12B76A;border-radius:9px}
.sbn{font-size:13.5px;color:#667085}.sbch{color:#667085;font-size:18px;line-height:1;transform:rotate(-90deg);transition:transform .15s}.sbch.open{transform:none}
.sbr{display:flex;align-items:center;gap:10px;padding:8px 6px;border-radius:10px;font-size:14px;color:#101828}.sbr:hover{background:#F5F7FA}
.sbgrip{width:12px;flex:none;color:#98A2B3;cursor:grab;opacity:0;font-size:14px}.sbr:hover .sbgrip{opacity:1}.sbr.drag{opacity:.45}.sbr.over{box-shadow:inset 0 2px 0 #24408E}
.sbr>*{margin-top:0!important;margin-bottom:0!important}.sbcb{width:19px!important;height:19px!important;min-height:0!important;padding:0!important;flex:none;border-radius:5px;accent-color:#12B76A;cursor:pointer}
.sbt{flex:1;min-width:0;line-height:1.4;cursor:text;word-break:break-word}.sbr.dn .sbt{text-decoration:line-through;color:#98A2B3}
.sbin{width:100%;font:inherit;border:1px solid #24408E;border-radius:8px;padding:5px 8px;outline:0}
.sbx{flex:none;min-height:0!important;height:auto!important;border:0;background:none;color:#667085;font-size:20px;line-height:1;cursor:pointer;padding:0 4px;opacity:0}.sbr:hover .sbx{opacity:1}.sbx:hover{color:#D92D20}
.sbic{flex:none;min-width:30px;height:30px!important;min-height:0!important;border-radius:999px;border:1px dashed #C9CED6;background:#fff;color:#98A2B3;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
.sbic:hover{border-color:#24408E;color:#24408E}.sbic.set{border-style:solid;border-color:#E4E7EC;color:#344054;background:#F9FAFB;padding:0 10px}.sbic.set b{font-size:12.5px;font-weight:600}
.sbic.who{padding:0;border-color:transparent;background:none}.sbic.late{color:#D92D20;border-color:#FDA29B;background:#FEF3F2}.sbic[disabled]{cursor:default;opacity:.6}
.sbnew{display:flex;align-items:center;gap:8px;padding:6px 6px 2px;color:#98A2B3}.sbnew span{width:12px}.sbnew input{flex:1;height:36px;border:0;border-bottom:1px dashed #D0D5DD;font-size:14px;background:none;outline:0}.sbnew input:focus{border-bottom-color:#24408E}
.sbpop{position:fixed;z-index:100000;width:240px;background:#fff;border:1px solid #E4E7EC;border-radius:14px;box-shadow:0 16px 40px rgba(16,24,40,.18);padding:8px}
.sbph{font-size:12px;font-weight:700;color:#667085;padding:4px 8px 6px;text-transform:uppercase;letter-spacing:.04em}
.sbq,.sbpp,.sbclr{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;padding:8px;border-radius:8px;cursor:pointer;font-size:14px;color:#101828;text-align:left}.sbq:hover,.sbpp:hover,.sbclr:hover{background:#F2F4F7}
.sbq span{flex:1}.sbq small{color:#98A2B3;font-size:12.5px}.sbpp span{flex:1}.sbpp em{font-style:normal;color:#12B76A;font-weight:800}.sbpp.on{background:#EEF2FF}
.sbclr{color:#D92D20;border-top:1px solid #F2F4F7;border-radius:0 0 8px 8px;margin-top:4px}
.sbpd{display:flex;flex-direction:column;gap:4px;padding:8px;border-top:1px solid #F2F4F7;margin-top:4px;font-size:12px;color:#667085}.sbpd input{height:36px;border:1px solid #D0D5DD;border-radius:8px;padding:0 8px;font-size:14px;cursor:pointer}
.sbps{width:100%;height:34px;border:1px solid #D0D5DD;border-radius:8px;padding:0 10px;font-size:13.5px;margin-bottom:6px;outline:0}.sbpl{max-height:260px;overflow:auto}
.mwpage{background:#fff;border:1px solid #EAECF0;border-radius:18px;padding:20px 22px;margin-top:4px}.mwtop{display:flex;justify-content:space-between;gap:16px;align-items:flex-start}.mwtop h2{margin:0}
.mwsums{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:16px 0 12px}.mwsum{border-radius:16px;padding:14px 16px;border:1px solid #E4E7EC}.mwsum.t{background:#F5F8FF;border-color:#D1E0FF}.mwsum.s{background:#F6FEF9;border-color:#ABEFC6}
.mwsl{font-size:12px;font-weight:800;letter-spacing:.06em;color:#475467}.mwsn{font-size:34px;font-weight:800;color:#101828;line-height:1.15}.mwsn small{font-size:13px;font-weight:600;color:#667085;margin-left:6px}.mwsc{display:flex;gap:12px;flex-wrap:wrap;font-size:12.5px;color:#475467;margin-top:4px}.mwsc .bad{color:#D92D20;font-weight:700}
.mwhd{font-size:15px;font-weight:800;margin:20px 0 8px;color:#101828}.mwhd span{background:#F2F4F7;color:#475467;border-radius:999px;padding:1px 9px;font-size:12px;margin-left:4px}
.mwgrp{font-size:12px;font-weight:800;color:#475467;text-transform:uppercase;letter-spacing:.04em;margin:12px 0 6px}
.mwtask{border:1px solid #EAECF0;border-radius:14px;padding:12px 14px;margin-bottom:10px;background:#fff}.mwth{display:flex;align-items:center;gap:10px}.mwtt{flex:1;min-width:0;border:0;background:none;text-align:left;font-size:15px;font-weight:700;color:#101828;cursor:pointer;padding:0}.mwtt:hover{color:#24408E;text-decoration:underline}
.mwtag{flex:none;font-size:10.5px;font-weight:800;letter-spacing:.05em;border-radius:6px;padding:3px 7px}.mwtag.t{background:#EEF2FF;color:#24408E}.mwtag.s{background:#ECFDF3;color:#067647}
.mwdt{flex:none;font-size:12.5px;font-weight:600;color:#475467;background:#F2F4F7;border-radius:999px;padding:3px 10px}.mwdt.late{color:#D92D20;background:#FEF3F2}.mwdt.tod{color:#B54708;background:#FFFAEB}
.mwtm{display:flex;align-items:center;gap:10px;margin:8px 0 0 54px;font-size:12.5px;color:#475467;flex-wrap:wrap}.mwst2{background:#F2F4F7;border-radius:6px;padding:2px 8px;font-weight:600}.mwpb{width:120px;height:6px;background:#EEF2F6;border-radius:9px;overflow:hidden}.mwpb i{display:block;height:100%;background:#12B76A}.mwok{color:#067647;font-weight:600}
.mwtog{border:0;background:#FEF3F2;color:#B42318;font-weight:700;border-radius:999px;padding:3px 10px;cursor:pointer;font-size:12.5px}
.mwsubs{margin:8px 0 0 40px;border-left:2px solid #ECFDF3;padding-left:12px}
.mwsub{display:flex;align-items:center;gap:10px;padding:7px 8px;border-radius:10px;cursor:pointer;font-size:13.5px}.mwsub:hover{background:#F9FAFB}.mwsub input{width:17px!important;height:17px!important;min-height:0!important;margin:0!important;accent-color:#12B76A;flex:none}.mwst{flex:1;min-width:0}.mwav{flex:none}
.mwin{font-size:12px;color:#667085;margin:-4px 0 6px 84px}
.mwic{margin-right:8px}.mwic.on{background:#fff!important;color:#14214F!important}
.mwbtn{position:relative;flex:none;display:inline-flex;align-items:center;gap:6px;align-self:center;height:48px;line-height:1;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;font-weight:700;font-size:14px;padding:0 16px;margin-right:10px;cursor:pointer;white-space:nowrap}.mwbtn:hover{background:rgba(255,255,255,.16)}
.mwbtn em{position:absolute;top:-6px;right:-6px;min-width:22px;height:22px;border-radius:11px;background:#D92D20;color:#fff;font-style:normal;font-size:11.5px;font-weight:800;display:grid;place-items:center;padding:0 5px;border:2px solid #14214F}
.mwsel{flex:none;width:auto;max-width:220px;height:36px;border:1px solid #D0D5DD;border-radius:10px;padding:0 8px;margin-right:44px;font-size:13px}
.tatys button em{font-style:normal;font-weight:800;margin-left:3px;opacity:.75}
.mwdot{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--pc);margin-right:6px}
.mwr,.mwr *{font-style:normal!important}.mwr{display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:0;border-bottom:1px solid #F2F4F7;background:none;padding:10px 4px;cursor:pointer}.mwr:hover{background:#F9FAFB}
.mwk{flex:none;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.03em;border-radius:6px;padding:3px 7px;background:#EEF2FF;color:#24408E}.mwk.sub{background:#ECFDF3;color:#067647}
.mwm{flex:1;min-width:0;display:flex;flex-direction:column}.mwm b{font-size:13.5px;font-weight:600;color:#101828;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mwm small{font-size:12px;color:#667085;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mwd{flex:none;font-size:12.5px;color:#475467;font-weight:600}.mwd.late{color:#D92D20}.mwd.tod{color:#B54708}
</style>`);
/* a subtask given to me makes its parent task visible to me */
{const _mt=myTasks;myTasks=function(){const L=_mt.apply(this,arguments);if(isAdm())return L;const ids=new Set(L.map(t=>t.id));return L.concat((D.tasks||[]).filter(t=>!ids.has(t.id)&&(t.check||[]).some(c=>c.o===S.me)))}}

/* ---- Calendar: dated subtasks in green next to the blue tasks ---- */
{const _tc=taskCal;taskCal=function(){const o=_tc.apply(this,arguments);if(isMob()&&false)return o;
 const T=myTasks().filter(t=>(S.kp||'all')==='all'||t.proj===S.kp),m=S.tcm||monStart(TODAY),en=monEnd(m),by={};
 T.forEach(t=>{if(t.st==='Done')return;(t.check||[]).forEach((c,i)=>{if(!c.d&&c.due&&c.due>=m&&c.due<=en)(by[c.due]=by[c.due]||[]).push({t,c,i})})});
 if(!Object.keys(by).length)return o.replace(/(<span class="sp"><\/span>)/,'$1<span class="xs tcsleg"><i></i>Subtask</span>');
 const tp=document.createElement('template');tp.innerHTML=o;const cells=[...tp.content.querySelectorAll('.tcx:not(.out)')];
 cells.forEach((el,k)=>{const d=addD(m,k),L=by[d];if(!L)return;el.classList.add('has');
  el.insertAdjacentHTML('beforeend',L.slice(0,3).map(x=>`<button class="tcs" data-a="tOpen" data-id="${x.t.id}" title="Subtask · ${h(x.c.t)} — in “${h(x.t.t)}”${x.c.o?' · '+h(nmF(x.c.o)):''}">☑ ${h(x.c.t)}</button>`).join('')+(L.length>3?`<button class="xs tcsmore tcmore" data-a="tcDay" data-d="${d}">+${L.length-3} more subtasks ▾</button>`:''))});
 return tp.innerHTML.replace(/(<span class="sp"><\/span>)/,'$1<span class="xs tcsleg"><i></i>Subtask</span>')}}
document.head.insertAdjacentHTML('beforeend',`<style>
.tcs{position:relative;display:block;width:100%;margin-top:5px;border:1px solid #ABEFC6;border-radius:9px;padding:5px 8px;text-align:left;font:600 11.5px Inter,sans-serif;color:#05603A;background:linear-gradient(135deg,#ECFDF3,#D1FADF);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
.tcs:hover{filter:brightness(.97);border-color:#12B76A}.tcsmore{color:#067647;margin-top:3px}
.tcsleg{display:inline-flex;align-items:center;gap:4px;margin-left:8px}.tcsleg i{width:9px;height:9px;border-radius:50%;background:#12B76A;display:inline-block}
</style>`);

/* Current staff only (active employees on the server; no partners like XENMAG / Prakash, no one who has left).
   Used by "Whose tasks?", My work and Activity pickers. Falls back to the built-in list when offline. */
function tkStaffKeys(){const E=(typeof TS!=='undefined'&&TS.emp)||{};const ks=Object.keys(E).filter(k=>P[k]&&!/^h[cp]_/.test(k)&&E[k]&&(E[k].active===1||E[k].active===true)&&P[k].kind!=='partner'&&!(typeof isZen==='function'&&isZen(k))&&!/partner|vendor/i.test(String(E[k].role||'')));
 if(!ks.length)return (typeof STAFF!=='undefined'?STAFF:Object.keys(P)).filter(k=>P[k]&&P[k].kind!=='partner'&&!['sameer','nayan','krishna'].includes(k));
 if(P.darshan&&!ks.includes('darshan'))ks.push('darshan');return ks}

/* ===== My work — new look (8 Dec 2026): greeting banner, colour tiles that filter, team-coloured task cards, due items glow ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.mwpage{max-width:none!important;width:100%}
.mwhero{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;background:linear-gradient(130deg,#1F2A4D 0%,#3B2F5C 60%,#5B3F6E 100%);color:#F4EBDD;border-radius:18px;padding:22px 24px;box-shadow:0 14px 30px -16px rgba(30,43,107,.7);position:relative;overflow:hidden}
.mwhero:after{content:'';position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,rgba(212,175,122,.35),transparent 70%)}.mwhi{color:#D9C29B!important;opacity:1!important}
.mwhi{font-size:13px;opacity:.85;font-weight:600}.mwhero h2{margin:4px 0 6px;font-size:24px;font-weight:800;color:#fff;letter-spacing:-.2px}.mwhero p{margin:0;font-size:13.5px;opacity:.9}.mwhero p b{background:#E9C98F;color:#3B2F5C;border-radius:999px;padding:1px 8px}
.mwhero .mwsel{position:relative;z-index:1;background:rgba(255,255,255,.15);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:10px;padding:6px 10px}.mwhero .mwsel option{color:#101828}
.mwtiles{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin:14px 0 18px}
.mwtile{all:unset;cursor:pointer;display:flex;flex-direction:column;gap:2px;padding:14px 16px;border-radius:14px;background:#fff;border:1px solid #E6E9F0;box-shadow:0 2px 6px rgba(16,24,40,.05);transition:transform .15s,box-shadow .15s;position:relative;overflow:hidden}
.mwtile:before{content:'';position:absolute;inset:0 auto 0 0;width:5px;background:var(--tc)}
.mwtile:hover{transform:translateY(-2px);box-shadow:0 10px 20px -10px var(--tc)}
.mwtile .mwti{font-size:18px}.mwtile b{font-size:28px;font-weight:800;color:var(--tc);line-height:1.1}.mwtile .mwtl{font-weight:700;font-size:13px;color:#101828}.mwtile small{font-size:11.5px;color:#667085}
.mwtile.on{background:var(--tc);border-color:var(--tc);box-shadow:0 12px 24px -12px var(--tc)}.mwtile.on b,.mwtile.on .mwtl,.mwtile.on small{color:#fff}.mwtile.on:before{display:none}
.mwtile.due{--tc:#A8553A;--tb:#FBF0EA}.mwtile.late{--tc:#9B3D46;--tb:#FBEFEF}.mwtile.today{--tc:#8C6A2B;--tb:#FBF4E6}.mwtile.week{--tc:#3F6B57;--tb:#ECF3EF}.mwtile.open{--tc:#4F4485;--tb:#EFEDF7}.mwtile{background:var(--tb)!important;border-color:transparent!important}.mwtile.on{background:linear-gradient(135deg,var(--tc),color-mix(in srgb,var(--tc) 70%,#D9C29B))!important}
.mwhd{font-size:15px!important;font-weight:800!important;color:#1E2B6B!important;margin:18px 0 8px!important;display:flex;align-items:center;gap:8px}.mwhd span{background:#3B2F5C;color:#fff;border-radius:999px;padding:1px 9px;font-size:12px}
.mwgrp{background:linear-gradient(90deg,var(--pc,#64748B),color-mix(in srgb,var(--pc,#64748B) 60%,#fff));color:#fff;font-weight:800;border-radius:10px;padding:8px 12px;margin:12px 0 8px;display:flex;align-items:center;gap:8px}
.mwgrp .mwdot{display:none}
.mwtask{border-radius:14px!important;border:1px solid color-mix(in srgb,var(--pc,#64748B) 22%,#fff)!important;box-shadow:inset 5px 0 0 var(--pc,#64748B),0 2px 8px -4px rgba(16,24,40,.12)!important;background:color-mix(in srgb,var(--pc,#64748B) 3%,#fff)!important;margin-bottom:10px;transition:box-shadow .2s}
.mwtask.late{box-shadow:inset 5px 0 0 #D92D20,0 2px 8px -4px rgba(16,24,40,.12)!important;background:#FFF6F5!important;border-color:#F9D2CE!important}
.mwtask.tod{box-shadow:inset 5px 0 0 #E0A100,0 2px 8px -4px rgba(16,24,40,.12)!important;background:#FFFBEF!important;border-color:#F5E3A8!important}
.mwtt{font-size:14.5px!important;font-weight:700!important;color:#101828!important}
.mwpb{background:#E6E9F0!important}.mwpb i{background:linear-gradient(90deg,#12B76A,#2F6BE0)!important}
.mwsub{border-radius:10px;transition:background .2s}.mwsub:hover{background:color-mix(in srgb,var(--pc,#2F6BE0) 8%,#fff)}
.mwdt.late{background:#D92D20!important;color:#fff!important}.mwdt.tod{background:#E0A100!important;color:#fff!important}
@keyframes mwglow{0%,100%{box-shadow:0 0 0 0 rgba(232,89,12,0)}50%{box-shadow:0 0 0 4px rgba(232,89,12,.55),0 0 22px rgba(232,89,12,.45)}}
.mwglow{animation:mwglow 1.2s ease-in-out 3;outline:2px solid #E8590C;outline-offset:1px}
button.mwhl2{all:unset;cursor:pointer;color:#fff;border-bottom:2px dashed rgba(255,255,255,.5)}button.mwhl2:hover{border-bottom-color:#fff}button.mwhl2 span{font-size:13px;font-weight:700;background:#E9C98F;color:#3B2F5C;border-radius:999px;padding:3px 10px;margin-left:8px;vertical-align:middle}
@media(max-width:900px){.mwtiles{grid-template-columns:repeat(2,1fr)}}
</style>`);

/* person picker for My work — a styled card list (photo, name, role, open + late counts) instead of a plain dropdown */
/* only active employees from HR (no exited staff, HR clients or job-seekers) */
function mwActive(ppl){const act=(D.emp||[]).filter(e=>e.st==='Active'&&e.k&&P[e.k]&&!/^h[cp]_/.test(e.k)&&P[e.k].kind!=='partner'&&!(typeof isGone==='function'&&isGone(e.k))).map(e=>e.k);const L=act.length?act:ppl.filter(k=>!/^h[cp]_/.test(k)&&!(typeof isGone==='function'&&isGone(k)));return [...new Set(L)].sort((a,b)=>nmF(a).localeCompare(nmF(b)))}
function mwPickBtn(who,ppl){ppl=mwActive(ppl);return `<div class="mwpk"><button class="mwpkb" data-a="mwWhoPick" data-ppl="${h(ppl.join(','))}">${av(nm(who),'s')}<span><small>Viewing</small><b>${who===S.me?'My work':h(nmF(who))+'’s work'}</b></span><i>▾</i></button></div>`}
A.mwWhoPick=e=>{const w=e.closest('.mwpk'),old=w.querySelector('.mwpkm');if(old){old.remove();return}const ppl=(e.dataset.ppl||'').split(',').filter(Boolean),cur=S.mw.who||S.me;
 const cnt=k=>{try{const d=mwData(k),all=[...d.tasks.map(t=>t.due),...d.subs.map(x=>x.due)];return [all.length,all.filter(x=>x&&x<TODAY).length]}catch(x){return [0,0]}};
 const L=[S.me,...ppl.filter(k=>k!==S.me)].map(k=>{const [n,l]=cnt(k),r=(typeof P!=='undefined'&&P[k]&&P[k].r)||'';return `<button class="mwpki ${k===cur?'on':''}" data-a="mwWhoSet" data-k="${k}" data-q="${h(nmF(k).toLowerCase())}">${av(nm(k),'s')}<span class="mwpkn"><b>${k===S.me?'Me — '+h(nmF(k)):h(nmF(k))}</b>${r?`<small>${h(r)}</small>`:''}</span><span class="mwpkc">${n?`<em>${n} open</em>`:''}${l?`<em class="l">${l} late</em>`:''}</span></button>`}).join('');
 w.insertAdjacentHTML('beforeend',`<div class="mwpkm"><div class="mwpks"><input placeholder="Search a name…" data-mwq autocomplete="off"></div><div class="mwpkl">${L}</div></div>`);setTimeout(()=>w.querySelector('[data-mwq]')?.focus(),30)};
A.mwWhoSet=e=>{S.mw.who=e.dataset.k;render()};
document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('[data-mwq]')){const q=e.target.value.trim().toLowerCase();e.target.closest('.mwpkm').querySelectorAll('.mwpki').forEach(b=>b.style.display=!q||b.dataset.q.includes(q)?'':'none')}});
document.addEventListener('click',e=>{const m=document.querySelector('.mwpkm');if(m&&!e.target.closest('.mwpk'))m.remove()},true);
document.head.insertAdjacentHTML('beforeend',`<style>
.mwpk{position:relative;z-index:5}
.mwpkb{display:flex;align-items:center;gap:10px;padding:8px 12px 8px 8px;border-radius:14px;border:1px solid rgba(217,194,155,.5);background:rgba(255,255,255,.1);color:#fff;cursor:pointer;font:inherit;box-shadow:0 8px 20px -12px rgba(0,0,0,.6);backdrop-filter:blur(4px);min-width:220px;text-align:left}
.mwpkb:hover{background:rgba(255,255,255,.18)}.mwpkb span{display:flex;flex-direction:column;flex:1;min-width:0}.mwpkb small{font-size:11px;color:#D9C29B;font-weight:700;letter-spacing:.3px}.mwpkb b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mwpkb i{font-style:normal;color:#E9C98F}
.mwpkm{position:absolute;right:0;top:calc(100% + 8px);width:340px;max-width:92vw;background:#FFFDF9;border-radius:18px;border:1px solid #EFE6D6;box-shadow:0 24px 50px -16px rgba(31,42,77,.45),0 4px 12px -6px rgba(59,47,92,.25);overflow:hidden;color:#101828}
.mwpks{padding:10px;background:linear-gradient(135deg,#F6F1EA,#EFEDF7)}.mwpks input{width:100%;box-sizing:border-box;border:1px solid #E5DCCB;border-radius:11px;padding:9px 12px;font:inherit;font-size:14px;background:#fff;outline:none}.mwpks input:focus{border-color:#B79A6A;box-shadow:0 0 0 3px rgba(217,194,155,.3)}
.mwpkl{max-height:min(60vh,420px);overflow:auto;padding:6px}
.mwpki{display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border:0;background:none;border-radius:12px;cursor:pointer;font:inherit;text-align:left;transition:background .15s,box-shadow .15s}
.mwpki:hover{background:#F6F1EA;box-shadow:0 6px 14px -10px rgba(59,47,92,.5)}.mwpki.on{background:linear-gradient(90deg,#EFEDF7,#F6F1EA);box-shadow:inset 3px 0 0 #B79A6A}
.mwpkn{display:flex;flex-direction:column;flex:1;min-width:0}.mwpkn b{font-size:14px;color:#1F2A4D}.mwpkn small{font-size:11.5px;color:#8A8399}
.mwpkc{display:flex;gap:4px}.mwpkc em{font-style:normal;font-size:11px;font-weight:700;background:#EFEDF7;color:#4F4485;border-radius:999px;padding:2px 8px}.mwpkc em.l{background:#FBEFEF;color:#9B3D46}
.mwpki .av{box-shadow:0 3px 8px -3px rgba(31,42,77,.5)}
.m2hero .mwpk{margin:6px 0 4px}.m2hero .mwpkb{width:100%}.m2hero .mwpkm{left:0;right:auto;width:100%}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>.mwhero,.m2mine .m2hero{overflow:visible!important;z-index:6}.mwhero:after,.m2mine .m2hero:after{right:0!important;top:0!important;width:180px!important;height:130px!important;border-radius:0 18px 0 100%!important}.m2mine .m2hero{position:relative}</style>`);
/* ===== My work colours v3 (8 Dec, Darshan): lively animated banner (moving colour glow + floating light orbs), jewel-tone tiles ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
@keyframes mwflow{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
@keyframes mworb{0%{transform:translate(0,0) scale(1)}33%{transform:translate(40px,-20px) scale(1.15)}66%{transform:translate(-30px,15px) scale(.9)}100%{transform:translate(0,0) scale(1)}}
@keyframes mwshine{0%{transform:translateX(-120%)}60%,100%{transform:translateX(220%)}}
.mwhero,.m2mine .m2hero{background:linear-gradient(120deg,#4338CA,#7C3AED,#DB2777,#F97316,#0EA5E9,#4338CA)!important;background-size:320% 320%!important;animation:mwflow 14s ease infinite;color:#fff!important;box-shadow:0 18px 40px -18px rgba(124,58,237,.75)!important;isolation:isolate}
.mwhero:before,.m2mine .m2hero:before{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1;background:radial-gradient(circle at 15% 30%,rgba(255,255,255,.28),transparent 35%),radial-gradient(circle at 80% 70%,rgba(255,255,255,.18),transparent 40%);animation:mworb 9s ease-in-out infinite}
.mwhero:after,.m2mine .m2hero:after{background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.22) 50%,transparent 70%)!important;width:60%!important;height:100%!important;border-radius:0!important;right:auto!important;left:0!important;top:0!important;animation:mwshine 5s ease-in-out infinite;pointer-events:none}
.mwhi,.m2hi{color:#FFF3C4!important}.mwhero p b,.m2hs b{background:#FFF3C4!important;color:#7C2D12!important;border-radius:999px;padding:1px 8px}
button.mwhl2 span{background:#fff!important;color:#7C3AED!important;box-shadow:0 4px 12px -4px rgba(0,0,0,.35)}
.mwpkb{border-color:rgba(255,255,255,.55)!important;background:rgba(255,255,255,.16)!important}.mwpkb small,.mwpkb i{color:#FFF3C4!important}
.mwtile.due{--tc:#EA580C;--tb:linear-gradient(135deg,#FFF1E6,#FFE4D2)}.mwtile.late{--tc:#E11D48;--tb:linear-gradient(135deg,#FFF0F3,#FFE0E8)}.mwtile.today{--tc:#D97706;--tb:linear-gradient(135deg,#FFF9E6,#FEF0C7)}.mwtile.week{--tc:#0D9488;--tb:linear-gradient(135deg,#E9FBF7,#D3F5EE)}.mwtile.open{--tc:#7C3AED;--tb:linear-gradient(135deg,#F3EEFF,#E7DDFF)}
.mwtile{background:var(--tb)!important;box-shadow:0 6px 16px -10px var(--tc)!important}.mwtile:hover{box-shadow:0 14px 26px -12px var(--tc)!important}
.mwtile.on{background:linear-gradient(135deg,var(--tc),color-mix(in srgb,var(--tc) 55%,#F472B6))!important}
.mwhd span{background:linear-gradient(90deg,#7C3AED,#DB2777)!important}
.m2mine .m2kp button:nth-child(1){background:linear-gradient(135deg,#FFF0F3,#FFE0E8)!important;color:#E11D48!important}
.m2mine .m2kp button:nth-child(2){background:linear-gradient(135deg,#FFF9E6,#FEF0C7)!important;color:#D97706!important}
.m2mine .m2kp button:nth-child(3){background:linear-gradient(135deg,#E9FBF7,#D3F5EE)!important;color:#0D9488!important}
.m2mine .m2kp button:nth-child(4){background:linear-gradient(135deg,#F3EEFF,#E7DDFF)!important;color:#7C3AED!important}
@media (prefers-reduced-motion:reduce){.mwhero,.m2mine .m2hero,.mwhero:before,.mwhero:after,.m2mine .m2hero:before,.m2mine .m2hero:after{animation:none!important}}
</style>`);

/* Calendar: '+N more' opens a drop-down with every task and subtask due that day */
A.tcDay=e=>{const d=e.dataset.d;const T=myTasks().filter(t=>((S.kp||'all')==='all'||t.proj===S.kp)&&!t.del);
 const tk=T.filter(t=>t.due===d&&t.st!=='Done'),sb=[];T.forEach(t=>{if(t.st==='Done')return;(t.check||[]).forEach((c,i)=>{if(!c.d&&c.due===d)sb.push({t,c})})});
 const dl=new Date(d+'T12:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
 sheet(`<div class="tcdd"><div class="tcddh">${dl}<span>${tk.length+sb.length}</span></div>${tk.length?`<div class="tcdds">Tasks · ${tk.length}</div>${tk.map(t=>`<button class="tcddi" data-a="tcDayOpen" data-id="${t.id}"><i style="background:${projCol(t.proj)}"></i><span><b>${h(t.t)}</b><small>${h(projN(t.proj)||'')}${t.o?' · '+h(nmF(t.o)):''}</small></span></button>`).join('')}`:''}${sb.length?`<div class="tcdds">Subtasks · ${sb.length}</div>${sb.map(x=>`<button class="tcddi" data-a="tcDayOpen" data-id="${x.t.id}"><i style="background:#7C3AED"></i><span><b>☑ ${h(x.c.t)}</b><small>in ${h(String(x.t.t).slice(0,60))}${x.c.o?' · '+h(nmF(x.c.o)):''}</small></span></button>`).join('')}`:''}</div>`);document.querySelector('#ov .sheet')?.classList.add('tcsh')};
A.tcDayOpen=e=>{closeM();A.tOpen(e)};
document.head.insertAdjacentHTML('beforeend',`<style>
.tcmore{all:unset;cursor:pointer;display:block;margin-top:3px;font-size:11.5px;font-weight:700;color:#7C3AED;border-radius:6px;padding:2px 5px}.tcmore:hover{background:#F3EEFF}
.sheet.tcsh{max-width:520px!important}.tcdd{padding:2px}.tcddh{padding-right:52px!important}
.tcddh{display:flex;justify-content:space-between;align-items:center;font-weight:800;color:#312E81;padding:4px 6px 8px}.tcddh span{background:linear-gradient(90deg,#7C3AED,#DB2777);color:#fff;border-radius:999px;padding:1px 9px;font-size:12px}
.tcdds{font-size:10.5px;font-weight:800;letter-spacing:.5px;color:#98A2B3;text-transform:uppercase;padding:6px 6px 3px}
.tcddi{display:flex;gap:9px;align-items:flex-start;width:100%;border:0;background:none;text-align:left;padding:7px 8px;border-radius:10px;cursor:pointer;font:inherit}.tcddi:hover{background:#F5F3FF;box-shadow:0 6px 14px -10px #7C3AED}
.tcddi i{width:8px;height:8px;border-radius:50%;margin-top:6px;flex:none}.tcddi span{display:flex;flex-direction:column;min-width:0}.tcddi b{font-size:13px;color:#101828;font-weight:600}.tcddi small{font-size:11.5px;color:#667085}
</style>`);
