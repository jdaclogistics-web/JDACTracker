/* ===================== Tasks (web) · stages per team, automation, date filter, compact list =====================
   Like the CRM funnel: every team (SMM, Accounts, HR …) has its own stages. Default 6 stages:
   To do · Planning · Working · Stuck · Review · Completed. Admins add / rename / recolour / reorder / remove stages
   in ⚙ Team settings. Each stage "counts as" a base status (To do/Planning/Working/Stuck/Review/Done) so phone,
   dashboard, scoreboard and approvals keep working.
   Automation per stage (like CRM): when a task enters a stage → hand it to a person, reset the due date, post a note
   in the task chat.
   Date filter (like CRM): All time · Today · Yesterday · 7 / 30 days · This month · Last month · Custom — by due date.
   "+ Project" is gone from the toolbar: "+ New team" lives in the team picker. */
const TK_BASE=['To do','Planning','Working','Stuck','Review','Done'];
const TK_DEF=[{k:'todo',n:'To do',c:'#8A93A3',st:'To do'},{k:'plan',n:'Planning',c:'#2F6BE0',st:'Planning'},{k:'work',n:'Working',c:'#0B8A8A',st:'Working'},{k:'stuck',n:'Stuck',c:'#E03A3E',st:'Stuck'},{k:'rev',n:'Review',c:'#7A2E8E',st:'Review'},{k:'done',n:'Completed',c:'#1F9D55',st:'Done'}];
const tkCfg=pid=>{D.tkCfg=D.tkCfg||{};return D.tkCfg[pid&&pid!=='all'?pid:'_def']||null};
/* 5 Dec 2026: every team uses the same 6 default stages. Team-specific stages (e.g. Marketing's Script / Shoot / Edit) stay saved in settings but are not used. */
const TK_ONE=true;
const tkStages1=pid=>{const c=TK_ONE?tkCfg('_def'):(tkCfg(pid)||tkCfg('_def'));return (c&&c.stages&&c.stages.length?c.stages:TK_DEF)};
/* All teams: default stages + own stages of the teams whose tasks this person can see (e.g. SMM Shoot / Edit / Ads), grouped by the base status they count as */
const tkStagesAll=()=>{const base=tkStages1('_def'),out=base.map((x,i)=>({...x,_o:TK_BASE.indexOf(x.st)*100+i}));const C=D.tkCfg||{};
 const vis=new Set((typeof myTasks==='function'?myTasks():D.tasks||[]).map(t=>t.proj));
 Object.keys(C).filter(k=>!TK_ONE&&k!=='_def'&&vis.has(k)&&(D.projects||[]).some(p=>p.id===k)).forEach(k=>((C[k]||{}).stages||[]).forEach((x,i)=>{if(!out.some(y=>y.k===x.k&&y.st===x.st))out.push({...x,_o:TK_BASE.indexOf(x.st)*100+50+i})}));
 return out.sort((a,b)=>a._o-b._o)};
const tkStages=pid=>!pid||pid==='all'?tkStagesAll():tkStages1(pid);
function tkStageOf(t,ST){ST=ST||tkStages(S.kp&&S.kp!=='all'?t.proj:'all');let s=t.stg&&ST.find(x=>x.k===t.stg&&x.st===t.st);if(s)return s;
 s=ST.find(x=>x.st===t.st);if(s)return s;const i=TK_BASE.indexOf(t.st);for(let j=i;j>=0;j--){s=ST.find(x=>x.st===TK_BASE[j]);if(s)return s}return ST[0]}
