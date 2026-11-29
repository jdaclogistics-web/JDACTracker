/* ===================== CRM · stages editor, 🔔 bell, ⚙ one settings menu · floating "+ stage" (CRM + Tasks) =====================
   • Each CRM (Sellers, Vendors, HR clients…) can add / rename / recolour / reorder / remove stages. Saved in D.cmStg[fk].
     Renaming keeps leads where they are (the lead's status list stays); a stage with leads can't be removed.
   • 🔔 next to the company picker: unread chats, follow-ups late / today, new leads not assigned.
   • ⚙ opens one menu: Stages & colours · Lead routing · Team · Connections · Automation · WhatsApp campaign codes ·
     Dashboard targets · Add company / CRM.
   • "+" to add a stage floats at the top-right of the board (CRM and Tasks) instead of taking a whole column. */
D.cmStg=D.cmStg||{};
function cmStgLoad(){Object.entries(D.cmStg).forEach(([k,cols])=>{if(CM_FUN[k]&&Array.isArray(cols)&&cols.length)CM_FUN[k]={...CM_FUN[k],cols:cols.map(x=>[x[0],x[1],x[2].slice(),x[3]])}})}
cmStgLoad();
let CMSE=null;
A.cmStgEdit=()=>{if(!isAdm())return toast('Only Darshan and Nameera can change stages');const fk=cmFk(),F=CM_FUN[fk]||CM_FUN[String(fk).split(':')[0]]||{cols:CM_GEN};CMSE={fk,cols:F.cols.map(x=>[x[0],x[1],x[2].slice(),x[3]])};cmSeDraw()};
function cmSeDraw(){const nm2=(CM_FUN[CMSE.fk]||{}).n||'CRM',L=cmList();
 sheet(`<div class="tkse"><h2>${h(nm2)} · stages</h2><p class="mut sm">Rename, recolour, move up or add stages. Leads stay where they are.</p>
 <div class="tkse-h" style="grid-template-columns:40px minmax(0,1fr) 54px 34px 34px"><span></span><span>Stage name</span><span>Leads</span></div><div id="cmseL">${CMSE.cols.map((x,i)=>{const n=L.filter(c=>x[2].includes(c.stg)).length;return `<div class="tkse-r" data-i="${i}" style="grid-template-columns:40px minmax(0,1fr) 54px 34px 34px"><input type="color" value="${x[3]}" data-f="c" aria-label="Colour"><input value="${h(x[1])}" data-f="n" aria-label="Stage name"><span class="cmsen">${n}</span><button class="ib" data-a="cmSeMv" data-i="${i}" title="Move up" ${i?'':'disabled'}>↑</button><button class="ib" data-a="cmSeDel" data-i="${i}" title="Remove" ${n?'disabled':''}>✕</button></div>`}).join('')}</div>
 <button class="btn sec w" style="margin-top:8px" data-a="cmSeAdd">${ic('plus')}Add stage</button><p class="xs mut" style="margin-top:8px">A stage that still has leads can't be removed — move its leads first.</p>
 <div class="row" style="gap:8px;margin-top:14px">${D.cmStg[CMSE.fk]?'<button class="btn sec" data-a="cmSeReset">Original stages</button>':''}<button class="btn" style="flex:1" data-a="cmSeSave">Save stages</button></div></div>`)}
const cmSeRead=()=>document.querySelectorAll('#cmseL .tkse-r').forEach(r=>{const x=CMSE.cols[+r.dataset.i];if(!x)return;const c=r.querySelector('[data-f=c]'),n=r.querySelector('[data-f=n]');x[3]=c.value;x[1]=n.value.trim()});
A.cmSeAdd=()=>{cmSeRead();const k='x'+Date.now().toString(36),i=Math.max(1,CMSE.cols.length-2);CMSE.cols.splice(i,0,[k,'New stage',['New stage'],'#0796A6']);cmSeDraw();setTimeout(()=>{const r=[...document.querySelectorAll('#cmseL input[data-f="n"]')].find(x=>x.value==='New stage');if(r){r.focus();r.select()}},50)};
A.cmSeMv=e=>{cmSeRead();const i=+e.dataset.i,a=CMSE.cols;if(i>0)[a[i-1],a[i]]=[a[i],a[i-1]];cmSeDraw()};
A.cmSeDel=e=>{cmSeRead();if(CMSE.cols.length<=3)return toast('Keep at least 3 stages');CMSE.cols.splice(+e.dataset.i,1);cmSeDraw()};
A.cmSeReset=()=>{delete D.cmStg[CMSE.fk];save();closeM();toast('Original stages back · reloading');setTimeout(()=>location.reload(),600)};
A.cmSeSave=()=>{cmSeRead();if(CMSE.cols.some(x=>!x[1]))return toast('Every stage needs a name');
 CMSE.cols.forEach(x=>{if(x[2].length===1&&!(D.wa||[]).some(c=>c.stg===x[2][0]))x[2]=[x[1]]});
 D.cmStg[CMSE.fk]=CMSE.cols;save();cmStgLoad();try{cmFunApply(CMSE.fk)}catch(x){}closeM();render();toast('Stages saved')};

