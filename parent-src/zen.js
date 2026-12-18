/* ===================== Zenmeg (IT partner) = the XENMAG team inside Tasks =====================
   • No separate IT section: Zenmeg work is a normal task in the XENMAG team; in-house IT work goes in SMM.
   • Nayan (POC) and Krishna (founder) log in with ZEN- IDs and see only the Tasks page, only XENMAG.
   • Live site: Tasks and teams are saved on the server, so every login sees the same tasks and dates. */
const ZEN={name:'XENMAG',proj:'xenmag'};
P.nayan=Object.assign(P.nayan||{},{n:'Nayan',r:'XENMAG · POC (daily 12 pm call)',team:'Zenmeg',kind:'partner',work:['it']});
P.krishna={n:'Krisam',r:'XENMAG · Founder',team:'Zenmeg',kind:'partner',work:['it']};
['nayan','krishna'].forEach(k=>{if(!STAFF.includes(k))STAFF.push(k)});
const isZen=k=>(P[k||S.me]||{}).team==='Zenmeg';
(function(){const x=(D.projects||[]).find(p=>p.id===ZEN.proj);if(x){['nayan','krishna'].forEach(k=>{if(!x.m.includes(k))x.m.push(k)})}})();

/* partner sees only Tasks → XENMAG */
const _tabsZ=tabsFor;tabsFor=function(who){if(isZen(who||S.me))return [['tasks','Tasks','task']];return _tabsZ(who)};
const _allowedZ=allowed;allowed=function(v){if(isZen())return v==='tasks';return _allowedZ(v)};
const _myTZ=myTasks;myTasks=function(){if(isZen())return D.tasks.filter(t=>t.proj===ZEN.proj);return _myTZ()};
const _myPZ=myProjects;myProjects=function(){if(isZen())return D.projects.filter(p=>p.id===ZEN.proj);return _myPZ()};
const _vtZ=V.tasks;V.tasks=()=>{if(isZen()){S.kp=ZEN.proj;if(S.ttab==='meet')S.ttab='proj'}return _vtZ()};

/* ---------- Zenmeg logins (admin, from the XENMAG team toolbar) ---------- */
let ZU=[];
async function zenUsers(){if(LIVE&&LV.tok){try{ZU=(await lapi('GET','/api/it/partners')).users}catch(x){toast(x.message)}}else ZU=ZU.length?ZU:[{id:1,name:'Nayan',title:'POC · daily coordination',username:'ZEN-NAYAN',has_password:false,active:true},{id:2,name:'Krishna',title:'Founder',username:'ZEN-KRISHNA',has_password:false,active:true}]}
A.zenLogins=async()=>{await zenUsers();sheet(`<h2>Retainer logins</h2><p class="sm mut">Retainers (XENMAG, Shipians, Accounts) open the same JDAC Parent link and log in with these IDs. They see only <b>Tasks</b> — the tasks given to them (XENMAG also sees the whole IT Team). No staff list, attendance, payroll, money or chats.</p>
 <div class="note">Link: <b>https://jdaclogistics-web.github.io/JDACTracker/</b></div>
 ${ZU.map(u=>`<div class="card" style="margin:8px 0"><div class="row nw">${av(u.name)}<div style="flex:1"><b>${h(u.name)}</b> <span class="xs mut">${h(u.partner_name||'')} · ${h(u.title||'')}</span><div class="sm">Login ID: <b>${h(u.username)}</b> · ${u.has_password?pill('Password set','g'):pill('Password not set','a')}${u.active===false?' '+pill('Blocked','r'):''}</div>${u.last_login_at?`<div class="xs mut">Last login ${h(String(u.last_login_at).slice(0,16).replace('T',' '))}</div>`:''}</div></div>
 <div class="row nw" style="margin-top:8px"><input id="zpw${u.id}" placeholder="New password (min 6)" style="flex:1"><button class="btn sm" data-a="zenPw" data-id="${u.id}">Set</button><button class="btn sm sec" data-a="zenBlk" data-id="${u.id}" data-on="${u.active===false?1:0}">${u.active===false?'Unblock':'Block'}</button></div></div>`).join('')}
 <p class="xs mut">Setting a new password logs them out everywhere. Share the ID and password with them yourself.</p>`)};
