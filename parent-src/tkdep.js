/* ===================== Task dependencies ("waits for") =====================
   A task can wait for other tasks (e.g. Monday's task needs Marketing's Saturday task done first).
   • Task window → "🔗 Waits for": add / remove the tasks it needs. Also shows what is waiting on this task.
   • Timeline: arrows from each needed task to the task that waits. Drag the small ● on a bar's end onto another bar to link them.
     Red arrow = the needed task is due after the waiting task starts. Tap an arrow to remove the link.
   • List: 🔗 badge on tasks still waiting for something. Data: t.dep = [task ids] (synced with the task). */
const tdT=id=>(D.tasks||[]).find(x=>x.id===id);
const tkDeps=t=>(t&&t.dep||[]).map(tdT).filter(Boolean);
const tkNeededBy=t=>(D.tasks||[]).filter(x=>(x.dep||[]).includes(t.id));
const tkWaiting=t=>tkDeps(t).filter(d=>d.st!=='Done');
const tkDepCycle=(from,to)=>{/* would `to` waiting for `from` create a loop? (from already waits for to, directly or not) */const seen=new Set(),st=[from];while(st.length){const x=st.pop();if(x===to)return true;if(seen.has(x))continue;seen.add(x);((tdT(x)||{}).dep||[]).forEach(y=>st.push(y))}return false};
function tkDepAdd(waitId,needId){const t=tdT(waitId),n=tdT(needId);if(!t||!n||waitId===needId)return false;if((t.dep||[]).includes(needId)){toast('Already linked');return false}
 if(tkDepCycle(needId,waitId)){toast('That would make a loop — '+n.t.slice(0,30)+' already waits for this task');return false}
 t.dep=[...(t.dep||[]),needId];try{tkLog(t,{k:'ev',e:'dep',t:'Waits for: '+n.t})}catch(x){}
 const warn=n.due&&n.due>tStart(t);save();toast(warn?'Linked — but "'+n.t.slice(0,28)+'" is due '+fmt(n.due)+', after this task starts':'Linked: waits for "'+n.t.slice(0,30)+'"');return true}
function tkDepRm(waitId,needId){const t=tdT(waitId);if(!t)return;t.dep=(t.dep||[]).filter(x=>x!==needId);if(!t.dep.length)delete t.dep;const n=tdT(needId);try{tkLog(t,{k:'ev',e:'dep',t:'No longer waits for: '+(n?n.t:needId)})}catch(x){}save()}
/* ---- task window card ---- */
function tkDepCard(t){const can=isAdm()||t.o===S.me||t.by===S.me,W=tkDeps(t),N=tkNeededBy(t);
 const row=(x,rm)=>{const s=tkStageOf(x,tkStages(x.proj)),late=x.st!=='Done'&&x.due&&x.due<TODAY;return `<div class="tdep-r"><i style="background:${s.c}"></i><button class="tdep-t" data-a="tOpen" data-id="${x.id}">${h(x.t)}</button><small>${h(x.o?nmF(x.o):'—')} · ${x.st==='Done'?'<b class="ok">Done ✓</b>':`<span class="${late?'bad':''}">due ${x.due?fmt(x.due):'—'}</span>`}</small>${rm&&can?`<button class="tdep-x" data-a="tdepRm" data-w="${t.id}" data-n="${x.id}" aria-label="Remove link">✕</button>`:''}</div>`};
 const opts=(D.tasks||[]).filter(x=>x.id!==t.id&&x.st!=='Done'&&!(t.dep||[]).includes(x.id)).sort((a,b)=>String(a.due||'9').localeCompare(String(b.due||'9')));
 const wait=tkWaiting(t).length;
 return `<div class="tdep" id="tdep"><div class="tdep-h"><b>🔗 Waits for</b>${W.length?`<span class="tdep-s ${wait?'w':'ok'}">${wait?wait+' not done yet':'all done — good to go'}</span>`:''}</div>
  ${W.length?W.map(x=>row(x,true)).join(''):'<p class="tdep-e">Nothing — this task can start any time.</p>'}
  ${can?`<div class="tdep-add"><select id="tdepSel" aria-label="Pick a task this one waits for"><option value="">＋ Add a task this one needs first…</option>${opts.map(x=>`<option value="${x.id}">${h(x.t.slice(0,60))} · ${h(x.o?nmF(x.o):'—')}${x.due?' · '+fmt(x.due):''}</option>`).join('')}</select></div>`:''}
  ${N.length?`<div class="tdep-h2">Waiting on this task</div>${N.map(x=>row(x,false)).join('')}`:''}</div>`}
{const _o=A.tOpen;A.tOpen=function(e){const r=_o.apply(this,arguments);try{const t=tdT(e&&e.dataset&&e.dataset.id),w=document.querySelector('#ov .sheet .tkw')||document.querySelector('.sheet .tkw');
 if(t&&w&&!w.querySelector('#tdep')){const cards=[...w.children],sub=cards.find(c=>/subtasks/i.test((c.textContent||'').slice(0,40)));(sub||cards[cards.length-1]).insertAdjacentHTML(sub?'beforebegin':'afterend',tkDepCard(t))}}catch(x){}return r}}
