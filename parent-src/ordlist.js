/* ===================== Orders · date filter + List "Group by" (23 Dec) =====================
   Same as the CRM date filter (All time · Today · Yesterday · Last 7 / 30 days · This month · Last month · Custom dates),
   by the date the order was placed — board, list, customers and accounts all follow it.
   List view gets the Tasks-style "Group by" bar: Stage, Website, Customer, Salesman, Assigned to, Payment, Date, City,
   Delivery, Warehouse — several levels, tap a group heading to fold it. */
const ORDG=[['status','Stage'],['co','Website'],['cust','Customer'],['by','Salesman'],['asg','Assigned to'],['pay','Payment'],['day','Date'],['city','City'],['mode','Delivery'],['wh','Warehouse']];
const ordgGet=()=>{try{return JSON.parse(localStorage.getItem('ordg')||'null')||['status']}catch(e){return ['status']}};
const ordgSet=L=>{try{localStorage.setItem('ordg',JSON.stringify(L))}catch(e){}};
ORD.fold=ORD.fold||{};
function ordDtRange(){const x=S.ordDt||{k:'all'};switch(x.k){case 'today':return [TODAY,TODAY];case 'yest':{const y=addD(TODAY,-1);return [y,y]}case '7':return [addD(TODAY,-6),TODAY];case '30':return [addD(TODAY,-29),TODAY];
 case 'month':return [cmdMonth(0)[0],TODAY];case 'lmonth':return cmdMonth(-1);case 'custom':return x.f||x.t?[x.f||'0000-00-00',x.t||'9999-12-31']:null;default:return null}}
const ordDtLabel=()=>{const x=S.ordDt||{k:'all'};if(x.k==='custom'){const r=ordDtRange();return r?`${r[0]>'0000'?fmt(r[0]):'…'} – ${r[1]<'9999'?fmt(r[1]):'…'}`:'All time'}return (CMD_P.find(p=>p[0]===x.k)||CMD_P[0])[1]};
const ordDay=o=>{const d=new Date(new Date(o.created_at).getTime()+330*60000);return d.toISOString().slice(0,10)};
const ordInDt=o=>{const r=ordDtRange();if(!r)return true;const d=ordDay(o);return d>=r[0]&&d<=r[1]};
/* the date filter applies to everything that lists orders */
{const _f=ordFilt;ordFilt=function(){return _f.apply(this,arguments).filter(ordInDt)}}
{const _i=ordInvs;ordInvs=function(L,emp){return _i(L.filter(ordInDt),emp)}}
if(typeof ordShops==='function'){const _s=ordShops;ordShops=function(){const keep=ORD.list;ORD.list=keep.filter(ordInDt);try{return _s.apply(this,arguments)}finally{ORD.list=keep}}}
A.ordDt=()=>{const x=S.ordDt||{k:'all'};sheet(`<div class="cmdtf"><h2>Show orders from</h2><div class="cmdp">${CMD_P.filter(p=>p[0]!=='custom').map(([k,l])=>`<button class="${x.k===k?'on':''}" data-a="ordDtSet" data-k="${k}">${l}</button>`).join('')}</div>
 <div class="cmdc"><b>Custom dates</b><div class="row" style="gap:8px"><div style="flex:1"><label for="odtF">From</label><input id="odtF" type="date" value="${x.k==='custom'&&x.f||''}" max="${TODAY}"></div><div style="flex:1"><label for="odtT">To</label><input id="odtT" type="date" value="${x.k==='custom'&&x.t||''}" max="${TODAY}"></div></div><button class="btn w" style="margin-top:10px" data-a="ordDtCustom">Apply dates</button></div></div>`)};
A.ordDtSet=e=>{S.ordDt={k:e.dataset.k};try{saveS()}catch(x){}closeM();render()};
A.ordDtCustom=()=>{const f=val('odtF'),t=val('odtT');if(!f&&!t)return toast('Pick a from or to date');if(f&&t&&f>t)return toast('From date is after the To date');S.ordDt={k:'custom',f,t};try{saveS()}catch(x){}closeM();render()};
/* date button next to the Open / Unpaid / All filters */
{const _v=V.orders;V.orders=function(){const x=_v.apply(this,arguments);if(typeof x!=='string')return x;const on=(S.ordDt||{k:'all'}).k!=='all';
 const b=isMob()?`<button class="cmdm ${on?'on':''}" data-a="ordDt" aria-label="Order date: ${h(ordDtLabel())}" title="${h(ordDtLabel())}">📅</button>`:`<button class="btn sm sec ord-dt ${on?'on':''}" data-a="ordDt" title="Filter by order date">📅 ${h(ordDtLabel())}</button>${on&&!isMob()?`<button class="btn sm sec" data-a="ordDtSet" data-k="all" aria-label="Clear date filter">✕</button>`:''}`;
 const i=x.indexOf('data-a="ordF"');if(i<0)return x;const j=x.lastIndexOf('<button',i);return j<0?x:x.slice(0,j)+b+x.slice(j)}}