const zenSave=async b=>{if(LIVE&&LV.tok)await lapi('POST','/api/it/partners',b);else{const u=ZU.find(x=>x.id===b.id);if(b.password)u.has_password=true;if(b.active!=null)u.active=!!b.active}};
A.zenPw=async e=>{const p=val('zpw'+e.dataset.id);if(p.length<6)return toast('Password must be at least 6 characters');try{await zenSave({id:+e.dataset.id,password:p});toast('Password set');A.zenLogins()}catch(x){toast(x.message)}};
A.zenBlk=async e=>{try{await zenSave({id:+e.dataset.id,active:e.dataset.on==='1'});toast('Saved');A.zenLogins()}catch(x){toast(x.message)}};
const _kbZ=kanban;kanban=function(){const o=_kbZ();return isAdm()&&(S.kp===ZEN.proj||(typeof retTeamOf==='function'&&retTeamOf(S.kp)))?o.replace('<button class="btn sm sec" data-a="projNew">',`<button class="btn sm sec" data-a="zenLogins">${ic('user')}Retainer logins</button><button class="btn sm sec" data-a="projNew">`):o};

/* ---------- ONE task list: JDAC Parent and the phone app share the same tasks (live site) ---------- */
const TS={snap:{},busy:false,ready:false,t:null,emp:{},key:{},pid:{},pkey:{}};
const tsSeed=id=>/^k\d{1,2}$/.test(id);           /* built-in sample tasks: preview only */
const tsOn=()=>LIVE&&!!LV.tok;
const _saveRaw=save;
save=function(){_saveRaw();if(tsOn()&&TS.ready){clearTimeout(TS.t);TS.t=setTimeout(tsPush,500)}};
const PKEY={'cse team':'cse','alliances team':'ally','operations team':'ops','marketing team':'smm','accounts team':'acc','hr team':'hr','it tech team':'it','operation logistics team':'ops','ops logistics':'ops','operation logistics':'ops','it':'it','xenmag':'xenmag','cse jdac':'cse','hr':'hr','warehouse team':'wh','accounts':'acc','account':'acc','smm':'smm','govaabazaar':'gb','govaa bazaar':'gb','bahiram':'bahiram'};
const L2ST=(d)=>{const s=String(d.status||''),j=(d.jp||{}).st;const col=/done|closed|complete/i.test(s)?'Completed':/stuck|block/i.test(s)?'Stuck':/plan|progress|working|doing/i.test(s)?'Planning':'To do';
 if(j&&KCOL.find(c=>c[0]===colOf({st:j}))[1]===col)return j;return {Completed:'Done',Stuck:'Stuck',Planning:'Working','To do':'To do'}[col]};
const ST2L=t=>KCOL.find(c=>c[0]===colOf(t))[1];
function fromL(d){const jp=d.jp||{},o=d.assignee_emp!=null&&TS.key[d.assignee_emp]?TS.key[d.assignee_emp]:(jp.o||(d.assigneeId!=null&&TS.keyL[d.assigneeId])||'darshan');
 const t={...jp,id:d.cid||'L'+d._rid,rid:d._rid,ca:d.createdAt||'',cbn:d.createdBy_name||'',t:d.title||'',desc:d.notes||'',o,proj:TS.pkey[String(d.projectId)]||'',due:String(d.due||TODAY).slice(0,10),pri:d.priority||'Normal',type:d.type||'One-time',
  tags:Array.isArray(jp.tags)?jp.tags:(Array.isArray(d.tags)?d.tags.map(x=>x&&x.n||x).filter(Boolean):[]),check:(d.checklist||[]).map(c=>({t:c.title,d:!!c.done,...(c.due?{due:String(c.due).slice(0,10)}:{}),...(c.emp!=null&&TS.key[c.emp]?{o:TS.key[c.emp]}:{})})),st:L2ST(d),co:jp.co||'studios',by:jp.by||'darshan'};
 if(d.start)t.start=String(d.start).slice(0,10);else delete t.start;delete t.o2;
 if(Array.isArray(jp.withEmp)&&jp.withEmp.length&&!Array.isArray(jp.with)){t.with=jp.withEmp.map(id=>TS.key[id]).filter(k=>k&&k!==t.o)}return t}
