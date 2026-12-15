/* 15 Dec (Darshan): sidebar taps needed 3–4 tries. Background refreshes (chat, tasks, alerts) were redrawing the page
   between press and release, so the browser dropped the click. Now: (1) no redraw while a finger/mouse is pressed — it waits
   until release; (2) sidebar menu items open on press for a mouse, so they react instantly. */
{let down=0,pend=0,fast=0;window.RTIME=[];
 document.addEventListener('pointerdown',e=>{down=1;
  const g=e.pointerType==='mouse'&&e.button===0&&e.target.closest&&e.target.closest('.sb [data-a=go],.sb [data-a=sbCo],.sb [data-a=sbM]');
  if(g&&A[g.dataset.a]){fast=Date.now();down=0;try{A[g.dataset.a](g)}catch(x){console.warn(x)}}},true);
 const up=()=>{if(!down)return;down=0;if(pend)setTimeout(()=>{if(pend&&!down){pend=0;render()}},60)};
 document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
 document.addEventListener('click',e=>{if(fast&&Date.now()-fast<800&&e.target.closest&&e.target.closest('.sb [data-a=go],.sb [data-a=sbCo],.sb [data-a=sbM]')){fast=0;e.preventDefault();e.stopImmediatePropagation()}},true);
 const _r=render;render=function(){if(down){pend=1;return}const t=performance.now(),o=_r.apply(this,arguments);const d=performance.now()-t;RTIME.push([S.v,Math.round(d)]);if(RTIME.length>60)RTIME.shift();return o}}
/* 15 Dec (Darshan): every employee can open their own month-wise salary breakup from Tool Section → "My salary slip"
   (as well as from their Me page). If their login is not linked to their employee record by key, match it by name or mobile. */
{const _eo=empOf;const lk=()=>{const me=P[S.me]||{},nm=String(me.n||'').trim().toLowerCase(),ph=String(me.ph||me.mob||'').replace(/\D/g,'').slice(-10);
  return (D.emp||[]).find(e=>e.st!=='Exited'&&((nm&&String(e.n||'').trim().toLowerCase()===nm)||(ph.length===10&&String(e.ph||'').replace(/\D/g,'').slice(-10)===ph)))};
 if(!window._msLink){window._msLink=1;const _ms=mySalary;mySalary=function(){let s=_ms();if(s)return s;const x=lk();if(!x)return '';const k0=x.k;x.k=S.me;try{s=_ms()}finally{x.k=k0}return s}}
 const _mv=V.more;V.more=()=>{let o=_mv();if(isTop()||/data-a="msOpen"/.test(o))return o;
  const t=`<button class="tile" data-a="msOpen"><i style="background:#139B5F1a;color:#139B5F">${ic('rupee')}</i>My salary slip</button>`;
  return o.replace(/(<div class="tiles">)/,'$1'+t)};
 const _mo=A.msOpen;A.msOpen=()=>{const s=mySalary();if(!s)return sheet(`<div class="mspop"><section class="mysal"><div class="msh"><div><h3>My salary</h3><span>Month-wise breakup</span></div></div><div class="note">Your login isn't linked to an employee record yet, so your salary can't be shown. Please ask HR (Nameera) to check your Employee Master entry.</div></section></div>`);return _mo()}}
/* 15 Dec (Darshan): login page — background refreshes redraw the page; keep what is typed in the ID / password boxes and the cursor */
{const _rl=render;render=function(){const u=document.getElementById('lvu'),p=document.getElementById('lvp');if(!u&&!p)return _rl.apply(this,arguments);
 const a=document.activeElement,k={u:u?u.value:'',p:p?p.value:'',f:a&&a.id,s:a&&a.selectionStart};const o=_rl.apply(this,arguments);
 try{const u2=document.getElementById('lvu'),p2=document.getElementById('lvp');if(u2&&k.u&&!u2.value)u2.value=k.u;if(p2&&k.p&&!p2.value)p2.value=k.p;if(k.f==='lvu'||k.f==='lvp'){const el=document.getElementById(k.f);if(el&&document.activeElement!==el){el.focus();try{if(k.s!=null)el.setSelectionRange(k.s,k.s)}catch(x){}}}}catch(x){}return o}}