function tkMoveTo(id,k){const t=D.tasks.find(x=>x.id===id);if(!t)return;const SV=tkStages(S.kp&&S.kp!=='all'?t.proj:'all');let s=SV.find(x=>x.k===k);if(!s)return;
 /* always land on a stage of the task's OWN team (so its automation runs even from the All-teams board) */
 const ST=tkStages(t.proj);if(!ST.some(x=>x.k===s.k&&x.st===s.st)){const m=ST.find(x=>x.st===s.st)||ST.find(x=>TK_BASE.indexOf(x.st)>=TK_BASE.indexOf(s.st))||ST[ST.length-1];if(m.k!==s.k)toast(s.n+' is not a '+(((D.projects||[]).find(p=>p.id===t.proj)||{}).n||'team')+' stage · moved to '+m.n);s=m}
 const from=tkStageOf(t,ST);if(from.k===s.k&&from.st===s.st)return;
 let ns=s.st,stg=s.k;if(ns==='Done'&&typeof canApprove==='function'&&!canApprove(t)){ns='Review';const r=ST.find(x=>x.st==='Review');stg=r?r.k:s.k}
 t.st=ns;t.stg=stg;if(ns==='Done')t.doneAt=t.doneAt||TODAY;else delete t.doneAt;
 const lg=o=>{try{tkLog(t,o)}catch(x){}};lg({k:'ev',e:'st',t:from.n+' → '+(ST.find(x=>x.k===stg)||s).n});
 const cfg=tkCfg(t.proj)||tkCfg('_def')||{},a=(cfg.auto||{})[stg]||{},did=[];
 if(a.to&&a.to!==t.o&&P[a.to]){const old=t.o;t.o=a.to;lg({k:'ev',e:'own',t:'Handed over to '+nmF(a.to)+' (stage rule)'});did.push('handed to '+nmF(a.to));if(old)t.cc=[...new Set([...(t.cc||[]),old])]}
 if(+a.days>0){t.due=addD(TODAY,+a.days);did.push('due '+fmt(t.due))}
 if(a.msg){lg({k:'msg',t:a.msg,to:[]});did.push('note posted')}
 save();render();toast(ns==='Review'&&s.st==='Done'?'Sent for approval to '+nmF(t.by||'darshan'):'Moved to '+(ST.find(x=>x.k===stg)||s).n+(did.length?' · '+did.join(' · '):''))}
{const _km=kMove;kMove=function(id,k){if(String(k).startsWith('sg:'))return tkMoveTo(id,String(k).slice(3));return _km.apply(this,arguments)}}
A.tkStg=e=>tkMoveTo(e.dataset.id,e.value||e.dataset.k);
document.addEventListener('change',e=>{if(e.target&&e.target.dataset&&e.target.dataset.ch==='tkstg')tkMoveTo(e.target.dataset.id,e.target.value)});

/* ---- date filter (due date) ---- */
const tkdRange=()=>{const o=S.cmDt;S.cmDt=S.tkDt||{k:'all'};let r=null;try{r=cmdRange()}catch(x){}S.cmDt=o;return r};
const tkdLabel=()=>{const o=S.cmDt;S.cmDt=S.tkDt||{k:'all'};let r='All time';try{r=cmdLabel()}catch(x){}S.cmDt=o;return r};
{const _m=myTasks;myTasks=function(){const L=_m.apply(this,arguments);if(S.v!=='tasks')return L;const r=tkdRange();if(!r)return L;return L.filter(t=>t.due&&t.due>=r[0]&&t.due<=r[1])}}
A.tkDt=()=>{const x=S.tkDt||{k:'all'};sheet(`<div class="cmdtf"><h2>Show tasks due</h2><div class="cmdp">${CMD_P.filter(p=>p[0]!=='custom').map(([k,l])=>`<button class="${x.k===k?'on':''}" data-a="tkDtSet" data-k="${k}">${l}</button>`).join('')}</div>
 <div class="cmdc"><b>Custom dates</b><div class="row" style="gap:8px"><div style="flex:1"><label for="tkdF">From</label><input id="tkdF" type="date" value="${x.k==='custom'&&x.f||''}"></div><div style="flex:1"><label for="tkdT">To</label><input id="tkdT" type="date" value="${x.k==='custom'&&x.t||''}"></div></div><button class="btn w" style="margin-top:10px" data-a="tkDtCustom">Apply dates</button></div></div>`)};
A.tkDtSet=e=>{S.tkDt={k:e.dataset.k};try{saveS()}catch(x){}closeM();render()};
A.tkDtCustom=()=>{const f=val('tkdF'),t=val('tkdT');if(!f&&!t)return toast('Pick a from or to date');if(f&&t&&f>t)return toast('From date is after the To date');S.tkDt={k:'custom',f,t};try{saveS()}catch(x){}closeM();render()};
A.tkDtClear=()=>{S.tkDt={k:'all'};try{saveS()}catch(x){}render()};

