/* ===================== Tasks · CRM-style toolbar + select many tasks =====================
   Toolbar like the CRM: views on the left, filters + actions on the right
   (📁 project · 👤 person · 📅 date · ☑ Select · + Add task). Recovery bin moves into ⚙.
   Select: tap "☑ Select" (web + phone) → tap tasks to tick them → a bar at the bottom moves them all at once:
   Stage · Assign to · Due date · Project · Delete. */
/* ---- toolbar ---- */
{const _h=tkHeadHTML;tkHeadHTML=function(){const o=_h.apply(this,arguments);if(isMob())return o;const t=document.createElement('template');t.innerHTML=o;const c=t.content,row=c.querySelector('.tkrow');if(!row)return o;
 const q=s=>[...row.querySelectorAll(s)].map(x=>x.outerHTML).join('');
 const views=q('.tkvs'),proj=q('[data-a="tkPj"],[data-a="tkPjGo"]'),date=q('[data-a="tkDt"],[data-a="tkDtClear"]'),hist=q('.tkhistb'),add=q('[data-a="tNew"]');
 const who=S.kw&&S.kw!=='all'&&P[S.kw]?S.kw:'';
 const person=isAdm()?`<button class="btn sm sec cmdb ${who?'on':''}" data-a="mtkWho">👤 ${who?h(nmF(who)):'Everyone'} ▾</button>${who?'<button class="cmdx" data-a="mtkWhoGo" data-k="all" aria-label="Everyone">✕</button>':''}`:'';
 const sel=`<button class="btn sm sec tkselb ${S.tkselOn?'on':''}" data-a="tkSelT" title="Select several tasks">☑ ${S.tkselOn?'Selecting':'Select'}</button>`;
 row.innerHTML=`<div class="tkrl">${views}</div><div class="tkrr">${proj}${person}${date}${hist}${sel}${add}</div>`;return t.innerHTML}}
/* recovery bin → ⚙ menu */
{const _m=A.tkMenu;A.tkMenu=function(){_m.apply(this,arguments);const l=document.querySelector('.tkml');if(l&&typeof A.tbOpen==='function'&&!l.querySelector('[data-t=tbOpen]'))l.insertAdjacentHTML('beforeend',`<button class="tkmi" data-a="tkMGo" data-t="tbOpen"><span class="tkmic">🗑</span><span><b>Recovery bin</b><small>Deleted tasks — restore or delete forever${(D.trash||[]).length?' · '+D.trash.length:''}</small></span></button>`)}}

/* ---- select many ---- */
S.tksel=S.tksel||[];
A.tkSelT=()=>{S.tkselOn=!S.tkselOn;S.tksel=[];render()};
document.addEventListener('click',e=>{if(!S.tkselOn||S.v!=='tasks')return;const el=e.target.closest&&e.target.closest('[data-a="tOpen"][data-id]');if(!el||el.closest('.sheet'))return;
 e.preventDefault();e.stopPropagation();const id=el.dataset.id,i=S.tksel.indexOf(id);if(i<0)S.tksel.push(id);else S.tksel.splice(i,1);render()},true);
const tkSelMark=(o,t)=>S.tkselOn?o.replace(/class="(kc|mtkc)( [^"]*)?"/,(m,a,b)=>`class="${a}${b||''} tksel ${S.tksel.includes(t.id)?'on':''}"`):o;
{const _k=kCard;kCard=function(t){return tkSelMark(_k.apply(this,arguments),t)}}
{const _m=mtkCard;mtkCard=function(t){return tkSelMark(_m.apply(this,arguments),t)}}
{const _l=tkList;tkList=function(){let o=_l.apply(this,arguments);if(!S.tkselOn)return o;(D.tasks||[]).forEach(t=>{o=o.replace(new RegExp(`<tr( class="[^"]*")? data-a="tOpen" data-id="${t.id}"`),(m,c)=>`<tr class="${(c||'').replace(/ class="|"/g,'')} tksel ${S.tksel.includes(t.id)?'on':''}" data-a="tOpen" data-id="${t.id}"`)});return o}}
const tkSelL=()=>S.tksel.map(id=>D.tasks.find(t=>t.id===id)).filter(Boolean);
function tkSelBar(){if(!S.tkselOn)return '';const n=S.tksel.length,vis=tkScope();
 return `<div class="tksbar"><button class="tksb-x" data-a="tkSelT" aria-label="Stop selecting">✕</button><b>${n} selected</b><button class="lnk" data-a="tkSelAll">${n&&n>=vis.length?'Clear':'Select all '+vis.length}</button><span class="sp"></span>
 ${n?`<button data-a="tkBk" data-t="stage">⇄ Stage</button>${isAdm()?'<button data-a="tkBk" data-t="who">👤 Assign</button>':''}<button data-a="tkBk" data-t="due">📅 Due</button><button data-a="tkBk" data-t="pj">📁 Project</button>${isAdm()?'<button class="bad" data-a="tkBk" data-t="del">🗑 Delete</button>':''}`:'<span class="xs">Tap tasks to select them</span>'}</div>`}
