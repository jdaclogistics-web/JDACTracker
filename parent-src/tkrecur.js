/* 22 Dec (Darshan): recurring tasks (daily / weekly / monthly …) are marked 🔁 in the list, and one button next to
   "Show completed" hides them, so only the one-time tasks are left. Remembered on this device. */
const tkRecur=t=>!!t&&((typeof tkIsRep==='function'&&tkIsRep(t))||(typeof repOn==='function'&&repOn(t))||(t.rep&&typeof t.rep==='object'&&t.rep.on!==false&&!!t.rep.f));
function tkRecLbl(t){const r=t&&t.rep;if(r==='daily')return 'Daily';if(r&&typeof r==='object'){const f=String(r.f||'');return f==='daily'?'Daily':f==='weekly'?'Weekly':f==='monthly'?'Monthly':f==='yearly'?'Yearly':'Repeats'}return 'Repeats'}
const tkRecTip=t=>{try{return typeof repLbl==='function'&&t.rep&&typeof t.rep==='object'?repLbl(t.rep):'Repeats every day'}catch(e){return 'Repeats'}};
const tkRecHid=()=>{try{return localStorage.getItem('tkRecHid')==='1'}catch(e){return false}};
A.tkRecT=()=>{try{localStorage.setItem('tkRecHid',tkRecHid()?'0':'1')}catch(e){}render()};
{const _m=myTasks;myTasks=function(){const L=_m.apply(this,arguments);if(S.v!=='tasks'||!tkRecHid())return L;return L.filter(t=>!tkRecur(t))}}
const tkRecChip=t=>tkRecur(t)?`<span class="tkrec" title="${h(tkRecTip(t))}">🔁 ${tkRecLbl(t)}</span>`:'';
document.head.insertAdjacentHTML('beforeend','<style>.tkrec{display:inline-flex;align-items:center;gap:3px;margin-left:6px;padding:1px 8px;border-radius:999px;background:#EEF4FF;color:#3538CD;border:1px solid #C7D7FE;font-size:11.5px;font-weight:700;white-space:nowrap;vertical-align:middle}.tkrec-m{margin:0 4px 0 0;font-size:11px;padding:0 7px}.tkg-rec.on{background:#EEF4FF;border-color:#6172F3;color:#3538CD}</style>');
/* phone: a 🔁 chip in the filter row and a 🔁 badge on every recurring task card */
if(typeof mtkHead==='function'){const _h=mtkHead;mtkHead=function(){const o=_h.apply(this,arguments);return o.replace('<div class="mtkf">',`<div class="mtkf"><button class="${tkRecHid()?'on':''}" data-a="tkRecT" aria-pressed="${tkRecHid()}">🔁 ${tkRecHid()?'Show recurring':'Hide recurring'}</button>`)}}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(S.v==='tasks'&&isMob()){const M=new Map((D.tasks||[]).filter(tkRecur).map(t=>[String(t.id),t]));
 document.querySelectorAll('.mtk .m2r[data-id],.mtk .mtkc[data-id]').forEach(el=>{const t=M.get(String(el.dataset.id));if(!t||el.querySelector('.tkrec'))return;const m=el.querySelector('.m2m')||el.querySelector('.mtkc2');if(m)m.insertAdjacentHTML('afterbegin',tkRecChip(t).replace('class="tkrec"','class="tkrec tkrec-m"'))});
 const fl=document.querySelector('.mtk .m2fl');if(fl&&!fl.querySelector('[data-a=tkRecT]'))fl.insertAdjacentHTML('beforeend',`<button class="${tkRecHid()?'on':''}" data-a="tkRecT" aria-pressed="${tkRecHid()}">🔁 ${tkRecHid()?'Show recurring':'Hide recurring'}</button>`)}}catch(e){}return o}}