/* ---- board ---- */
function tkBoard(){const pid=S.kp&&S.kp!=='all'?S.kp:'all',ST=tkStages(pid),L=tkScope();
 const groups=ST.map(s=>[s,L.filter(t=>tkStageOf(t,ST).k===s.k).sort((a,b)=>String(a.due).localeCompare(String(b.due)))]);
 return `<div class="kb tkb" style="--n:${ST.length}">${groups.map(([s,T])=>`<div class="kcol" data-kcol="sg:${s.k}"><div class="kh"><i style="background:${s.c}"></i><b>${h(s.n)}</b><span>${T.length}</span></div><div class="kl">${T.map(t=>kCard(t,[s.st==='Done'?'done':s.k,s.n,s.c])).join('')||'<div class="kempty">Drop tasks here</div>'}</div></div>`).join('')}
 ${isAdm()?`<button class="tkaddst" data-a="tkSet" title="Add or edit stages">${ic('plus')}<span>Add stage</span></button>`:''}</div>`}

/* ---- compact list (like the CRM list) ---- */
function tkList(){const pid=S.kp&&S.kp!=='all'?S.kp:'all',ST=tkStages(pid),L=tkScope(),all=pid==='all';
 const row=t=>{const s=tkStageOf(t,ST),late=t.st!=='Done'&&t.due&&t.due<TODAY,can=isAdm()||t.o===S.me||t.by===S.me||(t.with||[]).includes(S.me);
  return `<tr data-a="tOpen" data-id="${t.id}" style="--sc:${s.c}"><td class="tkl-t"><b>${h(t.t)}</b>${(t.tags||[]).slice(0,2).map(g=>`<em>${h(g)}</em>`).join('')}</td>${all?`<td><i class="tkdot" style="background:${projCol(t.proj)}"></i>${h(((D.projects||[]).find(p=>p.id===t.proj)||{}).n||'—')}</td>`:''}
  <td><span class="tkl-p">${av(nm(t.o||''),'s')}${h(t.o?nmF(t.o):'—')}</span></td><td class="${late?'bad':''}">${t.due?fmt(t.due):'—'}${late?' · late':''}</td><td>${t.pri==='High'?'<span class="tkl-hi">High</span>':'<span class="mut">Normal</span>'}</td>
  <td onclick="event.stopPropagation()">${can?`<select class="tkl-s" data-ch="tkstg" data-id="${t.id}" aria-label="Stage">${ST.map(x=>`<option value="${x.k}" ${x.k===s.k?'selected':''}>${h(x.n)}</option>`).join('')}</select>`:`<span class="tkl-b">${h(s.n)}</span>`}</td></tr>`};
 return `<div class="tkl"><table><thead><tr><th>Task</th>${all?'<th>Team</th>':''}<th>Assigned to</th><th>Due</th><th>Priority</th><th>Stage</th></tr></thead>
 ${ST.map(s=>{const T=L.filter(t=>tkStageOf(t,ST).k===s.k).sort((a,b)=>String(a.due).localeCompare(String(b.due)));if(!T.length)return '';return `<tbody><tr class="tkl-g"><td colspan="${all?6:5}"><i style="background:${s.c}"></i>${h(s.n)} <span>${T.length}</span></td></tr>${T.map(row).join('')}</tbody>`}).join('')||`<tbody><tr><td colspan="6" class="mut" style="padding:20px">No tasks here${tkdRange()?' for '+h(tkdLabel()):''}</td></tr></tbody>`}</table></div>`}

