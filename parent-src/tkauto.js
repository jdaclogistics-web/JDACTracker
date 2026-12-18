/* ===================== Automations (18 Dec 2026, Darshan) — WHEN → THEN, per team =====================
   Menu → ⚡ Automations. Each automation: WHEN (a trigger) + optional ONLY IF (team / priority / company) + THEN (one or more actions).
   Saved with the team settings on the server, so every phone and PC runs the same rules.
   A rule runs on the screen where the change is made (once — never on every screen that later syncs it). */
const AU_WHEN=[
 ['created','Task created','＋'],['stage','Task moved to a stage','⇄'],['done','Task marked complete','✓'],
 ['reopen','Task reopened (moved back from Done)','↺'],['msg','New message in task chat','💬']];
const AU_THEN=[
 ['review','Ask who reviews it (pick a person)','🔎'],['assign','Hand over to a person','➜'],['add','Add a person (working with)','👥'],
 ['notify','Send an alert to…','🔔'],['due','Set the due date','📅'],['pri','Set the priority','⚑'],['stage','Move to stage','⇄'],
 ['note','Post a note in the task chat','📝'],['tag','Add a tag','🏷']];
const AU_STAGES=['To do','Working','Review','Done'], AU_PRI=['High','Medium','Low'];
const auAll=()=>{D.tkCfg=D.tkCfg||{};if(!Array.isArray(D.tkCfg._autos))D.tkCfg._autos=[];return D.tkCfg._autos};
/* the review picker is the first automation (on by default) */
if(!(D.tkCfg&&D.tkCfg._autoSeed1)){auAll();if(!D.tkCfg._autos.some(a=>a.id==='au-review'))D.tkCfg._autos.unshift({id:'au-review',name:'Ask who reviews a task',group:'Review',on:true,team:'',when:{ev:'stage',stage:'Review'},if:{},then:[{a:'review'}],by:'darshan',at:TODAY});D.tkCfg._autoSeed1=1;try{save()}catch(x){}}
const auTeamName=id=>{if(!id)return 'All teams';const p=(D.projects||[]).find(x=>x.id===id);return p?p.n:'A team'};
const auWhy=a=>{const w=AU_WHEN.find(x=>x[0]===a.when.ev);let s=(w?w[1]:'?');if(a.when.ev==='stage')s='Task moved to '+(a.when.stage||'any stage');
 const c=[];if(a.team)c.push('in '+auTeamName(a.team));if(a.if&&a.if.pri)c.push('priority '+a.if.pri);if(a.if&&a.if.co)c.push((CO[a.if.co]||{n:a.if.co}).n);
 return s+(c.length?' ('+c.join(', ')+')':'')};
