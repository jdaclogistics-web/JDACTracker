/* ===================== Tasks · List view with "Group by" =====================
   Pick how the list is split: Stage · Assigned to · Due date · Team · Priority · No grouping.
   Drag a column heading (Assigned to, Due, Team, Priority, Stage) onto the "Group by" bar — or tap a chip.
   The column you group by is hidden from the table, so nothing is shown twice. Groups fold open/closed. */
/* everyone who can get a task: assignable people + every active employee (new joiners included) */
function tkAllPeople(){const A0=(typeof assignable==='function'?assignable():STAFF)||[],E=(D.emp||[]).filter(e=>e.st==='Active'&&e.k&&P[e.k]).map(e=>e.k);return [...new Set([...A0,...E])].filter(k=>P[k]&&!(typeof isGone==='function'&&isGone(k))).sort((a,b)=>nmF(a).localeCompare(nmF(b)))}
const TKG=[['co','Company'],['stage','Stage'],['who','Assigned to'],['due','Due date'],['team','Team'],['pj','Project'],['tag','Tag'],['pri','Priority']];
const tkgName=k=>(TKG.find(x=>x[0]===k)||[0,k])[1];
/* group levels, in order (empty = plain list). Saved on this device. */
const tkgGet=()=>{if(Array.isArray(S.tkgL))return S.tkgL;let v=[];try{v=JSON.parse(localStorage.getItem('tkgL')||'[]')}catch(e){}S.tkgL=Array.isArray(v)?v.filter(k=>TKG.some(x=>x[0]===k)):[];return S.tkgL};
const tkgSave=L=>{S.tkgL=L;try{localStorage.setItem('tkgL',JSON.stringify(L))}catch(e){}};
const tkgAdd=(k,at)=>{const L=tkgGet().filter(x=>x!==k);L.splice(at==null?L.length:at,0,k);tkgSave(L)};
S.tkgx=S.tkgx||{};
const tkgDir=()=>{try{return localStorage.getItem('tkgDir')==='desc'?'desc':'asc'}catch(e){return 'asc'}};
A.tkgDirT=e=>{e.stopPropagation&&e.stopPropagation();try{localStorage.setItem('tkgDir',tkgDir()==='asc'?'desc':'asc')}catch(x){}render()};
function tkgDueKey(t){if(t.st==='Done')return [9,'Completed','#1F9D55'];if(!t.due)return [8,'No due date','#98A2B3'];const d=t.due,tm=addD(TODAY,1),we=addD(TODAY,7);
 if(d<TODAY)return [0,'Overdue','#C0392B'];if(d===TODAY)return [1,'Due today','#B8860B'];if(d===tm)return [2,'Tomorrow','#E8772E'];if(d<=we)return [3,'This week','#2F6BE0'];return [4,'Later','#7A2E8E']}
