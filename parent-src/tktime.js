/* ===================== Tasks · Timeline (web) — rebuilt 5 Dec 2026 =====================
   One screen: Week / 2 weeks / Month. Rows = teams (or people), folded by default with a task count per day.
   Open a team → one bar per task from start to due date. Drag a bar to move it, drag its right edge to change the due date.
   Filters: header team + person, plus Open / All / Done. No overdue / monitor panels. */
const TLX={drag:null};
const tlxSpan=()=>S.tlxz||'w';
const tlxRange=()=>{const z=tlxSpan(),base=S.tlxd||TODAY,d=new Date(base+'T12:00:00');
 if(z==='m'){const s=base.slice(0,8)+'01';const e=addD(mAdd(s,1),-1);return [s,e]}
 const dow=(d.getDay()+6)%7,s=addD(base,-dow);return [s,addD(s,z==='2w'?13:6)]};
const tlxFmt=d=>new Date(d+'T12:00:00');
function tlxBody(){const [s,e]=tlxRange(),N=dDiff(s,e)+1,days=Array.from({length:N},(_,i)=>addD(s,i)),z=tlxSpan(),by=S.tlxg||'team',st=S.tlxs||'open';
 let L=tkScope().filter(t=>t.due);if(st==='open')L=L.filter(t=>t.st!=='Done');else if(st==='done')L=L.filter(t=>t.st==='Done');
 const noDate=tkScope().filter(t=>!t.due&&(st!=='done'?t.st!=='Done':t.st==='Done')).length;
 const R=L.filter(t=>t.due>=s&&tStart(t)<=e);
 const pjN=id=>((D.projects||[]).find(p=>p.id===id)||{}).n||'No team';
 const G=[];R.forEach(t=>{const k=by==='team'?(t.proj||'_'):(t.o||'_');let g=G.find(x=>x.k===k);if(!g){g={k,n:by==='team'?pjN(t.proj):(t.o?nmF(t.o):'Not assigned'),c:by==='team'?projCol(t.proj):'#2F6BE0',T:[]};G.push(g)}g.T.push(t)});
 G.sort((a,b)=>b.T.length-a.T.length||a.n.localeCompare(b.n));
 const lbl=z==='m'?tlxFmt(s).toLocaleDateString('en-IN',{month:'long',year:'numeric'}):`${tlxFmt(s).toLocaleDateString('en-IN',{day:'numeric',month:'short'})} – ${tlxFmt(e).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}`;
 const chip=(k,v,l,cur)=>`<button class="tlx-c ${cur===v?'on':''}" data-a="tlxSet" data-k="${k}" data-v="${v}" aria-pressed="${cur===v}">${l}</button>`;
 const bar=`<div class="tlx-bar"><div class="tlx-nav"><button class="tlx-ib" data-a="tlxMove" data-d="-1" aria-label="Previous">‹</button><button class="tlx-today" data-a="tlxMove" data-d="0">Today</button><button class="tlx-ib" data-a="tlxMove" data-d="1" aria-label="Next">›</button><b class="tlx-lbl">${lbl}</b></div>
  <div class="tlx-grp">${chip('z','w','Week',z)}${chip('z','2w','2 weeks',z)}${chip('z','m','Month',z)}</div>
  <div class="tlx-grp">${chip('g','team','By team',by)}${chip('g','who','By person',by)}</div>
  <div class="tlx-grp">${chip('s','open','Open',st)}${chip('s','all','All',st)}${chip('s','done','Done',st)}</div>
  <span class="sp"></span><span class="tlx-sum"><b>${R.length}</b> task${R.length===1?'':'s'} in view${noDate?` · ${noDate} without a date`:''}</span>
  ${G.length?`<button class="tlx-x" data-a="tlxAll" data-o="${G.some(g=>!S.tlxo||!S.tlxo[g.k])?1:0}">${G.some(g=>!S.tlxo||!S.tlxo[g.k])?'Open all':'Fold all'}</button>`:''}</div>`;
 const cols=`grid-template-columns:var(--tlxL) repeat(${N},minmax(0,1fr))`;
 const head=`<div class="tlx-row tlx-head" style="${cols}"><div class="tlx-name">${by==='team'?'Team':'Person'}</div>${days.map(d=>{const dt=tlxFmt(d),sun=dt.getDay()===0;return `<div class="tlx-day${d===TODAY?' today':''}${sun?' sun':''}"><small>${dt.toLocaleDateString('en-IN',{weekday:z==='m'?'narrow':'short'})}</small><b>${dt.getDate()}</b></div>`}).join('')}</div>`;
 const pos=t=>{const a=Math.max(0,dDiff(s,tStart(t))),b=Math.min(N-1,dDiff(s,t.due));return [a,b]};
 const rows=G.map(g=>{const open=S.tlxo&&S.tlxo[g.k];const cnt=days.map(d=>g.T.filter(t=>tStart(t)<=d&&t.due>=d).length),mx=Math.max(1,...cnt);
  const late=g.T.filter(t=>t.st!=='Done'&&t.due<TODAY).length,dueIn=days.map(d=>g.T.filter(t=>t.due===d).length);
  const gr=`<div class="tlx-row tlx-g ${open?'open':''}" style="${cols};--gc:${g.c}" data-a="tlxFold" data-k="${h(g.k)}"><div class="tlx-name"><span class="tlx-ar">${open?'▾':'▸'}</span>${by==='who'&&g.k!=='_'?av(nm(g.k),'s'):'<i class="tlx-dot"></i>'}<b title="${h(g.n)}">${h(g.n)}</b><span class="tlx-n">${g.T.length}</span>${late?`<span class="tlx-late" title="${late} late">${late} late</span>`:''}</div>
   ${days.map((d,i)=>`<div class="tlx-cell${d===TODAY?' today':''}">${cnt[i]?`<span class="tlx-heat" style="--a:${(0.18+0.6*cnt[i]/mx).toFixed(2)}" title="${cnt[i]} task${cnt[i]>1?'s':''} running · ${dueIn[i]} due">${cnt[i]}</span>`:''}</div>`).join('')}</div>`;
  if(!open)return gr;
  const tr=g.T.slice().sort((a,b)=>tStart(a).localeCompare(tStart(b))||a.due.localeCompare(b.due)).map(t=>{const [a,b]=pos(t),sk=tkStageOf(t,tkStages(t.proj)),late=t.st!=='Done'&&t.due<TODAY,can=isAdm()||t.o===S.me||t.by===S.me,cutL=tStart(t)<s,cutR=t.due>e;
   return `<div class="tlx-row tlx-t" style="${cols}"><div class="tlx-name tlx-tn tlx-who" data-a="tOpen" data-id="${t.id}" title="${h(t.t)} — open task">${by==='team'?`${t.o?av(nm(t.o),'s'):''}<b>${h(t.o?nmF(t.o):'Not assigned')}</b>`:`<i class="tlx-dot" style="background:${projCol(t.proj)}"></i><b>${h(pjN(t.proj))}</b>`}<em class="tlx-stg" style="--sc:${sk.c}">${h(sk.n)}</em></div>
    <div class="tlx-track" style="grid-column:2 / span ${N}">${days.map((d,i)=>`<i class="tlx-gl${d===TODAY?' today':''}${tlxFmt(d).getDay()===0?' sun':''}" style="left:${i/N*100}%;width:${100/N}%"></i>`).join('')}
     <div class="tlx-b${late?' late':''}${t.st==='Done'?' done':''}${can?' can':''}${cutL?' cl':''}${cutR?' cr':''}" data-id="${t.id}" style="left:calc(${a/N*100}% + 3px);width:calc(${(b-a+1)/N*100}% - 6px);--bc:${sk.c};--p:${t.st==='Done'?100:(t.check||[]).length?Math.round((t.check||[]).filter(c=>c.done).length/t.check.length*100):0}%" title="${h(t.t)} · ${h(sk.n)} · ${fmt(tStart(t))} → ${fmt(t.due)}${can?' · drag to move, drag the right edge to change the due date':''}"><span>${h(t.t)}</span>${(t.check||[]).length?`<small class="tlx-pc">${(t.check||[]).filter(c=>c.done).length}/${t.check.length}</small>`:''}${can?'<em class="tlx-rs" aria-hidden="true"></em>':''}</div></div></div>`}).join('');
  return gr+tr}).join('');
 return `<div class="tlx">${bar}<div class="tlx-grid" style="--tlxL:${by==='team'?'210px':'190px'}">${head}${rows||`<div class="tlx-empty">No tasks with a due date in this ${z==='m'?'month':'period'}.</div>`}</div>
 <p class="tlx-help">Tap a team to open it · drag a bar to move the task · drag its right edge to change the due date · tap a name or bar to open the task · red line = today</p></div>`}
{const _tl=tl4;tl4=function(){if(typeof isMob==='function'&&isMob())return _tl.apply(this,arguments);return tlxBody()}}
A.tlxSet=e=>{const k=e.dataset.k,v=e.dataset.v;if(k==='z')S.tlxz=v;if(k==='g'){S.tlxg=v;S.tlxo={}}if(k==='s')S.tlxs=v;render()};
A.tlxMove=e=>{const d=+e.dataset.d,z=tlxSpan();if(!d){S.tlxd=TODAY}else{const b=S.tlxd||TODAY;S.tlxd=z==='m'?mAdd(b.slice(0,8)+'01',d):addD(b,d*(z==='2w'?14:7))}render()};
A.tlxFold=e=>{S.tlxo=S.tlxo||{};const k=e.dataset.k;S.tlxo[k]=!S.tlxo[k];render()};
A.tlxAll=e=>{const o=e.dataset.o==='1';S.tlxo={};if(o)document.querySelectorAll('.tlx-g').forEach(r=>S.tlxo[r.dataset.k]=true);render()};
/* drag bars */
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.tlx-b.can');if(!b||e.button>0)return;const tr=b.parentElement,N=tr.querySelectorAll('.tlx-gl').length;
 TLX.drag={b,id:b.dataset.id,x:e.clientX,dw:tr.getBoundingClientRect().width/N,mode:e.target.classList.contains('tlx-rs')?'end':'move',w0:b.getBoundingClientRect().width,moved:false};b.setPointerCapture&&b.setPointerCapture(e.pointerId);e.preventDefault()});
