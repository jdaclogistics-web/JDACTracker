/* ===================== CRM · List view (9 Dec, Darshan) =====================
   Same as the Tasks list: Board · List · WhatsApp · Calls.
   • "Group by" bar: drag a column heading onto it (or "+ Add level"); drag more headings for sub-groups; ✕ / Clear.
   • Click a heading (Stage, Owner, Source, Tags, Added) → tick list to hide values (remembered on this device).
   • Stage and Owner change right in the row; the customer name opens the lead. Groups fold open / closed. */
const CMG=[['stage','Stage'],['who','Owner'],['src','Source'],['tag','Tag'],['added','Added'],['last','Last activity']];
const cmgName=k=>(CMG.find(x=>x[0]===k)||[0,k])[1];
const cmgGet=()=>{if(Array.isArray(S.cmgL))return S.cmgL;let v=[];try{v=JSON.parse(localStorage.getItem('cmgL')||'[]')}catch(e){}S.cmgL=Array.isArray(v)?v.filter(k=>CMG.some(x=>x[0]===k)):[];return S.cmgL};
const cmgSave=L=>{S.cmgL=L;try{localStorage.setItem('cmgL',JSON.stringify(L))}catch(e){}};
const cmgAdd=(k,at)=>{const L=cmgGet().filter(x=>x!==k);L.splice(at==null?L.length:at,0,k);cmgSave(L)};
S.cmgx=S.cmgx||{};
const cmgSortGet=()=>{try{return JSON.parse(localStorage.getItem('cmgSort')||'null')||{k:'last',d:-1}}catch(e){return {k:'last',d:-1}}};
const cmgSortSet=v=>{try{localStorage.setItem('cmgSort',JSON.stringify(v))}catch(e){}};
const cmLastAt=c=>{try{const m=typeof waLast==='function'?waLast(c):null;return String(c.at||'')+' '+String((m&&m.at)||'')}catch(e){return String(c.at||'')}};
function cmgDay(d){if(!d)return [9,'No date','#98A2B3'];d=String(d).slice(0,10);if(d===TODAY)return [0,'Today','#1F9D55'];if(d===addD(TODAY,-1))return [1,'Yesterday','#2F6BE0'];if(d>=addD(TODAY,-6))return [2,'This week','#7A2E8E'];if(d>=addD(TODAY,-30))return [3,'This month','#B8860B'];return [4,'Older','#667085']}
const cmgStage=c=>{const k=cmColOf(c),x=CM_COL.find(y=>y[0]===k)||CM_COL[0];return {k,n:x[1],c:x[3]||'#2F6BE0',i:CM_COL.indexOf(x)}};
/* column filters */
const CMCF={stage:'Stage',who:'Owner',src:'Source',tag:'Tags',added:'Added',last:'Last activity'};
function cmcfGet(){if(S.cmcf)return S.cmcf;let v=null;try{v=JSON.parse(localStorage.getItem('cmcf')||'null')}catch(e){}S.cmcf=v&&typeof v==='object'?v:{};return S.cmcf}
const cmcfSave=()=>{try{localStorage.setItem('cmcf',JSON.stringify(S.cmcf))}catch(e){}};
function cmcfVals(k,c){switch(k){case 'stage':return [cmgStage(c).n];case 'who':return [c.to?nmF(c.to):'Not assigned'];case 'src':return [c.src||'No source'];
 case 'tag':return (c.tags||[]).length?c.tags.map(String):['No tag'];case 'added':return [cmgDay(c.created||c.at)[1]];case 'last':return [cmgDay(c.at)[1]]}return ['']}
