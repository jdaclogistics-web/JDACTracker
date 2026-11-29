/* ===================== Bulk select · CRM (+ Ctrl/⌘-click and Cancel for Tasks) =====================
   CRM: "☑ Select" in the toolbar (or Ctrl/⌘ + click a lead) → tick leads → bottom bar:
        Stage · Assign · Follow-up · Mark lost · Delete (admins; kept in D.waTrash).
   Tasks: Ctrl/⌘ + click a task starts selecting straight away; new bulk action "Cancel" (task closed as cancelled).
   Esc stops selecting. Board fills the full width again (no empty space after the last stage). */
/* ---- full-width board (fix empty space after Lost) ---- */
document.head.insertAdjacentHTML('beforeend',`<style>.bdwrap{width:100%;min-width:0;flex:1 1 auto}.bdwrap>.cmboard,.bdwrap>.tkb{width:100%}</style>`);

/* ---- Tasks: Ctrl/⌘-click + Cancel ---- */
document.addEventListener('click',e=>{if(S.v!=='tasks'||S.tkselOn||!(e.ctrlKey||e.metaKey))return;const el=e.target.closest&&e.target.closest('[data-a="tOpen"][data-id]');if(!el||el.closest('.sheet'))return;
 e.preventDefault();e.stopPropagation();S.tkselOn=true;S.tksel=[el.dataset.id];render()},true);
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(S.tkselOn&&!document.querySelector('.sheet')){S.tkselOn=false;S.tksel=[];render()}if(S.cmselOn&&!document.querySelector('.sheet')){S.cmselOn=false;S.cmsel=[];render()}});
{const _b=tkSelBar;tkSelBar=function(){const o=_b.apply(this,arguments);return o.replace('<button data-a="tkBk" data-t="due">',`<button data-a="tkBk" data-t="cancel">⊘ Cancel</button><button data-a="tkBk" data-t="due">`)}}
{const _k=A.tkBk;A.tkBk=function(e){if(e.dataset.t!=='cancel')return _k.apply(this,arguments);const n=tkSelL().length;
 sheet(`<h2>Cancel ${n} task${n>1?'s':''}?</h2><p class="mut">They are closed as <b>Cancelled</b> (not counted as finished work). The team is told in the task chat.</p><label for="tkcw">Reason (optional)</label><input id="tkcw" placeholder="e.g. Plan changed"><div class="row" style="gap:8px;margin-top:12px"><button class="btn sec" style="flex:1" data-a="closeM">Keep them</button><button class="btn" style="flex:1;background:#B54708" data-a="tkBkCancel">Cancel ${n}</button></div>`)}}
A.tkBkCancel=()=>{const L=tkSelL(),why=val('tkcw');L.forEach(t=>{t.cancelled=1;t.doneMsg=1;t.st='Done';const ST=tkStages(t.proj),d=ST.find(s=>s.st==='Done');if(d)t.stg=d.k;t.doneAt=TODAY;try{tkLog(t,{k:'msg',t:'⊘ Task cancelled'+(why?': '+why:''),to:[]})}catch(_){}});save();closeM();S.tksel=[];S.tkselOn=false;render();toast('Cancelled · '+L.length+' task'+(L.length>1?'s':''))};
{const _k=kCard;kCard=function(t){const o=_k.apply(this,arguments);return t.cancelled?o.replace(/(<b>)/,'$1<span class="tkcx">Cancelled</span> '):o}}
{const _m=mtkCard;mtkCard=function(t){const o=_m.apply(this,arguments);return t.cancelled?o.replace(/<span class="mtks">[^<]*<\/span>/,'<span class="mtks" style="--c:#B54708">Cancelled</span>'):o}}
/* scoreboard/history: a cancelled task is not "done work" */
{const _s=tkScore;tkScore=function(L){return _s.call(this,L.filter(t=>!t.cancelled))}}

/* ---- CRM select ---- */
S.cmsel=S.cmsel||[];
A.cmSelT=()=>{S.cmselOn=!S.cmselOn;S.cmsel=[];render()};
const cmLeadEl=e=>e.target.closest&&(e.target.closest('.cmc[data-cid]')||e.target.closest('[data-a="cmOpen"][data-id]'));
const cmLeadId=el=>el.dataset.cid||el.dataset.id;
document.addEventListener('click',e=>{if(S.v!=='crm')return;const el=cmLeadEl(e);if(!el||el.closest('.sheet,.cmd,.cmpop,.wa3c'))return;
 if(!S.cmselOn&&!(e.ctrlKey||e.metaKey))return;if(e.target.closest('a[href^="tel:"],[data-a="waOpenC"],[data-call]')&&!S.cmselOn)return;
 e.preventDefault();e.stopPropagation();if(!S.cmselOn){S.cmselOn=true;S.cmsel=[]}const id=cmLeadId(el),i=S.cmsel.indexOf(id);if(i<0)S.cmsel.push(id);else S.cmsel.splice(i,1);render()},true);
