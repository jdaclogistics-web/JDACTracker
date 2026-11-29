/* ===================== New task · simplified layout =====================
   Visible: what needs to be done · details · Project + Due · Who · High priority · Assign.
   Everything else (repeat, checklist, tags, target, link, file) sits under "More options". */
{const _tf=taskForm;taskForm=function(d){const o=_tf.apply(this,arguments);try{const t=document.createElement('template');t.innerHTML=o;const c=t.content,q=s=>c.querySelector(s),x=s=>{const e=q(s);return e?e.outerHTML:''};
 const nt=q('#nt');if(nt){nt.placeholder='What needs to be done?';nt.setAttribute('aria-label','Task')}const nd=q('#nd');if(nd){nd.placeholder='Details or expected result (optional)';nd.setAttribute('aria-label','Details')}
 const fl=q('input[type=file]'),file=fl?fl.closest('label').outerHTML:'',np=q('#np'),hi=np&&np.checked;
 const due=q('#ndu');if(due)due.setAttribute('aria-label','Due date');
 const more=[['nty','Repeat'],['nck','Checklist · one per line'],['ntg','Tags'],['ntr','Number / revenue target'],['nlk','Reference link']].map(([id,l])=>q('#'+id)?`<div class="tkm-${id}"><label for="${id}">${l}</label>${x('#'+id)}</div>`:'').join('');
 const btn=q('[data-a=tCreate]');if(btn)btn.textContent='Assign task';
 return `<div class="tknf">${x('#nt')}${x('#nd')}
 <div class="tknf-g"><div><label for="npp">Project</label>${x('#npp')}${x('#tkpib')}</div><div><label>Due</label>${x('#ndue')}${x('#ndu')}</div></div>
 <label>Who? <span class="xs mut" style="font-weight:500">tap 2 or more for a shared task</span></label>${x('#tkfwho')}${x('#no')}${x('#npj')}${x('#nc')}
 <details class="tknf-m"><summary>More options <span>repeat · checklist · tags · link · file</span></summary><div class="tknf-mg">${more}</div>${file}</details>
 <div class="tknf-f"><label class="tknf-hi"><input type="checkbox" id="np" ${hi?'checked':''}><span>⚑ High priority</span></label>${btn?btn.outerHTML:''}</div></div>`}catch(e){return o}}}
document.head.insertAdjacentHTML('beforeend',`<style>
.tknf #nt{font-size:17px!important;font-weight:600;min-height:52px}.tknf #nd{min-height:56px!important;height:56px;margin-top:8px;font-size:14px}
.tknf-g{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:12px;margin-top:4px}.tknf-g>div{min-width:0}
.tknf-g #ndue{flex-wrap:wrap;gap:6px}.tknf-g #ndue button{padding:7px 11px!important;font-size:13px!important}.tknf-g #ndu{margin-top:6px!important;min-height:40px}
.tknf .tkpib{margin:6px 0 0}.tknf .tkpib .lnk{margin-left:0}
.tknf-m{margin-top:14px;border:1px solid var(--line);border-radius:12px;padding:0 12px;background:#fff}.tknf-m summary{cursor:pointer;padding:11px 0;font-weight:700;font-size:13.5px;color:#344054;list-style:none;display:flex;align-items:center;gap:8px}.tknf-m summary::-webkit-details-marker{display:none}.tknf-m summary:before{content:'+';width:20px;height:20px;border-radius:6px;background:#F2F4F7;display:grid;place-items:center;font-weight:800}.tknf-m[open] summary:before{content:'–'}.tknf-m summary span{font-weight:500;color:var(--mut);font-size:12px}
.tknf-mg{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}.tknf-mg .tkm-nck,.tknf-mg .tkm-nlk{grid-column:1/-1}.tknf-m>label.btn{margin:8px 0 12px}
.tknf-f{display:flex;align-items:center;gap:12px;margin-top:14px;padding:4px 0 2px}.tknf-f .btn{flex:1;margin:0!important}
.tknf-hi{display:flex;align-items:center;gap:8px;margin:0!important;cursor:pointer;font-weight:700;color:#344054;white-space:nowrap}.tknf-hi input{width:20px;height:20px;min-height:20px;margin:0;accent-color:#C0392B;flex:none}.tknf-hi input:checked+span{color:#C0392B}
@media(max-width:560px){.tknf-g{grid-template-columns:1fr}.tknf-mg{grid-template-columns:1fr}}
</style>`);

/* ---- more than one person on a task: first picked = owner, others = "with" (also in the task chat) ---- */
const tkWithAll=t=>[t.o,...(t.with||[])].filter(Boolean);
{const _c=A.tCreate;A.tCreate=function(e){const box=document.getElementById('nwho');let sel=box?[...box.querySelectorAll('button.on')].map(b=>b.dataset.k):[];
 if(box&&box.dataset.multi==='1'){if(!sel.length)return toast('Pick who will do it');const no=document.getElementById('no');if(no)no.value=sel[0]}
 const n=D.tasks.length;const r=_c.apply(this,arguments);if(D.tasks.length>n&&sel.length>1){const t=D.tasks[D.tasks.length-1];t.with=sel.slice(1);t.cc=[...new Set([...(t.cc||[]),...t.with])];save();render();toast('Assigned to '+sel.map(nmF).join(' + '))}return r}}
{const _m=myTasks;myTasks=function(){const L=_m.apply(this,arguments);if(isAdm())return L;const extra=(D.tasks||[]).filter(t=>(t.with||[]).includes(S.me)&&!L.includes(t));return extra.length?[...L,...extra]:L}}
{const _kc=kCard;kCard=function(t){let o=_kc.apply(this,arguments);if((t.with||[]).length)o=o.replace(/(<div class="km">[^<]*?)(<\/div>)/,`$1 +${t.with.length}$2`);return o}}
{const _w=tkWin;tkWin=function(t){let o=_w.apply(this,arguments);if((t.with||[]).length)o=o.replace(/(<small>Doing<b>)([^<]*)(<\/b>)/,(m,a,b,c)=>a+h(tkWithAll(t).map(nmF).join(' + '))+c);return o}}
