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
{const _v=V.tasks;V.tasks=function(){const o=_v.apply(this,arguments);return (S.tkpj&&!(typeof isMob==='function'&&isMob())?tkPjBand():'')+o}}
/* phone: the project summary sits under the header + filters, not above them */
if(typeof mtkHead==='function'){const _h2=mtkHead;mtkHead=function(){const o=_h2.apply(this,arguments);return S.tkpj?o+tkPjBand():o}}

/* ---- owner's dashboard: "Projects you own" on Home and on top of Tasks ---- */
function tkPjOwnBand(){if(S.tkpj)return '';const L=(D.tkProj||[]).filter(p=>!p.gen&&p.st!=='Done'&&tkPjOwnsMe(p));if(!L.length)return '';
 return `<div class="tkpjo"><div class="tkpjp-s">📁 Projects you own</div><div class="tkpjp-g">${L.map(tkPjCard).join('')}</div></div>`}
/* 15 Dec (Darshan): no "Projects you own" band on top of Tasks — it cluttered project owners' Tasks page (e.g. Aman);
   their projects are in the Projects filter like everyone else. The band stays on Home only. */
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
.tkpj-st{display:flex!important;flex-direction:row!important;align-items:center;gap:10px;margin:12px 0 4px;font-weight:700;color:#344054}.tkpj-st input{width:20px!important;height:20px!important;min-height:0!important;margin:0!important;padding:0!important;flex:none;accent-color:#24408E}
.tkpjb{border:1px solid #C7D7FE;background:linear-gradient(180deg,#F5F8FF,#fff);border-radius:16px;padding:12px 14px;margin-bottom:12px}
.tkpjb-top{display:flex;flex-wrap:wrap;gap:16px 22px;align-items:flex-start}.tkpjb small{display:block;font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:#98A2B3}
.tkpjb-n{flex:1 1 220px;min-width:0}.tkpjb-n b{display:block;font-size:17px}.tkpjb-n span{font-size:12.5px}
.tkpjb-k b{display:flex;align-items:center;gap:6px;font-size:14px}.tkpjb-k>span{font-size:12px}.tkpjb-pg{min-width:150px}.tkpjb-pg .tkpg{margin:4px 0}
.tkpjb-a{display:flex;gap:6px;margin-left:auto}
.tkpjb-r{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:10px}.tkpjb-l{font-size:11px;font-weight:800;text-transform:uppercase;color:#667085;width:56px}
.tkpjb-c{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:#fff;border-radius:999px;padding:4px 10px 4px 6px;font-size:12.5px}.tkpjb-c i{width:9px;height:9px;border-radius:50%}
.tkpjb-c[data-a]{cursor:pointer}.tkpjb-c[data-a]:hover{border-color:#24408E}.tkpjb-c small{display:inline;font-size:11.5px;text-transform:none;letter-spacing:0;color:#667085;font-weight:600}.tkpjb-c em{color:#C0392B;font-style:normal}
.tkpjo{margin-bottom:12px}
@media (max-width:600px){.tkpjb{margin:10px 0}.tkpjb-top{gap:10px 16px}.tkpjb-n{flex-basis:100%}.tkpjb-a{margin-left:0;width:100%}.tkpjb-a .btn{flex:1}.tkpjb-l{width:100%}}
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

/* ===================== 7 Dec, 9:45 pm — teams are departments, projects are missions =====================
   • No "General" project per team any more: a team's own work is just a team task (no project).
   • Removed projects: Christmas campaign (cancelled — its tasks go to the bin), One Campaign, Bahiram barter shoot,
     GovaaBazaar 50/day, Vendor Development, Goa reconciliation (→ Accounts team task).
   • Bahiram / GovaaBazaar are no longer teams: their tasks sit in the doer's own team.
   • New task: Team (required) + Project (optional). */
const TKPJ_GONE=['pj_vid10','pj_bahiram','pj_gb50'];
const tkPjDropped=x=>!!x&&(!!x.gen||/^gen_/.test(String(x.id||''))||TKPJ_GONE.includes(x.id)||/^(christmas campaign|goa reconciliation)$/i.test(String(x.n||'').trim()));
tkGenFor=function(team){return {id:'',team,n:'',gen:1,virt:1}};
const tkHomeOf=k=>{const PR=D.projects||[],skip=/^(admin|alliances|xenmag)/i,ord=[/^market|^smm/i,/^account/i,/^operat|^ops/i,/^cse/i,/^hr/i,/^it/i,/^ware/i];const C=PR.filter(p=>(p.m||[]).includes(k)&&!skip.test(p.n||''));for(const re of ord){const f=C.find(p=>re.test(p.n||'')||re.test(p.id));if(f)return f.id}return (C[0]||PR.find(p=>/^market|^smm/i.test(p.n||''))||PR[0]||{}).id};
function tkPjClean(){let ch=0;const L=D.tkProj||[],drop=L.filter(tkPjDropped);if(!drop.length&&!D.tkPjCleanV1){D.tkPjCleanV1=1;ch=1}
 const xmas=drop.filter(p=>/christmas/i.test(p.n||'')).map(p=>p.id),goa=drop.filter(p=>/goa reconcil/i.test(p.n||'')).map(p=>p.id),acc=(D.projects||[]).find(p=>p.id==='acc'||/^accounts?\b/i.test(p.n||''));
 if(drop.length){D.tkProj=L.filter(p=>!tkPjDropped(p));ch=1}
 const teams=new Set((D.projects||[]).map(p=>p.id)),live=new Set((D.tkProj||[]).map(p=>p.id));D.trash=D.trash||[];
 for(let i=(D.tasks||[]).length-1;i>=0;i--){const t=D.tasks[i];
  if(t.pj&&xmas.includes(t.pj)){D.trash.push({t,at:new Date().toISOString(),delBy:S.me||'darshan',why:'Christmas campaign cancelled'});D.tasks.splice(i,1);ch=1;continue}
  if(t.pj&&goa.includes(t.pj)&&acc){t.proj=acc.id}
  if(t.pj&&(TKPJ_GONE.includes(t.pj)||/^gen_/.test(t.pj)||drop.some(p=>p.id===t.pj))){delete t.pj;ch=1}  /* only removed projects — never an id that just hasn't loaded yet */
  if(t.proj&&teams.size&&!teams.has(t.proj)&&(t.proj==='bahiram'||t.proj==='gb')){const hm=tkHomeOf(t.o);if(hm){t.proj=hm;ch=1}}}
 if(ch){try{save()}catch(x){}}return ch}
setTimeout(()=>{if(tkPjClean()&&S.v==='tasks'&&!document.querySelector('.sheet'))render()},800);
setInterval(()=>{if(tkPjClean()&&S.v==='tasks'&&!document.querySelector('.sheet'))render()},2500);

/* ---- new task form: Team + Project (optional) ---- */
const tkFormTeams=()=>(isAdm()?(D.projects||[]):myProjects()).filter(p=>!/^(bahiram|gb)$/.test(p.id));
const tkFormPjs=team=>(D.tkProj||[]).filter(p=>!tkPjDropped(p)&&p.st!=='Done'&&tkPjVisible(p)&&(!team||tkPjIn(p,team)||tkPjOwnsMe(p)||isAdm()));
const tkFormPjOpts=(team,cur)=>`<option value="">— No project · team task —</option>${tkFormPjs(team).map(p=>`<option value="${p.id}" ${p.id===cur?'selected':''}>📁 ${h(p.n)}</option>`).join('')}`;
{const _tf=taskForm;taskForm=function(d){d=d||{};let o=_tf.apply(this,arguments);
 const TM=tkFormTeams(),p0=tkPj(d.pj||S.tkpj),pj=p0&&!tkPjDropped(p0)?p0:null;
 let team=d.proj||(S.kp&&S.kp!=='all'?S.kp:'')||(pj?(tkPjTeams(pj).find(x=>TM.some(y=>y.id===x))||pj.team):'')||(TM.find(p=>(p.m||[]).includes(S.me))||TM[0]||{}).id||'';
 const [who,o1]=pj?tkWhoPj(pj,d.o):tkWhoChips(team,d.o);
 const blk=`<div class="tkf3"><div><label for="npj">Team</label><select id="npj" data-ch="tkf3team">${TM.map(p=>`<option value="${p.id}" ${p.id===team?'selected':''}>${h(p.n)}</option>`).join('')}</select></div>
 <div><label for="npp3">Project <span class="xs mut" style="font-weight:500">optional</span></label><select id="npp3" data-ch="tkf3pj">${tkFormPjOpts(team,pj?pj.id:'')}</select></div></div>`;
 o=o.replace(/<select id="npj" hidden[^>]*>[\s\S]*?<\/select>/,'').replace(/<label for="npp">Project<\/label><select id="npp"[\s\S]*?<\/select>\s*<div class="tkpib" id="tkpib">[\s\S]*?<\/div>/,blk);
 o=o.replace(/<div id="tkfwho">[\s\S]*?<\/div><input type="hidden" id="no" value="[^"]*">/,`<div id="tkfwho">${who}</div><input type="hidden" id="no" value="${o1||''}">`);
 return o}}
const tkf3Who=()=>{const tm=val('npj'),p=tkPj(val('npp3')),w=document.getElementById('tkfwho'),no=document.getElementById('no');if(!w)return;const [ch,o]=p?tkWhoPj(p,no&&no.value):tkWhoChips(tm,no&&no.value);w.innerHTML=ch;if(no)no.value=o};
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset)return;
 if(t.dataset.ch==='tkf3team'){const s=document.getElementById('npp3'),cur=s&&s.value;if(s){s.innerHTML=tkFormPjOpts(t.value,cur);if(![...s.options].some(o=>o.value===cur))s.value=''}tkf3Who()}
 if(t.dataset.ch==='tkf3pj'){const p=tkPj(t.value),tm=document.getElementById('npj');if(p&&tm&&!tkPjIn(p,tm.value)){const x=tkPjTeams(p).find(id=>[...tm.options].some(o=>o.value===id));if(x)tm.value=x}tkf3Who()}});
{const _c=A.tCreate;A.tCreate=function(e){const s=document.getElementById('npp3');if(!s)return _c.apply(this,arguments);const pj=s.value,team=val('npj');if(!team)return toast('Pick the team');
 const n=D.tasks.length;const r=_c.apply(this,arguments);if(D.tasks.length>n){const t=D.tasks[D.tasks.length-1];t.proj=team;if(pj){const p=tkPj(pj);t.pj=pj;if(p&&tkPjTeams(p).length>1&&t.o){const hm=tkHomeTeam(t.o,p);if(hm&&tkPjIn(p,hm))t.proj=tkPjIn(p,team)?team:hm}if(p&&p.co)t.co=p.co}else delete t.pj;save();render()}return r}}

/* ---- project settings (admins): ⚙ on the band and on each card ---- */
{const _b=tkPjBand;tkPjBand=function(){return _b.apply(this,arguments).replace('>✎ Edit</button>','>⚙ Project settings</button>')}}
{const _c=tkPjCard;tkPjCard=function(p){const o=_c.apply(this,arguments);if(!isAdm())return o;return o.replace('</div>\n <div class="tkpjc-m">',`<span class="tkpjc-set" data-a="tkPjEdit" data-id="${p.id}" role="button" title="Project settings" onclick="event.stopPropagation()">⚙</span></div>\n <div class="tkpjc-m">`)}}
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('.tkpjc-set');if(s){e.stopPropagation();e.preventDefault();closeM();setTimeout(()=>A.tkPjEdit({dataset:{id:s.dataset.id}}),60)}},true);
/* panel: summary on top */
{const _p=A.tkPj;A.tkPj=function(){_p.apply(this,arguments);const box=document.querySelector('.tkpjp');if(!box)return;const L=(D.tkProj||[]).filter(tkPjVisible),act=L.filter(p=>p.st!=='Done'),T=act.flatMap(p=>tkPjTasks(p)),open=T.filter(t=>t.st!=='Done'),late=open.filter(t=>t.due&&t.due<TODAY);
 box.querySelector('.tkpjp-h').insertAdjacentHTML('afterend',`<div class="tkpjp-k"><span><b>${act.length}</b>active project${act.length===1?'':'s'}</span><span><b>${open.length}</b>open tasks</span><span class="${late.length?'bad':''}"><b>${late.length}</b>late</span><span><b>${L.length-act.length}</b>completed</span></div>`)}}

/* ---- phone: List tab — compact rows grouped by stage: task · team · who · due ---- */
function tkMList(){const pid=S.kp&&S.kp!=='all'&&!S.tkpj?S.kp:'all',ST=tkStages(pid),L=tkScope();
 const PPL=typeof tkAllPeople==='function'?tkAllPeople():STAFF;
 const row=t=>{const late=t.st!=='Done'&&t.due&&t.due<TODAY,p=tkPj(t.pj),can=isAdm()||t.o===S.me||t.by===S.me||(t.with||[]).includes(S.me),W=(t.with||[]).length;
  const who=h(tkWhoLbl(t)),due=t.due?fmt(t.due):'—';
  return `<div class="mlr"><button class="mlr-t" data-a="tOpen" data-id="${t.id}"><b>${h(t.t)}</b>${p?`<small>📁 ${h(p.n)}</small>`:''}</button><span class="mlr-tm"><i style="background:${projCol(t.proj)}"></i>${h(projN(t.proj))}</span>
  ${can?`<label class="mlr-o mlr-ed"><span>${who}</span><em>▾</em><select class="tkg-ed" data-tkge="o" data-id="${t.id}" aria-label="Assigned to">${[...new Set([...(t.o?[t.o]:[]),...PPL])].map(k=>`<option value="${k}" ${k===t.o?'selected':''}>${h(nmF(k))}</option>`).join('')}</select></label>`:`<span class="mlr-o">${who}</span>`}
  ${can?`<label class="mlr-d mlr-ed ${late?'bad':''}"><span>${due}</span><em>▾</em><input type="date" class="tkg-ed" data-tkge="due" data-id="${t.id}" value="${t.due||''}" aria-label="Due date"></label>`:`<span class="mlr-d ${late?'bad':''}">${due}</span>`}</div>`};
 const G=ST.map(s=>{const T=L.filter(t=>tkStageOf(t,ST).k===s.k).sort((a,b)=>String(a.due||'9').localeCompare(String(b.due||'9')));return T.length?`<div class="mlg" style="--c:${s.c}"><i></i>${h(s.n)} <span>${T.length}</span></div>${T.map(row).join('')}`:''}).join('');
 return `<div class="mtklist"><div class="mlh"><span>Task</span><span>Team</span><span>Who</span><span>Due</span></div>${G||'<div class="mtke">No tasks here</div>'}</div>`}
/* ---- phone: List tab ---- */
if(typeof MTKV!=='undefined'&&!MTKV.some(x=>x[0]==='list'))MTKV.splice(2,0,['list','List']);
{const _a=A.mtkV;A.mtkV=function(e){S.mtkL=e.dataset.t==='list';if(S.mtkL)e={dataset:{t:'tasks'}};return _a.call(this,e)}}
if(typeof mtkTasks==='function'){const _t=mtkTasks;mtkTasks=function(){return S.mtkL?tkMList():_t.apply(this,arguments)}}
if(typeof mtkHead==='function'){const _h=mtkHead;mtkHead=function(){const o=_h.apply(this,arguments);if(!S.mtkL)return o;return o.replace(/<button class="on" data-a="mtkV" data-t="tasks">/,'<button class="" data-a="mtkV" data-t="tasks">').replace('<button class="" data-a="mtkV" data-t="list">','<button class="on" data-a="mtkV" data-t="list">')}}

document.head.insertAdjacentHTML('beforeend',`<style>
.tkf3{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tkf3 select{width:100%}
@media (max-width:600px){.tkf3{grid-template-columns:1fr}}
.tkpjc-h{position:relative}.tkpjc-set{margin-left:auto;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:#F2F4F7;font-size:15px;flex:none}.tkpjc-set:hover{background:#E0E7FF}
.tkpjp-k{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:6px 0 12px}.tkpjp-k span{background:#F8FAFC;border:1px solid var(--line);border-radius:12px;padding:8px 10px;font-size:11.5px;color:#667085;font-weight:600}.tkpjp-k b{display:block;font-size:20px;color:#101828}.tkpjp-k .bad b{color:#C0392B}
@media (max-width:600px){.tkpjp-k{grid-template-columns:repeat(2,1fr)}}
.mtklist{background:#fff;border:1px solid var(--line);border-radius:14px;overflow:hidden;margin-bottom:90px}
.mlh,.mlr{display:grid;grid-template-columns:minmax(0,1fr) 74px 62px 46px;gap:6px;align-items:center;padding:8px 10px}
.mlh{font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:#98A2B3;background:#F8FAFC;border-bottom:1px solid var(--line)}
.mlg{display:flex;align-items:center;gap:6px;padding:7px 10px;font-size:12px;font-weight:800;color:#344054;background:#F9FAFB;border-bottom:1px solid var(--line)}.mlg i{width:8px;height:8px;border-radius:50%;background:var(--c)}.mlg span{color:#98A2B3}
.mlr{width:100%;border:0;border-bottom:1px solid #F2F4F7;background:#fff;font:inherit;text-align:left;cursor:pointer;font-size:12px;color:#475467}
.mlr-t{min-width:0}.mlr-t b{display:block;font-size:13px;color:#101828;font-weight:700;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.mlr-t small{display:block;font-size:10.5px;color:#24408E;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mlr-tm{display:flex;align-items:center;gap:4px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11px}.mlr-tm i{width:7px;height:7px;border-radius:50%;flex:none}
.mlr-o{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600;color:#344054}.mlr-d{font-size:11.5px;white-space:nowrap}.mlr-d.bad{color:#C0392B;font-weight:700}
.mtktabs{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;gap:2px}.mtktabs::-webkit-scrollbar{display:none}.mtktabs button{flex:1 0 auto!important;white-space:nowrap;padding-left:12px!important;padding-right:12px!important}
.tkpjp-h{padding-right:52px}
</style>`);

/* ---- ⟳ Sync: one tap pulls everything from the server (tasks, teams, projects, chat) and, in the phone app,
   installs a newer app version if there is one. On the website it also loads the newest files. ---- */
A.appSync=async()=>{if(window.__syncing)return;window.__syncing=1;const b=document.querySelector('[data-a=appSync]');if(b)b.classList.add('spin');
 try{toast('Syncing…');
  /* 16 Dec (Darshan): FULL sync — first send my unsent changes, then throw away every saved server copy and load the whole list fresh,
     so this screen shows exactly what the server has (no stale, missing or doubled tasks) */
  try{if(typeof tsPush==='function')await tsPush()}catch(x){}
  try{TS.busy=false;TS.v=null;TS.nf=0;const bkS=TS.snap;TS.snap={};TS.err='';await tsPull();if(TS.err||!TS.v){TS.snap=bkS;toast('⚠ Could not reach the server — '+(TS.err||'try again'))} /* 16 Dec: the list stays on screen during sync; the server copy replaces each task, tasks gone from the server drop out — no empty screen */}catch(x){}try{TKS.busy=false;await tksPull()}catch(x){}try{if(typeof pcPull==='function')await pcPull()}catch(x){}
  render();
  /* 16 Dec: in the phone app, Sync NEVER restarts the app — a new version downloads quietly and is used the next time the app opens */
  if(window.Capacitor&&typeof window.apkUpdateNow==='function'){try{window.apkUpdateNow(false)}catch(x){}toast(TS.diag&&TS.diag.total!=null?'Synced ✓ · '+TS.diag.sent+' tasks':'Synced ✓')}
  else if(/^https:/.test(location.protocol)&&typeof PANEL_BUILD!=='undefined'){const t=await (await fetch(location.pathname+'?v='+Date.now(),{cache:'no-store'})).text();const m=t.match(/PANEL_BUILD='(\w+)'/);if(m&&m[1]!==PANEL_BUILD){toast('New version — reloading');setTimeout(()=>location.replace(wvFresh()),600)}else toast('Synced ✓')}
  else toast('Synced ✓')}finally{window.__syncing=0;const b2=document.querySelector('[data-a=appSync]');if(b2)b2.classList.remove('spin')}};
if(typeof mtkHead==='function'){const _h3=mtkHead;mtkHead=function(){return _h3.apply(this,arguments).replace('<button class="mtkib','<button class="mtkib mtksync" data-a="appSync" aria-label="Sync now" title="Sync now">⟳</button><button class="mtkib')}}
{const _h=tkHeadHTML;tkHeadHTML=function(){const o=_h.apply(this,arguments);return o.replace('<span class="sp"></span>','<span class="sp"></span><button class="btn sm sec tksyncb" data-a="appSync" title="Sync now — get the latest tasks and app version">⟳ Sync</button>')}}
document.head.insertAdjacentHTML('beforeend',`<style>.mtksync{font-size:22px;font-weight:700}.spin{animation:tkspin .8s linear infinite}@keyframes tkspin{to{transform:rotate(360deg)}}.tksyncb.spin{animation:none;opacity:.6}</style>`);

/* ===================== 7 Dec, 10:20 pm — compact projects (Darshan) =====================
   • No big summary box above the tasks: picking a project just filters; settings live in 📁 Projects.
   • 📁 Projects = a compact list (works for 50+ projects): one row each — name, owner · deadline · days left,
     progress — with two buttons: Select and ⚙ settings. Search on top when there are many. */
tkPjBand=function(){return ''};
tkPjCard=function(p){const s=tkPjStat(p),o=tkPjOwn(p),n=tkPjDays(p.due),on=S.tkpj===p.id;
 const left=p.st==='Done'?'<span class="tkpj-ok">Done</span>':n===null?'':n<0?`<span class="tkpj-bad">${-n}d late</span>`:n===0?'<span class="tkpj-warn">today</span>':`${n}d left`;
 return `<div class="tkpjr ${on?'on':''}" data-n="${h(String(p.n).toLowerCase())}"><button class="tkpjr-m" data-a="tkPjGo" data-t="${p.id}"><i style="background:${projCol(p.team)}"></i>
 <span class="tkpjr-n"><b>${h(p.n)}</b><small>${o?h(nmF(o)):'No owner'}${p.due?' · '+fmt(p.due):''}${left?' · '+left:''}${tkPjTeams(p).length>1?' · '+tkPjTeams(p).length+' teams':''}</small></span>
 <span class="tkpjr-p"><b>${s.dn}/${s.n}</b><span class="tkpjr-bar"><em style="width:${s.pc}%"></em></span>${s.late?`<small class="tkpj-bad">${s.late} late</small>`:''}</span></button>
 <button class="tkpjr-b ${on?'on':''}" data-a="tkPjGo" data-t="${on?'':p.id}">${on?'✓ Selected':'Select'}</button>${isAdm()?`<button class="tkpjr-g" data-a="tkPjSet" data-id="${p.id}" aria-label="Project settings" title="Project settings">⚙</button>`:''}</div>`};
A.tkPjSet=e=>{const id=e.dataset.id;closeM();setTimeout(()=>A.tkPjEdit({dataset:{id}}),60)};
A.tkPj=()=>{const L=(D.tkProj||[]).filter(tkPjVisible).sort((a,b)=>(a.st==='Done')-(b.st==='Done')||String(a.due||'9').localeCompare(String(b.due||'9')));
 const act=L.filter(p=>p.st!=='Done'),T=act.flatMap(p=>tkPjTasks(p)),open=T.filter(t=>t.st!=='Done').length,late=T.filter(t=>t.st!=='Done'&&t.due&&t.due<TODAY).length;
 const mine=L.filter(tkPjOwnsMe),rest=L.filter(p=>!tkPjOwnsMe(p));
 sheet(`<div class="tkpjp"><div class="tkpjp-h"><h2>📁 Projects</h2>${isAdm()?`<button class="btn sm" data-a="tkPjNew">${ic('plus')}New</button>`:''}</div>
 <div class="tkpjp-sum">${act.length} active · ${open} open task${open===1?'':'s'}${late?` · <span class="tkpj-bad">${late} late</span>`:''}</div>
 ${L.length>6?`<input class="tkpjq" placeholder="Search projects…" oninput="const v=this.value.toLowerCase();document.querySelectorAll('.tkpjr').forEach(r=>r.style.display=r.dataset.n.includes(v)?'':'none')">`:''}
 <div class="tkpjl"><button class="tkpjr-all ${S.tkpj?'':'on'}" data-a="tkPjGo" data-t="">All tasks — no project filter</button>
 ${mine.length&&rest.length?'<div class="tkpjp-s">Projects you own</div>':''}${mine.map(tkPjCard).join('')}
 ${mine.length&&rest.length?'<div class="tkpjp-s">Other projects</div>':''}${rest.map(tkPjCard).join('')}
 ${L.length?'':'<div class="mut" style="padding:16px;text-align:center">No projects yet</div>'}</div></div>`)};
document.head.insertAdjacentHTML('beforeend',`<style>
.tkpjp-h h2{font-size:20px}.tkpjp-sum{font-size:12.5px;color:#667085;margin:2px 0 10px;font-weight:600}
.tkpjq{width:100%;height:38px;border:1px solid var(--line);border-radius:10px;padding:0 12px;font:inherit;margin-bottom:8px}
.tkpjl{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:#fff}
.tkpjr-all{border:0;border-bottom:1px solid var(--line);background:#F8FAFC;text-align:left;padding:10px 12px;font:inherit;font-size:13px;font-weight:700;color:#24408E;cursor:pointer}.tkpjr-all.on{background:#EEF3FF}
.tkpjl .tkpjp-s{margin:0;padding:8px 12px 4px;background:#fff}
.tkpjr{display:flex;align-items:center;gap:6px;padding:6px 8px 6px 4px;border-bottom:1px solid #F2F4F7}.tkpjr:last-child{border-bottom:0}.tkpjr.on{background:#F5F8FF}
.tkpjr-m{flex:1;min-width:0;display:flex;align-items:center;gap:9px;border:0;background:none;font:inherit;text-align:left;cursor:pointer;padding:4px 6px}
.tkpjr-m>i{width:9px;height:9px;border-radius:50%;flex:none}
.tkpjr-n{flex:1;min-width:0}.tkpjr-n b{display:block;font-size:14px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tkpjr-n small{display:block;font-size:11.5px;color:#667085;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tkpjr-p{display:flex;flex-direction:column;align-items:flex-end;gap:3px;flex:none;width:52px}.tkpjr-p b{font-size:12px}.tkpjr-p small{font-size:10.5px}
.tkpjr-bar{width:48px;height:4px;border-radius:9px;background:#EAECF0;overflow:hidden}.tkpjr-bar em{display:block;height:100%;background:#1F9D55}
.tkpjr-b{flex:none;border:1px solid #C7D2FE;background:#fff;color:#24408E;border-radius:9px;padding:6px 10px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}.tkpjr-b.on{background:#24408E;color:#fff;border-color:#24408E}
.tkpjr-g{flex:none;width:32px;height:32px;border:1px solid var(--line);background:#fff;border-radius:9px;font-size:15px;cursor:pointer}
.tkpjo .tkpjp-g{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:#fff}
</style>`);

/* phone list: Who / Due are tap-to-change pickers (same saving as the web list) */
document.head.insertAdjacentHTML('beforeend',`<style>
.mlh,.mlr{grid-template-columns:minmax(0,1fr) 70px 78px 66px!important}
div.mlr{cursor:default}.mlr-t{border:0;background:none;font:inherit;text-align:left;padding:0;cursor:pointer;min-width:0;color:inherit}
.mlr-ed{position:relative;display:flex!important;align-items:center;gap:3px;border:1px solid #E4E7EC;border-radius:8px;padding:5px 6px;background:#fff;min-width:0;margin:0}
.mlr-ed span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px;font-weight:600;color:#344054}.mlr-ed em{font-style:normal;font-size:9px;color:#98A2B3;flex:none}
.mlr-ed.bad span{color:#C0392B;font-weight:700}.mlr-ed:active{background:#EEF3FF;border-color:#24408E}
.mlr-ed select,.mlr-ed input{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;border:0;padding:0;font-size:16px;cursor:pointer}
</style>`);
/* phone: the 🎙 speak-task button sits neatly beside "+ Task" (same height, app colours), never on top of the list */
document.head.insertAdjacentHTML('beforeend',`<style>@media (max-width:760px){
.vt-fab{width:50px!important;height:50px!important;right:14px!important;bottom:calc(96px + env(safe-area-inset-bottom))!important;border-radius:16px!important;background:#fff!important;color:#24408E!important;border:1.5px solid #C7D2FE!important;box-shadow:0 8px 20px rgba(36,64,142,.18)!important;font-size:0!important;display:grid!important;place-items:center}
.vt-fab:before{content:'';width:22px;height:22px;background:#24408E;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='9' y='2' width='6' height='12' rx='3'/%3E%3Cpath d='M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='9' y='2' width='6' height='12' rx='3'/%3E%3Cpath d='M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8'/%3E%3C/svg%3E") center/contain no-repeat}
body:has(.mtkfab) .vt-fab{right:calc(14px + 112px)!important}
.mtkfab{height:50px;padding:0 18px!important;border-radius:16px!important}
}</style>`);
/* Home quick actions: "Speak task" as a normal tile (icon + label), like New task / My day / Chat */
{const MIC='<svg class="ico " viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"></rect><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"></path></svg>';
 const fix=()=>{document.querySelectorAll('.vt-btn').forEach(v=>{const p=v.previousElementSibling;if(!p||p.dataset.a!=='tNew'||p.classList.contains('btn'))return;
  v.className='';v.removeAttribute('title');v.setAttribute('aria-label','Speak a task');v.innerHTML=`<i style="background:#6D28D914;color:#6D28D9">${MIC}</i><span>Speak task</span>`})};
 const _r=render;render=function(){const o=_r.apply(this,arguments);try{fix()}catch(x){}return o}}

/* ===================== Task window: Team · Company · Project · Stage (8 Dec) =====================
   • Project dropdown always has "— No project —"; a task with no project shows that (before, the first project in
     the list — Regional Carriers — was shown and could get saved by mistake).
   • Company (JDAC Logistics, GovaaBazaar, Studios…) is its own dropdown, after Team.
   • Phone: compact layout. */
{const _w=tkWin;tkWin=function(t){let o=_w.apply(this,arguments);if(!t)return o;const can=isAdm()||t.o===S.me||t.by===S.me||(t.with||[]).includes(S.me);
 const L=tkFormPjs(t.proj).filter(p=>p.id!==t.pj),cur=tkPj(t.pj),dis=can?'':'disabled';
 o=o.replace(/(<select data-ch="tkwP"[^>]*>)[\s\S]*?(<\/select>)/,(m,a,c)=>a+`<option value="" ${cur?'':'selected'}>— No project —</option>${cur?`<option value="${cur.id}" selected>📁 ${h(cur.n)}</option>`:''}${L.map(p=>`<option value="${p.id}">📁 ${h(p.n)}</option>`).join('')}`+c);
 const co=(typeof COK!=='undefined'?COK:Object.keys(CO||{}));
 if(!/data-ch="tkwCo"/.test(o))o=o.replace(/(<label><span>Project<\/span>)/,`<label><span>Company</span><select data-ch="tkwCo" data-id="${t.id}" ${dis}><option value="gen" ${!t.co||t.co==='gen'?'selected':''}>—</option>${co.map(k=>`<option value="${k}" ${k===t.co?'selected':''}>${h((CO[k]||{}).n||k)}</option>`).join('')}</select></label>$1`);
 return o.replace('class="tkwhere"','class="tkwhere tkw4"')}}
document.addEventListener('change',e=>{const x=e.target;if(!x||!x.dataset||x.dataset.ch!=='tkwCo')return;const t=(D.tasks||[]).find(y=>y.id===x.dataset.id);if(!t)return;const coN=k=>k==='gen'||!k?'none':((CO[k]||{}).n||k),from=coN(t.co);t.co=x.value;
 try{tkLog(t,{k:'ev',e:'own',t:'Company: '+from+' → '+coN(t.co)})}catch(_){}save();toast('Company: '+coN(t.co));try{tkRe(t)}catch(_){render()}});
/* moving a task to another team keeps its project when that team is part of the project */
{let keep=null;document.addEventListener('change',e=>{const x=e.target;if(x&&x.dataset&&x.dataset.ch==='tkwT'){const t=(D.tasks||[]).find(y=>y.id===x.dataset.id);keep=t?{t,pj:t.pj}:null}},true);
 document.addEventListener('change',e=>{const x=e.target;if(!keep||!x||!x.dataset||x.dataset.ch!=='tkwT')return;const {t,pj}=keep;keep=null;const p=tkPj(pj);if(p&&!t.pj&&tkPjIn(p,t.proj)){t.pj=pj;save();try{tkRe(t)}catch(_){}}})}
document.head.insertAdjacentHTML('beforeend',`<style>
.tkwhere.tkw4{display:grid!important;grid-template-columns:1fr 1fr;gap:8px 10px}.tkwhere.tkw4 label{margin:0;min-width:0}.tkwhere.tkw4 select{width:100%;min-width:0}
@media (max-width:760px){
#ov .tkw .tkh h2{font-size:19px;line-height:1.25;margin:6px 0 8px}
#ov .tkw .tkp .pill{font-size:11.5px;padding:3px 9px}
#ov .tkw .tkwho{padding:8px 10px;gap:8px;border-radius:12px}#ov .tkw .tkwho .av{width:30px;height:30px;font-size:11px}#ov .tkw .tkwho small{font-size:11px}#ov .tkw .tkwho b{font-size:13.5px}
#ov .tkw .tkwhere label>span{font-size:10.5px;margin-bottom:3px}#ov .tkw .tkwhere select{height:38px;font-size:14px;padding:0 10px;border-radius:10px}
#ov .tkw .tkst{margin:8px 0 6px}#ov .tkw .tkst span{font-size:12px}
#ov .tkw .tkact{gap:6px}#ov .tkw .tkact button{height:40px;font-size:14px;padding:0 12px;border-radius:11px}
#ov .tkreas{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:4px 10px;padding:8px 10px;margin:10px 0;border-radius:12px}
#ov .tkreas label{font-size:11px;margin:0}#ov .tkreas select{height:38px;font-size:14px;border-radius:10px}#ov .tkreas small{display:none}
#ov .tksec,#ov .tdep{padding:10px 12px;margin:8px 0;border-radius:12px}#ov .tksh b,#ov .tdep-h b{font-size:14px}#ov .tkdesc{font-size:13.5px;line-height:1.45;margin:6px 0 0}
#ov .tdep-e{font-size:12.5px;margin:4px 0}#ov .tdep-add select{height:36px;font-size:13px}
#ov .sbr{display:grid!important;grid-template-columns:22px minmax(0,1fr) auto auto auto;align-items:center;gap:6px;padding:6px 2px}
#ov .sbr .sbgrip{display:none}#ov .sbr .sbcb{margin:0;width:20px;height:20px}#ov .sbr .sbt{font-size:13.5px;line-height:1.3;min-width:0;word-break:break-word}
#ov .sbr .sbx{order:9}#ov .sbic b{font-size:12px}#ov .sbnew{padding:6px 2px}#ov .sbnew input{font-size:14px}
#ov .tkthr .tkempty{padding:8px;font-size:12.5px}
#ov .tkc{padding:8px 0}#ov .tkto button{padding:4px 10px;font-size:12.5px}#ov .tkin textarea{min-height:40px;font-size:14px}
}</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>
.tkwhere.tkw4 label{grid-column:auto!important}
@media (max-width:760px){#ov .tkdesc.tkdc{display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}#ov .tkdmore{border:0;background:none;color:#24408E;font:inherit;font-size:13px;font-weight:700;padding:4px 0 0;cursor:pointer}}
</style>`);
/* phone: long description shows 5 lines + "Show more" */
{const fixD=()=>{if(!(typeof isMob==='function'&&isMob()))return;document.querySelectorAll('#ov .tksec .tkdesc:not(.mut)').forEach(p=>{if(p.dataset.dc)return;p.dataset.dc=1;if(p.textContent.length<260)return;p.classList.add('tkdc');
 p.insertAdjacentHTML('afterend','<button class="tkdmore" type="button">Show more ▾</button>');p.nextElementSibling.onclick=e=>{const on=p.classList.toggle('tkdc');e.target.textContent=on?'Show more ▾':'Show less ▴'}})};
 new MutationObserver(()=>{try{fixD()}catch(x){}}).observe(document.body,{childList:true,subtree:true})}

/* Task window: tap "Due" to change the date (same saving as the list: logged, phone alert, synced) */
{const _w=tkWin;tkWin=function(t){let o=_w.apply(this,arguments);if(!t)return o;const can=isAdm()||t.o===S.me||t.by===S.me||(t.with||[]).includes(S.me);if(!can)return o;
 return o.replace(/<span class="tkdue([^"]*)"><small>Due<b>([^<]*)<\/b><\/small><\/span>/,(m,c,d)=>`<label class="tkdue tkdue-ed${c}" title="Change due date"><small>Due ✎<b>${d}</b></small><input type="date" class="tkg-ed" data-tkge="due" data-id="${t.id}" value="${t.due||''}" aria-label="Change due date"></label>`)}}
document.addEventListener('change',e=>{const x=e.target;if(x&&x.dataset&&x.dataset.tkge==='due'&&x.closest&&x.closest('.tkdue-ed')){const t=(D.tasks||[]).find(y=>y.id===x.dataset.id);setTimeout(()=>{try{tkRe(t)}catch(_){}},50)}});
document.head.insertAdjacentHTML('beforeend',`<style>
.tkdue-ed{position:relative;cursor:pointer;margin:0;border-radius:10px;padding:2px 6px}.tkdue-ed:hover,.tkdue-ed:active{background:#EEF3FF}
.tkdue-ed input{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;border:0;padding:0;font-size:16px;cursor:pointer}
.tkdue-ed small{white-space:nowrap}
</style>`);

/* ===================== Person dropdowns: active staff only, and only the task's team (8 Dec) =====================
   • Everyone list = active employees from HR (no Krishna / Cathrine / Jayashri or anyone who left).
   • On a task (list rows, task window "Assigned to"): only people of that task's team — plus the project's teams
     when the task is in a project — plus Darshan sir / Nameera ma'am. The current person always stays. */
{const _ap=tkAllPeople;tkAllPeople=function(){const L=_ap.apply(this,arguments);const act=typeof tkStaffKeys==='function'?tkStaffKeys():null;return act&&act.length?L.filter(k=>act.includes(k)):L}}
function tkTeamPPL(t){const act=typeof tkStaffKeys==='function'?tkStaffKeys():[];const teams=new Set([t.proj]);const p=t.pj&&tkPj(t.pj);if(p)tkPjTeams(p).forEach(x=>teams.add(x));
 const L=new Set(['darshan','nameera']);(D.projects||[]).forEach(pr=>{if(teams.has(pr.id))(pr.m||[]).forEach(k=>L.add(k))});
 return [...L].filter(k=>P[k]&&(!act.length||act.includes(k)))}
function tkTrimWho(root){(root||document).querySelectorAll('select[data-tkge="o"],#tkreasS').forEach(s=>{const t=(D.tasks||[]).find(x=>x.id===s.dataset.id);if(!t||s.dataset.trim===String(t.proj)+(t.pj||''))return;s.dataset.trim=String(t.proj)+(t.pj||'');
 const ok=new Set(tkTeamPPL(t));if(ok.size<=2)return;[...s.options].forEach(o=>{if(o.value&&!ok.has(o.value)&&o.value!==t.o&&!o.selected)o.remove()})})}
new MutationObserver(()=>{try{tkTrimWho()}catch(x){}}).observe(document.body,{childList:true,subtree:true});

/* ===================== Chat (8 Dec) =====================
   • Task updates are NOT chats: they leave the chat list and live in 🔔 notifications (bell count includes them).
   • Team chats = exactly the current Tasks teams: same names, same members (team members + Darshan sir + Nameera
     ma'am). A team that is removed (Bahiram, GovaaBazaar) disappears from chat too. Messages are kept. */
wclTaskRows=function(){return []};
{const _c=wclChips;wclChips=function(){return _c.apply(this,arguments).replace(/<button class="[^"]*" data-a="wcF" data-t="task">[\s\S]*?<\/button>/,'')}}
if(S.wcf==='task')S.wcf='all';
{const _l=wclList;wclList=function(){return _l.apply(this,arguments).replace(/<span><b>\d+<\/b> task updates<\/span>/,'')}}
const TEAM_GIDS=()=>new Set([...Object.values(PJ2G),...(D.groups||[]).filter(g=>/^pj_/.test(g.id)).map(g=>g.id)]);
syncTeamGroups=function(){let ch=false;const live=new Set();(D.projects||[]).forEach(p=>{const gid=PJ2G[p.id]||'pj_'+p.id;live.add(gid);let g=D.groups.find(x=>x.id===gid);
 const m=[...new Set(['darshan','nameera',...(p.m||[])])];
 if(!g){g={id:gid,n:p.n,m};D.groups.push(g);ch=true}else{if(g.n!==p.n){g.n=p.n;ch=true}if(g.off){delete g.off;ch=true}if(JSON.stringify([...g.m].sort())!==JSON.stringify([...m].sort())){g.m=m;ch=true}}});
 if((D.projects||[]).length)(D.groups||[]).forEach(g=>{if(TEAM_GIDS().has(g.id)&&!live.has(g.id)&&!g.off){g.off=1;ch=true}});if(ch)save()};
{const _wr=wclRows;wclRows=function(){return _wr.apply(this,arguments).filter(r=>!(r.g&&r.g.off))}}
