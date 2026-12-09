/* ===================== Tasks · phone layout (same features as web, phone-first) =====================
   Header card: team picker (like the CRM company card) · search · 🔔 bell · ⚙ settings.
   Tabs: Insights · Tasks · Calendar · Timeline.
   Filter chips (one scroll row): 📁 project · 📅 date · 👤 person.
   Tasks tab = board for the phone: coloured stage chips (with counts) + task cards; stage changes inside the task.
   Insights = the web dashboard (at a glance, stages, projects, attention, scoreboard, teams) in phone cards.
   + button adds a task (project-first form). */
const MTKV=[['ins','Insights'],['tasks','Tasks'],['cal','Calendar'],['time','Timeline']];
const mtkView=()=>S.mtkv||'tasks';
A.mtkV=e=>{S.mtkv=e.dataset.t;if(S.mtkv==='cal'){S.ttab='cal'}else if(S.mtkv==='time'){S.ttab='time'}else S.ttab='proj';render();scrollTo(0,0)};
A.mtkSt=e=>{S.mtkst=e.dataset.t;render()};
function mtkHead(){const PR=myProjects(),cur=PR.find(p=>p.id===S.kp),open=tkOpenL(tkScope()).length,b=tkBellN(),v=mtkView();
 const pj=tkPj(S.tkpj),dOn=!!tkdRange(),who=S.kw&&S.kw!=='all'?S.kw:'';
 return `<div class="mtkh"><div class="mtkr1"><button class="mtkteam" data-a="tkPick2" style="--pc:${projCol(cur?cur.id:'all')}"><span class="mtkti">${h((cur?cur.n:'All').slice(0,2).toUpperCase())}</span><span class="mtktn"><b>${h(cur?cur.n:'All teams')}</b><small>${open} open task${open===1?'':'s'}</small></span><em>▾</em></button>
 <button class="mtkib ${b.late?'hot':''}" data-a="tkBell" aria-label="Reminders and updates">${sfi('bell',20)}${b.n?`<i>${b.n>99?'99+':b.n}</i>`:''}</button>${isAdm()?`<button class="mtkib" data-a="tkMenu" aria-label="Settings">⚙</button>`:''}</div>
 <div class="mtkq">${ic('search')}<input id="tkq" placeholder="Search tasks, people, tags…" value="${h(S.tkq||'')}" autocomplete="off"></div></div>
 <div class="mtktabs">${MTKV.map(([k,l])=>`<button class="${v===k?'on':''}" data-a="mtkV" data-t="${k}">${l}${k==='tasks'?` <em>${tkOpenL(tkScope()).length}</em>`:''}</button>`).join('')}</div>
 ${`<div class="mtkf"><button class="${pj?'on':''}" data-a="tkPj">📁 ${pj?h(pj.n):'All projects'}</button>${pj?'<button class="x" data-a="tkPjGo" data-t="" aria-label="All projects">✕</button>':''}
 <button class="${dOn?'on':''}" data-a="tkDt">📅 ${h(tkdLabel())}</button>${dOn?'<button class="x" data-a="tkDtClear" aria-label="All time">✕</button>':''}
 ${isAdm()?`<button class="${who?'on':''}" data-a="mtkWho">👤 ${who?h(nmF(who)):'Everyone'}</button>${who?'<button class="x" data-a="mtkWhoGo" data-k="all" aria-label="Everyone">✕</button>':''}`:''}</div>`}`}
