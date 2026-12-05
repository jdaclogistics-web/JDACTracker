/* ===================== Tasks · List view with "Group by" =====================
   Pick how the list is split: Stage · Assigned to · Due date · Team · Priority · No grouping.
   Drag a column heading (Assigned to, Due, Team, Priority, Stage) onto the "Group by" bar — or tap a chip.
   The column you group by is hidden from the table, so nothing is shown twice. Groups fold open/closed. */
const TKG=[['stage','Stage'],['who','Assigned to'],['due','Due date'],['team','Team'],['pri','Priority'],['none','No grouping']];
const tkgGet=()=>{if(S.tkgb)return S.tkgb;try{return localStorage.getItem('tkgb')||'stage'}catch(e){return 'stage'}};
const tkgSet=g=>{S.tkgb=g;try{localStorage.setItem('tkgb',g)}catch(e){}};
S.tkgx=S.tkgx||{};
function tkgDueKey(t){if(t.st==='Done')return [9,'Completed','#1F9D55'];if(!t.due)return [8,'No due date','#98A2B3'];const d=t.due,tm=addD(TODAY,1),we=addD(TODAY,7);
 if(d<TODAY)return [0,'Overdue','#C0392B'];if(d===TODAY)return [1,'Due today','#B8860B'];if(d===tm)return [2,'Tomorrow','#E8772E'];if(d<=we)return [3,'This week','#2F6BE0'];return [4,'Later','#7A2E8E']}
tkList=function(){const pid=S.kp&&S.kp!=='all'?S.kp:'all',ST=tkStages(pid),L=tkScope(),all=pid==='all',g=tkgGet();
 const pjN=id=>((D.projects||[]).find(p=>p.id===id)||{}).n||'No team';
 const cols=[['task','Task'],...(all&&g!=='team'?[['team','Team']]:[]),...(g!=='who'?[['who','Assigned to']]:[]),...(g!=='due'?[['due','Due']]:[]),...(g!=='pri'?[['pri','Priority']]:[]),...(g!=='stage'?[['stage','Stage']]:[])];
 const cell={task:t=>`<td class="tkl-t"><b>${h(t.t)}</b>${(t.tags||[]).slice(0,2).map(x=>`<em>${h(x)}</em>`).join('')}${(t.check||[]).length?`<small class="tkg-ck">${(t.check||[]).filter(c=>c.done).length}/${t.check.length} subtasks</small>`:''}</td>`,
  team:t=>`<td><i class="tkdot" style="background:${projCol(t.proj)}"></i>${h(pjN(t.proj))}</td>`,
  who:t=>`<td><span class="tkl-p">${av(nm(t.o||''),'s')}${h(t.o?nmF(t.o):'—')}</span></td>`,
  due:t=>{const late=t.st!=='Done'&&t.due&&t.due<TODAY;return `<td class="${late?'bad':''}">${t.due?fmt(t.due):'—'}${late?' · late':''}</td>`},
  pri:t=>`<td>${t.pri==='High'?'<span class="tkl-hi">High</span>':'<span class="mut">Normal</span>'}</td>`,
  stage:t=>{const s=tkStageOf(t,ST),can=isAdm()||t.o===S.me||t.by===S.me;return `<td onclick="event.stopPropagation()">${can?`<select class="tkl-s" data-ch="tkstg" data-id="${t.id}" aria-label="Stage" style="--sc:${s.c}">${ST.map(x=>`<option value="${x.k}" ${x.k===s.k?'selected':''}>${h(x.n)}</option>`).join('')}</select>`:`<span class="tkl-b">${h(s.n)}</span>`}</td>`}};
 const row=t=>`<tr data-a="tOpen" data-id="${t.id}" style="--sc:${tkStageOf(t,ST).c}">${cols.map(([k])=>cell[k](t)).join('')}</tr>`;
 /* build groups: [key,label,colour,order,tasks] */
 let G=[];const put=(k,l,c,o,t)=>{let x=G.find(y=>y[0]===k);if(!x){x=[k,l,c,o,[]];G.push(x)}x[4].push(t)};
 L.forEach(t=>{if(g==='stage'){const s=tkStageOf(t,ST);put(s.k,s.n,s.c,ST.indexOf(s),t)}
  else if(g==='who'){const k=t.o||'_';put(k,k==='_'?'Not assigned':nmF(k),'#2F6BE0',k==='_'?'~':nmF(k),t)}
  else if(g==='due'){const [o,l,c]=tkgDueKey(t);put('d'+o,l,c,o,t)}
  else if(g==='team'){put(t.proj||'_',pjN(t.proj),projCol(t.proj),pjN(t.proj),t)}
  else if(g==='pri'){const hi=t.pri==='High';put(hi?'hi':'no',hi?'High priority':'Normal',hi?'#C0392B':'#98A2B3',hi?0:1,t)}
  else put('all','All tasks','#2F6BE0',0,t)});
 G.sort((a,b)=>typeof a[3]==='number'&&typeof b[3]==='number'?a[3]-b[3]:String(a[3]).localeCompare(String(b[3])));
 const byDue=(a,b)=>(a.st==='Done')-(b.st==='Done')||String(a.due||'9999').localeCompare(String(b.due||'9999'));
 const bar=`<div class="tkg-bar" id="tkgbar" aria-label="Group tasks by"><span class="tkg-l">Group by</span>${TKG.map(([k,l])=>`<button class="tkg-c ${g===k?'on':''}" data-a="tkgBy" data-g="${k}" aria-pressed="${g===k}">${l}</button>`).join('')}<span class="tkg-hint">or drag a column heading here</span>
  ${G.length>1?`<span class="sp"></span><button class="tkg-x" data-a="tkgAll" data-o="${G.every(x=>!S.tkgx[g+':'+x[0]])?1:0}">${G.every(x=>!S.tkgx[g+':'+x[0]])?'Fold all':'Open all'}</button>`:''}</div>`;
 const head=`<thead><tr>${cols.map(([k,l])=>`<th${k!=='task'?` draggable="true" data-tkg="${k}" title="Drag here to the Group by bar to group by ${l}"`:''}>${l}${k!=='task'?'<i class="tkg-grip" aria-hidden="true">⋮⋮</i>':''}</th>`).join('')}</tr></thead>`;
 const body=G.map(([k,l,c,o,T])=>{const shut=S.tkgx[g+':'+k];T.sort(byDue);const open=T.filter(t=>t.st!=='Done').length,late=T.filter(t=>t.st!=='Done'&&t.due&&t.due<TODAY).length;
  return `<tbody class="${shut?'shut':''}">${g!=='none'?`<tr class="tkl-g tkg-h" data-a="tkgFold" data-k="${h(k)}"><td colspan="${cols.length}"><span class="tkg-ar">${shut?'▸':'▾'}</span>${g==='who'&&k!=='_'?av(nm(k),'s'):`<i style="background:${c}"></i>`}<b>${h(l)}</b> <span>${T.length}</span>${g!=='due'&&open!==T.length?`<small>${open} open</small>`:''}${late&&g!=='due'?`<small class="bad">${late} late</small>`:''}</td></tr>`:''}${shut?'':T.map(row).join('')}</tbody>`}).join('');
 return bar+`<div class="tkl"><table>${head}${body||`<tbody><tr><td colspan="${cols.length}" class="mut" style="padding:20px">No tasks here${tkdRange()?' for '+h(tkdLabel()):''}</td></tr></tbody>`}</table></div>`};