/* ---- team settings: stages + automation ---- */
let TKSE=null;
A.tkSet=()=>{if(!isAdm())return toast('Only admins can change stages');const pid='_def',c=tkCfg(pid==='_def'?'all':pid)||{};TKSE={pid,stages:JSON.parse(JSON.stringify(tkStages1(pid))),auto:JSON.parse(JSON.stringify(c.auto||{})),tab:'st'};tkSetDraw()};
function tkSetDraw(){const p=(D.projects||[]).find(x=>x.id===TKSE.pid),mem=p?[...new Set([...(p.m||[])])].filter(k=>P[k]):STAFF;
 const stRow=(s,i)=>`<div class="tkse-r" data-i="${i}"><input type="color" value="${s.c}" data-f="c" aria-label="Colour"><input value="${h(s.n)}" data-f="n" aria-label="Stage name"><select data-f="st" aria-label="Counts as">${TK_BASE.map(b=>`<option ${s.st===b?'selected':''}>${b}</option>`).join('')}</select><button class="ib" data-a="tkSeMv" data-i="${i}" title="Move up" ${i?'':'disabled'}>↑</button><button class="ib" data-a="tkSeDel" data-i="${i}" title="Remove">✕</button></div>`;
 const auRow=s=>{const a=TKSE.auto[s.k]||{};return `<div class="tkse-a" data-k="${s.k}"><div class="tkse-ah"><i style="background:${s.c}"></i><b>${h(s.n)}</b></div><div class="tkse-ag"><label>Hand over to<select aria-label="Hand over to" data-f="to"><option value="">Keep same person</option>${mem.map(k=>`<option value="${k}" ${a.to===k?'selected':''}>${h(nmF(k))}</option>`).join('')}</select></label><label>New due date<select data-f="days" aria-label="New due date"><option value="">Keep</option>${[1,2,3,5,7,14].map(d=>`<option value="${d}" ${+a.days===d?'selected':''}>+${d} day${d>1?'s':''}</option>`).join('')}</select></label><label class="w2">Note in task chat<input data-f="msg" aria-label="Note in task chat" value="${h(a.msg||'')}" placeholder="Optional note"></label></div></div>`};
 sheet(`<div class="tkse"><h2>${h(p?p.n:'All teams (default)')} · settings</h2><p class="mut sm">${p?'Stages and automation for this team only.':'Default stages for every team that has no stages of its own.'}</p>
 <div class="tkse-tb"><button class="${TKSE.tab==='st'?'on':''}" data-a="tkSeTab" data-t="st">Stages</button><button class="${TKSE.tab==='au'?'on':''}" data-a="tkSeTab" data-t="au">Automation</button></div>
 ${TKSE.tab==='st'?`<div class="tkse-h"><span></span><span>Stage name</span><span>Counts as</span></div><div id="tkseL">${TKSE.stages.map(stRow).join('')}</div><button class="btn sec w" style="margin-top:8px" data-a="tkSeAdd">${ic('plus')}Add stage</button><p class="xs mut" style="margin-top:8px">"Counts as" keeps the phone app, dashboard and approvals right — e.g. a stage "Shoot" can count as Working, "Client approval" as Review.</p>`
 :`<p class="xs mut" style="margin-bottom:8px">When a task is moved into a stage:</p><div class="tkse-ah2"><span>Stage</span><span>Hand over to</span><span>New due</span><span>Note in task chat</span></div>${TKSE.stages.map(auRow).join('')}`}
 <div class="row" style="gap:8px;margin-top:14px">${p&&tkCfg(p.id)?`<button class="btn sec" data-a="tkSeReset">Use default stages</button>`:''}<button class="btn" style="flex:1" data-a="tkSeSave">Save</button></div></div>`)}
const tkSeRead=()=>{document.querySelectorAll('#tkseL .tkse-r').forEach(r=>{const s=TKSE.stages[+r.dataset.i];if(!s)return;r.querySelectorAll('[data-f]').forEach(x=>{s[x.dataset.f]=x.value})});
 document.querySelectorAll('.tkse-a').forEach(r=>{const a={};r.querySelectorAll('[data-f]').forEach(x=>{if(x.value)a[x.dataset.f]=x.value.trim()});if(Object.keys(a).length)TKSE.auto[r.dataset.k]=a;else delete TKSE.auto[r.dataset.k]})};