const auWho=k=>k==='_owner'?'the task owner':k==='_giver'?'whoever gave the task':k==='_lead'?'the team owner':nmF(k);
const auWhat=x=>({review:'ask who reviews it',assign:'hand over to '+auWho(x.k),add:'add '+auWho(x.k),notify:'alert '+auWho(x.k),due:'due date +'+(x.days||0)+' days',pri:'priority '+x.v,stage:'move to '+x.st,note:'post note',tag:'tag "'+(x.t||'')+'"'})[x.a]||x.a;
const auSummary=a=>'When '+auWhy(a).replace(/^Task/,'a task').replace(/^New/,'a new')+' → '+(a.then||[]).map(auWhat).join(', ');
/* ---------- engine ---------- */
let AU_BUSY=0;
function auResolve(t,k){if(k==='_owner')return t.o;if(k==='_giver')return t.by;if(k==='_lead'){const p=(D.projects||[]).find(x=>x.id===t.proj);return p&&p.lead}return k}
function auNotify(t,keys,text){keys=[...new Set(keys.filter(k=>k&&P[k]&&k!==S.me))];if(!keys.length)return;try{if(typeof LIVE!=='undefined'&&LIVE&&typeof lapi==='function')lapi('POST','/api/tasks/mention',{kind:'auto',taskId:t.id,title:t.t,text,keys,names:keys.map(nmF),ids:keys.map(k=>typeof TS!=='undefined'&&TS.emp&&TS.emp[k]?TS.emp[k].id:null).filter(Boolean)}).catch(()=>{})}catch(x){}}
function auFire(ev,t,info){if(AU_BUSY||!t||!S.me)return;const L=auAll().filter(a=>a&&a.on!==false&&a.when&&a.when.ev===ev);if(!L.length)return;AU_BUSY++;let changed=false,openReview=false;
 try{L.forEach(a=>{if(ev==='stage'&&a.when.stage&&a.when.stage!==(info&&info.st))return;if(a.team&&a.team!==t.proj)return;const c=a.if||{};if(c.pri&&c.pri!==t.pri)return;if(c.co&&c.co!==t.co)return;
  const lg=o=>{try{tkLog(t,{...o,auto:a.id})}catch(x){}},done=[];
  (a.then||[]).forEach(x=>{const k=auResolve(t,x.k);
   if(x.a==='review'){openReview=true}
   else if(x.a==='assign'&&k&&P[k]&&k!==t.o){const old=t.o;t.o=k;if(old)t.cc=[...new Set([...(t.cc||[]),old])];done.push('handed over to '+nmF(k));auNotify(t,[k],'Task handed over to you (automation)')}
   else if(x.a==='add'&&k&&P[k]&&k!==t.o&&!(t.with||[]).includes(k)){t.with=[...(t.with||[]),k];done.push('added '+nmF(k))}
   else if(x.a==='notify'&&k){auNotify(t,[k],x.t||auWhy(a));done.push('alerted '+nmF(k))}
   else if(x.a==='due'&&+x.days>=0){t.due=addD(TODAY,+x.days);done.push('due '+fmt(t.due))}
   else if(x.a==='pri'&&x.v){t.pri=x.v;done.push('priority '+x.v)}
   else if(x.a==='stage'&&x.st&&x.st!==t.st){t.st=x.st;if(x.st==='Done')t.doneAt=t.doneAt||TODAY;done.push('moved to '+x.st)}
   else if(x.a==='note'&&x.t){lg({k:'msg',t:x.t,to:[]});done.push('note posted')}
   else if(x.a==='tag'&&x.t&&!(t.tags||[]).includes(x.t)){t.tags=[...(t.tags||[]),x.t];done.push('tag '+x.t)}});
  if(done.length){changed=true;lg({k:'ev',e:'ev',t:'⚡ '+(a.name||'Automation')+': '+done.join(' · ')})}})}catch(x){console.warn('automation',x)}
 AU_BUSY--;if(changed){try{save()}catch(x){}}if(openReview&&typeof tkrOpen==='function')tkrOpen(t)}
/* stage changes — from the task window (setSt) and from board / list (tkMoveTo) */
{const _ss=setSt;setSt=function(t,n){const was=t&&t.st,o=_ss.apply(this,arguments);try{if(t&&was!==t.st)auStageEv(t,was)}catch(x){}return o}}
if(typeof tkMoveTo==='function'){const _mt=tkMoveTo;tkMoveTo=function(id){const t=(D.tasks||[]).find(x=>x.id===id),was=t&&t.st,o=_mt.apply(this,arguments);try{if(t&&was!==t.st)auStageEv(t,was)}catch(x){}return o}}
function auStageEv(t,was){auFire('stage',t,{st:t.st,was});if(t.st==='Done')auFire('done',t,{});if(was==='Done'&&t.st!=='Done')auFire('reopen',t,{})}
/* chat messages */
{const wrapSend=n=>{const f=A[n];if(typeof f!=='function')return;A[n]=function(e){const t=typeof tkT==='function'?tkT(e):null,n0=t?(t.log||[]).length:0,r=f.apply(this,arguments);try{if(t&&(t.log||[]).length>n0&&!AU_BUSY)auFire('msg',t,{})}catch(x){}return r}};setTimeout(()=>['tkSend'].forEach(wrapSend),0)} /* task chat Send */
/* new tasks made on this screen */
{const AU_SEEN=new Set();let primed=false;const scan=()=>{const L=D.tasks||[];if(!primed){L.forEach(t=>AU_SEEN.add(t.id));primed=!!(typeof TS==='undefined'||TS.ready);return}L.forEach(t=>{if(AU_SEEN.has(t.id))return;AU_SEEN.add(t.id);if(!t.rid&&(t.by===S.me||!t.by))auFire('created',t,{})})};
 const _r=render;render=function(){try{scan()}catch(x){}return _r.apply(this,arguments)}}
