/* ===================== Tasks · team-first new-task form, team/project/stage inside the task, slim "+ stage" =====================
   New task: Team (and Project) come first. Inside a team (e.g. SMM) the task goes straight to that team and
   "Who?" lists only that team's people. From All teams you pick the team first, then the person.
   Task window: a "Team · Project · Stage" row so a task can be moved without right-click.
   Board: "Add stage" is a slim + strip at the end of the columns, not a whole column. */
const tkTeamPeople=pid=>{const p=(D.projects||[]).find(x=>x.id===pid);if(!p)return typeof assignable==='function'?assignable():STAFF;
 let L=[...new Set(p.m||[])].filter(k=>P[k]);if(!isAdm()&&typeof assignable==='function'){const a=assignable();L=L.filter(k=>a.includes(k)||k===S.me)}return L.length?L:[S.me]};
const tkWhoChips=(pid,cur)=>{const L=tkTeamPeople(pid),o=L.includes(cur)?cur:(L.find(k=>!['darshan','nameera'].includes(k))||L[0]);return [`<div class="chips wrap2" id="nwho" data-multi="1">${L.map(k=>`<button type="button" data-a="pick" data-k="${k}" class="${k===o?'on':''}" aria-pressed="${k===o}">${h(nmF(k))}</button>`).join('')}</div>`,o]};
{const _tf=taskForm;taskForm=function(d){d=d||{};let o=_tf.apply(this,arguments);const PR=myProjects(),pj=d.pj&&tkPj(d.pj),team=(pj&&pj.team)||d.proj||(S.kp&&S.kp!=='all'?S.kp:''),fixed=!!team&&!d.pickTeam;
 // drop the old Team / Project selects that sat lower in the form
 o=o.replace(/<label for="npj">[^<]*<\/label><select id="npj">[\s\S]*?<\/select>/,'').replace(/<label for="npp">[^<]*<\/label><select id="npp">[\s\S]*?<\/select>/,'');
 const tp=team||'',PJ=tkPjOf(tp||'all').filter(p=>!tp||tkPjIn(p,tp)),curPj=d.pj||(S.tkpj&&tkPj(S.tkpj)&&tkPj(S.tkpj).team===tp?S.tkpj:'');
 const teamUI=fixed?`<div class="tkft"><span class="tkftc" style="--pc:${projCol(tp)}"><i></i>${h(projN(tp))}</span><span class="xs mut">Goes to this team</span><button type="button" class="lnk" data-a="tkfTeam">Change</button><select id="npj" hidden>${PR.map(p=>`<option value="${p.id}" ${p.id===tp?'selected':''}>${h(p.n)}</option>`).join('')}</select></div>`
  :`<label for="npj">Team</label><select id="npj" data-ch="tkfteam"><option value="" disabled ${tp?'':'selected'}>Pick a team</option>${PR.map(p=>`<option value="${p.id}" ${p.id===tp?'selected':''}>${h(p.n)}</option>`).join('')}</select>`;
 const pjUI=`<div id="tkfpj">${tkfPjSel(tp,curPj)}</div>`;
 const [who,o1]=tkWhoChips(tp,d.o);
 o=o.replace(/<label>Who\?<\/label><div class="chips wrap2" id="nwho"[\s\S]*?<\/div><input type="hidden" id="no" value="[^"]*">/,`${teamUI}${pjUI}<label>Who?</label><div id="tkfwho">${who}</div><input type="hidden" id="no" value="${o1}">`);
 return o}}