function toL(t){const e=TS.emp[t.o];const {id,rid,t:ti,desc,o,proj,due,start,pri,type,tags,check,st,ca,cbn,...rest}=t;
 return {cid:t.id,title:ti,notes:desc||'',status:ST2L(t),priority:pri||'Normal',due,start:start||null,type:type||'One-time',projectId:TS.pid[proj]||null,assignee_emp:e?e.id:null,assigneeId:e&&e.legacy_id!=null?e.legacy_id:null,
  tags:(tags||[]).map(n=>({n,c:'#64748B'})),jp:{...rest,o,st,tags,with:rest.with||[],withEmp:(rest.with||[]).map(k=>TS.emp[k]&&TS.emp[k].id).filter(x=>x!=null)}}}
const coreJ=t=>JSON.stringify(toL(t)),chkJ=t=>JSON.stringify((t.check||[]).map(c=>[c.t,!!c.d,c.due||'',c.o||'']));
async function tsPull(){if(TS.busy&&TS.t0&&Date.now()-TS.t0>40000)TS.busy=false; /* 16 Dec: a stuck sync never blocks the next one */
 if(!tsOn()||TS.busy)return;TS.busy=true;TS.t0=Date.now();let ch=false;
 try{TS.nf=(TS.nf||0)+1;const r=await lapi('GET','/api/team/tasks'+(TS.v&&TS.nf%20?'?v='+encodeURIComponent(TS.v):''));
  if(r&&r.same){TS.busy=false;return} /* 15 Dec: nothing changed on the server — skip (saves database reads) */
  TS.v=r.v||null;TS.diag=Object.assign({at:new Date()},r.diag||{});
  TS.emp={};TS.key={};TS.keyL={};(r.emps||[]).forEach(e=>{const k=lvKey(e);if(e.active||!TS.emp[k])TS.emp[k]=e;TS.key[e.id]=k;if(e.legacy_id!=null)TS.keyL[e.legacy_id]=k});
  TS.pid={};TS.pkey={};const PR=r.projects.map(p=>{const nk=lvNorm(p.name),k=PKEY[nk]||'P'+p.id;TS.pid[k]=p.id;TS.pkey[p.id]=k;const old=D.projects.find(x=>x.id===k)||{};
   const m=[...new Set(p.members.map(x=>x.emp_id!=null?TS.key[x.emp_id]:x.person_id!=null?TS.keyL[x.person_id]:null).filter(Boolean))];return {...old,id:k,n:p.name,lid:p.id,m:m.length?m:(old.m||[]),lead:p.manager_emp!=null?(TS.key[p.manager_emp]||null):('manager_emp' in p?null:(old.lead||null))}});
  if(isZen()){D.projects=D.projects.filter(p=>p.id!==ZEN.proj).concat(PR)}else{const keep=D.projects.filter(p=>!p.lid&&!PR.some(x=>x.id===p.id));if(JSON.stringify(PR.concat(keep))!==JSON.stringify(D.projects)){D.projects=PR.concat(keep);ch=true}}
  const seen=new Set();
  r.tasks.forEach(d=>{const t=fromL(d);seen.add(t.id);const i=D.tasks.findIndex(x=>x.id===t.id),sn=TS.snap[t.id];
   if(i>=0&&sn&&(coreJ(D.tasks[i])!==sn.c||chkJ(D.tasks[i])!==sn.k))return; /* my unsent edit wins */
   if(i<0){D.tasks.push(t);ch=true}else if(JSON.stringify(D.tasks[i])!==JSON.stringify(t)){D.tasks[i]=t;ch=true}TS.snap[t.id]={c:coreJ(t),k:chkJ(t),rid:d._rid}});
  /* removed on the server (deleted / closed long ago / moved out of view) */
  /* a server task (has rid) that the server no longer lists was deleted elsewhere: drop my stale copy so it is never re-sent as new */
  if(!isZen()){const n0=D.tasks.length;D.tasks=D.tasks.filter(t=>!t.rid||seen.has(t.id)||tsSeed(t.id));if(D.tasks.length!==n0)ch=true}
  Object.keys(TS.snap).forEach(id=>{if(!seen.has(id)){const i=D.tasks.findIndex(x=>x.id===id);const lc=i>=0?coreJ(D.tasks[i]):null;if(i>=0&&lc===TS.snap[id].c){D.tasks.splice(i,1);ch=true}delete TS.snap[id]}});
  TS.err='';TS.fails=0;
 }catch(x){ /* 18 Dec: one failed request is retried quietly (4 s, then 10 s); the red error shows only if 3 tries in a row fail */
  TS.fails=(TS.fails||0)+1;if(TS.fails<3){setTimeout(()=>{try{tsPull()}catch(e){}},TS.fails===1?4000:10000)}else TS.err=x.message}TS.busy=false;if(ch){_saveRaw();if(!document.querySelector('.gx-b.drag,.kc.drag'))render()}}