A.tkSelAll=()=>{const vis=tkScope().map(t=>t.id);S.tksel=S.tksel.length>=vis.length?[]:vis;render()};
{const _v=V.tasks;V.tasks=function(){return _v.apply(this,arguments)+tkSelBar()}}
A.tkBk=e=>{const k=e.dataset.t,L=tkSelL(),n=L.length;if(!n)return;
 if(k==='stage'){const pid=S.kp&&S.kp!=='all'&&!S.tkpj?S.kp:'all',ST=tkStages(pid);sheet(`<h2>Move ${n} task${n>1?'s':''} to</h2><div class="tkpl">${ST.map(s=>`<button data-a="tkBkGo" data-t="stage" data-v="${s.k}" style="--pc:${s.c}"><i></i><b>${h(s.n)}</b></button>`).join('')}</div>`)}
 else if(k==='who'){const ppl=[...new Set(L.flatMap(t=>tkTeamPeople(t.proj)))].filter(x=>P[x]);sheet(`<h2>Give ${n} task${n>1?'s':''} to</h2><div class="tkpl">${ppl.map(x=>`<button data-a="tkBkGo" data-t="who" data-v="${x}"><span style="flex:none">${av(nm(x),'s')}</span><b>${h(nmF(x))}</b><small>${h(((P[x]||{}).r||'').split('·')[0].trim())}</small></button>`).join('')}</div>`)}
 else if(k==='due'){sheet(`<h2>New due date for ${n} task${n>1?'s':''}</h2><div class="cmdp">${[[TODAY,'Today'],[addD(TODAY,1),'Tomorrow'],[addD(TODAY,3),'In 3 days'],[addD(TODAY,7),'Next week']].map(([d,l])=>`<button data-a="tkBkGo" data-t="due" data-v="${d}">${l}</button>`).join('')}</div><label for="tkbkd">Or pick a date</label><input id="tkbkd" type="date" value="${addD(TODAY,1)}"><button class="btn w" style="margin-top:10px" data-a="tkBkGo" data-t="due" data-v="">Set date</button>`)}
 else if(k==='pj'){const teams=[...new Set(L.map(t=>t.proj))],PJ=(D.tkProj||[]).filter(p=>teams.some(tm=>tkPjIn(p,tm)));sheet(`<h2>Put ${n} task${n>1?'s':''} in project</h2><div class="tkpl">${PJ.map(p=>`<button data-a="tkBkGo" data-t="pj" data-v="${p.id}" style="--pc:${projCol(p.team)}"><i></i><b>${h(p.n)}</b><small>${h(tkPjTeamsN(p))}</small></button>`).join('')}</div>`)}
 else if(k==='del'){sheet(`<h2>Delete ${n} task${n>1?'s':''}?</h2><p class="mut">They go to the Recovery bin (⚙ → Recovery bin) and can be restored.</p><div class="row" style="gap:8px;margin-top:12px"><button class="btn sec" style="flex:1" data-a="closeM">Cancel</button><button class="btn" style="flex:1;background:#C0392B" data-a="tkBkGo" data-t="del" data-v="1">Delete ${n}</button></div>`)}};
