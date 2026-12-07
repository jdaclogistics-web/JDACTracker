/* ===================== Tasks · Projects across teams (Darshan, 7 Dec) =====================
   Team = department (Marketing, Alliances, CSE…). Project = one mission that people from several teams work on
   together, e.g. "Franchise Development". Every project has:
   • an OWNER — sees every task of the project, in every team, on his Home and in Tasks (even teams he is not in);
     he does NOT see the other tasks of those teams;
   • a DEADLINE, the TEAMS working on it, and a short goal.
   Everyone else sees only what they already see (their own tasks, their team's tasks).
   📁 Projects opens the projects panel: cards with owner, deadline, progress, teams. Opening a project shows its
   tasks from all teams with a summary band: who does what, per team and per person. */
const tkPjOwn=p=>{if(!p)return '';if(p.own)return p.own;const id=p.ownEmp;return id&&typeof TS!=='undefined'&&TS.key?(TS.key[id]||TS.key[String(id)]||''):''};
const tkPjOwnsMe=p=>!!p&&!!S.me&&tkPjOwn(p)===S.me;
const tkPjTasks=p=>(D.tasks||[]).filter(t=>t.pj===p.id&&!t.deleted);
const tkPjDays=d=>{if(!d)return null;return Math.round((new Date(d+'T00:00:00')-new Date(TODAY+'T00:00:00'))/864e5)};
const tkPjLeft=p=>{const n=tkPjDays(p.due);if(n===null)return '<span class="mut">No deadline</span>';if(p.st==='Done')return '<span class="tkpj-ok">Completed</span>';
 return n<0?`<span class="tkpj-bad">${-n} day${n===-1?'':'s'} late</span>`:n===0?'<span class="tkpj-warn">Due today</span>':`<span>${n} day${n===1?'':'s'} left</span>`};
/* which projects a person can see in the panel */
/* only the owner and the people who have a task (or subtask) in it — being in the same team is not enough */
const tkPjInvolved=t=>t.o===S.me||(t.with||[]).includes(S.me)||(t.check||[]).some(c=>c.o===S.me);
const tkPjVisible=p=>{if(!p||p.gen)return false;if(isAdm()||tkPjOwnsMe(p))return true;return (D.tasks||[]).some(t=>t.pj===p.id&&!t.deleted&&tkPjInvolved(t))};

/* owner sees every task of his projects (added on top of what he sees anyway) */
{const _m=myTasks;myTasks=function(){const L=_m.apply(this,arguments);if(isAdm()||!S.me)return L;const own=(D.tkProj||[]).filter(tkPjOwnsMe).map(p=>p.id);if(!own.length)return L;
 const ids=new Set(L.map(t=>t.id)),add=(D.tasks||[]).filter(t=>!ids.has(t.id)&&t.pj&&own.includes(t.pj)&&!t.deleted);
 if(!add.length)return L;let X=add;if(S.v==='tasks'&&S.tkpj)X=X.filter(t=>t.pj===S.tkpj);return L.concat(X)}}

/* ---- projects panel ---- */
function tkPjCard(p){const s=tkPjStat(p),o=tkPjOwn(p),T=tkPjTeams(p);
 return `<button class="tkpjc ${S.tkpj===p.id?'on':''}" data-a="tkPjGo" data-t="${p.id}"><div class="tkpjc-h"><b>${h(p.n)}</b>${p.st==='Done'?'<em class="tkpj-ok">Done</em>':''}</div>
 <div class="tkpjc-m">${o?`<span class="tkpjc-o">${av(nm(o),'s')}<span><small>Owner</small>${h(nmF(o))}</span></span>`:'<span class="tkpjc-o mut"><span><small>Owner</small>Not set</span></span>'}<span class="tkpjc-d"><small>Deadline</small>${p.due?fmt(p.due):'—'} · ${tkPjLeft(p)}</span></div>
 <div class="tkpjc-t">${T.map(tm=>`<i style="--pc:${projCol(tm)}">${h(projN(tm))}</i>`).join('')}</div>
 <div class="tkpjc-p"><div class="tkpg"><i style="width:${s.pc}%"></i></div><span><b>${s.pc}%</b> · ${s.dn}/${s.n} done${s.late?` · <span class="tkpj-bad">${s.late} late</span>`:''}</span></div></button>`}