const cmSelL=()=>S.cmsel.map(id=>D.wa.find(c=>c.id===id)).filter(Boolean);
function cmSelBar(){if(!S.cmselOn||S.v!=='crm')return '';const n=S.cmsel.length,vis=cmList();
 return `<div class="tksbar"><button class="tksb-x" data-a="cmSelT" aria-label="Stop selecting">✕</button><b>${n} lead${n===1?'':'s'} selected</b><button class="lnk" data-a="cmSelAll">${n&&n>=vis.length?'Clear':'Select all '+vis.length}</button><span class="sp"></span>
 ${n?`<button data-a="cmBk" data-t="stage">⇄ Stage</button>${cmJunior&&cmJunior()?'':'<button data-a="cmBk" data-t="who">👤 Assign</button>'}<button data-a="cmBk" data-t="fu">🔔 Follow-up</button><button data-a="cmBk" data-t="lost">✕ Mark lost</button>${isAdm()?'<button class="bad" data-a="cmBk" data-t="del">🗑 Delete</button>':''}`:'<span class="xs">Tap leads to select them · Ctrl/⌘ + click works too</span>'}</div>`}
A.cmSelAll=()=>{const vis=cmList().map(c=>c.id);S.cmsel=S.cmsel.length>=vis.length?[]:vis;render()};
{const _v=V.crm;V.crm=function(){let o=_v.apply(this,arguments);
 /* toolbar button: web before Dialer, phone next to the date button */
 const sb=`<button class="btn sm sec tkselb ${S.cmselOn?'on':''}" data-a="cmSelT" title="Select several leads (or Ctrl/⌘ + click)">☑ ${S.cmselOn?'Selecting':'Select'}</button>`;
 if(!isMob())o=o.replace('<button class="btn sm sec" data-a="cmPad">',sb+'<button class="btn sm sec" data-a="cmPad">');
 else o=o.replace(/(<button class="cmdm[^"]*" data-a="cmDt")/,`<button class="cmdm ${S.cmselOn?'on':''}" data-a="cmSelT" aria-label="Select leads">☑</button>$1`);
 return o+cmSelBar()}}
/* tick marks after every render */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(S.v==='crm'&&S.cmselOn)document.querySelectorAll('.cmc[data-cid],#main [data-a="cmOpen"][data-id]').forEach(el=>{if(el.closest('.cmc[data-cid]')&&!el.matches('.cmc'))return;el.classList.add('cmsel');el.classList.toggle('on',S.cmsel.includes(cmLeadId(el)))})}catch(x){}return o}}
A.cmBk=e=>{const k=e.dataset.t,L=cmSelL(),n=L.length;if(!n)return;const s=n>1?'s':'';
 if(k==='stage')sheet(`<h2>Move ${n} lead${s} to</h2><div class="tkpl">${CM_COL.map(x=>`<button data-a="cmBkGo" data-t="stage" data-v="${h(x[2][0])}" style="--pc:${x[3]}"><i></i><b>${h(x[1])}</b></button>`).join('')}</div>`);
 else if(k==='who')sheet(`<h2>Give ${n} lead${s} to</h2><div class="tkpl"><button data-a="cmBkGo" data-t="who" data-v=""><i style="background:#98A2B3"></i><b>Not assigned</b></button>${cmOwners().map(x=>`<button data-a="cmBkGo" data-t="who" data-v="${x}"><span style="flex:none">${av(nm(x),'s')}</span><b>${h(nmF(x))}</b><small>${typeof crmAvail==='function'&&!crmAvail(x)?'absent today':''}</small></button>`).join('')}</div>`);
 else if(k==='fu')sheet(`<h2>Follow-up for ${n} lead${s}</h2><div class="cmdp">${[[TODAY,'Today'],[addD(TODAY,1),'Tomorrow'],[addD(TODAY,3),'In 3 days'],[addD(TODAY,7),'Next week']].map(([d,l])=>`<button data-a="cmBkGo" data-t="fu" data-v="${d}">${l}</button>`).join('')}</div><label for="cmbkd">Or pick a date</label><input id="cmbkd" type="date" value="${addD(TODAY,1)}"><label for="cmbkn">Note (optional)</label><input id="cmbkn" placeholder="e.g. Call back with rates"><button class="btn w" style="margin-top:10px" data-a="cmBkGo" data-t="fu" data-v="">Set follow-up</button>`);
 else if(k==='lost')sheet(`<h2>Mark ${n} lead${s} as lost?</h2><p class="mut">They move to <b>${h(CM_COL[CM_COL.length-1][1])}</b>.</p><div class="row" style="gap:8px;margin-top:12px"><button class="btn sec" style="flex:1" data-a="closeM">Back</button><button class="btn" style="flex:1;background:#C0392B" data-a="cmBkGo" data-t="stage" data-v="${h(CM_COL[CM_COL.length-1][2][0])}">Mark ${n} lost</button></div>`);
 else if(k==='del')sheet(`<h2>Delete ${n} lead${s}?</h2><p class="mut">They leave the CRM. A copy is kept so Darshan sir or Nameera can bring them back.</p><div class="row" style="gap:8px;margin-top:12px"><button class="btn sec" style="flex:1" data-a="closeM">Cancel</button><button class="btn" style="flex:1;background:#C0392B" data-a="cmBkGo" data-t="del" data-v="1">Delete ${n}</button></div>`)};
