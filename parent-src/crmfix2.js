/* ===================== CRM polish (round 2) =====================
   • Every Call button dials straight away (phone dialer on mobile, calling app on desktop) and notes the call.
   • Person filter (👤 Everyone ▾) next to the date filter, on every view incl. Dashboard (admins & managers).
   • Company picker: "⚙ Settings" opens the settings of the CRM you are in (profile, team, connections, automation, dashboard). */
function crmDial(c,ph,co){ph=telN(ph||(c&&c.ph)||'').slice(-10);if(ph.length<10)return toast('No valid number');
 D.callLog.push({id:nid('cl'),k:S.me,co:co||(c?WACO[c.team]:'')||'log',to:c?c.n:ph,ph,dir:'out',at:nowT(),d:TODAY,dur:'—',st:'Calling'});if(c){waLog(c,'Called by '+nmF(S.me));if(!c.to)c.to=S.me}save();
 try{const a=document.createElement('a');a.href='tel:+91'+ph;document.body.appendChild(a);a.click();a.remove()}catch(x){}setTimeout(()=>{render();toast('Calling '+(c?c.n:ph)+' · note the result in Calls')},300)}
A.cmCall=e=>{const c=D.wa.find(x=>x.id===e.dataset.id);if(c)crmDial(c)};
A.kcCall=e=>{const c=D.wa.find(x=>x.id===e.dataset.id);if(!c)return;if(typeof kcKeep==='function')kcKeep();crmDial(c)};
A.cmCallNo=e=>{const c=D.wa.find(x=>telN(x.ph)===telN(e.dataset.ph));crmDial(c,e.dataset.ph,e.dataset.co)};
/* ---------- person filter ---------- */
const cfPeople=()=>{const save0=S.cmw;S.cmw='all';const L=cmList();S.cmw=save0;const ppl=[...new Set([...(typeof crmTeamOf==='function'?crmTeamOf(cmFk()):[]),...L.map(c=>c.to).filter(Boolean)])].filter(k=>P[k]);return {L,ppl}};
const cfCan=()=>isAdm()||(typeof cdMgr==='function'&&cdMgr(cmFk()))||!cmJunior();
{const _cl=cmList;cmList=function(){const L=_cl.apply(this,arguments),w=S.cmw||'all';if(w==='all'||!cfCan())return L;return w==='un'?L.filter(c=>!c.to):L.filter(c=>c.to===w)}}
const cfLabel=()=>{const w=S.cmw||'all';return w==='all'?'Everyone':w==='un'?'Not assigned':nmF(w)};
A.cfPick=()=>{const {L,ppl}=cfPeople(),w=S.cmw||'all',n=k=>k==='all'?L.length:k==='un'?L.filter(c=>!c.to).length:L.filter(c=>c.to===k).length;
 sheet(`<h2>Show leads of</h2><div class="cfl">${[['all','Everyone','👥'],['un','Not assigned','❓'],...ppl.map(k=>[k,nm(k),''])].map(([k,l,i])=>`<button class="${w===k?'on':''}" data-a="cfSet" data-k="${k}">${i?`<span class="cfi">${i}</span>`:av(l,'xs')}<b>${h(l)}</b><em>${n(k)}</em></button>`).join('')}</div>`)};
A.cfSet=e=>{S.cmw=e.dataset.k;try{saveS()}catch(x){}closeM();render()};
A.cfClear=()=>{S.cmw='all';render()};
{const _vc=V.crm;V.crm=()=>{let o=_vc();if(!cfCan())return o;const on=(S.cmw||'all')!=='all';
 o=o.replace(/<div class="mown">[\s\S]*?<\/select><\/div>/,'').replace(/<select class="t4sel" data-ch="cmw"[\s\S]*?<\/select>/,'');
 const b=`<button class="btn sm sec cfb ${on?'on':''}" data-a="cfPick">👤 ${h(cfLabel())} ▾</button>${on?'<button class="cmdx" data-a="cfClear" aria-label="Everyone">✕</button>':''}`,m=`<button class="cmdm ${on?'on':''}" data-a="cfPick" aria-label="Person">👤${on?'<i></i>':''}</button>`;
 if(o.includes('class="btn sm sec cmdb'))o=o.replace('<button class="btn sm sec cmdb',b+'<button class="btn sm sec cmdb');
 if(o.includes('<button class="cmdm'))o=o.replace('<button class="cmdm',m+'<button class="cmdm');
 if(on&&isMob())o=o.replace(/(<div class="mcrh">[\s\S]*?<\/div><\/div>)/,`$1<div class="cmdbar">👤 ${h(cfLabel())} <button data-a="cfClear">Everyone</button></div>`);
 return o}}
