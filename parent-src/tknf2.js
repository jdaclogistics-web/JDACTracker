/* ===================== New task form — compact, Asana-style (Darshan, 8 Dec) =====================
   Title (big) with a small 🎙 inside it · description · property rows (label | control):
   Assignee · Due date · Team · Project · Priority · More options · footer: Cancel / Create task.
   Same fields & ids as before, only re-arranged, so saving works exactly as it did.
   "Speak task" no longer sits on the toolbar / home — it is the 🎙 in the title. */
const T2MIC='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/></svg>';
function t2Form(f){if(!f||f.dataset.t2)return;const q=s=>f.querySelector(s);const nt=q('#nt');if(!nt)return;f.dataset.t2=1;f.classList.add('t2');
 const sp=q('.m2spk');if(sp)sp.remove();
 const tw=document.createElement('div');tw.className='t2ti';nt.replaceWith(tw);tw.appendChild(nt);nt.placeholder='Task name';
 if(typeof A.vtOpen==='function')tw.insertAdjacentHTML('beforeend',`<button type="button" class="t2mic" data-a="vtOpen" title="Speak the task" aria-label="Speak the task">${T2MIC}</button>`);
 const nd=q('#nd');if(nd){nd.placeholder='Add a description…';nd.rows=2}
 const P=document.createElement('div');P.className='t2p';
 const row=(lab,cls,...els)=>{els=els.filter(Boolean);if(!els.length)return;const r=document.createElement('div');r.className='t2r '+(cls||'');r.innerHTML=`<div class="t2l">${lab}</div><div class="t2c"></div>`;els.forEach(e=>r.lastChild.appendChild(e));P.appendChild(r)};
 const who=q('#tkfwho'),ox=q('.tkox'),due=q('#ndue'),du=q('#ndu'),team=q('#npj'),pj=q('#npp3'),hi=q('.tknf-hi'),more=q('details.tknf-m');
 row('👤 Assignee','who',who,ox);
 if(du)du.style.marginTop='0';row('📅 Due date','due',due,du);
 row('👥 Team','',team);row('📁 Project','',pj);
 if(hi){const s=hi.querySelector('span');if(s)s.textContent='High priority'}row('⚑ Priority','',hi);
 if(more){const s=more.querySelector('summary');if(s)s.innerHTML='Repeat, checklist, tags, link, file'}row('⋯ More','more',more);
 const anchor=nd||tw;anchor.after(P);
 /* drop the old, now-empty wrappers and labels */
 f.querySelectorAll(':scope > .tknf-g, :scope > label').forEach(x=>{if(!x.querySelector('input,select,textarea,button'))x.remove()});
 const g=q(':scope > .tknf-g');if(g&&!g.querySelector('select,input,.chips'))g.remove();
 const ft=q('.tknf-f');if(ft){const b=ft.querySelector('[data-a="tCreate"]');if(b){b.style.marginTop='0';b.classList.remove('w');b.textContent='Create task'}ft.insertAdjacentHTML('afterbegin','<button type="button" class="btn sec" data-a="closeM">Cancel</button>');f.appendChild(ft)}
 setTimeout(()=>{try{nt.focus()}catch(x){}},50)}
