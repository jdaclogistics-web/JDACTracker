/* ===================== Tasks · projects inside teams, no-approval mode, reminders =====================
   Darshan's answers (29 Nov): teams can add extra stages · no approval needed · reminders to staff · projects inside teams.
   1. No approval: "Mark done" finishes a task straight away (Settings switch can bring approval back).
   2. Reminders: every person sees their own late / due today / due tomorrow tasks at the top of Tasks and Home,
      plus one phone/browser alert a day when alerts are allowed.
   3. Projects: Team → Projects → Tasks. D.tkProj=[{id,team,n,due,by,at}], task.pj. Project filter beside the date,
      project on cards and in the new-task form, Projects card with progress on the dashboard. */
D.tkProj=D.tkProj||[];
if(!D.tkProjV1){D.tkProjV1=1;const add=(team,n,due,re)=>{const id=nid('pj');D.tkProj.push({id,team,n,due,by:'darshan',at:TODAY});(D.tasks||[]).forEach(t=>{if(!t.pj&&t.proj===team&&re.test(t.t))t.pj=id})};
 add('smm','Christmas campaign',addD(TODAY,20),/christmas|meta campaign|reels|parivaar/i);add('acc','Goa reconciliation',addD(TODAY,10),/goa|grn|reconcil/i);try{save()}catch(x){}}
const tkPj=id=>(D.tkProj||[]).find(p=>p.id===id);
const tkPjIn=(p,team)=>!!p&&(p.team===team||(p.teams||[]).includes(team));
const tkPjTeams=p=>p?(p.teams&&p.teams.length?p.teams:[p.team]):[];
const tkPjTeamsN=p=>tkPjTeams(p).map(projN).join(' + ');
const tkPjOf=team=>(D.tkProj||[]).filter(p=>!team||team==='all'||tkPjIn(p,team));

/* ---- 1 · no approval ---- */
{const _ca=canApprove;canApprove=function(t){return D.tkAppr?_ca.apply(this,arguments):true}}
{const _ns=nextStep;nextStep=function(t){const r=_ns.apply(this,arguments);if(D.tkAppr)return r;if(r[0]==='Review')return ['Done','Mark done ✓'];if(t&&t.st==='Review'&&r[0]==='Done')return ['Done','Mark done ✓'];return r}}
A.tkApprT=()=>{D.tkAppr=!D.tkAppr;save();toast(D.tkAppr?'Completed tasks now need approval by whoever gave them':'Tasks finish without approval');const b=document.getElementById('tkapprb');if(b)b.classList.toggle('on',!!D.tkAppr)};
{const _d=tkSetDraw;tkSetDraw=function(){_d.apply(this,arguments);const tb=document.querySelector('.tkse-tb');if(tb&&TKSE&&TKSE.tab==='st'&&!document.getElementById('tkapprb')){const s=document.querySelector('#tkseL');s&&s.parentNode.querySelector('p.xs')&&s.parentNode.querySelector('p.xs').insertAdjacentHTML('afterend',`<button id="tkapprb" class="tkappr ${D.tkAppr?'on':''}" data-a="tkApprT"><i></i><span><b>Approval before Completed</b><small>Off: a task is done as soon as the person marks it done (applies to all teams)</small></span></button>`)}}}

/* ---- 2 · reminders ---- */
const tkMineRem=()=>{const L=(D.tasks||[]).filter(t=>(t.o===S.me||(t.with||[]).includes(S.me))&&t.st!=='Done'&&t.due),tm=addD(TODAY,1);return {late:L.filter(t=>t.due<TODAY),today:L.filter(t=>t.due===TODAY),tom:L.filter(t=>t.due===tm)}};
function tkRemBand(){const r=tkMineRem(),n=r.late.length+r.today.length+r.tom.length;if(!n)return '';const bits=[r.late.length?`<em class="l">${r.late.length} late</em>`:'',r.today.length?`<em class="d">${r.today.length} due today</em>`:'',r.tom.length?`<em>${r.tom.length} due tomorrow</em>`:''].join('');
 return `<button class="tkrem" data-a="tkRem"><span>⏰</span><b>Your tasks</b>${bits}<i>See ›</i></button>`}