/* 🔔 CRM bell */
const cmBellN=()=>{const L=cmList(),un=L.filter(c=>c.unread),fl=L.filter(c=>typeof waFuSt==='function'&&waFuSt(c)==='late'),ft=L.filter(c=>typeof waFuSt==='function'&&waFuSt(c)==='today'),na=L.filter(c=>!c.to&&cmColOf(c)===CM_COL[0][0]);return {un,fl,ft,na,n:un.length+fl.length+ft.length+na.length,hot:fl.length}};
A.cmBell=()=>{const b=cmBellN(),row=(c,s)=>`<button class="tkdl" data-a="cmBellGo" data-id="${c.id}"><span class="tkdd">${s}</span><span class="tkdt"><b>${h(c.n||c.ph||'Lead')}</b><small>${h(c.stg||'')}${c.to?' · '+h(nmF(c.to)):' · not assigned'}</small></span></button>`,sec=(n,L,col,s)=>L.length?`<div class="tkrs" style="color:${col}">${n} · ${L.length}</div>${L.slice(0,10).map(c=>row(c,s(c))).join('')}`:'';
 sheet(`<h2>🔔 CRM alerts</h2>${b.n?'':'<p class="mut">All clear.</p>'}${sec('Unread chats',b.un,'#128C7E',c=>'💬 '+c.unread)}${sec('Follow-ups late',b.fl,'#C0392B',c=>fmt(c.fu.d))}${sec('Follow-ups today',b.ft,'#B8860B',c=>c.fu.t||'Today')}${sec('New leads · nobody assigned',b.na,'#2F6BE0',()=>'New')}`)};
A.cmBellGo=e=>{closeM();setTimeout(()=>A.cmOpen({dataset:{id:e.dataset.id,tab:'chat'}}),60)};
/* ⚙ CRM menu */
A.cmMenu=()=>{const co=cmCo(),fk=cmFk(),nm2=(CM_FUN[fk]||{}).n||'',it=(a,i,t,s,x='')=>`<button class="tkmi" data-a="cmMGo" data-t="${a}" ${x}><span class="tkmic">${i}</span><span><b>${t}</b><small>${s}</small></span></button>`;
 sheet(`<h2>⚙ CRM settings · ${h(nm2)}</h2><div class="tkml">
 ${it('cmStgEdit','🧩','Stages & colours','Add, rename, recolour or reorder the stages')}
 ${it('crmSet','🔀','Lead routing & automation','Who gets new leads, absent staff, booking → Mohin, campaign → people')}
 ${it('cmhTeam','👥','Team','Who works in this CRM')}
 ${it('cmhConn','🔌','Connections','WhatsApp API, calling, Meta, Google, JustDial, IndiaMART, email')}
 ${typeof A.wcCodes==='function'?it('wcCodes','🏷️','WhatsApp campaign codes','Pre-filled message codes to track ads → leads',`data-co="${co}"`):''}
 ${typeof A.cdSet==='function'?it('cdSet','🎯','Dashboard targets & managers','Monthly targets, who sees which cards'):''}
 ${typeof A.cmAddCo==='function'?it('cmAddCo','➕','Add company / CRM','New WhatsApp number or department CRM'):''}
 </div>`)};