A.mtkWho=()=>{const L=myTasks().filter(t=>(!S.kp||S.kp==='all'||t.proj===S.kp)),ppl=(()=>{const A=tkStaffKeys();return [...(A.includes('darshan')?['darshan']:[]),...A.filter(k=>k!=='darshan').sort((a,b)=>nmF(a).localeCompare(nmF(b)))]})(),n=k=>tkOpenL(L.filter(t=>tkWhoHas(t,k))).length;
 sheet(`<h2>Whose tasks?</h2><input class="tkpls" placeholder="Search a person…" oninput="const v=this.value.toLowerCase();this.nextElementSibling.querySelectorAll('button').forEach(b=>b.style.display=b.textContent.toLowerCase().includes(v)?'':'none')" style="width:100%;height:38px;border:1px solid #D0D5DD;border-radius:10px;padding:0 12px;margin:6px 0 8px;font-size:14px"><div class="tkpl"><button class="${!S.kw||S.kw==='all'?'on':''}" data-a="mtkWhoGo" data-k="all"><i style="background:#24408E"></i><b>Everyone</b><em>${tkOpenL(L).length}</em></button>${ppl.map(k=>`<button class="${S.kw===k?'on':''}" data-a="mtkWhoGo" data-k="${k}"><span style="flex:none">${av(nm(k),'s')}</span><span class="mtkwn"><b>${h(nmF(k))}</b><small>${h(((P[k]||{}).r||'').split('·')[0].trim())}</small></span><em>${n(k)}</em></button>`).join('')}</div>`)};
A.mtkWhoGo=e=>{S.kw=e.dataset.k;closeM();render()};
function mtkCard(t,ST){const s=tkStageOf(t,ST),late=t.st!=='Done'&&t.due&&t.due<TODAY,p=tkPj(t.pj),W=(t.with||[]).length;
 return `<button class="mtkc" data-a="tOpen" data-id="${t.id}" style="--c:${s.c}"><div class="mtkc1"><b>${h(t.t)}</b><span class="mtks">${h(s.n)}</span></div>
 <div class="mtkc2">${t.o?`<span class="mtkp">${av(nm(t.o),'s')}${h(nmF(t.o))}${W?` +${W}`:''}</span>`:''}${p&&!p.gen?`<span class="mtkpj">📁 ${h(p.n)}</span>`:`<span class="mtkpj">${h(projN(t.proj))}</span>`}
 <span class="mtkd ${late?'late':''}">${ic('cal')}${t.due?fmt(t.due):'No date'}${late?' · late':''}</span>${t.pri==='High'?'<span class="mtkhi">High</span>':''}</div></button>`}
function mtkTasks(){const pid=S.kp&&S.kp!=='all'&&!S.tkpj?S.kp:'all',ST=tkStages(pid),L=tkScope(),st=S.mtkst||'open';
 const cnt=k=>k==='open'?tkOpenL(L).length:k==='late'?L.filter(t=>t.st!=='Done'&&t.due&&t.due<TODAY).length:L.filter(t=>tkStageOf(t,ST).k===k).length;
 const chips=[['open','Open','#24408E'],['late','Late','#D92D20'],...ST.map(s=>[s.k,s.n,s.c])];
 let T=st==='open'?tkOpenL(L):st==='late'?L.filter(t=>t.st!=='Done'&&t.due&&t.due<TODAY):L.filter(t=>tkStageOf(t,ST).k===st);
 T=T.slice().sort((a,b)=>{const la=a.st!=='Done'&&a.due&&a.due<TODAY,lb=b.st!=='Done'&&b.due&&b.due<TODAY;return (lb-la)||String(a.due||'9').localeCompare(String(b.due||'9'))});
 return `<div class="mtkst">${chips.map(([k,l,c])=>{const n=cnt(k);return k==='late'&&!n?'':`<button class="${st===k?'on':''}" data-a="mtkSt" data-t="${k}" style="--c:${c}"><i></i>${h(l)}<b>${n}</b></button>`}).join('')}</div>
 <div class="mtkl">${T.map(t=>mtkCard(t,ST)).join('')||`<div class="mtke">${st==='open'?'No open tasks here 🎉':'Nothing in this stage'}</div>`}</div>`}
{const _v=V.tasks;V.tasks=function(){if(!isMob())return _v.apply(this,arguments);const v=mtkView();let body='';
 if(v==='ins')body=tkDash();else if(v==='tasks')body=mtkTasks();
 else{S.ttab=v==='cal'?'cal':'time';S.mtw=S.kw&&S.kw!=='all'?S.kw:'all';S.mtp=S.kp&&S.kp!=='all'&&!S.tkpj?S.kp:'';const o=_v.apply(this,arguments),t=document.createElement('template');t.innerHTML=o;t.content.querySelectorAll('.mtt,.tkrem,.tkband,.mtfab,.tcrumb,.thd,nav.tsec,.mfl').forEach(x=>x.remove());body=t.innerHTML}
 return `<div class="mtk" data-v="${v}">${mtkHead()}${body}</div><button class="mtkfab" data-a="tNew" aria-label="Add task">${ic('plus')}<span>Task</span></button>`}}