A.tkRem=()=>{const r=tkMineRem(),row=t=>`<button class="tkdl" data-a="tOpen" data-id="${t.id}"><span class="tkdd ${t.due<TODAY?'late':''}">${fmt(t.due)}</span><span class="tkdt"><b>${h(t.t)}</b><small>${h(projN(t.proj))}${t.pj&&tkPj(t.pj)?' · '+h(tkPj(t.pj).n):''} · given by ${h(nmF(t.by||'darshan'))}</small></span></button>`,sec=(n,L)=>L.length?`<div class="tkrs">${n} · ${L.length}</div>${L.map(row).join('')}`:'';
 const can=typeof Notification!=='undefined'&&Notification.permission==='default';
 sheet(`<h2>Your task reminders</h2>${sec('Late',r.late)}${sec('Due today',r.today)}${sec('Due tomorrow',r.tom)}${can?`<button class="btn sec w" style="margin-top:12px" data-a="tkRemOn">🔔 Turn on alerts on this phone / computer</button>`:''}`)};
A.tkRemOn=()=>{try{Notification.requestPermission().then(p=>{toast(p==='granted'?'Alerts on · one reminder a day':'Alerts not allowed');closeM()})}catch(x){toast('This browser cannot show alerts')}};
function tkRemAlert(){try{if(!S.me||typeof Notification==='undefined'||Notification.permission!=='granted')return;const k='tkrem_'+S.me,last=localStorage.getItem(k);if(last===TODAY)return;const r=tkMineRem(),n=r.late.length+r.today.length+r.tom.length;if(!n)return;localStorage.setItem(k,TODAY);
 new Notification('JDAC · your tasks',{body:[r.late.length?r.late.length+' late':'',r.today.length?r.today.length+' due today':'',r.tom.length?r.tom.length+' due tomorrow':''].filter(Boolean).join(' · ')})}catch(x){}}
{const _v=V.tasks;V.tasks=function(){const o=_v.apply(this,arguments);setTimeout(tkRemAlert,500);return tkRemBand()+o}}
if(typeof staffHome==='function'){const _sh=staffHome;staffHome=function(){setTimeout(tkRemAlert,500);return tkRemBand()+_sh.apply(this,arguments)}}

/* ---- 3 · projects inside teams ---- */
{const _m=myTasks;myTasks=function(){const L=_m.apply(this,arguments);if(S.v!=='tasks'||isMob()||!S.tkpj)return L;return L.filter(t=>t.pj===S.tkpj)}}
{const _kp=A.kp;A.kp=function(e){S.tkpj=null;return _kp.apply(this,arguments)}}
const tkPjStat=p=>{const T=(D.tasks||[]).filter(t=>t.pj===p.id),dn=T.filter(t=>t.st==='Done').length,late=T.filter(t=>t.st!=='Done'&&t.due&&t.due<TODAY).length;return {n:T.length,dn,late,open:T.length-dn,pc:T.length?Math.round(dn/T.length*100):0}};
A.tkPj=()=>{const team=S.kp&&S.kp!=='all'?S.kp:'all',L=tkPjOf(team);
 sheet(`<h2>Projects${team!=='all'?' · '+h(projN(team)):''}</h2><div class="tkpl"><button class="${!S.tkpj?'on':''}" data-a="tkPjGo" data-t=""><i style="background:#98A2B3"></i><b>All projects</b></button>${L.map(p=>{const s=tkPjStat(p);return `<button class="${S.tkpj===p.id?'on':''}" data-a="tkPjGo" data-t="${p.id}" style="--pc:${projCol(p.team)}"><i></i><b>${h(p.n)}${team==='all'?`<small> · ${h(tkPjTeamsN(p))}</small>`:''}</b><small>${s.dn}/${s.n} done${s.late?` · <span style="color:#C0392B">${s.late} late</span>`:''}</small><em>${s.pc}%</em></button>`}).join('')||'<div class="xs mut" style="padding:10px">No projects yet</div>'}</div>
 <div class="tkpnew"><button class="btn sec" data-a="tkPjNew">${ic('plus')}New project</button>${S.tkpj&&isAdm()?`<button class="btn sec" data-a="tkPjEdit" data-id="${S.tkpj}">✎ Edit project</button>`:''}</div>`)};