async function tsPush(){if(!tsOn()||!TS.ready)return;
 /* new teams made here → real projects */
 if(isAdm()&&!isZen())for(const p of D.projects.filter(p=>!p.lid&&!TS.pid[p.id])){try{const r=await lapi('POST','/api/team/projects',{name:p.n,emp_ids:(p.m||[]).map(k=>TS.emp[k]&&TS.emp[k].id).filter(Boolean)});p.lid=r.id;TS.pid[p.id]=r.id;TS.pkey[r.id]=p.id}catch(x){}}
 const ids=new Set(),items=[];
 D.tasks.forEach(t=>{ids.add(t.id);if(tsSeed(t.id))return;if(isZen()&&t.proj!==ZEN.proj)return;if(t.proj&&!TS.pid[t.proj])return;const sn=TS.snap[t.id],c=coreJ(t),k=chkJ(t);
  if(!sn||sn.c!==c||sn.k!==k)items.push({t,it:{rid:sn&&sn.rid||t.rid||undefined,data:toL(t),...(sn&&sn.c?{base:JSON.parse(sn.c)}:{}),...(!sn||sn.k!==k?{checklist:(t.check||[]).map(x=>({title:x.t,done:!!x.d,due:x.due||null,emp:x.o&&TS.emp[x.o]?TS.emp[x.o].id:null}))}:{})}})});
 /* 16 Dec (data-loss fix): a task is deleted on the server ONLY when a person deleted it here (it is in the Trash).
    A task that is simply missing from this screen (hidden, filtered, not loaded) is never deleted — its saved copy is just forgotten. */
 if(!isZen()){const tr=new Set((D.trash||[]).map(x=>x&&x.t&&x.t.id).filter(Boolean)),trX=new Set((D.trash||[]).filter(x=>x&&x.exit&&x.t).map(x=>x.t.id));Object.keys(TS.snap).forEach(id=>{if(ids.has(id))return;if(tr.has(id))items.push({del:id,it:{rid:TS.snap[id].rid,data:trX.has(id)?{cid:id,exitDel:true}:{cid:id},deleted:true}});else delete TS.snap[id]})}
 for(let i=0;i<items.length;i+=100){const part=items.slice(i,i+100);try{const r=await lapi('POST','/api/team/tasks',{tasks:part.map(x=>x.it)});
  part.forEach(x=>{if(x.del){delete TS.snap[x.del];return}const rid=r.rids[x.t.id]||x.it.rid;TS.snap[x.t.id]={c:coreJ(x.t),k:chkJ(x.t),rid}})}catch(x){/* 15 Dec: one bad task must never block everyone else's saves — retry one by one, report only the ones that fail */
   const bad=[];for(const y of part){try{const r1=await lapi('POST','/api/team/tasks',{tasks:[y.it]});if(y.del){delete TS.snap[y.del];continue}TS.snap[y.t.id]={c:coreJ(y.t),k:chkJ(y.t),rid:(r1.rids||{})[y.t.id]||y.it.rid}}catch(e1){bad.push((y.t&&y.t.t)||y.del||'task')}}
   if(bad.length)toast('Not saved to server: '+bad.slice(0,2).join(', ')+(bad.length>2?' +'+(bad.length-2):'')+' — '+x.message)}}}
