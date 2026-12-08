/* ===================== List view: column filters + row selection (Darshan, 8 Dec) =====================
   • Click a column heading (Stage, Team, Assigned to, Project, Due, Priority) → a small tick list of its values with
     counts. Untick what you don't want to see; it is remembered on this device. A ⏷ on the heading shows it is filtered.
   • Completed tasks are hidden by default (Stage → tick "Completed" to see them again).
   • ☑ Select: tick boxes appear on every row; tap anywhere on a row to select it. */
const TKCF_COLS={co:'Company',stage:'Stage',team:'Team',who:'Assigned to',pj:'Project',due:'Due',pri:'Priority'};
function tkcfGet(){if(S.tkcf)return S.tkcf;let v=null;try{v=JSON.parse(localStorage.getItem('tkcf')||'null')}catch(e){}S.tkcf=v&&typeof v==='object'?v:{stage:['Completed']};return S.tkcf}
const tkcfSave=()=>{try{localStorage.setItem('tkcf',JSON.stringify(S.tkcf))}catch(e){}};
function tkcfVal(k,t){const pid=t.proj,ST=tkStages(S.kp&&S.kp!=='all'?S.kp:'all');
 switch(k){case 'co':{const c=tkCoOf(t);return c?CO[c].n:'No company'}case 'stage':return t.st==='Done'?'Completed':tkStageOf(t,ST).n;case 'team':return projN(t.proj)||'No team';case 'who':return t.o?nmF(t.o):'Nobody';
  case 'pj':{const p=t.pj&&tkPj(t.pj);return p?p.n:'No project'}case 'pri':return t.pri==='High'?'High':'Normal';case 'due':return tkgDueKey(t)[1]}return ''}
const tkcfOn=k=>(tkcfGet()[k]||[]).length>0;
/* filter the list only (board, calendar etc. unchanged) */
const tkcfPass=(t,skip)=>{const F=tkcfGet();return Object.keys(F).every(k=>k===skip||!(F[k]||[]).length||!F[k].includes(tkcfVal(k,t)))};
{const _l=tkList;tkList=function(){const all=D.tasks;D.tasks=all.filter(t=>tkcfPass(t));let o;try{o=_l.apply(this,arguments)}finally{D.tasks=all}
 /* headings: filter button */
 o=o.replace(/<th([^>]*data-tkg="(\w+)"[^>]*)>([\s\S]*?)<\/th>/g,(m,a,k,inner)=>TKCF_COLS[k]?`<th${a} data-tkcf="${k}" class="tkcf-th ${tkcfOn(k)?'on':''}">${inner}<span class="tkcf-ic" aria-hidden="true">${tkcfOn(k)?'⏷':'▾'}</span></th>`:m);
 /* selection: tick box column */
 if(S.tkselOn){o=o.replace(/<tr class="tkg-r([^"]*)" data-tid="([^"]+)"([^>]*)><td class="tkl-t">/g,(m,c,id,rest)=>`<tr class="tkg-r${c} tkcf-sel ${S.tksel.includes(id)?'on':''}" data-tid="${id}"${rest}><td class="tkl-t"><input type="checkbox" class="tkcf-cb" ${S.tksel.includes(id)?'checked':''} tabindex="-1" aria-label="Select">`)}
 const F=tkcfGet(),hid=Object.keys(F).filter(k=>(F[k]||[]).length);
 if(hid.length)o=`<div class="tkcf-bar">Filtered: ${hid.map(k=>`<button data-a="tkcfOpen" data-k="${k}">${TKCF_COLS[k]||k}: hiding ${F[k].map(h).join(', ')}</button>`).join('')}<button class="clr" data-a="tkcfClear">Show everything</button></div>`+o;
 return o}}
/* select mode: tap a row anywhere (not on its dropdowns) */
document.addEventListener('click',e=>{if(!S.tkselOn||S.v!=='tasks')return;const r=e.target.closest&&e.target.closest('tr.tkg-r[data-tid]');if(!r||r.closest('.sheet'))return;
 e.preventDefault();e.stopImmediatePropagation();const id=r.dataset.tid,i=S.tksel.indexOf(id);if(i<0)S.tksel.push(id);else S.tksel.splice(i,1);render()},true);