const cmcfPass=(c,skip)=>{const F=cmcfGet();return Object.keys(F).every(k=>k===skip||!(F[k]||[]).length||cmcfVals(k,c).some(v=>!F[k].includes(v)))};
const cmcfOn=k=>(cmcfGet()[k]||[]).length>0;
function cmListView(L0){const GL=cmgGet(),L=L0.filter(c=>cmcfPass(c)),srt=cmgSortGet();
 const cols=[['name','Customer'],...[['stage','Stage'],['who','Owner'],['src','Source'],['tag','Tags'],['added','Added'],['last','Last activity']].filter(([k])=>!GL.includes(k))];
 const canOwn=!(typeof cmJunior==='function'&&cmJunior()),OWN=typeof cmOwners==='function'?cmOwners():STAFF;
 const dt=d=>{if(!d)return '<span class="mut">—</span>';d=String(d).slice(0,10);return d===TODAY?'Today':d===addD(TODAY,-1)?'Yesterday':fmt(d)};
 const cell={
  name:c=>{const n=(typeof cxName==='function'?cxName(c):c.n)||c.ph||'New customer',m=typeof waLast==='function'?waLast(c):null;
   return `<td class="tkl-t cml-n"><div class="tkg-line"><button class="tkg-open" data-a="cmlOpen" data-id="${c.id}" title="Open ${h(n)}">${h(n)}</button>${c.unread?'<span class="cml-un" title="Unread"></span>':''}</div><small class="cml-ph">${h(c.ph||'')}${m&&m.t?' · '+h(String(m.t).slice(0,60)):''}</small></td>`},
  stage:c=>{const s=cmgStage(c);return `<td><select class="tkg-ed tkg-st" data-ch="cmlStg" data-id="${c.id}" aria-label="Stage" style="--sc:${s.c}">${CM_COL.map(x=>`<option value="${x[0]}" ${x[0]===s.k?'selected':''}>${h(x[1])}</option>`).join('')}</select></td>`},
  who:c=>canOwn?`<td><select class="tkg-ed tkg-who" data-ch="waTo" data-id="${c.id}" aria-label="Owner"><option value="">Not assigned</option>${[...new Set([...(c.to?[c.to]:[]),...OWN])].map(k=>`<option value="${k}" ${c.to===k?'selected':''}>${h(nmF(k))}</option>`).join('')}</select></td>`:`<td>${c.to?h(nmF(c.to)):'<span class="mut">Not assigned</span>'}</td>`,
  src:c=>`<td>${c.src?`<span class="cml-src">${h(c.src)}</span>`:'<span class="mut">—</span>'}</td>`,
  tag:c=>`<td>${(c.tags||[]).length?c.tags.slice(0,3).map(x=>`<em class="tkg-tag">${h(x)}</em>`).join('')+(c.tags.length>3?`<small class="mut">+${c.tags.length-3}</small>`:''):'<span class="mut">—</span>'}</td>`,
  added:c=>`<td>${dt(c.created)}${typeof cmCameTm==='function'&&cmCameTm(c)?` <small class="mut">${cmCameTm(c)}</small>`:''}</td>`,
  last:c=>`<td>${dt(c.at)}</td>`};
 const row=(c,lv,cs)=>`<tr class="tkg-r cml-r ${S.cmd===c.id?'on':''}" data-cid="${c.id}" draggable="true" style="--sc:${cmgStage(c).c};--lv:${lv};--gc:${(cs&&cs[0])||'#2F6BE0'}">${cols.map(([k])=>cell[k](c)).join('')}</tr>`;
 const keyOf=(g,c)=>{if(g==='stage'){const s=cmgStage(c);return [[s.k,s.n,s.c,s.i]]}
  if(g==='who'){const k=c.to||'_';return [[k,k==='_'?'Not assigned':nmF(k),k==='_'?'#98A2B3':'#2F6BE0',k==='_'?'~':nmF(k)]]}
  if(g==='src')return [[c.src||'_',c.src||'No source','#0B8A8A',c.src||'~']];
  if(g==='tag')return (c.tags||[]).length?c.tags.map(x=>[x,x,'#0B8A8A',String(x).toLowerCase()]):[['_','No tag','#98A2B3','~']];
  const [o,l,col]=cmgDay(g==='added'?(c.created||c.at):c.at);return [[l,l,col,o]]};
 const sv=c=>srt.k==='added'?String(c.created||''):srt.k==='name'?String((typeof cxName==='function'?cxName(c):c.n)||'').toLowerCase():cmLastAt(c);
 const sorter=(a,b)=>{const x=sv(a),y=sv(b);return (x<y?-1:x>y?1:0)*srt.d};
 const nest=(T,lv,path,cs=[])=>{if(lv>=GL.length){const Q=T.slice().sort(sorter),lk='l:'+path,lim=(S.cmLim&&S.cmLim[lk])||100;return Q.slice(0,lim).map(c=>row(c,lv,cs)).join('')+(Q.length>lim?`<tr class="cml-more"><td colspan="${cols.length}"><button class="cmmore" data-a="cmMoreL" data-t="${h(lk)}">Show ${Math.min(100,Q.length-lim)} more · ${Q.length-lim} left</button></td></tr>`:'')}const g=GL[lv],G=[];
  T.forEach(c=>keyOf(g,c).forEach(([k,l,col,o])=>{let x=G.find(y=>y.k===k);if(!x){x={k,l,c:col,o,T:[]};G.push(x)}x.T.push(c)}));
  G.sort((a,b)=>typeof a.o==='number'&&typeof b.o==='number'?a.o-b.o:String(a.o).localeCompare(String(b.o)));
  return G.map(x=>{const id=path+'/'+g+':'+x.k,shut=S.cmgx[id],un=x.T.filter(c=>!c.to).length,gc=/^#[0-9a-f]{6}$/i.test(x.c||'')?x.c:'#2F6BE0';
   return `<tr class="tkl-g tkg-h tkg-l${lv} cml-g" data-a="cmgFold" data-k="${h(id)}" data-gg="${g}" data-gv="${h(x.k)}" style="--lv:${lv};--gc:${gc}"><td colspan="${cols.length}"><span class="tkg-ar">${shut?'▸':'▾'}</span>${lv?'':`<small class="tkg-lab">${cmgName(g)}</small>`}${g==='who'&&x.k!=='_'?av(nm(x.k),'s'):`<i style="background:${x.c}"></i>`}<b>${h(x.l)}</b> <span>${x.T.length}</span>${g!=='who'&&un?`<small>${un} not assigned</small>`:''}</td></tr>${shut?'':nest(x.T,lv+1,id,cs.concat(gc))}`}).join('')};
 const bar=`<div class="tkg-bar" id="cmgbar" aria-label="Group by"><span class="tkg-l">Group by</span>
  ${GL.length?GL.map((k,i)=>`${i?'<span class="tkg-then" aria-hidden="true">›</span>':''}<span class="tkg-pill" draggable="true" data-cmgp="${k}"><i class="tkg-n">${i+1}</i>${cmgName(k)}<button data-a="cmgRm" data-g="${k}" aria-label="Stop grouping by ${cmgName(k)}">✕</button></span>`).join(''):`<span class="tkg-empty">Drag a column heading here to group the list — drag more to add sub-groups</span>`}
  <span class="sp"></span>${GL.length?`<button class="tkg-x" data-a="cmgClear">Clear</button>`:''}
  <span class="tkg-add"><select data-ch="cmgPick" aria-label="Add a group level"><option value="">＋ Add level</option>${CMG.filter(([k])=>!GL.includes(k)).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></span></div>`;
 const sortBtn=k=>`<button class="tkg-sort" data-a="cmgSort" data-k="${k}" title="Sort">${srt.k===k?(srt.d<0?'↓':'↑'):'↕'}</button>`;
 const head=`<thead><tr>${cols.map(([k,l])=>k==='name'?`<th>${l}${sortBtn('name')}</th>`:`<th draggable="true" data-cmg="${k}" ${CMCF[k]?`data-cmcf="${k}"`:''} class="tkcf-th ${cmcfOn(k)?'on':''}" title="Click to filter · drag up to the Group by bar"><i class="tkg-grip" aria-hidden="true">⠿</i>${l}${k==='added'||k==='last'?sortBtn(k):''}<span class="tkcf-ic" aria-hidden="true">${cmcfOn(k)?'⏷':'▾'}</span></th>`).join('')}</tr></thead>`;
 const F=cmcfGet(),hid=Object.keys(F).filter(k=>(F[k]||[]).length);
 const fbar=hid.length?`<div class="tkcf-bar">Filtered: ${hid.map(k=>`<button data-a="cmcfOpen" data-k="${k}">${CMCF[k]||k}: hiding ${F[k].map(h).join(', ')}</button>`).join('')}<button class="clr" data-a="cmcfClear">Show everything</button></div>`:'';
 const body=L.length?`<tbody>${nest(L,0,'')}</tbody>`:`<tbody><tr><td colspan="${cols.length}" class="mut" style="padding:20px">No customers here${hid.length?' — some are hidden by the filters above':''}</td></tr></tbody>`;
 return bar+fbar+`<div class="tkl tkg-t cmlv"><table>${head}${body}</table></div><p class="xs mut cml-tip">Drag a customer onto a group heading to move them there (stage or owner).</p>`}
