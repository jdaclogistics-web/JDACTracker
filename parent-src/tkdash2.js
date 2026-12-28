/* ===================== Tasks (web) · views cleanup (29 Nov, Darshan) =====================
   Views are only: Dashboard · Board · List · Calendar · Timeline.
   Scoreboard is not a view → it is a section on the Dashboard ("Team scoreboard", replaces the People table).
   Forms are not a view → ⚙ menu "Task forms" (form that turns into a task in the chosen team).
   Date filter works like the CRM and filters by the date the task was GIVEN (switch to due date inside the picker). */
TKV.splice(0,TKV.length,...TKV.filter(([k])=>k!=='score'&&k!=='forms'));
{const _v=V.tasks;V.tasks=function(){if(!isMob()&&(['score','forms'].includes(S.tkview)||(!S.tkview&&['score','forms'].includes(S.ttab)))){S.tkview='dash';S.ttab='proj'}return _v.apply(this,arguments)}}
/* given date */
const tkGiven=t=>t.gv||String(t.createdAt||'').slice(0,10)||t.start||((t.log||[]).find(l=>l.e==='new')||{}).d||t.due||'';
if(!D.tkGvV1){D.tkGvV1=1;(D.tasks||[]).forEach(t=>{if(!t.gv){const g=String(t.createdAt||'').slice(0,10)||t.start||((t.log||[]).find(l=>l.e==='new')||{}).d||(t.due?addD(t.due,-3):TODAY);t.gv=g>TODAY?TODAY:g}});try{save()}catch(x){}}
{const _tc=A.tCreate;A.tCreate=function(){const n=D.tasks.length;const r=_tc.apply(this,arguments);if(D.tasks.length>n){D.tasks[D.tasks.length-1].gv=TODAY;save()}return r}}
{const _s=A.tfSave;if(_s)A.tfSave=function(){const n=D.tasks.length;const r=_s.apply(this,arguments);if(D.tasks.length>n){D.tasks[D.tasks.length-1].gv=TODAY;save()}return r}}
/* replace the due-date filter from tkstage.js with given/due */
const tkdBy=()=>(S.tkDt&&S.tkDt.by)||'given';
// tkstage's wrapper filters by due; undo it by re-filtering from the unfiltered list when "given" is chosen
{const _m=myTasks;myTasks=function(){if(S.v!=='tasks'||tkdBy()==='due')return _m.apply(this,arguments);const keep=S.tkDt;S.tkDt={k:'all'};let L;try{L=_m.apply(this,arguments)}finally{S.tkDt=keep}const r=tkdRange();if(!r)return L;return L.filter(t=>{const g=tkGiven(t);return g&&g>=r[0]&&g<=r[1]})}}
{const _o=A.tkDt;A.tkDt=function(){_o.apply(this,arguments);const h2=document.querySelector('.cmdtf h2');if(h2){h2.textContent='Show tasks';h2.insertAdjacentHTML('afterend',`<div class="tkdby"><button class="${tkdBy()==='given'?'on':''}" data-a="tkDtBy" data-t="given">By date given</button><button class="${tkdBy()==='due'?'on':''}" data-a="tkDtBy" data-t="due">By due date</button></div>`)}}}
A.tkDtBy=e=>{S.tkDt={...(S.tkDt||{k:'all'}),by:e.dataset.t};document.querySelectorAll('.tkdby button').forEach(b=>b.classList.toggle('on',b.dataset.t===e.dataset.t));render()};
{const _s=A.tkDtSet;A.tkDtSet=function(e){const by=tkdBy();_s.apply(this,arguments);S.tkDt.by=by;render()}}
{const _c=A.tkDtCustom;A.tkDtCustom=function(){const by=tkdBy();_c.apply(this,arguments);if(S.tkDt)S.tkDt.by=by;render()}}
{const _c=A.tkDtClear;A.tkDtClear=function(){const by=tkdBy();_c.apply(this,arguments);S.tkDt.by=by;render()}}
{const _h=tkHeadHTML;tkHeadHTML=function(){let o=_h.apply(this,arguments);if(tkdRange())o=o.replace(/(data-a="tkDt">📅 )/,'$1'+(tkdBy()==='due'?'Due · ':'Given · '));return o}}