/* heading click → filter pop-up (a drag still moves the column to Group by) */
document.addEventListener('click',e=>{const th=e.target.closest&&e.target.closest('th[data-tkcf]');if(!th)return;e.preventDefault();e.stopPropagation();A.tkcfOpen({dataset:{k:th.dataset.tkcf},_el:th})},true);
A.tkcfOpen=e=>{const k=e.dataset.k;document.querySelectorAll('.tkcfp').forEach(x=>x.remove());
 /* values come from the list without this column's own filter */
 const F=tkcfGet(),L0=tkScope(),L=L0.filter(t=>tkcfPass(t,k));
 const cnt=new Map();L.forEach(t=>{const v=tkcfVal(k,t);cnt.set(v,(cnt.get(v)||0)+1)});(F[k]||[]).forEach(v=>{if(!cnt.has(v))cnt.set(v,0)});
 const vals=[...cnt.entries()].sort((a,b)=>k==='due'?0:a[0].localeCompare(b[0]));
 const th=(e._el)||document.querySelector(`th[data-tkcf="${k}"]`),r=th?th.getBoundingClientRect():{left:innerWidth/2-130,bottom:120};
 const box=document.createElement('div');box.className='tkcfp';box.style.left=Math.max(8,Math.min(r.left,innerWidth-276))+'px';box.style.top=(r.bottom+6)+'px';
 box.innerHTML=`<div class="tkcfp-h"><b>${h(TKCF_COLS[k]||k)}</b><span>Untick to hide</span></div><div class="tkcfp-l">${vals.map(([v,n])=>`<label><input type="checkbox" data-v="${h(v)}" ${(F[k]||[]).includes(v)?'':'checked'}><span>${h(v)}</span><em>${n}</em></label>`).join('')||'<div class="mut" style="padding:8px">No values</div>'}</div>
 <div class="tkcfp-f"><button data-x="all">Show all</button><button data-x="none">Hide all</button><button class="ok" data-x="ok">Done</button></div>`;
 document.body.appendChild(box);
 const apply=()=>{const off=[...box.querySelectorAll('input[data-v]')].filter(c=>!c.checked).map(c=>c.dataset.v);S.tkcf[k]=off;tkcfSave();const y=scrollY;render();scrollTo(0,y);const t2=document.querySelector(`th[data-tkcf="${k}"]`);if(t2){const r2=t2.getBoundingClientRect();box.style.left=Math.max(8,Math.min(r2.left,innerWidth-276))+'px';box.style.top=(r2.bottom+6)+'px'}document.body.appendChild(box)};
 box.addEventListener('change',apply);
 box.addEventListener('click',ev=>{const x=ev.target.dataset&&ev.target.dataset.x;if(!x)return;if(x==='ok'){box.remove();return}box.querySelectorAll('input[data-v]').forEach(c=>c.checked=x==='all');apply()});
 setTimeout(()=>{const off=ev=>{if(!box.contains(ev.target)&&!ev.target.closest('th[data-tkcf]')){box.remove();document.removeEventListener('mousedown',off,true)}};document.addEventListener('mousedown',off,true)},0)};
A.tkcfClear=()=>{S.tkcf={};tkcfSave();render()};
document.head.insertAdjacentHTML('beforeend',`<style>
.tkcf-th{cursor:pointer;user-select:none;white-space:nowrap}.tkcf-th:hover{background:#2A3A85!important}.tkcf-ic{margin-left:5px;font-size:10px;opacity:.75}.tkcf-th.on .tkcf-ic{opacity:1;color:#FFC857;font-size:12px}.tkcf-th.on{box-shadow:inset 0 -3px 0 #FFC857}
.tkcfp{position:fixed;z-index:400;width:268px;background:#fff;border:1px solid #E4E7EC;border-radius:14px;box-shadow:0 18px 40px rgba(16,24,40,.22);font-size:13.5px;overflow:hidden}
.tkcfp-h{display:flex;align-items:baseline;justify-content:space-between;padding:10px 12px 6px}.tkcfp-h span{font-size:11.5px;color:#98A2B3}
.tkcfp-l{max-height:300px;overflow:auto;padding:2px 6px}.tkcfp-l label{display:flex;align-items:center;gap:9px;padding:7px 6px;border-radius:8px;cursor:pointer;margin:0;font-weight:500;color:#344054}.tkcfp-l label:hover{background:#F5F8FF}
.tkcfp-l input{width:16px;height:16px;margin:0;accent-color:#24408E;flex:none}.tkcfp-l span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tkcfp-l em{font-style:normal;color:#98A2B3;font-size:12px;font-weight:600}
.tkcfp-f{display:flex;gap:6px;padding:8px 10px;border-top:1px solid #F2F4F7}.tkcfp-f button{flex:1;height:32px;border:1px solid #E4E7EC;background:#fff;border-radius:9px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}.tkcfp-f .ok{background:#24408E;border-color:#24408E;color:#fff}
.tkcf-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 8px;font-size:12.5px;color:#667085;font-weight:600}.tkcf-bar button{border:1px solid #FDE68A;background:#FFFBEB;color:#92400E;border-radius:999px;padding:4px 10px;font:inherit;font-size:12px;cursor:pointer}.tkcf-bar .clr{border-color:#C7D2FE;background:#fff;color:#24408E}
.tkcf-cb{width:17px;height:17px;margin:0 10px 0 0;vertical-align:middle;accent-color:#24408E;float:left;position:relative;top:2px}tr.tkcf-sel td.tkl-t{white-space:nowrap}
tr.tkcf-sel{cursor:pointer}tr.tkcf-sel select,tr.tkcf-sel button,tr.tkcf-sel label,tr.tkcf-sel input{pointer-events:none}tr.tkcf-sel.on td{background:#EEF3FF!important}
</style>`);