/* view tab + view */
{const _t=cmTools;cmTools=function(){const o=_t.apply(this,arguments),v=S.cmv||'board';if(/data-t="list"/.test(o))return o;
 return o.replace(/(<button class="[^"]*" data-a="cmV" data-t="board"[\s\S]*?<\/button>)/,`$1<button class="${v==='list'?'on':''}" data-a="cmV" data-t="list" role="tab" aria-selected="${v==='list'}">${ic('t_list')||''}<span>List</span></button>`)}}
{const _cv=crmView;crmView=function(){if((S.cmv||'board')!=='list'||S.cmq)return _cv.apply(this,arguments);const T=myWaTeams();const all=cmList();
 if(!T.length)return _cv.apply(this,arguments);const L=typeof cmFilt==='function'?cmFilt(all):all,d=S.cmd&&all.find(x=>x.id===S.cmd);if(!d)S.cmd=null;
 return cmTools(all)+cmListView(L)+(d?`<div class="cmover">${cmDrawer(d)}</div>`:'')}}
/* actions */
A.cmlOpen=e=>{S.cmdClick=1;A.cmOpen(e)};
A.cmgRm=e=>{e.stopPropagation&&e.stopPropagation();cmgSave(cmgGet().filter(x=>x!==e.dataset.g));render()};
A.cmgClear=()=>{cmgSave([]);render()};
A.cmgFold=e=>{const k=e.dataset.k;S.cmgx[k]=!S.cmgx[k];render()};
A.cmgSort=e=>{e.stopPropagation&&e.stopPropagation();const s=cmgSortGet(),k=e.dataset.k;cmgSortSet(s.k===k?{k,d:-s.d}:{k,d:k==='name'?1:-1});render()};
A.cmcfClear=()=>{S.cmcf={};cmcfSave();render()};
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset)return;
 if(t.dataset.ch==='cmgPick'&&t.value){cmgAdd(t.value);render()}
 if(t.dataset.ch==='cmlStg'){const c=waGet(t.dataset.id),x=CM_COL.find(y=>y[0]===t.value);if(c&&x)cmSetStg(c,x[2][0])}},true);
