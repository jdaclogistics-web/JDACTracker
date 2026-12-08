/* 8 Dec (Darshan): staff see ONLY tasks they are part of — owner, given by, working with, copied, or a subtask assigned to them.
   A task shared by 2–3 people shows for all of them, and only that task. Admins (Darshan sir, Nameera ma'am, HR) see everything.
   "Who's doing what today" reads myTasks(), so staff see only people on the tasks they share. */
const tkInvolved=(t,me)=>t.o===me||t.by===me||(t.with||[]).includes(me)||(t.cc||[]).includes(me)||(t.check||[]).some(c=>c.o===me);
{const _m=myTasks;myTasks=function(){const L=_m.apply(this,arguments);if(isAdm()||(typeof isTop==='function'&&isTop())||(typeof isZen==='function'&&isZen())||!S.me)return L;
 const ids=new Set(L.map(t=>t.id));const extra=(D.tasks||[]).filter(t=>!ids.has(t.id)&&!t.del&&tkInvolved(t,S.me));
 return L.concat(extra).filter(t=>tkInvolved(t,S.me))}}
