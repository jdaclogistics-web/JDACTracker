/* ===== 28 Dec (Darshan): notifications never vanish =====
   1 · "Come back" stack: a task opened from the morning card, the bell or a pop-up returns to that same list when it is closed
       (✕, tap outside, Esc or the phone's Back button), at the same scroll position, with "✓ Opened" on what was already seen.
   2 · 🔔 on the Home page (web + phone): every notification of the last 30 days, read and unread. Tap = open it, close = back to the list.
   NFB / NF are declared with var because earlier modules use them at run time. ===== */
var NFB=NFB||{st:[],in:0,v:null,seen:new Set(),mode:'am',g:false};
var NF={L:null,n:0,more:false,busy:false,err:'',f:'all'};
function nfY(y){const o=document.getElementById('ov'),s=o&&o.querySelector('.sheet');if(!o)return [0,0];if(y===undefined)return [o.scrollTop,s?s.scrollTop:0];o.scrollTop=y[0];if(s)s.scrollTop=y[1]}
/* run() opens something in a sheet; back() draws the list again when that sheet is closed */
function nfInto(back,run){const o=document.getElementById('ov');if(back)NFB.st.push(back);try{run()}catch(x){console.warn('notif',x)}const n=document.getElementById('ov'),ok=!!n&&n!==o;if(!ok&&back)NFB.st.pop();return ok}
function nfReturn(){if(!NFB.st.length||document.getElementById('ov'))return;if(S.v!==NFB.v){NFB.st=[];return}const f=NFB.st.pop();try{f()}catch(x){console.warn('notif',x)}}
{const _s=sheet;sheet=function(){NFB.in++;try{return _s.apply(this,arguments)}finally{NFB.in--;NFB.v=S.v;nfGuard()}}}
{const _c=closeM;closeM=function(){const had=!!document.getElementById('ov'),r=_c.apply(this,arguments);if(had&&!NFB.in){if(NFB.st.length)setTimeout(nfReturn,0);else if(NFB.shell){NFB.shell=0;setTimeout(()=>{if(!document.getElementById('ov'))try{parent.postMessage({jdacBack:1},'*')}catch(x){}},0)}}return r}}
/* the list was left on purpose (Open my tasks, a menu…) → do not bring it back */
{const _g=A.go;A.go=function(){NFB.st=[];NFB.shell=0;return _g.apply(this,arguments)}}
{const _g=A.tbGo;A.tbGo=function(){NFB.st=[];return _g.apply(this,arguments)}}
/* phone Back button closes the open window instead of leaving the app */
function nfGuard(){try{if(!isMob()||NFB.g||NFB.shell||!document.getElementById('ov'))return;NFB.g=true;history.pushState({ov:1},'')}catch(x){}}
addEventListener('popstate',e=>{if(!NFB.g||(e.state&&e.state.ov))return;NFB.g=false;if(document.getElementById('ov')){e.stopImmediatePropagation();closeM();return}
 if(document.querySelector('#pmc,#pmr,#osw'))return;e.stopImmediatePropagation();history.back()},true);

/* another person logs in on this device → start clean */
{const _o=lvOut;lvOut=function(){NF.L=null;NF.n=0;NF.more=false;NFB.st=[];NFB.seen.clear();TB.d=null;return _o.apply(this,arguments)}}
/* ---- open one notification ---- */
function nfOpen(a,back){const d=a.data||{},id=String(d.taskId||'');
 if(d.view==='note'||d.view==='update'){if(!a.body)return nfShow();if(back)NFB.st.push(back);return phNote({...a,at:a.at||a.created_at})}
 if(d.view==='brief'||d.view==='eod'||d.view==='team'){if(back)NFB.st.push(back);return tbShow(d.view==='eod'?'eod':'am')}
 if(id){let n=0;const tr=()=>{const o=document.getElementById('ov');let ok=false;const was=S.v;try{ok=tkOpenFromAlert(id)}catch(x){}
   if(ok){const w=document.getElementById('ov');if(back&&w&&w!==o)NFB.st.push(back);else if(o&&o===w){NFB.st=[];closeM()}return}
   if(++n<6)return setTimeout(tr,600);toast(/^lead:/.test(id)?'This lead is not in your CRM any more':'This task was removed, or is not yours any more')};return tr()}
 NFB.st=[];closeM();
 if(d.tab==='chat'){S.v='chat';S.chm='team';render();return}
 if(d.tab==='crm'&&allowed('crm')){S.v='crm';render();return}
 if(d.tab==='home'||!d.tab){S.v='home';render();return}
 S.v='tasks';render()}

