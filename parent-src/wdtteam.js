/* 8 Dec (Darshan): staff see ONLY tasks they are part of — owner, given by, working with, copied, or a subtask assigned to them.
   A task shared by 2–3 people shows for all of them, and only that task. Admins (Darshan sir, Nameera ma'am, HR) see everything.
   "Who's doing what today" reads myTasks(), so staff see only people on the tasks they share. */
const tkInvolved=(t,me)=>t.o===me||t.by===me||(t.with||[]).includes(me)||(t.cc||[]).includes(me)||(t.check||[]).some(c=>c.o===me);
{const _m=myTasks;myTasks=function(){const L=_m.apply(this,arguments);if(isAdm()||(typeof isTop==='function'&&isTop())||(typeof isZen==='function'&&isZen())||!S.me)return L;
 const ids=new Set(L.map(t=>t.id));const extra=(D.tasks||[]).filter(t=>!ids.has(t.id)&&!t.del&&tkInvolved(t,S.me));
 return L.concat(extra).filter(t=>tkInvolved(t,S.me))}}
/* 9 Dec (Darshan): admins see EVERY active employee in "Who's doing what today" — people with nothing due today get a
   card that says "No work assigned today", listed after those with work. */
{const _w2=wdtData;wdtData=function(){const L=_w2.apply(this,arguments);if(!((typeof isAdm==='function'&&isAdm())||(typeof isTop==='function'&&isTop())))return L;
 const have=new Set(L.map(g=>g.k));let ks=[];try{const a=typeof tkStaffKeys==='function'?tkStaffKeys():[];ks=[...new Set([...a,...(typeof mwActive==='function'?mwActive(a):[])])].filter(k=>P[k]&&!/^h[cp]_/.test(k)&&P[k].kind!=='partner')}catch(e){}
 const extra=ks.filter(k=>!have.has(k)&&k!=='omadsul'&&!(typeof isGone==='function'&&isGone(k))).map(k=>({k,t:[],s:[],n:0,open:0}));return L.concat(extra.sort((a,b)=>nmF(a.k).localeCompare(nmF(b.k))))}}
{const _b=wdtBody;wdtBody=function(){let html=_b.apply(this,arguments);
 return html.replace(/<div class="wdb"><\/div>/g,'<div class="wdb"><div class="wdnone">No work assigned today</div></div>')}}
document.head.insertAdjacentHTML('beforeend','<style>.wdnone{padding:14px 4px;color:#98A2B3;font-size:13.5px;font-style:italic}</style>');