A.cmhTeam=()=>{S.cmhT='team';A.cmhEdit({dataset:{k:cmCo()}})};A.cmhConn=()=>{S.cmhT='conn';A.cmhEdit({dataset:{k:cmCo()}})};
A.cmMGo=e=>{const f=A[e.dataset.t],co=e.dataset.co;closeM();setTimeout(()=>f&&f({dataset:{co,k:cmCo()}}),60)};
/* put 🔔 + ⚙ in the CRM header (web + phone); the old ⚙ Settings item in the picker stays */
{const _v=V.crm;V.crm=function(){const o=_v.apply(this,arguments);if(!isAdm()&&!(typeof cmList==='function'))return o;const b=cmBellN();
 const bell=`<button class="cmhb ${b.hot?'hot':''}" data-a="cmBell" aria-label="CRM alerts">${sfi('bell',20)}${b.n?`<i>${b.n>99?'99+':b.n}</i>`:''}</button>`,gear=isAdm()?`<button class="cmhb" data-a="cmMenu" aria-label="CRM settings">⚙</button>`:'';
 const t=document.createElement('template');t.innerHTML=o;const dd=t.content.querySelector('.c5l>.ccdd')||t.content.querySelector('.mcrh .ccdd');
 if(dd&&!t.content.querySelector('.cmhb')){if(dd.parentElement.classList.contains('c5l'))dd.insertAdjacentHTML('afterend',bell+gear);else{const w=document.createElement('div');w.className='cmhrow';dd.replaceWith(w);w.appendChild(dd);w.insertAdjacentHTML('beforeend',bell+gear)}}
 /* floating + on the board */
 const bd=t.content.querySelector('.cmboard');if(bd&&isAdm()&&!isMob()){bd.classList.add('hasadd');bd.insertAdjacentHTML('beforebegin','<div class="bdwrap"></div>');const w=bd.previousElementSibling;w.appendChild(bd);w.insertAdjacentHTML('beforeend',`<button class="stgfab" data-a="cmStgEdit" title="Add or edit stages" aria-label="Add stage">${ic('plus')}</button>`)}
 return t.innerHTML}}
/* Tasks board: same floating + instead of the strip */
{const _b=tkBoard;tkBoard=function(){let o=_b.apply(this,arguments);o=o.replace(/<button class="tkaddst2"[^>]*>[\s\S]*?<\/button>/,'');return isAdm()?`<div class="bdwrap">${o}<button class="stgfab" data-a="tkSet" title="Add or edit stages" aria-label="Add stage">${ic('plus')}</button></div>`:o}}
document.head.insertAdjacentHTML('beforeend',`<style>
.bdwrap{position:relative}.bdwrap>.cmboard,.bdwrap>.tkb{padding-right:4px}
.stgfab{position:absolute;top:-13px;right:-10px;z-index:5;width:30px;height:30px;border-radius:50%;border:0;background:#1B2A6B;color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 16px rgba(27,42,107,.35);opacity:.85;transition:transform .12s,opacity .12s}.stgfab:hover{opacity:1;transform:scale(1.08)}.stgfab svg{width:16px;height:16px}
.cmhb{position:relative;flex:none;width:48px;height:48px;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;display:grid;place-items:center;font-size:18px;cursor:pointer;align-self:center}.cmhb:hover{background:rgba(255,255,255,.16)}.cmhb svg{width:20px;height:20px}
.cmhb i{position:absolute;top:-6px;right:-6px;min-width:22px;height:22px;border-radius:11px;background:#F79009;color:#fff;font:800 11.5px Inter,sans-serif;font-style:normal;display:grid;place-items:center;padding:0 5px;border:2px solid #14214F}.cmhb.hot i{background:#D92D20}
.c5l{display:flex;align-items:center;gap:10px}.c5l>.usq{flex:1}
.cmsen{font-size:12.5px;font-weight:700;color:#475467;text-align:center;background:#F2F4F7;border-radius:8px;padding:8px 0}
@media(max-width:820px){.cmhrow{display:flex;gap:8px;align-items:stretch}.cmhrow>.ccdd{flex:1;min-width:0}.cmhrow .cmhb{width:54px;height:auto;min-height:52px;background:#fff;border:1px solid var(--line);color:#1B2A6B}.cmhrow .cmhb i{border-color:#fff}}
</style>`);
/* stages / automation sheets: compact rows + Save always visible at the bottom */
document.head.insertAdjacentHTML('beforeend',`<style>
.tkse .tkse-r{margin-bottom:4px}.tkse .tkse-r input,.tkse .tkse-r select{min-height:36px!important;height:36px;font-size:13.5px!important;padding-top:0!important;padding-bottom:0!important}
.tkse .tkse-r input[type=color]{width:36px!important;height:36px!important}.tkse .tkse-r .ib{height:36px;width:32px}.tkse .cmsen{padding:7px 0}
.tkse .tkse-h,.tkse .tkse-r{grid-template-columns:36px minmax(0,1fr) 112px 32px 32px}
.tkse>.btn.sec.w{min-height:38px;padding:6px}.tkse .tkappr{padding:8px 12px;margin-top:8px}
.tkse>.row:last-child{position:sticky;bottom:-1px;background:#fff;margin:10px -2px 0!important;padding:10px 2px 2px;z-index:2;box-shadow:0 -8px 12px -8px rgba(16,24,40,.15)}
.tkse>.row:last-child .btn{min-height:44px}
.tkse #tkapprb{display:none}
</style>`);