new MutationObserver(()=>{document.querySelectorAll('.sheet .tknf:not([data-t2])').forEach(t2Form)}).observe(document.body,{childList:true,subtree:true});
/* toolbar + home: no separate "Speak task" button (it lives in the new-task form now) */
{const strip=()=>{document.querySelectorAll('[data-a="vtOpen"]').forEach(b=>{if(b.closest('.sheet')||b.classList.contains('t2mic'))return;b.remove()})};
 const _r=render;render=function(){const o=_r.apply(this,arguments);try{strip()}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
.sheet:has(.tknf.t2) .pmh{padding:14px 18px!important;margin-bottom:6px}.sheet:has(.tknf.t2) .pmh h2{font-size:18px}.sheet:has(.tknf.t2) .pmh small{display:none}
.tknf.t2{display:flex;flex-direction:column;gap:0;padding:4px 4px 0!important}
.t2ti{position:relative}.t2ti #nt{width:100%;font-size:20px!important;font-weight:700;border:0!important;border-bottom:1px solid #EAECF0!important;border-radius:0!important;padding:10px 44px 10px 2px!important;height:auto!important;background:none!important;box-shadow:none!important;outline:0}
.t2ti #nt:focus{border-bottom-color:#24408E!important}
.t2mic{position:absolute;right:2px;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:10px;border:1px solid #E4E7EC;background:#fff;color:#6D28D9;display:grid;place-items:center;cursor:pointer}.t2mic:hover{background:#F5F3FF;border-color:#C4B5FD}
.tknf.t2 #nd{border:0!important;background:#F9FAFB!important;border-radius:10px!important;min-height:44px!important;margin:10px 0 4px;padding:9px 10px!important;font-size:14px;resize:vertical}
.t2p{display:flex;flex-direction:column;margin:6px 0 4px}
.t2r{display:grid;grid-template-columns:118px minmax(0,1fr);align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid #F2F4F7;min-height:44px}.t2r:last-child{border-bottom:0}
.t2l{font-size:13px;font-weight:600;color:#667085;white-space:nowrap}
.t2c{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0}
.t2c select,.t2c input[type=date]{height:34px!important;min-height:0!important;margin:0!important;font-size:14px!important;border-radius:9px!important;padding:0 10px!important;width:auto!important;max-width:100%;min-width:180px}
.t2c .chips{margin:0!important;gap:5px!important}.t2c .chips button{height:30px!important;padding:0 11px!important;font-size:13px!important;margin:0!important}
.t2r.due .t2c{gap:8px}.t2r.due input[type=date]{min-width:150px}
.t2r.who .t2c>div{margin:0!important}.t2r.who .tkox select{min-width:0!important;height:30px!important;font-size:13px!important;border-style:dashed!important}
.t2c .tknf-hi{display:flex;align-items:center;gap:8px;margin:0!important;font-weight:600;color:#344054;cursor:pointer}.t2c .tknf-hi input{width:17px!important;height:17px!important;min-height:0!important;margin:0!important;accent-color:#D92D20}
.t2r.more{align-items:start}.t2r.more .t2l{padding-top:9px}.t2c details.tknf-m{width:100%;border:0!important;background:none!important;padding:0!important;margin:0!important}
.t2c details.tknf-m>summary{padding:8px 0!important;font-size:13px;color:#24408E;font-weight:600;cursor:pointer;list-style:none}.t2c details.tknf-m>summary::-webkit-details-marker{display:none}
.t2c details.tknf-m[open]>summary{color:#667085}
.tknf.t2 .tknf-f{display:flex!important;justify-content:flex-end;gap:8px;padding:12px 0 2px;border-top:1px solid #EAECF0;margin-top:6px}
.tknf.t2 .tknf-f .btn{height:40px;padding:0 18px;margin:0!important}.tknf.t2 .tknf-f [data-a="tCreate"]{min-width:150px}
@media (max-width:600px){.t2r{grid-template-columns:1fr;gap:4px;padding:8px 0}.t2c select,.t2c input[type=date]{min-width:0;width:100%!important}.t2ti #nt{font-size:18px!important}}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>
.tknf.t2 .m2spk{display:none!important}
.tknf.t2 .tknf-f .btn{flex:none!important;width:auto!important}
.t2r.due .t2c{flex-wrap:nowrap}.t2r.due .chips{flex-wrap:nowrap!important}.t2r.due .chips button{padding:0 9px!important}.t2r.due input[type=date]{min-width:0!important;width:140px!important;flex:none}
@media (max-width:600px){.t2r.due .t2c{flex-wrap:wrap}.t2r.due .chips{flex-wrap:wrap!important}}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>.t2r.due .chips button:nth-child(n+4){display:none!important}@media (max-width:600px){.t2r.due .chips button:nth-child(n+4){display:inline-flex!important}}</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>@media (max-width:600px){.t2r{grid-template-columns:86px minmax(0,1fr)!important;gap:8px!important;padding:6px 0!important}.t2l{font-size:12.5px;white-space:normal}.t2c .chips button{height:30px!important;padding:0 10px!important;font-size:13px!important}.t2c select,.t2c input[type=date]{height:36px!important;font-size:14px!important}.t2r.due input[type=date]{width:100%!important}.tknf.t2 #nd{min-height:40px!important}}</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>.t2r.who .chips{flex-wrap:wrap!important;overflow:visible!important}.t2r.who .t2c>*{max-width:100%}</style>`);