A.tkPjGo=e=>{S.tkpj=e.dataset.t||null;const p=tkPj(S.tkpj);if(p&&(!S.kp||S.kp==='all'))S.kp=p.team;closeM();render()};
A.tkPjNew=()=>{const team=S.kp&&S.kp!=='all'?S.kp:'',PR=myProjects();
 sheet(`<h2>New project</h2><label for="tpj-n">Project name</label><input id="tpj-n" placeholder="e.g. Christmas campaign"><label for="tpj-t">Team</label><select id="tpj-t">${PR.map(p=>`<option value="${p.id}" ${p.id===team?'selected':''}>${h(p.n)}</option>`).join('')}</select><label for="tpj-d">Target date (optional)</label><input id="tpj-d" type="date"><button class="btn w" style="margin-top:12px" data-a="tkPjSave">Create project</button>`)};
A.tkPjEdit=e=>{const p=tkPj(e.dataset.id);if(!p)return;sheet(`<h2>Edit project</h2><label for="tpj-n">Project name</label><input id="tpj-n" value="${h(p.n)}"><label for="tpj-d">Target date</label><input id="tpj-d" type="date" value="${p.due||''}"><div class="row" style="gap:8px;margin-top:12px"><button class="btn sec" data-a="tkPjDel" data-id="${p.id}">Remove project</button><button class="btn" style="flex:1" data-a="tkPjSave" data-id="${p.id}">Save</button></div>`)};
A.tkPjSave=e=>{const n=val('tpj-n').trim();if(!n)return toast('Name the project');const id=e.dataset.id;if(id){const p=tkPj(id);p.n=n;p.due=val('tpj-d')||'';toast('Project saved')}else{const p={id:nid('pj'),team:val('tpj-t'),n,due:val('tpj-d')||'',by:S.me,at:TODAY};D.tkProj.push(p);S.kp=p.team;S.tkpj=p.id;toast('Project created · add tasks to it')}save();closeM();render()};
A.tkPjDel=e=>{const id=e.dataset.id;D.tkProj=D.tkProj.filter(p=>p.id!==id);(D.tasks||[]).forEach(t=>{if(t.pj===id)delete t.pj});if(S.tkpj===id)S.tkpj=null;save();closeM();render();toast('Project removed · its tasks stay in the team')};
/* toolbar button */
{const _h=tkHeadHTML;tkHeadHTML=function(){let o=_h.apply(this,arguments);const p=tkPj(S.tkpj),n=tkPjOf(S.kp&&S.kp!=='all'?S.kp:'all').filter(p=>!p.gen).length;
 const b=`<button class="btn sm sec cmdb ${p?'on':''}" data-a="tkPj">📁 ${p?h(p.n):'All projects'}${!p&&n?` <span class="mut">${n}</span>`:''} ▾</button>${p?'<button class="cmdx" data-a="tkPjGo" data-t="" aria-label="All projects">✕</button>':''}`;
 return o.replace('<span class="sp"></span>','<span class="sp"></span>'+b)}}
