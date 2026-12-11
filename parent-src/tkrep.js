/* 11 Dec (Darshan): recurring (daily) tasks — e.g. Nameera's morning workload check.
   A daily task has no due date: every new day it comes back fresh (status To do, all subtasks unticked).
   Turn it on/off from the task window → "🔁 Repeat daily". */
const tkIsRep=t=>t&&t.rep==='daily';
function tkRepSweep(){let ch=false;(D.tasks||[]).forEach(t=>{
 /* no repeated subtasks on daily tasks (same title only once) */
 if(tkIsRep(t)&&Array.isArray(t.check)){const seen=new Set(),L=t.check.filter(c=>{const k=String(c.t||'').trim().toLowerCase();if(seen.has(k))return false;seen.add(k);return true});if(L.length!==t.check.length){t.check=L;ch=true}}if(!tkIsRep(t)||t.repDay===TODAY)return;t.repDay=TODAY;t.due=TODAY;delete t.start;
 if(t.st==='Done'||t.st==='Stuck'){t.st='To do';delete t.doneMsg;delete t.doneAt}(t.check||[]).forEach(c=>{c.d=false;delete c.due});ch=true});if(ch)try{save()}catch(x){}}
{const _r=render;render=function(){try{if(S.me)tkRepSweep()}catch(x){}return _r.apply(this,arguments)}}
A.tkRepT=e=>{const t=(D.tasks||[]).find(x=>String(x.id)===String(e.dataset.id));if(!t)return;
 if(tkIsRep(t)){delete t.rep;delete t.repDay;toast('Repeat off — this is a one-time task again')}else{t.rep='daily';t.repDay=TODAY;t.due=TODAY;delete t.start;t.type='Daily';toast('🔁 Repeats every day — no due date')}
 save();const id=t.id;render();try{A.tOpen({dataset:{id}})}catch(x){}};
{const _o=A.tOpen;A.tOpen=function(e){const r=_o.apply(this,arguments);try{const id=e&&e.dataset&&e.dataset.id,t=(D.tasks||[]).find(x=>String(x.id)===String(id));const act=document.querySelector('#ov .tkact');
 if(t&&act&&!act.querySelector('.tkrepb')&&(isAdm()||t.by===S.me||t.o===S.me))act.insertAdjacentHTML('beforeend',`<button class="tkrepb ${tkIsRep(t)?'on':''}" data-a="tkRepT" data-id="${h(String(t.id))}" aria-pressed="${tkIsRep(t)}">${tkIsRep(t)?'🔁 Repeats daily ✓':'🔁 Repeat daily'}</button>`);
 if(t&&tkIsRep(t)){const st=document.querySelector('#ov .tkst span');st&&(st.textContent='🔁 Daily task — comes back fresh every morning');const fx=()=>document.querySelectorAll('#ov .w3due .w3v').forEach(v=>{if(!v.querySelector('.tkrep'))v.innerHTML='<span class="tkrep">🔁 Every day</span>'});fx();setTimeout(fx,80);setTimeout(fx,400)}}catch(x){}return r}}
document.head.insertAdjacentHTML('beforeend',`<style>.tkrepb{border:1px solid #C7D2FE;background:#EEF2FF;color:#3730A3;border-radius:10px;padding:7px 12px;font-weight:700;cursor:pointer}.tkrepb.on{background:#3730A3;color:#fff;border-color:#3730A3}
.tkrep{display:inline-flex;align-items:center;gap:4px;background:#EEF2FF;color:#3730A3;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:800;white-space:nowrap}</style>`);
