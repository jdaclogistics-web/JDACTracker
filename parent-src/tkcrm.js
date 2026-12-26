/* ===================== Tasks (web) · same layout as the CRM =====================
   Header (like the CRM company bar): team picker + search across tasks.
   One row: views — Dashboard · Board · List · Calendar · Timeline · Scoreboard · Forms — then person filter, + Project, + Add task.
   Teams are to Tasks what company CRMs are to the CRM: pick one team or All teams; every view follows it.
   Dashboard (new): open / due today / overdue / stuck / review / done, status bar, needs attention, people, teams, upcoming. */
Object.assign(I,{grid:I.grid||'<rect x="3" y="3" width="7" height="18" rx="1.5"/><rect x="14" y="3" width="7" height="11" rx="1.5"/>',tklist:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',chart:I.chart||'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>'});
const TKV=[['dash','Dashboard','chart'],['board','Board','grid'],['list','List','t_list'],['cal','Calendar','cal'],['time','Timeline','clock'],['score','Scoreboard','star'],['forms','Forms','doc']];
const tkView=()=>{if(S.tkview)return S.tkview;const t=S.ttab||'proj';return t==='proj'?(S.kv==='list'?'list':'board'):t};
A.tkV=e=>{const v=e.dataset.t;S.tkview=v;if(v==='board'){S.ttab='proj';S.kv='kanban'}else if(v==='list'){S.ttab='proj';S.kv='list'}else if(v!=='dash')S.ttab=v;render();scrollTo(0,0)};
{const _t=A.ttab;A.ttab=function(e){S.tkview=null;return _t.apply(this,arguments)}}{const _k=A.kv;A.kv=function(e){S.tkview=null;return _k.apply(this,arguments)}}
/* search */
{const _m=myTasks;myTasks=function(){const L=_m.apply(this,arguments),q=(S.v==='tasks'&&S.tkq||'').trim().toLowerCase();if(!q)return L;return L.filter(t=>[t.t,t.desc,(t.tags||[]).join(' '),t.o&&nmF(t.o),t.by&&nmF(t.by),((D.projects||[]).find(p=>p.id===t.proj)||{}).n].join(' ').toLowerCase().includes(q))}}
document.addEventListener('input',e=>{if(e.target.id==='tkq'){S.tkq=e.target.value;const p=e.target.selectionStart;render();const i=document.getElementById('tkq');if(i){i.focus();i.setSelectionRange(p,p)}}});
const tkDone=t=>t.st==='Done',tkOpenL=L=>L.filter(t=>!tkDone(t));
const tkScope=()=>{let L=myTasks();if(S.kp&&S.kp!=='all'&&!S.tkpj)L=L.filter(t=>t.proj===S.kp);if(S.kw&&S.kw!=='all')L=L.filter(t=>tkWhoHas(t,S.kw));return L};
/* header + view row */
function tkHeadHTML(selHTML){const PR=typeof myProjects==='function'?myProjects():(D.projects||[]),cur=PR.find(p=>p.id===S.kp),all=myTasks(),
 open=tkOpenL(all.filter(t=>!cur||t.proj===cur.id)).length,mem=cur?(cur.m||cur.mem||[]).length:0,col=projCol(cur?cur.id:'all'),v=tkView(),myTn=!cur&&!isAdm()&&PR.length?(PR.length===1?PR[0].n:PR.map(p=>p.n).join(' · ')):'';
 return `<div class="tkxh"><button class="tkhp" data-a="tkPick2" style="--pc:${col}"><span class="tkht">${h((cur?cur.n:myTn?PR[0].n:'All').slice(0,2).toUpperCase())}</span><span class="tkhn"><b>${h(cur?cur.n:myTn||'All teams')}</b><small>${cur?mem+' member'+(mem===1?'':'s')+' · ':''}${open} open task${open===1?'':'s'}</small></span><em>▾</em></button>
 <div class="tkhs">${ic('search')}<input id="tkq" placeholder="Search tasks — title, person, tag, team…" value="${h(S.tkq||'')}" autocomplete="off"></div></div>
 <div class="tkrow"><div class="tkvs" role="tablist">${TKV.filter(([k])=>k!=='forms'||!isZen()).map(([k,l,i])=>`<button class="${v===k?'on':''}" data-a="tkV" data-t="${k}" role="tab" title="${l}">${ic(i)||''}<span>${l}</span></button>`).join('')}</div><span class="sp"></span>
 ${selHTML||''}<button class="btn sm" data-a="tNew">${ic('plus')}Add task</button><button class="btn sm sec tkrec" data-a="tbOpen" title="Recovery">🗑</button></div>`}
/* team picker shows only the main teams, in this order (5 Dec 2026) */
const TK_MAIN=[/^directors?(\s*team)?$/i,/^admin/i,/^(smm|social media|marketing)/i,/^accounts?\b/i,/^warehouse/i,/^(hr|human resources?)(\s*team)?$/i,/^(it\b|it team|xenmag)/i,/^(operation|ops)/i,/^cse/i,/^alliances?/i];
const tkMainTeams=PR=>{const out=[];TK_MAIN.forEach(rx=>{const p=PR.find(x=>rx.test(String(x.n||'').trim())&&!out.includes(x));if(p)out.push(p)});return out};
A.tkPick2=()=>{const PR0=typeof myProjects==='function'?myProjects():(D.projects||[]),PR=isAdm()?tkMainTeams(PR0).concat(PR0.filter(p=>p.id===S.kp&&!tkMainTeams(PR0).includes(p))):PR0,all=myTasks(),n=id=>tkOpenL(all.filter(t=>id==='all'||t.proj===id)).length;
 sheet(`<h2>Teams</h2><div class="tkpl">${[{id:'all',n:'All teams'},...PR].map(p=>`<button class="${(S.kp||'all')===p.id?'on':''}" data-a="tkPickGo2" data-t="${p.id}" style="--pc:${projCol(p.id)}"><i></i><b>${h(p.n)}</b><small>${p.id==='all'?'':(p.m||p.mem||[]).length+' members'}</small><em>${n(p.id)}</em></button>`).join('')}</div>
 ${isAdm()&&PR0.some(p=>!PR.includes(p))?`<details class="tkpo"><summary>Other teams (${PR0.filter(p=>!PR.includes(p)).length}) · old and demo tasks</summary><div class="tkpl">${PR0.filter(p=>!PR.includes(p)).map(p=>`<button data-a="tkPickGo2" data-t="${p.id}" style="--pc:${projCol(p.id)}"><i></i><b>${h(p.n)}</b><small>${(p.m||p.mem||[]).length} members</small><em>${n(p.id)}</em></button>`).join('')}</div></details>`:''}
 ${S.kp&&S.kp!=='all'&&isAdm()?`<button class="btn sec w" style="margin-top:12px" data-a="projMem" data-id="${S.kp}">👥 Manage members of ${h((PR.find(p=>p.id===S.kp)||{}).n||'')}</button>`:''}`)};
A.tkPickGo2=e=>{closeM();A.kp({dataset:{t:e.dataset.t}})};
/* dashboard view */
function tkDash(){const L=tkScope(),O=tkOpenL(L),wk=addD(TODAY,-6),wk2=addD(TODAY,7);
 const due=O.filter(t=>t.due===TODAY),late=O.filter(t=>t.due&&t.due<TODAY),stuck=O.filter(t=>t.st==='Stuck'),rev=O.filter(t=>/review|approval/i.test(t.st)||t.appr==='pending'),done=L.filter(tkDone),doneWk=done.filter(t=>String(t.doneAt||'').slice(0,10)>=wk);
 const K=[[O.length,'Open tasks',L.length+' in total','#2F6BE0'],[due.length,'Due today','','#B8860B'],[late.length,'Overdue',late.length?'need action':'all on time','#C0392B'],[stuck.length,'Stuck','','#E8772E'],[rev.length,'Waiting review','','#7A2E8E'],[done.length,'Completed',doneWk.length+' this week','#1F9D55']];
 const SC={'To do':'#98A2B3','Planning':'#2F6BE0','Working':'#0B6E8A','Stuck':'#C0392B','Review':'#7A2E8E','Done':'#1F9D55'},COLS=tkStages(S.kp&&S.kp!=='all'?S.kp:'all').map(x=>[x.k,x.n,x.c]),ST=COLS.map(c=>c[1]),CC=Object.fromEntries(COLS.map(c=>[c[1],c[2]])),sc=n=>{const k=(COLS.find(c=>c[1]===n)||[])[0];return L.filter(t=>tkStageOf(t).k===k).length},tot=Math.max(1,L.length);
 const row=t=>`<button class="tkdl" data-a="tOpen" data-id="${t.id}"><span class="tkdd ${t.due&&t.due<TODAY&&!tkDone(t)?'late':''}">${t.due?fmt(t.due):'—'}</span><span class="tkdt"><b>${h(t.t)}</b><small>${h(((D.projects||[]).find(p=>p.id===t.proj)||{}).n||'')} · ${h(t.o?nmF(t.o):'Unassigned')}</small></span><span class="tkds" style="--c:${SC[t.st]||'#667085'}">${h(t.st)}</span></button>`;
 const ppl=[...new Set(L.map(t=>t.o).filter(Boolean))].filter(k=>P[k]).map(k=>{const my=L.filter(t=>t.o===k),mo=tkOpenL(my);return {k,o:mo.length,d:mo.filter(t=>t.due===TODAY).length,l:mo.filter(t=>t.due&&t.due<TODAY).length,s:mo.filter(t=>t.st==='Stuck').length,dn:my.filter(tkDone).length,n:my.length}}).sort((a,b)=>b.l-a.l||b.o-a.o);
 const PR=(typeof myProjects==='function'?myProjects():(D.projects||[])),teams=(!S.kp||S.kp==='all')?PR.map(p=>{const my=L.filter(t=>t.proj===p.id),mo=tkOpenL(my);return {p,o:mo.length,l:mo.filter(t=>t.due&&t.due<TODAY).length,dn:my.filter(tkDone).length,n:my.length}}).filter(x=>x.n):[];
 const up=O.filter(t=>t.due&&t.due>=TODAY&&t.due<=wk2).sort((a,b)=>a.due.localeCompare(b.due));
 const card=(c,t,b)=>`<div class="cdc ${c}"><div class="cdh"><b>${t}</b></div>${b}</div>`;
 return `<div class="cdw tkdash"><div class="cdgrid">
 ${card('kpi','At a glance',`<div class="cdk tk6">${K.map(([v,l,s,c])=>`<div style="--c:${c}"><b>${v}</b><span>${l}</span><small>${s}</small></div>`).join('')}</div>`)}
 ${card('kpi','Where tasks are now',`<div class="tkbar">${ST.map(s=>sc(s)?`<i style="width:${sc(s)/tot*100}%;background:${CC[s]}" title="${s} ${sc(s)}"></i>`:'').join('')}</div><div class="tkleg">${ST.map(s=>`<span><i style="background:${CC[s]}"></i>${s} <b>${sc(s)}</b></span>`).join('')}</div>`)}
 ${card('attn','Needs attention',[...late,...stuck.filter(t=>!late.includes(t)),...due.filter(t=>!late.includes(t))].slice(0,8).map(row).join('')||'<div class="xs mut">Nothing overdue, stuck or due today 🎉</div>')}
 ${card('up','Coming up · next 7 days',up.slice(0,8).map(row).join('')||'<div class="xs mut">Nothing due in the next 7 days</div>')}
 ${card('team','People',`<div class="cdtw"><table class="cdtt"><thead><tr><th>Person</th><th>Open</th><th>Due today</th><th>Overdue</th><th>Stuck</th><th>Done</th><th>Progress</th></tr></thead><tbody>${ppl.map(r=>`<tr><td><b>${h(nmF(r.k))}</b></td><td>${r.o}</td><td>${r.d}</td><td class="${r.l?'bad':''}">${r.l}</td><td class="${r.s?'bad':''}">${r.s}</td><td>${r.dn}</td><td><div class="tkpg"><i style="width:${r.n?r.dn/r.n*100:0}%"></i></div></td></tr>`).join('')||'<tr><td colspan="7" class="mut">No tasks</td></tr>'}</tbody></table></div>`)}
 ${teams.length?card('team','Teams',`<div class="cdtw"><table class="cdtt"><thead><tr><th>Team</th><th>Open</th><th>Overdue</th><th>Done</th><th>Progress</th></tr></thead><tbody>${teams.map(r=>`<tr><td><button class="lnk" data-a="tkPickGo2" data-t="${r.p.id}"><i class="tkdot" style="background:${projCol(r.p.id)}"></i>${h(r.p.n)}</button></td><td>${r.o}</td><td class="${r.l?'bad':''}">${r.l}</td><td>${r.dn}</td><td><div class="tkpg"><i style="width:${r.dn/r.n*100}%"></i></div></td></tr>`).join('')}</tbody></table></div>`):''}
 </div></div>`}
/* assemble the page */
{const _v=V.tasks;V.tasks=function(){if(isMob()||isZen&&isZen()&&false)return _v.apply(this,arguments);const v=tkView();if(v==='dash'){S.ttab='proj'}
 const o=_v.apply(this,arguments),t=document.createElement('template');t.innerHTML=o;const c=t.content;
 const sel=c.querySelector('.ktool select#kw');const selH=sel?sel.outerHTML:'';
 c.querySelectorAll('.thd,.tsec,.tteam,.pjmem,.tcrumb,.ttabs').forEach(x=>x.remove());[...c.children].forEach(x=>{if(x.classList&&x.classList.contains('kchips'))x.remove()});c.querySelectorAll('.ktool').forEach(x=>x.remove());
 const band=c.querySelector('.tkband'),bandH=band?band.outerHTML:'';if(band)band.remove();
 const body=v==='dash'?tkDash():t.innerHTML;return bandH+tkHeadHTML(selH)+body}}
document.head.insertAdjacentHTML('beforeend',`<style>
.tkxh{display:flex;gap:12px;align-items:center;background:linear-gradient(135deg,#0F1B3D,#1B2A6B);border-radius:18px;padding:10px;margin:4px 0 12px}
.tkhp{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:8px 12px 8px 8px;color:#fff;font:inherit;cursor:pointer;min-width:240px;max-width:320px;text-align:left}
.tkht{width:40px;height:40px;border-radius:12px;background:var(--pc);display:grid;place-items:center;font-weight:800;font-size:13px;flex:none}
.tkhn{display:flex;flex-direction:column;min-width:0;flex:1}.tkhn b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tkhn small{font-size:12px;opacity:.75}.tkhp em{font-style:normal;opacity:.7}
.tkhs{flex:1;display:flex;align-items:center;gap:10px;background:#fff;border-radius:14px;padding:0 14px}.tkhs svg{width:17px;height:17px;color:#667085}.tkhs input{border:0;margin:0;min-height:48px;flex:1;box-shadow:none;padding:0;background:none;font-size:14.5px}
.tkrow{display:flex;align-items:center;gap:8px;margin-bottom:12px;flex-wrap:nowrap;min-width:0}.tkrow .tkvs{min-width:0;flex:0 1 auto}.tkrow>*:not(.tkvs){flex:none}
.tkvs{display:flex;gap:2px;background:#E9EEF8;border-radius:14px;padding:4px;overflow-x:auto;scrollbar-width:none}.tkvs button{display:inline-flex;align-items:center;gap:6px;border:0;background:none;border-radius:10px;padding:8px 13px;font:inherit;font-size:13.5px;font-weight:700;color:#475467;cursor:pointer;white-space:nowrap}.tkvs button svg{width:15px;height:15px}.tkvs button.on{background:#fff;color:#1B2A6B;box-shadow:0 1px 3px rgba(16,24,40,.1)}
.tkrow select{width:auto!important;margin:0;min-height:40px;border-radius:12px;max-width:150px;font-size:13.5px!important;padding:0 28px 0 10px!important}.tkrow .btn{white-space:nowrap}.tkrec{padding:0 12px!important}
.tkpl small{color:var(--mut);font-size:12px;margin-right:6px}.tkpl{display:flex;flex-direction:column;gap:2px;margin-top:8px;max-height:60vh;overflow-y:auto}.tkpl button{display:flex;align-items:center;gap:10px;border:0;background:none;border-radius:12px;padding:10px 12px;font:inherit;text-align:left;cursor:pointer}.tkpl button:hover{background:#F2F4F7}.tkpl button.on{background:#EEF3FF}.tkpl i{width:10px;height:10px;border-radius:50%;background:var(--pc)}.tkpl b{flex:1;font-size:14.5px}.tkpl em{font-style:normal;font-weight:700;color:var(--mut);background:#F2F4F7;border-radius:999px;padding:1px 9px;font-size:12px}
.cdk.tk6{grid-template-columns:repeat(6,minmax(0,1fr))}
.tkbar{display:flex;height:14px;border-radius:8px;overflow:hidden;background:#F2F4F7;gap:2px}.tkbar i{display:block;height:100%}
.tkleg{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:10px;font-size:13px;color:#475467}.tkleg i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px}.tkleg b{color:#101828;margin-left:2px}
.tkdl{display:flex;align-items:center;gap:10px;width:100%;border:0;border-top:1px solid #F0F2F5;background:none;padding:9px 2px;font:inherit;text-align:left;cursor:pointer}.tkdl:first-of-type{border-top:0}.tkdl:hover{background:#FAFBFD}
.tkdd{font-size:12px;font-weight:700;color:#475467;width:54px;flex:none}.tkdd.late{color:#C0392B}.tkdt{flex:1;min-width:0}.tkdt b{display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tkdt small{font-size:11.5px;color:var(--mut)}
.tkds{font-size:11px;font-weight:800;color:var(--c);background:color-mix(in srgb,var(--c) 12%,#fff);border-radius:6px;padding:2px 7px;flex:none}
.tkpg{height:8px;background:#F2F4F7;border-radius:6px;overflow:hidden;min-width:80px}.tkpg i{display:block;height:100%;background:#1F9D55}
.tkdot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px}
.tkdash .cdc.attn,.tkdash .cdc.up{min-height:120px}
@media(max-width:1600px){.tkrow .tkvs{flex:none}.tkvs button span{display:none}.tkvs button.on span{display:inline}.tkvs button{padding:8px 11px}}
@media(max-width:1200px){.cdk.tk6{grid-template-columns:repeat(3,minmax(0,1fr))}.tkrow .tkvs{flex:none}html body .tkrow select.ksel{max-width:124px!important;width:124px!important;min-width:0!important;flex:none!important}.tkrow>.sp{flex:1 1 0;min-width:0}.tkrow{flex-wrap:wrap;row-gap:8px}}
</style>`);

document.head.insertAdjacentHTML('beforeend','<style>.tkpo{margin-top:14px;border-top:1px solid var(--line);padding-top:10px}.tkpo summary{cursor:pointer;font-size:13px;font-weight:600;color:var(--mut);margin-bottom:8px}</style>');