/* ---------- screens ---------- */
const AUE={a:null};
A.auList=()=>{if(!isAdm())return toast('Only admins can change automations');const L=auAll(),G={};L.forEach(a=>{(G[a.group||'Other']=G[a.group||'Other']||[]).push(a)});
 sheet(`<div class="au"><div class="au-h"><h2>⚡ Automations</h2><button class="btn" data-a="auNew">＋ Create automation</button></div>
 <p class="mut sm">Rules that run by themselves when something happens to a task. They work for every person, on web and phone.</p>
 ${L.length?Object.entries(G).map(([g,X])=>`<div class="au-g">${h(g)}</div>${X.map(a=>`<div class="au-r ${a.on===false?'off':''}"><button class="au-sw ${a.on===false?'':'on'}" data-a="auToggle" data-id="${a.id}" aria-label="On or off"><i></i></button><button class="au-t" data-a="auEdit" data-id="${a.id}"><b>${h(a.name||auSummary(a))}</b><small>${h(auSummary(a))}${a.team?' · '+h(auTeamName(a.team)):''}</small></button><button class="au-x" data-a="auDel" data-id="${a.id}" aria-label="Delete">✕</button></div>`).join('')}`).join(''):'<div class="au-empty">No automations yet.</div>'}</div>`)};
A.auToggle=e=>{const a=auAll().find(x=>x.id===e.dataset.id);if(!a)return;a.on=a.on===false;save();A.auList()};
A.auDel=e=>{const L=auAll(),i=L.findIndex(x=>x.id===e.dataset.id);if(i<0)return;if(!confirmDel(L[i]))return;L.splice(i,1);save();A.auList();toast('Automation deleted')};
function confirmDel(a){return window.confirm('Delete the automation "'+(a.name||auSummary(a))+'"?')}
A.auNew=()=>{sheet(`<div class="au"><h2>Create automation</h2><div class="au-types">
 <button class="au-ty" data-a="auNewEv"><span>⚡</span><div><b>Event automation</b><small>Runs when something happens</small></div></button>
 <button class="au-ty dis" disabled><span>🕒</span><div><b>Scheduled automation <em>Soon</em></b><small>Runs on a schedule</small></div></button>
 <button class="au-ty dis" disabled><span>⏳</span><div><b>Conditional automation <em>Soon</em></b><small>Runs when conditions are met</small></div></button></div>
 <button class="lnk" data-a="auList">← Back</button></div>`)};