/* 15 Dec (Darshan): phone — "My salary slip" in the More sheet; panel.html?apk=1&open=salary opens the slip straight away;
   staff who open the full panel from the phone app get a "Back to app" button */
{const _mm=A.mobMore;A.mobMore=function(){_mm.apply(this,arguments);try{const t=document.querySelector('.mmore .mtiles');if(t&&!t.querySelector('[data-a="msOpen"]')&&(D.emp||[]).length)t.insertAdjacentHTML('afterbegin',`<button class="mtile" data-a="msOpen"><i style="background:#139B5F14;color:#139B5F">${ic('rupee')}</i><span>My salary slip</span></button>`)}catch(x){}}}
{const q=new URLSearchParams(location.search);
 if(q.get('open')==='salary'){let n=0;const t=setInterval(()=>{n++;if((!LIVE||(LV&&LV.ok))&&(D.emp||[]).length){clearInterval(t);try{closeM()}catch(x){}A.msOpen()}else if(n>60)clearInterval(t)},500)}
 if(q.has('apk')&&!(LIVE&&LV&&LV.me&&['boss','hr','developer'].includes(LV.me.role))){const add=()=>{if(document.getElementById('bk2app'))return;document.body.insertAdjacentHTML('beforeend','<a id="bk2app" href="./index.html">← Back to app</a>')};setInterval(add,1500);setTimeout(add,300);
  document.head.insertAdjacentHTML('beforeend','<style>#bk2app{position:fixed;left:12px;top:calc(10px + env(safe-area-inset-top));z-index:9990;background:#0B4A6B;color:#fff;text-decoration:none;font-weight:800;font-size:13px;border-radius:999px;padding:8px 13px;box-shadow:0 8px 18px -8px rgba(0,0,0,.5)}body:has(.sheet) #bk2app{display:none}</style>')}}
