/* Who's doing what today — staff see only their own team's people (8 Dec, Darshan: Himanshu was seeing Darshan sir's and other teams' work).
   Admins (Darshan sir, Nameera ma'am, HR) still see everyone. Top people are never listed for staff. */
{const _w=wdtData;wdtData=function(){const L=_w.apply(this,arguments);if((typeof isAdm==='function'&&isAdm())||(typeof isTop==='function'&&isTop()))return L;
 const mine=new Set([S.me]);(typeof myProjects==='function'?myProjects():[]).forEach(p=>(p.m||[]).forEach(k=>mine.add(k)));
 const top=typeof TOP!=='undefined'?TOP:['darshan','nameera'];
 return L.filter(g=>g.k===S.me||(g.k!=='_'&&mine.has(g.k)&&!top.includes(g.k)&&!(P[g.k]&&['boss','hr'].includes(P[g.k].kind))))}}