A.tkPj=()=>{const L=(D.tkProj||[]).filter(tkPjVisible).sort((a,b)=>(a.st==='Done')-(b.st==='Done')||String(a.due||'9').localeCompare(String(b.due||'9')));
 const mine=L.filter(tkPjOwnsMe),rest=L.filter(p=>!tkPjOwnsMe(p));
 sheet(`<div class="tkpjp"><div class="tkpjp-h"><h2>📁 Projects</h2>${isAdm()?`<button class="btn" data-a="tkPjNew">${ic('plus')}New project</button>`:''}</div>
 <p class="xs mut" style="margin:-4px 0 10px">A project is one mission that people from several teams work on together. The owner sees all its tasks; everyone else sees their own.</p>
 ${S.tkpj?`<button class="tkpj-all" data-a="tkPjGo" data-t="">← Show all tasks (no project)</button>`:''}
 ${mine.length?`<div class="tkpjp-s">Projects you own</div><div class="tkpjp-g">${mine.map(tkPjCard).join('')}</div>`:''}
 ${rest.length?`${mine.length?'<div class="tkpjp-s">Other projects</div>':''}<div class="tkpjp-g">${rest.map(tkPjCard).join('')}</div>`:''}
 ${L.length?'':'<div class="mut" style="padding:20px;text-align:center">No projects yet</div>'}</div>`)};
A.tkPjGo=e=>{S.tkpj=e.dataset.t||null;if(S.tkpj)S.kp='all';closeM();render()};

/* ---- new / edit project: owner, deadline, goal ---- */
const tkPjOwnUI=cur=>{const L=typeof tkAllPeople==='function'?tkAllPeople():STAFF;return `<label for="tpj-o">Project owner <span class="xs mut" style="font-weight:500">sees every task of this project, in all teams</span></label><select id="tpj-o"><option value="">— Pick the owner —</option>${L.map(k=>`<option value="${k}" ${k===cur?'selected':''}>${h(nmF(k))}${(P[k]||{}).r?' · '+h(String(P[k].r).split('·')[0].trim()):''}</option>`).join('')}</select>`};
const tkPjGoalUI=v=>`<label for="tpj-g">Goal <span class="xs mut" style="font-weight:500">one line — what "done" means</span></label><input id="tpj-g" value="${h(v||'')}" placeholder="e.g. 20 franchise branches live in Pune">`;
const tkPjFormFix=p=>{const n=document.getElementById('tpj-n');if(!n)return;const d=document.getElementById('tpj-d'),dl=document.querySelector('label[for="tpj-d"]');if(dl)dl.textContent='Deadline';
 n.insertAdjacentHTML('afterend',tkPjGoalUI(p&&p.goal)+tkPjOwnUI(p?tkPjOwn(p):''));
 if(p&&isAdm()&&d)d.insertAdjacentHTML('afterend',`<label class="tkpj-st"><input type="checkbox" id="tpj-st" ${p.st==='Done'?'checked':''}> Project completed</label>`)};
{const _n=A.tkPjNew;A.tkPjNew=function(){_n.apply(this,arguments);tkPjFormFix(null)}}
{const _e=A.tkPjEdit;A.tkPjEdit=function(e){_e.apply(this,arguments);const p=tkPj(e.dataset.id);if(p&&!p.gen)tkPjFormFix(p)}}
{const _s=A.tkPjSave;A.tkPjSave=function(e){const oS=document.getElementById('tpj-o');if(!oS)return _s.apply(this,arguments);
 const own=oS.value,goal=val('tpj-g').trim(),due=val('tpj-d'),st=document.getElementById('tpj-st'),id=e.dataset.id;
 if(!val('tpj-n').trim())return toast('Name the project');if(!own)return toast('Pick the project owner');if(!due)return toast('Set the deadline');
 const n=(D.tkProj||[]).length,r=_s.apply(this,arguments),p=id?tkPj(id):(D.tkProj.length>n?D.tkProj[D.tkProj.length-1]:null);
 if(p){p.own=own;const E=typeof TS!=='undefined'&&TS.emp&&TS.emp[own];if(E&&E.id)p.ownEmp=E.id;p.goal=goal;p.due=due;if(st)p.st=st.checked?'Done':'Active';if(!id){S.kp='all';S.tkpj=p.id}save();render()}return r}}