A.auNewEv=()=>{AUE.a={id:nid('au'),name:'',group:'',on:true,team:'',when:{ev:''},if:{},then:[],by:S.me,at:TODAY,isNew:1};auDraw()};
A.auEdit=e=>{const a=auAll().find(x=>x.id===e.dataset.id);if(!a)return;AUE.a=JSON.parse(JSON.stringify(a));auDraw()};
const auPeopleOpts=(v,special)=>{const L=(typeof tkAllPeople==='function'?tkAllPeople():STAFF).filter(k=>P[k]);return (special?[['_owner','The task owner'],['_giver','Whoever gave the task'],['_lead','The team owner']].map(([k,l])=>`<option value="${k}" ${v===k?'selected':''}>${l}</option>`).join(''):'')+L.map(k=>`<option value="${k}" ${v===k?'selected':''}>${h(nmF(k))}</option>`).join('')};
function auDraw(){const a=AUE.a,teams=(D.projects||[]).filter(p=>!p.gen);
 const act=(x,i)=>{const T=AU_THEN.find(y=>y[0]===x.a)||['','?','•'];let f='';
  if(['assign','add','notify'].includes(x.a))f=`<select data-auf="k" data-i="${i}" aria-label="Person"><option value="">Pick a person…</option>${auPeopleOpts(x.k,true)}</select>${x.a==='notify'?`<input data-auf="t" data-i="${i}" placeholder="Alert text (optional)" value="${h(x.t||'')}">`:''}`;
  else if(x.a==='due')f=`<select data-auf="days" data-i="${i}" aria-label="Days">${[0,1,2,3,5,7,14,30].map(d=>`<option value="${d}" ${+x.days===d?'selected':''}>${d?'+'+d+' day'+(d>1?'s':''):'Today'}</option>`).join('')}</select>`;
  else if(x.a==='pri')f=`<select data-auf="v" data-i="${i}" aria-label="Priority">${AU_PRI.map(p=>`<option ${x.v===p?'selected':''}>${p}</option>`).join('')}</select>`;
  else if(x.a==='stage')f=`<select data-auf="st" data-i="${i}" aria-label="Stage">${AU_STAGES.map(p=>`<option ${x.st===p?'selected':''}>${p}</option>`).join('')}</select>`;
  else if(x.a==='note'||x.a==='tag')f=`<input data-auf="t" data-i="${i}" placeholder="${x.a==='note'?'Note text':'Tag name'}" value="${h(x.t||'')}">`;
  else if(x.a==='review')f=`<small class="mut">A list of employees opens — pick who checks the work. They are added and alerted.</small>`;
  return `<div class="au-act"><div class="au-ah"><span>${T[2]}</span><b>${T[1]}</b><button class="au-x" data-a="auActDel" data-i="${i}" aria-label="Remove">✕</button></div>${f}</div>`};
 sheet(`<div class="au au-ed"><h2>${a.isNew?'New event automation':'Edit automation'}</h2>
 <div class="au-top"><label>Name<input id="auN" value="${h(a.name||'')}" placeholder="Optional — shown instead of the generated summary"></label>
  <label>Group<input id="auG" value="${h(a.group||'')}" placeholder="No group" list="auGl"><datalist id="auGl">${[...new Set(auAll().map(x=>x.group).filter(Boolean))].map(g=>`<option value="${h(g)}">`).join('')}</datalist></label></div>
 <div class="au-cols"><div class="au-c"><div class="au-cap">WHEN</div>
  <select id="auW" aria-label="Trigger"><option value="">Select a trigger…</option>${AU_WHEN.map(([k,l,ic])=>`<option value="${k}" ${a.when.ev===k?'selected':''}>${ic}  ${l}</option>`).join('')}</select>
  ${a.when.ev==='stage'?`<label>Which stage<select id="auWs">${['',...AU_STAGES].map(s=>`<option value="${s}" ${a.when.stage===s?'selected':''}>${s||'Any stage'}</option>`).join('')}</select></label>`:''}
  <div class="au-cap sm">ONLY IF <span class="mut">(optional)</span></div>
  <label>Team<select id="auT"><option value="">All teams</option>${teams.map(p=>`<option value="${p.id}" ${a.team===p.id?'selected':''}>${h(p.n)}</option>`).join('')}</select></label>
  <label>Priority<select id="auP"><option value="">Any priority</option>${AU_PRI.map(p=>`<option ${a.if.pri===p?'selected':''}>${p}</option>`).join('')}</select></label>
  <label>Company<select id="auC"><option value="">Any company</option>${Object.keys(CO).map(k=>`<option value="${k}" ${a.if.co===k?'selected':''}>${h(CO[k].n)}</option>`).join('')}</select></label>
  ${a.when.ev?'':`<div class="au-ph"><span>▶</span><b>When should this automation run?</b><small>Choose a trigger, such as when a task is created.</small></div>`}</div>
 <div class="au-c"><div class="au-cap">THEN</div>${(a.then||[]).map(act).join('')}
  <select id="auAdd" aria-label="Add action"><option value="">＋ Add action</option>${AU_THEN.map(([k,l,ic])=>`<option value="${k}">${ic}  ${l}</option>`).join('')}</select>
  ${(a.then||[]).length?'':`<div class="au-ph"><span>⚡</span><b>What should happen?</b><small>Actions are what the automation does once its trigger fires.</small></div>`}</div></div>
 <div class="au-foot"><button class="lnk" data-a="auList">← Back</button><span style="flex:1"></span><button class="btn sec" data-a="auList">Cancel</button><button class="btn" data-a="auSave">${a.isNew?'Create automation':'Save'}</button></div></div>`);
 const m=document.querySelector('.au-ed');if(!m)return;
 m.addEventListener('change',ev=>{const el=ev.target;auGrab();if(el.id==='auW'){a.when={ev:el.value};auDraw()}else if(el.id==='auWs'){a.when.stage=el.value}else if(el.id==='auAdd'&&el.value){a.then.push({a:el.value});auDraw()}})}
function auGrab(){const a=AUE.a,g=id=>{const e=document.getElementById(id);return e?e.value:null};if(!a)return;
 if(g('auN')!=null)a.name=g('auN').trim();if(g('auG')!=null)a.group=g('auG').trim();if(g('auT')!=null)a.team=g('auT');a.if=a.if||{};if(g('auP')!=null)a.if.pri=g('auP');if(g('auC')!=null)a.if.co=g('auC');if(g('auWs')!=null)a.when.stage=g('auWs');
 document.querySelectorAll('[data-auf]').forEach(el=>{const x=a.then[+el.dataset.i];if(x)x[el.dataset.auf]=el.value})}