document.addEventListener('pointermove',e=>{const d=TLX.drag;if(!d)return;const dx=e.clientX-d.x;if(Math.abs(dx)>4)d.moved=true;const n=Math.round(dx/d.dw);
 if(d.mode==='move')d.b.style.transform=`translateX(${n*d.dw}px)`;else d.b.style.width=Math.max(d.dw-6,d.w0+n*d.dw)+'px';d.b.dataset.n=n;d.b.classList.add('drag')});
document.addEventListener('pointerup',e=>{const d=TLX.drag;if(!d)return;TLX.drag=null;const n=+(d.b.dataset.n||0),t=(D.tasks||[]).find(x=>x.id===d.id);
 if(!d.moved){A.tOpen&&A.tOpen({dataset:{id:d.id}});return}
 if(!t||!n){render();return}const lg=o=>{try{tkLog(t,o)}catch(x){}};
 if(d.mode==='move'){const s0=tStart(t);t.start=addD(s0,n);t.due=addD(t.due,n);lg({k:'ev',e:'due',t:'Moved '+(n>0?'+':'')+n+' day'+(Math.abs(n)>1?'s':'')+' · due '+fmt(t.due)});toast('Moved to '+fmt(t.start)+' → '+fmt(t.due))}
 else{const nd=addD(t.due,n),s0=tStart(t);if(nd<s0){t.start=nd}t.due=nd;lg({k:'ev',e:'due',t:'Due date → '+fmt(nd)});toast('Due date → '+fmt(nd))}
 save();render()});