/* one-time: tasks saved on 25 Nov in the separate store move into the shared task list */
async function tsMoveV1(){if(!isAdm()||isZen()||D.v1Moved)return;try{const r=await lapi('GET','/api/team/v1');if(!r.tasks.length){D.v1Moved=1;_saveRaw();return}r.tasks.forEach(t=>{delete t._u;if(!D.tasks.some(x=>x.id===t.id))D.tasks.push(t)});_saveRaw();await tsPush();await lapi('POST','/api/team/v1/done',{});D.v1Moved=1;_saveRaw()}catch(x){}}
/* one-time: tasks given earlier on the old IT & Web page move into XENMAG (Zenmeg) or SMM (own team) */
async function zenImport(){if(!isAdm()||isZen()||D.itImported)return;try{const r=await lapi('GET','/api/it/tasks');const stMap={'To do':'To do',Working:'Working',Check:'Review',Done:'Done',Stuck:'Stuck'};
 r.tasks.forEach(x=>{const id='it'+x.id;if(D.tasks.some(t=>t.id===id))return;const o=x.doer==='partner'?(/krishna|krisam/i.test(x.owner_name)?'krishna':'nayan'):(Object.keys(P).find(k=>lvNorm(P[k].n)===lvNorm(x.owner_name||''))||'himanshu');
  D.tasks.push({id,t:x.title,desc:[x.detail,x.link?'Link: '+x.link:'',x.proof?'Proof: '+x.proof:''].filter(Boolean).join('\n'),o,co:x.company||'studios',proj:x.doer==='partner'?ZEN.proj:'smm',due:x.due||TODAY,pri:x.priority==='High'?'High':'Normal',type:'One-time',tags:[x.kind||'IT'].filter(Boolean),check:[],st:stMap[x.status]||'To do',by:'darshan'})});
 D.itImported=1;save()}catch(x){}}