/* 15 Dec (Darshan): logging out of the panel unlinks this browser's alerts from that person */
{const _o=A.lvOut;A.lvOut=async function(){try{if(typeof LIVE!=='undefined'&&LIVE&&LV&&LV.ok&&'serviceWorker' in navigator){const reg=await navigator.serviceWorker.getRegistration();const s=reg&&await reg.pushManager.getSubscription();if(s)await Promise.race([lapi('POST','/api/push/forget',{endpoint:s.endpoint}),new Promise(r=>setTimeout(r,2500))])}}catch(x){}return _o.apply(this,arguments)}}
/* 15 Dec (Darshan): every dropdown in Tasks (list, board, task window) opens a designed menu — zoom + shadow on hover.
   Mouse/touch only; the keyboard still uses the normal dropdown. Picking fires the same change event as before. */
{const inTask=s=>s&&!s.disabled&&!s.multiple&&(S.v==='tasks'||s.closest('.tkw,.tkg,.tkl,#ov'))&&!s.closest('.hco,.hcb')&&!s.closest('[data-native]');
 const close=()=>{const m=document.getElementById('tdd');if(m)m.remove()};
 const open=s=>{close();const r=s.getBoundingClientRect(),O=[...s.options].filter(o=>!o.hidden);const groups=[...s.children].some(c=>c.tagName==='OPTGROUP');
  let html='';[...s.children].forEach(c=>{if(c.tagName==='OPTGROUP'){html+=`<div class="tdd-g">${h(c.label)}</div>`;[...c.children].forEach(o=>{if(!o.hidden)html+=it(o)})}else if(!c.hidden)html+=it(c)});
  function it(o){const i=[...s.options].indexOf(o);return `<button type="button" class="tdd-o${o.selected?' on':''}${o.disabled?' dis':''}" data-i="${i}" ${o.disabled?'disabled':''}>${h(o.textContent)}</button>`}
  document.body.insertAdjacentHTML('beforeend',`<div id="tdd" role="listbox">${html}</div>`);const m=document.getElementById('tdd');
  const w=Math.max(r.width,190),left=Math.min(Math.max(8,r.left),innerWidth-w-8);m.style.minWidth=w+'px';m.style.left=left+'px';
  const below=innerHeight-r.bottom,mh=Math.min(320,m.scrollHeight);if(below<mh+12&&r.top>below){m.style.bottom=(innerHeight-r.top+6)+'px'}else m.style.top=(r.bottom+6)+'px';
  const on=m.querySelector('.on');if(on)m.scrollTop=Math.max(0,on.offsetTop-m.clientHeight/2);m._s=s;m._t=Date.now()};
 document.addEventListener('mousedown',e=>{const s=e.target.closest&&e.target.closest('select');if(s&&inTask(s)&&e.button===0){e.preventDefault();e.stopPropagation();if(document.getElementById('tdd')&&document.getElementById('tdd')._s===s)return close();open(s);return}
  const o=e.target.closest&&e.target.closest('#tdd .tdd-o');if(o){e.preventDefault();const m=document.getElementById('tdd'),s=m._s,i=+o.dataset.i;close();if(s&&s.selectedIndex!==i){s.selectedIndex=i;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}return}
  if(!(e.target.closest&&e.target.closest('#tdd')))close()},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});addEventListener('scroll',e=>{const m=document.getElementById('tdd');if(m&&Date.now()-m._t>250&&!(e.target.closest&&e.target.closest('#tdd')))close()},true);addEventListener('resize',close);
 document.head.insertAdjacentHTML('beforeend',`<style>#tdd{position:fixed;z-index:10060;max-height:320px;overflow:auto;background:#fff;border:1px solid #D5EDF1;border-radius:14px;padding:6px;box-shadow:0 20px 44px -14px rgba(11,74,107,.45);animation:tddIn .14s ease}
 @keyframes tddIn{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:none}}
 .tdd-o{display:block;width:100%;text-align:left;border:0;background:#fff;border-radius:10px;padding:9px 12px;font:inherit;font-size:14px;color:#1D2939;cursor:pointer;white-space:nowrap;transition:transform .14s,box-shadow .14s,background .14s}
 .tdd-o:hover{transform:scale(1.04);background:#EEF4FF;color:#24408E;font-weight:600;box-shadow:0 8px 18px -10px rgba(36,64,142,.55)}.tdd-o.on{background:#24408E;color:#fff;font-weight:700}.tdd-o.dis{opacity:.45;cursor:default;transform:none!important;box-shadow:none!important}
 .tdd-g{padding:8px 12px 4px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#98A2B3}
 select.tkg-ed,select.tkl-s,.tkw select{cursor:pointer;transition:transform .15s,box-shadow .15s}select.tkg-ed:hover,select.tkl-s:hover,.tkw select:hover{transform:scale(1.04);box-shadow:0 8px 18px -10px rgba(36,64,142,.5)}</style>`)}