A.tkSeTab=e=>{tkSeRead();TKSE.tab=e.dataset.t;tkSetDraw()};
A.tkSeAdd=()=>{tkSeRead();const di=TKSE.stages.findIndex(s=>s.st==='Done');TKSE.stages.splice(di<0?TKSE.stages.length:di,0,{k:nid('sg'),n:'New stage',c:'#0EA5E9',st:'Working'});tkSetDraw();setTimeout(()=>{const r=[...document.querySelectorAll('#tkseL input[data-f="n"]')].find(x=>x.value==='New stage');if(r){r.focus();r.select()}},50)};
A.tkSeMv=e=>{tkSeRead();const i=+e.dataset.i;if(i>0){const a=TKSE.stages;[a[i-1],a[i]]=[a[i],a[i-1]]}tkSetDraw()};
A.tkSeDel=e=>{tkSeRead();if(TKSE.stages.length<=2)return toast('Keep at least 2 stages');TKSE.stages.splice(+e.dataset.i,1);tkSetDraw();toast('Tasks in that stage will show in the nearest stage')};
A.tkSeReset=()=>{delete D.tkCfg[TKSE.pid];save();closeM();render();toast('Team now uses the default stages')};
A.tkSeSave=()=>{tkSeRead();const S2=TKSE.stages.map(s=>({...s,n:(s.n||'').trim()}));if(S2.some(s=>!s.n))return toast('Every stage needs a name');if(!S2.some(s=>s.st==='Done'))return toast('One stage must count as Done');if(!S2.some(s=>s.st!=='Done'))return toast('Add a stage for open tasks');
 const keys=new Set(S2.map(s=>s.k));Object.keys(TKSE.auto).forEach(k=>{if(!keys.has(k))delete TKSE.auto[k]});
 D.tkCfg=D.tkCfg||{};D.tkCfg[TKSE.pid]={stages:S2,auto:TKSE.auto};save();closeM();render();toast('Stages saved')};

/* ---- team picker: + New team, ⚙ settings ---- */
{const _p=A.tkPick2;A.tkPick2=function(){_p.apply(this,arguments);const m=document.querySelector('.tkpl');if(m&&isAdm()&&!document.querySelector('.tkpnew')){m.insertAdjacentHTML('afterend',`<div class="tkpnew"><button class="btn sec" data-a="projNew">${ic('plus')}New team</button>${S.kp&&S.kp!=='all'?`<button class="btn sec" data-a="tkSetGo">⚙ Automation</button>`:`<button class="btn sec" data-a="tkSetGo">⚙ Automation</button>`}</div>`)}}}
A.tkSetGo=()=>{closeM();setTimeout(A.tkSet,60)};
{const _pn=A.projNew;A.projNew=function(){_pn.apply(this,arguments);const m=document.querySelector('.sheet h2,.modal h2,#m h2');document.querySelectorAll('h2').forEach(x=>{if(x.textContent==='New project')x.textContent='New team'});document.querySelectorAll('label[for="pj-n"]').forEach(x=>x.textContent='Team name');const i=document.getElementById('pj-n');if(i)i.placeholder='e.g. Christmas campaign team';document.querySelectorAll('[data-a="projSave"]').forEach(b=>b.textContent='Create team')}}

/* ---- put it into the page ---- */
{const _h=tkHeadHTML;tkHeadHTML=function(sel){let o=_h.apply(this,arguments);const on=!!tkdRange(),n=on?tkScope().length:0;
 const b=`<button class="btn sm sec cmdb ${on?'on':''}" data-a="tkDt">📅 ${h(tkdLabel())}${on?` <em>${n}</em>`:''} ▾</button>${on?'<button class="cmdx" data-a="tkDtClear" aria-label="Show all time">✕</button>':''}`;
 o=o.replace('<span class="sp"></span>','<span class="sp"></span>'+b);
 if(isAdm())o=o.replace('<div class="tkhs">',`<button class="tkhg" data-a="tkMenu" title="Settings">⚙</button><div class="tkhs">`);
 return o}}
{const _v=V.tasks;V.tasks=function(){const o=_v.apply(this,arguments);if(isMob())return o;const v=tkView();if(v!=='board'&&v!=='list')return o;
 const t=document.createElement('template');t.innerHTML=o;const row=t.content.querySelector('.tkrow');if(!row)return o;while(row.nextSibling)row.nextSibling.remove();return t.innerHTML+(v==='board'?tkBoard():tkList())}}