/* keep focus while typing in the phone search too (handled by tkcrm's #tkq listener) */
document.head.insertAdjacentHTML('beforeend',`<style>
@media(max-width:820px){
 .mtk{padding-bottom:calc(120px + env(safe-area-inset-bottom))}
 .mtkh{display:flex;flex-direction:column;gap:8px;margin:2px 0 10px}
 .mtkr1{display:flex;gap:8px;align-items:stretch}
 .mtkteam{flex:1;min-width:0;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid var(--line);border-left:4px solid var(--pc);border-radius:14px;padding:8px 12px 8px 8px;font:inherit;text-align:left;cursor:pointer;box-shadow:0 1px 2px rgba(16,24,40,.04)}
 .mtkti{width:38px;height:38px;border-radius:11px;background:var(--pc);color:#fff;display:grid;place-items:center;font-weight:800;font-size:12.5px;flex:none}
 .mtktn{flex:1;min-width:0;display:flex;flex-direction:column}.mtktn b{font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#101828}.mtktn small{font-size:12px;color:var(--mut)}.mtkteam em{font-style:normal;color:#667085}
 .mtkib{position:relative;width:54px;flex:none;border:1px solid var(--line);background:#fff;border-radius:14px;display:grid;place-items:center;font-size:19px;color:#1B2A6B;cursor:pointer}.mtkib svg{width:21px;height:21px}
 .mtkib i{position:absolute;top:-5px;right:-5px;min-width:20px;height:20px;border-radius:10px;background:#F79009;color:#fff;font:800 11px Inter,sans-serif;font-style:normal;display:grid;place-items:center;padding:0 5px;border:2px solid #fff}.mtkib.hot i{background:#D92D20}
 .mtkq{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid var(--line);border-radius:14px;padding:0 12px}.mtkq svg{width:17px;height:17px;color:#667085;flex:none}.mtkq input{border:0!important;box-shadow:none!important;margin:0!important;min-height:44px;padding:0!important;font-size:15px!important;background:none!important;flex:1;min-width:0}
 .mtktabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2px;background:#E9EEF8;border-radius:14px;padding:4px;margin-bottom:10px}
 .mtktabs button{border:0;background:none;border-radius:10px;padding:9px 2px;font:inherit;font-size:13.5px;font-weight:700;color:#475467;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mtktabs button.on{background:#fff;color:#1B2A6B;box-shadow:0 1px 3px rgba(16,24,40,.1)}
 .mtktabs em{font-style:normal;font-size:11px;background:#1B2A6B;color:#fff;border-radius:999px;padding:0 6px;margin-left:2px}.mtktabs button:not(.on) em{background:#C9D3E6;color:#344054}
 .mtkf{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -14px 10px;padding:0 14px}.mtkf::-webkit-scrollbar{display:none}
 .mtkf button{flex:none;border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 12px;font:inherit;font-size:13px;font-weight:700;color:#344054;white-space:nowrap;cursor:pointer;max-width:200px;overflow:hidden;text-overflow:ellipsis}
 .mtkf button.on{background:#EEF3FF;border-color:#24408E;color:#1B2A6B}.mtkf button.x{padding:7px 10px;margin-left:-4px;color:#667085}
 .mtkst{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -14px 10px;padding:0 14px}.mtkst::-webkit-scrollbar{display:none}
 .mtkst button{flex:none;display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 11px;font:inherit;font-size:13px;font-weight:700;color:#344054;white-space:nowrap;cursor:pointer}
 .mtkst i{width:8px;height:8px;border-radius:50%;background:var(--c)}.mtkst b{font-size:11.5px;background:#F2F4F7;border-radius:999px;padding:0 7px;color:#475467}
 .mtkst button.on{background:var(--c);border-color:var(--c);color:#fff}.mtkst button.on i{background:#fff}.mtkst button.on b{background:rgba(255,255,255,.25);color:#fff}
 .mtkl{display:flex;flex-direction:column;gap:8px}
 .mtkc{display:block;width:100%;text-align:left;font:inherit;background:#fff;border:1px solid #E6EAF2;border-left:4px solid var(--c);border-radius:14px;padding:11px 12px;cursor:pointer;box-shadow:0 1px 3px rgba(15,23,42,.04)}
 .mtkc1{display:flex;gap:8px;align-items:flex-start}.mtkc1 b{flex:1;min-width:0;font-size:15px;line-height:1.3;color:#101828}
 .mtks{flex:none;font-size:11px;font-weight:800;color:var(--c);background:color-mix(in srgb,var(--c) 12%,#fff);border-radius:6px;padding:2px 7px;margin-top:1px}
 .mtkc2{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-top:7px;font-size:12.5px;color:#475467}
 .mtkp{display:inline-flex;align-items:center;gap:5px;font-weight:600;color:#344054}.mtkp .av{width:20px!important;height:20px!important;font-size:8.5px!important}
 .mtkpj{max-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#24408E;font-weight:600}
 .mtkd{display:inline-flex;align-items:center;gap:4px}.mtkd svg{width:13px;height:13px}.mtkd.late{color:#C0392B;font-weight:700}.mtkhi{color:#C0392B;font-weight:800;font-size:11.5px}
 .mtke{text-align:center;color:var(--mut);padding:30px 10px;background:#fff;border:1px dashed var(--line);border-radius:14px}
 .mtkfab{position:fixed;right:14px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:40;display:flex;align-items:center;gap:6px;border:0;border-radius:16px;background:#24408E;color:#fff;font:inherit;font-weight:800;font-size:15px;padding:13px 18px;box-shadow:0 10px 24px rgba(36,64,142,.35);cursor:pointer}.mtkfab svg{width:18px;height:18px}
 /* insights on phone */
 .mtk .cdgrid{display:flex!important;flex-direction:column;gap:10px}.mtk .cdc{padding:12px!important;border-radius:16px}
 .mtk .cdk.tk6{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important}.mtk .cdk.tk6>div{padding:8px 9px!important}.mtk .cdk.tk6 b{font-size:20px!important}.mtk .cdk.tk6 span{font-size:11.5px}.mtk .cdk.tk6 small{display:none}
 .mtk .cdtw{overflow-x:auto;margin:0 -12px;padding:0 12px}.mtk .cdtt{min-width:520px;font-size:12.5px}.mtk .tksb{min-width:640px}
 .mtk .cdh{flex-wrap:wrap}.mtk .cdh .xs{width:100%;margin:2px 0 0!important}
 .mtk .tkdl{padding:9px 0}.mtk .tkdd{width:48px;font-size:11.5px}
}
@media(max-width:360px){.mtktabs button{font-size:12.5px}.mtkib{width:46px}.mtkc1 b{font-size:14px}}
</style>`);

/* 9 Dec: name on top, job title below (long titles no longer run over the name) */
document.head.insertAdjacentHTML('beforeend','<style>.tkpl .mtkwn{display:flex;flex-direction:column;align-items:flex-start;flex:1;min-width:0;text-align:left;gap:1px}.tkpl .mtkwn b{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tkpl .mtkwn small{margin:0!important;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px}.tkpl button em{flex:none;margin-left:auto}</style>');