/* staff (non-admin) don't create projects — Darshan / Nameera do */
{const _h=tkHeadHTML;tkHeadHTML=function(){const o=_h.apply(this,arguments),p=tkPj(S.tkpj);return o.replace(/📁 (All projects|[^<▾]+)( <span class="mut">\d+<\/span>)? ▾/,()=>{const n=(D.tkProj||[]).filter(tkPjVisible).length;return p?`📁 ${h(p.n)} ▾`:`📁 Projects${n?` <span class="mut">${n}</span>`:''} ▾`})}}

/* ---- summary band on top of an open project ---- */
function tkPjBand(){const p=tkPj(S.tkpj);if(!p||p.gen)return '';const T=tkPjTasks(p).filter(t=>isAdm()||tkPjOwnsMe(p)||myTasks().includes(t)),s=tkPjStat(p),o=tkPjOwn(p),full=isAdm()||tkPjOwnsMe(p);
 const by=(f)=>{const m=new Map();T.forEach(t=>{const k=f(t);if(!k)return;const r=m.get(k)||{n:0,dn:0,late:0};r.n++;if(t.st==='Done')r.dn++;else if(t.due&&t.due<TODAY)r.late++;m.set(k,r)});return [...m.entries()].sort((a,b)=>b[1].n-a[1].n)};
 const teams=by(t=>t.proj),ppl=by(t=>t.o);
 const chip=(lab,r,dot,a)=>`<span class="tkpjb-c" ${a||''}>${dot||''}<b>${h(lab)}</b><small>${r.n-r.dn} open${r.late?` · <em>${r.late} late</em>`:''}${r.dn?` · ${r.dn} done`:''}</small></span>`;
 return `<div class="tkpjb"><div class="tkpjb-top"><div class="tkpjb-n"><small>Project</small><b>${h(p.n)}</b>${p.goal?`<span class="mut">${h(p.goal)}</span>`:''}</div>
 <div class="tkpjb-k"><small>Owner</small><b>${o?av(nm(o),'s')+h(nmF(o)):'<span class="mut">Not set</span>'}</b></div>
 <div class="tkpjb-k"><small>Deadline</small><b>${p.due?fmt(p.due):'—'}</b>${tkPjLeft(p)}</div>
 <div class="tkpjb-k tkpjb-pg"><small>Progress</small><b>${s.pc}%</b><div class="tkpg"><i style="width:${s.pc}%"></i></div><span class="mut">${s.dn}/${s.n} done${s.late?` · <span class="tkpj-bad">${s.late} late</span>`:''}</span></div>
 <div class="tkpjb-a">${isAdm()?`<button class="btn sm sec" data-a="tkPjEdit" data-id="${p.id}">✎ Edit</button>`:''}<button class="btn sm sec" data-a="tkPjGo" data-t="">✕ Close</button></div></div>
 ${full?`<div class="tkpjb-r"><span class="tkpjb-l">Teams</span>${teams.map(([tm,r])=>chip(projN(tm),r,`<i style="background:${projCol(tm)}"></i>`)).join('')||'<span class="mut xs">No tasks yet</span>'}</div>
 <div class="tkpjb-r"><span class="tkpjb-l">People</span>${ppl.map(([k,r])=>chip(nmF(k),r,av(nm(k),'s'),`data-a="tkPjWho" data-k="${k}" role="button" title="Show only ${h(nmF(k))}'s tasks"`)).join('')}</div>`:''}</div>`}
A.tkPjWho=e=>{S.kw=S.kw===e.dataset.k?'all':e.dataset.k;render()};
{const _v=V.tasks;V.tasks=function(){const o=_v.apply(this,arguments);return (S.tkpj?tkPjBand():'')+o}}