const tdepRefresh=id=>{const c=document.getElementById('tdep'),t=tdT(id);if(c&&t)c.outerHTML=tkDepCard(t)};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='tdepSel'&&e.target.value){const id=S.tkId||(document.querySelector('#tdep [data-w]')||{dataset:{}}).dataset.w;const t=tdT(S.tkId);if(t&&tkDepAdd(t.id,e.target.value))tdepRefresh(t.id);else e.target.value=''}});
A.tdepRm=e=>{tkDepRm(e.dataset.w,e.dataset.n);tdepRefresh(e.dataset.w);toast('Link removed')};
/* ---- list: 🔗 badge ---- */
{const _l=tkList;tkList=function(){let o=_l.apply(this,arguments);(D.tasks||[]).forEach(t=>{const w=tkWaiting(t).length;if(!w)return;
 o=o.replace(`data-a="tOpen" data-id="${t.id}" title="`,`data-a="tOpen" data-id="${t.id}" data-dep="${w}" title="Waits for ${w} task${w>1?'s':''} · `)});return o}}
/* ---- timeline: link handle, arrows ---- */
{const _tb=tlxBody;tlxBody=function(){let o=_tb.apply(this,arguments);
 o=o.replace(/<div class="tlx-b([^"]*)" data-id="([^"]+)"/g,(m,c,id)=>{const t=tdT(id),w=t?tkWaiting(t).length:0;return `<div class="tlx-b${c}${w?' waits':''}" data-id="${id}"`});
 o=o.replace(/(<div class="tlx-b[^"]* can[^"]*" data-id="([^"]+)"[^>]*>)/g,(m,a,id)=>a+`<em class="tlx-lk" data-lk="${id}" title="Drag onto another task: that task will wait for this one"></em>`);
 return o.replace('<div class="tlx-grid"','<div class="tlx-grid" id="tlxg"')}}
function tlxArrows(){const g=document.getElementById('tlxg');if(!g)return;let svg=g.querySelector('svg.tlx-arr');if(svg)svg.remove();const gr=g.getBoundingClientRect();const P=[];
 g.querySelectorAll('.tlx-b[data-id]').forEach(b=>{const t=tdT(b.dataset.id);if(!t||!t.dep)return;const r2=b.getBoundingClientRect();
  t.dep.forEach(nid=>{const nb=g.querySelector(`.tlx-b[data-id="${nid}"]`);if(!nb)return;const r1=nb.getBoundingClientRect(),n=tdT(nid);
   const x1=r1.right-gr.left,y1=r1.top+r1.height/2-gr.top,x2=r2.left-gr.left,y2=r2.top+r2.height/2-gr.top,bad=n&&n.due&&n.due>tStart(t),mx=Math.max(x1+10,Math.min(x2-10,(x1+x2)/2));
   const d=x2>x1+20?`M${x1},${y1} H${mx} V${y2} H${x2-2}`:`M${x1},${y1} h10 V${(y1+y2)/2} H${x2-12} V${y2} H${x2-2}`;
   P.push(`<g class="tlx-a${bad?' bad':''}${n&&n.st==='Done'?' done':''}" data-w="${t.id}" data-n="${nid}"><path class="hit" d="${d}"/><path class="ln" d="${d}" marker-end="url(#tlxah${bad?'b':''})"/><title>${h((n||{}).t||'')} → ${h(t.t)}${bad?' — needed task is due after this one starts':''} · tap to remove</title></g>`)})});
 if(!P.length)return;g.insertAdjacentHTML('beforeend',`<svg class="tlx-arr" width="${g.scrollWidth}" height="${g.scrollHeight}"><defs><marker id="tlxah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#475467"/></marker><marker id="tlxahb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#D92D20"/></marker></defs>${P.join('')}</svg>`)}
{const _r=render;render=function(){const o=_r.apply(this,arguments);if(document.getElementById('tlxg'))requestAnimationFrame(tlxArrows);return o}}
addEventListener('resize',()=>{if(document.getElementById('tlxg'))tlxArrows()});
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('.tlx-arr g.tlx-a');if(!a)return;const t=tdT(a.dataset.w),n=tdT(a.dataset.n);if(!t||!n)return;
 if(!(isAdm()||t.o===S.me||t.by===S.me))return toast('Only people on the task can change links');if(confirm(`Remove link?\n\n"${t.t}" will no longer wait for "${n.t}".`)){tkDepRm(t.id,n.id);render();toast('Link removed')}});