/* project on cards */
{const _kc=kCard;kCard=function(t,c){let o=_kc.apply(this,arguments);if(!D.tkAppr)o=o.replace('<span class="kr">Awaiting approval</span>','');const p=t.pj&&tkPj(t.pj);if(!p)return o;return o.replace('<div class="km">',`<div class="kpj">📁 ${h(p.n)}</div><div class="km">`)}}
/* project in the new-task form + right-click editor */
{const _tf=taskForm;taskForm=function(d){d=d||{};const o=_tf.apply(this,arguments),L=tkPjOf('all');if(!L.length)return o;const cur=d.pj||S.tkpj||'';
 return o.replace('<label for="npj">Project</label>','<label for="npj">Team</label>').replace('<label for="nck">',`<label for="npp">Project (optional)</label><select id="npp"><option value="">— No project —</option>${L.map(p=>`<option value="${p.id}" ${cur===p.id?'selected':''}>${h(projN(p.team))} · ${h(p.n)}</option>`).join('')}</select><label for="nck">`)}}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='npp'){const p=tkPj(e.target.value),s=document.getElementById('npj');if(p&&s)s.value=p.team}});
{const _tc=A.tCreate;A.tCreate=function(e){const pp=val('npp'),n=D.tasks.length;_tc.apply(this,arguments);if(D.tasks.length>n&&pp){const t=D.tasks[D.tasks.length-1],p=tkPj(pp);if(p){t.pj=p.id;t.proj=p.team}save();render()}}}
document.addEventListener('contextmenu',e=>{const c=e.target.closest&&e.target.closest('[data-kid]');if(!c)return;setTimeout(()=>{const j=document.getElementById('kq-j');if(!j||document.getElementById('kq-pp'))return;const t=D.tasks.find(x=>x.id===c.dataset.kid);const L=tkPjOf('all');
 j.previousElementSibling&&(j.previousElementSibling.textContent='Team');j.insertAdjacentHTML('afterend',`<label for="kq-pp">Project</label><select id="kq-pp"><option value="">— No project —</option>${L.map(p=>`<option value="${p.id}" ${t&&t.pj===p.id?'selected':''}>${h(projN(p.team))} · ${h(p.n)}</option>`).join('')}</select>`)},30)});
{const _kq=A.kqSave;A.kqSave=function(e){const pp=document.getElementById('kq-pp'),v=pp?pp.value:null,t=D.tasks.find(x=>x.id===e.dataset.id);_kq.apply(this,arguments);if(t&&v!==null){if(v){const p=tkPj(v);t.pj=v;if(p)t.proj=p.team}else delete t.pj;save();render()}}}
/* dashboard: projects card */
{const _d=tkDash;tkDash=function(){const o=_d.apply(this,arguments),team=S.kp&&S.kp!=='all'?S.kp:'all',L=tkPjOf(team).filter(p=>!S.tkpj||p.id===S.tkpj);if(!L.length)return o;
 const rows=L.map(p=>{const s=tkPjStat(p),lateP=p.due&&p.due<TODAY&&s.open;return `<tr><td><button class="lnk" data-a="tkPjGo" data-t="${p.id}"><i class="tkdot" style="background:${projCol(p.team)}"></i>${h(p.n)}</button></td>${team==='all'?`<td>${h(tkPjTeamsN(p))}</td>`:''}<td>${s.open}</td><td class="${s.late?'bad':''}">${s.late}</td><td>${s.dn}/${s.n}</td><td class="${lateP?'bad':''}">${p.due?fmt(p.due):'—'}</td><td><div class="tkpg"><i style="width:${s.pc}%"></i></div></td><td><b>${s.pc}%</b></td></tr>`}).join('');
 const card=`<div class="cdc team"><div class="cdh"><b>Projects</b><button class="lnk" data-a="tkPjNew" style="margin-left:auto">+ New project</button></div><div class="cdtw"><table class="cdtt"><thead><tr><th>Project</th>${team==='all'?'<th>Team</th>':''}<th>Open</th><th>Late</th><th>Done</th><th>Target</th><th>Progress</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
 const i=o.indexOf('<div class="cdc attn">');return i<0?o:o.slice(0,i)+card+o.slice(i)}}

document.head.insertAdjacentHTML('beforeend',`<style>
.tkrem{width:100%;display:flex;align-items:center;gap:8px;border:0;background:#FEF3F2;border-radius:14px;padding:10px 12px;margin-bottom:10px;cursor:pointer;text-align:left;font:inherit;flex-wrap:wrap}.tkrem b{font-size:13.5px;color:#7A271A}.tkrem em{font-style:normal;font-size:12px;font-weight:800;border-radius:999px;padding:2px 9px;background:#fff;color:#475467}.tkrem em.l{background:#D92D20;color:#fff}.tkrem em.d{background:#F79009;color:#fff}.tkrem i{margin-left:auto;font-style:normal;font-weight:700;color:#B42318;font-size:12.5px}
.tkrs{font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:#667085;margin:12px 0 2px}
.kpj{font-size:11.5px;font-weight:700;color:#24408E;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tkappr{display:flex;align-items:center;gap:12px;width:100%;border:1px solid var(--line);background:#fff;border-radius:14px;padding:10px 12px;margin-top:10px;font:inherit;text-align:left;cursor:pointer}.tkappr i{width:38px;height:22px;border-radius:999px;background:#D0D5DD;position:relative;flex:none}.tkappr i:after{content:'';position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:.15s}.tkappr.on i{background:#1F9D55}.tkappr.on i:after{left:19px}.tkappr span{display:flex;flex-direction:column}.tkappr small{color:var(--mut);font-size:12px}
.tkpl b small{font-weight:500;color:var(--mut)}
</style>`);
