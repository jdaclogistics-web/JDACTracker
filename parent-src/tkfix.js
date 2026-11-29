/* ===================== Tasks · Calendar & Timeline follow the header (30 Nov audit) =====================
   Calendar and Timeline used their own project/person pickers, so with SMM chosen in the header the week
   timeline still showed Accounts tasks. Now both follow the team picker, the person filter, project, search and
   date filter exactly like Board and List. The Timeline's own pickers drive the header filters. */
{const _m=myTasks;myTasks=function(){const L=_m.apply(this,arguments);if(S.v!=='tasks'||isMob())return L;const v=tkView();if(v!=='cal'&&v!=='time')return L;
 let R=L;if(S.kp&&S.kp!=='all'&&!S.tkpj)R=R.filter(t=>t.proj===S.kp);if(S.kw&&S.kw!=='all')R=R.filter(t=>t.o===S.kw||(t.with||[]).includes(S.kw));return R}}
{const _v=V.tasks;V.tasks=function(){if(!isMob()&&tkView()==='time'){S.tlp='all';S.tlo='all'}return _v.apply(this,arguments)}}
document.addEventListener('change',e=>{const k=e.target&&e.target.dataset&&e.target.dataset.ch;if(isMob()||S.v!=='tasks')return;
 if(k==='tlP'){S.kp=e.target.value;S.tkpj='';S.tlp='all';render()}if(k==='tlO'){S.kw=e.target.value;S.tlo='all';render()}});
/* the timeline's project/person pickers show the header choice */
{const _t=tl4;tl4=function(){let o=_t.apply(this,arguments);if(isMob())return o;const kp=S.kp&&S.kp!=='all'?S.kp:'all',kw=S.kw&&S.kw!=='all'?S.kw:'all';
 o=o.replace(/(<select class="t4sel" data-ch="tlP"[^>]*>)([\s\S]*?)(<\/select>)/,(m,a,b,c)=>a+b.replace(/ selected/g,'').replace(`value="${kp}"`,`value="${kp}" selected`)+c)
  .replace(/(<select class="t4sel" data-ch="tlO"[^>]*>)([\s\S]*?)(<\/select>)/,(m,a,b,c)=>a+b.replace(/ selected/g,'').replace(`value="${kw}"`,`value="${kw}" selected`)+c);return o}}