document.head.insertAdjacentHTML('beforeend',`<style>
.tlx-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#fff;border-radius:14px;padding:8px 10px;margin:0 0 10px;box-shadow:0 1px 2px rgba(16,24,40,.05)}
.tlx-nav{display:flex;align-items:center;gap:4px}.tlx-ib{width:30px;height:30px;border-radius:8px;border:1px solid #E4E7EC;background:#fff;font-size:17px;cursor:pointer;color:#344054}
.tlx-today{height:30px;border-radius:8px;border:1px solid #E4E7EC;background:#fff;padding:0 10px;font-weight:600;font-size:12.5px;cursor:pointer}.tlx-lbl{margin-left:6px;font-size:14px;color:#101828}
.tlx-grp{display:inline-flex;background:#F2F4F7;border-radius:999px;padding:3px}.tlx-c{border:0;background:none;border-radius:999px;padding:5px 11px;font-size:12px;font-weight:600;color:#475467;cursor:pointer}.tlx-c.on{background:#1E2B6B;color:#fff}
.tlx-sum{font-size:12.5px;color:#667085}.tlx-sum b{color:#101828}.tlx-x{border:0;background:none;color:#2F6BE0;font-weight:600;font-size:12.5px;cursor:pointer}
.tlx-grid{background:#fff;border:1px solid var(--line);border-radius:16px;overflow:hidden}
.tlx-row{display:grid;align-items:stretch;border-top:1px solid #EEF1F4;min-height:38px}.tlx-head{border-top:0;background:#F8FAFC;position:sticky;top:0;z-index:2}
.tlx-name{display:flex;align-items:center;gap:7px;padding:6px 10px;min-width:0;border-right:1px solid #EEF1F4}.tlx-name b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px}
.tlx-head .tlx-name{font-size:11px;font-weight:800;color:#667085;text-transform:uppercase;letter-spacing:.04em}
.tlx-day{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4px 0;border-left:1px solid #F2F4F7}.tlx-day small{font-size:10px;color:#98A2B3;text-transform:uppercase}.tlx-day b{font-size:13px;color:#344054}
.tlx-day.sun{background:#FAFAFB}.tlx-day.today b{background:#2F6BE0;color:#fff;border-radius:999px;padding:0 6px}
.tlx-g{cursor:pointer;background:#fff}.tlx-g:hover{background:#FAFBFF}.tlx-g .tlx-name{box-shadow:inset 4px 0 0 var(--gc)}.tlx-ar{width:12px;color:#667085;font-size:11px}.tlx-dot{width:9px;height:9px;border-radius:50%;background:var(--gc);flex:none}
.tlx-n{background:#EEF2FF;color:#1E2B6B;border-radius:999px;padding:0 7px;font-size:11px;font-weight:700;flex:none}.tlx-late{color:#C0392B;font-size:11px;font-weight:700;flex:none}
.tlx-cell{display:flex;align-items:center;justify-content:center;border-left:1px solid #F2F4F7}.tlx-cell.today{background:#F5F8FF}
.tlx-heat{min-width:22px;height:22px;border-radius:7px;display:grid;place-items:center;font-size:11.5px;font-weight:700;color:#fff;background:rgba(30,43,107,var(--a))}
.tlx-g.open{background:#F8FAFC}.tlx-t{min-height:34px}.tlx-tn{padding-left:28px;flex-direction:column;align-items:flex-start;justify-content:center;gap:0}
.tlx-tn button{border:0;background:none;padding:0;font:inherit;font-size:12.5px;font-weight:600;color:#101828;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;text-align:left}.tlx-tn button:hover{color:#2F6BE0}.tlx-tn small{font-size:10.5px;color:#98A2B3}
.tlx-track{position:relative}.tlx-gl{position:absolute;top:0;bottom:0;border-left:1px solid #F2F4F7}.tlx-gl.sun{background:#FAFAFB}.tlx-gl.today{background:#F5F8FF}
.tlx-b{position:absolute;top:6px;bottom:6px;border-radius:7px;background:color-mix(in srgb,var(--bc) 18%,#fff);border:1px solid color-mix(in srgb,var(--bc) 45%,#fff);box-shadow:inset 3px 0 0 var(--bc);display:flex;align-items:center;padding:0 8px;font-size:11.5px;font-weight:600;color:#101828;overflow:hidden;cursor:pointer;user-select:none;touch-action:none}
.tlx-b span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tlx-b.can{cursor:grab}.tlx-b.drag{cursor:grabbing;box-shadow:0 6px 16px rgba(16,24,40,.18),inset 3px 0 0 var(--bc);z-index:3;opacity:.92}
.tlx-b.late{border-color:#F04438;background:#FEF3F2}.tlx-b.done{opacity:.55}.tlx-b.cl{border-top-left-radius:0;border-bottom-left-radius:0}.tlx-b.cr{border-top-right-radius:0;border-bottom-right-radius:0}
.tlx-rs{position:absolute;right:0;top:0;bottom:0;width:8px;cursor:ew-resize;background:linear-gradient(90deg,transparent,rgba(0,0,0,.08))}
.tlx-empty{padding:28px;text-align:center;color:#98A2B3}.tlx-help{font-size:11.5px;color:#98A2B3;margin:8px 2px 0}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>
.tlx-who{flex-direction:row!important;align-items:center!important;gap:7px!important;cursor:pointer}.tlx-who:hover b{color:#2F6BE0}.tlx-who b{font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.tlx-who .av{width:22px;height:22px;font-size:9px;flex:none}.tlx-stg{margin-left:auto;font-style:normal;font-size:10px;font-weight:700;color:#475467;background:color-mix(in srgb,var(--sc) 14%,#fff);border-radius:999px;padding:1px 7px;white-space:nowrap;flex:none}
.tlx-b{background:linear-gradient(90deg,color-mix(in srgb,var(--bc) 34%,#fff) var(--p,0%),color-mix(in srgb,var(--bc) 14%,#fff) var(--p,0%))!important}.tlx-b.late{background:linear-gradient(90deg,#FDDCD8 var(--p,0%),#FEF3F2 var(--p,0%))!important}
.tlx-pc{margin-left:auto;padding-left:6px;font-size:10px;font-weight:700;color:#475467;flex:none}
.tlx-gl.today::after{content:'';position:absolute;top:0;bottom:0;left:50%;width:2px;margin-left:-1px;background:#F04438;opacity:.55}
.tlx-head .tlx-day.today{position:relative}
</style>`);