/* ---- the list ---- */
function nfSetN(n){n=Math.max(0,n|0);if(n!==NF.n&&document.querySelector('#ov .nfw'))setTimeout(()=>nfLoad(),300);if(n===NF.n&&document.querySelector('.nfbell'))return nfBadge();NF.n=n;nfBadge()}
function nfBadge(){document.querySelectorAll('.nfbell').forEach(b=>{let e=b.querySelector('em');if(!NF.n){e&&e.remove();return}if(!e){e=document.createElement('em');b.appendChild(e)}e.textContent=NF.n>=20?'20+':NF.n;b.setAttribute('aria-label','Notifications, '+NF.n+' new')})}
const nfBellHTML=()=>`<button class="nfbell" data-a="nfList" aria-label="Notifications${NF.n?', '+NF.n+' new':''}" title="Notifications">${typeof sfi==='function'?sfi('bell',22):'🔔'}${NF.n?`<em>${NF.n>=20?'20+':NF.n}</em>`:''}</button>`;
const nfIst=t=>new Date(new Date(t).getTime()+5.5*36e5).toISOString();
const nfDayN=d=>d===TODAY?'Today':d===addD(TODAY,-1)?'Yesterday':new Date(d+'T12:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
const nfTime=t=>new Date(t).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'});
const nfKind=a=>{const d=a.data||{};return d.kind==='lead'||d.tab==='crm'?['👤','#0E7490']:d.tab==='chat'?['💬','#1F9D55']:d.view?['📋','#C2410C']:/tagged you/i.test(a.title||'')?['@','#7A2E8E']:/^💬/.test(a.title||'')?['💬','#1F9D55']:['✓','#24408E']};
const nfTx=s=>h(String(s||'').replace(/^(💬|📋|☀️|🌙|🔔|🔎|⚡|📊)\s*/u,''));
function nfRow(a){const [i,c]=nfKind(a);return `<button class="nfr ${a.unread?'un':''}" data-a="nfGo" data-id="${a.id}"><i style="--c:${c}">${i}</i><span><b>${nfTx(a.title)}</b>${a.body?`<small>${h(a.body)}</small>`:''}</span><time>${nfTime(a.at)}</time></button>`}
function nfBody(){if(!NF.L)return `<p class="nfe">${NF.err?h(NF.err)+' <button class="lnk" data-a="nfRe">Try again</button>':'Loading your notifications…'}</p>`;
 const L=NF.f==='un'?NF.L.filter(a=>a.unread):NF.L;if(!L.length)return `<p class="nfe">${NF.f==='un'?'🎉 Nothing unread.':'No notifications in the last 30 days.'}</p>`;
 let day='',o='';L.forEach(a=>{const d=nfIst(a.at).slice(0,10);if(d!==day){day=d;o+=`<div class="nfd">${nfDayN(d)}</div>`}o+=nfRow(a)});
 return o+(NF.more&&NF.f!=='un'?`<button class="btn sec w" style="margin-top:8px" data-a="nfMore" ${NF.busy?'disabled':''}>${NF.busy?'Loading…':'Show older'}</button>`:'')}
function nfDraw(){const un=(NF.L||[]).filter(a=>a.unread).length;
 sheet(`<div class="nfw"><h2>Notifications</h2><div class="nft"><button class="${NF.f==='all'?'on':''}" data-a="nfF" data-t="all">All</button><button class="${NF.f==='un'?'on':''}" data-a="nfF" data-t="un">Unread${un?' · '+un:''}</button><span></span>${un?'<button class="lnk" data-a="nfAll">Mark all read</button>':''}</div>
 <button class="nfday" data-a="nfToday"><b>📋 Today's tasks</b><small>Due today, late and new tasks</small><span>›</span></button><div class="nfl">${nfBody()}</div></div>`)}
function nfPaint(){if(!document.querySelector('#ov .nfw'))return;const y=nfY();nfDraw();nfY(y)}
async function nfLoad(older){if(NF.busy)return;NF.busy=true;NF.err='';try{const last=older&&NF.L&&NF.L.length?NF.L[NF.L.length-1].id:0,r=await lapi('GET','/api/alerts/history'+(last?'?before='+last:''));
  if(last){NF.L=NF.L.concat(r.alerts||[]);NF.more=!!r.more}else{const N=r.alerts||[],min=N.length?N[N.length-1].id:0,old=(NF.L||[]).filter(a=>a.id<min);NF.L=N.concat(old);if(!old.length)NF.more=!!r.more}}
 catch(x){if(!NF.L)NF.err=x.message||'Could not load'}NF.busy=false;nfPaint()}
function nfShow(y){nfDraw();if(y)nfY(y);nfLoad()}
A.nfList=()=>{const o=document.querySelector('#ov .tbw');if(o){const m=NFB.mode,y=nfY();NFB.st.push(()=>tbBack(m,y))}nfShow()};
A.nfRe=()=>{NF.err='';nfPaint();nfLoad()};A.nfMore=()=>nfLoad(true);A.nfF=e=>{NF.f=e.dataset.t;nfDraw()};
A.nfToday=()=>{const y=nfY();NFB.st.push(()=>nfShow(y));tbShow('am')};
A.nfAll=()=>{lapi('POST','/api/alerts/seen',{all:1}).then(()=>toast('All marked as read')).catch(x=>toast(x.message||'Could not save'));(NF.L||[]).forEach(a=>a.unread=false);document.querySelectorAll('.wpcard').forEach(x=>x.remove());nfSetN(0);nfPaint()};
A.nfGo=e=>{const a=(NF.L||[]).find(x=>String(x.id)===e.dataset.id);if(!a)return;const y=nfY();if(a.unread){a.unread=false;nfSetN(NF.n-1);lapi('POST','/api/alerts/seen',{ids:[a.id],how:'open'}).catch(()=>{});const c=document.querySelector(`.wpcard[data-id="${a.id}"]`);c&&c.remove()}nfOpen(a,()=>nfShow(y))};

/* ---- 🔔 on Home, web and phone ---- */
{const _h=V.home;V.home=function(){const o=_h.apply(this,arguments);if(S.q)return o;try{const t=document.createElement('template');t.innerHTML=o;const c=t.content;if(c.querySelector('.nfbell'))return o;
 const at=c.querySelector('.d7h')||c.querySelector('.mhero')||c.querySelector('.greet');if(at){at.classList.add('nfhost');at.insertAdjacentHTML('beforeend',nfBellHTML())}else{const w=document.createElement('div');w.className='nfbar';w.innerHTML=nfBellHTML();c.prepend(w)}return t.innerHTML}catch(x){return o}}}
/* inside the phone app: tasks opened from the app's own Home or Notifications go back there when closed */
window.addEventListener('message',e=>{const d=e.data||{};if(d.jdacGo)NFB.shell=0;else if(d.jdacCloseTask){NFB.shell=0;NFB.st=[];closeM()}});
/* phone alert tapped while the panel is already open (Darshan sir / Nameera), or just before it opened */
function nfTap(d){d=d||{};phReceipt(d.k,'open');let n=0;(function w(){if(typeof LV==='undefined'||!LV.ok||!S.me){if(++n<40)setTimeout(w,500);return}NF.L=null;nfOpen({data:d},()=>nfShow())})()}
try{const P=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.PushNotifications;if(P&&P.addListener&&!APPM)P.addListener('pushNotificationActionPerformed',a=>nfTap(a&&a.notification&&a.notification.data))}catch(x){}
try{const v=localStorage.getItem('jdac_open_view');if(v&&!APPM){localStorage.removeItem('jdac_open_view');nfTap({view:v})}}catch(x){}
document.head.insertAdjacentHTML('beforeend',`<style>
.nfbell{position:relative;flex:none;width:46px;height:46px;border-radius:14px;border:1px solid #D9E0EE;background:#fff;color:#1B2A6B;display:grid;place-items:center;cursor:pointer;padding:0}.nfbell:hover{background:#F2F5FF}.nfbell svg{width:22px;height:22px}
.nfbell em{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;border-radius:10px;background:#D92D20;color:#fff;font:800 11px/20px Inter,sans-serif;padding:0 5px;border:2px solid #fff;box-sizing:content-box;text-align:center}
.d7h.nfhost{align-items:center}.d7h.nfhost>:first-child{flex:1;min-width:0}.mhero.nfhost,.greet.nfhost{position:relative}.mhero.nfhost .nfbell,.greet.nfhost .nfbell{position:absolute;top:0;right:0}.nfbar{display:flex;justify-content:flex-end;margin:0 0 8px}
.nfw h2{margin:0 0 10px;font-size:20px}.nft{display:flex;gap:6px;align-items:center;margin-bottom:10px}.nft>span{flex:1}.nft>button:not(.lnk){border:1px solid #D0D5DD;background:#fff;border-radius:999px;padding:7px 14px;font:600 13px Inter,sans-serif;color:#344054;cursor:pointer}.nft>button.on{background:#1B2A6B!important;border-color:#1B2A6B!important;color:#fff!important}
.nfday{display:grid;grid-template-columns:1fr auto;align-items:center;width:100%;text-align:left;border:1px solid #F3D9C4;background:#FFF7F0;border-radius:14px;padding:11px 14px;cursor:pointer;font:inherit;color:#0F172A}.nfday small{grid-column:1;font-size:12.5px;color:#64748B}.nfday span{grid-row:1/3;grid-column:2;font-size:22px;color:#C2410C}
.nfd{font:700 12px Inter,sans-serif;color:#64748B;margin:16px 0 6px}.nfe{font-size:14px;color:#475569;text-align:center;padding:24px 8px}
.nfr{display:flex;gap:11px;align-items:flex-start;width:100%;text-align:left;border:1px solid #E5E7EB;background:#fff;border-radius:12px;padding:10px 12px;margin-bottom:6px;cursor:pointer;font:inherit;color:#475569}.nfr:hover{background:#F8FAFC}
.nfr>i{flex:none;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:15px;color:var(--c);background:color-mix(in srgb,var(--c) 12%,#fff)}
.nfr>span{flex:1;min-width:0}.nfr b{display:block;font-size:14px;font-weight:600;line-height:1.35;overflow-wrap:anywhere}.nfr small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12.5px;color:#64748B;margin-top:2px;white-space:pre-line;overflow-wrap:anywhere}
.nfr time{flex:none;font-size:11.5px;color:#64748B;white-space:nowrap;padding-top:2px}
.nfr.un{background:#EFF4FF;border-color:#C7D7FE}.nfr.un b{font-weight:800;color:#0F172A}.nfr.un time:after{content:'';display:block;width:9px;height:9px;border-radius:50%;background:#2F6BE0;margin:6px 0 0 auto}
.tbt.op b{color:#64748B}.tbt em.o{background:#E7F6EC;color:#157A40}
</style>`);