/* ---------- List with Group by ---------- */
var ordgVal=(o,g)=>{switch(g){case 'status':return [o.status,o.status,ordTag(o.status)];
 case 'co':{const I=typeof FM_I!=='undefined'&&FM_I[o.co];const c=ordCoI(o.co);return [o.co,I?I[0]+' · '+I[1]:c[1],I?I[2]:c[2]]}
 case 'cust':{const n=o.shop||o.cust||'—';return [n.toLowerCase(),n,'#475467']}
 case 'by':{const n=o.by_name||'Website / not known';return [n,n,'#2F6BE0']}
 case 'asg':return o.asg?[o.asg,typeof fmNm==='function'?fmNm(o.asg):o.asg,'#0E7490']:['_','Not assigned','#98A2B3'];
 case 'pay':return o.paid?['1','Paid','#15803D']:['0','Unpaid','#B45309'];
 case 'day':{const d=ordDay(o);return [d,d===TODAY?'Today':d===addD(TODAY,-1)?'Yesterday':new Date(d+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}),'#7C3AED']}
 case 'city':{const c=(o.city||'').trim();return c?[c.toLowerCase(),c,'#0E7490']:['_','No city','#98A2B3']}
 case 'mode':return o.mode==='jdac'?['jdac','🚚 jdac.in','#1D4ED8']:o.mode==='self'?['self','🛵 Self-delivery','#C2410C']:['_','Not booked yet','#98A2B3'];
 case 'wh':{const w=(o.wh||'').trim();return w?[w.toLowerCase(),'🏭 '+w,'#4B5E2A']:['_','No warehouse','#98A2B3']}}return ['_','—','#98A2B3']};
const ordgName=g=>(ORDG.find(x=>x[0]===g)||[g,g])[1];
{const _l=ordList;ordList=function(L,emp){const GL=ordgGet().filter(g=>ORDG.some(x=>x[0]===g));
 const bar=`<div class="tkg-bar ordg-bar" aria-label="Group by"><span class="tkg-l">Group by</span>
  ${GL.length?GL.map((k,i)=>`${i?'<span class="tkg-then" aria-hidden="true">›</span>':''}<span class="tkg-pill"><i class="tkg-n">${i+1}</i>${ordgName(k)}<button data-a="ordgRm" data-g="${k}" aria-label="Stop grouping by ${ordgName(k)}">✕</button></span>`).join(''):`<span class="tkg-empty">Pick a level to group the list — add more for sub-groups</span>`}
  <span class="sp"></span>${GL.some(g=>['status','asg','pay'].includes(g))?'<small class="xs mut hide-m">Drag a row onto a heading to move it</small>':''}${GL.length?`<button class="tkg-x" data-a="ordgClear">Clear</button>`:''}
  <span class="tkg-add"><select data-ch="ordgPick" aria-label="Add a group level"><option value="">＋ Add level</option>${ORDG.filter(([k])=>!GL.includes(k)&&(k!=='co'||ORD.co==='fmcg')).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></span></div>`;
 if(!L.length||!GL.length)return bar+_l(L,emp);
 const full=_l(L,emp),th=(full.match(/<thead>[\s\S]*?<\/thead>/)||[''])[0],cols=(th.match(/<th/g)||[]).length||9;
 const rowOf=new Map();L.forEach(o=>{const m=_l([o],emp).match(/<tbody>([\s\S]*)<\/tbody>/);rowOf.set(o.id,m?m[1].replace('<tr data-a="ordOpen"','<tr draggable="true" class="ordg-r" data-a="ordOpen"'):'')});
 const ord=g=>g==='day'?(a,b)=>b.k.localeCompare(a.k):g==='status'?(a,b)=>ORD.st.s.indexOf(a.k)-ORD.st.s.indexOf(b.k):(a,b)=>b.T.length-a.T.length||String(a.l).localeCompare(String(b.l));
 const nest=(T,lv,pre)=>{if(lv>=GL.length)return T.map(o=>rowOf.get(o.id)).join('');const g=GL[lv],M=new Map();
  T.forEach(o=>{const [k,l,c]=ordgVal(o,g);if(!M.has(k))M.set(k,{k,l,c,T:[]});M.get(k).T.push(o)});
  return [...M.values()].sort(ord(g)).map(x=>{const id=pre+'|'+g+':'+x.k,shut=!!ORD.fold[id],sum=x.T.reduce((a,o)=>a+o.total,0),unp=x.T.filter(o=>!o.paid&&!ORD.st.x.includes(o.status)).length;
   return `<tr class="tkl-g tkg-h tkg-l${lv}" data-a="ordgFold" data-k="${h(id)}" style="--lv:${lv};--gc:${x.c}"><td colspan="${cols}"><span class="tkg-ar">${shut?'▸':'▾'}</span>${lv?'':`<small class="tkg-lab">${ordgName(g)}</small>`}<i style="background:${x.c}"></i><b>${h(x.l)}</b> <span>${x.T.length}</span><small>${inr(sum)}</small>${unp?`<small class="bad">${unp} unpaid</small>`:''}</td></tr>${shut?'':nest(x.T,lv+1,id)}`}).join('')};
 return bar+`<div class="ord-tw tkg-t ordg-t"><table class="ord-t">${th}<tbody>${nest(L,0,'')}</tbody></table></div>`}}