A.tkgBy=e=>{tkgSet(e.dataset.g);render()};
A.tkgFold=e=>{const k=tkgGet()+':'+e.dataset.k;S.tkgx[k]=!S.tkgx[k];render()};
A.tkgAll=e=>{const fold=e.dataset.o==='1',g=tkgGet();document.querySelectorAll('.tkg-h').forEach(r=>{S.tkgx[g+':'+r.dataset.k]=fold});render()};
/* drag a column heading onto the Group by bar */
document.addEventListener('dragstart',e=>{const th=e.target.closest&&e.target.closest('th[data-tkg]');if(!th)return;e.dataTransfer.setData('text/tkg',th.dataset.tkg);e.dataTransfer.effectAllowed='move';document.body.classList.add('tkg-dragging')});
document.addEventListener('dragend',()=>document.body.classList.remove('tkg-dragging'));
document.addEventListener('dragover',e=>{const b=e.target.closest&&e.target.closest('#tkgbar');if(b&&[...e.dataTransfer.types].includes('text/tkg')){e.preventDefault();b.classList.add('over')}});
document.addEventListener('dragleave',e=>{const b=e.target.closest&&e.target.closest('#tkgbar');if(b&&!b.contains(e.relatedTarget))b.classList.remove('over')});
document.addEventListener('drop',e=>{const b=e.target.closest&&e.target.closest('#tkgbar');if(!b)return;const g=e.dataTransfer.getData('text/tkg');if(!g)return;e.preventDefault();document.body.classList.remove('tkg-dragging');tkgSet(g);render();toast('Grouped by '+(TKG.find(x=>x[0]===g)||[0,g])[1])});
document.head.insertAdjacentHTML('beforeend',`<style>
.tkg-bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;background:#fff;border:1.5px dashed transparent;border-radius:14px;padding:8px 10px;margin:0 0 10px;box-shadow:0 1px 2px rgba(16,24,40,.05);transition:border-color .15s,background .15s}
.tkg-l{font-size:12px;font-weight:700;color:#475467;margin-right:4px}.tkg-c{border:1px solid #D0D5DD;background:#fff;border-radius:999px;padding:5px 12px;font-size:12.5px;font-weight:600;color:#344054;cursor:pointer}
.tkg-c.on{background:#1E2B6B;border-color:#1E2B6B;color:#fff}.tkg-hint{font-size:11.5px;color:#98A2B3;margin-left:4px}.tkg-x{border:0;background:none;color:#2F6BE0;font-size:12px;font-weight:600;cursor:pointer}
body.tkg-dragging .tkg-bar{border-color:#2F6BE0;background:#F2F6FF}.tkg-bar.over{border-color:#2F6BE0;background:#E6EEFF}
.tkl th[draggable]{cursor:grab;user-select:none}.tkl th[draggable]:active{cursor:grabbing}.tkg-grip{font-style:normal;color:#C0C5D0;font-size:10px;margin-left:6px;letter-spacing:-2px}
.tkg-h{cursor:pointer}.tkg-h td{display:table-cell}.tkg-h b{font-weight:700}.tkg-h small{margin-left:8px;font-size:11.5px;color:var(--mut)}.tkg-h small.bad{color:#C0392B}.tkg-ar{display:inline-block;width:14px;color:#667085}
.tkg-h .av{display:inline-grid!important;margin-right:6px;vertical-align:middle}.tkg-h td{white-space:nowrap}.tkg-h .tkg-ar{margin-left:0}.tkg-ck{display:block;font-size:11px;color:var(--mut);margin-top:2px}
@media(max-width:820px){.tkg-hint{display:none}.tkg-bar{overflow-x:auto;flex-wrap:nowrap}.tkg-c{white-space:nowrap}}
</style>`);
