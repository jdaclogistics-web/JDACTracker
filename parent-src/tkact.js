/* ===== Tasks · Activity (1 Dec 2026) =====
   Icon next to the bell. One feed of what everyone did across all tasks and teams (from each task's history):
   created, moved stage, completed, reassigned, due changed, comments, files. Filters: day, person, team, type.
   Admins see everyone; others see the tasks they can see. Click a row to open the task. */
I.act='<path d="M3 12h4l3-8 4 16 3-8h4"/>';if(typeof SFI!=='undefined')SFI.act=I.act;
const TA_TYPES=[['all','All','📋'],['new','Created','✨'],['st','Stage / done','🔄'],['msg','Comments','💬'],['own','Assigned / moved','👤'],['due','Due date','📅'],['att','Files & links','📎'],['desc','Details','✏️']];
const taKind=x=>x.k==='msg'?(/Task completed|Task cancelled/.test(x.t||'')?'st':'msg'):(x.e||'ev');
const taVerb=(x,k)=>k==='new'?'created':k==='st'?'moved':k==='msg'?'commented':k==='own'?'reassigned / moved':k==='due'?'changed due date':k==='att'?'files':k==='desc'?'edited':'updated';
function taAll(){const L=[];(typeof myTasks==='function'?myTasks():D.tasks||[]).forEach(t=>(t.log||[]).forEach(x=>{if(!x||!x.by)return;const k=taKind(x);L.push({t,x,k,d:x.d||String(x.ts||'').slice(0,10),ts:x.ts||((x.d||'')+'T'+(x.at||'00:00'))})}));
 return L.sort((a,b)=>String(b.ts).localeCompare(String(a.ts)))}