function tkfPjSel(tp,cur){const L=tkPjOf(tp||'all').filter(p=>!tp||tkPjIn(p,tp));if(!L.length)return '';return `<label for="npp">Project <span class="xs mut">(optional)</span></label><select id="npp"><option value="">— No project —</option>${L.map(p=>`<option value="${p.id}" ${cur===p.id?'selected':''}>${tp?'':h(projN(p.team))+' · '}${h(p.n)}</option>`).join('')}</select>`}
A.tkfTeam=()=>{const s=document.getElementById('npj'),box=document.querySelector('.tkft');if(!s||!box)return;s.hidden=false;s.dataset.ch='tkfteam';box.replaceWith(Object.assign(document.createElement('div'),{innerHTML:'<label for="npj">Team</label>'}).firstChild);const l=document.querySelector('label[for="npj"]');l&&l.after(s)};
document.addEventListener('change',e=>{if(e.target&&e.target.dataset&&e.target.dataset.ch==='tkfteam'){const tp=e.target.value,w=document.getElementById('tkfwho'),pj=document.getElementById('tkfpj'),no=document.getElementById('no');if(w){const [c,o]=tkWhoChips(tp,no&&no.value);w.innerHTML=c;if(no)no.value=o}if(pj)pj.innerHTML=tkfPjSel(tp,'')}});
{const _c=A.tCreate;A.tCreate=function(e){const s=document.getElementById('npj');if(s&&!s.value)return toast('Pick a team');return _c.apply(this,arguments)}}

/* task window: Team · Project · Stage */
{const _w=tkWin;tkWin=function(t){const o=_w.apply(this,arguments);const can=isAdm()||t.by===S.me||t.o===S.me,PR=(D.projects||[]),ST=tkStages(t.proj),s=tkStageOf(t,ST),PJ=tkPjOf(t.proj).filter(p=>p.team===t.proj);
 const row=`<div class="tkwhere"><label><span>Team</span><select data-ch="tkwT" data-id="${t.id}" ${isAdm()||t.by===S.me?'':'disabled'}>${PR.map(p=>`<option value="${p.id}" ${p.id===t.proj?'selected':''}>${h(p.n)}</option>`).join('')}</select></label>
 <label><span>Project</span><select data-ch="tkwP" data-id="${t.id}" ${can?'':'disabled'}><option value="">— None —</option>${PJ.map(p=>`<option value="${p.id}" ${p.id===t.pj?'selected':''}>${h(p.n)}</option>`).join('')}</select></label>
 <label><span>Stage</span><select data-ch="tkwS" data-id="${t.id}" ${can?'':'disabled'} style="--sc:${s.c}">${ST.map(x=>`<option value="${x.k}" ${x.k===s.k?'selected':''}>${h(x.n)}</option>`).join('')}</select></label></div>`;
 return o.replace(/(<div class="tkwho">[\s\S]*?<\/div>)(\s*<div class="tkst">)/,`$1${row}$2`)}}
document.addEventListener('change',e=>{const x=e.target,d=x&&x.dataset;if(!d||!['tkwT','tkwP','tkwS'].includes(d.ch))return;const t=D.tasks.find(y=>y.id===d.id);if(!t)return;
 const re=()=>{try{tkRe(t)}catch(_){}};
 if(d.ch==='tkwT'){const from=projN(t.proj);t.proj=x.value;if(t.pj&&(tkPj(t.pj)||{}).team!==t.proj)delete t.pj;try{tkLog(t,{k:'ev',e:'own',t:'Moved from '+from+' to '+projN(t.proj)})}catch(_){}save();re();render();toast('Moved to '+projN(t.proj))}
 else if(d.ch==='tkwP'){const fp=t.pj&&tkPj(t.pj);if(x.value)t.pj=x.value;else delete t.pj;try{tkLog(t,{k:'ev',e:'own',t:'Project: '+(fp?fp.n:'—')+' → '+(tkPj(t.pj)?tkPj(t.pj).n:'—')})}catch(_){}save();re();render();toast(x.value?'Added to '+tkPj(x.value).n:'Removed from project')}
 else{const keepOpen=t.id;tkMoveTo(t.id,x.value);const w=document.querySelector('.tkw');if(w)re()}});