tkList=function(){let L=tkScope();const pid=S.kp&&S.kp!=='all'?S.kp:'all',ST=tkStages(pid),all=pid==='all',GL=tkgGet();
 const pjN=id=>((D.projects||[]).find(p=>p.id===id)||{}).n||'No team';
 const cols=[['task','Task'],...[['co','Company'],['pj','Project'],['team','Team'],['who','Assigned to'],['start','Start'],['due','Due'],['pri','Priority'],['stage','Stage']].filter(([k])=>!GL.includes(k)&&(k!=='team'||all||S.tkpj||GL.length))];
 const can=t=>isAdm()||t.o===S.me||t.by===S.me||(t.with||[]).includes(S.me);const canO=t=>isAdm()||t.o===S.me||t.by===S.me;
 const PPL=tkAllPeople();
 const cell={co:t=>{const k=tkCoOf(t),c=(CO[k]||{}).c||'#98A2B3';return can(t)?`<td><span class="tkg-tmw" style="--pc:${c}"><select class="tkg-ed" data-ch="tkwCo" data-id="${t.id}" aria-label="Company"><option value="gen" ${k?'':'selected'}>—</option>${COK.map(x=>`<option value="${x}" ${x===k?'selected':''}>${h(CO[x].n)}</option>`).join('')}</select></span></td>`:`<td>${k?h(CO[k].n):'<span class="mut">—</span>'}</td>`},
  task:t=>{const ck=t.check||[],dn=ck.filter(c=>c.done).length,tg=[];/* hashtags not shown in the list (Darshan, 8 Dec) */
   return `<td class="tkl-t"><div class="tkg-line"><button class="tkg-open" data-a="tOpen" data-id="${t.id}" title="${h(t.t)} — open full task">${h(t.t)}</button>${typeof tkRecChip==='function'?tkRecChip(t):''}${ck.length?`<span class="tkg-cnt ${dn===ck.length?'ok':''}" title="${dn} of ${ck.length} subtasks done">${dn}/${ck.length}</span>`:''}${tg.length?`<span class="tkg-tg" title="Tags: ${h(tg.join(', '))}">#${h(tg[0])}${tg.length>1?` <b>+${tg.length-1}</b>`:''}</span>`:''}</div></td>`},
  pj:t=>{const p=t.pj&&typeof tkPj==='function'?tkPj(t.pj):null;if(!can(t)||typeof tkPjOf!=='function')return `<td>${p?h(p.n):'<span class="mut">—</span>'}</td>`;const L=tkPjOf(t.proj);
   return `<td><select class="tkg-ed" data-tkge="pj" data-id="${t.id}" aria-label="Project"><option value="">—</option>${L.map(x=>`<option value="${x.id}" ${x.id===t.pj?'selected':''}>${h(x.n)}</option>`).join('')}${p&&!L.includes(p)?`<option value="${p.id}" selected>${h(p.n)}</option>`:''}</select></td>`},
  tag:t=>`<td>${(t.tags||[]).length?(t.tags||[]).slice(0,3).map(x=>`<em class="tkg-tag">${h(x)}</em>`).join(''):'<span class="mut">—</span>'}</td>`,
  team:t=>{if(!can(t))return `<td class="tkg-tm"><i class="tkdot" style="background:${projCol(t.proj)}"></i>${h(pjN(t.proj))}</td>`;const PR=typeof myProjects==='function'?myProjects():(D.projects||[]),M=typeof tkMainTeams==='function'?tkMainTeams(PR):PR,L=M.some(p=>p.id===t.proj)?M:[...M,...PR.filter(p=>p.id===t.proj)];
   return `<td><span class="tkg-tmw" style="--pc:${projCol(t.proj)}"><select class="tkg-ed" data-tkge="proj" data-id="${t.id}" aria-label="Team">${L.map(p=>`<option value="${p.id}" ${p.id===t.proj?'selected':''}>${h(p.n)}</option>`).join('')}</select></span></td>`},
  who:t=>canO(t)?`<td><select class="tkg-ed tkg-who" data-tkge="o" data-id="${t.id}" aria-label="Assigned to"><option value="">—</option>${[...new Set([...(t.o?[t.o]:[]),...PPL])].map(k=>`<option value="${k}" ${k===t.o?'selected':''}>${h(nmF(k))}</option>`).join('')}</select></td>`:`<td title="${h(tkWhoTip(t))}">${h(tkWhoLbl(t))}</td>`,
  due:t=>{if(typeof tkRecur==='function'?tkRecur(t):(typeof tkIsRep==='function'&&tkIsRep(t)))return `<td><span class="tkrep">🔁 ${typeof tkRecLbl==='function'?tkRecLbl(t):'Daily'}</span></td>`;const late=t.st!=='Done'&&t.due&&t.due<TODAY;return can(t)?`<td><label class="tkg-dt ${late?'bad':''}"><span title="${late?'Late — ':''}tap to change">${t.due?fmt(t.due):'Set date'}${late?' ⚠':''}</span><input type="date" class="tkg-ed" data-tkge="due" data-id="${t.id}" value="${t.due||''}" aria-label="Due date"></label></td>`:`<td class="${late?'bad':''}">${t.due?fmt(t.due):'—'}</td>`},
  start:t=>{const bad=t.start&&t.due&&t.start>t.due;return can(t)?`<td><label class="tkg-dt tkg-st0 ${bad?'bad':''}"><span title="Start date — tap to change">${t.start?fmt(t.start):'Set start'}</span><input type="date" class="tkg-ed" data-tkge="start" data-id="${t.id}" value="${t.start||''}" ${t.due?`max="${t.due}"`:''} aria-label="Start date"></label></td>`:`<td>${t.start?fmt(t.start):'<span class="mut">—</span>'}</td>`},
  pri:t=>can(t)?`<td><button class="tkg-pri ${t.pri==='High'?'hi':''}" data-a="tkgPri" data-id="${t.id}" title="Tap to change">${t.pri==='High'?'High':'Normal'}</button></td>`:`<td>${t.pri==='High'?'<span class="tkl-hi">High</span>':'<span class="mut">Normal</span>'}</td>`,
  stage:t=>{const s=tkStageOf(t,ST);return `<td>${can(t)?`<select class="tkg-ed tkg-st" data-ch="tkstg" data-id="${t.id}" aria-label="Stage" style="--sc:${s.c}">${ST.map(x=>`<option value="${x.k}" ${x.k===s.k?'selected':''}>${h(x.n)}</option>`).join('')}</select>`:`<span class="tkl-b">${h(s.n)}</span>`}</td>`}};
 const row=(t,lv,cs)=>`<tr class="tkg-r${t.st==='Done'?' tkldone':''}" data-tid="${t.id}" style="--sc:${tkStageOf(t,ST).c};--lv:${lv};--gc:${(cs&&cs[0])||'#2F6BE0'};--gc2:${(cs&&cs[cs.length-1])||(cs&&cs[0])||'#2F6BE0'}">${cols.map(([k])=>cell[k](t)).join('')}</tr>`;
 const keyOf=(g,t)=>{if(g==='co'){const k=tkCoOf(t);return k?[k,CO[k].n,CO[k].c,COK.indexOf(k)]:['_','No company','#98A2B3',99]}
  if(g==='stage'){const s=tkStageOf(t,ST);return [s.k,s.n,s.c,ST.indexOf(s)]}
  if(g==='who'){const k=t.o||'_';return [k,k==='_'?'Not assigned':nmF(k),k==='_'?'#98A2B3':tkgCol(k),k==='_'?'~':nmF(k)]}
  if(g==='due'){const dir=tkgDir()==='asc'?1:-1;if(!t.due)return ['nd','No due date','#98A2B3',dir>0?'9999-99-99':'0000-00-00'];const late=t.st!=='Done'&&t.due<TODAY,dt=new Date(t.due+'T12:00:00');
   const l=dt.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:t.due.slice(0,4)!==TODAY.slice(0,4)?'numeric':undefined})+(t.due===TODAY?' · Today':t.due===addD(TODAY,1)?' · Tomorrow':'');return [t.due,l,late?'#C0392B':t.due===TODAY?'#B8860B':'#2F6BE0',t.due]}
  if(g==='team')return [t.proj||'_',pjN(t.proj),projCol(t.proj),pjN(t.proj)];
  if(g==='pj'){const p=t.pj&&typeof tkPj==='function'?tkPj(t.pj):null;return p?[p.id,p.n,'#7A2E8E',p.n]:['_','No project','#98A2B3','~']}
  const hi=t.pri==='High';return [hi?'hi':'no',hi?'High priority':'Normal',hi?'#C0392B':'#98A2B3',hi?0:1]};
 const byDue=(a,b)=>{if(!a.due!==!b.due)return a.due?-1:1;return String(a.due||'').localeCompare(String(b.due||''))*(tkgDir()==='desc'?-1:1)||(a.st==='Done')-(b.st==='Done')};
 const nest=(T,lv,path,cs=[])=>{if(lv>=GL.length)return T.sort(byDue).map(t=>row(t,lv,cs)).join('');const g=GL[lv],G=[];
  T.forEach(t=>{const K=g==='tag'?((t.tags||[]).length?t.tags.map(x=>[x,x,'#0B8A8A',String(x).toLowerCase()]):[['_','No tag','#98A2B3','~']]):[keyOf(g,t)];
   K.forEach(([k,l,c,o])=>{let x=G.find(y=>y.k===k);if(!x){x={k,l,c,o,T:[]};G.push(x)}x.T.push(t)})});
  G.sort((a,b)=>typeof a.o==='number'&&typeof b.o==='number'?a.o-b.o:String(a.o).localeCompare(String(b.o))*(g==='due'&&tkgDir()==='desc'&&a.k!=='nd'&&b.k!=='nd'?-1:1));
  return G.map(x=>{const id=path+'/'+g+':'+x.k,shut=S.tkgx[id],open=x.T.filter(t=>t.st!=='Done').length,late=x.T.filter(t=>t.st!=='Done'&&t.due&&t.due<TODAY).length;
   const gc=/^#[0-9a-f]{6}$/i.test(x.c||'')?x.c:'#2F6BE0';return `<tr class="tkl-g tkg-h tkg-l${lv}" data-a="tkgFold" data-k="${h(id)}" style="--lv:${lv};--gc:${gc}"><td colspan="${cols.length}"><span class="tkg-ar">${shut?'▸':'▾'}</span>${lv?'':`<small class="tkg-lab">${tkgName(g)}</small>`}${g==='who'&&x.k!=='_'?av(nm(x.k),'s'):`<i style="background:${x.c}"></i>`}<b>${h(x.l)}</b> <span>${x.T.length}</span>${g!=='due'&&open!==x.T.length?`<small>${open} open</small>`:''}${late&&g!=='due'?`<small class="bad">${late} late</small>`:''}${g==='due'&&late?'<small class="bad">overdue</small>':''}</td></tr>${shut?'':nest(x.T,lv+1,id,cs.concat(gc))}`}).join('')};
 /* 11 Dec (Darshan): completed tasks stay out of the list; one button shows/hides them (same as Stage filter → Completed) */
 const doneHid=typeof tkcfGet==='function'&&(tkcfGet().stage||[]).includes('Completed'),nDone0=1;
 const bar=`<div class="tkg-bar" id="tkgbar" aria-label="Group by"><span class="tkg-l">Group by</span>
  ${GL.length?GL.map((k,i)=>`${i?'<span class="tkg-then" aria-hidden="true">›</span>':''}<span class="tkg-pill" draggable="true" data-tkgp="${k}"><i class="tkg-n">${i+1}</i>${tkgName(k)}${k==='due'?`<button class="tkg-dir" data-a="tkgDirT" title="Change order" aria-label="Dates ${tkgDir()==='asc'?'oldest first — tap for newest first':'newest first — tap for oldest first'}">${tkgDir()==='asc'?'↑ Oldest first':'↓ Newest first'}</button>`:''}<button data-a="tkgRm" data-g="${k}" aria-label="Stop grouping by ${tkgName(k)}">✕</button></span>`).join(''):`<span class="tkg-empty">Drag a column heading here to group the list — drag more to add sub-groups</span>`}
  <span class="sp"></span>${nDone0?`<button class="tkg-done ${doneHid?'':'on'}" data-a="tkgDoneT" aria-pressed="${!doneHid}">${doneHid?'✓ Show completed':'Hide completed'}</button>`:''}${typeof tkRecHid==='function'?`<button class="tkg-done tkg-rec ${tkRecHid()?'':'on'}" data-a="tkRecT" aria-pressed="${!tkRecHid()}" title="Daily / weekly / monthly tasks">${tkRecHid()?'🔁 Show recurring':'🔁 Hide recurring'}</button>`:''}${GL.length?`<button class="tkg-x" data-a="tkgClear">Clear</button>`:''}
  <span class="tkg-add"><select data-ch="tkgPick" aria-label="Add a group level"><option value="">＋ Add level</option>${TKG.filter(([k])=>!GL.includes(k)).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></span></div>`;
 const head=`<thead><tr>${cols.map(([k,l])=>`<th${k!=='task'&&k!=='start'?` draggable="true" data-tkg="${k}" title="Drag up to the Group by bar"`:''}>${k!=='task'&&k!=='start'?'<i class="tkg-grip" aria-hidden="true">⠿</i>':''}${l}${k==='due'?`<button class="tkg-sort" data-a="tkgDirT" title="Sort by date" aria-label="Sort dates ${tkgDir()==='asc'?'newest first':'oldest first'}">${tkgDir()==='asc'?'↑':'↓'}</button>`:''}</th>`).join('')}</tr></thead>`;
 const body=L.length?`<tbody>${nest(L.slice(),0,'')}</tbody>`:`<tbody><tr><td colspan="${cols.length}" class="mut" style="padding:20px">No tasks here${tkdRange()?' for '+h(tkdLabel()):''}</td></tr></tbody>`;
 return bar+`<div class="tkl tkg-t"><table>${head}${body}</table></div>`};
A.tkgDoneT=()=>{const F=tkcfGet(),st=(F.stage||[]).filter(x=>x!=='Completed');if(!(F.stage||[]).includes('Completed'))st.push('Completed');F.stage=st;S.tkcf=F;try{localStorage.setItem('tkcf',JSON.stringify(F))}catch(e){}render()};
/* once: hide completed again for everyone whose saved filter shows them */
try{if(!localStorage.getItem('tkcfDone11')){localStorage.setItem('tkcfDone11','1');const F=tkcfGet();if(!(F.stage||[]).includes('Completed')){F.stage=[...(F.stage||[]),'Completed'];S.tkcf=F;localStorage.setItem('tkcf',JSON.stringify(F))}}}catch(e){}
document.head.insertAdjacentHTML('beforeend','<style>.tkg-done{border:1px solid #D0D5DD;background:#fff;border-radius:999px;padding:5px 12px;font-size:12.5px;font-weight:700;color:#475467;cursor:pointer;transition:transform .15s,box-shadow .15s}.tkg-done:hover{transform:scale(1.05);box-shadow:0 8px 16px -10px rgba(0,0,0,.35)}.tkg-done.on{background:#E8F7EE;border-color:#1F9D55;color:#1F7A45}.tkg-done i{font-style:normal;background:#EEF2F6;border-radius:999px;padding:1px 7px;margin-left:4px}</style>');
A.tkgRm=e=>{e.stopPropagation&&e.stopPropagation();tkgSave(tkgGet().filter(x=>x!==e.dataset.g));render()};
A.tkgClear=()=>{tkgSave([]);render()};
A.tkgFold=e=>{const k=e.dataset.k;S.tkgx[k]=!S.tkgx[k];render()};
A.tkgPick=e=>{const v=e.value||(e.target&&e.target.value);if(v){tkgAdd(v);render()}};
document.addEventListener('change',e=>{if(e.target&&e.target.dataset&&e.target.dataset.ch==='tkgPick'&&e.target.value){tkgAdd(e.target.value);render()}},true);
/* drag: a column heading or a pill → Group by bar (drop position decides the level) */
let TKGD=null;
document.addEventListener('dragstart',e=>{const th=e.target.closest&&e.target.closest('th[data-tkg],.tkg-pill');if(!th)return;TKGD=th.dataset.tkg||th.dataset.tkgp;e.dataTransfer.setData('text/plain',TKGD);e.dataTransfer.effectAllowed='move';document.body.classList.add('tkg-dragging')});
document.addEventListener('dragend',()=>{TKGD=null;document.body.classList.remove('tkg-dragging');document.querySelectorAll('.tkg-bar.over').forEach(b=>b.classList.remove('over'))});
document.addEventListener('dragover',e=>{const b=e.target.closest&&e.target.closest('#tkgbar');if(b&&TKGD){e.preventDefault();b.classList.add('over')}});
document.addEventListener('dragleave',e=>{const b=e.target.closest&&e.target.closest('#tkgbar');if(b&&!b.contains(e.relatedTarget))b.classList.remove('over')});
document.addEventListener('drop',e=>{const b=e.target.closest&&e.target.closest('#tkgbar');if(!b||!TKGD)return;e.preventDefault();const k=TKGD;TKGD=null;
 const pills=[...b.querySelectorAll('.tkg-pill')].filter(p=>p.dataset.tkgp!==k);let at=pills.length;for(let i=0;i<pills.length;i++){const r=pills[i].getBoundingClientRect();if(e.clientX<r.left+r.width/2){at=i;break}}
 tkgAdd(k,at);document.body.classList.remove('tkg-dragging');render();toast('Grouped by '+tkgGet().map(tkgName).join(' › '))});
/* touch (phone/tablet): tap a column heading to add it as the next level */
document.addEventListener('click',e=>{const th=e.target.closest&&e.target.closest('.tkg-t th[data-tkg]');if(!th)return;if(matchMedia('(pointer:coarse)').matches){tkgAdd(th.dataset.tkg);render()}});
document.head.insertAdjacentHTML('beforeend',`<style>
.tkg-bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;background:#fff;border:1.5px dashed transparent;border-radius:14px;padding:8px 10px;margin:0 0 10px;box-shadow:0 1px 2px rgba(16,24,40,.05);transition:border-color .15s,background .15s}
.tkg-l{font-size:12px;font-weight:700;color:#475467;margin-right:4px}.tkg-empty{font-size:12.5px;color:#98A2B3}.tkg-pill{display:inline-flex;align-items:center;gap:6px;background:#1E2B6B;color:#fff;border-radius:999px;padding:4px 6px 4px 5px;font-size:12.5px;font-weight:600;cursor:grab}.tkg-pill button{border:0;background:rgba(255,255,255,.18);color:#fff;border-radius:50%;width:18px;height:18px;font-size:10px;cursor:pointer;line-height:18px;padding:0}.tkg-n{font-style:normal;background:#fff;color:#1E2B6B;border-radius:50%;width:18px;height:18px;display:grid;place-items:center;font-size:10.5px;font-weight:800}.tkg-pill .tkg-dir{width:auto;border-radius:999px;padding:0 8px;font-size:11px;font-weight:700;background:rgba(255,255,255,.22)}.tkg-sort{border:0;background:#EEF2FF;color:#1E2B6B;border-radius:6px;margin-left:6px;padding:1px 6px;font-weight:800;cursor:pointer}.tkg-then{color:#98A2B3;font-weight:700}.tkg-add select{border:1px dashed #D0D5DD;border-radius:999px;padding:4px 10px;font-size:12px;color:#475467;background:#fff;width:auto}.tkg-x{border:0;background:none;color:#2F6BE0;font-size:12px;font-weight:600;cursor:pointer}
body.tkg-dragging .tkg-bar{border-color:#2F6BE0;background:#F2F6FF}.tkg-bar.over{border-color:#2F6BE0;background:#E6EEFF}
.tkl th[draggable]{cursor:grab;user-select:none}.tkl th[draggable]:active{cursor:grabbing}.tkg-grip{font-style:normal;color:#B0B6C3;font-size:12px;margin-right:6px}
.tkg-h{cursor:pointer}.tkg-h td{display:table-cell}.tkg-h b{font-weight:700}.tkg-h small{margin-left:8px;font-size:11.5px;color:var(--mut)}.tkg-h small.bad{color:#C0392B}.tkg-ar{display:inline-block;width:14px;color:#667085}
.tkg-h td{padding-left:calc(12px + var(--lv,0)*22px)!important}.tkg-l1 td{background:#FBFCFE!important}.tkg-l2 td{background:#fff!important;font-size:11px}.tkg-lab{font-size:10px!important;color:#98A2B3!important;margin:0 6px 0 0!important;font-weight:700}.tkg-t tr[data-a=tOpen] td:first-child{padding-left:calc(12px + var(--lv,0)*22px)}
.tkg-h .av{display:inline-grid!important;margin-right:6px;vertical-align:middle}.tkg-h td{white-space:nowrap}.tkg-h .tkg-ar{margin-left:0}.tkg-ck{display:block;font-size:11px;color:var(--mut);margin-top:2px}
@media(max-width:820px){.tkg-empty{font-size:11.5px}.tkg-pill{white-space:nowrap}}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>
.tkg-t .tkg-h td{text-transform:none!important;letter-spacing:0!important;font-size:13px!important;color:#101828!important;border-top:1px solid #EAECF0}
.tkg-t .tkg-l0 td{background:#F2F5FA!important;font-size:13.5px!important;padding-top:9px!important;padding-bottom:9px!important;box-shadow:inset 4px 0 0 #1E2B6B}
.tkg-t .tkg-l1 td{background:#FAFBFD!important;font-size:12.5px!important;font-weight:600!important;color:#344054!important}
.tkg-t .tkg-l2 td,.tkg-t .tkg-l3 td{background:#fff!important;font-size:12px!important;font-weight:600!important;color:#475467!important}
.tkg-t .tkg-h b{font-weight:700}.tkg-t .tkg-l1 b,.tkg-t .tkg-l2 b{font-weight:600}
.tkg-t .tkg-h span:not(.tkg-ar){background:#E4E7EC;color:#344054;border-radius:999px;padding:0 7px;font-size:11px;font-weight:700;margin-left:6px}
.tkg-t .tkg-lab{display:inline-block;background:#1E2B6B;color:#fff!important;border-radius:5px;padding:1px 6px;font-size:10px!important;text-transform:uppercase;letter-spacing:.04em;margin-right:8px!important}
.tkg-pj{display:inline-block;background:#F4EEFA;color:#6B2A80;border-radius:6px;padding:2px 8px;font-size:12px;font-weight:600}.tkg-tag{font-style:normal;display:inline-block;background:#E6F6F4;color:#0B6B6B;border-radius:6px;padding:1px 7px;font-size:11.5px;margin:1px 4px 1px 0}
</style>`);
/* inline edits: only that field changes */
document.addEventListener('change',e=>{const el=e.target;if(!el.dataset||!el.dataset.tkge)return;const t=(D.tasks||[]).find(x=>x.id===el.dataset.id);if(!t)return;const f=el.dataset.tkge,v=el.value;const lg=o=>{try{tkLog(t,o)}catch(x){}};
 if(f==='start'){if(v===(t.start||''))return;if(v&&t.due&&v>t.due)return toast('Start date must be on or before the due date');if(v)t.start=v;else delete t.start;lg({k:'ev',e:'due',t:'Start date → '+(v?fmt(v):'none')});toast('Start date set')}
 else if(f==='due'){if(v===(t.due||''))return;t.due=v||null;lg({k:'ev',e:'due',t:'Due date → '+(v?fmt(v):'none')});toast('Due date changed')}
 else if(f==='o'){if(v===(t.o||''))return;const old=t.o;t.o=v||null;t.with=(t.with||[]).filter(k=>k!==v);lg({k:'ev',e:'own',t:'Assigned to '+(v?nmF(v):'nobody')});toast(v?'Assigned to '+nmF(v):'Unassigned')}
 else if(f==='proj'){if(v===t.proj)return;t.proj=v;if(t.pj&&typeof tkPj==='function'&&!tkPjIn(tkPj(t.pj),v))delete t.pj;lg({k:'ev',e:'team',t:'Team → '+(((D.projects||[]).find(p=>p.id===v)||{}).n||v)});toast('Team changed')}
 else if(f==='pj'){if(v===(t.pj||''))return;if(v)t.pj=v;else delete t.pj;lg({k:'ev',e:'pj',t:'Project → '+(v&&tkPj(v)?tkPj(v).n:'none')});toast('Project changed')}
 save();render()});
A.tkgPri=e=>{const t=(D.tasks||[]).find(x=>x.id===e.dataset.id);if(!t)return;t.pri=t.pri==='High'?'Normal':'High';try{tkLog(t,{k:'ev',e:'pri',t:'Priority → '+t.pri})}catch(x){}save();render()};
document.head.insertAdjacentHTML('beforeend',`<style>
.tkg-t table{font-size:13.5px}.tkg-t td{padding-top:11px!important;padding-bottom:11px!important;vertical-align:middle}.tkg-t th{padding-top:12px;padding-bottom:12px}
.tkg-t tr.tkg-r{cursor:default;box-shadow:inset 3px 0 0 var(--sc)}.tkg-t tr.tkg-r:hover td{background:#FAFBFF}
.tkg-open{border:0;background:none;padding:0;text-align:left;font:inherit;font-weight:600;color:#101828;cursor:pointer}.tkg-open:hover{color:#2F6BE0;text-decoration:underline;text-underline-offset:3px}
.tkg-ed{border:1px solid transparent;background:transparent;border-radius:8px;padding:5px 8px;font:inherit;font-size:13px;color:#344054;cursor:pointer;max-width:190px;-webkit-appearance:none;appearance:none}
.tkg-ed:hover,.tkg-ed:focus{border-color:#D0D5DD;background:#fff;outline:none}.tkg-st{font-weight:600;color:#101828;background:color-mix(in srgb,var(--sc) 12%,#fff)!important;border-color:color-mix(in srgb,var(--sc) 30%,#fff)!important}
.tkg-dt{position:relative;display:inline-block;border-radius:8px;padding:5px 8px;cursor:pointer;border:1px solid transparent}.tkg-dt:hover{border-color:#D0D5DD;background:#fff}.tkg-dt.bad span{color:#C0392B;font-weight:600}
.tkg-dt input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%}
.tkg-pri{border:1px solid #E4E7EC;background:#fff;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:600;color:#667085;cursor:pointer}.tkg-pri.hi{background:#FEF3F2;border-color:#FECDCA;color:#C0392B}
.tkg-tm{color:#475467;white-space:nowrap}.tkg-t th:first-child,.tkg-t td.tkl-t{width:34%;min-width:260px}.tkg-sub{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-top:3px}.tkg-sub .tkg-ck{margin:0 6px 0 0}.tkg-sub .tkg-tag{font-size:10.5px;padding:0 6px}
.tkg-t select[data-tkge=pj]{min-width:150px}.tkg-t td{white-space:nowrap}.tkg-t td.tkl-t{white-space:normal}
</style>`);
/* Due date: quick menu — Today, Tomorrow and the next 7 days; "Other date" opens the calendar */
const tkgDuePop=()=>document.getElementById('tkgdp');
function tkgDueClose(){const p=tkgDuePop();if(p)p.remove()}
document.addEventListener('click',e=>{const it=e.target.closest&&e.target.closest('#tkgdp [data-d]');if(it){const t=(D.tasks||[]).find(x=>x.id===it.dataset.id);tkgDueClose();if(!t)return;const v=it.dataset.d;
  if(v==='other'){const i=document.querySelector(`input[data-tkge=due][data-id="${t.id}"]`);if(i){try{i.showPicker()}catch(x){i.focus()}}return}
  if(v===(t.due||''))return;t.due=v||null;try{tkLog(t,{k:'ev',e:'due',t:'Due date → '+(v?fmt(v):'none')})}catch(x){}save();render();toast(v?'Due '+fmt(v):'Due date removed');return}
 const l=e.target.closest&&e.target.closest('.tkg-dt');if(!l){if(!(e.target.closest&&e.target.closest('#tkgdp')))tkgDueClose();return}
 e.preventDefault();e.stopPropagation();const i=l.querySelector('input[type=date]'),id=i.dataset.id,cur=i.value;tkgDueClose();
 const days=Array.from({length:8},(_,k)=>addD(TODAY,k)).filter(d=>new Date(d+'T12:00:00').getDay()!==0);
 const lab=d=>d===TODAY?'Today':d===addD(TODAY,1)?'Tomorrow':new Date(d+'T12:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric'});
 const r=l.getBoundingClientRect(),p=document.createElement('div');p.id='tkgdp';p.className='tkg-dp';p.setAttribute('role','menu');
 p.innerHTML=`<div class="tkg-dpg">${days.map(d=>`<button data-id="${id}" data-d="${d}" class="${d===cur?'on':''}">${lab(d)}</button>`).join('')}</div><div class="tkg-dpf"><button data-id="${id}" data-d="other">📅 Other date…</button>${cur?`<button data-id="${id}" data-d="" class="rm">Remove</button>`:''}</div>`;
 document.body.appendChild(p);const W=p.offsetWidth,H=p.offsetHeight;p.style.left=Math.max(8,Math.min(innerWidth-W-8,r.left))+'px';p.style.top=(r.bottom+H+8>innerHeight?r.top-H-6:r.bottom+6)+'px'},true);
addEventListener('scroll',tkgDueClose,true);document.addEventListener('keydown',e=>{if(e.key==='Escape')tkgDueClose()});
document.head.insertAdjacentHTML('beforeend',`<style>
.tkg-t td{padding-top:7px!important;padding-bottom:7px!important}.tkg-t .tkg-h td{padding-top:7px!important;padding-bottom:7px!important}
.tkg-line{display:flex;align-items:center;gap:6px;min-width:0;max-width:520px}.tkg-line .tkg-open{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:0 1 auto}
.tkg-cnt{flex:none;font-size:11px;font-weight:700;color:#475467;background:#F2F4F7;border-radius:6px;padding:1px 6px}.tkg-cnt:before{content:'☐ ';font-weight:400}.tkg-cnt.ok{background:#ECFDF3;color:#067647}.tkg-cnt.ok:before{content:'✓ '}
.tkg-tg{flex:none;font-size:11px;color:#0B6B6B;background:#E6F6F4;border-radius:6px;padding:1px 6px;max-width:92px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tkg-tg b{font-weight:700;color:#0B8A8A}
.tkg-tmw{display:inline-flex;align-items:center;gap:0}.tkg-tmw:before{content:'';width:8px;height:8px;border-radius:50%;background:var(--pc);margin-right:2px;flex:none}
.tkg-dt input{pointer-events:none}.tkg-t select[data-tkge=proj]{min-width:0;width:104px}.tkg-t select[data-tkge=o]{width:112px}.tkg-t .tkg-st{width:112px;padding:3px 8px}.tkg-t select[data-tkge=pj]{max-width:140px!important}.tkg-t th:first-child,.tkg-t td.tkl-t{min-width:220px!important}.tkg-t td,.tkg-t th{padding-left:8px!important;padding-right:8px!important}.tkg-t .tkg-r td:first-child{padding-left:calc(12px + var(--lv,0)*22px)!important}.tkg-t select[data-tkge=pj]{min-width:120px;max-width:170px;text-overflow:ellipsis}.tkg-t th:first-child,.tkg-t td.tkl-t{width:auto!important;min-width:240px!important}.tkg-line{max-width:clamp(220px,calc(100vw - 1040px),520px)}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>
.tkg-dp{position:fixed;z-index:9999;background:#fff;border:1px solid #E4E7EC;border-radius:14px;box-shadow:0 12px 32px rgba(16,24,40,.16);padding:8px;width:236px}
.tkg-dpg{display:grid;grid-template-columns:1fr 1fr;gap:5px}.tkg-dp button{border:1px solid #EAECF0;background:#F9FAFB;border-radius:9px;padding:7px 8px;font-size:12.5px;font-weight:600;color:#344054;cursor:pointer;text-align:left}
.tkg-dp button:hover{background:#EEF2FF;border-color:#C7D2FE}.tkg-dp button.on{background:#1E2B6B;border-color:#1E2B6B;color:#fff}
.tkg-dpf{display:flex;gap:5px;margin-top:6px;padding-top:6px;border-top:1px solid #F2F4F7}.tkg-dpf button{flex:1;background:#fff}.tkg-dpf .rm{flex:0 0 auto;color:#B42318}
/* denser rows */
.tkg-t table{font-size:13px}.tkg-t td{padding-top:4px!important;padding-bottom:4px!important}.tkg-t tr.tkg-r{height:36px}
.tkg-t .tkg-h td{padding-top:5px!important;padding-bottom:5px!important}.tkg-t .tkg-l0 td{padding-top:6px!important;padding-bottom:6px!important}
.tkg-t .tkg-ed{padding:3px 7px;font-size:12.5px;height:28px!important;min-height:0!important;line-height:1.2}.tkg-t .tkg-st{padding:2px 8px!important}.tkg-t .tkg-dt{padding:3px 7px}.tkg-t .tkg-pri{padding:1px 8px;font-size:11.5px}
.tkg-t .tkl-p .av,.tkg-t .av.s{width:20px;height:20px;font-size:9px}.tkg-t tr.tkg-r:nth-child(even) td{background:#FCFCFD}
@media(max-width:820px){.tkg-dp{width:calc(100vw - 32px);left:16px!important}.tkg-dpg{grid-template-columns:1fr 1fr 1fr}}
</style>`);

/* ===== List view colours: each group gets its own colour — top group = solid banner, next level = tinted strip, tasks = soft tinted rows with a colour edge ===== */
const TKG_PAL=['#2F6BE0','#7A2E8E','#0B8A8A','#D9480F','#2B8A3E','#C2255C','#5F3DC4','#B8860B','#1971C2','#E8590C','#087F5B','#862E9C'];
function tkgCol(k){let n=0;String(k).split('').forEach(c=>n=(n*31+c.charCodeAt(0))>>>0);return TKG_PAL[n%TKG_PAL.length]}
document.head.insertAdjacentHTML('beforeend',`<style>
.tkg-t{border-collapse:separate!important;border-spacing:0}
.tkg-t .tkg-l0 td{background:linear-gradient(90deg,var(--gc),color-mix(in srgb,var(--gc) 70%,#fff))!important;color:#fff!important;font-size:14px!important;padding-top:11px!important;padding-bottom:11px!important;border-top:10px solid #fff!important;border-radius:12px;box-shadow:0 4px 12px -6px color-mix(in srgb,var(--gc) 70%,transparent)}
.tkg-t .tkg-l0 td b{color:#fff!important;font-weight:800;letter-spacing:.2px}
.tkg-t .tkg-l0 td small{color:rgba(255,255,255,.85)!important}.tkg-t .tkg-l0 td small.bad{background:#fff;color:#C0392B!important;border-radius:999px;padding:1px 8px;font-weight:700}
.tkg-t .tkg-l0 .tkg-lab{background:rgba(255,255,255,.22);color:#fff!important;border-radius:6px;padding:2px 7px;text-transform:uppercase;letter-spacing:.6px}
.tkg-t .tkg-l0 span:not(.tkg-ar){background:#fff!important;color:var(--gc)!important}
.tkg-t .tkg-l0 .tkg-ar{color:#fff}.tkg-t .tkg-l0 td>i{background:#fff!important;box-shadow:0 0 0 2px rgba(255,255,255,.4)}
.tkg-t .tkg-l0 .av{box-shadow:0 0 0 2px #fff}
.tkg-t .tkg-l1 td,.tkg-t .tkg-l2 td{background:color-mix(in srgb,var(--gc) 11%,#fff)!important;box-shadow:inset 4px 0 0 var(--gc);border-top:4px solid #fff!important;border-radius:8px}
.tkg-t .tkg-l1 td b,.tkg-t .tkg-l2 td b{color:color-mix(in srgb,var(--gc) 75%,#000)!important}
.tkg-t .tkg-l1 span:not(.tkg-ar),.tkg-t .tkg-l2 span:not(.tkg-ar){background:var(--gc)!important;color:#fff!important}
.tkg-t .tkg-l2 td{background:color-mix(in srgb,var(--gc) 6%,#fff)!important}
.tkg-t .tkg-r td{background:color-mix(in srgb,var(--gc2) 3%,#fff);border-bottom:1px solid color-mix(in srgb,var(--gc2) 12%,#fff)!important}
.tkg-t .tkg-r:nth-child(even) td{background:color-mix(in srgb,var(--gc2) 6%,#fff)}
.tkg-t .tkg-r td:first-child{box-shadow:inset 4px 0 0 var(--gc2)}
.tkg-t .tkg-r:hover td{background:color-mix(in srgb,var(--gc2) 13%,#fff)}
.tkg-t .tkg-r .tkg-open{color:#101828;font-weight:600}.tkg-t .tkg-r .tkg-open:hover{color:var(--gc2)}
.tkg-t .tkg-r.tkldone td{background:#F6F7F9!important}.tkg-t .tkg-r.tkldone .tkg-open{color:#98A2B3}
.tkg-t thead th{background:#1E2B6B!important;color:#fff!important}.tkg-t thead th:first-child{border-radius:10px 0 0 10px}.tkg-t thead th:last-child{border-radius:0 10px 10px 0}.tkg-t thead .tkg-grip{color:rgba(255,255,255,.6)}
</style>`);

/* company of a task: set on the task, else its project's company */
function tkCoOf(t){if(t.co==='gen')return '';if(t.co&&CO[t.co])return t.co;const p=t.pj&&typeof tkPj==='function'?tkPj(t.pj):null;return p&&p.co&&CO[p.co]?p.co:''}