A.closeM=A.closeM||(()=>closeM());
A.tkBkGo=e=>{const k=e.dataset.t;let v=e.dataset.v;const L=tkSelL(),n=L.length;const lg=(t,x)=>{try{tkLog(t,x)}catch(_){}};
 if(k==='stage')L.forEach(t=>{try{tkMoveTo(t.id,v)}catch(_){}});
 if(k==='who')L.forEach(t=>{if(t.o!==v){const old=t.o;t.o=v;t.with=(t.with||[]).filter(x=>x!==v);if(old)t.cc=[...new Set([...(t.cc||[]),old])];lg(t,{k:'ev',e:'own',t:'Given to '+nmF(v)})}});
 if(k==='due'){v=v||val('tkbkd');if(!v)return toast('Pick a date');L.forEach(t=>{if(t.due!==v){lg(t,{k:'ev',e:'due',t:'Due date → '+fmt(v)});t.due=v}})}
 if(k==='pj'){const p=tkPj(v);L.forEach(t=>{t.pj=v;if(p&&!tkPjIn(p,t.proj))t.proj=p.team;if(p&&p.co)t.co=p.co})}
 if(k==='del'){D.trash=D.trash||[];L.forEach(t=>{D.tasks=D.tasks.filter(x=>x!==t);D.trash.push({t,at:new Date().toISOString(),delBy:S.me})})}
 save();closeM();S.tksel=[];if(k==='del')S.tkselOn=false;render();toast({stage:'Moved',who:'Given to '+nmF(v),due:'Due date changed',pj:'Moved to project',del:'Deleted'}[k]+' · '+n+' task'+(n>1?'s':''))};
/* phone: Select chip in the filter row */
{const _mh=mtkHead;mtkHead=function(){const o=_mh.apply(this,arguments);return o.replace(/(<div class="mtkf">)/,`$1<button class="${S.tkselOn?'on':''}" data-a="tkSelT">☑ ${S.tkselOn?'Selecting':'Select'}</button>`)}}
document.head.insertAdjacentHTML('beforeend',`<style>
.tkrow{justify-content:space-between}.tkrl{display:flex;min-width:0}.tkrr{display:flex;align-items:center;gap:8px;flex-wrap:nowrap;margin-left:auto}.tkrr>*{flex:none}
.tkvs button span{display:inline!important}
@media(max-width:1600px){.tkvs button{padding:8px 11px}}
@media(max-width:1440px){.tkvs button span{display:none!important}.tkvs button.on span{display:inline!important}}
@media(max-width:1440px){.tkrr{gap:6px}.tkrr .btn.sm{padding-left:10px!important;padding-right:10px!important}}
@media(max-width:1100px){.tkrow{flex-wrap:wrap}.tkrr{margin-left:0}}
.tkselb.on{background:#1B2A6B!important;color:#fff!important;border-color:#1B2A6B!important}
.tksel{position:relative}.kc.tksel,.mtkc.tksel{padding-left:34px!important}.kc.tksel:before,.mtkc.tksel:before{content:'';position:absolute;left:9px;top:12px;width:18px;height:18px;border-radius:6px;border:2px solid #98A2B3;background:#fff}
.kc.tksel.on,.mtkc.tksel.on{outline:2px solid #24408E;outline-offset:-2px;background:#F5F8FF!important;opacity:1!important;filter:none!important}.kc.tksel.on:before,.mtkc.tksel.on:before{background:#24408E;border-color:#24408E;box-shadow:inset 0 0 0 3px #fff}
.tkl tr.tksel td:first-child{padding-left:34px;position:relative}.tkl tr.tksel td:first-child:before{content:'';position:absolute;left:10px;top:50%;margin-top:-9px;width:16px;height:16px;border-radius:5px;border:2px solid #98A2B3;background:#fff}.tkl tr.tksel.on td{background:#F5F8FF}.tkl tr.tksel.on td:first-child:before{background:#24408E;border-color:#24408E;box-shadow:inset 0 0 0 3px #fff}
.tksbar{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:60;display:flex;align-items:center;gap:8px;background:#0F1B3D;color:#fff;border-radius:16px;padding:8px 10px 8px 8px;box-shadow:0 14px 34px rgba(15,27,61,.35);max-width:calc(100vw - 32px);width:max-content;min-width:min(560px,calc(100vw - 32px));flex-wrap:wrap}
.tksbar b{font-size:14px;white-space:nowrap}.tksbar .lnk{color:#AFC3FF!important;font-size:13px}.tksbar .xs{color:#C9D3E6}.tksbar .sp{flex:1}
.tksbar button:not(.lnk):not(.tksb-x){border:0;background:rgba(255,255,255,.12);color:#fff;border-radius:10px;padding:8px 11px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}.tksbar button:not(.lnk):not(.tksb-x):hover{background:rgba(255,255,255,.22)}.tksbar button.bad{background:#C0392B}
.tksb-x{width:32px;height:32px;border-radius:10px;border:0;background:rgba(255,255,255,.12);color:#fff;cursor:pointer}
@media(max-width:820px){.tksbar{bottom:calc(88px + env(safe-area-inset-bottom));left:10px;right:10px;transform:none;min-width:0;width:auto}.tksbar .sp{display:none}}
body:has(.tksbar) .mtkfab{display:none}
</style>`);