document.head.insertAdjacentHTML('beforeend',`<style>
.tkb{display:flex!important;gap:12px;overflow-x:auto;align-items:flex-start;padding-bottom:8px}.tkb .kcol{flex:1 0 264px;min-width:0;max-width:380px}.tkb .kc b{font-size:13.5px}.tkb .kd{flex-wrap:wrap;row-gap:4px}
.tkaddst{flex:0 0 150px;min-height:120px;border:2px dashed #D0D5DD;border-radius:16px;background:none;color:#667085;font:inherit;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer}.tkaddst:hover{border-color:#24408E;color:#24408E}.tkaddst svg{width:20px;height:20px}
.tkhg{width:48px;height:48px;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;font-size:18px;cursor:pointer;flex:none}.tkhg:hover{background:rgba(255,255,255,.16)}
.tkpnew{display:flex;gap:8px;margin-top:12px;border-top:1px solid var(--line);padding-top:12px}.tkpnew .btn{flex:1}
/* compact list */
.tkl{background:#fff;border:1px solid var(--line);border-radius:16px;overflow:auto}
.tkl table{width:100%;border-collapse:collapse;font-size:13px}.tkl th{position:sticky;top:0;background:#F8FAFC;text-align:left;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:#667085;padding:9px 12px;border-bottom:1px solid var(--line);white-space:nowrap}
.tkl td{padding:6px 12px;border-bottom:1px solid #F0F2F5;white-space:nowrap;vertical-align:middle}.tkl tr[data-a]{cursor:pointer}.tkl tr[data-a]:hover td{background:#FAFBFD}
.tkl tr[data-a] td:first-child{box-shadow:inset 3px 0 0 var(--sc)}
.tkl-t b{font-weight:600;color:#101828;max-width:380px;display:inline-block;overflow:hidden;text-overflow:ellipsis;vertical-align:middle}.tkl-t em{font-style:normal;font-size:10.5px;font-weight:700;color:#475467;background:#F2F4F7;border-radius:6px;padding:1px 6px;margin-left:6px}
.tkl-p{display:inline-flex;align-items:center;gap:6px}.tkl-p .av{width:22px!important;height:22px!important;font-size:9px!important}
.tkl td.bad{color:#C0392B;font-weight:700}.tkl-hi{color:#C0392B;font-weight:700;font-size:12px}
.tkl-s{margin:0!important;min-height:30px!important;padding:2px 26px 2px 8px!important;font-size:12.5px!important;border-radius:8px!important;width:auto!important;font-weight:600}
.tkl-b{font-size:12px;font-weight:700}
.tkl-g td{background:#F8FAFC;font-size:11.5px;font-weight:800;color:#344054;text-transform:uppercase;letter-spacing:.04em;padding:7px 12px}.tkl-g i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:7px}.tkl-g span{color:#98A2B3;margin-left:4px}
/* settings sheet */
.tkse-tb{display:flex;gap:4px;background:#F2F4F7;border-radius:12px;padding:4px;margin:10px 0 12px}.tkse-tb button{flex:1;border:0;background:none;border-radius:9px;padding:8px;font:inherit;font-weight:700;color:#475467;cursor:pointer}.tkse-tb button.on{background:#fff;color:#1B2A6B;box-shadow:0 1px 3px rgba(16,24,40,.1)}
.tkse-h,.tkse-r{display:grid;grid-template-columns:40px minmax(0,1fr) 120px 34px 34px;gap:6px;align-items:center}.tkse-h{font-size:11px;font-weight:700;color:#667085;text-transform:uppercase;margin-bottom:4px}.tkse-h span:last-child{grid-column:span 3}
.tkse-r{margin-bottom:6px}.tkse-r input,.tkse-r select{margin:0!important;min-height:40px}.tkse-r input[type=color]{padding:2px!important;width:40px;height:40px;border-radius:10px}.tkse-r .ib{width:34px;height:40px;border:1px solid var(--line);border-radius:10px;background:#fff;cursor:pointer}.tkse-r .ib:disabled{opacity:.35}
.tkse-ah2,.tkse-a{display:grid;grid-template-columns:130px 1fr 96px 1.3fr;gap:6px;align-items:center}.tkse-ah2{font-size:11px;font-weight:700;color:#667085;text-transform:uppercase;margin-bottom:4px}
.tkse-a{border-top:1px solid #F0F2F5;padding:6px 0}.tkse-ah{display:flex;align-items:center;gap:7px;min-width:0}.tkse-ah b{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tkse-ah i{width:9px;height:9px;border-radius:50%;flex:none}
.tkse-ag{display:contents}.tkse-ag label{margin:0;font-size:0}.tkse-ag select,.tkse-ag input{margin:0!important;min-height:36px;font-size:13px!important;width:100%}
.tkse{max-width:720px}
@media(max-width:1200px){.tkxh .tkhg{width:44px;height:44px}}
</style>`);
