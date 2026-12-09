/* ===================== Task window v3 — clean details panel (Darshan, 9 Dec) =====================
   • One tidy details list: Assignee · Due date · Given by · Team · Company · Project · Stage.
     The old "Given by → Doing" box and the separate "Assigned to" box are merged into it.
   • Assignee can be anyone active: the task's team first, then "Other people" (e.g. Snehal for an Admin task).
   • Order below: Description, Subtasks, Waits for, Videos & files, Attachments, Updates.
   • Any change made in the window (rename, date, person, stage…) shows in the list behind at once. */
const w3Can=t=>!!t&&(isAdm()||t.by===S.me||t.o===S.me);
function w3Fix(w){if(!w||w.dataset.w3)return;const id=(w.querySelector('[data-id]')||{}).dataset;const t=id&&(D.tasks||[]).find(x=>x.id===id.id);if(!t)return;w.dataset.w3=1;
 const can=w3Can(t),hd=w.querySelector('.tkh');if(!hd)return;
 const row=(l,v,c='')=>`<div class="w3r ${c}"><span class="w3l">${l}</span><div class="w3v">${v}</div></div>`;
 const box=document.createElement('div');box.className='w3p';
 /* assignee */
 let sel=w.querySelector('#tkreasS');
 if(!sel&&can){const L=[...new Set([...(t.o?[t.o]:[]),...tkAllPeople()])];sel=document.createElement('select');sel.id='tkreasS';sel.dataset.id=t.id;sel.innerHTML=L.map(k=>`<option value="${k}" ${k===t.o?'selected':''}>${h(nmF(k))}</option>`).join('')}
 box.insertAdjacentHTML('beforeend',row('Assignee',`${t.o?av(nm(t.o)):'<span class="w3none">?</span>'}<span class="w3txt">${t.o?h(nmF(t.o)):'Nobody yet'}</span>`,'w3who'+(sel?' w3ed':'')));
 if(sel){sel.setAttribute('aria-label','Change who is doing this task');box.querySelector('.w3who .w3v').appendChild(sel)}
 /* due */
 const late=t.st!=='Done'&&t.due&&t.due<TODAY,dl=w.querySelector('.tkdue-ed input');
 box.insertAdjacentHTML('beforeend',row('Due date',`<span class="w3txt ${late?'w3late':''}">${t.due?fmt(t.due):'No date'}${late?' · late':''}</span>`,'w3due'+(dl?' w3ed':'')));
 if(dl){const lab=document.createElement('label');lab.className='tkdue-ed w3dl';lab.appendChild(dl);box.querySelector('.w3due .w3v').appendChild(lab)}
 /* given by */
 box.insertAdjacentHTML('beforeend',row('Given by',`${av(nm(t.by||'darshan'))}<span class="w3txt">${h(nmF(t.by||'darshan'))}</span>`));
 /* team · company · project · stage — move the live selects in */
 w.querySelectorAll('.tkwhere label').forEach(l=>{const s=l.querySelector('select');if(!s)return;const n=(l.querySelector('span')||{}).textContent||'';
  box.insertAdjacentHTML('beforeend',row(h(n),'','w3sel'));box.lastElementChild.querySelector('.w3v').appendChild(s)});
 ['.tkwho','.tkwhere','#tkreas'].forEach(q=>w.querySelectorAll(q).forEach(x=>x.remove()));
 const act=hd.querySelector('.tkact');(act||hd.lastElementChild).insertAdjacentElement('afterend',box);
 /* order of the sections */
 const sec=b=>[...w.querySelectorAll(':scope > .tksec')].find(s=>{const x=s.querySelector('.tksh b');return x&&b.test(x.textContent)});
 const seq=[sec(/^description/i),w.querySelector(':scope > .tksub'),w.querySelector(':scope > #tdep'),w.querySelector(':scope > .tkmed'),sec(/^attachments/i)].filter(Boolean);
 let at=hd;seq.forEach(s=>{at.insertAdjacentElement('afterend',s);at=s})}
