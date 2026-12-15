/* 8 Dec (Darshan): staff see ONLY tasks they are part of — owner, given by, working with, copied, or a subtask assigned to them.
   A task shared by 2–3 people shows for all of them, and only that task. Admins (Darshan sir, Nameera ma'am, HR) see everything.
   "Who's doing what today" reads myTasks(), so staff see only people on the tasks they share. */
/* 9 Dec: a team manager sees every task of that team */
function tkLeads(pid){const p=pid&&(D.projects||[]).find(x=>x.id===pid);return !!(p&&p.lead&&p.lead===S.me)}
const tkInvolved=(t,me)=>t.o===me||t.by===me||(t.with||[]).includes(me)||(t.cc||[]).includes(me)||(t.check||[]).some(c=>c.o===me)||(t.log||[]).some(l=>(l.men||[]).includes(me)||(l.to||[]).includes(me)); /* 15 Dec: tagged / @mentioned people see the task too */
{const _m=myTasks;myTasks=function(){const L=_m.apply(this,arguments);if(isAdm()||(typeof isTop==='function'&&isTop())||(typeof isZen==='function'&&isZen())||!S.me)return L;
 const ids=new Set(L.map(t=>t.id));const extra=(D.tasks||[]).filter(t=>!ids.has(t.id)&&!t.del&&(tkInvolved(t,S.me)||tkLeads(t.proj)));
 return L.concat(extra).filter(t=>tkInvolved(t,S.me)||tkLeads(t.proj))}}
/* 9 Dec (Darshan): admins see EVERY active employee in "Who's doing what today" — people with nothing due today get a
   card that says "No work assigned today", listed after those with work. */
{const _w2=wdtData;wdtData=function(){const L=_w2.apply(this,arguments);if(!((typeof isAdm==='function'&&isAdm())||(typeof isTop==='function'&&isTop())))return L;
 const have=new Set(L.map(g=>g.k));let ks=[];try{const a=typeof tkStaffKeys==='function'?tkStaffKeys():[];ks=[...new Set([...a,...(typeof mwActive==='function'?mwActive(a):[])])].filter(k=>P[k]&&!/^h[cp]_/.test(k)&&P[k].kind!=='partner')}catch(e){}
 const extra=ks.filter(k=>!have.has(k)&&k!=='omadsul'&&!(typeof isGone==='function'&&isGone(k))).map(k=>({k,t:[],s:[],n:0,open:0}));return L.concat(extra.sort((a,b)=>nmF(a.k).localeCompare(nmF(b.k))))}}
{const _b=wdtBody;wdtBody=function(){let html=_b.apply(this,arguments);
 return html.replace(/<div class="wdb"><\/div>/g,'<div class="wdb"><div class="wdnone">No work assigned today</div></div>')}}
document.head.insertAdjacentHTML('beforeend','<style>.wdnone{padding:14px 4px;color:#98A2B3;font-size:13.5px;font-style:italic}</style>');
/* 9 Dec (Darshan): Today panel — department under each name (e.g. Himanshu · SMM); people who have left (Tanuja…) never listed */
const WDT_DEPT={mustafa:'Warehouse',samadhan:'Warehouse',abrar:'Warehouse',shubham:'Warehouse · Operations',zubair:'Warehouse Manager',yogesh:'Goa',atmaram:'Goa'};
function wdtDept(k){if(WDT_DEPT[k])return WDT_DEPT[k];
 if(k==='darshan')return 'Director';const pj=(D.projects||[]).filter(p=>(p.m||[]).includes(k)&&!/^all|bahiram|it team|xenmag/i.test(p.n||''));if(pj.length)return pj[0].n;
 const e=(D.emp||[]).find(x=>x.k===k);return e&&e.unit&&e.unit!=='—'?(typeof ORG_LBL!=='undefined'&&ORG_LBL[e.unit])||e.unit:''}
const wdtLeft=k=>{const e=(D.emp||[]).find(x=>x.k===k);return /^tanuja/i.test(String((P[k]||{}).n||k))||k==='omadsul'||(e&&e.st&&e.st!=='Active')};
{const _w3=wdtData;wdtData=function(){return _w3.apply(this,arguments).filter(g=>g.k==='_'||!wdtLeft(g.k))}}
{const _b2=wdtBody;wdtBody=function(){let html=_b2.apply(this,arguments);
 wdtData().forEach(g=>{if(g.k==='_')return;const d=wdtDept(g.k);if(!d)return;const nmH=`<b>${h(nmF(g.k))}</b>`;const i=html.indexOf(nmH+'<span class="wdn">');if(i<0)return;
  html=html.slice(0,i)+`<b>${h(nmF(g.k))}<small class="wddept">${h(d)}</small></b>`+html.slice(i+nmH.length)});return html}}
document.head.insertAdjacentHTML('beforeend','<style>.wddept{display:block;font-size:11.5px;font-weight:600;opacity:.85;margin-top:1px;letter-spacing:.01em}</style>');