/* drag: column heading / pill → Group by bar;  a customer row → a group heading */
let CMGD=null,CMRD=null;
document.addEventListener('dragstart',e=>{const th=e.target.closest&&e.target.closest('th[data-cmg],.tkg-pill[data-cmgp]');if(th){CMGD=th.dataset.cmg||th.dataset.cmgp;e.dataTransfer.setData('text/plain',CMGD);e.dataTransfer.effectAllowed='move';document.body.classList.add('tkg-dragging');return}
 const r=e.target.closest&&e.target.closest('tr.cml-r[data-cid]');if(r){CMRD=r.dataset.cid;e.dataTransfer.setData('text/plain','');e.dataTransfer.effectAllowed='move';r.classList.add('cml-drag')}});
document.addEventListener('dragend',()=>{CMGD=null;CMRD=null;document.body.classList.remove('tkg-dragging');document.querySelectorAll('#cmgbar.over,.cml-g.over,.cml-drag').forEach(b=>b.classList.remove('over','cml-drag'))});
document.addEventListener('dragover',e=>{const b=e.target.closest&&e.target.closest('#cmgbar');if(b&&CMGD){e.preventDefault();b.classList.add('over');return}
 const g=e.target.closest&&e.target.closest('tr.cml-g');if(g&&CMRD&&['stage','who'].includes(g.dataset.gg)){e.preventDefault();document.querySelectorAll('.cml-g.over').forEach(x=>x!==g&&x.classList.remove('over'));g.classList.add('over')}});
document.addEventListener('drop',e=>{const b=e.target.closest&&e.target.closest('#cmgbar');if(b&&CMGD){e.preventDefault();e.stopPropagation();const k=CMGD;CMGD=null;
  const pills=[...b.querySelectorAll('.tkg-pill')].filter(p=>p.dataset.cmgp!==k);let at=pills.length;for(let i=0;i<pills.length;i++){const r=pills[i].getBoundingClientRect();if(e.clientX<r.left+r.width/2){at=i;break}}
  cmgAdd(k,at);document.body.classList.remove('tkg-dragging');render();toast('Grouped by '+cmgGet().map(cmgName).join(' › '));return}
 const g=e.target.closest&&e.target.closest('tr.cml-g');if(g&&CMRD){e.preventDefault();e.stopPropagation();const c=waGet(CMRD);CMRD=null;if(!c)return;
  if(g.dataset.gg==='stage'){const x=CM_COL.find(y=>y[0]===g.dataset.gv);if(x&&cmColOf(c)!==x[0])cmSetStg(c,x[2][0]);else render()}
  else if(g.dataset.gg==='who'){if(typeof cmJunior==='function'&&cmJunior())return toast('Only a manager can change the owner');const k=g.dataset.gv==='_'?null:g.dataset.gv;if(c.to!==k){c.to=k;waLog(c,k?'Assigned to '+nmF(k):'Unassigned');save();render();toast(k?'Given to '+nmF(k):'Unassigned')}}}},true);
document.addEventListener('dragleave',e=>{const b=e.target.closest&&e.target.closest('#cmgbar,.cml-g');if(b&&!b.contains(e.relatedTarget))b.classList.remove('over')});
/* touch: tap a heading adds it as the next group level */
document.addEventListener('click',e=>{const th=e.target.closest&&e.target.closest('.cmlv th[data-cmg]');if(!th||e.target.closest('.tkg-sort'))return;e.preventDefault();e.stopPropagation();
 if(matchMedia('(pointer:coarse)').matches&&!th.dataset.cmcf){cmgAdd(th.dataset.cmg);render();return}if(th.dataset.cmcf)A.cmcfOpen({dataset:{k:th.dataset.cmcf},_el:th})},true);