A.ordgRm=e=>{ordgSet(ordgGet().filter(g=>g!==e.dataset.g));render()};
A.ordgClear=()=>{ordgSet([]);render()};
A.ordgFold=e=>{const k=e.dataset.k;ORD.fold[k]=!ORD.fold[k];render()};
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.ch==='ordgPick'&&t.value){const L=ordgGet();if(!L.includes(t.value))L.push(t.value);ordgSet(L);render()}});
/* drag a row onto a Stage / Assigned to / Payment heading to change it */
let ORDG_DRAG=null;
document.addEventListener('dragstart',e=>{const r=e.target.closest&&e.target.closest('.ordg-t tr.ordg-r');if(!r)return;ORDG_DRAG=r.dataset.id;r.classList.add('dragging');try{e.dataTransfer.setData('text/plain',r.dataset.id);e.dataTransfer.effectAllowed='move'}catch(x){}});
document.addEventListener('dragend',()=>{ORDG_DRAG=null;document.querySelectorAll('.ordg-t .dragging,.ordg-t .drop').forEach(x=>x.classList.remove('dragging','drop'))});
const ordgTgt=e=>{const t=e.target.closest&&e.target.closest('.ordg-t tr.tkg-h');if(!t)return null;const seg=String(t.dataset.k).split('|').pop(),i=seg.indexOf(':');const g=seg.slice(0,i),k=seg.slice(i+1);return ['status','asg','pay'].includes(g)?{t,g,k}:null};
document.addEventListener('dragover',e=>{if(!ORDG_DRAG)return;const x=ordgTgt(e);document.querySelectorAll('.ordg-t .drop').forEach(y=>y!==(x&&x.t)&&y.classList.remove('drop'));if(!x)return;e.preventDefault();x.t.classList.add('drop')});
document.addEventListener('drop',async e=>{if(!ORDG_DRAG)return;const x=ordgTgt(e);if(!x)return;e.preventDefault();const o=ORD.list.find(y=>y.id==ORDG_DRAG);ORDG_DRAG=null;if(!o)return;
 try{if(x.g==='status'){if(o.status===x.k)return;if(typeof ordSales==='function'&&ordSales())return toast('Only the order team changes the stage');const r=await ordApi('POST','/api/orders/'+o.id,{status:x.k});Object.assign(o,r.order||{status:x.k});toast(o.inv_no+' → '+x.k)}
  else if(x.g==='asg'){const v=x.k==='_'?'':x.k;if(typeof fmOwner==='function'&&!fmOwner(o.co))return toast('Only the website owner assigns orders');const r=await ordApi('POST','/api/orders/'+o.id,{asg:v,asgName:typeof fmNm==='function'?fmNm(v):v});Object.assign(o,r.order||{asg:v||null});toast(v?'Assigned to '+fmNm(v):'Unassigned')}
  else if(x.g==='pay'){const v=x.k==='1';if(!!o.paid===v)return;const r=await ordApi('POST','/api/orders/'+o.id,{paid:v,pay:v?'Cash':''});Object.assign(o,r.order||{paid:v});toast(v?'Marked paid':'Marked unpaid')}
  render()}catch(er){toast(er.message||'Could not change')}});
document.head.insertAdjacentHTML('beforeend',`<style>
.ordg-t tr.ordg-r{cursor:grab}.ordg-t tr.dragging{opacity:.45}.ordg-t tr.tkg-h.drop td{outline:2px dashed var(--gc);outline-offset:-3px}
.ordg-bar{margin-bottom:8px}.ordg-t tr.tkg-h td{background:color-mix(in srgb,var(--gc) 7%,#fff);cursor:pointer;padding-left:calc(10px + var(--lv)*18px)}
.ordg-t tr.tkg-h td i{display:inline-block;width:9px;height:9px;border-radius:3px;margin:0 6px 0 4px}.ordg-t tr.tkg-h td>span:not(.tkg-ar){font-weight:700;color:#667085;margin-left:4px}.ordg-t tr.tkg-h td small{margin-left:8px;color:#667085}.ordg-t tr.tkg-h td small.bad{color:#B45309}
.ord-dt.on{background:#EEF2FB;border-color:#2F6BE0;color:#1D4ED8}
</style>`);