/* 15 Dec (Darshan): Tasks list — the Team name was cut ("Marketing te…"); show the whole name */
document.head.insertAdjacentHTML('beforeend',`<style>.tkg-t select[data-tkge=proj],td select[data-tkge=proj],.tkg-tmw select.tkg-ed{width:auto!important;min-width:max-content!important;max-width:none!important;field-sizing:content;padding-right:10px!important}.tkg-tm,.tkg-tmw{white-space:nowrap}</style>`);
/* 15 Dec (Darshan): attendance sheet — tap a day's box to cycle: Present → Half day → Absent → Weekly off → Present …
   (the "Not in" label stays). Right-click (or long-press) still opens the full menu. The menu's long lines now wrap so they can be read. */
{const _am=A.attMark,CYC=['P','HD','A','WO'];
 A.attMark=e=>{if(!(e&&e.classList&&e.classList.contains('ac'))||e.dataset.full)return _am(e);const x=(D.emp||[]).find(y=>y.id===e.dataset.id),d=e.dataset.d;if(!x||!d)return _am(e);
  if(d>TODAY)return toast('That day has not come yet');const cur=attOf(x,d),i=CYC.indexOf(cur),nx=CYC[i<0?0:(i+1)%CYC.length];
  const lab={P:'Present',HD:'Half day',A:'Absent',WO:'Weekly off'}[nx];A.attSet({dataset:{id:x.id,d,s:nx}});toast(`${x.n.split(' ')[0]} · ${fmt(d)} → ${lab} (tap again to change)`)};
 document.addEventListener('contextmenu',e=>{const b=e.target.closest&&e.target.closest('button.ac[data-a="attMark"]');if(!b)return;e.preventDefault();b.dataset.full=1;try{_am(b)}finally{delete b.dataset.full}});
 let lp=0;document.addEventListener('touchstart',e=>{const b=e.target.closest&&e.target.closest('button.ac[data-a="attMark"]');if(!b)return;lp=setTimeout(()=>{lp=-1;b.dataset.full=1;try{_am(b)}finally{delete b.dataset.full}},550)},{passive:true});
 document.addEventListener('touchend',e=>{if(lp>0)clearTimeout(lp);if(lp===-1){e.preventDefault();lp=0}},{passive:false});
 document.head.insertAdjacentHTML('beforeend',`<style>.sheet [data-a="attSet"]{white-space:normal!important;height:auto!important;min-height:44px;text-align:left;line-height:1.35;align-items:center;justify-content:flex-start;padding:10px 12px!important;gap:8px}button.ac[data-a="attMark"]{cursor:pointer}</style>`)}
/* 15 Dec (Darshan): no blinking on hover — rows and cards no longer move (moving made the pointer slip off the edge, so the effect flickered). Highlight + shadow stay. */
document.head.insertAdjacentHTML('beforeend',`<style>#main table tbody tr:hover{transform:none!important}
.hkcard:hover,.hrg>button:hover,.hrcard:hover,.hrback:hover,.ocard:hover,.bdline:hover,.bdp:hover,.atk.r:hover,.mtool .chips>button:hover,.mtool .chip:hover,.hrsub>button:hover,#main td .tgl:hover{transform:none!important}</style>`);
/* 15 Dec (Darshan): Attendance → Today, redesigned. The count cards are filters — tap Present / Half day / Paid leave / Absent / Not marked / Staff to see only those people. */
{const _pa=pAtt;pAtt=function(){if(S.av!=='day')return _pa();const out=_pa(),cut=out.indexOf('<div class="dstats">');if(cut<0)return out;const top=out.slice(0,cut);
 const d=S.ad||TODAY,q=(S.aq||'').toLowerCase(),L=(D.emp||[]).filter(e=>e.st!=='Exited'&&e.doj<=d),R=L.filter(e=>!q||(e.n+e.id+e.city+e.desig).toLowerCase().includes(q));
 const grp=s=>s==='P'?'P':s==='HD'?'HD':['L','WO','H'].includes(s)?'L':s==='A'?'A':'NS';
 const S0=R.map(e=>[e,attOf(e,d)]),cnt=k=>k==='all'?S0.length:S0.filter(x=>grp(x[1])===k).length,f=S.adF||'all',V=f==='all'?S0:S0.filter(x=>grp(x[1])===f);
 const CARD=[['P','Present','#12A150','✓'],['HD','Half day','#E58A00','◐'],['L','Paid leave','#2563EB','☂'],['A','Absent','#DC2626','✕'],['NS','Not marked yet','#64748B','…'],['all','All staff','#24408E','👥']];
 const lab={P:'Present',HD:'Half day',L:'Paid leave',WO:'Weekly off',H:'Holiday',A:'Absent',NS:'Not marked'},ini=n=>String(n||'?').split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
 const tot=S0.length||1,pres=cnt('P')+cnt('HD');
 return top+`<div class="atd">
 <div class="atd-cards">${CARD.map(([k,t,c,i])=>`<button class="atd-c ${f===k?'on':''}" style="--c:${c}" data-a="adF" data-f="${k}" aria-pressed="${f===k}"><span class="atd-i">${i}</span><b>${cnt(k)}</b><small>${t}</small>${k!=='all'?`<i class="atd-bar"><em style="width:${Math.round(cnt(k)/tot*100)}%"></em></i>`:`<i class="atd-sub">${Math.round(pres/tot*100)}% in today</i>`}</button>`).join('')}</div>
 <div class="atd-h"><b>${f==='all'?'Everyone':CARD.find(x=>x[0]===f)[1]}</b><span>${V.length} ${V.length===1?'person':'people'} · ${d===TODAY?'today':fmtL(d)}</span>${f!=='all'?`<button class="atd-clr" data-a="adF" data-f="all">Show everyone ✕</button>`:''}</div>
 <div class="atd-list">${V.map(([e,s])=>{const a=d===TODAY?attRow(e)||{}:{},g=grp(s),late=lateMark(e,d),early=a.in&&earlyTxt(e,a),ed=((D.attn||{})[e.id]||{})[d];
  return `<div class="atd-r g-${g}"><button class="atd-who" data-a="empApp" data-id="${e.id}"><span class="atd-av">${h(ini(e.n))}</span><span><b>${h(e.n)}</b><small>${h(e.desig||'')} · ${e.id}</small></span></button>
  <span class="atd-st g-${g}"><i></i>${lab[s]||lab[g]}</span>
  <span class="atd-t"><small>In</small><b>${a.in||'—'}</b>${late?'<em class="lt">late</em>':early?'<em class="er">early</em>':''}</span>
  <span class="atd-t"><small>Out</small><b>${a.out||'—'}</b></span>
  <span class="atd-t sh"><small>Shift</small><b>${h(e.time||'—')}</b></span>
  <span class="atd-loc">📍 ${h(a.gps||e.city||'—')}${ed?`<small>Edited · ${h(ed.why||'')}</small>`:''}</span>
  <button class="atd-ch" data-a="attMark" data-id="${e.id}" data-d="${d}">Change</button></div>`}).join('')||`<div class="atd-none">No one here 🎉</div>`}</div></div>`};
 A.adF=e=>{S.adF=e.dataset.f;render()}}