/* drag the ● handle onto another bar */
let TLK=null;
document.addEventListener('pointerdown',e=>{const k=e.target.closest&&e.target.closest('.tlx-lk');if(!k)return;e.preventDefault();e.stopImmediatePropagation();const g=document.getElementById('tlxg'),gr=g.getBoundingClientRect(),r=k.getBoundingClientRect();
 TLK={from:k.dataset.lk,g,x0:r.left+r.width/2-gr.left,y0:r.top+r.height/2-gr.top};g.insertAdjacentHTML('beforeend',`<svg class="tlx-tmp" width="${g.scrollWidth}" height="${g.scrollHeight}"><path d=""/></svg>`);document.body.classList.add('tlx-linking')},true);
document.addEventListener('pointermove',e=>{if(!TLK)return;const gr=TLK.g.getBoundingClientRect(),p=TLK.g.querySelector('.tlx-tmp path');if(p)p.setAttribute('d',`M${TLK.x0},${TLK.y0} L${e.clientX-gr.left},${e.clientY-gr.top}`);
 document.querySelectorAll('.tlx-b.lkover').forEach(b=>b.classList.remove('lkover'));const el=document.elementFromPoint(e.clientX,e.clientY),b=el&&el.closest&&el.closest('.tlx-b');if(b&&b.dataset.id!==TLK.from)b.classList.add('lkover')},true);
document.addEventListener('pointerup',e=>{if(!TLK)return;const L=TLK;TLK=null;document.body.classList.remove('tlx-linking');const tmp=L.g.querySelector('.tlx-tmp');if(tmp)tmp.remove();document.querySelectorAll('.tlx-b.lkover').forEach(b=>b.classList.remove('lkover'));
 const el=document.elementFromPoint(e.clientX,e.clientY),b=el&&el.closest&&el.closest('.tlx-b');if(!b||b.dataset.id===L.from){toast('Drop the line on the task that should wait');return}
 const w=tdT(b.dataset.id);if(w&&!(isAdm()||w.o===S.me||w.by===S.me))return toast('Only people on that task can add links');if(tkDepAdd(b.dataset.id,L.from))render();e.stopPropagation()},true);
/* moving a needed task past a waiting task: warn */