/* ---- owner's dashboard: "Projects you own" on Home and on top of Tasks ---- */
function tkPjOwnBand(){if(S.tkpj)return '';const L=(D.tkProj||[]).filter(p=>!p.gen&&p.st!=='Done'&&tkPjOwnsMe(p));if(!L.length)return '';
 return `<div class="tkpjo"><div class="tkpjp-s">📁 Projects you own</div><div class="tkpjp-g">${L.map(tkPjCard).join('')}</div></div>`}
{const _v=V.tasks;V.tasks=function(){return tkPjOwnBand()+_v.apply(this,arguments)}}
if(typeof staffHome==='function'){const _sh=staffHome;staffHome=function(){const o=_sh.apply(this,arguments);return tkPjOwnBand()+o}}

document.head.insertAdjacentHTML('beforeend',`<style>
.tkpj-bad{color:#C0392B;font-weight:700}.tkpj-warn{color:#B8860B;font-weight:700}.tkpj-ok{color:#1F9D55;font-weight:700;font-style:normal}
.tkpjp-h{display:flex;align-items:center;gap:10px;justify-content:space-between}.tkpjp-h h2{margin:0}
.tkpjp-s{font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:#667085;margin:14px 0 6px}
.tkpjp-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}
.tkpjc{display:flex;flex-direction:column;gap:8px;text-align:left;font:inherit;border:1px solid var(--line);background:#fff;border-radius:16px;padding:12px 14px;cursor:pointer;min-width:0}
.tkpjc:hover,.tkpjc.on{border-color:#24408E;background:#F5F8FF}
.tkpjc-h{display:flex;align-items:center;gap:8px}.tkpjc-h b{font-size:15px;line-height:1.25}.tkpjc-h em{margin-left:auto;font-size:11px}
.tkpjc-m{display:flex;gap:14px;flex-wrap:wrap;font-size:13px}.tkpjc-m small{display:block;font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:#98A2B3}
.tkpjc-o{display:flex;align-items:center;gap:7px;font-weight:700}.tkpjc-d{font-weight:600;color:#344054}
.tkpjc-t{display:flex;flex-wrap:wrap;gap:4px}.tkpjc-t i{font-style:normal;font-size:11.5px;font-weight:700;border-radius:999px;padding:2px 9px;background:#F2F4F7;color:#344054;border-left:4px solid var(--pc)}
.tkpjc-p{display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:#475467}.tkpjc-p .tkpg,.tkpjb .tkpg{height:6px;border-radius:9px;background:#EAECF0;overflow:hidden}.tkpjc-p .tkpg i,.tkpjb .tkpg i{display:block;height:100%;background:#1F9D55}
.tkpj-all{border:0;background:none;color:#24408E;font-weight:700;padding:4px 0;cursor:pointer;font:inherit}
.tkpj-st{display:flex;align-items:center;gap:8px;margin-top:10px;font-weight:700}
.tkpjb{border:1px solid #C7D7FE;background:linear-gradient(180deg,#F5F8FF,#fff);border-radius:16px;padding:12px 14px;margin-bottom:12px}
.tkpjb-top{display:flex;flex-wrap:wrap;gap:16px 22px;align-items:flex-start}.tkpjb small{display:block;font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:#98A2B3}
.tkpjb-n{flex:1 1 220px;min-width:0}.tkpjb-n b{display:block;font-size:17px}.tkpjb-n span{font-size:12.5px}
.tkpjb-k b{display:flex;align-items:center;gap:6px;font-size:14px}.tkpjb-k>span{font-size:12px}.tkpjb-pg{min-width:150px}.tkpjb-pg .tkpg{margin:4px 0}
.tkpjb-a{display:flex;gap:6px;margin-left:auto}
.tkpjb-r{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:10px}.tkpjb-l{font-size:11px;font-weight:800;text-transform:uppercase;color:#667085;width:56px}
.tkpjb-c{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:#fff;border-radius:999px;padding:4px 10px 4px 6px;font-size:12.5px}.tkpjb-c i{width:9px;height:9px;border-radius:50%}
.tkpjb-c[data-a]{cursor:pointer}.tkpjb-c[data-a]:hover{border-color:#24408E}.tkpjb-c small{display:inline;font-size:11.5px;text-transform:none;letter-spacing:0;color:#667085;font-weight:600}.tkpjb-c em{color:#C0392B;font-style:normal}
.tkpjo{margin-bottom:12px}
@media (max-width:600px){.tkpjb-a{margin-left:0}.tkpjb-l{width:100%}}
</style>`);