new MutationObserver(()=>{try{document.querySelectorAll('#ov .tkw:not([data-w3])').forEach(w3Fix)}catch(x){console.warn(x)}}).observe(document.body,{childList:true,subtree:true});
/* "Assigned to" list: team first, then everyone else who is active */
{const _tw=tkTrimWho;tkTrimWho=function(root){_tw.apply(this,arguments);(root||document).querySelectorAll('#tkreasS').forEach(s=>{const t=(D.tasks||[]).find(x=>x.id===s.dataset.id);if(!t||s.dataset.w3o===(s.dataset.trim||'x'))return;s.dataset.w3o=s.dataset.trim||'x';
  const inTeam=new Set([...s.options].map(o=>o.value).filter(Boolean)),act=typeof tkStaffKeys==='function'?tkStaffKeys():[];
  const B=tkAllPeople().filter(k=>P[k]&&!inTeam.has(k)&&(!act.length||act.includes(k))).sort((a,b)=>nmF(a).localeCompare(nmF(b)));
  if(B.length)s.insertAdjacentHTML('beforeend',`<optgroup label="Other people">${B.map(k=>`<option value="${k}">${h(nmF(k))}</option>`).join('')}</optgroup>`)})}}
/* list behind updates at once after any change in the window */
{let tm=0;const _sv=save;save=function(){const o=_sv.apply(this,arguments);try{if(document.querySelector('#ov .tkw')&&S.v==='tasks'){clearTimeout(tm);tm=setTimeout(()=>{const a=document.activeElement;if(a&&a.closest&&a.closest('#main'))return;try{render()}catch(x){}},60)}}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
#ov .w3p{margin:12px 0 4px;border:1px solid #E4E7EC;border-radius:12px;padding:4px 0;background:#fff}
#ov .w3r{display:grid;grid-template-columns:104px 1fr;align-items:center;min-height:40px;padding:0 12px;border-radius:8px;position:relative}
#ov .w3r+.w3r{border-top:1px solid #F2F4F7}
#ov .w3l{font-size:12.5px;color:#667085;font-weight:600}
#ov .w3v{display:flex;align-items:center;gap:8px;min-width:0;font-size:14px;color:#101828;position:relative}
#ov .w3v .av{width:24px;height:24px;font-size:10px;flex:none}
#ov .w3txt{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.w3late{color:#C0392B!important}
#ov .w3none{width:24px;height:24px;border-radius:50%;border:1.5px dashed #98A2B3;display:inline-grid;place-items:center;color:#98A2B3;font-size:12px}
#ov .w3ed{cursor:pointer}#ov .w3ed:hover,#ov .w3sel:hover{background:#F5F8FF}
#ov .w3ed .w3v:after{content:'▾';color:#98A2B3;font-size:12px;margin-left:2px}
#ov .w3who select,#ov .w3dl{position:absolute;inset:-8px -12px -8px -116px;width:auto;height:auto;opacity:0;cursor:pointer;margin:0;border:0;padding:0}
#ov .w3dl input{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;cursor:pointer;border:0;margin:0;padding:0}
#ov .w3who select{font-size:16px}
#ov .w3sel select{width:100%;max-width:280px;height:32px!important;min-height:0!important;margin:0!important;border:1px solid transparent!important;background-color:transparent!important;box-shadow:none!important;font-size:14px!important;font-weight:600;color:#101828;padding:0 24px 0 8px!important;margin-left:-8px!important;border-radius:8px!important;cursor:pointer}
#ov .w3sel select:hover,#ov .w3sel select:focus{border-color:#D0D5DD!important;background-color:#fff!important}
#ov .w3sel select[data-ch=tkwS]{box-shadow:inset 3px 0 0 var(--sc)!important}
#ov .w3sel select:disabled{opacity:1;cursor:default}
#ov .tkw .tkst{margin-top:10px}
@media(max-width:700px){#ov .w3r{grid-template-columns:92px 1fr;min-height:42px}#ov .w3who select,#ov .w3dl{inset:-8px -12px -8px -104px}}
</style>`);