/* dashboard: the person filter also narrows calls */
{const _d=cdData;cdData=function(demo){const X=_d.apply(this,arguments),w=S.cmw||'all';if(demo||w==='all'||w==='un'||!cfCan())return X;X.calls=X.calls.filter(x=>x.k===w);return X}}
/* ---------- company picker: ⚙ Settings → this CRM's settings ---------- */
{const _ch=chatHead;chatHead=function(){const o=_ch.apply(this,arguments);return o.replace('data-a="cmHub">⚙ Manage CRMs</button>','data-a="cmSetCur">⚙ Settings</button>')}}
A.cmSetCur=()=>{S.cmdd=false;if(!isAdm())return toast('Only Darshan and Nameera can change CRM settings');S.cmhK=cmCo();S.cmhT=S.cmhT&&['prof','team','conn','auto'].includes(S.cmhT)?S.cmhT:'auto';S.cmhO=null;sheet(cmhEdit(S.cmhK));if(typeof cmhPullKeys==='function')cmhPullKeys()};
{const _e=cmhEdit;cmhEdit=function(co){let o=_e.apply(this,arguments);o=o.replace(/<button class="crmback" data-a="cmHub">[\s\S]*?<\/button>/,'<div class="cfallr"><span class="xs mut">CRM settings</span><button class="lnk" data-a="cmHub">All CRMs ›</button></div>');
 if((S.cmhT||'conn')==='auto'){const fk=cmhFks(co);const extra=`<div class="cmhbox"><b>Dashboard</b><p class="xs mut">Managers, who sees each card, daily targets and cost rates for ${h(cmInfo(co)[1])}.</p><button class="btn sm sec" data-a="cfDash" data-k="${co}">Open dashboard settings</button></div>`;o=o.replace(/<\/div>$/,extra+'</div>')}return o}}
A.cfDash=e=>{if(S.cmco!==e.dataset.k){S.cmco=e.dataset.k;try{cmFunApply(cmFk())}catch(x){}}closeM();A.cdSet()};
document.head.insertAdjacentHTML('beforeend',`<style>
.cfb{white-space:nowrap}.cfb.on{background:#EEF3FF!important;border-color:#24408E!important;color:#24408E!important;font-weight:700}
.cfl{display:flex;flex-direction:column;gap:2px;max-height:65vh;overflow-y:auto;margin-top:8px}.cfl button{display:flex;align-items:center;gap:10px;border:0;background:none;border-radius:12px;padding:9px 10px;font:inherit;text-align:left;cursor:pointer}.cfl button:hover{background:#F2F4F7}.cfl button.on{background:#EEF3FF}.cfl b{flex:1;font-size:14px}.cfl em{font-style:normal;color:var(--mut);font-weight:700}.cfi{width:24px;text-align:center}
.cfallr{display:flex;align-items:center;gap:12px;margin:0 44px 4px 0}.cfallr .lnk{margin-left:auto}
</style>`);

/* ---------- audit fixes ---------- */
/* 1. "Whoever replies first": staff also see new unassigned leads of their CRM, so they can pick them up */
{const _cl=cmList;cmList=function(){const L=_cl.apply(this,arguments);if(isAdm()||!cmJunior()||(S.cmw&&S.cmw!=='all'))return L;const fk=cmFk(),cfg=(D.crmCfg||{})[fk]||{};if((cfg.assign||'pickup')!=='pickup')return L;
 const co=cmCo(),ids=new Set(L.map(c=>c.id)),r=typeof cmdRange==='function'?cmdRange():null;
 return L.concat(D.wa.filter(c=>!c.to&&!ids.has(c.id)&&cmTeams(co).includes(c.team)&&(!cmSegs(co)||cmSegOf(c)===cmSeg())&&(!r||(String(c.created||c.at||'').slice(0,10)>=r[0]&&String(c.created||c.at||'').slice(0,10)<=r[1]))))}}
/* 2. new companies / CRMs start with their visible staff as the team */
{const _g=A.cmAddCoGo;A.cmAddCoGo=function(){const before=new Set(CM_CO.map(x=>x[0]));const r=_g.apply(this,arguments);CM_CO.filter(x=>!before.has(x[0])).forEach(x=>{const l=(D.cmLines||[]).find(y=>y.k===x[0])||{};const st=(l.staff||[]).filter(k=>P[k]);(typeof cmhFks==='function'?cmhFks(x[0]):[[x[0]]]).forEach(([fk])=>{const c=crmCfgOf(fk);if(!c.team||!c.team.length)c.team=st})});save();return r}}
/* 3. which stage counts as a booking — set per CRM (custom CRMs have their own stages) */
function cfBookSync(){Object.entries(D.crmDash||{}).forEach(([fk,c])=>{if(c.book&&typeof WC_BOOK!=='undefined')WC_BOOK[fk]=c.book})}cfBookSync();
{const _s=A.cdSet;A.cdSet=function(){const r=_s.apply(this,arguments);const fk=cmFk(),c=cdCfg(fk),cols=crmColsOf(fk).filter(x=>x[0]!=='lost'),cur=c.book||cdBookCol(fk);const box=document.querySelector('.cds .crs-s:nth-of-type(3)');
 if(box)box.insertAdjacentHTML('afterend',`<div class="crs-s"><div class="crs-h">What counts as a booking / order</div><p class="xs mut" style="margin:0 0 6px">Leads at this stage or later count as bookings (and the owner is asked for the amount).</p><select id="cdbk">${cols.map(x=>`<option value="${x[0]}" ${cur===x[0]?'selected':''}>${h(x[1])}</option>`).join('')}</select></div>`);return r}}
{const _v=A.cdSetSave;A.cdSetSave=function(){const b=(document.getElementById('cdbk')||{}).value;const r=_v.apply(this,arguments);if(b){cdCfg(cmFk()).book=b;cfBookSync();save();render()}return r}}