document.head.insertAdjacentHTML('beforeend',`<style>
.tdep{border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:#fff;margin:10px 0}.tdep-h{display:flex;align-items:center;gap:8px;margin-bottom:6px}.tdep-h b{font-size:14px}
.tdep-s{font-size:11.5px;font-weight:700;border-radius:999px;padding:1px 8px}.tdep-s.w{background:#FFFAEB;color:#B54708}.tdep-s.ok{background:#ECFDF3;color:#067647}
.tdep-r{display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px dashed #EAECF0}.tdep-r i{width:8px;height:8px;border-radius:50%;flex:none}
.tdep-t{border:0;background:none;padding:0;font:inherit;font-size:13px;font-weight:600;color:#101828;cursor:pointer;text-align:left;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tdep-t:hover{color:#2F6BE0}
.tdep-r small{font-size:11.5px;color:#667085;white-space:nowrap}.tdep-r .ok{color:#067647}.tdep-r .bad{color:#C0392B;font-weight:600}.tdep-x{border:0;background:none;color:#98A2B3;cursor:pointer;padding:4px}.tdep-x:hover{color:#B42318}
.tdep-e{font-size:12.5px;color:#98A2B3;margin:2px 0 6px}.tdep-add select{width:100%;margin-top:6px;font-size:12.5px}.tdep-h2{font-size:11.5px;font-weight:700;color:#667085;text-transform:uppercase;letter-spacing:.04em;margin:10px 0 2px}
.tkg-open[data-dep]::before{content:'🔗';margin-right:4px;font-size:11px}
#tlxg{position:relative}.tlx-arr,.tlx-tmp{position:absolute;left:0;top:0;pointer-events:none;z-index:4;overflow:visible}
.tlx-arr .ln{fill:none;stroke:#475467;stroke-width:1.6}.tlx-arr .hit{fill:none;stroke:transparent;stroke-width:12;pointer-events:stroke;cursor:pointer}.tlx-arr g:hover .ln{stroke:#2F6BE0;stroke-width:2.2}
.tlx-arr .bad .ln{stroke:#D92D20;stroke-dasharray:5 3}.tlx-arr .done .ln{stroke:#12B76A;opacity:.6}
.tlx-tmp path{stroke:#2F6BE0;stroke-width:2;stroke-dasharray:4 3;fill:none}
.tlx-b{overflow:visible!important}.tlx-b span{overflow:hidden}.tlx-lk{position:absolute;right:-6px;top:50%;width:11px;height:11px;margin-top:-5.5px;border-radius:50%;background:#fff;border:2px solid #2F6BE0;cursor:crosshair;opacity:0;transition:opacity .12s;z-index:5}
.tlx-b:hover .tlx-lk,body.tlx-linking .tlx-lk{opacity:1}.tlx-b.lkover{outline:2px solid #2F6BE0;outline-offset:2px}.tlx-b.waits span::before{content:'🔗 ';font-size:10px}
</style>`);
/* ---- task window: change who is doing it ---- */
{const _o2=A.tOpen;A.tOpen=function(e){const r=_o2.apply(this,arguments);try{const t=tdT(e&&e.dataset&&e.dataset.id),w=document.querySelector('#ov .sheet .tkw')||document.querySelector('.sheet .tkw');
 if(t&&w&&!w.querySelector('#tkreas')&&(isAdm()||t.by===S.me||t.o===S.me)){const L=tkAllPeople();
  const html=`<div class="tkreas" id="tkreas"><label for="tkreasS">Assigned to</label><select id="tkreasS" data-id="${t.id}">${[...new Set([...(t.o?[t.o]:[]),...L])].map(k=>`<option value="${k}" ${k===t.o?'selected':''}>${h(nmF(k))}</option>`).join('')}</select><small>Change to hand this task to someone else</small></div>`;
  const tm=[...w.querySelectorAll('label')].find(l=>/^team$/i.test(l.textContent.trim()));const row=tm&&tm.closest('div')&&tm.closest('div').parentElement;
  (row||w.firstElementChild).insertAdjacentHTML(row?'beforebegin':'afterend',html)}}catch(x){}return r}}
document.addEventListener('change',e=>{if(!e.target||e.target.id!=='tkreasS')return;const t=tdT(e.target.dataset.id),v=e.target.value;if(!t||!v||v===t.o)return;const old=t.o;t.o=v;
 if(old)t.cc=[...new Set([...(t.cc||[]),old])].filter(k=>k!==v);t.with=(t.with||[]).filter(k=>k!==v);try{tkLog(t,{k:'ev',e:'own',t:'Assigned to '+nmF(v)+(old?' (was '+nmF(old)+')':'')})}catch(x){}
 save();toast('Assigned to '+nmF(v));const sh=document.querySelector('#ov .sheet');A.tOpen({dataset:{id:t.id}});render()});
document.head.insertAdjacentHTML('beforeend',`<style>.tkreas{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;align-items:center;background:#F5F8FF;border:1px solid #D9E3FF;border-radius:12px;padding:9px 12px;margin:0 0 10px}.tkreas label{font-size:11px;font-weight:800;color:#1E2B6B;text-transform:uppercase;letter-spacing:.04em}.tkreas select{font-weight:600}.tkreas small{grid-column:2;font-size:11px;color:#667085}</style>`);