A.auActDel=e=>{auGrab();AUE.a.then.splice(+e.dataset.i,1);auDraw()};
A.auSave=()=>{auGrab();const a=AUE.a;if(!a.when.ev)return toast('Pick a trigger under WHEN');if(!a.then.length)return toast('Add at least one action under THEN');
 const bad=a.then.find(x=>(['assign','add','notify'].includes(x.a)&&!x.k)||((x.a==='note'||x.a==='tag')&&!x.t));if(bad)return toast('Fill in every action');
 delete a.isNew;const L=auAll(),i=L.findIndex(x=>x.id===a.id);if(i>=0)L[i]=a;else L.push(a);save();try{if(typeof tksPush==='function')tksPush(true)}catch(x){}AUE.a=null;A.auList();toast('Automation saved')};
/* Menu → ⚡ Automations (admins) */
if(typeof tkHeadHTML==='function'){const _h=tkHeadHTML;tkHeadHTML=function(){const o=_h.apply(this,arguments);if(!isAdm()||o.includes('data-a="auList"'))return o;return o.replace('<button class="tkmi" data-a="repList">','<button class="tkmi" data-a="auList"><span class="tkmi-i">⚡</span><span class="tkmi-l">Automations</span></button><button class="tkmi" data-a="repList">')}}
document.head.insertAdjacentHTML('beforeend',`<style>
.au h2{margin:0 0 6px}.au-h{display:flex;align-items:center;justify-content:space-between;gap:10px}.au-g{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#667085;margin:14px 0 6px}
.au-r{display:flex;align-items:center;gap:10px;border:1px solid var(--line,#E4E7EC);border-radius:12px;padding:10px 12px;margin-bottom:8px;background:#fff}.au-r.off{opacity:.55}
.au-t{flex:1;border:0;background:none;text-align:left;cursor:pointer;font:inherit;display:flex;flex-direction:column;min-width:0}.au-t b{font-size:14px}.au-t small{font-size:12px;color:#667085}
.au-sw{width:40px;height:24px;border-radius:12px;border:0;background:#D0D5DD;position:relative;cursor:pointer;flex:none}.au-sw i{position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:.15s}.au-sw.on{background:#1F9D55}.au-sw.on i{left:19px}
.au-x{border:0;background:none;color:#98A2B3;font-size:15px;cursor:pointer;padding:4px}.au-empty{padding:20px;text-align:center;color:#667085}
.au-types{display:flex;flex-direction:column;gap:8px;margin:10px 0}.au-ty{display:flex;gap:12px;align-items:center;border:1px solid var(--line,#E4E7EC);border-radius:12px;padding:12px;background:#fff;text-align:left;cursor:pointer;font:inherit}
.au-ty span{font-size:20px}.au-ty b{display:block;font-size:14.5px}.au-ty small{color:#667085}.au-ty em{font-style:normal;font-size:11px;background:#E0F2FE;color:#0369A1;border-radius:10px;padding:1px 7px;margin-left:6px}.au-ty.dis{opacity:.6;cursor:default}
.au-ed .sheet,.ov .sheet:has(.au-ed){max-width:980px}
.au-top{display:grid;grid-template-columns:1fr 260px;gap:12px}.au-top label,.au-c label{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600;margin-top:8px}
.au input,.au select{width:100%;padding:10px 12px;border:1px solid var(--line,#D0D5DD);border-radius:10px;font:inherit;font-size:14px;background:#fff}
.au-cols{display:grid;grid-template-columns:1fr 1fr;gap:0;border-top:1px solid var(--line,#E4E7EC);margin-top:14px}.au-c{padding:14px 14px 14px 0}.au-c+.au-c{padding:14px 0 14px 14px;border-left:1px solid var(--line,#E4E7EC)}
.au-cap{font-size:12.5px;font-weight:700;letter-spacing:.08em;color:#667085;margin-bottom:8px}.au-cap.sm{margin-top:16px}
.au-ph{display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;padding:26px 10px;color:#667085}.au-ph span{font-size:26px;background:#EEF4FF;border-radius:16px;width:56px;height:56px;display:flex;align-items:center;justify-content:center}.au-ph b{color:#101828}
.au-act{border:1px solid var(--line,#E4E7EC);border-radius:12px;padding:10px;margin-bottom:10px;display:flex;flex-direction:column;gap:6px;background:#FAFBFC}.au-ah{display:flex;align-items:center;gap:8px}.au-ah b{flex:1;font-size:13.5px}
.au-foot{display:flex;align-items:center;gap:8px;border-top:1px solid var(--line,#E4E7EC);padding-top:12px;margin-top:4px}
@media(max-width:820px){.au-top,.au-cols{grid-template-columns:1fr}.au-c+.au-c{border-left:0;padding-left:0;border-top:1px solid var(--line,#E4E7EC)}.au-c{padding-right:0}}
</style>`);