/* heading filter pop-up (same look as Tasks) */
A.cmcfOpen=e=>{const k=e.dataset.k;document.querySelectorAll('.tkcfp').forEach(x=>x.remove());const F=cmcfGet(),L=(typeof cmFilt==='function'?cmFilt(cmList()):cmList()).filter(c=>cmcfPass(c,k));
 const cnt=new Map();L.forEach(c=>cmcfVals(k,c).forEach(v=>cnt.set(v,(cnt.get(v)||0)+1)));(F[k]||[]).forEach(v=>{if(!cnt.has(v))cnt.set(v,0)});
 const ord=k==='stage'?v=>{const i=CM_COL.findIndex(x=>x[1]===v);return i<0?99:i}:null,vals=[...cnt.entries()].sort((a,b)=>ord?ord(a[0])-ord(b[0]):a[0].localeCompare(b[0]));
 const th=e._el||document.querySelector(`th[data-cmcf="${k}"]`),r=th?th.getBoundingClientRect():{left:innerWidth/2-130,bottom:120};
 const box=document.createElement('div');box.className='tkcfp';box.style.left=Math.max(8,Math.min(r.left,innerWidth-276))+'px';box.style.top=(r.bottom+6)+'px';
 box.innerHTML=`<div class="tkcfp-h"><b>${h(CMCF[k]||k)}</b><span>Untick to hide</span></div><div class="tkcfp-l">${vals.map(([v,n])=>`<label><input type="checkbox" data-v="${h(v)}" ${(F[k]||[]).includes(v)?'':'checked'}><span>${h(v)}</span><em>${n}</em></label>`).join('')||'<div class="mut" style="padding:8px">No values</div>'}</div>
 <div class="tkcfp-f"><button data-x="all">Show all</button><button data-x="none">Hide all</button><button class="ok" data-x="ok">Done</button></div>`;document.body.appendChild(box);
 const apply=()=>{S.cmcf=cmcfGet();S.cmcf[k]=[...box.querySelectorAll('input[data-v]')].filter(c=>!c.checked).map(c=>c.dataset.v);cmcfSave();const y=scrollY;render();scrollTo(0,y);const t2=document.querySelector(`th[data-cmcf="${k}"]`);if(t2){const r2=t2.getBoundingClientRect();box.style.left=Math.max(8,Math.min(r2.left,innerWidth-276))+'px';box.style.top=(r2.bottom+6)+'px'}document.body.appendChild(box)};
 box.addEventListener('change',apply);box.addEventListener('click',ev=>{const x=ev.target.dataset&&ev.target.dataset.x;if(!x)return;if(x==='ok'){box.remove();return}box.querySelectorAll('input[data-v]').forEach(c=>c.checked=x==='all');apply()})};
document.addEventListener('mousedown',e=>{const p=document.querySelector('.tkcfp');if(p&&S.v==='crm'&&!e.target.closest('.tkcfp')&&!e.target.closest('th[data-cmcf]'))p.remove()});
document.head.insertAdjacentHTML('beforeend',`<style>
.cmlv .cml-n .tkg-open{font-weight:700}.cml-ph{display:block;font-size:11.5px;color:#667085;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:360px}
.cml-un{display:inline-block;width:8px;height:8px;border-radius:50%;background:#25D366;margin-left:6px;vertical-align:middle}
.cml-src{display:inline-block;background:#F2F4F7;color:#344054;border-radius:6px;padding:2px 8px;font-size:12px;font-weight:600}
.cmlv tr.cml-r{cursor:grab}.cmlv tr.cml-r.on td{background:#EEF4FF}.cmlv tr.cml-drag{opacity:.45}.cmlv tr.cml-g.over td{background:#E6EEFF!important;box-shadow:inset 0 0 0 2px #2F6BE0}
.cmlv tr.cml-r td:first-child{box-shadow:inset 3px 0 0 var(--sc)}.cmlv th{white-space:nowrap}.cmlv select.tkg-who{min-width:120px}.cml-tip{margin:8px 2px 0}
@media(max-width:820px){.cml-ph{max-width:200px}.cml-tip{display:none}}
</style>`);

A.cmMoreL=e=>{S.cmLim=S.cmLim||{};const k=e.dataset.t;S.cmLim[k]=((S.cmLim[k])||100)+100;render()};