/* ---- Darshan's answers (7 Dec, 9 pm) ----
   1. Owner may ADD tasks to his project (for anyone in its teams) and comment; he can't edit other people's tasks.
   2. Only Darshan + Nameera create / edit projects.
   3. No "who is in this project" tick list: team sees its team's tasks; a project shows for its owner + people given its tasks.
   4. A team still sees all its own tasks, project or not. */
{const _o=tkPjOptions;tkPjOptions=function(team,cur){const o=_o.apply(this,arguments);const own=(D.tkProj||[]).filter(p=>!p.gen&&p.st!=='Done'&&tkPjOwnsMe(p)&&!o.includes(`value="${p.id}"`));
 return own.length?`<optgroup label="Projects you own">${own.map(p=>`<option value="${p.id}" ${p.id===cur?'selected':''}>${h(p.n)}</option>`).join('')}</optgroup>`+o:o}}
{const _tf=taskForm;taskForm=function(d){d=d||{};const p=tkPj(d.pj||S.tkpj);if(p&&tkPjOwnsMe(p)&&!d.pj)d=Object.assign({},d,{pj:p.id});return _tf.call(this,d)}}
{const _n=A.tkPjNew;A.tkPjNew=function(){if(!isAdm())return toast('Only Darshan sir or Nameera ma\'am can create a project');return _n.apply(this,arguments)}}
{const _e=A.tkPjEdit;A.tkPjEdit=function(){if(!isAdm())return toast('Only Darshan sir or Nameera ma\'am can change a project');return _e.apply(this,arguments)}}
const tkPjNoTicks=()=>{['tkpmw'].forEach(id=>{const w=document.getElementById(id);if(w)w.remove()})};
{const _n=A.tkPjNew;A.tkPjNew=function(){const r=_n.apply(this,arguments);tkPjNoTicks();return r}}
{const _e=A.tkPjEdit;A.tkPjEdit=function(){const r=_e.apply(this,arguments);tkPjNoTicks();return r}}
/* the team picker in the form re-creates the tick list — keep it gone */
document.addEventListener('change',e=>{if(e.target&&e.target.closest&&e.target.closest('#tpj-ts'))setTimeout(tkPjNoTicks,0)});
/* old tick lists saved on projects no longer limit anyone */
setInterval(()=>{let ch=0;(D.tkProj||[]).forEach(p=>{if(p.m){delete p.m;ch=1}});if(ch&&isAdm())try{save()}catch(x){}},2000);
/* owner can give project tasks to anyone in the project's teams (normally staff only assign inside their own team) */
{const _w=tkWhoPj;tkWhoPj=function(p,cur){if(!p||isAdm()||!tkPjOwnsMe(p))return _w.apply(this,arguments);
 const L=[];tkPjTeams(p).forEach(tm=>((D.projects||[]).find(x=>x.id===tm)||{m:[]}).m.forEach(k=>{if(P[k]&&!L.includes(k)&&!(typeof isGone==='function'&&isGone(k)))L.push(k)}));if(!L.includes(S.me))L.push(S.me);
 const o=L.includes(cur)?cur:(L.find(k=>!['darshan','nameera'].includes(k)&&k!==S.me)||L[0]);
 return [`<div class="chips wrap2" id="nwho" data-multi="1">${L.map(k=>`<button type="button" data-a="pick" data-k="${k}" class="${k===o?'on':''}" aria-pressed="${k===o}">${h(nmF(k))}${!['darshan','nameera'].includes(k)?`<small class="tkwt">${h(projN(tkHomeTeam(k,p)))}</small>`:''}</button>`).join('')}</div>`,o]}}