S.ta=S.ta||{d:'today',who:'all',tm:'all',ty:'all'};
const taDay=v=>v==='today'?[TODAY,TODAY]:v==='yest'?[addD(TODAY,-1),addD(TODAY,-1)]:v==='7'?[addD(TODAY,-6),TODAY]:v==='30'?[addD(TODAY,-29),TODAY]:[v,v];
function taFiltered(){const f=S.ta,[a,b]=taDay(f.d);return taAll().filter(r=>r.d>=a&&r.d<=b&&(f.who==='all'||r.x.by===f.who)&&(f.tm==='all'||r.t.proj===f.tm)&&(f.ty==='all'||r.k===f.ty))}
/* green Activity badge = today's updates you have not looked at yet (opening the panel clears it) */
const taSeenAt=()=>((D.taSeen||{})[S.me+'|'+TODAY]||0);
const taOthersToday=()=>taAll().filter(r=>r.d===TODAY&&r.x.by!==S.me);
const taTodayN=()=>{const L=taOthersToday(),k=taSeenAt();return Math.max(0,L.length-k)};
function taBody(){const f=S.ta,R=taFiltered(),[a]=taDay(f.d);
 const byP={};R.forEach(r=>{byP[r.x.by]=(byP[r.x.by]||0)+1});const tops=Object.entries(byP).sort((x,y)=>y[1]-x[1]);
 const people=[...new Set(taAll().map(r=>r.x.by))].filter(k=>P[k]&&tkStaffKeys().includes(k)).sort((x,y)=>nmF(x).localeCompare(nmF(y)));
 const teams=(typeof myProjects==='function'?myProjects():D.projects||[]);
 const sel=(id,lab,cur,opts)=>`<label class="taf"><span>${lab}</span><select data-ch="taF" data-k="${id}">${opts.map(([v,l])=>`<option value="${v}" ${cur===v?'selected':''}>${h(l)}</option>`).join('')}</select></label>`;
 const dayOpts=[['today','Today'],['yest','Yesterday'],['7','Last 7 days'],['30','Last 30 days']];if(!dayOpts.some(x=>x[0]===f.d))dayOpts.push([f.d,fmt(f.d)]);
 let last='';
 let newLeft=(f.d==='today'&&f.who==='all'&&f.ty==='all'&&f.tm==='all')?(S.taNewN||0):0;
 const rows=R.slice(0,400).map(r=>{const isNew=newLeft>0&&r.x.by!==S.me&&(newLeft--,true);const x=r.x,ty=TA_TYPES.find(y=>y[0]===r.k)||['','','•'];const dh=r.d!==last&&f.d!=='today'&&f.d!=='yest'?`<div class="tagrp">${r.d===TODAY?'Today':r.d===addD(TODAY,-1)?'Yesterday':fmt(r.d)}</div>`:'';last=r.d;
  const txt=r.k==='msg'?`“${h(String(x.t||'').slice(0,140))}”`:h(String(x.t||taVerb(x,r.k)).slice(0,140));
  return dh+`<button class="tar ${isNew?'tanew':''}" data-a="taOpen" data-id="${r.t.id}"><span class="taav">${av(nm(x.by),'s')}</span><span class="tamain"><span class="ta1"><b>${h(nmF(x.by))}</b> <span class="tak">${ty[2]} ${h(r.k==='msg'?'commented':r.k==='new'?'created a task':r.k==='st'?'updated stage':r.k==='own'?'assigned / moved':r.k==='due'?'changed due date':r.k==='att'?'files & links':r.k==='desc'?'edited details':'updated')}</span></span><span class="ta2">${txt}</span><span class="ta3">${h(r.t.t.slice(0,70))} · <i style="--pc:${typeof projCol==='function'?projCol(r.t.proj):'#64748B'}"></i>${h(projN(r.t.proj)||'No team')}</span></span><span class="tatime">${h(x.at||'')}</span></button>`}).join('');
 return `<div class="tahd"><div><h2>Activity</h2><p class="xs mut">What everyone did across all tasks and teams</p></div><span class="tan">${R.length} update${R.length===1?'':'s'}</span></div>
 ${S.taNewN&&f.d==='today'?`<div class="tanewb">${S.taNewN} new since you last looked — marked <b>NEW</b> below</div>`:''}
 <div class="tafs">${sel('d','Day',f.d,dayOpts)}<label class="taf"><span>Date</span><input type="date" data-ch="taF" data-k="d" value="${f.d.length===10?f.d:a}" max="${TODAY}"></label>${sel('who','Person',f.who,[['all','Everyone'],...people.map(k=>[k,nmF(k)])])}${sel('tm','Team',f.tm,[['all','All teams'],...teams.map(p=>[p.id,p.n])])}</div>
 <div class="tatys">${TA_TYPES.map(([k,l,i])=>`<button class="${f.ty===k?'on':''}" data-a="taTy" data-k="${k}">${i} ${l}</button>`).join('')}</div>
 ${tops.length&&f.who==='all'?`<div class="tatop">${tops.slice(0,8).map(([k,n])=>`<button data-a="taWho" data-k="${k}">${av(nm(k),'s')}<b>${h(nmF(k).split(' ')[0])}</b><em>${n}</em></button>`).join('')}</div>`:''}
 <div class="talist">${rows||'<div class="taempty">No activity for these filters.</div>'}</div>`}
