/* ===================== Who's doing what today (8 Dec 2026) =====================
   Button in the Tasks header (List, Board and every web view): one screen with each person's work for TODAY only —
   tasks due today and subtasks due today (no overdue). Click any line to open the task.
   Board: Completed column shows each task on one line. */
function wdtData(){const P={};const add=(k,x)=>{(P[k]=P[k]||{t:[],s:[]})[x.s?'s':'t'].push(x)};
 (typeof isAdm==='function'&&isAdm()?D.tasks:myTasks()).forEach(t=>{if(t.del)return;
  if(t.due===TODAY)add(t.o||'_',{t,done:t.st==='Done'});
  (t.check||[]).forEach((c,i)=>{if(c.due===TODAY)add(c.o||t.o||'_',{s:1,t,c,i,done:!!c.d})})});
 return Object.entries(P).map(([k,v])=>({k,...v,n:v.t.length+v.s.length,open:v.t.filter(x=>!x.done).length+v.s.filter(x=>!x.done).length})).sort((a,b)=>b.open-a.open||nmF(a.k).localeCompare(nmF(b.k)))}
function wdtBody(){const L=wdtData(),tot=L.reduce((a,p)=>a+p.n,0),op=L.reduce((a,p)=>a+p.open,0);
 const dl=new Date(TODAY+'T12:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
 const line=(x)=>x.s?`<div class="wdl ${x.done?'dn':''}" data-a="wdtOpen" data-id="${x.t.id}"><span class="wdk s">SUBTASK</span><span class="wdtt">${h(String(x.c.t||''))}</span><span class="wdin">in ${h(String(x.t.t||'').slice(0,60))}</span>${x.done?'<span class="wdok">✓ Done</span>':''}</div>`
  :`<div class="wdl ${x.done?'dn':''}" data-a="wdtOpen" data-id="${x.t.id}"><span class="wdk t">TASK</span><span class="wdtt">${h(String(x.t.t||'Untitled'))}</span><span class="wdin">${h(typeof projN==='function'?projN(x.t.proj)||'':'')}${x.t.done?'':' · '+h(x.t.st||'')}</span>${x.done?'<span class="wdok">✓ Done</span>':''}</div>`;
 const card=p=>{const c=p.k==='_'?'#98A2B3':(typeof tkgCol==='function'?tkgCol(p.k):'#2F6BE0'),pc=p.n?Math.round((p.n-p.open)/p.n*100):0;
  return `<div class="wdc" style="--gc:${c}"><div class="wdh">${p.k==='_'?'<b>Not assigned</b>':`${av(nm(p.k),'s')}<b>${h(nmF(p.k))}</b>`}<span class="wdn">${p.open} open</span>${p.n-p.open?`<span class="wdn ok">${p.n-p.open} done</span>`:''}<span class="wdbar"><i style="width:${pc}%"></i></span></div>
  <div class="wdb">${p.t.map(line).join('')}${p.s.map(line).join('')}</div></div>`};
 return `<div class="wdhd"><div><h2>Who’s doing what today</h2><p>${dl} · ${L.length} people · ${op} open · ${tot-op} done — only work due today</p></div></div>
 ${L.length?`<div class="wdgrid">${L.map(card).join('')}</div>`:'<div class="taempty">Nothing is due today for anyone.</div>'}`}
A.wdtOpen=e=>{closeM();A.tOpen(e)};
A.wdtPanel=()=>{sheet(`<div class="wdwrap">${wdtBody()}</div>`);document.querySelector('#ov .sheet')?.classList.add('wdsh')};
{const _h=tkHeadHTML;tkHeadHTML=function(){let o=_h.apply(this,arguments);if(isMob())return o;let n=0;try{n=wdtData().reduce((a,p)=>a+p.open,0)}catch(e){}
 const btn=`<button class="tkbell wdic" data-a="wdtPanel" title="Who’s doing what today" aria-label="Who’s doing what today">👥<span class="wdlab">Today</span>${n?`<em style="background:#2F6BE0">${n>99?'99+':n}</em>`:''}</button>`;
 return o.replace('<div class="tkhs">',btn+'<div class="tkhs">')}}
document.head.insertAdjacentHTML('beforeend',`<style>
.wdic{width:auto!important;padding:0 12px!important;gap:6px;display:inline-flex!important;align-items:center;font-size:16px}.wdic .wdlab{font-size:13px;font-weight:700;color:#fff}
.sheet.wdsh{max-width:1100px!important;width:96vw!important}
.wdhd{background:linear-gradient(120deg,#1E2B6B,#2F4BB8 60%,#6C4BD8);color:#fff;border-radius:16px;padding:16px 20px;margin:-4px 0 14px}.wdhd h2{margin:0;color:#fff;font-size:21px;font-weight:800}.wdhd p{margin:4px 0 0;opacity:.9;font-size:13px}
.wdgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:12px}
.wdc{border:1px solid color-mix(in srgb,var(--gc) 25%,#fff);border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 2px 8px -4px rgba(16,24,40,.12)}
.wdh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px;background:linear-gradient(90deg,var(--gc),color-mix(in srgb,var(--gc) 65%,#fff));color:#fff}.wdh b{font-size:14.5px;font-weight:800}.wdh .av{box-shadow:0 0 0 2px #fff}
.wdn{background:#fff;color:var(--gc);border-radius:999px;padding:1px 8px;font-size:11.5px;font-weight:800}.wdn.ok{background:rgba(255,255,255,.25);color:#fff}
.wdbar{flex:1 0 100%;height:5px;border-radius:9px;background:rgba(255,255,255,.3);overflow:hidden}.wdbar i{display:block;height:100%;background:#fff}
.wdb{padding:6px}.wdl{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:7px 8px;border-radius:9px;cursor:pointer}.wdl:hover{background:color-mix(in srgb,var(--gc) 9%,#fff)}
.wdk{font-size:9.5px;font-weight:800;border-radius:5px;padding:2px 5px;letter-spacing:.4px}.wdk.t{background:#E8EEFF;color:#2F4BB8}.wdk.s{background:#E6F6EE;color:#1F7A4D}
.wdtt{font-weight:600;color:#101828;font-size:13px}.wdin{font-size:11.5px;color:#667085;flex:1 0 100%;padding-left:2px}.wdok{font-size:11px;font-weight:700;color:#1F9D55;margin-left:auto}
.wdl.dn .wdtt{color:#98A2B3;text-decoration:line-through}
/* Board: Completed column — one line per task */
.tkb .kcol[data-kcol$="done"] .kc{padding:6px 10px!important;min-height:0!important;margin-bottom:5px!important}
.tkb .kcol[data-kcol$="done"] .kc>*:not(b){display:none!important}
.tkb .kcol[data-kcol$="done"] .kc>b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:500;color:#667085;font-size:12.5px}
.tkb .kcol[data-kcol$="done"] .kc>b:before{content:'✓ ';color:#1F9D55;font-weight:800}
</style>`);