/* scoreboard on the dashboard (same score as before: 70% done by due date + 30% finished) */
function tkScore(L){const by={};L.forEach(t=>{if(t.o&&P[t.o])(by[t.o]=by[t.o]||[]).push(t)});
 return Object.entries(by).map(([k,T])=>{const done=T.filter(t=>t.st==='Done'),dueNow=T.filter(t=>t.due&&t.due<=TODAY),late=T.filter(t=>t.st!=='Done'&&t.due&&t.due<TODAY),onTime=done.filter(t=>!t.doneAt||!t.due||String(t.doneAt).slice(0,10)<=t.due).length,
  s=Math.round(Math.min(100,(onTime/Math.max(1,dueNow.length))*70+(done.length/T.length)*30));return {k,n:T.length,dn:done.length,open:T.length-done.length,late:late.length,stuck:T.filter(t=>t.st==='Stuck').length,today:T.filter(t=>t.st!=='Done'&&t.due===TODAY).length,onTime,s}}).sort((a,b)=>b.s-a.s||a.late-b.late||b.dn-a.dn)}
{const _d=tkDash;tkDash=function(){let o=_d.apply(this,arguments);const R=tkScore(tkScope()),col=s=>s>=80?'#1F9D55':s>=50?'#B8860B':'#C0392B',medal=(i,r)=>r.s>0&&['🥇','🥈','🥉'][i]||(i+1);
 const card=`<div class="cdc team"><div class="cdh"><b>Team scoreboard</b><span class="xs mut" style="margin-left:auto">Score = 70% done by due date + 30% finished</span></div><div class="cdtw"><table class="cdtt tksb"><thead><tr><th>#</th><th>Person</th><th>Tasks</th><th>Open</th><th>Due today</th><th>Late</th><th>Stuck</th><th>Done</th><th>On time</th><th style="width:28%">Score</th></tr></thead><tbody>${R.map((r,i)=>`<tr><td>${medal(i,r)}</td><td><button class="lnk tksbp" data-a="tkSbP" data-k="${r.k}">${av(nm(r.k),'s')}<span><b>${h(nmF(r.k))}</b><small>${h(((P[r.k]||{}).r||'').split('·')[0].trim())}</small></span></button></td><td>${r.n}</td><td>${r.open}</td><td>${r.today}</td><td class="${r.late?'bad':''}">${r.late}</td><td class="${r.stuck?'bad':''}">${r.stuck}</td><td>${r.dn}</td><td>${r.onTime}</td><td><div class="tksbs"><div class="tkpg"><i style="width:${r.s}%;background:${col(r.s)}"></i></div><b style="color:${col(r.s)}">${r.s}</b></div></td></tr>`).join('')||'<tr><td colspan="10" class="mut">No tasks in this period</td></tr>'}</tbody></table></div></div>`;
 return o.replace(/<div class="cdc team"><div class="cdh"><b>People<\/b><\/div>[\s\S]*?<\/table><\/div><\/div>/,card)}}
A.tkSbP=e=>{S.kw=e.dataset.k;S.tkview='list';S.ttab='proj';S.kv='list';render();scrollTo(0,0)};

/* forms → ⚙ menu */
A.tkForms=()=>{closeM();setTimeout(()=>{sheet(`<div class="tkfm"><h2>Task forms</h2><p class="mut sm">Fill this to raise a task — it lands in "To do" of the chosen team. Shareable public links (for recruitment and other outside forms, like CRM landing pages) come next.</p>${taskForms().replace(/^<div class="card"[^>]*>/,'<div>').replace(/<b>Task request form<\/b><div class="xs mut">[^<]*<\/div>/,'').replace('<label for="tf-p">Project</label>','<label for="tf-p">Team</label>')}</div>`)},60)};
{const _p=A.tkPick2;A.tkPick2=function(){_p.apply(this,arguments);const m=document.querySelector('.tkpnew');if(m&&!m.querySelector('[data-a="tkForms"]'))m.insertAdjacentHTML('beforeend',`<button class="btn sec" data-a="tkForms">📝 Task forms</button>`)}}
{const _h=tkHeadHTML;tkHeadHTML=function(){let o=_h.apply(this,arguments);return o.replace('<button class="btn sm sec tkrec"',`<button class="btn sm sec tkfb" data-a="tkForms" title="Task forms">📝</button><button class="btn sm sec tkrec"`)}}
{const _f=A.tfSave;if(_f)A.tfSave=function(){const r=_f.apply(this,arguments);try{closeM()}catch(x){}return r}}

/* bell next to ⚙ instead of the reminder / updates rows (web) */
/* badge counts only what you have not seen yet: opening the bell marks today's reminders and current updates as seen */
const tkBellKeys=r=>{const I=typeof tkInbox==='function'?tkInbox():[];return [...r.late.map(t=>'l:'+t.id+':'+TODAY),...r.today.map(t=>'d:'+t.id+':'+TODAY),...r.tom.map(t=>'m:'+t.id+':'+TODAY),...I.filter(t=>tkUnread(t)).map(t=>{const m=[...(t.log||[])].reverse().find(l=>l.k==='msg'&&l.by!==S.me)||{};return 'u:'+t.id+':'+(m.at||m.ts||m.t||'')})]};
const tkBellSeen=()=>{D.bellSeen=D.bellSeen||{};return D.bellSeen[S.me]||(D.bellSeen[S.me]=[])};
const tkBellN=()=>{const r=tkMineRem(),u=(typeof tkInbox==='function'?tkInbox():[]).reduce((a,t)=>a+tkUnread(t),0),seen=new Set(tkBellSeen()),K=tkBellKeys(r).filter(k=>!seen.has(k));return {r,u,late:K.filter(k=>k[0]==='l').length,n:K.length,all:r.late.length+r.today.length+r.tom.length+u}};
const tkBellMark=()=>{const r=tkMineRem();D.bellSeen=D.bellSeen||{};D.bellSeen[S.me]=tkBellKeys(r).slice(-300);save()};
{const _v=V.tasks;V.tasks=function(){let o=_v.apply(this,arguments);if(isMob())return o;const t=document.createElement('template');t.innerHTML=o;t.content.querySelectorAll('.tkrem,.tkband').forEach(x=>x.remove());return t.innerHTML}}
{const _h=tkHeadHTML;tkHeadHTML=function(){let o=_h.apply(this,arguments);if(isMob())return o;const b=tkBellN();
 const bell=`<button class="tkbell ${b.late?'hot':b.n?'on':''}" data-a="tkBell" title="Reminders & updates" aria-label="Reminders and updates${b.n?', '+b.n+' new':''}">${sfi?sfi('bell',20):'🔔'}${b.n?`<em>${b.n>99?'99+':b.n}</em>`:''}</button>`;
 return o.replace('<div class="tkhs">',bell+'<div class="tkhs">')}}