if(LIVE){
 const _lvIn=A.lvIn;A.lvIn=async()=>{const u=val('lvu');if(!/^(zen|ret)-/i.test(u))return _lvIn();const p=document.getElementById('lvp').value;LV.u=u;if(!p){LV.err='Enter your password';return render()}LV.busy=true;LV.err='';render();
  try{const r=await lapi('POST','/api/partner/login',{username:u.trim(),password:p});LV.tok=r.token;LV.me=r.me;localStorage.setItem('jdac_token',r.token);localStorage.setItem('jdac_me',JSON.stringify(r.me));LV.busy=false;await lvLoad()}catch(x){LV.busy=false;LV.err=x.message;render()}};
 const _lvLoad=lvLoad;lvLoad=async function(){
  if(LV.me&&LV.me.role==='partner'){LV.busy=true;render();const k=LV.me.pkey||(/nayan/i.test(LV.me.name)?'nayan':/krishna|krisam/i.test(LV.me.name)?'krishna':'zen'+LV.me.id),zp=!LV.me.partner||LV.me.partner==='zenmeg';
   if(!P[k])P[k]={n:LV.me.name,r:(zp?ZEN.name:'Retainer')+' · '+(LV.me.title||''),team:zp?'Zenmeg':'Retainer',kind:'partner',work:[LV.me.team||'it']};
   S.me=k;S.v='tasks';S.ttab=S.ttab&&S.ttab!=='meet'&&S.ttab!=='forms'?S.ttab:'proj';S.kp=zp?ZEN.proj:'all';S.kw='all';D.emp=[];D.att=[];D.leave=[];
   if(!TS.ready){D.tasks=D.tasks.filter(t=>(zp&&t.proj===ZEN.proj||t.o===k||(t.with||[]).includes(k))&&!tsSeed(t.id))}
   /* 16 Dec (Darshan: Nayan's login too slow): open at once with the tasks this device already has, then refresh in the background */
   if(TS.ready||(D.tasks||[]).some(t=>zp&&t.proj===ZEN.proj||t.o===k||(t.with||[]).includes(k))){TS.ready=true;LV.ok=true;LV.at=new Date();LV.busy=false;render();tsPull().then(()=>{_saveRaw();render()}).catch(()=>{});return}
   try{await tsPull()}catch(x){LV.busy=false;LV.err=(x&&x.message)||'Could not load — tap Try again';render();return}
   TS.ready=true;LV.ok=true;LV.at=new Date();LV.busy=false;_saveRaw();render();return}
  await _lvLoad();if(!LV.tok)return;D.tasks=D.tasks.filter(t=>!tsSeed(t.id));await tsPull();TS.ready=true;await tsMoveV1();await zenImport();tsPush()};
 const _out=lvOut;lvOut=function(q){TS.ready=false;TS.snap={};return _out(q)};
 setInterval(()=>{if(TS.ready&&document.visibilityState==='visible')tsPull()},15000); /* 15 Dec: changes by others show within ~15 s — a check with no change now costs 1 database read */
 document.addEventListener('visibilitychange',()=>{if(TS.ready&&document.visibilityState==='visible')tsPull()});
 const _whoZ=A.whoSheet;A.whoSheet=()=>{if(LV.me&&LV.me.role==='partner')return sheet(`<h2>${h(LV.me.name)}</h2><p class="mut sm">${ZEN.name} · ${h(LV.me.username)}</p><button class="btn w" style="background:var(--r)" data-a="lvOut">Log out</button>`);return _whoZ()};
 const _rZ=render;render=function(){if(LV.me&&LV.me.role==='partner'&&LV.ok&&S.v!=='tasks')S.v='tasks';return _rZ.apply(this,arguments)};
 const _lh=lvLoginHTML;lvLoginHTML=function(){return _lh().replace('Employee ID (or username / mobile number) and your password.','Employee ID (or username / mobile number) and your password. Retainers (XENMAG, Shipians, Accounts): use your ZEN- or RET- login ID.')};
}
/* preview: the person switcher shows the Zenmeg logins too */
if(!LIVE&&typeof A.whoSheet==='function'){const _ws=A.whoSheet;A.whoSheet=()=>{_ws();const s=document.querySelector('.sheet');if(s&&!s.querySelector('[data-k="krishna"]'))s.insertAdjacentHTML('beforeend',`<div class="xs mut" style="font-weight:700;margin-top:12px">${ZEN.name.toUpperCase()} · IT PARTNER</div>${['nayan','krishna'].map(k=>`<button class="li tap" style="width:100%;text-align:left" data-a="whoSet" data-k="${k}">${av(P[k].n)}<div class="tx"><b>${h(P[k].n)}</b><div class="m">${h(P[k].r)}</div></div></button>`).join('')}`)}}
render();