/* slim + stage */
{const _b=tkBoard;tkBoard=function(){return _b.apply(this,arguments).replace(/<button class="tkaddst"[^>]*>[\s\S]*?<\/button>/,isAdm()?`<button class="tkaddst2" data-a="tkSet" title="Add or edit stages" aria-label="Add stage">${ic('plus')}</button>`:'')}}

document.head.insertAdjacentHTML('beforeend',`<style>
.tkft{display:flex;align-items:center;gap:10px;background:#F5F8FF;border:1px solid #DCE5FB;border-radius:12px;padding:9px 12px;margin:12px 0 4px}.tkftc{display:inline-flex;align-items:center;gap:7px;font-weight:800;color:#1B2A6B}.tkftc i{width:10px;height:10px;border-radius:50%;background:var(--pc)}.tkft .lnk{margin-left:auto}
.tkwhere{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0 2px}.tkwhere label{margin:0;display:flex;flex-direction:column;gap:3px;font-size:11px;font-weight:700;color:#667085;text-transform:uppercase;letter-spacing:.03em}
.tkwhere select{margin:0!important;min-height:36px!important;font-size:13px!important;padding:4px 26px 4px 10px!important;border-radius:10px!important;text-transform:none;letter-spacing:0;font-weight:600;color:#101828}.tkwhere select[data-ch=tkwS]{box-shadow:inset 3px 0 0 var(--sc)}
@media(max-width:480px){.tkwhere{grid-template-columns:1fr 1fr}.tkwhere label:first-child{grid-column:1/-1}}
.tkaddst2{flex:0 0 36px;align-self:stretch;min-height:120px;border:1.5px dashed #D0D5DD;border-radius:12px;background:none;color:#98A2B3;display:grid;place-items:center;cursor:pointer;padding:0}.tkaddst2:hover{border-color:#24408E;color:#24408E;background:#F5F8FF}.tkaddst2 svg{width:16px;height:16px}
</style>`);
/* board: same coloured stage title bars as the CRM */
{const _b=tkBoard;tkBoard=function(){return _b.apply(this,arguments).replace(/<div class="kcol" data-kcol="sg:([^"]+)"><div class="kh"><i style="background:([^"]+)"><\/i>/g,'<div class="kcol" data-kcol="sg:$1" style="--c:$2"><div class="kh"><i style="background:$2"></i>')}}
document.head.insertAdjacentHTML('beforeend',`<style>
.tkb .kcol{background:linear-gradient(180deg,color-mix(in srgb,var(--c) 7%,#fff),#F7F9FC 120px)!important;border:1px solid color-mix(in srgb,var(--c) 18%,#E5E9F2)!important;border-radius:16px!important;padding:8px!important}
.tkb .kh{background:linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 70%,#fff))!important;color:#fff!important;border-radius:12px!important;padding:10px 12px!important;margin:-2px -2px 10px!important;box-shadow:0 6px 14px color-mix(in srgb,var(--c) 28%,transparent);display:flex;align-items:center;gap:8px}
.tkb .kh i{display:none!important}.tkb .kh b{color:#fff!important;font:800 13px Inter,sans-serif!important;letter-spacing:.02em;text-transform:uppercase;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tkb .kh span{background:rgba(255,255,255,.25)!important;color:#fff!important;font-weight:800!important;border-radius:999px!important;min-width:24px;text-align:center;padding:1px 8px!important}
.tkb .kc{border-radius:14px!important;border:1px solid #E6EAF2!important;border-left:4px solid var(--kc)!important;box-shadow:0 2px 8px rgba(15,23,42,.05)!important;transition:transform .12s,box-shadow .12s}.tkb .kc:hover{transform:translateY(-1px);box-shadow:0 10px 20px rgba(15,23,42,.10)!important}
.tkb .kempty{border:1.5px dashed color-mix(in srgb,var(--c) 35%,#D0D5DD);border-radius:12px;color:color-mix(in srgb,var(--c) 70%,#667085)}
</style>`);