A.tkBell=()=>{const b0=tkBellN(),b={...b0,n:b0.all},r=b.r;tkBellMark();setTimeout(()=>{document.querySelectorAll('.tkbell em,[data-a="tkBell"] i,[data-a="tkBell"] em').forEach(x=>x.remove());document.querySelectorAll('.tkbell').forEach(x=>x.classList.remove('hot','on'))},0);const I2=typeof tkInbox==='function'?tkInbox():[];
 const row=t=>`<button class="tkdl" data-a="tkBellGo" data-id="${t.id}"><span class="tkdd ${t.due<TODAY?'late':''}">${fmt(t.due)}</span><span class="tkdt"><b>${h(t.t)}</b><small>${h(projN(t.proj))} · given by ${h(nmF(t.by||'darshan'))}</small></span></button>`;
 const sec=(n,L,c)=>L.length?`<div class="tkrs" style="color:${c||'#667085'}">${n} · ${L.length}</div>${L.map(row).join('')}`:'';
 const up=I2.map(t=>{const m=[...(t.log||[])].reverse().find(l=>l.k==='msg'&&l.by!==S.me)||{};return `<button class="tkdl" data-a="tkBellGo" data-id="${t.id}"><span class="tkdd">💬 ${tkUnread(t)}</span><span class="tkdt"><b>${h(t.t)}</b><small>${h(nmF(m.by||''))}: ${h(m.t||'')}</small></span></button>`}).join('');
 const can=typeof Notification!=='undefined'&&Notification.permission==='default';
 sheet(`<div class="tkbw"></div><h2>🔔 Reminders & updates</h2><button class="btn sec w" style="margin:0 0 10px" data-a="nfList">See all notifications ›</button>${b.n?'':'<p class="mut">All clear — nothing late, due soon or unread.</p>'}${up?`<div class="tkrs" style="color:#B54708">New updates on tasks</div>${up}`:''}${sec('Late',r.late,'#C0392B')}${sec('Due today',r.today,'#B8860B')}${sec('Due tomorrow',r.tom)}${can?`<button class="btn sec w" style="margin-top:12px" data-a="tkRemOn">Turn on alerts on this computer</button>`:''}`)};
A.tkBellGo=e=>{const y=nfY();nfInto(()=>{A.tkBell();nfY(y)},()=>A.tOpen(e))};
document.head.insertAdjacentHTML('beforeend',`<style>
.tkbell{position:relative;width:48px;height:48px;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;display:grid;place-items:center;cursor:pointer;flex:none}.tkbell:hover{background:rgba(255,255,255,.16)}.tkbell svg{width:20px;height:20px}
.tkbell em{position:absolute;top:-6px;right:-6px;min-width:22px;height:22px;border-radius:11px;background:#F79009;color:#fff;font-style:normal;font-size:11.5px;font-weight:800;display:grid;place-items:center;padding:0 5px;border:2px solid #14214F}
.tkbell.hot em{background:#D92D20}.tkbell.hot{animation:tkring 2.4s ease-in-out infinite}@keyframes tkring{0%,86%,100%{transform:none}89%{transform:rotate(-12deg)}92%{transform:rotate(10deg)}95%{transform:rotate(-6deg)}}
@media(prefers-reduced-motion:reduce){.tkbell.hot{animation:none}}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>
.tkdby{display:flex;gap:4px;background:#F2F4F7;border-radius:12px;padding:4px;margin:8px 0 0}.tkdby button{flex:1;border:0;background:none;border-radius:9px;padding:8px;font:inherit;font-weight:700;color:#475467;cursor:pointer}.tkdby button.on{background:#fff;color:#1B2A6B;box-shadow:0 1px 3px rgba(16,24,40,.1)}
.tksb td{vertical-align:middle}.tksbp{display:inline-flex;align-items:center;gap:8px;text-align:left}.tksbp span{display:flex;flex-direction:column;line-height:1.2}.tksbp b{color:#101828}.tksbp small{font-size:11px;color:var(--mut);font-weight:500}
.tksbs{display:flex;align-items:center;gap:8px}.tksbs .tkpg{flex:1}.tksbs b{width:28px;text-align:right}
.tkfb{padding:0 11px!important}.tkpnew{flex-wrap:wrap}
</style>`);