document.head.insertAdjacentHTML('beforeend',`<style>
.atd-cards{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;margin:4px 0 16px}@media(max-width:1100px){.atd-cards{grid-template-columns:repeat(3,1fr)}}@media(max-width:600px){.atd-cards{grid-template-columns:repeat(2,1fr)}}
.atd-c{position:relative;text-align:left;border:1px solid #E6EAF0;border-radius:18px;padding:14px 16px 12px;background:linear-gradient(160deg,#fff 55%,color-mix(in srgb,var(--c) 9%,#fff));cursor:pointer;font:inherit;transition:box-shadow .18s,border-color .18s;overflow:hidden}
.atd-c:hover{box-shadow:0 14px 30px -18px color-mix(in srgb,var(--c) 70%,#000);border-color:color-mix(in srgb,var(--c) 45%,#fff)}
.atd-c.on{border:2px solid var(--c);box-shadow:0 16px 32px -18px color-mix(in srgb,var(--c) 80%,#000)}
.atd-i{position:absolute;right:12px;top:12px;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 14%,#fff);color:var(--c);font-size:14px;font-weight:800}
.atd-c b{display:block;font-size:30px;line-height:1.1;color:var(--c);font-weight:800;letter-spacing:-.02em}.atd-c small{display:block;color:#475467;font-size:13px;font-weight:600;margin-top:2px}
.atd-bar{display:block;height:5px;border-radius:9px;background:#EEF2F6;margin-top:10px;overflow:hidden}.atd-bar em{display:block;height:100%;background:var(--c);border-radius:9px}.atd-sub{display:block;font-style:normal;font-size:12px;color:#667085;margin-top:9px}
.atd-h{display:flex;align-items:baseline;gap:10px;margin:0 2px 10px}.atd-h b{font-size:16px;color:#101828}.atd-h span{color:#667085;font-size:13px}.atd-clr{margin-left:auto;border:0;background:#EEF4FF;color:#24408E;font:inherit;font-weight:700;font-size:12.5px;border-radius:999px;padding:6px 12px;cursor:pointer}
.atd-list{background:#fff;border:1px solid #E6EAF0;border-radius:18px;overflow:hidden}
.atd-r{display:grid;grid-template-columns:minmax(220px,2.2fr) 1.2fr .8fr .7fr 1fr 1.4fr auto;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid #F0F2F5;border-left:4px solid transparent;transition:background .15s}
.atd-r:last-child{border-bottom:0}.atd-r:hover{background:#F8FAFF}
.atd-r.g-P{border-left-color:#12A150}.atd-r.g-HD{border-left-color:#E58A00}.atd-r.g-L{border-left-color:#2563EB}.atd-r.g-A{border-left-color:#DC2626}.atd-r.g-NS{border-left-color:#CBD5E1}
.atd-who{display:flex;align-items:center;gap:11px;border:0;background:none;padding:0;text-align:left;cursor:pointer;font:inherit;min-width:0}.atd-who b{display:block;color:#101828;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.atd-who small{color:#667085;font-size:12px}
.atd-av{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-weight:800;font-size:13px;color:#24408E;background:linear-gradient(135deg,#E6EEFF,#F3E8FF)}
.atd-st{display:inline-flex;align-items:center;gap:7px;justify-self:start;padding:5px 11px;border-radius:999px;font-size:12.5px;font-weight:700}.atd-st i{width:7px;height:7px;border-radius:50%;background:currentColor}
.atd-st.g-P{background:#E7F6EE;color:#0F7A3D}.atd-st.g-HD{background:#FFF3DF;color:#A35F00}.atd-st.g-L{background:#E8F0FF;color:#1D4ED8}.atd-st.g-A{background:#FDECEC;color:#B42318}.atd-st.g-NS{background:#F1F5F9;color:#475569}
.atd-t small{display:block;font-size:11px;color:#98A2B3;text-transform:uppercase;letter-spacing:.05em}.atd-t b{font-size:14px;color:#101828}.atd-t em{font-style:normal;font-size:11px;font-weight:700;margin-left:6px;padding:1px 7px;border-radius:999px}.atd-t em.lt{background:#FFF1E6;color:#C2410C}.atd-t em.er{background:#E7F6EE;color:#0F7A3D}
.atd-loc{font-size:13px;color:#475467;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.atd-loc small{display:block;color:#98A2B3;font-size:11.5px}
.atd-ch{border:1px solid #D0D5DD;background:#fff;color:#24408E;font:inherit;font-weight:700;font-size:13px;border-radius:10px;padding:7px 14px;cursor:pointer;transition:box-shadow .15s,background .15s}.atd-ch:hover{background:#EEF4FF;box-shadow:0 8px 18px -10px rgba(36,64,142,.5)}
.atd-none{padding:28px;text-align:center;color:#667085}
@media(max-width:900px){.atd-r{grid-template-columns:1fr auto;row-gap:8px}.atd-t,.atd-loc{display:none}.atd-st{grid-column:1}.atd-ch{grid-row:1/3;grid-column:2}}
</style>`);
/* 15 Dec (Darshan): refreshing the page keeps you where you were (Tasks, HR Desk tab, company tab …) instead of jumping to the Dashboard.
   While the login data is still loading the access check can push the view to Home — the last real page is remembered separately and put back. */
{const K='jdac_lastview',ready=()=>typeof LIVE==='undefined'||!LIVE||(LV&&LV.ok);let restored=false;
 const keys=['v','ptab','tab','co','av','kv','tkpj','kp'];
 const take=()=>{const o={};keys.forEach(k=>{if(S[k]!==undefined)o[k]=S[k]});return o};
 let saved=null;try{saved=JSON.parse(sessionStorage.getItem(K)||'null')}catch(x){}
 const _r=render;render=function(){
  if(!restored&&ready()&&saved&&saved.v&&saved.v!=='home'){restored=true;try{if(typeof allowed!=='function'||isTop()||allowed(saved.v)){Object.assign(S,saved)}}catch(x){}}
  else if(!restored&&ready())restored=true;
  const o=_r.apply(this,arguments);
  if(restored&&ready()){try{sessionStorage.setItem(K,JSON.stringify(take()))}catch(x){}}
  return o}}
