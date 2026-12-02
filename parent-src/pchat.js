/* ===== Team chat on the server (2 Dec 2026) =====
   Before: groups + messages lived only in this browser, so nobody else ever got them.
   Now: new / changed messages and groups go to the server within a second and every member's panel pulls them
   every few seconds (and when the tab comes back). The server rings members' phones for each new message.
   Messages that existed only in this browser before today stay local (not pushed), so no old test data spreads. */
const PC={on:false,since:'',snapM:{},snapG:{},t:null,busy:false,base:null,timer:null};
const pcJ=x=>{try{const {_srv,...r}=x;return JSON.stringify(r)}catch(_){return ''}};
const pcBaseKey=()=>'jdac_pchat_base_'+(S.me||'');
function pcBase(){if(PC.base)return PC.base;let b=null;try{b=JSON.parse(localStorage.getItem(pcBaseKey())||'null')}catch(_){}
 if(!b){b={ids:(D.msgs||[]).map(m=>m.id).filter(Boolean),at:new Date().toISOString()};try{localStorage.setItem(pcBaseKey(),JSON.stringify(b))}catch(_){}}
 PC.base={ids:new Set(b.ids),at:b.at};return PC.base}
const pcMembersEmp=g=>[...new Set([...(g&&g.m||[]),...(g&&g.who||[])])].map(k=>TS&&TS.emp&&TS.emp[k]&&TS.emp[k].id).filter(Boolean);
async function pcPush(){if(!PC.on||PC.busy)return;const base=pcBase(),G=[],M=[];
 (D.groups||[]).forEach(g=>{if(!g||!g.id)return;const j=pcJ(g);if(PC.snapG[g.id]!==j&&(isAdm()||(g.m||[]).includes(S.me)))G.push({g,j})});
 (D.msgs||[]).forEach(m=>{if(!m||!m.id||!m.g)return;if(base.ids.has(m.id)&&!(m.id in PC.snapM))return;const j=pcJ(m);if(PC.snapM[m.id]!==j)M.push({m,j})});
 if(!G.length&&!M.length)return;PC.busy=true;
 try{for(let i=0;i<Math.max(G.length,M.length);i+=50){const gs=G.slice(i,i+50),ms=M.slice(i,i+50);
   await lapi('POST','/api/pchat/push',{groups:gs.map(x=>x.g),msgs:ms.map(x=>({...x.m,to:pcMembersEmp((D.groups||[]).find(g=>g.id===x.m.g))}))});
   gs.forEach(x=>PC.snapG[x.g.id]=x.j);ms.forEach(x=>PC.snapM[x.m.id]=x.j)}}
 catch(e){console.warn('chat push',e&&e.message)}finally{PC.busy=false}}
async function pcPull(){if(!PC.on)return;let r;try{r=await lapi('GET','/api/pchat'+(PC.since?'?since='+encodeURIComponent(PC.since):''))}catch(e){return}
 if(!r)return;let ch=false;D.groups=D.groups||[];D.msgs=D.msgs||[];
 (r.groups||[]).forEach(g=>{const i=D.groups.findIndex(x=>x.id===g.id),j=pcJ(g);if(i<0){D.groups.push(g);ch=true}else if(pcJ(D.groups[i])!==j){D.groups[i]={...D.groups[i],...g};ch=true}PC.snapG[g.id]=pcJ(i<0?g:D.groups[i])});
 (r.msgs||[]).forEach(m=>{const i=D.msgs.findIndex(x=>x.id===m.id),j=pcJ(m);if(i<0){D.msgs.push(m);ch=true}else if(pcJ(D.msgs[i])!==j){D.msgs[i]=m;ch=true}PC.snapM[m.id]=j});
 if(r.now)PC.since=r.now;
 if(ch){try{_saveRaw()}catch(_){}const ae=document.activeElement;const typing=ae&&(ae.id==='msg'||ae.tagName==='TEXTAREA'||(ae.tagName==='INPUT'&&ae.type!=='checkbox'));if(!typing)render()}}
async function pcStart(){if(PC.on||!(typeof tsOn==='function'&&tsOn())||!S.me)return;PC.on=true;
 try{await lapi('POST','/api/pchat/me',{key:S.me})}catch(e){console.warn('chat key',e&&e.message)}
 pcBase();await pcPull();await pcPush();
 PC.timer=setInterval(()=>{if(document.visibilityState==='visible'){pcPull()}},5000)}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&PC.on)pcPull()});
{const _sv=save;save=function(){_sv.apply(this,arguments);if(PC.on){clearTimeout(PC.t);PC.t=setTimeout(pcPush,250)}}}
/* start once the live login is ready */
setInterval(()=>{if(!PC.on)pcStart()},2000);