A.taOpenPanel=()=>{S.taNewN=taTodayN();S.ta={d:'today',who:'all',tm:'all',ty:'all'};D.taSeen={...Object.fromEntries(Object.entries(D.taSeen||{}).filter(([k])=>k.endsWith(TODAY))),[S.me+'|'+TODAY]:taOthersToday().length};save();setTimeout(()=>document.querySelectorAll('.taic em').forEach(x=>x.remove()),0);sheet(`<div class="tawrap">${taBody()}</div>`);document.querySelector('#ov .sheet')?.classList.add('tash')};
const taRe=()=>{const w=document.querySelector('#ov .tawrap');if(w)w.innerHTML=taBody();else A.taOpenPanel()};
A.taTy=e=>{S.ta.ty=e.dataset.k;taRe()};A.taWho=e=>{S.ta.who=e.dataset.k;taRe()};
A.taOpen=e=>{closeM();A.tOpen(e)};
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.ch==='taF'){const k=e.target.dataset.k,v=e.target.value;if(!v)return;S.ta[k]=v;taRe()}});
{const _h=tkHeadHTML;tkHeadHTML=function(){let o=_h.apply(this,arguments);if(isMob())return o;const n=taTodayN();
 const btn=`<button class="tkbell taic" data-a="taOpenPanel" title="Activity — what everyone did" aria-label="Activity${n?', '+n+' updates today':''}">${sfi?sfi('act',20):'📈'}${n?`<em style="background:#12B76A">${n>99?'99+':n}</em>`:''}</button>`;
 return o.includes('data-a="tkBell"')?o.replace(/(<button class="tkbell[^"]*" data-a="tkBell")/,btn+'$1'):o.replace('<div class="tkhs">',btn+'<div class="tkhs">')}}
document.head.insertAdjacentHTML('beforeend',`<style>
.taic{margin-right:8px}
.sheet.tash{max-width:760px;width:min(760px,96vw)}
.tahd{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}.tahd h2{margin:0}.tan{margin-right:44px;background:#EEF2FF;color:#24408E;font-weight:700;font-size:12.5px;padding:5px 10px;border-radius:999px;white-space:nowrap}
.tafs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:12px 0 8px}.taf{display:flex;flex-direction:column;gap:3px;font-size:11.5px;color:#667085;font-weight:600}.taf select,.taf input{height:36px;border:1px solid #D0D5DD;border-radius:10px;padding:0 8px;font-size:13px;background:#fff;color:#101828}
.tatys{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 10px}.tatys button{border:1px solid #E4E7EC;background:#fff;border-radius:999px;padding:6px 11px;font-size:12.5px;cursor:pointer;color:#344054}.tatys button.on{background:#1B2A6B;color:#fff;border-color:#1B2A6B}
.tatop{display:flex;gap:8px;overflow-x:auto;padding:2px 0 10px}.tatop button{display:flex;align-items:center;gap:6px;border:1px solid #E4E7EC;background:#F9FAFB;border-radius:12px;padding:5px 9px 5px 5px;cursor:pointer;flex:none}.tatop b{font-size:12.5px}.tatop em{font-style:normal;font-size:11.5px;font-weight:800;background:#1B2A6B;color:#fff;border-radius:999px;padding:1px 7px}
.talist{max-height:58vh;overflow:auto;border-top:1px solid #EAECF0}
.tagrp{position:sticky;top:0;background:#fff;font-size:12px;font-weight:800;color:#475467;padding:8px 2px 4px;text-transform:uppercase;letter-spacing:.04em}
.tar{display:flex;gap:10px;width:100%;text-align:left;border:0;border-bottom:1px solid #F2F4F7;background:none;padding:10px 4px;cursor:pointer;align-items:flex-start}.tar:hover{background:#F9FAFB}
.taav{flex:none;padding-top:2px}.tamain{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.ta1{font-size:13.5px;color:#101828}.tak{color:#667085;font-weight:500}
.ta2{font-size:13px;color:#344054;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ta3{font-size:12px;color:#667085;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ta3 i{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--pc);margin:0 4px 1px 2px}
.tatime{flex:none;font-size:12px;color:#98A2B3;padding-top:2px}.taempty{padding:30px 0;text-align:center;color:#98A2B3}
@media(max-width:700px){.tafs{grid-template-columns:1fr 1fr}}
</style>`);

document.head.insertAdjacentHTML('beforeend','<style>.tar.tanew{background:#FFFBEA!important;box-shadow:inset 3px 0 0 #E0A800}.tar.tanew .ta1::after{content:"NEW";margin-left:8px;font-size:10.5px;font-weight:800;color:#fff;background:#E0A800;border-radius:5px;padding:1px 6px;vertical-align:1px}.tanewb{margin:8px 0 4px;padding:9px 12px;border-radius:10px;background:#FFF6D6;color:#6B4E00;font-size:13.5px}</style>');