A.cmBkGo=e=>{const k=e.dataset.t;let v=e.dataset.v;const L=cmSelL(),n=L.length,lg=(c,t)=>{try{waLog(c,t)}catch(_){}};
 if(k==='stage')L.forEach(c=>{if(c.stg!==v){c.stg=v;lg(c,'Stage → '+v+' (bulk)')}});
 if(k==='who')L.forEach(c=>{c.to=v||null;lg(c,v?'Assigned to '+nmF(v)+' (bulk)':'Unassigned (bulk)')});
 if(k==='fu'){v=v||val('cmbkd');if(!v)return toast('Pick a date');const note=val('cmbkn')||'';L.forEach(c=>{c.fu={d:v,t:note,done:false,by:S.me};lg(c,'Follow-up '+fmt(v)+(note?' · '+note:''))})}
 if(k==='del'){D.waTrash=D.waTrash||[];L.forEach(c=>{D.wa=D.wa.filter(x=>x!==c);D.waTrash.push({c,at:new Date().toISOString(),by:S.me})})}
 save();closeM();S.cmsel=[];if(k==='del')S.cmselOn=false;if(S.cmd&&!D.wa.some(c=>c.id===S.cmd))S.cmd=null;render();
 toast({stage:'Moved',who:v?'Given to '+nmF(v):'Unassigned',fu:'Follow-up set',del:'Deleted'}[k]+' · '+n+' lead'+(n>1?'s':''))};
document.head.insertAdjacentHTML('beforeend',`<style>
.tkcx{display:inline-block;font-size:10.5px;font-weight:800;color:#B54708;background:#FEF0C7;border-radius:5px;padding:0 5px;margin-right:4px;text-decoration:none!important;vertical-align:1px}
.cmsel{position:relative}.cmc.cmsel{padding-left:30px!important}.cmsel:before{content:'';position:absolute;left:8px;top:14px;width:16px;height:16px;border-radius:5px;border:2px solid #98A2B3;background:#fff;z-index:2}
.cmsel.on{outline:2px solid #24408E;outline-offset:-2px;background:#F5F8FF!important}.cmsel.on:before{background:#24408E;border-color:#24408E;box-shadow:inset 0 0 0 3px #fff}
html.mob [data-a="cmOpen"].cmsel{padding-left:34px!important}
.cmdm.on{background:#1B2A6B!important;color:#fff!important}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>
@media(max-width:820px){.tksbar{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;gap:6px;padding:6px!important;border-radius:14px}.tksbar::-webkit-scrollbar{display:none}
 .tksbar>*{flex:none}.tksbar b{font-size:13px}.tksbar .lnk{font-size:12px;white-space:nowrap}.tksbar button:not(.lnk):not(.tksb-x){padding:8px 10px;font-size:12.5px}.tksbar .xs{white-space:nowrap}}
body:has(.tksbar) .mcrfab,body:has(.tksbar) .mtkfab{display:none!important}
</style>`);
