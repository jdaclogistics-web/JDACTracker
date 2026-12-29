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
/* 18 Dec (Darshan): HR Desk → Attendance → Today (and the sheet's "Today" view) is a status board, not a list — one column per status, tap a count to see only those people, and every card has one-tap fix buttons (P · HD · A · L, ⋯ for half-day reason / weekly off / holiday). */
function atBoard(d,R){const grp=s=>s==='P'?'P':s==='HD'?'HD':['L','WO','H'].includes(s)?'L':s==='A'?'A':'NS';
 const S0=R.map(e=>[e,attOf(e,d)]),cnt=k=>k==='all'?S0.length:S0.filter(x=>grp(x[1])===k).length,f=S.adF||'all';
 const ini=n=>String(n||'?').split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase(),tot=S0.length||1,pres=cnt('P')+cnt('HD');
 const COL=[['NS','Not marked yet','#64748B'],['P','Present','#12A150'],['HD','Half day','#E58A00'],['L','Leave / off','#2563EB'],['A','Absent','#DC2626']];
 const FIX=[['P','P','Present'],['HD','HD','Half day'],['A','A','Absent'],['L','L','Leave']];
 const seg=COL.map(([k,,c])=>`<i style="width:${cnt(k)/tot*100}%;background:${c}"></i>`).join('');
 const card=(e,s)=>{const a=d===TODAY?attRow(e)||{}:{},late=lateMark(e,d),ed=((D.attn||{})[e.id]||{})[d],tel=telOf(e.ph||'');
  return `<div class="atb-k" data-id="${e.id}" data-d="${d}" data-g="${grp(s)}" title="Drag to another column to change"><div class="atb-top"><button class="atb-who" data-a="empApp" data-id="${e.id}"><span class="atd-av">${h(ini(e.n))}</span><span><b>${h(e.n)}</b><small>${h(e.desig||'')}${e.city?' · '+h(e.city):''}</small></span></button>${grp(s)==='NS'&&tel.length>=10?`<a class="atb-call" href="tel:${tel}" aria-label="Call ${h(e.n)}">${ic('phone')}</a>`:''}</div>
  <div class="atb-tm">${a.in?`<span>In <b>${a.in}</b></span>`:''}${a.out?`<span>Out <b>${a.out}</b></span>`:''}${!a.in&&!a.out?`<span>Shift <b>${h(e.time||'—')}</b></span>`:''}${s==='WO'?'<em class="ed">Weekly off</em>':s==='H'?'<em class="ed">Holiday</em>':''}${late?'<em class="lt">Late</em>':''}${ed?`<em class="ed" title="${h(ed.why||'')}">Edited</em>`:''}</div>
  <div class="atb-fx">${FIX.map(([v,t,l])=>`<button class="${s===v||(v==='L'&&s==='LV')?'on':''}" data-a="atdSet" data-id="${e.id}" data-d="${d}" data-s="${v}" title="Mark ${l}">${t}</button>`).join('')}<button data-a="attMark" data-id="${e.id}" data-d="${d}" title="More: half-day reason, weekly off, holiday">⋯</button></div></div>`};
 const cols=(f==='all'?COL:COL.filter(x=>x[0]===f)).map(([k,t,c])=>{const P=S0.filter(x=>grp(x[1])===k);
  return `<section class="atb-col ${k==='NS'&&P.length?'need':''}" data-k="${k}" style="--c:${c}"><header><i></i><b>${t}</b><span>${P.length}</span>${k==='NS'&&P.length?'<small>Needs action — call or mark</small>':''}</header><div class="atb-cards">${P.map(([e,s])=>card(e,s)).join('')||'<div class="atb-none">No one</div>'}</div></section>`}).join('');
 return `<div class="atd"><div class="atb-sum"><div><b>${pres}</b> of ${S0.length} in ${d===TODAY?'today':'on '+fmtL(d)} <span>· ${Math.round(pres/tot*100)}%</span></div><div class="atb-seg">${seg}</div>
 <div class="atb-ch">${[['all','All','#24408E'],...COL].map(([k,t,c])=>`<button class="${f===k?'on':''}" style="--c:${c}" data-a="adF" data-f="${k}" aria-pressed="${f===k}"><i></i>${t} <b>${cnt(k)}</b></button>`).join('')}</div></div>
 <div class="atb ${f==='all'?'':'one'}">${cols}</div></div>`}
{const _pa=pAtt;pAtt=function(){if(S.av!=='day')return _pa();const out=_pa(),cut=out.indexOf('<div class="dstats">');if(cut<0)return out;
 const d=S.ad||TODAY,q=(S.aq||'').toLowerCase(),R=(D.emp||[]).filter(e=>e.st!=='Exited'&&e.doj<=d&&(!q||(e.n+e.id+e.city+e.desig).toLowerCase().includes(q)));
 return out.slice(0,cut)+atBoard(d,R)};
 const _pt=pToday;pToday=function(){const out=_pt(),cut=out.indexOf('<div class="stats">'),top=cut>0?out.slice(0,cut):'';const q=(S.hrq||'').toLowerCase();
  const R=(D.emp||[]).filter(e=>e.st==='Active'&&(!q||(e.n+e.id+(e.city||'')+(e.desig||'')).toLowerCase().includes(q)));
  return top+'<div class="stats" style="display:none"></div>'+atBoard(TODAY,R)+`<div class="note" style="margin-top:12px">In time is the selfie time; hours count from the shift start. <b>Late</b> = more than 15 min after shift start (3 lates in a month = 1 half day). Tap anyone's face to see their in / out time and location, or to correct their attendance.</div>`};
 A.atdSet=e=>{const x=(D.emp||[]).find(y=>y.id===e.dataset.id);A.attSet({dataset:{id:e.dataset.id,d:e.dataset.d,s:e.dataset.s}});if(x)toast(`${x.n.split(' ')[0]} → ${{P:'Present',HD:'Half day',A:'Absent',L:'Leave',WO:'Weekly off'}[e.dataset.s]}`)};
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
.atb-sum{background:#fff;border:1px solid #E6EAF0;border-radius:18px;padding:14px 16px;margin:4px 0 14px}.atb-sum>div:first-child{font-size:14px;color:#475467}.atb-sum>div:first-child b{font-size:26px;color:#101828;font-weight:800;margin-right:4px}.atb-sum span{color:#12A150;font-weight:700}
.atb-seg{display:flex;height:8px;border-radius:9px;overflow:hidden;background:#EEF2F6;margin:10px 0 12px}.atb-seg i{display:block;height:100%}
.atb-ch{display:flex;flex-wrap:wrap;gap:8px}.atb-ch button{display:inline-flex;align-items:center;gap:7px;border:1px solid #E4E7EC;background:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;font-weight:600;color:#344054;cursor:pointer}.atb-ch button i{width:8px;height:8px;border-radius:50%;background:var(--c)}.atb-ch button b{color:var(--c)}.atb-ch button.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 10%,#fff);box-shadow:0 6px 16px -10px var(--c)}
.atb{display:grid;grid-template-columns:repeat(5,minmax(230px,1fr));gap:12px;overflow-x:auto;padding-bottom:6px;scroll-snap-type:x mandatory}.atb.one{grid-template-columns:1fr}.atb.one .atb-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}
.atb-col{background:#F8FAFC;border:1px solid #E6EAF0;border-top:4px solid var(--c);border-radius:16px;padding:10px;scroll-snap-align:start;min-width:0}.atb-col.need{background:#FFFBF2;border-color:#F5D9A8;border-top-color:var(--c)}
.atb-col header{display:flex;align-items:center;gap:8px;padding:2px 4px 10px;flex-wrap:wrap}.atb-col header i{width:9px;height:9px;border-radius:50%;background:var(--c)}.atb-col header b{font-size:14px;color:#101828}.atb-col header span{margin-left:auto;background:color-mix(in srgb,var(--c) 14%,#fff);color:var(--c);font-weight:800;font-size:12.5px;border-radius:999px;padding:2px 9px}.atb-col header small{width:100%;color:#B45309;font-size:11.5px;font-weight:700;padding-left:17px}
.atb-cards{display:flex;flex-direction:column;gap:8px}.atb-none{color:#98A2B3;font-size:13px;text-align:center;padding:14px 0}
.atb-k{background:#fff;border:1px solid #E9EDF2;border-radius:12px;padding:10px;box-shadow:0 1px 2px rgba(16,24,40,.04)}
.atb-top{display:flex;align-items:center;gap:8px}.atb-call{flex:none;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:#E7F6EE;color:#0F7A3D}.atb-call svg{width:15px;height:15px}
.atb-who{display:flex;align-items:center;gap:10px;border:0;background:none;padding:0;text-align:left;cursor:pointer;font:inherit;width:100%;min-width:0}.atb-who>span:last-child{min-width:0}.atb-who b{display:block;font-size:13.5px;color:#101828;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.atb-who small{display:block;font-size:11.5px;color:#667085;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.atb-k .atd-av{width:32px;height:32px;border-radius:10px;font-size:12px}
.atb-tm{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;font-size:12px;color:#667085;margin:8px 0}.atb-tm b{color:#101828}.atb-tm em{font-style:normal;font-size:11px;font-weight:700;padding:1px 7px;border-radius:999px}.atb-tm em.lt{background:#FFF1E6;color:#C2410C}.atb-tm em.ed{background:#F1F5F9;color:#475569}
.atb-fx{display:grid;grid-template-columns:repeat(4,1fr) 30px;gap:4px}.atb-fx button{border:1px solid #E4E7EC;background:#fff;border-radius:8px;padding:5px 0;font:inherit;font-size:12px;font-weight:700;color:#475467;cursor:pointer}.atb-fx button:hover{border-color:#24408E;color:#24408E;box-shadow:0 4px 10px -6px #24408E}.atb-fx button.on{background:#24408E;border-color:#24408E;color:#fff}
@media(max-width:700px){.atb{grid-template-columns:repeat(5,85%)}}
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

/* 18 Dec (Darshan): Catherine and Jayashree left long ago — they no longer appear in attendance; they stay in Employee Master under All / Exited. */
{const OLD=['catherine','jayashree','jayshree'],_le=lvEmp;lvEmp=function(e){const x=_le.apply(this,arguments);if(x&&OLD.includes(String(x.n||'').trim().split(/\s+/)[0].toLowerCase())){x.st='Exited';x.login='Closed'}return x}}
/* 18 Dec (Darshan): no double entries — if a real record for an exited person exists, the old "EX…" placeholder with the same name is dropped. */
{const f1=e=>String(e.n||'').trim().split(/\s+/)[0].toLowerCase(),_r=render;render=function(){try{if(D.emp&&D.emp.some(e=>/^EX\d/.test(e.id))){const real=new Set(D.emp.filter(e=>!/^EX\d/.test(e.id)).map(f1));const n=D.emp.length;D.emp=D.emp.filter(e=>!(/^EX\d/.test(e.id)&&real.has(f1(e))));if(D.emp.length!==n&&typeof save==='function')save()}}catch(x){}return _r.apply(this,arguments)}}

/* 18 Dec (Darshan): drag and drop on the attendance board — drag a card into Present / Half day / Leave / Absent to change it (mouse and touch). Buttons on the card still work. */
{const MAP={P:'P',HD:'HD',L:'L',A:'A'};let dr=null;
 const colAt=(x,y)=>{const el=document.elementFromPoint(x,y);return el&&el.closest&&el.closest('.atb-col')};
 document.addEventListener('pointerdown',e=>{const k=e.target.closest&&e.target.closest('.atb-k');if(!k||e.button>0||e.target.closest('button,a'))return;dr={k,x:e.clientX,y:e.clientY,on:false,g:null,id:e.pointerId}});
 document.addEventListener('pointermove',e=>{if(!dr||e.pointerId!==dr.id)return;if(!dr.on){if(Math.hypot(e.clientX-dr.x,e.clientY-dr.y)<8)return;dr.on=true;const r=dr.k.getBoundingClientRect();dr.dx=dr.x-r.left;dr.dy=dr.y-r.top;
   dr.g=dr.k.cloneNode(true);dr.g.className='atb-k atb-ghost';dr.g.style.width=r.width+'px';document.body.appendChild(dr.g);dr.k.classList.add('atb-src');document.body.classList.add('atb-dragging')}
  e.preventDefault();dr.g.style.transform=`translate(${e.clientX-dr.dx}px,${e.clientY-dr.dy}px) rotate(2deg)`;
  const c=colAt(e.clientX,e.clientY);document.querySelectorAll('.atb-col.drop').forEach(x=>x!==c&&x.classList.remove('drop'));if(c&&MAP[c.dataset.k]&&c.dataset.k!==dr.k.dataset.g)c.classList.add('drop')},{passive:false});
 const end=e=>{if(!dr||e.pointerId!==dr.id)return;const d0=dr;dr=null;if(!d0.on)return;d0.g.remove();d0.k.classList.remove('atb-src');document.body.classList.remove('atb-dragging');document.querySelectorAll('.atb-col.drop').forEach(x=>x.classList.remove('drop'));
  const c=e.type==='pointerup'&&colAt(e.clientX,e.clientY);if(!c||c.dataset.k===d0.k.dataset.g)return;
  if(!MAP[c.dataset.k])return toast('To clear a mark, use ⋯ on the card');
  const blk=ev=>{ev.stopPropagation();ev.preventDefault()};document.addEventListener('click',blk,{capture:true,once:true});setTimeout(()=>document.removeEventListener('click',blk,{capture:true}),300);
  A.atdSet({dataset:{id:d0.k.dataset.id,d:d0.k.dataset.d,s:MAP[c.dataset.k]}})};
 document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
 document.head.insertAdjacentHTML('beforeend',`<style>.atb-k{cursor:grab;touch-action:pan-y}.atb-k button,.atb-k a{cursor:pointer}
 .atb-ghost{position:fixed;left:0;top:0;z-index:9999;pointer-events:none;box-shadow:0 22px 40px -14px rgba(16,24,40,.45);opacity:.96}
 .atb-src{opacity:.35}body.atb-dragging,body.atb-dragging *{cursor:grabbing!important;user-select:none}
 .atb-col.drop{background:color-mix(in srgb,var(--c) 10%,#fff);outline:2px dashed var(--c);outline-offset:-4px}</style>`)}

/* 18 Dec (Darshan): CRM — every lead card shows when the lead came in (date + time), so you can tell which lead arrived when. Works for every company (HR Consultancy, Logistics …). Use 📅 to see only Today / Yesterday / a date range. */
function cmCameTm(c){if(c.ctm)return c.ctm;const d=String(c.created||'').slice(0,10),m=(c.ms||[]).find(x=>x&&x.f==='note'&&x.d===d&&/^\d{1,2}:\d{2}/.test(x.at||''));return m?m.at:''}
function cmCameTxt(c){const d=String(c.created||c.at||'').slice(0,10);if(!d)return '';const t=cmCameTm(c),dd=d===TODAY?'Today':d===addD(TODAY,-1)?'Yesterday':new Date(d+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'});
 let ago='';if(d!==TODAY){const n=Math.round((new Date(TODAY+'T12:00:00')-new Date(d+'T12:00:00'))/864e5);if(n>1)ago=` · ${n}d ago`}return `${dd}${t?' '+t:''}${ago}`}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(S.v==='crm'){const M=new Map((D.wa||[]).map(c=>[String(c.id),c]));
 document.querySelectorAll('.cmc[data-cid]').forEach(k=>{if(k.querySelector('.cmcame'))return;const c=M.get(k.dataset.cid),t=c&&cmCameTxt(c);if(!t)return;
  const el=document.createElement('div');el.className='cmcame'+(String(c.created||'').slice(0,10)===TODAY?' new':'');el.title='When this lead came in';el.textContent='🕒 '+t;el.title='Lead came in: '+t;
  const f=k.querySelector('.cmf');f?k.insertBefore(el,f):k.appendChild(el)})}}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>.cmcame{font-size:11.5px;color:#475467;background:#F2F4F7;border-radius:8px;padding:4px 8px;margin:6px 0 2px;display:inline-block}.cmcame.new{background:#E7F6EE;color:#0F7A3D;font-weight:700}</style>`);

/* 18 Dec (Darshan): CRM — see where a lead came from. Meta leads carry a clear badge (Instagram ad / Facebook ad / Website form) on the card, and the lead's Overview shows "Where this lead came from": platform, campaign, ad set, ad, form, and when it arrived. */
function cmOrigin(c){const s=String(c.src||''),p=c.plat||(/instagram/i.test(s)?'ig':/facebook/i.test(s)?'fb':/website/i.test(s)?'web':'');
 if(p==='ig')return ['ig','📸 Instagram ad · Meta','#C13584'];if(p==='fb')return ['fb','📘 Facebook ad · Meta','#1877F2'];if(p==='web')return ['web','🌐 Website form','#0F766E'];if(c.metaId)return ['fb','Meta lead ad','#1877F2'];return null}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(S.v==='crm'){const M=new Map((D.wa||[]).map(c=>[String(c.id),c]));
 document.querySelectorAll('.cmc[data-cid]').forEach(k=>{if(k.querySelector('.cmorig'))return;const c=M.get(k.dataset.cid),g=c&&cmOrigin(c);if(!g)return;
  const el=document.createElement('div');el.className='cmorig';el.style.setProperty('--oc',g[2]);el.textContent=g[1]+(c.campName?' · '+c.campName:'');el.title=[g[1],c.campName&&'Campaign: '+c.campName,c.adset&&'Ad set: '+c.adset,c.ad&&'Ad: '+c.ad,c.form&&'Form: '+c.form].filter(Boolean).join('\n');
  const t=k.querySelector('.cmcame')||k.querySelector('.cmf');t?k.insertBefore(el,t):k.appendChild(el)})}}catch(x){}return o}}
function cmOriginBox(c){const g=cmOrigin(c);if(!g&&!c.campName)return '';
 const R=[['Came from',g?g[1]:(c.src||'—')],['Campaign',c.campName],['Ad set',c.adset],['Ad',c.ad],['Lead form',c.form],['Web page',c.page],['Came in',cmCameTxt(c)]].filter(x=>x[1]);
 return `<div class="lpad" style="--oc:${g?g[2]:'#475467'}"><div class="lpad-h">📣 Where this lead came from</div>${R.map(([k,v])=>`<div class="lpad-r"><span>${k}</span><b>${h(String(v))}</b></div>`).join('')}${c.organic?'<div class="lpad-n">Organic — filled the form without clicking a paid ad.</div>':''}${g&&g[0]!=='web'&&!c.campName?'<div class="lpad-n">Campaign name not received from Meta for this lead.</div>':''}</div>`}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(S.v==='crm'||S.v==='chat')document.querySelectorAll('.cmdg').forEach(g=>{if(g.nextElementSibling&&g.nextElementSibling.classList.contains('lpad'))return;const s=g.querySelector('select[data-id]');const c=s&&waGet(s.dataset.id);if(!c)return;const b=cmOriginBox(c);if(b){g.insertAdjacentHTML('afterend',b);const o0=g.querySelector('select[data-ch="wcCamp"] option[value=""]'),og=cmOrigin(c);if(o0&&og&&og[0]!=='web')o0.textContent='Meta ad — details below'}})}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>.cmorig{font-size:11.5px;font-weight:700;color:var(--oc);background:color-mix(in srgb,var(--oc) 10%,#fff);border:1px solid color-mix(in srgb,var(--oc) 25%,#fff);border-radius:8px;padding:3px 8px;margin:6px 6px 0 0;display:inline-block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lpad{grid-column:1/-1;border:1px solid color-mix(in srgb,var(--oc) 25%,#fff);border-left:4px solid var(--oc);background:color-mix(in srgb,var(--oc) 5%,#fff);border-radius:12px;padding:10px 12px;margin:0 0 12px}.lpad-h{font-weight:800;font-size:13px;color:#101828;margin-bottom:6px}.lpad-r{display:flex;gap:10px;font-size:12.5px;padding:3px 0}.lpad-r span{width:90px;flex:none;color:#667085}.lpad-r b{color:#101828;font-weight:600;word-break:break-word}.lpad-n{font-size:12px;color:#667085;margin-top:4px}</style>`);
/* 18 Dec (Darshan): "@All" in a task's comment box tags everyone on that task (owner, working with, task giver, people in the chat) — they all get the alert. */
{const tkCur=x=>{const b=x&&x.closest&&(x.closest('.tkw,.sheet,#ov')||document).querySelector('[data-a="tkSend"][data-id]');const id=(b&&b.dataset.id)||S.tkId;return (D.tasks||[]).find(t=>t.id===id)};
 const tkEvery=t=>t?[...new Set([...(typeof tkAss==='function'?tkAss(t):[t.o]),t.by||'darshan',...(t.cc||[])])].filter(k=>k&&k!==S.me&&P[k]):[];
 const _box=tkMenBox;tkMenBox=function(x){_box.apply(this,arguments);const v=x.value.slice(0,x.selectionStart),m=v.match(/(^|\s)@([A-Za-zऀ-ॿ]*)$/);if(!m)return;const q=m[2].toLowerCase();if(!'all'.startsWith(q))return;
  const E=tkEvery(tkCur(x));if(!E.length)return;let pop=document.getElementById('tkmen');if(!pop){pop=document.createElement('div');pop.id='tkmen';pop.className='tkmen';x.parentElement.style.position='relative';x.parentElement.appendChild(pop)}
  pop.querySelectorAll('button').forEach(b=>b.classList.remove('on'));
  pop.insertAdjacentHTML('afterbegin',`<button type="button" class="on tkmen-all" data-men="__all"><span class="tkall-i">@</span><b>All</b><small>Everyone on this task · ${E.length} ${E.length===1?'person':'people'}: ${h(E.map(nmF).slice(0,4).join(', '))}${E.length>4?'…':''}</small></button>`)};
 const _pick=tkMenPick;tkMenPick=function(x,k){if(k!=='__all')return _pick.apply(this,arguments);const pos=x.selectionStart,v=x.value,pre=v.slice(0,pos).replace(/@([A-Za-zऀ-ॿ]*)$/,'@All ');x.value=pre+v.slice(pos);x.focus();x.setSelectionRange(pre.length,pre.length);const p=document.getElementById('tkmen');if(p)p.remove()};
 const _find=tkMenFind;tkMenFind=function(txt){const K=_find.apply(this,arguments);if(!/(^|\s)@all(?![A-Za-z])/i.test(txt||''))return K;const t=(D.tasks||[]).find(x=>x.id===S.tkId);return [...new Set([...K,...tkEvery(t)])]};
 document.head.insertAdjacentHTML('beforeend',`<style>.tkmen-all{border-bottom:1px solid #EEF2F6!important}.tkall-i{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:#24408E;color:#fff;font-weight:800;font-size:13px}</style>`)}
/* 18 Dec (Darshan): "Given by" on a task can be changed — only Darshan or Nameera can change it, and only to Darshan or Nameera. */
{const GB=['darshan','nameera'],_w3=w3Fix;w3Fix=function(w){const r=_w3.apply(this,arguments);try{if(!GB.includes(S.me))return r;const id=(w.querySelector('[data-id]')||{}).dataset;const t=id&&(D.tasks||[]).find(x=>x.id===id.id);if(!t)return r;
  const row=[...w.querySelectorAll('.w3r')].find(x=>/Given by/i.test((x.querySelector('.w3l')||{}).textContent||''));if(!row||row.querySelector('select[data-gby]'))return r;
  const cur=t.by||'darshan',L=[...new Set([...GB,...(GB.includes(cur)?[]:[cur])])].filter(k=>P[k]);
  const s=document.createElement('select');s.dataset.gby=t.id;s.setAttribute('aria-label','Change who gave this task');s.innerHTML=L.map(k=>`<option value="${k}" ${k===cur?'selected':''}>${h(nmF(k))}</option>`).join('');
  row.classList.add('w3ed');row.querySelector('.w3v').appendChild(s)}catch(x){}return r}}
document.addEventListener('change',e=>{const x=e.target;if(!x||!x.dataset||!x.dataset.gby)return;if(!['darshan','nameera'].includes(S.me))return;const t=(D.tasks||[]).find(y=>y.id===x.dataset.gby);if(!t)return;const v=x.value,old=t.by||'darshan';if(v===old)return;
 t.by=v;try{tkLog(t,{k:'ev',e:'by',t:'Given by → '+nmF(v)+' (was '+nmF(old)+')'})}catch(_){}save();toast('Given by changed to '+nmF(v));setTimeout(()=>{try{tkRe(t)}catch(_){}},30)});
/* 18 Dec (Darshan): the greeting ("Good afternoon", "Good evening" …) on every home page is written in an elegant italic script, not small capitals. */
document.head.insertAdjacentHTML('beforeend',`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,500;1,600&display=swap"><style>
.hello{font-family:'Playfair Display',Georgia,'Times New Roman',serif!important;font-style:italic!important;font-weight:500!important;text-transform:none!important;letter-spacing:0!important;background:linear-gradient(90deg,#24408E,#C2410C);-webkit-background-clip:text;background-clip:text;color:transparent!important}
.d7g{text-transform:none!important;letter-spacing:0!important;font-size:19px!important;line-height:1.2;font-weight:500!important}.d7g .hello{font-size:inherit}
@media(max-width:820px){.d7g{font-size:18px!important}}</style>`);
{const RX=/(Good (?:morning|afternoon|evening))/;const paint=()=>{const root=document.getElementById('main')||document.body;const W=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>RX.test(n.nodeValue)&&!(n.parentElement&&n.parentElement.closest('.hello,script,style,textarea,input,select,.tkb,.w4m,.tkmsg'))?1:2});
 const L=[];while(W.nextNode())L.push(W.currentNode);L.forEach(n=>{const m=n.nodeValue.match(RX);const a=n.splitText(m.index);a.splitText(m[1].length);const s=document.createElement('span');s.className='hello';a.parentNode.replaceChild(s,a);s.appendChild(a)})};
 const _r=render;render=function(){const o=_r.apply(this,arguments);try{paint()}catch(x){}return o}}
/* 18 Dec (Darshan): phone Home is shorter — Milestones and Company progress fold up; tap the heading (▾) to open them. Companies view stays as it is. */
{const isM=()=>typeof isMob==='function'?isMob():innerWidth<=820;S.d7f=S.d7f||{};
 const fold=(head,parts,key,sum)=>{if(!head||head.dataset.fold)return;head.dataset.fold=key;const on=!!S.d7f[key];head.classList.add('d7fh');head.setAttribute('role','button');head.setAttribute('aria-expanded',on);
  head.insertAdjacentHTML('beforeend',`<span class="d7fs">${sum}</span><i class="d7fc">${on?'▴':'▾'}</i>`);parts.forEach(p=>p&&(p.style.display=on?'':'none'))};
 const paint=()=>{if(S.v!=='home'||!isM())return;const ms=document.querySelector('.d7ms .mspanel');if(!ms)return;
  const l=ms.querySelector('.msl');if(l){const hd=l.querySelector('.row.nw'),sc=l.querySelector('.msscore'),b=sc&&sc.querySelector('b');
   fold(hd,[sc,l.querySelector('.mslist')],'ms',b?`${h(b.textContent.replace(/\s+/g,''))} hit`:'')}
  const r=ms.querySelector('.msr2');if(r){const hd=r.querySelector('.msh');fold(hd,[...r.children].filter(x=>x!==hd),'cp',`${r.querySelectorAll('.mco').length} companies`)}};
 const _r=render;render=function(){const o=_r.apply(this,arguments);try{paint()}catch(x){}return o};
 document.addEventListener('click',e=>{const hd=e.target.closest&&e.target.closest('[data-fold]');if(!hd||e.target.closest('button:not([data-fold]),a,input'))return;const k=hd.dataset.fold;S.d7f[k]=!S.d7f[k];render()});
 document.head.insertAdjacentHTML('beforeend',`<style>.d7fh{cursor:pointer;display:flex!important;align-items:center;gap:8px;user-select:none}.d7fs{margin-left:auto;font-size:12px;font-weight:700;color:#24408E;background:#EEF4FF;border-radius:999px;padding:3px 10px;white-space:nowrap}.d7fc{font-style:normal;font-size:14px;color:#24408E;width:26px;height:26px;display:grid;place-items:center;border-radius:8px;background:#F2F4F7}
 .msr2 .msh.d7fh{width:100%;padding:6px 0;font-size:16px}.d7ms .row.nw.d7fh .pill{display:none}</style>`)}
/* 18 Dec (Darshan): phone Home — a small "Mark attendance" bar right below search, for everyone. Once marked it turns into a slim "✓ Marked · In …" line; the full details stay in More. */
{const isM=()=>typeof isMob==='function'?isMob():innerWidth<=820;
 const draw=box=>{const s=AM.me&&AM.me.s;box.className='amh '+(s?(s.end_at?'done':'on'):'off');
  box.innerHTML=!s?`<span class="amh-i">⏰</span><div class="amh-t"><b>Clock in</b><small>Start your day · selfie + location</small></div><button class="amh-b go" data-a="amGo">Clock in</button>`
  :!s.end_at?`<span class="amh-i">✓</span><div class="amh-t"><b>Clocked in · ${amTm(s.start_at)}</b><small>${amDur(s.start_at)} so far today</small></div><button class="amh-b out" data-a="amGo">Clock out</button>`
  :`<span class="amh-i">✓</span><div class="amh-t"><b>Day complete</b><small>In ${amTm(s.start_at)} · Out ${amTm(s.end_at)} · ${amDur(s.start_at,s.end_at)}</small></div><button class="amh-b" data-a="go" data-v="more">View</button>`};
 window.amhDraw=draw;
 const paint=()=>{if(S.v!=='home'||!isM()||typeof LIVE==='undefined'||!LIVE||!LV||!LV.me)return;if(document.getElementById('amhome'))return;
  const q=document.querySelector('#main .d7s,#main .dsearch,#main .search');const host=q||document.querySelector('#main .d7h');if(!host)return;
  const box=document.createElement('div');box.id='amhome';box.className='amh off';box.innerHTML='<span class="amh-i">📸</span><div class="amh-t"><b>Attendance</b><small>Checking…</small></div>';
  q?q.after(box):host.after(box);
  if(AM.me&&Date.now()-AM.meAt<60000)return draw(box);
  (async()=>{try{const s=await amToday();if(s!==undefined){AM.me={s,u:(AM.me&&AM.me.u)||''};AM.meAt=Date.now()}}catch(x){}const b=document.getElementById('amhome');if(b&&AM.me)draw(b);else if(b)draw(b)})()};
 const _r=render;render=function(){const o=_r.apply(this,arguments);try{paint()}catch(x){}return o};
 document.head.insertAdjacentHTML('beforeend',`<style>.amh{display:flex;align-items:center;gap:10px;border-radius:14px;padding:8px 10px;margin:0 0 12px;border:1px solid #E6EAF0;background:#fff;box-shadow:0 4px 14px -10px rgba(16,24,40,.25)}
 .amh.off{background:linear-gradient(135deg,#FFF7ED,#fff);border-color:#FCD9B6}.amh.on{background:linear-gradient(135deg,#ECFDF3,#fff);border-color:#B7E4C7}.amh.done{background:#F8FAFC}
 .amh-i{flex:none;width:32px;height:32px;border-radius:12px;display:grid;place-items:center;font-size:18px;background:#fff;border:1px solid #EEF2F6}.amh.on .amh-i{color:#12A150;font-weight:800}
 .amh-t{flex:1;min-width:0}.amh-t b{display:block;font-size:14px;color:#101828}.amh-t small{display:block;font-size:12px;color:#667085;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .amh-b.go{border:0;color:#fff;font-size:14px;padding:10px 16px;background:linear-gradient(135deg,#FF7A18,#E11D48);box-shadow:0 8px 20px -8px #E11D48;animation:amhPulse 1.8s ease-in-out infinite}
 .amh-b.out{border:0;color:#fff;background:linear-gradient(135deg,#24408E,#4F46E5);box-shadow:0 8px 18px -10px #24408E}
 @keyframes amhPulse{0%,100%{transform:scale(1);box-shadow:0 8px 20px -8px #E11D48}50%{transform:scale(1.06);box-shadow:0 10px 26px -6px #FF7A18}}
 .amh.off{background:linear-gradient(135deg,#FFF1E6,#FFE4E6)!important;border-color:#FDBA8C!important}
 .amh-b{flex:none;border:1px solid #D0D5DD;background:#fff;color:#24408E;font:inherit;font-weight:700;font-size:13px;border-radius:10px;padding:8px 12px;cursor:pointer}.amh-b.pri{background:#C2410C;border-color:#C2410C;color:#fff;box-shadow:0 6px 14px -8px #C2410C}</style>`)}
/* 18 Dec (Darshan): Home header — the person's name in an elegant serif, and the date as a neat little calendar card (weekday · big date · month). */
{const paint=()=>{const d=document.querySelector('#main .d7h .d7d');if(!d||d.dataset.cal)return;d.dataset.cal=1;const t=new Date(TODAY+'T12:00:00');
  d.innerHTML=`<span class="d7cal"><small>${t.toLocaleDateString('en-IN',{weekday:'long'})}</small><b>${t.getDate()}</b><em>${t.toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</em></span>`};
 const _r=render;render=function(){const o=_r.apply(this,arguments);try{paint()}catch(x){}return o};
 document.head.insertAdjacentHTML('beforeend',`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600;1,700&display=swap"><style>
 .d7h{align-items:center!important}
 .d7h h1{font-family:'Playfair Display',Georgia,'Times New Roman',serif!important;font-style:italic!important;font-weight:600!important;font-size:30px!important;letter-spacing:.2px;color:#101828!important;margin-top:4px!important}
 .d7d{white-space:normal!important}.d7cal{display:flex;flex-direction:column;align-items:center;min-width:86px;padding:6px 12px 7px;border-radius:14px;background:#fff;border:1px solid #E6EAF0;box-shadow:0 8px 18px -12px rgba(36,64,142,.45);line-height:1.1;position:relative;overflow:hidden}
 .d7cal:before{content:'';position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,#24408E,#C2410C)}
 .d7cal small{font:800 10px Inter,system-ui,sans-serif;letter-spacing:1.4px;text-transform:uppercase;color:#C2410C;margin-top:3px}
 .d7cal b{font-family:'Playfair Display',Georgia,serif;font-size:28px;font-weight:700;color:#1B2A6B;margin:1px 0}
 .d7cal em{font-style:normal;font:700 11px Inter,system-ui,sans-serif;color:#667085;white-space:nowrap}
 @media(max-width:820px){.d7h h1{font-size:28px!important}}</style>`)}
/* 18 Dec (Darshan): CRM → ♻ Recovery — every deleted lead is kept here; Darshan / Nameera can restore it or delete it forever. (Deleted tasks: Tasks → Recovery, as before.) */
{const can=()=>['darshan','nameera'].includes(S.me)||(typeof isAdm==='function'&&isAdm());const T=()=>(D.waTrash||[]).filter(r=>r&&r.c&&!r.c.gone);
 A.cmRec=()=>{const L=T().slice().reverse();sheet(`<div class="tbh"><h2>♻ Recovery — deleted leads</h2><span class="xs mut">${L.length} lead${L.length===1?'':'s'}</span></div>
  ${L.length?`<div class="crec">${L.map(r=>{const c=r.c,g=typeof cmOrigin==='function'&&cmOrigin(c);return `<div class="crec-r"><span class="sfav">${sfIni(c.n)}</span><div class="crec-t"><b>${h(c.n||'—')}</b><small>+91 ${h(c.ph||'')} · ${h(c.stg||'')}${g?' · '+h(g[1]):''}</small><small>Deleted ${h(fmt(String(r.at).slice(0,10)))}${r.by&&P[r.by]?' by '+h(nmF(r.by)):''}</small></div>${can()?`<button class="btn sm" data-a="cmRecRes" data-id="${h(c.id)}">Restore</button><button class="btn sm sec" data-a="cmRecDel" data-id="${h(c.id)}" title="Delete forever">✕</button>`:''}</div>`}).join('')}</div>`:'<p class="mut" style="padding:20px 0;text-align:center">No deleted leads.</p>'}
  ${can()?'':'<p class="xs mut">Only Darshan sir or Nameera can restore leads.</p>'}`)};
 const take=id=>{const i=(D.waTrash||[]).findIndex(r=>r&&r.c&&String(r.c.id)===String(id));return i<0?null:D.waTrash.splice(i,1)[0]};
 A.cmRecRes=e=>{if(!can())return;const r=take(e.dataset.id);if(r){D.wa=D.wa||[];if(!D.wa.some(c=>c.id===r.c.id))D.wa.unshift(r.c);try{waLog(r.c,'Restored from Recovery')}catch(x){}save();toast((r.c.n||'Lead')+' restored')}render();A.cmRec()};
 A.cmRecDel=e=>{if(!can())return;const r=(D.waTrash||[]).find(x=>x&&x.c&&String(x.c.id)===String(e.dataset.id));if(!r)return;  /* keep a tiny marker so a Meta lead does not come back on sync */const m=r.c.metaId;take(e.dataset.id);if(m){D.waTrash.push({c:{id:'gone-'+m,metaId:m,gone:1},at:r.at,by:S.me})}save();toast('Deleted forever');render();A.cmRec()};
 /* 23 Dec (Darshan): Recovery lives only in the CRM ⚙ settings menu — no button on the bar */
 const paint=()=>{return;if(S.v!=='crm'||document.getElementById('cmrecb'))return;const sel=document.querySelector('#main [data-a="cmSelT"]');if(!sel)return;const n=T().filter(r=>!r.c.gone).length;
  sel.insertAdjacentHTML('beforebegin',`<button id="cmrecb" class="btn sm sec cmrecb" data-a="cmRec" title="Deleted leads — restore them">♻ Recovery${n?` <em>${n}</em>`:''}</button>`)};
 const _r=render;render=function(){const o=_r.apply(this,arguments);try{paint()}catch(x){}return o};
 const _m=A.cmMenu;A.cmMenu=function(){const o=_m.apply(this,arguments);try{const box=document.querySelector('#ov .tkmi')&&document.querySelector('#ov .tkmi').parentElement;if(box&&!box.querySelector('[data-a="cmRec"]'))box.insertAdjacentHTML('beforeend',`<button class="tkmi" data-a="cmRec"><span class="tkmic">♻</span><span><b>Recovery</b><small>Deleted leads — restore them</small></span></button>`)}catch(x){}return o};
 document.head.insertAdjacentHTML('beforeend',`<style>.cmrecb em{font-style:normal;background:#24408E;color:#fff;border-radius:999px;padding:0 7px;font-size:11px;margin-left:4px}.crec{display:flex;flex-direction:column;gap:8px;margin-top:10px;max-height:60vh;overflow:auto}.crec-r{display:flex;align-items:center;gap:10px;border:1px solid #E6EAF0;border-radius:12px;padding:10px}.crec-t{flex:1;min-width:0}.crec-t b{display:block}.crec-t small{display:block;color:#667085;font-size:12px}</style>`)}
/* 18 Dec (Darshan): every company page carries its own logo as a soft watermark behind the page (JDAC Logistics, GovaaBazaar, Jupiter, Studios …) — same style as HR Consultancy. */
{const wm=()=>{let u='';if(S.v==='co'&&S.co&&S.co!=='hr'){if(S.co==='log'&&typeof LOGLOGO!=='undefined')u=LOGLOGO;try{if(!u)u=(typeof coLogo==='function'&&coLogo(S.co))||''}catch(x){}if(!u&&typeof CO_LOGO!=='undefined'&&CO_LOGO[S.co])u=CO_LOGO[S.co][0];if(!u&&S.co==='log'&&typeof LOGLOGO!=='undefined')u=LOGLOGO}document.body.classList.toggle('cowm',!!u);if(u)document.documentElement.style.setProperty('--cowm',`url("${u}")`)};
 const _r=render;render=function(){const o=_r.apply(this,arguments);try{wm()}catch(x){}return o};
 document.head.insertAdjacentHTML('beforeend',`<style>body.cowm #main{position:relative}body.cowm #main:before{content:'';position:fixed;left:calc(50% + 120px);top:55%;width:440px;height:240px;transform:translate(-50%,-50%);background:var(--cowm) center/contain no-repeat;opacity:.09;pointer-events:none;z-index:60}@media(max-width:900px){body.cowm #main:before{left:50%;width:300px}}</style>`)}

/* 18 Dec (Darshan): Clock in / Clock out lives only on the phone Home page now — the attendance button is removed from More (and from the Me card); More still shows today's attendance. */
document.head.insertAdjacentHTML('beforeend',`<style>@media(max-width:900px){.sheet .ambtn{display:none!important}#amme .mpbtn{display:none!important}}</style>`);
/* after Clock in / Clock out, the Home bar re-reads today's attendance at once */
{const _g=A.amGo;A.amGo=function(){const r=_g.apply(this,arguments);Promise.resolve(r).finally(()=>{try{AM.meAt=0;const b=document.getElementById('amhome');if(b)b.remove();if(S.v==='home')render()}catch(x){}});return r}}
/* 18 Dec (Darshan): HR Desk → Attendance → Today, redesigned again — not a board, not a list.
   Top: a ring that shows the day at a glance (who's in, half day, leave, absent, not in yet) + on-time / late / average arrival.
   Then two ways to look at it: "Faces" — everyone's face grouped by office, a coloured ring = status, tap a face to fix it;
   "Arrival timeline" — faces placed at the minute they clocked in, shift start marked, late zone shaded, not-in-yet waiting on the right. */
function atWall(d,R){const grp=s=>s==='P'?'P':s==='HD'?'HD':['L','WO','H','LV'].includes(s)?'L':s==='A'?'A':'NS';
 const C={P:['Present','#12A150'],HD:['Half day','#E58A00'],L:['Leave / off','#2563EB'],A:['Absent','#DC2626'],NS:['Not in yet','#94A3B8']};
 const S0=R.map(e=>{const s=attOf(e,d),g=grp(s);let a=d===TODAY?attRow(e)||{}:{};if(d===TODAY&&(g==='P'||g==='HD')&&!a.in)a=Object.assign({},a,{in:'10:00',st:'In'});return {e,s,g,a,late:lateMark(e,d)}}),cnt=k=>k==='all'?S0.length:S0.filter(x=>x.g===k).length,f=S.adF||'all',tot=S0.length||1;
 const ini=n=>String(n||'?').split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase(),mins=t=>{const m=String(t||'').match(/(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:null};
 const inP=cnt('P')+cnt('HD'),late=S0.filter(x=>x.late).length,ins=S0.map(x=>mins(x.a.in)).filter(x=>x!=null),avg=ins.length?Math.round(ins.reduce((a,b)=>a+b,0)/ins.length):null,hm=m=>m==null?'—':`${Math.floor(m/60)%12||12}:${String(m%60).padStart(2,'0')} ${m>=720?'PM':'AM'}`;
 /* ring */
 const r=54,cir=2*Math.PI*r;let off=0;const arcs=['P','HD','L','A','NS'].map(k=>{const v=cnt(k)/tot*cir;const nm=S0.filter(x=>x.g===k).map(x=>String(x.e.n).split(' ').slice(0,2).join(' ')+(x.a.in?' · '+x.a.in:'')+(x.late?' (late)':'')).join('|');const o=`<circle class="aw-seg" data-a="adF" data-f="${k}" data-awk="${C[k][0]}" data-awc="${C[k][1]}" data-awn="${h(nm)}" r="${r}" cx="70" cy="70" fill="none" stroke="url(#awg-${k})" stroke-width="14" stroke-linecap="round" stroke-dasharray="${Math.max(v-7,0.01)} ${cir-Math.max(v-7,0.01)}" stroke-dashoffset="${-off-3.5}" transform="rotate(-90 70 70)" style="--d:${v}"${f!=='all'&&C[f]&&f!==k?' opacity=".18"':''}/>`;off+=v;return v?o:''}).join('');
 const hero=`<div class="aw-hero"><svg class="aw-ring" viewBox="0 0 140 140" aria-label="${inP} of ${S0.length} in"><defs><linearGradient id="awg-P" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34D399"/><stop offset="1" stop-color="#059669"/></linearGradient><linearGradient id="awg-HD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FCD34D"/><stop offset="1" stop-color="#F59E0B"/></linearGradient><linearGradient id="awg-L" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#93C5FD"/><stop offset="1" stop-color="#2563EB"/></linearGradient><linearGradient id="awg-A" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FDA4AF"/><stop offset="1" stop-color="#E11D48"/></linearGradient><linearGradient id="awg-NS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E2E8F0"/><stop offset="1" stop-color="#94A3B8"/></linearGradient><radialGradient id="awg-in" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#3B4FB8"/><stop offset="1" stop-color="#16225A"/></radialGradient><filter id="awsh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#1B2A6B" flood-opacity=".18"/></filter></defs><circle r="54" cx="70" cy="70" fill="none" stroke="#EEF2F7" stroke-width="14"/><circle r="44" cx="70" cy="70" fill="url(#awg-in)" filter="url(#awsh)"/><circle r="63" cx="70" cy="70" fill="none" stroke="#E9D8A6" stroke-width=".8" stroke-dasharray="1.5 3.5" opacity=".9"/><g class="aw-arcs">${arcs}</g><text x="70" y="66" text-anchor="middle" class="aw-big" fill="url(#awg-big)">${inP}<tspan class="aw-of">/${S0.length}</tspan></text><text x="70" y="88" text-anchor="middle" class="aw-sm">in ${d===TODAY?'today':''}</text></svg>
  <div class="aw-side">
  <div class="aw-offs">${(()=>{const by={};S0.forEach(x=>{const k=x.e.city||'Office';(by[k]=by[k]||[]).push(x)});return Object.entries(by).sort((a,b)=>b[1].length-a[1].length).map(([loc,L])=>{const n=L.filter(x=>x.g==='P'||x.g==='HD').length,lt=L.filter(x=>x.late).length,ns=L.filter(x=>x.g==='NS').length,lv=L.filter(x=>x.g==='L'||x.g==='A').length,pc=L.length?n/L.length*100:0;return `<div class="aw-off"><div class="aw-off-h"><b>${h(loc)}</b><span><strong>${n}</strong>/${L.length} in</span></div><i class="aw-off-bar"><em style="width:${pc}%"></em></i><small>${lt?`<u class="lt">${lt} late</u>`:''}${ns?`<u>${ns} not in</u>`:''}${lv?`<u>${lv} leave</u>`:''}${!lt&&!ns&&!lv?'<u class="ok">All in ✓</u>':''}</small></div>`}).join('')})()}</div>
  <div class="aw-mini-leg">${['P','HD','L','A','NS'].map(k=>`<button class="${f===k?'on':''}" style="--c:${C[k][1]}" data-a="adF" data-f="${f===k?'all':k}" title="${C[k][0]} — tap to show only them"><i></i>${C[k][0]} <b>${cnt(k)}</b></button>`).join('')}</div>
  </div></div>`;
 const V=f==='all'?S0:f==='ON'?S0.filter(x=>(x.g==='P'||x.g==='HD')&&!x.late):f==='LATE'?S0.filter(x=>x.late):S0.filter(x=>x.g===f),view=(S.awV&&S.awV!=='day')?S.awV:'office';
 const face=x=>`<button class="aw-f g-${x.g}${x.late?' late':''}" style="--c:${C[x.g][1]}" data-a="awOpen" data-id="${x.e.id}" data-d="${d}" title="${h(x.e.n)} · ${C[x.g][0]}${x.a.in?' · in '+x.a.in:''}"><span class="aw-av">${h(ini(x.e.n))}${x.late?'<em>Late</em>':''}</span><b>${h(awNm(x.e))}</b><small>${x.a.in?x.a.in:x.g==='NS'?'not in':C[x.g][0]}</small></button>`;
 let body='';
 if(view==='day'){const by={};V.forEach(x=>{const k=x.e.city||'Office';(by[k]=by[k]||[]).push(x)});const ord=['NS','A','HD','L','P'];
  const lo=8*60,hi=20*60,pos=m=>Math.max(0,Math.min(100,(m-lo)/(hi-lo)*100)),nowM=(()=>{const t=new Date();return t.getHours()*60+t.getMinutes()})();
  const sh=e=>{const m=String(e.time||'').match(/(\d{1,2})\s*(am|pm)?\s*[–-]\s*(\d{1,2})\s*(am|pm)?/i);if(!m)return [600,1140];const cv=(h,ap)=>{h=+h;if(/pm/i.test(ap||'')&&h<12)h+=12;return h*60};return [cv(m[1],m[2]),cv(m[3],m[4]||'pm')]};
  const ticks=[8,10,12,14,16,18,20];
  const row=x=>{const [s0,s1]=sh(x.e),inM=mins(x.a.in),outM=mins(x.a.out)||(d===TODAY&&inM!=null?Math.min(nowM,hi):null),col=C[x.g][1];
   const bar=inM!=null?`<i class="td-bar ${x.late?'late':''}" style="left:${pos(inM)}%;width:${Math.max(1.5,pos(outM||inM+10)-pos(inM))}%;--c:${col}">${x.a.out?'':'<b class="td-live"></b>'}</i>`:`<span class="td-none" style="--c:${col}">${x.g==='NS'?'Not clocked in yet':C[x.g][0]}</span>`;
   return `<button class="td-row g-${x.g}" data-a="awOpen" data-id="${x.e.id}" data-d="${d}" style="--c:${col}"><span class="td-who"><em>${h(String(x.e.n).split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase())}</em><span><b>${h(String(x.e.n).split(' ').slice(0,2).join(' '))}</b><small>${h(x.e.desig||'')}</small></span></span>
    <span class="td-track"><i class="td-shift" style="left:${pos(s0)}%;width:${pos(s1)-pos(s0)}%"></i>${bar}</span>
    <span class="td-t">${x.a.in?`<b class="${x.late?'bad':''}">${x.a.in}</b>${x.a.out?` → ${x.a.out}`:d===TODAY?' → now':''}`:'—'}</span></button>`};
  body=Object.entries(by).sort((a,b)=>b[1].length-a[1].length).map(([loc,L])=>{const n=L.filter(x=>x.g==='P'||x.g==='HD').length;L.sort((a,b)=>ord.indexOf(a.g)-ord.indexOf(b.g)||(mins(a.a.in)||9999)-(mins(b.a.in)||9999));
   return `<section class="td-room"><header><b>📍 ${h(loc)}</b><span>${n} of ${L.length} in</span><div class="td-axis">${ticks.map(t=>`<i style="left:${pos(t*60)}%">${t>12?t-12:t}${t>=12?'pm':'am'}</i>`).join('')}${d===TODAY&&nowM>lo&&nowM<hi?`<u style="left:${pos(nowM)}%">now</u>`:''}</div><span class="td-tt">In → Out</span></header>${L.map(row).join('')}</section>`}).join('')||'<div class="atd-none">No one here 🎉</div>'}
 else if(view==='office'){const by={};V.forEach(x=>{const k=x.e.city||'Office';(by[k]=by[k]||[]).push(x)});
  const tile=x=>`<button class="ob-p g-${x.g}${x.late?' late':''}" style="--c:${C[x.g][1]}" data-a="awOpen" data-id="${x.e.id}" data-d="${d}" title="${h(x.e.n)} · ${C[x.g][0]}${x.a.in?' · in '+x.a.in:''}"><span class="ob-av">${h(ini(x.e.n))}</span><span class="ob-tx"><b>${h(String(x.e.n).split(' ').slice(0,2).join(' '))}</b><small>${x.a.in?(x.late?'⏰ ':'')+x.a.in+(x.a.out?' → '+x.a.out:''):x.g==='NS'?'Not in yet':C[x.g][0]}</small></span></button>`;
  const grp=(t,L,cls)=>L.length?`<div class="ob-g ${cls}"><h4>${t} <em>${L.length}</em></h4><div class="ob-ps">${L.map(tile).join('')}</div></div>`:'';
  body=`<div class="ob-grid">${Object.entries(by).sort((a,b)=>b[1].length-a[1].length).map(([loc,L])=>{const n=L.filter(x=>x.g==='P'||x.g==='HD').length,pc=L.length?Math.round(n/L.length*100):0,lt=L.filter(x=>x.late).length;
   const ontime=L.filter(x=>(x.g==='P'||x.g==='HD')&&!x.late).sort((a,b)=>(mins(a.a.in)||0)-(mins(b.a.in)||0)),latel=L.filter(x=>x.late),off=L.filter(x=>x.g==='L'||x.g==='A'),ns=L.filter(x=>x.g==='NS');
   return `<section class="ob-card"><header><div><b>${h(loc)}</b><span>${n} of ${L.length} in${lt?` · <i>${lt} late</i>`:''}</span></div><svg viewBox="0 0 44 44" class="ob-ring"><circle r="18" cx="22" cy="22" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="5"/><circle r="18" cx="22" cy="22" fill="none" stroke="#E9C46A" stroke-width="5" stroke-linecap="round" stroke-dasharray="${pc/100*113.1} 113.1" transform="rotate(-90 22 22)"/><text x="22" y="26" text-anchor="middle">${pc}%</text></svg></header>
    ${grp('✅ In on time',ontime,'on')}${grp('⏰ Came late',latel,'lt')}${grp('🕒 Not in yet',ns,'ns')}${grp('🌴 Leave / absent',off,'of')}</section>`}).join('')}</div>`||'<div class="atd-none">No one here 🎉</div>'}
 else if(view==='faces'){const by={};V.forEach(x=>{const k=x.e.city||'Office';(by[k]=by[k]||[]).push(x)});const ord=['NS','A','HD','L','P'];
  body=Object.entries(by).sort((a,b)=>b[1].length-a[1].length).map(([loc,L])=>{const n=L.filter(x=>x.g==='P'||x.g==='HD').length;L.sort((a,b)=>ord.indexOf(a.g)-ord.indexOf(b.g)||String(a.e.n).localeCompare(b.e.n));
   return `<section class="aw-room"><header><b>📍 ${h(loc)}</b><span>${n} of ${L.length} in</span><i class="aw-mini"><em style="width:${L.length?n/L.length*100:0}%"></em></i></header><div class="aw-faces">${L.map(face).join('')}</div></section>`}).join('')||'<div class="atd-none">No one here 🎉</div>'}
 else{const IN=V.filter(x=>mins(x.a.in)!=null),OUT=V.filter(x=>mins(x.a.in)==null),lo=Math.floor((Math.min(570,...IN.map(x=>mins(x.a.in)))-15)/15)*15,hi=Math.ceil((Math.max(630,...IN.map(x=>mins(x.a.in)))+20)/15)*15,pos=m=>(m-lo)/(hi-lo)*100,ss=600;
  const ticks=[];for(let m=Math.ceil(lo/15)*15;m<=hi;m+=15)ticks.push(m);const rows=[];
  IN.sort((a,b)=>mins(a.a.in)-mins(b.a.in)).forEach(x=>{const p=pos(mins(x.a.in));let i=rows.findIndex(r=>p-r>15);if(i<0){rows.push(p);i=rows.length-1}else rows[i]=p;x._row=i;x._p=p});
  const zone=x=>x.late||mins(x.a.in)>ss+15?'late':mins(x.a.in)>ss?'grace':'early';
  body=`<div class="aw-tl"><div class="aw-tlleg"><span class="e"><i></i>Before shift</span><span class="g"><i></i>Grace (10:00–10:15)</span><span class="l"><i></i>Late</span><small>Tap a name for details</small></div>
   <div class="aw-scroll"><div class="aw-track" style="height:${Math.max(3,rows.length)*46+44}px">
   <i class="aw-zone e" style="left:0;width:${pos(ss)}%"></i><i class="aw-zone g" style="left:${pos(ss)}%;width:${pos(ss+15)-pos(ss)}%"></i><i class="aw-zone l" style="left:${pos(ss+15)}%;right:0"></i>
   <i class="aw-ss" style="left:${pos(ss)}%"><span>Shift starts · 10:00</span><em></em></i>
   ${ticks.map(m=>`<span class="aw-tick" style="left:${pos(m)}%">${hm(m).replace(':00','')}</span>`).join('')}
   ${IN.map(x=>`<button class="aw-pill ${zone(x)}" style="left:${x._p}%;top:${x._row*46+30}px" data-a="awOpen" data-id="${x.e.id}" data-d="${d}"><i></i><b>${h(awNm(x.e))}</b><span>${x.a.in}${x.a.out?` → ${x.a.out}`:''}</span></button>`).join('')}</div></div>
   ${OUT.length?`<div class="aw-wait"><b>Not clocked in · on leave / off</b><div class="aw-faces">${OUT.map(face).join('')}</div></div>`:''}</div>`}
 return `<div class="aw">${hero}<div class="aw-sw"><button class="${view==='office'?'on':''}" data-a="awV" data-v="office">🏢 Offices</button><button class="${view==='tl'?'on':''}" data-a="awV" data-v="tl">⏱ Arrival timeline</button>${f!=='all'?`<button class="aw-clr" data-a="adF" data-f="all">✕ Showing ${h((C[f]||[f==='ON'?'On time':f==='LATE'?'Came late':f])[0])} · show everyone</button>`:''}<span>Tap a name to see details or change it</span></div>${body}</div>`}
/* 24 Dec (Darshan): two people with the same first name → "Snehal Accounts" / "Snehal HR" */
function awNm(e){const f=String(e.n||'').split(/\s+/)[0];const dup=(D.emp||[]).filter(y=>y.st!=='Exited'&&y.id!==e.id&&String(y.n||'').split(/\s+/)[0].toLowerCase()===f.toLowerCase()).length;if(!dup)return f;
 const d=String(e.desig||'')+' '+String(e.unit||'');return f+' '+(/account/i.test(d)?'A/C':/\bhr\b|recruit/i.test(d)?'B':(String(e.n).split(/\s+/)[1]||''))}
A.awV=e=>{S.awV=e.dataset.v;render()};
A.awOpen=e=>{const x=(D.emp||[]).find(y=>y.id===e.dataset.id),d=e.dataset.d;if(!x)return;const s=attOf(x,d),a=d===TODAY?attRow(x)||{}:{},tel=telOf(x.ph||'');
 const lab={P:'Present',HD:'Half day',A:'Absent',L:'Leave',LV:'Leave',WO:'Weekly off',H:'Holiday'}[s]||'Not marked yet';
 sheet(`<div class="aw-pop"><div class="aw-ph"><span class="atd-av" style="width:54px;height:54px;font-size:18px">${h(String(x.n).split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase())}</span><div><h2 style="margin:0">${h(x.n)}</h2><small class="mut">${h(x.desig||'')} · ${h(x.city||'')} · ${fmtL(d)}</small></div></div>
  <div class="aw-pr"><div><span>Status</span><b>${lab}${lateMark(x,d)?' · late':''}</b></div><div><span>In</span><b>${a.in||'—'}</b></div><div><span>Out</span><b>${a.out||'—'}</b></div><div><span>Shift</span><b>${h(x.time||'—')}</b></div>${a.gps?`<div style="grid-column:1/-1"><span>Location</span><b>${h(a.gps)}</b></div>`:''}</div>
  <div class="aw-fix">${[['P','Present'],['HD','Half day'],['A','Absent'],['L','Leave'],['WO','Weekly off']].map(([k,l])=>`<button class="${s===k?'on':''}" data-a="awSet" data-id="${x.id}" data-d="${d}" data-s="${k}">${l}</button>`).join('')}</div>
  <div class="row" style="gap:8px;margin-top:10px">${tel.length>=10?`<a class="btn sec" href="tel:${tel}">📞 Call</a>`:''}<button class="btn sec" data-a="attMark" data-id="${x.id}" data-d="${d}">Add a reason…</button><button class="btn sec" data-a="empApp" data-id="${x.id}">Profile</button></div></div>`)};
A.awSet=e=>{try{closeM()}catch(x){}/* 24 Dec (Darshan): marked Present / Half day by hand with no selfie → in-time 10:00 AM */
 if(e.dataset.d===TODAY&&(e.dataset.s==='P'||e.dataset.s==='HD')){const x=(D.emp||[]).find(y=>y.id===e.dataset.id),a=x&&attRow(x);if(a&&!a.in){a.in='10:00';a.st='In'}}A.atdSet(e)};
{const _pa2=pAtt;pAtt=function(){const o=_pa2();if(S.av!=='day')return o;const i=o.indexOf('<div class="atd">');if(i<0)return o;const d=S.ad||TODAY,q=(S.aq||'').toLowerCase(),R=(D.emp||[]).filter(e=>e.st!=='Exited'&&e.doj<=d&&(!q||(e.n+e.id+e.city+e.desig).toLowerCase().includes(q)));return o.slice(0,i)+atWall(d,R)};
 const _pt2=pToday;pToday=function(){const o=_pt2();const i=o.indexOf('<div class="atd">');if(i<0)return o;const j=o.indexOf('<div class="note" style="margin-top:12px">');const q=(S.hrq||'').toLowerCase();
  const R=(D.emp||[]).filter(e=>e.st==='Active'&&(!q||(e.n+e.id+(e.city||'')+(e.desig||'')).toLowerCase().includes(q)));return o.slice(0,i)+atWall(TODAY,R)+(j>0?o.slice(j):'')}}
document.head.insertAdjacentHTML('beforeend',`<style>
.aw-hero{display:flex;gap:26px;align-items:center;background:linear-gradient(135deg,#fff 60%,#F5F7FF);border:1px solid #E6EAF0;border-radius:22px;padding:18px 24px;margin:4px 0 14px;box-shadow:0 14px 34px -26px rgba(36,64,142,.6)}
.aw-ring{flex:none;width:170px;height:170px}.aw-big{font:800 34px Inter,system-ui,sans-serif;fill:#101828}.aw-of{font-size:18px;fill:#98A2B3}.aw-sm{font:600 12px Inter,system-ui,sans-serif;fill:#667085}
.aw-side{flex:1;min-width:0}.aw-date{font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:22px;color:#1B2A6B;margin-bottom:10px}
.aw-leg{display:flex;flex-wrap:wrap;gap:8px}.aw-leg button{display:inline-flex;align-items:center;gap:7px;border:1px solid #E4E7EC;background:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;font-weight:600;color:#344054;cursor:pointer}.aw-leg i{width:9px;height:9px;border-radius:50%;background:var(--c)}.aw-leg b{color:var(--c)}.aw-leg button.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 10%,#fff)}
.aw-kpi{display:flex;gap:10px;margin-top:12px}.aw-kpi div{background:#F8FAFC;border:1px solid #EEF2F6;border-radius:12px;padding:8px 14px}.aw-kpi b{display:block;font-size:18px;color:#101828}.aw-kpi span{font-size:12px;color:#667085}.aw-kpi .bad b{color:#C2410C}
.aw-sw{display:flex;align-items:center;gap:8px;margin:0 0 12px}.aw-sw button{border:1px solid #E4E7EC;background:#fff;border-radius:10px;padding:7px 14px;font:inherit;font-weight:700;font-size:13px;color:#475467;cursor:pointer}.aw-sw button.on{background:#24408E;border-color:#24408E;color:#fff}.aw-sw span{margin-left:auto;font-size:12px;color:#98A2B3}
.aw-room{background:#fff;border:1px solid #E6EAF0;border-radius:18px;padding:14px 16px;margin-bottom:12px}.aw-room header{display:flex;align-items:center;gap:10px;margin-bottom:12px}.aw-room header b{font-size:14.5px;color:#101828}.aw-room header span{font-size:12.5px;color:#667085}.aw-mini{flex:1;max-width:180px;height:6px;border-radius:9px;background:#EEF2F6;overflow:hidden;margin-left:auto}.aw-mini em{display:block;height:100%;background:#12A150;border-radius:9px}
.aw-faces{display:flex;flex-wrap:wrap;gap:14px 10px}
.aw-f{width:92px;display:flex;flex-direction:column;align-items:center;gap:3px;border:0;background:none;cursor:pointer;font:inherit;padding:4px;border-radius:14px;transition:background .15s}.aw-f:hover{background:#F5F7FF}
.aw-av{position:relative;width:60px;height:60px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:18px;color:#24408E;background:linear-gradient(135deg,#E6EEFF,#F3E8FF);box-shadow:0 0 0 3px #fff,0 0 0 6px var(--c),0 10px 18px -10px var(--c)}
.aw-f.g-NS .aw-av{filter:grayscale(1);opacity:.55;box-shadow:0 0 0 3px #fff,0 0 0 6px #CBD5E1;border:2px dashed #CBD5E1}
.aw-av em{position:absolute;bottom:-8px;left:50%;transform:translateX(-50%);font-style:normal;font-size:9.5px;font-weight:800;background:#C2410C;color:#fff;border-radius:999px;padding:1px 6px;letter-spacing:.03em}
.aw-f b{font-size:13px;color:#101828;margin-top:8px;max-width:88px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.aw-f small{font-size:11.5px;color:#667085}
.aw-tl{background:#fff;border:1px solid #E6EAF0;border-radius:18px;padding:16px}.aw-track{position:relative;margin:0 46px;border-bottom:2px solid #E4E7EC}
.aw-late{position:absolute;top:0;bottom:0;right:0;background:repeating-linear-gradient(135deg,#FFF1F2 0 10px,#FFE4E6 10px 20px);border-left:1px dashed #FDA4AF}
.aw-ss{position:absolute;top:0;bottom:0;border-left:2px solid #24408E}.aw-ss span{position:absolute;top:0;left:6px;font-size:11px;font-weight:700;color:#24408E;white-space:nowrap}
.aw-tick{position:absolute;bottom:-22px;transform:translateX(-50%);font-size:11px;color:#98A2B3;white-space:nowrap}
.aw-pin{position:absolute;transform:translateX(-50%)}.aw-pin .aw-f{width:76px}.aw-pin .aw-av{width:44px;height:44px;font-size:14px}
.aw-wait{margin-top:36px;border-top:1px dashed #E4E7EC;padding-top:12px}.aw-wait>b{display:block;font-size:13px;color:#475467;margin-bottom:10px}
.aw-ph{display:flex;gap:14px;align-items:center;margin-bottom:12px}.aw-pr{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px}.aw-pr div{background:#F8FAFC;border-radius:10px;padding:8px 10px}.aw-pr span{display:block;font-size:11px;color:#98A2B3;text-transform:uppercase;letter-spacing:.04em}.aw-pr b{font-size:13.5px}
.aw-fix{display:flex;flex-wrap:wrap;gap:6px}.aw-fix button{flex:1;min-width:90px;border:1px solid #D0D5DD;background:#fff;border-radius:10px;padding:9px;font:inherit;font-weight:700;font-size:13px;cursor:pointer}.aw-fix button.on{background:#24408E;border-color:#24408E;color:#fff}
@media(max-width:820px){.aw-hero{flex-direction:column;align-items:stretch;padding:14px}.aw-ring{align-self:center;width:150px;height:150px}.aw-f{width:76px}.aw-av{width:50px;height:50px;font-size:15px}.aw-pr{grid-template-columns:1fr 1fr}.aw-sw span{display:none}}
</style>`);
/* 18 Dec (Darshan): HR Desk birthday note is a slim strip, not a big banner — tomorrow's birthday first, then the rest of this month's birthdays. */
{const _pv=V.people;V.people=function(){let out=_pv.apply(this,arguments);try{if(!['darshan','nameera'].includes(S.me)||D.bdayOff)return out;
 out=out.replace(/<div class="bdnote" role="status">[\s\S]*?<\/small><\/div><\/div>/,'');
 const mon=TODAY.slice(5,7),A=(D.emp||[]).filter(e=>e.st==='Active'&&e.dob&&e.dob.length>=10),L=A.map(e=>({e,n:empBdayIn(e.dob)})).filter(x=>x.n>=0&&(x.n<=1||addD(TODAY,x.n).slice(5,7)===mon)).sort((a,b)=>a.n-b.n);
 /* 18 Dec (later): the header pills (same as Employee Master) show birthdays on every HR tab — no separate strip */return out;const when=n=>n===0?'today':n===1?'tomorrow':new Date(addD(TODAY,n)+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'});
 const strip=`<div class="bdstrip" role="status"><span class="bds-i">🎂</span><span class="bds-l">Birthdays</span>${L.map(x=>`<span class="bds-c ${x.n<=1?'soon':''}"><b>${h(awNm(x.e))}${x.e.n.split(' ')[1]?' '+h(x.e.n.split(' ')[1][0]):''}</b> ${when(x.n)}${x.n<=1?` · turns ${empAge(x.e.dob)+(x.n===0?0:1)}`:''}</span>`).join('')}</div>`;
 const i=out.indexOf('<div class="hrxh-t">');const j=i>=0?out.indexOf('</div></div>',out.indexOf('<button class="btn hrxh-add"',i)):-1;
 const k=out.indexOf('<button class="btn hrxh-add"');const end=k>=0?out.indexOf('</button></div>',k):-1;
 return end>0?out.slice(0,end+15)+strip+out.slice(end+15):strip+out}catch(x){return out}};
 document.head.insertAdjacentHTML('beforeend',`<style>.bdstrip{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;margin:0 0 10px;padding:6px 10px;border-radius:12px;background:linear-gradient(90deg,#FFF7ED,#FDF2F8);border:1px solid #FBCFE8;font-size:12.5px;color:#475467}
 .bds-i{font-size:15px}.bds-l{font-weight:800;color:#9D174D;font-size:11.5px;text-transform:uppercase;letter-spacing:.06em;margin-right:2px}.bds-c{background:#fff;border:1px solid #F5D0E5;border-radius:999px;padding:2px 10px}.bds-c b{color:#101828}.bds-c.soon{border-color:#F472B6;background:#FFF0F7;color:#9D174D;font-weight:600}</style>`)}

/* 18 Dec (Darshan): attendance Today — luxury hover (zoom + soft shadow, navy & gold), live status chips, and a cleaner arrival timeline (name + time pills, coloured zones, glowing shift line). */
document.head.insertAdjacentHTML('beforeend',`<style>
.aw-f{transition:transform .22s cubic-bezier(.2,.8,.2,1),box-shadow .22s,background .22s}
.aw-f:hover{transform:scale(1.08);background:linear-gradient(160deg,#FFFDF7,#F7F1E3);box-shadow:0 18px 34px -18px rgba(27,42,107,.55),0 0 0 1px #E9D8A6}
.aw-f:hover .aw-av{box-shadow:0 0 0 3px #fff,0 0 0 6px var(--c),0 0 0 8px #E9D8A6,0 14px 26px -10px var(--c)}
.aw-f:hover b{color:#1B2A6B}
.aw-leg button{transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s,background .2s}
.aw-leg button:hover{transform:scale(1.07);box-shadow:0 10px 22px -12px var(--c),0 0 0 1px color-mix(in srgb,var(--c) 40%,#fff)}
.aw-leg button.on{box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 18%,#fff);animation:awLive 2.4s ease-in-out infinite}
.aw-leg button.on i{animation:awDot 1.6s ease-in-out infinite}
@keyframes awLive{0%,100%{box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 14%,#fff)}50%{box-shadow:0 0 0 6px color-mix(in srgb,var(--c) 22%,#fff)}}
@keyframes awDot{0%,100%{transform:scale(1)}50%{transform:scale(1.6)}}
.aw-kpi div{transition:transform .2s,box-shadow .2s}.aw-kpi div:hover{transform:scale(1.05);box-shadow:0 12px 24px -16px rgba(27,42,107,.5)}
.aw-room{transition:box-shadow .2s}.aw-room:hover{box-shadow:0 18px 40px -30px rgba(27,42,107,.6)}
.aw-tlleg{display:flex;align-items:center;gap:14px;font-size:12px;color:#475467;margin-bottom:8px}.aw-tlleg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}.aw-tlleg .e i{background:#A7F3D0}.aw-tlleg .g i{background:#FDE68A}.aw-tlleg .l i{background:#FECDD3}.aw-tlleg small{margin-left:auto;color:#98A2B3}
.aw-scroll{overflow-x:auto;padding-bottom:6px}.aw-scroll .aw-track{min-width:860px;margin:0 50px}
.aw-zone{position:absolute;top:0;bottom:0}.aw-zone.e{background:linear-gradient(180deg,#ECFDF5,#F7FEFB)}.aw-zone.g{background:linear-gradient(180deg,#FFFBEB,#FFFDF5)}.aw-zone.l{background:repeating-linear-gradient(135deg,#FFF1F2 0 10px,#FFE4E6 10px 20px)}
.aw-late{display:none}
.aw-ss{border-left:0!important;width:3px;margin-left:-1px;background:linear-gradient(180deg,#C9A24B,#24408E 40%,#E11D48);box-shadow:0 0 12px 2px rgba(201,162,75,.55);animation:awGlow 2.2s ease-in-out infinite}
.aw-ss span{top:-2px!important;left:8px!important;background:linear-gradient(90deg,#1B2A6B,#24408E);color:#F7E7B4!important;padding:3px 9px;border-radius:999px;box-shadow:0 6px 14px -8px #1B2A6B;font-size:11px}
.aw-ss em{position:absolute;bottom:-6px;left:-5px;width:12px;height:12px;border-radius:50%;background:#C9A24B;box-shadow:0 0 0 4px rgba(201,162,75,.25)}
@keyframes awGlow{0%,100%{box-shadow:0 0 8px 1px rgba(201,162,75,.45)}50%{box-shadow:0 0 18px 4px rgba(201,162,75,.75)}}
.aw-pill{position:absolute;transform:translateX(-6px);display:inline-flex;align-items:center;gap:6px;white-space:nowrap;border-radius:999px;padding:5px 11px 5px 8px;font:inherit;font-size:12.5px;cursor:pointer;background:#fff;border:1px solid #E4E7EC;box-shadow:0 4px 12px -8px rgba(16,24,40,.4);transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s;z-index:1}
.aw-pill i{width:8px;height:8px;border-radius:50%}.aw-pill b{color:#101828}.aw-pill span{color:#475467;font-variant-numeric:tabular-nums}
.aw-pill.early{border-color:#6EE7B7}.aw-pill.early i{background:#059669}.aw-pill.grace{border-color:#FCD34D}.aw-pill.grace i{background:#D97706}.aw-pill.late{border-color:#FDA4AF;background:#FFF5F7}.aw-pill.late i{background:#E11D48}.aw-pill.late span{color:#BE123C;font-weight:700}
.aw-pill:hover{transform:translateX(-6px) scale(1.1);box-shadow:0 14px 26px -12px rgba(27,42,107,.55),0 0 0 1px #E9D8A6;z-index:5}
</style>`);
/* 18 Dec (Darshan): Today — the three numbers (on time · came late · average arrival) are rich colour cards, not plain white. */
document.head.insertAdjacentHTML('beforeend',`<style>
.aw-kpi div{border:0!important;color:#fff;min-width:120px;padding:10px 16px!important;border-radius:14px!important;position:relative;overflow:hidden}
.aw-kpi div:before{content:'';position:absolute;right:-18px;top:-18px;width:70px;height:70px;border-radius:50%;background:rgba(255,255,255,.14)}
.aw-kpi div b{color:#fff!important;font-size:22px!important;letter-spacing:-.01em}.aw-kpi div span{color:rgba(255,255,255,.85)!important;font-weight:600}
.aw-kpi div:nth-child(1){background:linear-gradient(135deg,#047857,#10B981);box-shadow:0 12px 24px -14px #047857}
.aw-kpi div:nth-child(2){background:linear-gradient(135deg,#BE123C,#F97316);box-shadow:0 12px 24px -14px #BE123C}
.aw-kpi div:nth-child(3){background:linear-gradient(135deg,#1B2A6B,#3B4FB8);box-shadow:0 12px 24px -14px #1B2A6B}
.aw-kpi div:nth-child(3) b{color:#F7E7B4!important}
.aw-kpi div:hover{transform:scale(1.06)!important}
</style>`);
/* 18 Dec (Darshan): face hover is circular — only the round face zooms and glows (gold halo), no rectangle behind it. */
document.head.insertAdjacentHTML('beforeend',`<style>
.aw-f:hover,.aw-f:focus-visible{transform:none!important;background:none!important;box-shadow:none!important}
.aw-av{transition:transform .25s cubic-bezier(.2,.8,.2,1),box-shadow .25s}
.aw-f:hover .aw-av,.aw-f:focus-visible .aw-av,.aw-f:active .aw-av{transform:scale(1.14);box-shadow:0 0 0 3px #fff,0 0 0 6px var(--c),0 0 0 9px #E9D8A6,0 0 26px 6px color-mix(in srgb,var(--c) 45%,transparent),0 16px 28px -10px rgba(27,42,107,.55)!important}
.aw-f:hover b{color:#1B2A6B}
</style>`);
/* 21 Dec (Darshan): no switching to someone else's view unless you are Darshan sir or Nameera (a stray click can't open another profile either). */
{const _ws=A.whoSet;A.whoSet=function(e){if(typeof canSwitchWho==='function'&&!canSwitchWho()&&e&&e.dataset&&e.dataset.k!==S.me){toast('Only Darshan sir or Nameera can open other profiles');return}return _ws.apply(this,arguments)}}
/* 21 Dec (Darshan): HR team (Snehal B) sees every HR Consultancy lead in the CRM — new and unassigned too — not only leads given to her. */
{const hrV=()=>!isAdm()&&(P[S.me]||{}).team==='HR';
 const _mt=myWaTeams;myWaTeams=function(){const T=_mt.apply(this,arguments);try{if(hrV()&&(S.v==='crm'||S.v==='chat')&&cmCo()==='hr')return [...new Set([...T,...cmTeams('hr')])]}catch(x){}return T};
 const _cl=cmList;cmList=function(){const L=_cl.apply(this,arguments);try{if(hrV()&&cmCo()==='hr'){const co='hr',T=cmTeams(co),ids=new Set(L.map(c=>c.id));return L.concat((D.wa||[]).filter(c=>!ids.has(c.id)&&T.includes(c.team)&&(!cmSegs(co)||cmSegOf(c)===cmSeg())))}}catch(x){}return L}}
/* 22 Dec (Darshan): CRM keeps your place — open a lead from the middle or bottom of the board/list, close it, and you are back exactly where you were (page scroll and each column's scroll are kept across every redraw). */
{const key=(el,i)=>(el.id?'#'+el.id:'')+'|'+(el.dataset&&(el.dataset.stg||el.dataset.k||el.dataset.t)||'')+'|'+String(el.className||'').split(' ')[0]+'|'+i;
 /* 23 Dec: fast — only the elements that were scrolled are looked at again (before: every element on the page was measured on every redraw, ~0.6 s with 1,500 leads) */
 const base=el=>String(el.className&&el.className.baseVal!=null?el.className.baseVal:el.className||'').split(' ')[0];
 const snap=()=>{const m=document.getElementById('main');if(!m)return null;const out={win:[scrollX,scrollY],main:[m.scrollLeft,m.scrollTop],els:[]};
  const all=m.querySelectorAll('*'),cnt={};for(const el of all){const b=base(el);cnt[b]=(cnt[b]||0)+1;if(el.scrollTop>0||el.scrollLeft>0)out.els.push([b,cnt[b],el.dataset&&(el.dataset.stg||el.dataset.k||el.dataset.t||el.dataset.col)||'',el.scrollLeft,el.scrollTop])}return out};
 const back=s=>{if(!s)return;const m=document.getElementById('main');if(!m)return;const by={};
  for(const [b,i,d,l,t] of s.els){const L=by[b]||(by[b]=b?m.getElementsByClassName(b):[]);let el=null;if(d){for(const x of L){if(base(x)===b&&x.dataset&&(x.dataset.stg||x.dataset.k||x.dataset.t||x.dataset.col)===d){el=x;break}}}if(!el){let k=0;for(const x of L){if(base(x)===b&&++k===i){el=x;break}}}if(el){if(el.scrollLeft!==l)el.scrollLeft=l;if(el.scrollTop!==t)el.scrollTop=t}}
  if(m.scrollLeft!==s.main[0])m.scrollLeft=s.main[0];if(m.scrollTop!==s.main[1])m.scrollTop=s.main[1];if(Math.abs(scrollY-s.win[1])>2||Math.abs(scrollX-s.win[0])>2)scrollTo(s.win[0],s.win[1])};
 let last=null,lastV='';const _r=render;render=function(){const keep=S.v==='crm'&&lastV==='crm'&&!S._crmTop;const s=keep?snap():null;const o=_r.apply(this,arguments);lastV=S.v;S._crmTop=0;
  if(s){back(s);requestAnimationFrame(()=>back(s))}return o};
 /* switching company / view / segment is a real move — go to the top for those */
 ['cmCo','cmV','cmSegT','crmCo','cdGo'].forEach(n=>{const f=A[n];if(typeof f==='function')A[n]=function(){S._crmTop=1;return f.apply(this,arguments)}})}
/* 22 Dec (Darshan): HR Consultancy has two CRMs — Company (clients) and Employees (job seekers). Anyone who works only in HR Consultancy (Snehal B) gets a clear switch between the two right in the CRM bar. */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(S.v!=='crm'||document.getElementById('cmsegsw'))return o;const co=cmCo(),L=cmSegs(co);/* 22 Dec (later): replaced by the company dropdown, which now lists both HR CRMs */return o;
 const first=document.querySelector('#main [data-a="cmV"]');if(!first)return o;const cur=cmSeg(),T=cmTeams(co),n=sg=>(D.wa||[]).filter(c=>T.includes(c.team)&&cmSegOf(c)===sg).length,ICO={cl:'🏢',js:'🧑‍💼',cu:'🛒',tr:'🚚'};
 first.insertAdjacentHTML('beforebegin',`<div id="cmsegsw" class="cmsegsw" role="tablist">${L.map(([k,l])=>`<button role="tab" aria-selected="${k===cur}" class="${k===cur?'on':''}" data-a="cmSegT" data-t="${k}">${ICO[k]||''} ${h(l.replace(/ CRM$/,''))} <em>${n(k)}</em></button>`).join('')}</div>`)}catch(x){}return o};
 document.head.insertAdjacentHTML('beforeend',`<style>.cmsegsw{display:inline-flex;gap:4px;padding:3px;border-radius:12px;background:#EEF2F6;margin-right:8px}.cmsegsw button{border:0;background:none;border-radius:9px;padding:6px 12px;font:inherit;font-size:13px;font-weight:700;color:#475467;cursor:pointer;white-space:nowrap}.cmsegsw button em{font-style:normal;font-size:11px;background:#fff;border-radius:999px;padding:1px 7px;margin-left:4px;color:#24408E}.cmsegsw button.on{background:#fff;color:#1B2A6B;box-shadow:0 4px 12px -8px rgba(27,42,107,.6)}.cmsegsw button.on em{background:#24408E;color:#fff}</style>`)}

/* 22 Dec (Darshan): hover a colour on the Today ring to see who is in it (green = present names, orange = half day, grey = not in yet …). Average-arrival card removed. */
{let tip=null;const hide=()=>{if(tip)tip.style.display='none';document.querySelectorAll('.aw-seg.hot').forEach(c=>c.classList.remove('hot'))};
 document.addEventListener('mousemove',e=>{const c=e.target.closest&&e.target.closest('.aw-seg');if(!c){hide();return}
  if(!tip){tip=document.createElement('div');tip.className='aw-tip';document.body.appendChild(tip)}
  document.querySelectorAll('.aw-seg.hot').forEach(x=>x!==c&&x.classList.remove('hot'));c.classList.add('hot');
  const L=(c.dataset.awn||'').split('|').filter(Boolean);
  tip.style.setProperty('--c',c.dataset.awc);tip.innerHTML=`<b><i></i>${h(c.dataset.awk)} · ${L.length}</b>${L.length?`<ul>${L.map(n=>`<li>${h(n)}</li>`).join('')}</ul>`:'<small>No one</small>'}`;
  tip.style.display='block';const w=tip.offsetWidth,ht=tip.offsetHeight;let x=e.clientX+16,y=e.clientY+12;if(x+w>innerWidth-8)x=e.clientX-w-16;if(y+ht>innerHeight-8)y=innerHeight-ht-8;tip.style.left=x+'px';tip.style.top=y+'px'});
 document.addEventListener('scroll',hide,true);
 document.head.insertAdjacentHTML('beforeend',`<style>.aw-seg{cursor:pointer;transition:stroke-width .15s}.aw-seg.hot{stroke-width:20}
 .aw-tip{position:fixed;z-index:9999;display:none;pointer-events:none;min-width:170px;max-width:260px;background:#fff;border:1px solid #E6EAF0;border-top:4px solid var(--c);border-radius:12px;padding:10px 12px;box-shadow:0 18px 36px -18px rgba(27,42,107,.55);font-size:12.5px;color:#344054}
 .aw-tip b{display:flex;align-items:center;gap:7px;font-size:13.5px;color:#101828;margin-bottom:6px}.aw-tip b i{width:9px;height:9px;border-radius:50%;background:var(--c)}
 .aw-tip ul{margin:0;padding:0;list-style:none;max-height:260px;overflow:hidden;columns:1}.aw-tip li{padding:2px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.aw-tip small{color:#98A2B3}</style>`)}

/* 22 Dec (Darshan): the Today ring looks premium — gradient segments with rounded ends and small gaps, a soft inner disc, gold dotted halo, gentle draw-in and hover lift. */
document.head.insertAdjacentHTML('beforeend',`<style>
.aw-ring{width:190px!important;height:190px!important;overflow:visible}
.aw-arcs{filter:drop-shadow(0 4px 6px rgba(27,42,107,.18))}
.aw-seg{animation:awDraw .9s cubic-bezier(.2,.8,.2,1) both}
@keyframes awDraw{from{stroke-dasharray:0 400}}
.aw-seg.hot{stroke-width:18!important;filter:drop-shadow(0 0 6px rgba(201,162,75,.6))}
.aw-big{font:800 36px 'Playfair Display',Georgia,serif!important;fill:#1B2A6B!important}.aw-of{font:600 17px Inter,system-ui,sans-serif!important;fill:#98A2B3!important}
.aw-sm{font:700 10px Inter,system-ui,sans-serif!important;letter-spacing:.14em;text-transform:uppercase;fill:#C9A24B!important}
@media(max-width:820px){.aw-ring{width:170px!important;height:170px!important}}
</style>`);

/* 22 Dec (Darshan): On time / Came late sit on the right of the ring card and are clickable (show only those people); the ring hover card is a polished glass card with faces, times and a late tag. */
document.head.insertAdjacentHTML('beforeend',`<style>
.aw-hero{position:relative}.aw-kpi{display:flex!important;flex-direction:column;gap:10px!important;margin:0!important;margin-left:auto!important;flex:none}
.aw-k{all:unset;box-sizing:border-box;cursor:pointer;min-width:150px;padding:12px 16px;border-radius:16px;color:#fff;position:relative;overflow:hidden;transition:transform .22s cubic-bezier(.2,.8,.2,1),box-shadow .22s}
.aw-k:before{content:'';position:absolute;right:-18px;top:-18px;width:74px;height:74px;border-radius:50%;background:rgba(255,255,255,.15)}
.aw-k b{display:block;font-size:26px;font-weight:800;line-height:1}.aw-k span{display:block;font-size:12.5px;font-weight:600;opacity:.9;margin-top:4px}.aw-k i{display:block;font-style:normal;font-size:11px;opacity:.75;margin-top:6px;letter-spacing:.02em}
.aw-k.on-t{background:linear-gradient(135deg,#047857,#10B981);box-shadow:0 14px 26px -16px #047857}.aw-k.late-t{background:linear-gradient(135deg,#BE123C,#F97316);box-shadow:0 14px 26px -16px #BE123C}
.aw-k:hover{transform:translateY(-2px) scale(1.04)}.aw-k.sel{outline:3px solid #E9D8A6;outline-offset:2px}.aw-k:focus-visible{outline:3px solid #24408E;outline-offset:2px}
@media(max-width:820px){.aw-kpi{flex-direction:row!important;margin-left:0!important}.aw-k{flex:1;min-width:0}}
.aw-tip{min-width:230px!important;max-width:290px!important;padding:0!important;border:1px solid rgba(255,255,255,.7)!important;border-top:0!important;border-radius:16px!important;overflow:hidden;background:rgba(255,255,255,.88)!important;backdrop-filter:blur(14px) saturate(1.4);-webkit-backdrop-filter:blur(14px) saturate(1.4);box-shadow:0 24px 48px -20px rgba(27,42,107,.55),0 0 0 1px rgba(233,216,166,.6)!important;animation:awTip .18s cubic-bezier(.2,.8,.2,1)}
@keyframes awTip{from{opacity:0;transform:translateY(6px) scale(.97)}}
.aw-tip b{margin:0!important;padding:10px 14px;color:#fff!important;background:linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 60%,#1B2A6B));font-size:13.5px!important;letter-spacing:.01em}.aw-tip b i{background:#fff!important;box-shadow:0 0 0 3px rgba(255,255,255,.3)}
.aw-tip ul{padding:6px 8px 8px!important;max-height:300px!important}.aw-tip li{display:flex;align-items:center;gap:9px;padding:5px 6px!important;border-radius:9px;animation:awLi .25s both}.aw-tip li:nth-child(odd){background:rgba(241,244,250,.7)}
@keyframes awLi{from{opacity:0;transform:translateX(-4px)}}
.aw-tip li em{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:10px;font-weight:800;color:#1B2A6B;background:linear-gradient(135deg,#E6EEFF,#F7F1E3);box-shadow:0 0 0 2px #fff,0 0 0 3px var(--c)}
.aw-tip li span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;color:#101828;font-weight:600}.aw-tip li small{color:#667085;font-variant-numeric:tabular-nums}.aw-tip li u{text-decoration:none;font-size:9.5px;font-weight:800;color:#fff;background:#E11D48;border-radius:999px;padding:1px 6px}
.aw-tip>small{display:block;padding:10px 14px}
</style>`);
{const _mm=document.onmousemove;document.addEventListener('mousemove',e=>{const c=e.target.closest&&e.target.closest('.aw-seg');const t=document.querySelector('.aw-tip');if(!c||!t||t.dataset.k===c.dataset.awk+c.dataset.awn)return;t.dataset.k=c.dataset.awk+c.dataset.awn;
 const L=(c.dataset.awn||'').split('|').filter(Boolean);const ul=t.querySelector('ul');if(!ul)return;
 ul.innerHTML=L.map((n,i)=>{const m=n.match(/^(.*?)(?: · (\d{1,2}:\d{2}))?( \(late\))?$/)||[];const nm=m[1]||n;const ini=nm.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();return `<li style="animation-delay:${i*18}ms"><em>${h(ini)}</em><span>${h(nm)}</span>${m[2]?`<small>${m[2]}</small>`:''}${m[3]?'<u>LATE</u>':''}</li>`}).join('')})}
document.head.insertAdjacentHTML('beforeend',`<style>.aw-kpi .aw-k b,.aw-kpi .aw-k span,.aw-kpi .aw-k i{color:#fff!important}</style>`);

/* 22 Dec (Darshan): ring centre is a deep navy disc (white count, gold "IN TODAY"); the date moves into the HR Desk banner next to search (after the birthday pills); the status chips sit higher so the card is compact. */
document.head.insertAdjacentHTML('beforeend',`<style>
.aw-big{fill:#fff!important}.aw-of{fill:#C7D2FE!important}.aw-sm{fill:#E9D8A6!important}
.aw-side{display:flex;flex-direction:column;justify-content:center;align-self:stretch}.aw-hero{padding:14px 22px!important}
.hrdate{flex:none;display:flex;align-items:center;gap:10px;padding:6px 12px 6px 6px;border-radius:14px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);color:#fff;white-space:nowrap}
.hrdate em{font-style:normal;display:flex;flex-direction:column;align-items:center;justify-content:center;width:42px;height:42px;border-radius:11px;background:linear-gradient(160deg,#E9D8A6,#C9A24B);color:#1B2A6B;line-height:1}
.hrdate em b{font-size:17px;font-weight:800}.hrdate em small{font-size:9px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
.hrdate span{display:flex;flex-direction:column;line-height:1.15}.hrdate span b{font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:16px;font-weight:600}.hrdate span small{font-size:11px;opacity:.75}
@media(max-width:900px){.hrdate{order:2}}
</style>`);
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(S.v==='people'){const hd=document.querySelector('#main .hrxh');if(hd&&!hd.querySelector('.hrdate')){const t=new Date(TODAY+'T12:00:00');
  const el=document.createElement('div');el.className='hrdate';el.title='Today';el.innerHTML=`<em><b>${t.getDate()}</b><small>${t.toLocaleDateString('en-IN',{month:'short'})}</small></em><span><b>${t.toLocaleDateString('en-IN',{weekday:'long'})}</b><small>${t.toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</small></span>`;
  const sr=hd.querySelector('.hrxh-s');sr?hd.insertBefore(el,sr):hd.appendChild(el)}}}catch(x){}return o}}
/* 22 Dec (Darshan): Today card is compact — smaller ring, small On time / Came late tiles side by side on the right. */
document.head.insertAdjacentHTML('beforeend',`<style>
.aw-hero{padding:10px 18px!important;gap:18px!important;min-height:0}
.aw-ring{width:128px!important;height:128px!important}
.aw-kpi{flex-direction:row!important;gap:8px!important;align-self:center}
.aw-k{min-width:0!important;width:118px;padding:8px 12px!important;border-radius:12px!important}
.aw-k:before{width:48px!important;height:48px!important;right:-14px!important;top:-14px!important}
.aw-k b{font-size:20px!important}.aw-k span{font-size:11.5px!important;margin-top:2px!important}.aw-k i{font-size:10px!important;margin-top:3px!important}
.aw-leg button{padding:5px 11px!important;font-size:12.5px!important}
@media(max-width:820px){.aw-ring{width:120px!important;height:120px!important}.aw-k{width:auto}}
</style>`);
/* 22 Dec (Darshan): Today fits one laptop screen — offices sit side by side, faces are smaller, spacing tighter. */
document.head.insertAdjacentHTML('beforeend',`<style>
@media(min-width:900px){
.aw{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px;align-items:start}
.aw>.aw-hero,.aw>.aw-sw,.aw>.aw-tl,.aw>.atd-none{grid-column:1/-1}
.aw-hero{margin:0!important}.aw-sw{margin:0!important}
.aw-room{margin:0!important;padding:10px 12px!important;border-radius:14px!important}.aw-room header{margin-bottom:8px!important}
.aw-faces{gap:8px 4px!important}.aw-f{width:64px!important;padding:2px!important}.aw-av{width:42px!important;height:42px!important;font-size:13px!important;box-shadow:0 0 0 2px #fff,0 0 0 4px var(--c),0 8px 14px -8px var(--c)!important}
.aw-f:hover .aw-av{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--c),0 0 0 6px #E9D8A6,0 0 18px 4px color-mix(in srgb,var(--c) 45%,transparent)!important}
.aw-f b{font-size:11.5px!important;margin-top:6px!important;max-width:62px!important}.aw-f small{font-size:10.5px!important}.aw-av em{font-size:8px!important;bottom:-7px!important;padding:0 5px!important}
.aw-mini{max-width:90px!important}
#main .note{margin-top:8px!important;padding:6px 10px!important;font-size:12px!important}
}</style>`);
/* 22 Dec (Darshan): move a lead between the two CRMs of a company (HR Consultancy: Company ↔ Employees; Logistics: Sellers ↔ Vendors).
   Three ways: drag the card onto the "Move to …" target that appears at the top, double-click the card, or the button inside the lead. */
{const other=c=>{const co=(CM_CO.find(x=>x[2].includes(c.team))||[])[0],L=cmSegs(co);if(!L||L.length<2)return null;const cur=cmSegOf(c),o=L.find(x=>x[0]!==cur);return o?{co,k:o[0],n:(typeof SEG_NM!=='undefined'&&SEG_NM[co]&&SEG_NM[co][o[0]]?SEG_NM[co][o[0]][0]:o[1])}:null};
 const can=()=>isAdm()||['darshan','nameera'].includes(S.me)||(P[S.me]||{}).team==='HR'||(typeof LOG_SEG!=='undefined'&&LOG_SEG[S.me]);
 const move=(id,quiet)=>{const c=(D.wa||[]).find(x=>String(x.id)===String(id));if(!c||!can())return;const o=other(c);if(!o)return;const was=cmSegOf(c);c.seg=o.k;try{waLog(c,'Moved to '+o.n)}catch(x){}save();if(S.cmd===c.id)S.cmd=null;try{closeM()}catch(x){}render();
  toast(`${c.n||'Lead'} moved to ${o.n}`)};
 window.cmSegMove=move;
 A.cmSegMv=e=>move(e.dataset.id);
 A.cmSegAsk=e=>{const c=(D.wa||[]).find(x=>String(x.id)===String(e.dataset.id));const o=c&&other(c);if(!o)return;sheet(`<h2 style="margin:0 0 6px">Move ${h(c.n||'this lead')}?</h2><p class="mut sm" style="margin:0 0 14px">It will leave this list and show in <b>${h(o.n)}</b>.</p><div class="row" style="gap:8px"><button class="btn" data-a="cmSegMv" data-id="${h(c.id)}">Move to ${h(o.n.split(' · ').pop())}</button><button class="btn sec" data-a="closeM">Cancel</button></div>`)};
 /* drag target */
 let tgt=null;document.addEventListener('dragstart',e=>{if(S.v!=='crm'||!can())return;const k=e.target.closest&&e.target.closest('.cmc,.cml-r');if(!k)return;const c=(D.wa||[]).find(x=>String(x.id)===String(k.dataset.cid));const o=c&&other(c);if(!o)return;
  tgt=document.createElement('div');tgt.className='cmsegdrop';tgt.dataset.cid=c.id;tgt.innerHTML=`<span>⇄</span> Drop here to move to <b>${h(o.n)}</b>`;document.body.appendChild(tgt)});
 document.addEventListener('dragover',e=>{if(tgt&&e.target.closest&&e.target.closest('.cmsegdrop')){e.preventDefault();tgt.classList.add('over')}else if(tgt)tgt.classList.remove('over')});
 document.addEventListener('drop',e=>{if(tgt&&e.target.closest&&e.target.closest('.cmsegdrop')){e.preventDefault();e.stopPropagation();const id=tgt.dataset.cid;tgt.remove();tgt=null;move(id)}},true);
 document.addEventListener('dragend',()=>{if(tgt){tgt.remove();tgt=null}});
 /* double-click a card → confirm and move */
 /* double-click a card → confirm and move (the first click opens the lead and redraws the board, so the browser's own dblclick never fires — detect two quick presses at the same spot instead) */
 let lastK=null;document.addEventListener('pointerdown',e=>{if(S.v!=='crm'||!can()||e.button>0)return;const k=e.target.closest&&e.target.closest('.cmc');const now=Date.now();
  if(lastK&&now-lastK.t<450&&Math.abs(e.clientX-lastK.x)<8&&Math.abs(e.clientY-lastK.y)<8){const id=lastK.id;lastK=null;const c=(D.wa||[]).find(x=>String(x.id)===String(id));if(!c||!other(c))return;
   setTimeout(()=>{try{closeM()}catch(x){}S.cmd=null;A.cmSegAsk({dataset:{id:c.id}})},280);return}
  lastK=k?{id:k.dataset.cid,t:now,x:e.clientX,y:e.clientY}:null},true);
 /* button inside the lead */
 const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(S.v==='crm'||S.v==='chat')document.querySelectorAll('.cmdg').forEach(g=>{if(g.parentElement.querySelector('.cmsegbtn'))return;const s=g.querySelector('select[data-id]');const c=s&&waGet(s.dataset.id);const ot=c&&other(c);if(!ot||!can())return;
  g.insertAdjacentHTML('afterend',`<button class="cmsegbtn" data-a="cmSegAsk" data-id="${h(c.id)}">⇄ Move to ${h(ot.n)}</button>`)})}catch(x){}return o};
 document.head.insertAdjacentHTML('beforeend',`<style>
 .cmsegdrop{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:9999;padding:14px 26px;border-radius:16px;background:linear-gradient(135deg,#1B2A6B,#3B4FB8);color:#fff;font-size:14px;box-shadow:0 18px 40px -14px rgba(27,42,107,.7);border:2px dashed #E9D8A6;animation:awTip .18s}
 .cmsegdrop span{font-size:18px;margin-right:6px}.cmsegdrop b{color:#F7E7B4}.cmsegdrop.over{transform:translateX(-50%) scale(1.08);background:linear-gradient(135deg,#047857,#10B981)}
 .cmsegbtn{grid-column:1/-1;margin:0 0 10px;border:1px dashed #9AA8D8;background:#F5F7FF;color:#1B2A6B;border-radius:10px;padding:8px 12px;font:inherit;font-weight:700;font-size:13px;cursor:pointer;text-align:left}.cmsegbtn:hover{background:#EAF0FF;border-style:solid}
 </style>`)}
/* 22 Dec (Darshan): Employee Master — name column only as wide as it needs; Emp ID as a neat navy/gold badge. */
document.head.insertAdjacentHTML('beforeend',`<style>
#main td.stk,#main th.stk{width:1%!important;min-width:0!important;max-width:210px!important;white-space:nowrap}
#main td.stk b{display:inline-block;max-width:160px;overflow:hidden;text-overflow:ellipsis;vertical-align:middle;font-size:13px}
#main td.stk .row{gap:6px!important}#main td.stk .av{width:24px!important;height:24px!important;font-size:10px!important}
#main td.stk0{width:1%!important}
#main .eid{display:inline-flex;align-items:center;gap:0;font:700 11.5px Inter,system-ui,sans-serif!important;letter-spacing:.06em;font-variant-numeric:tabular-nums;color:#1B2A6B!important;background:linear-gradient(135deg,#F7F1E3,#EEF2FF);border:1px solid #E9D8A6;border-radius:8px;padding:3px 8px;white-space:nowrap;box-shadow:0 2px 6px -4px rgba(27,42,107,.4)}
</style>`);
/* 22 Dec (Darshan): Today faces redesigned — each office is a card with a navy-gold header and progress ring; each person has a status-coloured gradient ring, a soft glow and a coloured time chip. */
document.head.insertAdjacentHTML('beforeend',`<style>
.aw-room{padding:0!important;overflow:hidden;border:1px solid #E6EAF0!important;background:linear-gradient(180deg,#fff,#FBFCFF)!important;box-shadow:0 14px 30px -24px rgba(27,42,107,.55)}
.aw-room header{margin:0!important;padding:9px 12px!important;background:linear-gradient(120deg,#1B2A6B,#3B4FB8);color:#fff}
.aw-room header b{color:#fff!important;font-size:13.5px!important;letter-spacing:.01em}.aw-room header span{color:#F7E7B4!important;font-weight:700;font-size:12px!important}
.aw-mini{background:rgba(255,255,255,.18)!important;height:5px!important}.aw-mini em{background:linear-gradient(90deg,#E9D8A6,#34D399)!important}
.aw-faces{padding:10px 8px 12px!important}
.aw-av{background:radial-gradient(circle at 35% 30%,#fff,#EEF2FF 70%)!important;color:#1B2A6B!important;font-weight:800!important;
 box-shadow:0 0 0 2px #fff,0 0 0 4px var(--c),0 8px 16px -8px var(--c)!important}
.aw-f.g-P .aw-av{background:radial-gradient(circle at 35% 30%,#fff,#DCFCE7 75%)!important}
.aw-f.g-HD .aw-av{background:radial-gradient(circle at 35% 30%,#fff,#FEF3C7 75%)!important}
.aw-f.g-L .aw-av{background:radial-gradient(circle at 35% 30%,#fff,#DBEAFE 75%)!important}
.aw-f.g-A .aw-av{background:radial-gradient(circle at 35% 30%,#fff,#FFE4E6 75%)!important}
.aw-f small{display:inline-block;margin-top:3px;padding:1px 7px;border-radius:999px;font-weight:700;font-variant-numeric:tabular-nums;background:color-mix(in srgb,var(--c) 12%,#fff);color:color-mix(in srgb,var(--c) 80%,#101828)!important}
.aw-f.late small{background:#FFE4E6;color:#BE123C!important}
.aw-f.g-NS small{background:#F1F5F9;color:#64748B!important}
.aw-f{transition:transform .2s cubic-bezier(.2,.8,.2,1)!important}.aw-f:hover{transform:translateY(-3px)!important}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>#main .eid{padding:4px 9px!important;margin:0!important}.aw-f small{white-space:nowrap;max-width:64px;overflow:hidden;text-overflow:ellipsis}</style>`);
/* 22 Dec (Darshan): Employee Master header row redesigned — deep navy band, gold labels, sticky while scrolling, rounded corners. */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{document.body.classList.toggle('empm',S.v==='people'&&S.ptab==='master')}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
body.empm #main table thead th{position:sticky;top:0;z-index:3;background:linear-gradient(180deg,#1B2A6B,#24408E)!important;color:#F7E7B4!important;font:800 11px Inter,system-ui,sans-serif!important;letter-spacing:.09em!important;text-transform:uppercase;padding:12px 12px!important;border:0!important;border-right:1px solid rgba(255,255,255,.08)!important;white-space:nowrap;box-shadow:inset 0 -2px 0 #C9A24B}
body.empm #main table thead th:first-child{border-top-left-radius:14px}body.empm #main table thead th:last-child{border-top-right-radius:14px;border-right:0!important}
body.empm #main table thead th.stk,body.empm #main table thead th.stk0{background:linear-gradient(180deg,#16225A,#1F3586)!important;z-index:4}
body.empm #main table thead th *{color:inherit!important}
body.empm #main table tbody tr:nth-child(even) td{background:#FAFBFF}
body.empm #main table tbody tr:hover td{background:#F3F6FF!important}
body.empm #main table tbody td{border-bottom:1px solid #EEF1F7!important}
</style>`);
/* 22 Dec (Darshan): Today — bigger ring, the status list is a quiet line under it (office cards carry the detail); "Team day" view = each person's day as a bar on 8am–8pm with the shift shaded. */
document.head.insertAdjacentHTML('beforeend',`<style>
.aw-ring{width:176px!important;height:176px!important}
.aw-side{gap:6px}.aw-mini-leg{display:flex;flex-wrap:wrap;gap:6px 14px}
.aw-mini-leg button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:#475467;padding:4px 8px;border-radius:9px;transition:transform .18s,background .18s,box-shadow .18s}
.aw-mini-leg i{width:9px;height:9px;border-radius:50%;background:var(--c)}.aw-mini-leg b{color:var(--c)}
.aw-mini-leg button:hover{transform:scale(1.06);background:color-mix(in srgb,var(--c) 9%,#fff);box-shadow:0 8px 18px -12px var(--c)}.aw-mini-leg button.on{background:color-mix(in srgb,var(--c) 12%,#fff);box-shadow:0 0 0 1px var(--c)}
.aw-clr{background:#FFF7ED!important;border-color:#FDBA74!important;color:#9A3412!important}
.aw>.td-room{grid-column:1/-1}
.td-room{background:#fff;border:1px solid #E6EAF0;border-radius:16px;overflow:hidden;box-shadow:0 14px 30px -26px rgba(27,42,107,.6);margin-bottom:10px}
.td-room header{display:grid;grid-template-columns:210px 1fr 120px;align-items:center;gap:12px;padding:9px 14px;background:linear-gradient(120deg,#1B2A6B,#3B4FB8);color:#fff}
.td-room header b{font-size:13.5px}.td-room header>span:nth-child(2){display:none}.td-room header b+span{display:inline}
.td-axis{position:relative;height:16px}.td-axis i{position:absolute;transform:translateX(-50%);font-style:normal;font-size:10.5px;color:#C7D2FE}.td-axis u{position:absolute;transform:translateX(-50%);text-decoration:none;font-size:10px;font-weight:800;color:#1B2A6B;background:#E9D8A6;border-radius:999px;padding:0 6px;top:-1px}
.td-tt{font-size:11px;color:#F7E7B4;font-weight:700;text-align:right}
.td-row{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:210px 1fr 120px;align-items:center;gap:12px;width:100%;padding:7px 14px;border-bottom:1px solid #F1F4F9;transition:background .15s}
.td-row:last-child{border-bottom:0}.td-row:hover{background:linear-gradient(90deg,#F7F9FF,#fff)}
.td-who{display:flex;align-items:center;gap:9px;min-width:0;transition:transform .2s cubic-bezier(.2,.8,.2,1)}.td-row:hover .td-who{transform:scale(1.05) translateX(3px)}
.td-who em{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:800;color:#1B2A6B;background:radial-gradient(circle at 35% 30%,#fff,color-mix(in srgb,var(--c) 22%,#fff));box-shadow:0 0 0 2px #fff,0 0 0 3.5px var(--c),0 6px 12px -8px var(--c)}
.td-row:hover .td-who em{box-shadow:0 0 0 2px #fff,0 0 0 3.5px var(--c),0 0 0 6px #E9D8A6,0 8px 16px -6px var(--c)}
.td-who b{display:block;font-size:13px;color:#101828;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.td-who small{display:block;font-size:11px;color:#98A2B3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.td-track{position:relative;height:22px;border-radius:999px;background:repeating-linear-gradient(90deg,#F3F5FA 0 calc(100%/12 - 1px),#E9EDF5 calc(100%/12 - 1px) calc(100%/12))}
.td-shift{position:absolute;top:3px;bottom:3px;border-radius:999px;background:rgba(36,64,142,.08);border:1px dashed rgba(36,64,142,.25)}
.td-bar{position:absolute;top:4px;bottom:4px;border-radius:999px;background:linear-gradient(90deg,color-mix(in srgb,var(--c) 70%,#fff),var(--c));box-shadow:0 4px 10px -4px var(--c);animation:tdGrow .7s cubic-bezier(.2,.8,.2,1) both;transform-origin:left}
.td-bar.late{background:linear-gradient(90deg,#FB7185,#E11D48)}
@keyframes tdGrow{from{transform:scaleX(0)}}
.td-live{position:absolute;right:-4px;top:50%;width:9px;height:9px;margin-top:-4.5px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px var(--c);animation:awDot 1.6s ease-in-out infinite}
.td-none{position:absolute;left:10px;top:50%;transform:translateY(-50%);font-size:11.5px;font-weight:600;color:color-mix(in srgb,var(--c) 75%,#475467)}
.td-t{font-size:12px;color:#475467;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.td-t b{color:#101828}.td-t b.bad{color:#E11D48}
@media(max-width:820px){.td-room header,.td-row{grid-template-columns:120px 1fr 74px;gap:8px;padding:7px 10px}.td-who small{display:none}.td-axis i:nth-child(even){display:none}}
</style>`);
/* 22 Dec (Darshan): only people in Employee Master → Active appear on HR pages (Today, attendance sheet, leave, payroll, org chart).
   "Inactive" is treated as Exited, so they sit only under Employee Master → All / Exited — this also stops old exited staff
   coming back after an update. Aman is not on the JDAC payroll / org chart. */
{const _le2=lvEmp;lvEmp=function(){const x=_le2.apply(this,arguments);if(x&&x.st==='Inactive'){x.st='Exited';x.login=x.login||'Closed'}if(x&&/^aman\b/i.test(String(x.n||'')))x.hrHide=1;if(x&&/^m(ee|i)tal\s+soni/i.test(String(x.n||''))){x.n='Meetal Soni';x.unit='Directors';x.hrHide=1}return x}}
function hrActive(){return (D.emp||[]).filter(e=>e.st==='Active'&&!e.hrHide&&!/^aman\b/i.test(String(e.n||''))&&e.unit!=='Directors')}
function withActive(fn){return function(){const all=D.emp,sv=window.save;let blocked=0;window.save=function(){blocked=1};D.emp=hrActive();try{return fn.apply(this,arguments)}finally{D.emp=all;window.save=sv;if(blocked)try{sv()}catch(x){}}}}
pPay=withActive(pPay);pToday=withActive(pToday);pAtt=withActive(pAtt);
/* org chart: active only, Mohin under Customer Success, Meetal Soni (Director) next to Darshan sir, larger chart */
{const fixMohin=()=>{const m=(D.emp||[]).find(x=>x.k==='mohin'||/^mohin\b/i.test(x.n||''));if(m&&(m.unit!=='Customer Success'||m.desig!=='Customer Success Executive')){m.unit='Customer Success';m.lead='neetu';m.desig='Customer Success Executive';try{save()}catch(x){}}};try{fixMohin()}catch(x){};{const _rm=render;render=function(){try{fixMohin()}catch(x){}return _rm.apply(this,arguments)}}
 const _po=pOrg;pOrg=withActive(function(){fixMohin();let html=_po.apply(this,arguments);
  html=html.replace(/(<div class="ochart"><ul><li>)(<button class="ocard"[\s\S]*?<\/button>)/,(m,a,b)=>`${a}<div class="odirs">${b}<button class="ocard" style="--oc:#C9A24B">${av('Meetal Soni')}<div><b>Meetal Soni</b><span>Director</span></div></button></div>`);
  return html.replace(/Every department reports to Darshan directly;/,'Every department reports to the Directors — Darshan sir and Meetal Soni;')});
 const _r=render;render=function(){const o=_r.apply(this,arguments);try{const c=document.querySelector('.ochart');if(c){setTimeout(()=>{const u=c.firstElementChild;if(u&&(+u.style.zoom||1)<.92)u.style.zoom=.92},30)}}catch(x){}return o};
 document.head.insertAdjacentHTML('beforeend',`<style>.ochart{overflow-x:auto;padding-bottom:10px}.odirs{display:inline-flex;gap:14px;align-items:center;padding:6px;border-radius:18px;background:linear-gradient(135deg,#FFFDF7,#F5F7FF);box-shadow:0 0 0 1px #E9D8A6}
 .ochart .ocard{transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s}.ochart .ocard:hover{transform:scale(1.06);box-shadow:0 16px 30px -18px rgba(27,42,107,.6)}</style>`)}
/* attendance sheet + payroll — navy/gold headers, zoom + shadow on names and day headers */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{const b=document.body;b.classList.remove('attsh');/* 22 Dec: Darshan wants the attendance sheet back as it was */b.classList.toggle('payv',S.v==='people'&&S.ptab==='pay')}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
body.attsh #main table thead th,body.payv #main table thead th{position:sticky;top:0;z-index:3;background:linear-gradient(180deg,#1B2A6B,#24408E)!important;color:#F7E7B4!important;font-weight:800!important;font-size:11px!important;letter-spacing:.06em;border:0!important;border-right:1px solid rgba(255,255,255,.08)!important;transition:transform .18s,box-shadow .18s;box-shadow:inset 0 -2px 0 #C9A24B}
body.attsh #main table thead th *,body.payv #main table thead th *{color:inherit!important}
body.attsh #main table thead th:hover,body.payv #main table thead th:hover{transform:scale(1.08);z-index:6;box-shadow:0 10px 20px -10px rgba(27,42,107,.8),inset 0 -2px 0 #C9A24B;border-radius:8px}
body.attsh #main table thead th:first-child,body.payv #main table thead th:first-child{border-top-left-radius:12px}body.attsh #main table thead th:last-child,body.payv #main table thead th:last-child{border-top-right-radius:12px}
body.attsh #main table tbody tr td:first-child,body.payv #main table tbody tr td:first-child{transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s;position:relative}
body.attsh #main table tbody tr:hover td:first-child,body.payv #main table tbody tr:hover td:first-child{transform:scale(1.04);box-shadow:0 10px 22px -14px rgba(27,42,107,.55);background:#fff!important;z-index:2}
body.attsh #main table tbody tr:nth-child(even) td,body.payv #main table tbody tr:nth-child(even) td{background:#FAFBFF}
body.attsh #main table tbody tr:hover td,body.payv #main table tbody tr:hover td{background:#F3F6FF}
body.payv #main .card,body.payv #main .kpi,body.payv #main .stat{transition:transform .2s,box-shadow .2s}body.payv #main .card:hover,body.payv #main .kpi:hover,body.payv #main .stat:hover{transform:translateY(-2px) scale(1.01);box-shadow:0 18px 34px -24px rgba(27,42,107,.55)}
</style>`);
/* 22 Dec (Darshan): LIVE CRM. Every change anyone makes to a lead (stage, notes, owner, tags, Company ↔ Employees, delete)
   goes to the server within ~2 seconds; Darshan sir and Nameera receive everyone's changes every few seconds, so Snehal's
   edits show on their screens without refreshing. The newest change to a lead wins. */
{const HK='jdac_crm_h',SK='jdac_crm_since';let H={};try{H=JSON.parse(localStorage.getItem(HK)||'{}')}catch(x){}
 const CS={since:localStorage.getItem(SK)||'',busy:0,t:0,boss:null,applying:0};
 const fnv=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(36)+s.length};
 const strip=c=>{const {unread,...r}=c;return r};
 const hashOf=c=>fnv(JSON.stringify(strip(c)));
 const actT=c=>{let m=0;const f=(d,t)=>{const v=Date.parse((d||'')+'T'+((t||'00:00').match(/\d{1,2}:\d{2}/)||['00:00'])[0]+':00+05:30');if(v>m)m=v};(c.log||[]).forEach(l=>f(l.at,l.tm));(c.ms||[]).forEach(x=>f(x.d,x.at));f(c.at);return m};
 const live=()=>typeof cmLive==='function'&&cmLive();
 const keep=()=>{try{localStorage.setItem(HK,JSON.stringify(H));localStorage.setItem(SK,CS.since)}catch(x){}};
 async function sync(){if(!live()||CS.busy||document.hidden&&CS.boss!==null||(typeof WAI!=='undefined'&&!WAI.ok))return;CS.busy=1;try{
   const up=[];for(const c of (D.wa||[])){if(c.id==null)continue;const k=String(c.id),hv=hashOf(c);if(H[k]===hv)continue;
    c.mt=H[k]===undefined?(c.mt||actT(c)||1):Date.now();const h2=hashOf(c);up.push({...strip(c),mt:c.mt});H[k]=h2}
   for(const r of (D.waTrash||[])){const c=r&&r.c;if(!c||c.id==null)continue;const k=String(c.id);if(H[k]==='del')continue;up.push({id:c.id,metaId:c.metaId,del:1,mt:Date.parse(r.at)||Date.now()});H[k]='del'}
   let first=true;do{const part=up.splice(0,300);const res=await lapi('POST','/api/crm/sync',{up:part,since:CS.since});CS.boss=!!res.boss;
    if(first&&res.rows&&res.rows.length){apply(res.rows)}CS.since=res.next||CS.since;first=false;if((res.more||res.rows&&res.rows.length>=400)&&!up.length){let more,k=0;do{more=await lapi('POST','/api/crm/sync',{up:[],since:CS.since});apply(more.rows||[]);CS.since=more.next||CS.since}while((more.more||(more.rows||[]).length>=400)&&++k<40)}}while(up.length);
   keep()}catch(x){/* offline — tries again shortly */}finally{CS.busy=0}}
 function apply(rows){let ch=0;D.wa=D.wa||[];const idx=new Map(D.wa.map((c,i)=>[String(c.id),i]));
  for(const r of rows){const k=String(r.id);const i=idx.get(k);const mine=i!=null?D.wa[i]:null;
   if(r.del){if(mine&&(mine.mt||0)<=(r.mt||0)){D.wa.splice(i,1);idx.clear();D.wa.forEach((c,j)=>idx.set(String(c.id),j));ch=1}H[k]='del';continue}
   if((D.waTrash||[]).some(t=>t&&t.c&&String(t.c.id)===k))continue;
   if(!mine){const n={...r};D.wa.unshift(n);idx.clear();D.wa.forEach((c,j)=>idx.set(String(c.id),j));H[k]=hashOf(n);ch=1;continue}
   if((r.mt||0)>(mine.mt||0)){const un=mine.unread;Object.keys(mine).forEach(f=>delete mine[f]);Object.assign(mine,r,{unread:un});H[k]=hashOf(mine);ch=1}}
  if(ch){CS.applying=1;try{save()}finally{CS.applying=0}keep();if(['crm','chat','home'].includes(S.v)&&!document.querySelector('#ov .sheet input:focus,#ov .sheet textarea:focus'))render()}}
 const _sv=save;save=function(){const o=_sv.apply(this,arguments);if(!CS.applying){clearTimeout(CS.t);CS.t=setTimeout(sync,1500)}return o};
 setInterval(()=>{if(!document.hidden)sync()},8000);setTimeout(sync,4000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
 window.crmSyncNow=sync}
/* 22 Dec (Darshan): Dashboard tiles show you what you clicked — "tasks due today", "overdue", "done today", "new leads today",
   "people in": the page opens and those tasks / leads / people flash twice with a gold glow (first one scrolled into view). */
{const HL={sel:'',until:0,scrolled:0};const paintHL=()=>{if(!HL.sel||Date.now()>HL.until)return;const L=[...document.querySelectorAll(HL.sel)];L.forEach(el=>{if(el.classList.contains('hlflash'))return;el.classList.add('hlflash');const left=Math.max(300,HL.until-Date.now());try{el.animate([{outlineColor:'rgba(201,162,75,0)',boxShadow:'0 0 0 0 rgba(201,162,75,0)',transform:'scale(1)'},{outlineColor:'rgba(201,162,75,1)',boxShadow:'0 0 26px 6px rgba(201,162,75,.6)',transform:'scale(1.02)'},{outlineColor:'rgba(201,162,75,0)',boxShadow:'0 0 0 0 rgba(201,162,75,0)',transform:'scale(1)'}],{duration:Math.min(1250,left/2),iterations:2,easing:'ease-in-out'})}catch(x){}});
  if(L[0]&&!HL.scrolled){HL.scrolled=1;try{L[0].scrollIntoView({block:'center',behavior:'smooth'})}catch(x){}}};
 const flash=sel=>{HL.sel=sel;HL.until=Date.now()+2700;HL.scrolled=0;[60,300,700,1200].forEach(t=>setTimeout(paintHL,t));setTimeout(()=>document.querySelectorAll('.hlflash').forEach(e=>e.classList.remove('hlflash')),2800)};
 {const _rh=render;render=function(){const o=_rh.apply(this,arguments);try{paintHL()}catch(x){}return o}}
 const tSel=ids=>ids.map(id=>`#main [data-id="${CSS.escape(String(id))}"]`).join(',');
 document.addEventListener('click',ev=>{const e=ev.target.closest&&ev.target.closest('[data-a="d7Go"]');if(!e||!e.closest('.d7strip'))return;setTimeout(()=>hl(e),0)},true);
 const hl=function(e){HL.sel='';document.querySelectorAll('.hlflash').forEach(x=>x.classList.remove('hlflash'));const v=e.dataset.v,f=e.dataset.f||'',lab=(e.textContent||'').toLowerCase();try{
  if(v==='tasks'){const T=(D.tasks||[]).filter(t=>t.st!=='Done');const ids=(f==='late'?T.filter(t=>typeof d7Late==='function'&&d7Late(t)):/done/.test(lab)?(D.tasks||[]).filter(t=>typeof d7DoneOn==='function'&&d7DoneOn(t,TODAY)):T.filter(t=>t.due===TODAY)).map(t=>t.id);if(ids.length)flash(tSel(ids.slice(0,60)))}
  else if(v==='crm'){const ids=(D.wa||[]).filter(c=>String(c.created||c.at||'').slice(0,10)===TODAY).map(c=>c.id);if(ids.length)flash(ids.slice(0,60).map(id=>`#main [data-cid="${CSS.escape(String(id))}"]`).join(','))}
  else if(v==='people'){S.ptab='today';S.adF='all';render();flash('#main .td-row.g-P,#main .td-row.g-HD,#main .aw-f.g-P,#main .aw-f.g-HD')}}catch(x){}};
 /* "done today" tile gets a click too */
 const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(S.v==='home')document.querySelectorAll('#main .d7strip > *:not([data-a])').forEach(el=>{if(/done today/i.test(el.textContent||'')){el.setAttribute('data-a','d7Go');el.setAttribute('data-v','tasks');el.setAttribute('data-f','done');el.style.cursor='pointer'}})}catch(x){}return o};
 document.head.insertAdjacentHTML('beforeend',`<style>.hlflash{outline:2.5px solid transparent;outline-offset:2px;border-radius:12px}</style>`)}

/* 24 Dec (Darshan): Today page — office board (Pune HO / Camp / Goa side by side, people as tiles, not a list) */
document.head.insertAdjacentHTML('beforeend',`<style>
.aw>.ob-grid{grid-column:1/-1;width:100%}
.ob-grid{display:grid;align-items:start;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;margin-top:10px}
.ob-card{background:#fff;border:1px solid #E5E7EB;border-radius:18px;overflow:hidden;box-shadow:0 6px 22px rgba(22,34,90,.08);transition:transform .2s,box-shadow .2s}
.ob-card:hover{transform:translateY(-3px);box-shadow:0 14px 34px rgba(22,34,90,.16)}
.ob-card>header{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:linear-gradient(135deg,#16225A,#2B3C8F);color:#fff}
.ob-card>header b{display:block;font-size:17px;letter-spacing:.2px}.ob-card>header span{font-size:12px;color:#C7D2FE}.ob-card>header span i{color:#FCA5A5;font-style:normal;font-weight:700}
.ob-ring{width:52px;height:52px}.ob-ring text{fill:#fff;font-size:10.5px;font-weight:800}
.ob-g{padding:10px 14px 4px}.ob-g+.ob-g{border-top:1px dashed #E5E7EB}
.ob-g h4{margin:0 0 8px;font-size:11.5px;text-transform:uppercase;letter-spacing:.6px;color:#64748B;display:flex;align-items:center;gap:6px}.ob-g h4 em{font-style:normal;background:#F1F5F9;border-radius:99px;padding:1px 8px;color:#0F172A}
.ob-ps{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:8px;padding-bottom:8px}
.ob-p{display:flex;align-items:center;gap:8px;padding:7px 9px;border-radius:12px;border:1px solid color-mix(in srgb,var(--c) 30%,#fff);background:color-mix(in srgb,var(--c) 8%,#fff);cursor:pointer;text-align:left;transition:transform .15s,box-shadow .15s;min-width:0}
.ob-p:hover{transform:scale(1.05);box-shadow:0 8px 18px color-mix(in srgb,var(--c) 30%,transparent);z-index:2}
.ob-av{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-size:11.5px;font-weight:800;color:#fff;background:linear-gradient(135deg,color-mix(in srgb,var(--c) 70%,#fff),var(--c));box-shadow:0 0 0 2px #fff,0 0 0 3.5px color-mix(in srgb,var(--c) 45%,transparent)}
.ob-p.late .ob-av{box-shadow:0 0 0 2px #fff,0 0 0 3.5px #E11D48}
.ob-tx{min-width:0;display:flex;flex-direction:column}.ob-tx b{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#0F172A}.ob-tx small{font-size:11px;color:#64748B;white-space:nowrap}
.ob-g.lt .ob-tx small{color:#BE123C;font-weight:700}.ob-g.ns .ob-p{opacity:.8}
</style>`);

/* 24 Dec: hero — use the empty middle for a per-office summary; tighter height */
document.head.insertAdjacentHTML('beforeend',`<style>
.aw-hero{padding:8px 16px!important}
.aw-side{flex:1;min-width:0;gap:10px!important}
.aw-offs{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.aw-off{background:linear-gradient(180deg,#F8FAFF,#EEF2FF);border:1px solid #E0E7FF;border-radius:14px;padding:10px 12px;transition:transform .15s,box-shadow .15s}
.aw-off:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(22,34,90,.12)}
.aw-off-h{display:flex;justify-content:space-between;align-items:baseline;gap:6px}.aw-off-h b{font-size:13.5px;color:#16225A}.aw-off-h span{font-size:12px;color:#64748B}.aw-off-h strong{font-size:17px;color:#059669}
.aw-off-bar{display:block;height:6px;border-radius:9px;background:#E2E8F0;margin:7px 0 6px;overflow:hidden}.aw-off-bar em{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#34D399,#059669)}
.aw-off small{display:flex;flex-wrap:wrap;gap:4px}.aw-off small u{text-decoration:none;font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:99px;background:#F1F5F9;color:#475569}.aw-off small u.lt{background:#FFE4E6;color:#BE123C}.aw-off small u.ok{background:#D1FAE5;color:#047857}
.aw-mini-leg{font-size:12px}
</style>`);
/* 24 Dec (Darshan): Employee Master — elegant date tile; Org chart as "team pods" (not a flow chart); Login credentials redesigned */
document.head.insertAdjacentHTML('beforeend',`<style>
.hrdate{background:linear-gradient(135deg,rgba(255,255,255,.14),rgba(255,255,255,.04))!important;border:1px solid rgba(233,216,166,.45)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 6px 18px rgba(0,0,0,.18)}
.hrdate em{background:#fff!important;color:#16225A!important;box-shadow:0 4px 12px rgba(0,0,0,.25);overflow:hidden;position:relative;justify-content:flex-end!important;padding-bottom:4px}
.hrdate em small{position:absolute;top:0;left:0;right:0;background:linear-gradient(90deg,#16225A,#2B3C8F);color:#E9C46A;text-align:center;padding:2px 0;font-size:8.5px!important}
.hrdate em b{font-family:'Playfair Display',Georgia,serif;font-size:19px!important;color:#16225A}
.hrdate span b{color:#F7E7B4}
</style>`);
/* 24 Dec (Darshan): Krisam is spelt with a K and sits in IT with Nayan */
function orgKris(L){const ny=L.find(e=>/^nayan\b/i.test(e.n||''));return L.map(e=>/^(kris|chris)/i.test(e.n||'')?Object.assign({},e,{n:'Krisam'+String(e.n).replace(/^\S+/,''),unit:ny?ny.unit:e.unit}):e)}
{const _prevOrg=pOrg;
 const build=function(){const A0=orgKris((D.emp||[]).filter(e=>e.st==='Active')),DC=Object.fromEntries(typeof DEPTS!=='undefined'?DEPTS:[]),LBL=typeof ORG_LBL!=='undefined'?ORG_LBL:{};
  const ICON={'Operations':'⚙️','Customer Success':'🎧','Marketing':'📈','Accounts':'<i class="rs">₹</i>','Warehouse · Pune':'📦','Goa Team':'🍫','HR':'🧑‍💼'};
  const ORD=['nameera','snehalb','omadsul','mohin','neetu','balaji','imran','omparvate','swapnil','himanshu','zubair','shubham','abrar','mustafa','samadhan','atmaram','yogesh','snehalz'],rk=e=>{const i=ORD.indexOf(e.k);return i<0?99:i};
  const ini=n=>String(n||'?').split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const by={};A0.forEach(e=>{const u=e.unit||'Team';(by[u]=by[u]||[]).push(e)});
  const order=Object.keys(DC);const units=Object.keys(by).sort((a,b)=>{const i=order.indexOf(a),j=order.indexOf(b);return (i<0?99:i)-(j<0?99:j)||by[b].length-by[a].length});
  const offices=[...new Set(A0.map(e=>e.city).filter(Boolean))];
  const dir=(n,r)=>`<div class="og-dir"><span class="og-dav">${ini(n)}</span><div><b>${h(n)}</b><small>${r}</small></div></div>`;
  {const ny=A0.find(e=>/^nayan\b/i.test(e.n||''));if(ny&&!A0.some(e=>/^(kris|chris)/i.test(e.n||''))){const u=ny.unit||'Team';(by[u]=by[u]||[]).push({n:'Krisam',desig:'Founder · XENMAG (IT)',id:'XENMAG',k:'krishna'})}}
  const pod=u=>{const L=by[u].sort((a,b)=>rk(a)-rk(b)||String(a.id).localeCompare(String(b.id))),c=u==='Goa Team'?'#D6246E':u==='HR'?'#6B2577':u==='Customer Success'?'#1E3A8A':(DC[u]||'#334155'),noLead=u==='Customer Success',lead=noLead?null:L[0],rest=noLead?L:L.slice(1);
   return `<section class="og-pod" style="--oc:${c}"><header><span class="og-ic">${ICON[u]||'👥'}</span><div><b>${h(LBL[u]||u)}</b><small>${L.length} ${L.length===1?'person':'people'}</small></div></header>
    ${lead?`<button class="og-lead" data-a="empView" data-id="${h(lead.id)}"><span class="og-av big">${ini(lead.n)}</span><div><em>Team lead</em><b>${h(lead.n)}</b><small>${h(lead.desig||'')}</small></div><code>${h(lead.id)}</code></button>`:''}
    ${rest.length?`<div class="og-mem">${rest.map(e=>`<button class="og-m" data-a="empView" data-id="${h(e.id)}" title="${h(e.n)} · ${h(e.desig||'')} · ${h(e.id)}"><span class="og-av">${ini(e.n)}</span><span class="og-mt"><b>${h(String(e.n).split(' ').slice(0,2).join(' '))}</b><small>${h(e.desig||'')}</small></span></button>`).join('')}</div>`:''}</section>`};
  return `<div class="og"><div class="og-hero"><div class="og-hl"><small>JDAC · Leadership</small><h3>Directors</h3><p>Every team below reports to the Directors.</p></div><div class="og-dirs">${dir('Darshan Soni','Managing Director')}${dir('Meetal Soni','Director')}</div>
   <div class="og-stats"><span><b>${A0.length}</b>people</span><span><b>${units.length}</b>teams</span><span><b>${offices.length||1}</b>offices</span></div></div>
   <div class="og-grid">${units.map(pod).join('')}</div><p class="og-note">Tap anyone to open their profile. Change someone's team with ✎ in the employee list.</p></div>`};
 pOrg=function(){try{_prevOrg.apply(this,arguments)}catch(x){}return withActive(build)()};
 document.head.insertAdjacentHTML('beforeend',`<style>
 .og{display:flex;flex-direction:column;gap:16px}
 .og-hero{display:flex;align-items:center;gap:22px;flex-wrap:wrap;padding:20px 24px;border-radius:22px;background:radial-gradient(120% 140% at 0% 0%,#2B3C8F 0%,#16225A 55%,#0E1640 100%);color:#fff;box-shadow:0 18px 40px -18px rgba(22,34,90,.7);position:relative;overflow:hidden}
 .og-hero:after{content:'';position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,rgba(233,196,106,.25),transparent 70%)}
 .og-hl small{font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:#E9C46A;font-weight:800}.og-hl h3{margin:2px 0;font-family:'Playfair Display',Georgia,serif;font-size:26px;font-style:italic}.og-hl p{margin:0;font-size:12.5px;color:#C7D2FE}
 .og-dirs{display:flex;gap:12px;flex-wrap:wrap}
 .og-dir{display:flex;align-items:center;gap:10px;padding:10px 16px 10px 10px;border-radius:16px;background:rgba(255,255,255,.08);border:1px solid rgba(233,216,166,.35);backdrop-filter:blur(6px);transition:transform .2s,box-shadow .2s}.og-dir:hover{transform:translateY(-3px) scale(1.03);box-shadow:0 14px 28px rgba(0,0,0,.35)}
 .og-dav{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-weight:800;color:#16225A;background:linear-gradient(135deg,#F7E7B4,#C9A24B);box-shadow:0 0 0 3px rgba(233,196,106,.35)}
 .og-dir b{display:block;font-size:15px}.og-dir small{font-size:11.5px;color:#E9D8A6}
 .og-stats{margin-left:auto;display:flex;gap:10px;z-index:1}.og-stats span{display:flex;flex-direction:column;align-items:center;min-width:70px;padding:8px 10px;border-radius:14px;background:rgba(255,255,255,.07);font-size:11px;color:#C7D2FE}.og-stats b{font-size:22px;color:#fff;line-height:1.1}
 .og-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:16px;align-items:start}
 .og-pod{background:#fff;border-radius:20px;border:1px solid #E5E7EB;box-shadow:0 8px 24px -12px rgba(15,23,42,.18);overflow:hidden;transition:transform .2s,box-shadow .2s;border-top:4px solid var(--oc)}
 .og-pod:hover{transform:translateY(-4px);box-shadow:0 22px 40px -18px color-mix(in srgb,var(--oc) 55%,transparent)}
 .og-pod header{display:flex;align-items:center;gap:10px;padding:14px 16px 8px}.og-ic{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;font-size:18px;background:color-mix(in srgb,var(--oc) 12%,#fff)}
 .og-pod header b{display:block;font-size:15.5px;color:#0F172A}.og-pod header small{font-size:11.5px;color:#64748B}
 .og-lead{display:flex;align-items:center;gap:12px;width:calc(100% - 24px);margin:4px 12px 10px;padding:10px 12px;border-radius:16px;border:0;cursor:pointer;text-align:left;background:linear-gradient(135deg,color-mix(in srgb,var(--oc) 14%,#fff),color-mix(in srgb,var(--oc) 4%,#fff));transition:transform .18s,box-shadow .18s}
 .og-lead:hover{transform:scale(1.03);box-shadow:0 12px 24px -12px color-mix(in srgb,var(--oc) 60%,transparent)}
 .og-lead em{display:block;font-style:normal;font-size:9.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--oc)}.og-lead b{display:block;font-size:14.5px;color:#0F172A}.og-lead small{font-size:11.5px;color:#475569}
 .og-lead code{margin-left:auto;font-size:10.5px;padding:3px 7px;border-radius:8px;background:#fff;color:var(--oc);font-weight:800;box-shadow:0 0 0 1px color-mix(in srgb,var(--oc) 25%,#fff)}
 .og-av{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-size:11.5px;font-weight:800;color:#fff;background:linear-gradient(135deg,color-mix(in srgb,var(--oc) 65%,#fff),var(--oc));box-shadow:0 0 0 2px #fff,0 0 0 3.5px color-mix(in srgb,var(--oc) 35%,transparent)}.og-av.big{width:44px;height:44px;font-size:14px}
 .og-mem{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;padding:0 12px 14px}
 .og-m{display:flex;align-items:center;gap:8px;padding:7px 9px;border-radius:12px;border:1px solid #EEF2F7;background:#FAFBFD;cursor:pointer;text-align:left;min-width:0;transition:transform .15s,box-shadow .15s,background .15s}
 .og-m:hover{transform:scale(1.06);background:#fff;box-shadow:0 10px 20px -10px color-mix(in srgb,var(--oc) 55%,transparent);z-index:2}
 .og-mt{display:flex;flex-direction:column;min-width:0}.og-mt b{font-size:12.5px;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.og-mt small{font-size:10.5px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .og-note{margin:0;font-size:12px;color:#64748B}
 @media(max-width:640px){.og-stats{margin-left:0}.og-mem{grid-template-columns:1fr}}
 </style>`)}
{const _pl=pLogin;pLogin=function(){return `<div class="lcv">${_pl.apply(this,arguments)}</div>`};
 document.head.insertAdjacentHTML('beforeend',`<style>
 .lcv .xsheet{border-radius:18px;overflow:hidden;box-shadow:0 10px 30px -14px rgba(22,34,90,.35);border:1px solid #E0E7FF}
 .lcv table{border-collapse:separate;border-spacing:0;width:100%}
 .lcv thead th{background:linear-gradient(135deg,#16225A,#2B3C8F)!important;color:#F7E7B4!important;font-size:11px!important;letter-spacing:.1em;text-transform:uppercase;font-weight:800!important;padding:13px 14px!important;border:0!important;box-shadow:inset 0 -3px 0 #C9A24B}
 .lcv thead th:first-child{border-top-left-radius:18px}.lcv thead th:last-child{border-top-right-radius:18px}
 .lcv tbody tr{transition:transform .18s,box-shadow .18s,background .18s;position:relative}
 .lcv tbody tr:nth-child(even) td{background:#F8FAFF}
 .lcv tbody tr:hover{transform:scale(1.012);box-shadow:0 12px 26px -12px rgba(22,34,90,.45);z-index:2}
 .lcv tbody tr:hover td{background:#fff!important}
 .lcv tbody td{padding:10px 14px!important;border-bottom:1px solid #EEF2F7!important;transition:background .18s}
 .lcv td.stk b{display:block;font-size:14px;color:#16225A;transition:transform .18s}.lcv td.stk span{font-size:11.5px;color:#64748B}
 .lcv tbody tr:hover td.stk b{transform:translateX(3px);color:#2B3C8F}
 .lcv code.jwid{display:inline-block;padding:4px 9px;border-radius:9px;background:linear-gradient(135deg,#EEF2FF,#E0E7FF);color:#16225A;font-weight:800;letter-spacing:.03em;border:1px solid #C7D2FE;transition:transform .18s,box-shadow .18s}
 .lcv tbody tr:hover code.jwid{transform:scale(1.08);box-shadow:0 6px 14px -6px rgba(43,60,143,.55)}
 .lcv td:nth-child(3) code.jwid{background:linear-gradient(135deg,#FFFBEB,#FDF3D0);border-color:#E9D8A6;color:#7A5B12}
 .lcv .btn.sm{transition:transform .15s,box-shadow .15s}.lcv .btn.sm:hover{transform:translateY(-2px) scale(1.04);box-shadow:0 8px 16px -8px rgba(22,34,90,.5)}
 </style>`)}
/* 24 Dec (Darshan): attendance sheet — only the header row redesigned (navy/gold, coloured P/HD/L/A/Pay days, zoom + shadow on hover) */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{document.body.classList.toggle('atthd',S.v==='people'&&S.ptab==='att'&&S.av!=='day');
  if(document.body.classList.contains('atthd'))document.querySelectorAll('#main table thead th').forEach(th=>{const t=th.textContent.trim().toUpperCase();const k=t==='P'?'p':t==='HD'||t==='H'?'hd':t==='L'?'l':t==='A'?'a':/PAY/.test(t)?'pay':/SUN/.test(t)?'sun':'';if(k)th.setAttribute('data-hk',k)})}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
body.atthd #main table thead th{position:sticky;top:0;z-index:3;background:linear-gradient(180deg,#1B2A6B,#24408E)!important;color:#F7E7B4!important;font-weight:800!important;font-size:11px!important;letter-spacing:.05em;border:0!important;border-right:1px solid rgba(255,255,255,.08)!important;box-shadow:inset 0 -3px 0 #C9A24B;transition:transform .18s,box-shadow .18s,background .18s;cursor:default}
body.atthd #main table thead th:first-child{border-top-left-radius:14px}body.atthd #main table thead th:last-child{border-top-right-radius:14px}
body.atthd #main table thead th:hover{transform:scale(1.12);z-index:5;background:linear-gradient(180deg,#2B3C8F,#3A50B0)!important;box-shadow:0 10px 22px -8px rgba(22,34,90,.7),inset 0 -3px 0 #E9C46A}
body.atthd #main table thead th[data-hk=sun]{color:#FCA5A5!important}
body.atthd #main table thead th[data-hk=p]{background:linear-gradient(180deg,#047857,#10B981)!important;color:#fff!important}
body.atthd #main table thead th[data-hk=hd]{background:linear-gradient(180deg,#B45309,#F59E0B)!important;color:#fff!important}
body.atthd #main table thead th[data-hk=l]{background:linear-gradient(180deg,#1D4ED8,#60A5FA)!important;color:#fff!important}
body.atthd #main table thead th[data-hk=a]{background:linear-gradient(180deg,#BE123C,#FB7185)!important;color:#fff!important}
body.atthd #main table thead th[data-hk=pay]{background:linear-gradient(180deg,#8A6A1E,#C9A24B)!important;color:#fff!important}
</style>`);
/* 24 Dec (Darshan): Org chart "Orbit" — Directors at the centre, each team a planet, its people as moons. Teams view kept as a switch. */
{const _podOrg=pOrg;
 const orbit=function(){const A0=orgKris((D.emp||[]).filter(e=>e.st==='Active')),DC=Object.fromEntries(typeof DEPTS!=='undefined'?DEPTS:[]),LBL=typeof ORG_LBL!=='undefined'?ORG_LBL:{};
  const ICON={'Operations':'⚙️','Customer Success':'🎧','Marketing':'📈','Accounts':'<i class="rs">₹</i>','Warehouse · Pune':'📦','Goa Team':'🍫','HR':'🧑‍💼'};
  const ORD=['nameera','snehalb','omadsul','mohin','neetu','balaji','imran','omparvate','swapnil','himanshu','zubair','shubham','abrar','mustafa','samadhan','atmaram','yogesh','snehalz'],rk=e=>{const i=ORD.indexOf(e.k);return i<0?99:i};
  const ini=n=>String(n||'?').split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const by={};A0.forEach(e=>{const u=e.unit||'Team';(by[u]=by[u]||[]).push(e)});
  /* IT: Krisam (XENMAG founder) sits with Nayan */
  {const ny=A0.find(e=>/^nayan\b/i.test(e.n||''));const itU=ny?(ny.unit||'Team'):Object.keys(by).find(u=>/\bIT\b|tech/i.test(u));
   if(!A0.some(e=>/^(kris|chris)/i.test(e.n||''))){const u=itU||'IT Tech';(by[u]=by[u]||[]).push({n:'Krisam',desig:'Founder · XENMAG (IT)',id:'XENMAG',k:'krishna',virt:1})}}
  const isIT=u=>/\bIT\b|tech/i.test(u)||(by[u]||[]).some(e=>/^(nayan|kris)/i.test(e.n||''));
  const keys=Object.keys(by),pick=f=>keys.filter(f);
  const top=pick(u=>u==='HR'),bot=pick(u=>u==='Accounts'),
   right=[...pick(u=>u==='Customer Success'),...pick(u=>u==='Marketing'),...pick(u=>!['HR','Accounts','Customer Success','Marketing'].includes(u)&&isIT(u))],
   left=keys.filter(u=>!top.includes(u)&&!bot.includes(u)&&!right.includes(u));
  const ang={};top.forEach(u=>ang[u]=-90);bot.forEach(u=>ang[u]=90);right.forEach((u,i)=>ang[u]=-90+180*(i+1)/(right.length+1));left.forEach((u,i)=>ang[u]=90+180*(i+1)/(left.length+1));
  const units=[...top,...right,...bot,...left];
  const W=1100,H=720,cx=550,cy=362,rx=318,ry=162,P=(x,y)=>`left:${(x/W*100).toFixed(2)}%;top:${(y/H*100).toFixed(2)}%`;
  let lines='',nodes='';
  units.forEach((u,i)=>{const a=ang[u]*Math.PI/180,tx=cx+rx*Math.cos(a),ty=cy+ry*Math.sin(a),c=u==='Goa Team'?'#D6246E':u==='HR'?'#6B2577':u==='Customer Success'?'#1E3A8A':(DC[u]||'#334155'),br=u==='Goa Team'?' br-gb':u==='HR'?' br-hr':u==='Customer Success'?' br-log':'';
   const L=by[u].sort((p,q)=>rk(p)-rk(q)||String(p.id).localeCompare(String(q.id)));
   lines+=`<path class="orb-ln" d="M${cx},${cy} Q${(cx+tx)/2+(ty-cy)*.18},${(cy+ty)/2-(tx-cx)*.18} ${tx},${ty}" stroke="${c}"/>`;
   const m=L.length,step=Math.min(48,200/Math.max(1,m-1))*Math.PI/180,r=m===1?120:112;
   const vert=false;const moons=L.map((e,j)=>{const b=vert?(j%2?Math.PI:0)+(j%2?1:-1)*Math.sign(Math.sin(a))*(0.35+Math.floor(j/2)*0.55)*(m===1?0.6:1):a+(j-(m-1)/2)*step,mx=tx+r*1.42*Math.cos(b),my=Math.max(48,Math.min(H-44,ty+r*1.02*Math.sin(b)));lines+=`<line class="orb-ml" x1="${tx}" y1="${ty}" x2="${mx}" y2="${my}" stroke="${c}"/>`;
    const ld=j===0&&u!=='Customer Success'&&!e.virt;
    return `<button class="orb-m${ld?' lead':''}" ${e.virt?'':`data-a="empView" data-id="${h(e.id)}"`} data-t="${h(u)}" style="${P(mx,my)};--oc:${c};--d:${(i*0.15+j*0.07).toFixed(2)}s"><span class="orb-av">${ini(e.n)}${ld?'<i>👑</i>':''}</span>${ld?'<u class="orb-lt">Team lead</u>':''}<b>${h(typeof awNm==='function'?awNm(e):String(e.n).split(' ')[0])}</b><small>${h(e.desig||'')}</small><em>${h(e.id)}</em></button>`}).join('');
   const wm='',/* 24 Dec: Darshan — no watermarks on the org chart */nm=u==='HR'?'HR &amp; Admin':h(LBL[u]||u);
   nodes+=`<div class="orb-t${br}${wm?' wm wm-'+wm:''}" data-t="${h(u)}" style="${P(tx,ty)};--oc:${c};--d:${(i*0.15).toFixed(2)}s">${wm?'':`<span>${ICON[u]||'👥'}</span>`}<b>${nm}</b><small>${m}</small></div>${moons}`});
  const offices=[...new Set(A0.map(e=>e.city).filter(Boolean))];
  return `<div class="orb-wrap"><div class="orb-top"><div class="orb-sw"><button class="on" data-a="orgV" data-v="orbit">🪐 Orbit</button><button data-a="orgV" data-v="pods">▦ Teams</button></div><div class="orb-st"><span><b>${A0.length}</b> people</span><span><b>${units.length}</b> teams</span><span><b>${offices.length||1}</b> offices</span></div></div>
   <div class="orb"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><radialGradient id="orbG"><stop offset="0" stop-color="#E9C46A" stop-opacity=".35"/><stop offset="1" stop-color="#E9C46A" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" class="orb-ring"/><ellipse cx="${cx}" cy="${cy}" rx="${rx*.55}" ry="${ry*.55}" class="orb-ring r2"/><circle cx="${cx}" cy="${cy}" r="150" fill="url(#orbG)"/>${lines}</svg>
    <div class="orb-sun" style="${P(cx,cy)}"><small>Directors</small><div class="orb-dirs"><span title="Darshan Soni · Managing Director"><i>DS</i><b>Darshan Soni</b><u class="orb-own">Managing Director</u></span><span title="Meetal Soni · Director"><i>MS</i><b>Meetal Soni</b><u class="orb-own">Director</u></span></div></div>
    ${nodes}</div><p class="og-note">👑 = team lead. Hover a team to light it up; tap anyone to open their profile.</p></div>`};
 pOrg=function(){if((S.orgV||'orbit')==='pods'||isMob())return _podOrg.apply(this,arguments).replace('<div class="og">','<div class="og"><div class="orb-top"><div class="orb-sw"><button data-a="orgV" data-v="orbit">🪐 Orbit</button><button class="on" data-a="orgV" data-v="pods">▦ Teams</button></div></div>');try{_podOrg.apply(this,arguments)}catch(x){}return withActive(orbit)()};
 A.orgV=e=>{S.orgV=e.dataset.v;render()};
 document.addEventListener('mouseover',ev=>{const t=ev.target.closest&&ev.target.closest('.orb-t,.orb-m');const o=document.querySelector('.orb');if(!o)return;o.querySelectorAll('.hot').forEach(x=>x.classList.remove('hot'));if(t){o.classList.add('dim');o.querySelectorAll(`[data-t="${CSS.escape(t.dataset.t)}"]`).forEach(x=>x.classList.add('hot'))}else o.classList.remove('dim')});
 document.head.insertAdjacentHTML('beforeend',`<style>
 .orb-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
 .orb-sw{display:inline-flex;padding:4px;border-radius:12px;background:#EEF2FF;gap:4px}.orb-sw button{border:0;background:none;padding:7px 14px;border-radius:9px;font-weight:700;color:#475569;cursor:pointer}.orb-sw button.on{background:linear-gradient(135deg,#16225A,#2B3C8F);color:#F7E7B4;box-shadow:0 6px 14px -6px rgba(22,34,90,.6)}
 .orb-st{display:flex;gap:8px}.orb-st span{padding:6px 12px;border-radius:99px;background:#fff;border:1px solid #E0E7FF;font-size:12px;color:#64748B}.orb-st b{color:#16225A;font-size:15px}
 .orb{position:relative;width:100%;aspect-ratio:1100/720;max-height:calc(100vh - 230px);min-height:560px;border-radius:26px;overflow:hidden;background:radial-gradient(90% 90% at 50% 50%,#1E2B6E 0%,#121B4A 55%,#0A1033 100%);box-shadow:0 24px 60px -24px rgba(10,16,51,.8),inset 0 0 0 1px rgba(233,196,106,.18)}
 .orb:before{content:'';position:absolute;inset:0;background-image:radial-gradient(1px 1px at 12% 18%,#fff8,transparent),radial-gradient(1px 1px at 82% 22%,#fff6,transparent),radial-gradient(1.5px 1.5px at 66% 78%,#fff7,transparent),radial-gradient(1px 1px at 28% 84%,#fff5,transparent),radial-gradient(1px 1px at 92% 64%,#fff6,transparent),radial-gradient(1px 1px at 6% 56%,#fff5,transparent),radial-gradient(1.2px 1.2px at 44% 8%,#fff6,transparent);pointer-events:none}
 .orb svg{position:absolute;inset:0;width:100%;height:100%}
 .orb-ring{fill:none;stroke:rgba(233,196,106,.22);stroke-width:1.2;stroke-dasharray:4 7}.orb-ring.r2{stroke:rgba(199,210,254,.14)}
 .orb-ln{fill:none;stroke-width:2;opacity:.55;stroke-dasharray:6 8;animation:orbFlow 3s linear infinite}.orb-ml{stroke-width:1.2;opacity:.35}
 @keyframes orbFlow{to{stroke-dashoffset:-56}}
 .orb-sun,.orb-t,.orb-m{position:absolute;transform:translate(-50%,-50%)}
 .orb-sun{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 18px;border-radius:24px;background:linear-gradient(160deg,rgba(255,255,255,.14),rgba(255,255,255,.04));border:1px solid rgba(233,196,106,.5);backdrop-filter:blur(8px);box-shadow:0 0 60px rgba(233,196,106,.25)}
 .orb-sun>small{font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:#E9C46A;font-weight:800}
 .orb-dirs{display:flex;gap:14px}.orb-dirs span{display:flex;flex-direction:column;align-items:center;gap:5px}.orb-dirs i{font-style:normal;width:56px;height:56px;border-radius:50%;display:grid;place-items:center;font-weight:900;color:#16225A;background:linear-gradient(135deg,#FFF3C4,#C9A24B);box-shadow:0 0 0 3px rgba(233,196,106,.35),0 0 26px rgba(233,196,106,.55);animation:orbPulse 3.2s ease-in-out infinite}
 .orb-dirs b{font-size:12.5px;color:#fff;font-family:'Playfair Display',Georgia,serif;font-style:italic}
 @keyframes orbPulse{50%{box-shadow:0 0 0 6px rgba(233,196,106,.15),0 0 40px rgba(233,196,106,.7)}}
 .orb-t{display:flex;flex-direction:column;align-items:center;justify-content:center;width:96px;height:96px;border-radius:50%;background:radial-gradient(circle at 30% 25%,color-mix(in srgb,var(--oc) 45%,#fff),var(--oc) 70%);color:#fff;box-shadow:0 0 0 5px color-mix(in srgb,var(--oc) 30%,transparent),0 14px 34px -10px var(--oc);animation:orbIn .6s cubic-bezier(.2,.9,.3,1.3) both;animation-delay:var(--d);transition:transform .25s,box-shadow .25s;z-index:2}
 .orb-t span{font-size:22px;line-height:1}.orb-t b{font-size:12.5px;margin-top:3px;text-align:center;line-height:1.1}.orb-t small{position:absolute;top:-4px;right:-2px;background:#fff;color:var(--oc);font-weight:900;font-size:11px;border-radius:99px;padding:2px 7px;box-shadow:0 4px 10px rgba(0,0,0,.3)}
 .orb-m{display:flex;flex-direction:column;align-items:center;gap:2px;border:0;background:none;cursor:pointer;color:#fff;width:96px;animation:orbIn .6s cubic-bezier(.2,.9,.3,1.3) both;animation-delay:var(--d);transition:transform .2s;z-index:3}
 .orb-av{position:relative;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:800;background:linear-gradient(135deg,color-mix(in srgb,var(--oc) 55%,#fff),var(--oc));box-shadow:0 0 0 2px rgba(255,255,255,.85),0 6px 16px -4px var(--oc)}
 .orb-m.lead .orb-av{width:44px;height:44px;box-shadow:0 0 0 2.5px #E9C46A,0 0 18px rgba(233,196,106,.6)}.orb-av i{position:absolute;top:-7px;right:-7px;font-style:normal;font-size:12px;color:#E9C46A;text-shadow:0 0 6px rgba(0,0,0,.6)}
 .orb-m b{font-size:11.5px;text-shadow:0 1px 4px rgba(0,0,0,.6)}.orb-m small{font-size:9.5px;color:#C7D2FE;max-width:96px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0;transition:opacity .2s}.orb-m em{font-style:normal;font-size:9px;color:#E9C46A;opacity:0;transition:opacity .2s}
 .orb-m:hover{transform:translate(-50%,-50%) scale(1.25);z-index:9}.orb-m:hover small,.orb-m:hover em,.orb-m.hot small{opacity:1}
 .orb-t:hover{transform:translate(-50%,-50%) scale(1.08)}
 .orb.dim .orb-t,.orb.dim .orb-m{opacity:.28;filter:saturate(.5)}.orb.dim .hot{opacity:1!important;filter:none!important}.orb.dim .orb-t.hot{box-shadow:0 0 0 8px color-mix(in srgb,var(--oc) 40%,transparent),0 0 40px var(--oc)}
 .orb-t,.orb-m{transition:transform .2s,opacity .25s,filter .25s,box-shadow .25s}
 @keyframes orbIn{from{opacity:0;transform:translate(-50%,-50%) scale(.3)}}
 </style>`)}

/* 24 Dec (Darshan): Orbit — Goa Team planet carries the GovaaBazaar logo, CSE the JDAC logo; plain first names */
try{document.head.insertAdjacentHTML('beforeend',`<style>
.orb-t.lg{background:#fff center 38%/68% no-repeat;color:#0F172A}
.orb-t.lg b{position:absolute;bottom:-26px;left:50%;transform:translateX(-50%);white-space:nowrap;background:var(--oc);color:#fff;padding:3px 10px;border-radius:99px;font-size:11.5px;box-shadow:0 6px 14px -4px rgba(0,0,0,.5)}
.orb-t.lg-gb{background-image:url("${CO_LOGO.gb[0]}");background-size:80%;background-position:center}
.orb-t.lg-log{background-image:url("${typeof LOGLOGO!=='undefined'?LOGLOGO:''}");background-size:78% auto;background-position:center;background-repeat:no-repeat}
</style>`)}catch(x){}

/* 24 Dec: Directors in the orbit zoom with a gold flash on hover */
document.head.insertAdjacentHTML('beforeend',`<style>
.orb-dirs span{cursor:pointer;transition:transform .25s cubic-bezier(.2,.9,.3,1.4)}
.orb-dirs span:hover{transform:scale(1.22)}
.orb-dirs span:hover i{animation:none;box-shadow:0 0 0 5px rgba(233,196,106,.45),0 0 50px rgba(233,196,106,.95);background:linear-gradient(135deg,#FFFBE6,#E9C46A)}
.orb-dirs span:hover b{color:#F7E7B4;text-shadow:0 0 12px rgba(233,196,106,.8)}
.orb-dirs i{position:relative;overflow:hidden}
.orb-dirs i:after{content:'';position:absolute;top:-60%;left:-80%;width:50%;height:220%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);transform:rotate(25deg);animation:orbShine 3.6s ease-in-out infinite}
.orb-dirs span:nth-child(2) i:after{animation-delay:1.8s}
@keyframes orbShine{0%,60%{left:-80%}100%{left:140%}}
</style>`);

/* 24 Dec (Darshan): Orbit planets keep their colour + name; logos only as soft watermarks (GovaaBazaar, HR Consultancy, JDAC arrow) */
try{const ARW="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 72 C 30 30, 62 20, 86 26" fill="none" stroke="white" stroke-width="10" stroke-linecap="round"/><path d="M70 12 L 92 27 L 72 44 Z" fill="white"/></svg>');
document.head.insertAdjacentHTML('beforeend',`<style>
.orb-t.wm{overflow:visible}
.orb-t.wm:before{content:'';position:absolute;inset:8px;border-radius:50%;background:center/72% no-repeat;opacity:.28;pointer-events:none;mix-blend-mode:screen}
.orb-t.wm b{position:relative;z-index:1;text-shadow:0 1px 6px rgba(0,0,0,.45)}
.orb-t.wm-gb:before{background-image:url("${CO_LOGO.gb[0]}");opacity:.55;mix-blend-mode:multiply;background-size:86%}
.orb-t.wm-hr:before{background-image:url("${typeof HRLOGO!=='undefined'?HRLOGO:''}");opacity:.5;mix-blend-mode:multiply;background-size:86%}
.orb-t.wm-arrow:before{background-image:url("${ARW}");background-size:70%;opacity:.35}
.orb-t.wm-hr b{font-size:11px;max-width:80px}
</style>`)}catch(x){}

/* 24 Dec (Darshan): brand colours on the Orbit planets — GovaaBazaar pink/green, HR Consultancy purple/teal, JDAC Logistics navy/orange */
document.head.insertAdjacentHTML('beforeend',`<style>
.orb-t.br-gb{background:radial-gradient(circle at 30% 25%,#FF7EB3 0%,#D6246E 55%,#9E1450 100%);box-shadow:0 0 0 5px rgba(122,184,63,.55),0 14px 34px -10px #D6246E}
.orb-t.br-hr{background:radial-gradient(circle at 30% 25%,#B65BC4 0%,#6B2577 55%,#3E0F48 100%);box-shadow:0 0 0 5px rgba(7,150,166,.6),0 14px 34px -10px #6B2577}
.orb-t.br-log{background:radial-gradient(circle at 30% 25%,#4F6FD6 0%,#1E3A8A 58%,#0F1F55 100%);box-shadow:0 0 0 5px rgba(242,101,34,.65),0 14px 34px -10px #1E3A8A}
.orb-t.br-gb small{color:#D6246E}.orb-t.br-hr small{color:#6B2577}.orb-t.br-log small{color:#F26522}
</style>`);

document.head.insertAdjacentHTML('beforeend',`<style>.orb-t .rs,.og-ic .rs{font-style:normal;font-weight:900;font-size:24px;line-height:1;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.35)}.og-ic .rs{color:#139B5F;font-size:19px;text-shadow:none}</style>`);

/* 24 Dec (Darshan): Orbit — departments as glossy badges (not circles), team leads with a gold crown + label, members stay round */
document.head.insertAdjacentHTML('beforeend',`<style>
.orb .orb-t{width:auto;height:auto;min-width:128px;padding:10px 16px 10px 12px;border-radius:18px;flex-direction:row;gap:9px;justify-content:flex-start;
 background:linear-gradient(135deg,color-mix(in srgb,var(--oc) 80%,#fff) 0%,var(--oc) 55%,color-mix(in srgb,var(--oc) 70%,#000) 100%);
 border:1px solid rgba(255,255,255,.28);box-shadow:0 14px 30px -12px var(--oc),inset 0 1px 0 rgba(255,255,255,.35)}
.orb .orb-t:after{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(180deg,rgba(255,255,255,.22),transparent 55%);pointer-events:none}
.orb .orb-t>span{flex:none;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;font-size:18px;background:rgba(255,255,255,.2);box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)}
.orb .orb-t b{margin:0;font-size:13.5px;font-weight:800;letter-spacing:.02em;text-align:left;white-space:nowrap}
.orb .orb-t small{top:-9px;right:-9px}
.orb .orb-t.br-gb{background:linear-gradient(135deg,#FF7EB3,#D6246E 55%,#9E1450);box-shadow:0 0 0 3px rgba(122,184,63,.6),0 14px 30px -12px #D6246E}
.orb .orb-t.br-hr{background:linear-gradient(135deg,#B65BC4,#6B2577 55%,#3E0F48);box-shadow:0 0 0 3px rgba(7,150,166,.65),0 14px 30px -12px #6B2577}
.orb .orb-t.br-log{background:linear-gradient(135deg,#4F6FD6,#1E3A8A 58%,#0F1F55);box-shadow:0 0 0 3px rgba(242,101,34,.7),0 14px 30px -12px #1E3A8A}
.orb .orb-t:hover{transform:translate(-50%,-50%) scale(1.07)}
.orb-m.lead .orb-av{width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,#FFF3C4,#E9C46A 45%,var(--oc) 100%);color:#16225A;box-shadow:0 0 0 3px #E9C46A,0 0 0 6px rgba(233,196,106,.25),0 0 22px rgba(233,196,106,.55)}
.orb-m.lead .orb-av i{top:-14px;right:auto;left:50%;transform:translateX(-50%);font-size:15px}
.orb-lt{text-decoration:none;font-size:8.5px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:#16225A;background:linear-gradient(90deg,#F7E7B4,#E9C46A);padding:1px 7px;border-radius:99px;margin-top:-2px;box-shadow:0 3px 8px rgba(0,0,0,.35)}
.orb-m.lead b{color:#F7E7B4}
</style>`);

/* 24 Dec (Darshan): Directors — their own look (rotating platinum-gold ring, small 💼 owner badge, title tag) */
document.head.insertAdjacentHTML('beforeend',`<style>
.orb-dirs i{overflow:visible!important;position:relative;border:3.5px solid transparent;background:radial-gradient(circle at 35% 30%,#3A50B0,#16225A 70%) padding-box,conic-gradient(from 30deg,#E9C46A,#FFFFFF,#9AA8F0,#E9C46A,#FFFFFF,#9AA8F0,#E9C46A) border-box!important;color:#F7E7B4!important;font-family:"Playfair Display",Georgia,serif;font-size:18px}
.orb-dirs i:before{display:none}
.orb-dirs i:after{display:none}
.orb-dirs i em{position:absolute;right:-6px;bottom:-4px;font-style:normal;font-size:12px;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:#16225A;box-shadow:0 0 0 2px #E9C46A}
.orb-own{text-decoration:none;font-size:8.5px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#E9C46A;border:1px solid rgba(233,196,106,.6);padding:1px 7px;border-radius:99px;background:rgba(22,34,90,.6)}
@keyframes orbSpin{to{transform:rotate(360deg)}}
</style>`);
/* 24 Dec (Darshan): Directors get the same gold glow as the team leads */
document.head.insertAdjacentHTML('beforeend',`<style>.orb-dirs i{animation:none!important;box-shadow:0 0 0 3px #E9C46A,0 0 0 6px rgba(233,196,106,.25),0 0 22px rgba(233,196,106,.55)!important}.orb-dirs span:hover i{box-shadow:0 0 0 3px #F7E7B4,0 0 0 8px rgba(233,196,106,.35),0 0 40px rgba(233,196,106,.9)!important}</style>`);
/* 26 Dec (Darshan): "Who is doing this task?" — one smooth scroll (no box-inside-a-box that got stuck); search stays on top */
document.head.insertAdjacentHTML('beforeend',`<style>
.sheet .tkpp-l{max-height:none!important;overflow:visible!important}
.sheet .tkpp-q{position:sticky;top:-2px;z-index:3;box-shadow:0 8px 14px -10px rgba(15,23,42,.25)}
.sheet{overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scroll-behavior:auto}
</style>`);
/* 26 Dec (Darshan): Orbit v2 — each team is a clear glass "zone" (colour border) holding its badge, its lead and its members, laid out around the Directors. Easy to read who is in which team. */
{const _orbPrev=pOrg;
 const orbit2=function(){const A0=orgKris((D.emp||[]).filter(e=>e.st==='Active')),DC=Object.fromEntries(typeof DEPTS!=='undefined'?DEPTS:[]),LBL=typeof ORG_LBL!=='undefined'?ORG_LBL:{};
  const ICON={'Operations':'⚙️','Customer Success':'🎧','Marketing':'📈','Accounts':'<i class="rs">₹</i>','Warehouse · Pune':'📦','Goa Team':'🍫','HR':'🧑‍💼'};
  const ORD=['nameera','snehalb','omadsul','mohin','neetu','balaji','imran','omparvate','swapnil','himanshu','zubair','shubham','abrar','mustafa','samadhan','atmaram','yogesh','snehalz'],rk=e=>{const i=ORD.indexOf(e.k);return i<0?99:i};
  const ini=n=>String(n||'?').split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const by={};A0.forEach(e=>{const u=e.unit||'Team';(by[u]=by[u]||[]).push(e)});
  {const ny=A0.find(e=>/^nayan\b/i.test(e.n||''));if(!A0.some(e=>/^(kris|chris)/i.test(e.n||''))){const u=ny?(ny.unit||'Team'):'IT Tech';(by[u]=by[u]||[]).push({n:'Krisam',desig:'Founder · XENMAG (IT)',id:'XENMAG',k:'krishna',virt:1})}}
  const isIT=u=>/\bIT\b|tech/i.test(u)||(by[u]||[]).some(e=>/^(nayan|kris)/i.test(e.n||''));
  const keys=Object.keys(by),top=keys.filter(u=>u==='HR'),bot=keys.filter(u=>u==='Accounts'),
   right=[...keys.filter(u=>u==='Customer Success'),...keys.filter(u=>u==='Marketing'),...keys.filter(u=>!['HR','Accounts','Customer Success','Marketing'].includes(u)&&isIT(u))],
   left=keys.filter(u=>!top.includes(u)&&!bot.includes(u)&&!right.includes(u));
  const W=1100,H=800,cx=550,cy=400,pos={};
  top.forEach(u=>pos[u]=[cx,92]);bot.forEach(u=>pos[u]=[cx,H-92]);
  right.forEach((u,i)=>pos[u]=[W-170,right.length===1?cy:110+(H-220)*i/(right.length-1)]);
  left.forEach((u,i)=>pos[u]=[170,left.length===1?cy:150+(H-300)*i/(left.length-1)]);
  const P=(x,y)=>`left:${(x/W*100).toFixed(2)}%;top:${(y/H*100).toFixed(2)}%`;
  const colr=u=>u==='Goa Team'?'#D6246E':u==='HR'?'#6B2577':u==='Customer Success'?'#1E3A8A':(DC[u]||'#334155');
  const nm=e=>typeof awNm==='function'?awNm(e):String(e.n).split(' ')[0];
  let lines='',zones='';
  [...top,...right,...bot,...left].forEach((u,i)=>{const [x,y]=pos[u],c=colr(u),L=by[u].sort((a,b)=>rk(a)-rk(b)||String(a.id).localeCompare(String(b.id)));
   const hasLead=u!=='Customer Success'&&L[0]&&!L[0].virt,lead=hasLead?L[0]:null,rest=hasLead?L.slice(1):L;
   lines+=`<path class="orb-ln" d="M${cx},${cy} L${x},${y}" stroke="${c}"/>`;
   const chip=e=>`<button class="oz-m" ${e.virt?'':`data-a="empView" data-id="${h(e.id)}"`} title="${h(e.n)} · ${h(e.desig||'')}${e.virt?'':' · '+h(e.id)}"><span class="oz-av">${ini(e.n)}</span><span class="oz-t"><b>${h(nm(e))}</b><small>${h(e.desig||'')}</small></span></button>`;
   zones+=`<section class="oz${u==='Goa Team'?' br-gb':u==='HR'?' br-hr':u==='Customer Success'?' br-log':''}" style="${P(x,y)};--oc:${c};--d:${(i*0.08).toFixed(2)}s" data-t="${h(u)}">
    <header><span class="oz-ic">${ICON[u]||'👥'}</span><b>${u==='HR'?'HR &amp; Admin':h(LBL[u]||u)}</b><em>${L.length}</em></header>
    ${lead?`<button class="oz-lead" data-a="empView" data-id="${h(lead.id)}" title="${h(lead.n)} · ${h(lead.desig||'')} · ${h(lead.id)}"><span class="oz-av">${ini(lead.n)}<i>👑</i></span><span class="oz-t"><u>Team lead</u><b>${h(nm(lead))}</b><small>${h(lead.desig||'')}</small></span></button>`:''}
    ${rest.length?`<div class="oz-ms">${rest.map(chip).join('')}</div>`:''}</section>`});
  const offices=[...new Set(A0.map(e=>e.city).filter(Boolean))];
  return `<div class="orb-wrap"><div class="orb-top"><div class="orb-sw"><button class="on" data-a="orgV" data-v="orbit">🪐 Orbit</button><button data-a="orgV" data-v="pods">▦ Teams</button></div><div class="orb-st"><span><b>${A0.length}</b> people</span><span><b>${keys.length}</b> teams</span><span><b>${offices.length||1}</b> offices</span></div></div>
   <div class="orb orb2"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><ellipse cx="${cx}" cy="${cy}" rx="330" ry="230" class="orb-ring"/><circle cx="${cx}" cy="${cy}" r="170" fill="url(#orbG2)"/><defs><radialGradient id="orbG2"><stop offset="0" stop-color="#E9C46A" stop-opacity=".3"/><stop offset="1" stop-color="#E9C46A" stop-opacity="0"/></radialGradient></defs>${lines}</svg>
    <div class="orb-sun" style="${P(cx,cy)}"><small>Directors</small><div class="orb-dirs"><span title="Darshan Soni · Managing Director"><i>DS</i><b>Darshan Soni</b><u class="orb-own">Managing Director</u></span><span title="Meetal Soni · Director"><i>MS</i><b>Meetal Soni</b><u class="orb-own">Director</u></span></div></div>
    ${zones}</div><p class="og-note">Each coloured box is one team: 👑 the team lead on top, members below. Tap anyone to open their profile.</p></div>`};
 pOrg=function(){if((S.orgV||'orbit')==='pods'||isMob())return _orbPrev.apply(this,arguments);try{_orbPrev.apply(this,arguments)}catch(x){}return withActive(orbit2)()};
 document.head.insertAdjacentHTML('beforeend',`<style>
 .orb.orb2{aspect-ratio:1100/800;min-height:640px;max-height:none}
 .oz{position:absolute;transform:translate(-50%,-50%);width:236px;border-radius:18px;padding:10px;background:linear-gradient(180deg,color-mix(in srgb,var(--oc) 28%,rgba(15,23,70,.85)),rgba(12,18,56,.88));border:1.5px solid color-mix(in srgb,var(--oc) 70%,#fff);box-shadow:0 18px 36px -16px rgba(0,0,0,.7),0 0 0 4px color-mix(in srgb,var(--oc) 18%,transparent);backdrop-filter:blur(6px);animation:orbIn .55s cubic-bezier(.2,.9,.3,1.3) both;animation-delay:var(--d);z-index:2;transition:transform .2s,box-shadow .2s}
 .oz:hover{transform:translate(-50%,-50%) scale(1.04);box-shadow:0 24px 44px -16px rgba(0,0,0,.8),0 0 0 6px color-mix(in srgb,var(--oc) 35%,transparent);z-index:6}
 .oz.br-gb{border-color:#7AB83F}.oz.br-hr{border-color:#0796A6}.oz.br-log{border-color:#F26522}
 .oz header{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:12px;background:linear-gradient(135deg,color-mix(in srgb,var(--oc) 85%,#fff),var(--oc));color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}
 .oz-ic{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;font-size:15px;background:rgba(255,255,255,.22)}.oz-ic .rs{font-size:16px;color:#fff}
 .oz header b{flex:1;font-size:13.5px;letter-spacing:.02em}.oz header em{font-style:normal;font-weight:900;font-size:11px;background:#fff;color:var(--oc);border-radius:99px;padding:1px 8px}
 .oz-lead,.oz-m{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;cursor:pointer;text-align:left;color:#fff;border-radius:12px;transition:transform .15s,background .15s}
 .oz-lead{margin-top:8px;padding:7px 8px;background:linear-gradient(90deg,rgba(233,196,106,.22),rgba(233,196,106,.05));box-shadow:inset 0 0 0 1px rgba(233,196,106,.45)}
 .oz-lead .oz-av{width:38px;height:38px;background:linear-gradient(135deg,#FFF3C4,#E9C46A 45%,var(--oc));color:#16225A;box-shadow:0 0 0 2.5px #E9C46A,0 0 16px rgba(233,196,106,.55)}
 .oz-lead .oz-av i{position:absolute;top:-11px;left:50%;transform:translateX(-50%);font-style:normal;font-size:12px}
 .oz-lead u{display:block;text-decoration:none;font-size:8.5px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:#E9C46A}
 .oz-ms{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:6px}
 .oz-m{padding:5px 6px}.oz-m:hover,.oz-lead:hover{background:rgba(255,255,255,.12);transform:scale(1.05)}
 .oz-av{position:relative;flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:10.5px;font-weight:800;color:#fff;background:linear-gradient(135deg,color-mix(in srgb,var(--oc) 55%,#fff),var(--oc));box-shadow:0 0 0 1.5px rgba(255,255,255,.8)}
 .oz-t{min-width:0;display:flex;flex-direction:column}.oz-t b{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.oz-t small{font-size:9.5px;color:#C7D2FE;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .oz-lead .oz-t b{font-size:13px;color:#F7E7B4}
 .orb2 .orb-ln{opacity:.4}
 </style>`)}
/* 26 Dec (Darshan): Orbit v3 "clusters" — each team is a glowing planet with its people in a tight ring around it, inside a soft coloured halo; lead on top with a crown. */
{const _o2=pOrg;
 const orbit3=function(){const A0=orgKris((D.emp||[]).filter(e=>e.st==='Active')),DC=Object.fromEntries(typeof DEPTS!=='undefined'?DEPTS:[]),LBL=typeof ORG_LBL!=='undefined'?ORG_LBL:{};
  const ICON={'Operations':'⚙️','Customer Success':'🎧','Marketing':'📈','Accounts':'<i class="rs">₹</i>','Warehouse · Pune':'📦','Goa Team':'🍫','HR':'🧑‍💼'};
  const ORD=['nameera','snehalb','omadsul','mohin','neetu','balaji','imran','omparvate','swapnil','himanshu','zubair','shubham','abrar','mustafa','samadhan','atmaram','yogesh','snehalz'],rk=e=>{const i=ORD.indexOf(e.k);return i<0?99:i};
  const ini=n=>String(n||'?').split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const by={};A0.forEach(e=>{const u=e.unit||'Team';(by[u]=by[u]||[]).push(e)});
  {const ny=A0.find(e=>/^nayan\b/i.test(e.n||''));if(!A0.some(e=>/^(kris|chris)/i.test(e.n||''))){const u=ny?(ny.unit||'Team'):'IT Tech';(by[u]=by[u]||[]).push({n:'Krisam',desig:'Founder · XENMAG (IT)',id:'XENMAG',k:'krishna',virt:1})}}
  const isIT=u=>/\bIT\b|tech/i.test(u)||(by[u]||[]).some(e=>/^(nayan|kris)/i.test(e.n||''));
  const keys=Object.keys(by),top=keys.filter(u=>u==='HR'),bot=keys.filter(u=>u==='Accounts'),
   right=[...keys.filter(u=>u==='Customer Success'),...keys.filter(u=>u==='Marketing'),...keys.filter(u=>!['HR','Accounts','Customer Success','Marketing'].includes(u)&&isIT(u))],
   left=keys.filter(u=>!top.includes(u)&&!bot.includes(u)&&!right.includes(u));
  const W=1400,H=820,cx=700,cy=410,pos={};
  top.forEach(u=>pos[u]=[cx,140]);bot.forEach(u=>pos[u]=[cx,H-140]);
  right.forEach((u,i)=>pos[u]=[W-230,right.length===1?cy:140+(H-280)*i/(right.length-1)]);
  left.forEach((u,i)=>pos[u]=[230,left.length===1?cy:240+(H-480)*i/Math.max(1,left.length-1)]);
  const P=(x,y)=>`left:${(x/W*100).toFixed(3)}%;top:${(y/H*100).toFixed(3)}%`;
  const colr=u=>u==='Goa Team'?'#D6246E':u==='HR'?'#7B2D8B':u==='Customer Success'?'#2446A8':(DC[u]||'#334155');
  const nm=e=>typeof awNm==='function'?awNm(e):String(e.n).split(' ')[0];
  let svg='',html='';
  [...top,...right,...bot,...left].forEach((u,i)=>{const [x,y]=pos[u],c=colr(u),L=by[u].sort((a,b)=>rk(a)-rk(b)||String(a.id).localeCompare(String(b.id))),m=L.length;
   const hasLead=u!=='Customer Success'&&L[0]&&!L[0].virt,r=Math.min(100,70+m*7),halo=r+46;
   svg+=`<path class="oc-ln" d="M${cx},${cy} L${x},${y}" stroke="${c}"/><circle class="oc-halo" data-t="${h(u)}" cx="${x}" cy="${y}" r="${halo}" fill="${c}" stroke="${c}"/><circle class="oc-orbit" cx="${x}" cy="${y}" r="${r}" stroke="${c}"/>`;
   L.forEach((e,j)=>{const a=(-90+j*360/m)*Math.PI/180,mx=x+r*Math.cos(a),my=y+r*Math.sin(a),ld=hasLead&&j===0;
    html+=`<button class="oc-m${ld?' lead':''}" ${e.virt?'':`data-a="empView" data-id="${h(e.id)}"`} data-t="${h(u)}" title="${h(e.n)} · ${h(e.desig||'')}${e.virt?'':' · '+h(e.id)}" style="${P(mx,my)};--oc:${c};--d:${(0.2+i*0.08+j*0.05).toFixed(2)}s"><span class="oc-av">${ini(e.n)}${ld?'<i>👑</i>':''}</span><b>${h(nm(e))}</b>${ld?'<u>Lead</u>':''}</button>`});
   html+=`<div class="oc-p${u==='Goa Team'?' br-gb':u==='HR'?' br-hr':u==='Customer Success'?' br-log':''}" data-t="${h(u)}" style="${P(x,y)};--oc:${c};--d:${(i*0.08).toFixed(2)}s"><span class="oc-ic">${ICON[u]||'👥'}</span><b>${u==='HR'?'HR &amp; Admin':h(LBL[u]||u)}</b><em>${m}</em></div>`});
  const offices=[...new Set(A0.map(e=>e.city).filter(Boolean))];
  return `<div class="orb-wrap"><div class="orb-top"><div class="orb-sw"><button class="on" data-a="orgV" data-v="orbit">🪐 Orbit</button><button data-a="orgV" data-v="pods">▦ Teams</button></div><div class="orb-st"><span><b>${A0.length}</b> people</span><span><b>${keys.length}</b> teams</span><span><b>${offices.length||1}</b> offices</span></div></div>
   <div class="orb orb3"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet"><defs><radialGradient id="ocSun"><stop offset="0" stop-color="#E9C46A" stop-opacity=".35"/><stop offset="1" stop-color="#E9C46A" stop-opacity="0"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="190" fill="url(#ocSun)"/><ellipse cx="${cx}" cy="${cy}" rx="470" ry="280" class="orb-ring"/>${svg}</svg>
    <div class="orb-sun" style="${P(cx,cy)}"><small>Directors</small><div class="orb-dirs"><span title="Darshan Soni · Managing Director"><i>DS</i><b>Darshan Soni</b><u class="orb-own">Managing Director</u></span><span title="Meetal Soni · Director"><i>MS</i><b>Meetal Soni</b><u class="orb-own">Director</u></span></div></div>
    ${html}</div><p class="og-note">Each glowing circle is one team: the team in the centre, its people around it, 👑 = team lead. Hover a team to light it up; tap anyone for their profile.</p></div>`};
 pOrg=function(){if((S.orgV||'orbit')==='pods'||isMob())return _o2.apply(this,arguments);try{_o2.apply(this,arguments)}catch(x){}return withActive(orbit3)()};
 document.addEventListener('mouseover',ev=>{const o=document.querySelector('.orb3');if(!o)return;const t=ev.target.closest&&ev.target.closest('.orb3 [data-t]');o.querySelectorAll('.hot').forEach(x=>x.classList.remove('hot'));if(t){o.classList.add('dim');o.querySelectorAll(`[data-t="${CSS.escape(t.dataset.t)}"]`).forEach(x=>x.classList.add('hot'))}else o.classList.remove('dim')});
 document.head.insertAdjacentHTML('beforeend',`<style>
 .orb.orb3{aspect-ratio:1100/880;min-height:680px;max-height:none;background:radial-gradient(80% 80% at 50% 50%,#1D2A6B 0%,#111948 55%,#090E30 100%)}
 .orb3 svg{pointer-events:none}
 .oc-halo{fill-opacity:.10;stroke-opacity:.55;stroke-width:1.5;stroke-dasharray:3 6;transition:fill-opacity .25s,stroke-opacity .25s}
 .oc-orbit{fill:none;stroke-opacity:.35;stroke-width:1.2}
 .oc-ln{fill:none;stroke-width:2;stroke-dasharray:6 8;opacity:.45;animation:orbFlow 3s linear infinite}
 .orb3 .oc-p,.orb3 .oc-m{position:absolute;transform:translate(-50%,-50%)}
 .oc-p{width:104px;height:104px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#fff;text-align:center;z-index:2;
  background:radial-gradient(circle at 32% 26%,color-mix(in srgb,var(--oc) 40%,#fff) 0%,var(--oc) 58%,color-mix(in srgb,var(--oc) 60%,#000) 100%);
  box-shadow:0 0 0 4px color-mix(in srgb,var(--oc) 35%,transparent),0 0 34px color-mix(in srgb,var(--oc) 70%,transparent),inset 0 -8px 18px rgba(0,0,0,.25),inset 0 6px 14px rgba(255,255,255,.25);
  animation:orbIn .6s cubic-bezier(.2,.9,.3,1.3) both;animation-delay:var(--d);transition:transform .25s}
 .oc-p.br-gb{box-shadow:0 0 0 4px rgba(122,184,63,.7),0 0 34px rgba(214,36,110,.8),inset 0 -8px 18px rgba(0,0,0,.25),inset 0 6px 14px rgba(255,255,255,.25)}
 .oc-p.br-hr{box-shadow:0 0 0 4px rgba(7,150,166,.7),0 0 34px rgba(123,45,139,.8),inset 0 -8px 18px rgba(0,0,0,.25),inset 0 6px 14px rgba(255,255,255,.25)}
 .oc-p.br-log{box-shadow:0 0 0 4px rgba(242,101,34,.75),0 0 34px rgba(36,70,168,.8),inset 0 -8px 18px rgba(0,0,0,.25),inset 0 6px 14px rgba(255,255,255,.25)}
 .oc-ic{font-size:22px;line-height:1}.oc-ic .rs{font-style:normal;font-weight:900;font-size:24px}
 .oc-p b{font-size:12px;line-height:1.1;max-width:88px;font-weight:800;text-shadow:0 1px 4px rgba(0,0,0,.4)}
 .oc-p em{position:absolute;top:2px;right:2px;font-style:normal;font-weight:900;font-size:11px;background:#fff;color:var(--oc);border-radius:99px;padding:2px 7px;box-shadow:0 4px 10px rgba(0,0,0,.35)}
 .oc-m{display:flex;flex-direction:column;align-items:center;gap:2px;border:0;background:none;cursor:pointer;color:#fff;width:86px;z-index:3;animation:orbIn .55s cubic-bezier(.2,.9,.3,1.3) both;animation-delay:var(--d);transition:transform .2s,opacity .25s,filter .25s}
 .oc-av{position:relative;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:800;background:linear-gradient(135deg,color-mix(in srgb,var(--oc) 50%,#fff),var(--oc));box-shadow:0 0 0 2px rgba(255,255,255,.9),0 6px 14px -4px var(--oc)}
 .oc-m.lead .oc-av{width:46px;height:46px;color:#16225A;background:linear-gradient(135deg,#FFF3C4,#E9C46A 50%,var(--oc));box-shadow:0 0 0 3px #E9C46A,0 0 0 6px rgba(233,196,106,.25),0 0 22px rgba(233,196,106,.6)}
 .oc-av i{position:absolute;top:-14px;left:50%;transform:translateX(-50%);font-style:normal;font-size:14px}
 .oc-m b{font-size:11.5px;white-space:nowrap;text-shadow:0 1px 4px rgba(0,0,0,.7);background:rgba(9,14,48,.55);padding:0 6px;border-radius:6px}
 .oc-m.lead b{color:#F7E7B4}
 .oc-m u{text-decoration:none;font-size:8px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:#16225A;background:linear-gradient(90deg,#F7E7B4,#E9C46A);padding:0 6px;border-radius:99px;margin-top:-1px}
 .oc-m:hover{transform:translate(-50%,-50%) scale(1.25);z-index:9}.oc-p:hover{transform:translate(-50%,-50%) scale(1.07)}
 .orb3.dim .oc-m,.orb3.dim .oc-p{opacity:.28;filter:saturate(.4)}.orb3.dim .hot{opacity:1!important;filter:none!important}
 .orb3.dim .oc-halo{fill-opacity:.04;stroke-opacity:.2}.orb3.dim .oc-halo.hot{fill-opacity:.22;stroke-opacity:1}
 </style>`)}
/* 26 Dec (Darshan): Orbit clusters — compact: drawn at a fixed size and scaled down to fit the screen (no longer fills the whole page) */
{const fit=()=>{const o=document.querySelector('.orb3');if(!o)return;const w=(o.parentElement||document.body).clientWidth||1100,z=Math.max(.5,Math.min(1.15,w/1400));o.style.zoom=z};
 const _r=render;render=function(){const x=_r.apply(this,arguments);try{fit()}catch(e){}return x};addEventListener('resize',()=>{try{fit()}catch(e){}});
 document.head.insertAdjacentHTML('beforeend',`<style>.orb.orb3{width:1400px;height:820px;aspect-ratio:auto;min-height:0;margin:0 auto}.orb-wrap .og-note{text-align:center}</style>`)}
/* 28 Dec (Darshan): Tasks list scrolls smoothly —
   1) every dropdown in the list carries only its chosen value; the full option list is filled the moment you tap it (far fewer elements on the page)
   2) background refreshes wait until you stop scrolling (no re-draw mid-scroll) */
{const LZ=[];
 const lazy=html=>html.replace(/(<select\b[^>]*class="tkg-ed[^"]*"[^>]*>)([\s\S]*?)(<\/select>)/g,(m,a,opts,c)=>{if(opts.length<150)return m;const id=LZ.push(opts)-1;const sel=(opts.match(/<option\b[^>]*\bselected\b[^>]*>[\s\S]*?<\/option>/)||opts.match(/<option\b[^>]*>[\s\S]*?<\/option>/)||[''])[0];return a.replace('<select','<select data-lzo="'+id+'"')+sel+c});
 const _tl=tkList;tkList=function(){LZ.length=0;const o=_tl.apply(this,arguments);try{return typeof o==='string'?lazy(o):o}catch(x){return o}};
 const fill=e=>{const s=e.target&&e.target.closest&&e.target.closest('select[data-lzo]');if(!s)return;const o=LZ[+s.dataset.lzo];s.removeAttribute('data-lzo');if(o!=null){const v=s.value;s.innerHTML=o;s.value=v}};
 ['pointerdown','mousedown','touchstart','focusin','keydown'].forEach(t=>document.addEventListener(t,fill,true));
 let lastScroll=0,lastAct=0,pend=0;
 addEventListener('scroll',()=>{lastScroll=Date.now()},{passive:true,capture:true});addEventListener('wheel',()=>{lastScroll=Date.now()},{passive:true});addEventListener('touchmove',()=>{lastScroll=Date.now()},{passive:true});
 ['pointerdown','keydown','change','input'].forEach(t=>addEventListener(t,()=>{lastAct=Date.now()},true));
 const _r=render;render=function(){if(S.v==='tasks'&&Date.now()-lastScroll<900&&lastAct<lastScroll-50){clearTimeout(pend);pend=setTimeout(()=>render(),1000);return}return _r.apply(this,arguments)};
 document.head.insertAdjacentHTML('beforeend',`<style>.tkg-r td{transition:none!important}.tkg-r .tkg-open{transition:none!important}html{scroll-behavior:auto!important}</style>`)}
/* 28 Dec (Darshan): Org chart "Layers" — each team a floating glass layer (isometric). Tap a team: its layer flips up and opens;
   tap another: the open one lays back down and the new one rises. Pure CSS transitions inside this chart only (no page re-draw). */
{const _o3=pOrg;
 const layers=function(){const A0=orgKris((D.emp||[]).filter(e=>e.st==='Active')),LBL=typeof ORG_LBL!=='undefined'?ORG_LBL:{};
  const ORD=['nameera','snehalb','omadsul','mohin','neetu','balaji','imran','omparvate','swapnil','himanshu','zubair','shubham','abrar','mustafa','samadhan','atmaram','yogesh','snehalz'],rk=e=>{const i=ORD.indexOf(e.k);return i<0?99:i};
  const ini=n=>String(n||'?').split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const by={};A0.forEach(e=>{const u=e.unit||'Team';(by[u]=by[u]||[]).push(e)});
  {const ny=A0.find(e=>/^nayan\b/i.test(e.n||''));if(!A0.some(e=>/^(kris|chris)/i.test(e.n||''))){const u=ny?(ny.unit||'Team'):'IT Tech';(by[u]=by[u]||[]).push({n:'Krisam',desig:'Founder · XENMAG (IT)',id:'XENMAG',k:'krishna',virt:1})}}
  const isIT=u=>/\bIT\b|tech/i.test(u)||(by[u]||[]).some(e=>/^(nayan|kris)/i.test(e.n||''));
  const keys=Object.keys(by),order=[...keys.filter(u=>u==='HR'),...keys.filter(u=>u==='Customer Success'),...keys.filter(u=>u==='Marketing'),...keys.filter(u=>!['HR','Accounts','Customer Success','Marketing'].includes(u)&&isIT(u)),...keys.filter(u=>u==='Accounts')];keys.forEach(u=>{if(!order.includes(u))order.push(u)});
  const COL={'HR':'#8B5CF6','Customer Success':'#3B82F6','Marketing':'#F97316','Accounts':'#22C55E','Warehouse · Pune':'#EAB308','Goa Team':'#EC4899'},DSC={'HR':'HR, recruitment & admin','Customer Success':'Calls, onboarding & KYC','Marketing':'Ads, content & social','Accounts':'Billing, ledgers & payroll','Warehouse · Pune':'Pune Camp operations','Goa Team':'GovaaBazaar · Goa'};
  const nm=u=>u==='HR'?'HR & Admin':u==='Customer Success'?'CSE':(LBL[u]||u);
  const teams=[{u:'__dir',name:'Directors',c:'#EAB308',d:'Leadership of JDAC',m:[{n:'Darshan Soni',desig:'Managing Director',id:'',virt:1},{n:'Meetal Soni',desig:'Director',id:'',virt:1}],lead:-1}].concat(order.map(u=>{const L=by[u].sort((a,b)=>rk(a)-rk(b)||String(a.id).localeCompare(String(b.id)));return {u,name:nm(u),c:COL[u]||(isIT(u)?'#14B8A6':'#64748B'),d:DSC[u]||(isIT(u)?'XENMAG · systems':''),m:L,lead:(u!=='Customer Success'&&L[0]&&!L[0].virt)?0:-1}}));
  const N=teams.length,step=Math.min(36,250/N);
  const layer=(t,i)=>{const z=(N-1-i)*step;return `<div class="iso-l" data-i="${i}" data-a="isoT" style="--c:${t.c};--z:${z}px" role="button" tabindex="0" aria-label="${h(t.name)}, ${t.m.length} people">
    <div class="iso-face"><div class="iso-nm">${h(t.name)} <em>${t.m.length}</em></div><div class="iso-dots">${t.m.slice(0,6).map((p,j)=>`<i class="${(j===t.lead||t.u==='__dir')?'g':''}">${ini(p.n)}</i>`).join('')}</div></div>
  </div>`};
  const panel=(t,i)=>`<div class="iso-open" data-i="${i}" style="--c:${t.c}"><div class="iso-oh"><div><b>${h(t.name)}</b><small>${h(t.d)} · ${t.m.length} ${t.m.length>1?'people':'person'}</small></div><button class="iso-x" data-a="isoT" data-i="-1" aria-label="Close">✕</button></div>
     <div class="iso-cards">${t.m.map((p,j)=>{const ld=j===t.lead||t.u==='__dir';return `<button class="iso-card${ld?' ld':''}" ${p.virt?'':`data-a="empView" data-id="${h(p.id)}"`}><span class="iso-av">${ini(p.n)}</span><span class="iso-t"><b>${h(p.n)}</b><small>${h(p.desig||'')}</small>${ld&&t.u!=='__dir'?'<u>Team lead</u>':p.id&&!p.virt?`<code>${h(p.id)}</code>`:''}</span></button>`}).join('')}</div></div>`;
  return `<div class="orb-wrap"><div class="orb-top"><div class="orb-sw"><button class="on" data-a="orgV" data-v="layers">🧊 Layers</button><button data-a="orgV" data-v="pods">▦ Teams</button></div><div class="orb-st"><span><b>${A0.length}</b> people</span><span><b>${keys.length}</b> teams</span></div></div>
   <div class="iso" data-open="-1">
    <div class="iso-scene"><div class="iso-stack">${teams.map(layer).join('')}</div>${teams.map(panel).join('')}</div>
    <div class="iso-leg">${teams.map((t,i)=>`<button class="iso-li" data-a="isoT" data-i="${i}" style="--c:${t.c}"><span class="iso-sw"></span><span><b>${h(t.name)}</b> <em>· ${t.m.length}</em><small>${t.m.map((p,j)=>(j===t.lead&&t.u!=='__dir')?`<strong>${h(p.n.split(' ').slice(0,2).join(' '))}</strong>`:h(p.n.split(' ').slice(0,2).join(' '))).join(', ')}</small></span></button>`).join('')}</div></div></div>`};
 pOrg=function(){let v=S.orgVL||'layers';if(v==='orbit')v=S.orgVL='layers';if(v!=='layers'){S.orgV=v;return String(_o3.apply(this,arguments)).replace('<div class="orb-sw">','<div class="orb-sw"><button data-a="orgV" data-v="layers">🧊 Layers</button>').replace(/<button[^>]*data-v="orbit"[^>]*>[^<]*<\/button>/g,'')}try{_o3.apply(this,arguments)}catch(x){}return withActive(layers)()};
 A.orgV=e=>{S.orgVL=S.orgV=e.dataset.v;render()};
 A.isoT=e=>{const root=e.closest('.iso');if(!root)return;let i=+e.dataset.i;const cur=+root.dataset.open;if(i===cur)i=-1;root.dataset.open=i;
  root.querySelectorAll('.iso-l').forEach(l=>{const k=+l.dataset.i;l.classList.toggle('up',k===i);l.classList.toggle('dim',i>=0&&k!==i)});root.querySelectorAll('.iso-open').forEach(l=>l.classList.toggle('up',+l.dataset.i===i));root.classList.toggle('opened',i>=0);if(i>=0&&innerWidth<760)setTimeout(()=>{const u=root.querySelector('.iso-open.up');u&&u.scrollIntoView({block:'center',behavior:'smooth'})},80);root.querySelectorAll('.iso-li').forEach(l=>l.classList.toggle('on',+l.dataset.i===i))};
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){const r=document.querySelector('.iso[data-open]:not([data-open="-1"])');if(r){const b=document.createElement('i');b.dataset.i='-1';r.appendChild(b);A.isoT(b);b.remove()}}});
 document.head.insertAdjacentHTML('beforeend',`<style>
 .iso{position:relative;height:660px;border-radius:26px;overflow:hidden;background:radial-gradient(120% 90% at 40% 10%,#1A2350 0%,#0A0E24 60%,#05070F 100%);color:#fff;display:grid;grid-template-columns:1fr 300px;contain:layout paint}
 .iso-hd{position:absolute;left:30px;top:24px;z-index:3;pointer-events:none}.iso-hd small{display:block;font:600 11px Inter,sans-serif;letter-spacing:.16em;color:#8EA0D6}.iso-hd b{display:block;font:700 24px 'Inter Display',Inter,sans-serif;letter-spacing:-.01em}.iso-hd span{font-size:12.5px;color:#8EA0D6}
 .iso-scene{position:relative;perspective:1800px;perspective-origin:50% 30%}
 .iso-stack{position:absolute;left:50%;top:64%;width:340px;height:340px;margin:-170px 0 0 -170px;transform:rotateX(58deg) rotateZ(-38deg);transform-style:preserve-3d}
 .iso-l{position:absolute;inset:0;border-radius:26px;cursor:pointer;transform:translateZ(var(--z));transform-style:preserve-3d;
  background:linear-gradient(135deg,color-mix(in srgb,var(--c) 34%,transparent),rgba(255,255,255,.03));border:1px solid color-mix(in srgb,var(--c) 75%,transparent);
  box-shadow:0 0 40px -10px var(--c);transition:transform .75s cubic-bezier(.2,.8,.2,1),opacity .4s,filter .4s,box-shadow .3s;will-change:transform}
 .iso-l:hover:not(.up){transform:translateZ(calc(var(--z) + 18px));box-shadow:0 0 60px -4px var(--c)}
 .iso-face{position:absolute;left:20px;top:14px;right:20px}.iso-nm{font:800 17px 'Inter Display',Inter,sans-serif;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.6)}.iso-nm em{font-style:normal;font-size:12px;background:var(--c);color:#0A0E24;border-radius:99px;padding:1px 8px;margin-left:4px;vertical-align:2px}
 .iso-dots{display:flex;gap:8px;margin-top:10px}.iso-dots i{font-style:normal;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font:700 12px Inter,sans-serif;background:var(--c);color:#fff;box-shadow:0 0 14px var(--c)}.iso-dots i.g{background:linear-gradient(135deg,#FDE68A,#CA8A04);color:#0A0E24}
 .iso-l.dim{opacity:.32;filter:saturate(.5)}
 .iso-l.up{transform:translateZ(calc(var(--z) + 46px));box-shadow:0 0 70px 0 var(--c),0 0 0 2px var(--c)}
 .iso.opened .iso-stack{left:27%;scale:.72}.iso-stack{transition:left .6s cubic-bezier(.2,.8,.2,1),scale .6s cubic-bezier(.2,.8,.2,1)}
 .iso-open{position:absolute;right:22px;top:50%;margin-top:-150px;width:min(460px,56%);padding:18px;border-radius:22px;color:#fff;
  background:linear-gradient(160deg,color-mix(in srgb,var(--c) 40%,#0A0E24),#0A0E24 80%);box-shadow:0 30px 80px -20px #000,0 0 0 1px var(--c),0 0 50px -12px var(--c);
  transform-origin:50% 100%;transform:perspective(1200px) rotateX(82deg) translateY(40px);opacity:0;pointer-events:none;
  transition:transform .7s cubic-bezier(.2,.8,.2,1),opacity .45s;will-change:transform}
 .iso-open.up{transform:perspective(1200px) rotateX(0) translateY(0);opacity:1;pointer-events:auto;transition-delay:.12s}
 .iso-oh{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:12px}.iso-oh b{display:block;font:800 20px 'Inter Display',Inter,sans-serif}.iso-oh small{font-size:11.5px;color:#C7D2FE}
 .iso-x{border:0;background:rgba(255,255,255,.12);color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:14px}
 .iso-cards{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-height:300px;overflow:auto;overscroll-behavior:contain}
 .iso-card{display:flex;align-items:center;gap:9px;padding:9px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#fff;text-align:left;cursor:pointer;transition:transform .15s,background .15s;min-width:0}
 .iso-card:hover{transform:scale(1.04);background:rgba(255,255,255,.12)}
 .iso-av{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font:700 12px Inter,sans-serif;background:var(--c);box-shadow:0 0 12px var(--c)}
 .iso-card.ld .iso-av{background:linear-gradient(135deg,#FDE68A,#CA8A04);color:#0A0E24;box-shadow:0 0 0 2px #FDE68A,0 0 16px rgba(253,230,138,.6)}
 .iso-t{min-width:0;display:flex;flex-direction:column}.iso-t b{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.iso-t small{font-size:10.5px;color:#C7D2FE;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .iso-t u{text-decoration:none;font-size:8.5px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:#FDE68A}.iso-t code{font-size:9.5px;color:#8EA0D6;background:none;padding:0}
 .iso-leg{padding:24px 22px 20px 0;display:flex;flex-direction:column;gap:2px;overflow:auto}
 .iso-li{display:flex;gap:11px;align-items:flex-start;text-align:left;border:0;background:none;color:#fff;padding:9px 10px;border-radius:12px;cursor:pointer;border-bottom:1px solid rgba(255,255,255,.07);transition:background .2s}
 .iso-li:hover,.iso-li.on{background:color-mix(in srgb,var(--c) 22%,transparent)}.iso-li.on{box-shadow:inset 3px 0 0 var(--c)}
 .iso-sw{width:11px;height:11px;border-radius:3px;background:var(--c);margin-top:4px;box-shadow:0 0 10px var(--c);flex:none}
 .iso-li b{font-size:13.5px}.iso-li em{font-style:normal;color:#8EA0D6;font-size:12.5px}.iso-li small{display:block;font-size:11.5px;color:#AFC0EE;margin-top:1px}.iso-li strong{color:#FDE68A}
 @media(max-width:760px){.iso{grid-template-columns:1fr;height:auto;border-radius:20px;contain:none}.iso-l{transform:translateZ(calc(var(--z) * .55))}.iso-l.up{transform:translateZ(calc(var(--z) * .55 + 30px))}.iso-l:hover:not(.up){transform:translateZ(calc(var(--z) * .55))}.iso-hd{left:18px;top:16px}.iso-hd b{font-size:18px}.iso-hd span{font-size:11.5px}
  .iso-scene{height:360px;overflow:hidden}.iso-stack{width:220px;height:220px;margin:-110px 0 0 -110px;top:64%}.iso.opened .iso-stack{left:50%;scale:1}.iso-open{margin-top:0}
  .iso-nm{font-size:12px}.iso-nm em{font-size:10px}.iso-dots{gap:5px;margin-top:6px}.iso-dots i{width:24px;height:24px;font-size:9px}.iso-face{left:12px;top:9px}
  .iso-open{position:fixed;left:12px;right:12px;top:auto;bottom:96px;width:auto;padding:14px;z-index:999;transform:perspective(900px) rotateX(82deg) translateY(40px)}.iso-open.up{transform:perspective(900px) rotateX(0)}.iso-cards{grid-template-columns:1fr 1fr;max-height:52vh}.iso-card{padding:8px}.iso-av{width:30px;height:30px;font-size:11px}
  .iso-leg{padding:0 12px 14px}.iso-scene{height:330px}.iso-li{padding:10px 8px}}
 </style>`)}
/* 28 Dec (Darshan): Employee Master — tapping an employee's name (or photo) opens their profile, where 📎 Documents sits. */
{document.addEventListener('click',ev=>{const c=ev.target.closest&&ev.target.closest('.master td.stk');if(!c||ev.target.closest('button,select,input,a,[data-a]'))return;const tr=c.closest('tr'),b=tr&&tr.querySelector('[data-id]');if(!b||!A.empView)return;ev.preventDefault();ev.stopPropagation();A.empView({dataset:{id:b.dataset.id}})},true);
 document.head.insertAdjacentHTML('beforeend',`<style>.master td.stk{cursor:pointer}.master td.stk b{transition:color .15s}.master td.stk:hover b{color:#2446A8;text-decoration:underline;text-underline-offset:3px}</style>`)}
{document.head.insertAdjacentHTML('beforeend',`<style>@media(max-width:820px){html.mob .xsheet.master td.stk{width:100%!important;max-width:none!important;min-width:0!important;justify-self:stretch!important;box-sizing:border-box}html.mob .xsheet.master td.stk .row{width:auto!important;min-width:0}html.mob .xsheet.master td.stk b{max-width:none!important;width:auto!important;min-width:0;flex:1 1 auto;white-space:normal!important;overflow:visible!important}}</style>`)}
/* 28 Dec (Darshan): Attendance → Today, "Glass" view (default): glance strip on top (tap a status → its page flips up,
   the open one lays down), office glass layers below (tap an office → same). Cards open the usual fix/detail popup. */
{const _aw=atWall;
 const glass=function(d,R){const M=s=>s==='P'?'P':s==='HD'?'HD':['L','WO','H','LV'].includes(s)?'L':s==='A'?'A':'NS';
  const X=R.map(e=>{const s=attOf(e,d),g=M(s);let a=d===TODAY?attRow(e)||{}:{};if(d===TODAY&&(g==='P'||g==='HD')&&!a.in)a=Object.assign({},a,{in:'10:00',st:'In'});const lt=!!lateMark(e,d);return {e,g,a,k:lt&&(g==='P'||g==='HD')?'LT':g}});
  const K=[['P','Present','#22C55E'],['LT','Late','#F97316'],['HD','Half day','#EAB308'],['L','Leave / off','#8B5CF6'],['A','Absent','#EF4444'],['NS','Not in yet','#94A3B8']],KC=Object.fromEntries(K.map(k=>[k[0],k]));
  const ini=n=>String(n||'?').split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase(),tot=X.length,inN=X.filter(x=>x.g==='P'||x.g==='HD').length,max=Math.max(1,...K.map(k=>X.filter(x=>x.k===k[0]).length));
  const OC=['#3B82F6','#EAB308','#EC4899','#14B8A6','#8B5CF6'];const by={};X.forEach(x=>{const o=x.e.city||'Office';(by[o]=by[o]||[]).push(x)});const OF=Object.entries(by).sort((a,b)=>b[1].length-a[1].length).map(([n,L],i)=>({n,L,c:OC[i%OC.length]}));
  const card=x=>{const c=KC[x.k][2];return `<button class="ag-card" style="--c:${c}" data-a="awOpen" data-id="${x.e.id}" data-d="${d}"><span class="ag-av">${h(ini(x.e.n))}</span><span class="ag-tx"><b>${h(awNm(x.e))}</b><small>${h(KC[x.k][1])}${x.a.in?' · '+h(x.a.in)+(x.a.out?' → '+h(x.a.out):''):''}</small><em>${h(x.e.city||'')}</em></span></button>`};
  const ord=['LT','NS','A','HD','L','P'];
  const pan=(id,title,sub,c,L,pc)=>`<div class="ag-pan" data-p="${id}" style="--c:${c}"><div class="ag-ph"><div><b>${h(title)}</b><small>${sub}</small></div>${pc!=null?`<strong>${pc}%</strong>`:''}<button class="ag-x" data-a="agT" data-p="" aria-label="Close">✕</button></div><div class="ag-cards">${L.length?L.slice().sort((a,b)=>ord.indexOf(a.k)-ord.indexOf(b.k)||String(a.a.in||'99').localeCompare(String(b.a.in||'99'))).map(card).join(''):'<div class="ag-none">No one here 🎉</div>'}</div></div>`;
  const strip=`<div class="ag-strip"><div class="ag-big"><b>${inN}<span>/${tot}</span></b><small>in · ${tot?Math.round(inN/tot*100):0}%</small></div><div class="ag-bars">${K.map(([k,n,c])=>{const v=X.filter(x=>x.k===k).length;return `<button class="ag-bar" data-a="agT" data-p="s-${k}" style="--c:${c}"><i></i><span>${n}</span><em>${v}</em></button>`}).join('')}</div></div>`;
  const N=OF.length,step=Math.min(90,240/Math.max(1,N-1||1));
  const stack=`<div class="ag-scene"><div class="ag-stack">${OF.map((o,i)=>{const n=o.L.filter(x=>x.g==='P'||x.g==='HD').length;return `<div class="ag-l" data-a="agT" data-p="o-${i}" style="--c:${o.c};--z:${(N-1-i)*step}px" role="button" tabindex="0"><div class="ag-ln">${h(o.n)} <em>${n}/${o.L.length}</em></div><div class="ag-dots">${o.L.slice(0,14).map(x=>`<i style="--c:${KC[x.k][2]}">${h(ini(x.e.n))}</i>`).join('')}</div></div>`}).join('')}</div>
   <div class="ag-legend">${OF.map((o,i)=>`<button data-a="agT" data-p="o-${i}" style="--c:${o.c}"><i></i>${h(o.n)} <b>${o.L.filter(x=>x.g==='P'||x.g==='HD').length}/${o.L.length}</b></button>`).join('')}</div></div>`;
  const pans=K.map(([k,n,c])=>{const L=X.filter(x=>x.k===k);return pan('s-'+k,n,`${L.length} ${L.length===1?'person':'people'} today`,c,L,null)}).join('')+OF.map((o,i)=>{const n=o.L.filter(x=>x.g==='P'||x.g==='HD').length,lt=o.L.filter(x=>x.k==='LT').length;return pan('o-'+i,o.n,`${o.L.length} people · ${n} in${lt?' · '+lt+' late':''}`,o.c,o.L,o.L.length?Math.round(n/o.L.length*100):0)}).join('');
  const open=S.agP==null?'o-0':S.agP;
  return `<div class="ag" data-open="${h(open)}">${strip}<div class="ag-body">${stack}<div class="ag-pans">${pans}</div></div></div>`};
 atWall=function(d,R){const v=S.awV2||'glass';const sw=`<div class="aw-sw ag-sw"><button class="${v==='glass'?'on':''}" data-a="awV2" data-v="glass">🧊 Glass</button><button class="${v==='office'?'on':''}" data-a="awV2" data-v="office">🏢 Offices</button><button class="${v==='tl'?'on':''}" data-a="awV2" data-v="tl">⏱ Arrival timeline</button></div>`;
  if(v!=='glass'){S.awV=v;return sw+_aw.apply(this,arguments).replace(/<div class="aw-sw">[\s\S]*?<\/div>/,'')}
  return sw+glass(d,R)};
 A.awV2=e=>{S.awV2=e.dataset.v;render()};
 const sync=root=>{const p=root.dataset.open;root.querySelectorAll('.ag-pan').forEach(x=>x.classList.toggle('up',x.dataset.p===p));root.querySelectorAll('[data-a="agT"][data-p]').forEach(b=>{if(b.classList.contains('ag-x'))return;b.classList.toggle('on',b.dataset.p===p)});root.classList.toggle('opened',!!p)};
 A.agT=e=>{const root=e.closest('.ag');if(!root)return;let p=e.dataset.p||'';if(p&&p===root.dataset.open)p='';root.dataset.open=p;S.agP=p;sync(root);if(p&&innerWidth<760)setTimeout(()=>{const u=root.querySelector('.ag-pan.up');u&&u.scrollIntoView({block:'nearest',behavior:'smooth'})},80)};
 new MutationObserver(()=>{document.querySelectorAll('.ag:not([data-sy])').forEach(r=>{r.dataset.sy=1;sync(r)})}).observe(document.body,{childList:true,subtree:true});
 document.head.insertAdjacentHTML('beforeend',`<style>
 .ag{border-radius:24px;overflow:hidden;color:#fff;background:radial-gradient(120% 90% at 40% 0%,#1A2350 0%,#0A0E24 60%,#05070F 100%);padding:16px;margin-top:10px}
 .ag-strip{display:flex;align-items:center;gap:14px;padding:7px 12px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(59,130,246,.45);overflow-x:auto;scrollbar-width:none}
 .ag-strip::-webkit-scrollbar{display:none}
 .ag-big{flex:none;display:flex;align-items:baseline;gap:6px;white-space:nowrap;padding-right:12px;border-right:1px solid rgba(255,255,255,.12)}.ag-big b{font:800 18px/1 'Inter Display',Inter,sans-serif}.ag-big b span{font-size:12px;color:#8EA0D6}.ag-big small{font-size:11px;color:#8EA0D6}
 .ag-bars{flex:1;display:flex;gap:6px;align-items:center;min-width:max-content}
 .ag-bar{flex:none;display:flex;align-items:center;gap:6px;border:1px solid color-mix(in srgb,var(--c) 55%,transparent);background:color-mix(in srgb,var(--c) 10%,transparent);color:#fff;border-radius:99px;padding:4px 10px;cursor:pointer;font:600 12px Inter,sans-serif;white-space:nowrap;transition:background .2s,box-shadow .2s}
 .ag-bar i{width:8px;height:8px;border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c)}
 .ag-bar em{font-style:normal;font-weight:800;color:var(--c);filter:brightness(1.2)}
 .ag-bar:hover{background:color-mix(in srgb,var(--c) 22%,transparent)}.ag-bar.on{background:color-mix(in srgb,var(--c) 30%,transparent);box-shadow:0 0 0 1px var(--c),0 0 16px -4px var(--c)}
 .ag-body{position:relative;display:grid;grid-template-columns:1fr minmax(380px,52%);gap:16px;margin-top:12px;min-height:430px}
 .ag-scene{position:relative;perspective:1800px;perspective-origin:50% 30%;min-height:450px;overflow:hidden;border-radius:18px}
 .ag-stack{position:absolute;left:50%;top:60%;width:280px;height:280px;margin:-150px 0 0 -140px;transform:rotateX(58deg) rotateZ(-38deg);transform-style:preserve-3d}
 .ag-l{position:absolute;inset:0;border-radius:24px;cursor:pointer;transform:translateZ(var(--z));background:linear-gradient(135deg,color-mix(in srgb,var(--c) 32%,transparent),rgba(255,255,255,.03));border:1px solid color-mix(in srgb,var(--c) 75%,transparent);box-shadow:0 0 40px -10px var(--c);transition:transform .6s cubic-bezier(.2,.8,.2,1),opacity .4s,box-shadow .3s}
 .ag-l:hover{transform:translateZ(calc(var(--z) + 14px))}.ag-l.on{transform:translateZ(calc(var(--z) + 40px));box-shadow:0 0 70px 0 var(--c),0 0 0 2px var(--c)}
 .ag.opened .ag-l:not(.on){opacity:.4}
 .ag-ln{position:absolute;left:16px;top:12px;font:800 15px 'Inter Display',Inter,sans-serif;text-shadow:0 2px 10px rgba(0,0,0,.6)}.ag-ln em{font-style:normal;font-size:11px;background:var(--c);color:#0A0E24;border-radius:99px;padding:1px 7px;margin-left:4px}
 .ag-dots{position:absolute;left:16px;top:40px;right:16px;display:flex;flex-wrap:wrap;gap:5px}.ag-dots i{font-style:normal;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font:700 9px Inter,sans-serif;background:var(--c);color:#0A0E24;box-shadow:0 0 10px var(--c)}
 .ag-legend{position:absolute;left:0;bottom:0;display:flex;flex-wrap:wrap;gap:6px}.ag-legend button{border:1px solid color-mix(in srgb,var(--c) 60%,transparent);background:rgba(255,255,255,.04);color:#fff;border-radius:99px;padding:5px 11px;font:600 12px Inter,sans-serif;cursor:pointer;display:flex;align-items:center;gap:6px}.ag-legend i{width:9px;height:9px;border-radius:3px;background:var(--c);box-shadow:0 0 8px var(--c)}.ag-legend b{color:var(--c)}.ag-legend button.on{background:color-mix(in srgb,var(--c) 25%,transparent)}
 .ag-pans{position:relative;min-height:430px}
 .ag-pan{position:absolute;inset:0 0 auto 0;padding:16px;border-radius:22px;background:linear-gradient(160deg,color-mix(in srgb,var(--c) 38%,#0A0E24),#0A0E24 80%);box-shadow:0 30px 80px -20px #000,0 0 0 1px var(--c),0 0 50px -12px var(--c);transform-origin:50% 100%;transform:perspective(1200px) rotateX(84deg) translateY(30px);opacity:0;pointer-events:none;transition:transform .65s cubic-bezier(.2,.8,.2,1),opacity .4s}
 .ag-pan.up{transform:perspective(1200px) rotateX(0) translateY(0);opacity:1;pointer-events:auto;transition-delay:.12s;position:relative}
 .ag-ph{display:flex;align-items:flex-start;gap:12px;margin-bottom:12px}.ag-ph>div{flex:1}.ag-ph b{display:block;font:800 19px 'Inter Display',Inter,sans-serif}.ag-ph small{font-size:11.5px;color:#C7D2FE}.ag-ph strong{font:800 26px 'Inter Display',Inter,sans-serif;color:#22C55E}
 .ag-x{border:0;background:rgba(255,255,255,.12);color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer}
 .ag-cards{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-height:360px;overflow:auto;overscroll-behavior:contain}
 .ag-card{display:flex;align-items:center;gap:9px;padding:8px 10px;border-radius:13px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#fff;text-align:left;cursor:pointer;min-width:0;transition:transform .15s,background .15s;font:inherit}
 .ag-card:hover{transform:scale(1.03);background:rgba(255,255,255,.12)}
 .ag-av{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font:700 11px Inter,sans-serif;background:var(--c);color:#0A0E24;box-shadow:0 0 12px var(--c)}
 .ag-tx{min-width:0;display:flex;flex-direction:column}.ag-tx b{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ag-tx small{font-size:10.5px;color:var(--c);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;filter:brightness(1.25)}.ag-tx em{font-style:normal;font-size:9.5px;color:#8EA0D6}
 .ag-none{grid-column:1/-1;text-align:center;padding:22px;color:#AFC0EE}
 @media(max-width:760px){.ag{padding:12px;border-radius:20px}.ag-strip{gap:8px;padding:6px 8px}.ag-bar{padding:3px 8px;font-size:11px}
  .ag-body{grid-template-columns:1fr;min-height:0}.ag-scene{min-height:330px}.ag-stack{width:210px;height:210px;margin:-120px 0 0 -105px}.ag-l{transform:translateZ(calc(var(--z) * .6))}.ag-l.on{transform:translateZ(calc(var(--z) * .6 + 26px))}.ag-l:hover{transform:translateZ(calc(var(--z) * .6))}
  .ag-ln{font-size:12px;left:12px;top:9px}.ag-dots{top:30px;gap:4px}.ag-dots i{width:20px;height:20px;font-size:7.5px}.ag-pans{min-height:0}.ag-cards{max-height:none}}
 </style>`)}
/* 29 Dec (Darshan): "🆕 Today N" chip in every CRM — how many new leads came in today in this CRM (by the date the lead came in).
   Tap it to show only today's leads on the board / list; tap again for all time. */
{const _vc=V.crm;V.crm=function(){const o=_vc.apply(this,arguments);try{const k=(S.cmDt||{}).k,sv=S.cmDt;let n=0;S.cmDt={k:'today'};try{n=cmList().length}finally{S.cmDt=sv}
  const on=k==='today',chip=`<button class="cmtd ${on?'on':''}" data-a="cmToday" title="New leads that came in today">🆕 Today <b>${n}</b></button>`;
  if(o.includes('<button class="btn sm sec cmdb'))return o.replace('<button class="btn sm sec cmdb',chip+'<button class="btn sm sec cmdb');
  if(o.includes('<button class="cmdm'))return o.replace('<button class="cmdm',chip+'<button class="cmdm');return o}catch(x){return o}};
 A.cmToday=()=>{S.cmDt=(S.cmDt||{}).k==='today'?{k:'all'}:{k:'today'};try{saveS()}catch(x){}render()};
 document.head.insertAdjacentHTML('beforeend',`<style>.cmtd{display:inline-flex!important;flex-direction:row!important;align-items:center;gap:4px;text-transform:none!important;border:1px solid #BFD3FF;background:#EEF4FF;color:#1B2A6B;border-radius:99px;padding:5px 12px;font:600 12.5px Inter,sans-serif;cursor:pointer;white-space:nowrap;margin-right:6px;transition:background .15s,box-shadow .15s}.cmtd b{color:#2F6BE0;margin-left:2px}.cmtd:hover{background:#E0EBFF}.cmtd.on{background:#2F6BE0;color:#fff;border-color:#2F6BE0;box-shadow:0 4px 12px -4px rgba(47,107,224,.6)}.cmtd.on b{color:#fff}</style>`)}
/* 29 Dec (Darshan): HR Consultancy — candidates go to Employees, real companies stay in Company.
   Each HR lead is read from its form name, campaign/ad and form answers: job-seeker words (experience, qualification,
   salary, notice period, resume, "looking for job"…) → Employees; company words (company name, staff needed, requirement,
   manpower, GST…) → Company. A lead that gives no clue stays and gets a "❓ Company or candidate?" tag. A lead moved by
   hand is never moved again. Repeated leads (same Meta form entry, or same number in the same list) show once — nothing
   is deleted, the extra copy is only hidden from the board and list. */
{const JS=/experience|exp\.?\s*(in|yrs|years)|qualification|education|degree|graduat|salary|ctc|notice\s*period|resume|\bcv\b|fresher|job\s*(role|profile|title|type|seeker|search|you|prefer)|looking\s*for\s*(a\s*)?(job|work)|position\s*(you|applying)|apply(ing)?\s*for|candidate|current\s*(job|company|designation|location)|preferred\s*(job|location|role)|\bage\b|gender|skills?/gi,
  CL=/company\s*name|business\s*name|organi[sz]ation|firm\s*name|\bgst|how\s*many\s*(employees|staff|people|candidates|positions|openings)|no\.?\s*of\s*(employees|staff|positions|openings)|requirement|manpower|vacanc|staff\s*(needed|required)|hiring\s*(need|for\s*your)|recruit(ment)?\s*(service|partner|agency)|industry|employer/gi;
 const txt=c=>[c.form,c.campName,c.adset,c.ad,...(c.qa||[]).map(x=>Array.isArray(x)?x.join(' '):String(x))].filter(Boolean).join(' \n ');
 const kind=c=>{const t=txt(c);if(!t)return null;const j=(t.match(JS)||[]).length,k=(t.match(CL)||[]).length;return j>k?'js':k>j?'cl':null};
 window.hrLeadKind=kind;
 const isHr=c=>c&&(c.co==='hr'||String(c.team||'').toLowerCase()==='hr');
 const run=()=>{if(!Array.isArray(D.wa)||(typeof WAI!=='undefined'&&!WAI.ok))return;let ch=0;
  for(const c of D.wa){if(!isHr(c)||c.segHand||c.hrSorted)continue;const cur=c.seg||'';if(cur&&cur!=='cl'&&cur!=='js')continue;const k=kind(c);
   if(k==='js'&&cur!=='js'){c.seg='js';c.hrSorted=1;try{waLog(c,'Moved to HR Consultancy · Employees (form answers are a job seeker’s)')}catch(x){}ch=1}
   else if(k==='cl'&&!cur){c.seg='cl';c.hrSorted=1;ch=1}}
  if(ch)save()};
 setTimeout(run,5000);setInterval(run,60000);
 const _mv=window.cmSegMove;if(_mv){window.cmSegMove=function(id){const c=(D.wa||[]).find(x=>String(x.id)===String(id));if(c)c.segHand=1;return _mv.apply(this,arguments)};A.cmSegMv=e=>window.cmSegMove(e.dataset.id)}
 /* show each lead once */
 const score=c=>(c.ms||[]).length+(c.log||[]).length+(c.stg&&c.stg!=='New lead'?50:0);
 const _cl=cmList;cmList=function(){const L=_cl.apply(this,arguments);if(!Array.isArray(L)||L.length<2)return L;const best=new Map(),kOf=c=>{const p=String(c.ph||'').replace(/\D/g,'').slice(-10);return [c.metaId?'m:'+c.metaId:null,p.length===10?'p:'+(c.co||c.team||'')+':'+(c.seg||'')+':'+p:null].filter(Boolean)};
  const grp=new Map();L.forEach(c=>{kOf(c).forEach(k=>{const o=grp.get(k);if(!o||score(c)>score(o)||(score(c)===score(o)&&String(c.id)<String(o.id)))grp.set(k,c)})});
  return L.filter(c=>kOf(c).every(k=>grp.get(k)===c))};
 const tag=c=>isHr(c)&&(c.seg||'cl')==='cl'&&!c.segHand&&!kind(c)?`<span class="hrq" title="No company or job details in this lead — call or open it to check, then move it if it is a candidate">❓ Company or candidate?</span>`:'';
 const paint=()=>{if(S.v!=='crm')return;document.querySelectorAll('#main .cmc2[data-cid]:not([data-hq])').forEach(el=>{el.dataset.hq=1;const c=(D.wa||[]).find(x=>String(x.id)===el.dataset.cid);const t=c&&tag(c);if(t){const top=el.querySelector('.cmt2');top?top.insertAdjacentHTML('afterend',t):el.insertAdjacentHTML('afterbegin',t)}})};
 {const _r=render;render=function(){const o=_r.apply(this,arguments);try{paint()}catch(x){}return o}}
 document.head.insertAdjacentHTML('beforeend',`<style>.cmc2 .hrq,.hrq{display:block!important;width:max-content;max-width:100%;white-space:nowrap;align-self:flex-start;margin:6px 0 2px!important;font:700 10.5px Inter,sans-serif;color:#9A3412;background:#FFF7ED;border:1px solid #FDBA74;border-radius:99px;padding:2px 8px}</style>`)}
/* 29 Dec (Darshan): CRMs → Connections → Facebook & Instagram lead ads: a company with two CRMs (HR Consultancy · Company /
   · Employees, Logistics · Sellers / · Vendors) gets one "Lead form IDs" box per CRM. They are saved separately and sent to
   the server, which puts every lead from a listed form into that CRM only. Leads already in the tracker follow too. */
{const m=CMH_CONN.find(x=>x.k==='meta');if(m){const base=m.f.filter(f=>f[0]!=='forms'),one=m.f.find(f=>f[0]==='forms');
 const segN=(co,k)=>(typeof SEG_NM!=='undefined'&&SEG_NM[co]&&SEG_NM[co][k]?SEG_NM[co][k][0]:k);
 const segsOf=co=>{const L=co&&typeof cmSegs==='function'&&cmSegs(co);return L&&L.length>1?L:null};
 Object.defineProperty(m,'f',{configurable:true,get(){const L=segsOf(S.cmhK);return L?[...base,...L.map(([k])=>['forms_'+k,'Lead form IDs → '+segN(S.cmhK,k),'txt','Form IDs, comma separated — leads from these forms go only to '+segN(S.cmhK,k).split(' · ').pop()])]:[...base,one]}});
 const _sv=A.cmhConnSave;A.cmhConnSave=async e=>{const co=e.dataset.k,L=e.dataset.t==='meta'&&segsOf(co);
  if(L){const v=cmhConn(co,'meta'),all=L.map(([k])=>{const el=document.getElementById('cf_forms_'+k);return [k,el?el.value.split(/[\s,;]+/).filter(Boolean):[]]});
   const seen={};for(const [k,ids] of all)for(const id of ids){if(seen[id]&&seen[id]!==k)return toast(`Form ${id} is in both boxes — keep it in one CRM only`);seen[id]=k}
   await _sv(e);if(cmLive()){try{await lapi('POST','/api/cm/keys',{co,type:'meta',secrets:Object.fromEntries(all.map(([k,ids])=>['forms_'+k,ids.join(',')]))});toast('Saved · each form now feeds its own CRM')}catch(x){toast('Form IDs not saved on the server: '+x.message)}}
   reroute(co);return}
  return _sv(e)};
 /* leads already here: move them to the CRM their form belongs to (not if someone moved the lead by hand) */
 const reroute=co=>{const v=((D.cmConn||{})[co]||{}).meta||{},L=segsOf(co);if(!L)return;const map={};L.forEach(([k])=>String(v['forms_'+k]||'').split(/[\s,;]+/).filter(Boolean).forEach(id=>map[id]=k));if(!Object.keys(map).length)return;let ch=0;
  (D.wa||[]).forEach(c=>{if(c.co!==co||c.segHand||!c.metaForm)return;const k=map[c.metaForm];if(k&&(c.seg||'')!==k){c.seg=k;c.hrSorted=1;try{waLog(c,'Moved to '+segN(co,k)+' (its Meta form belongs to this CRM)')}catch(x){}ch=1}});if(ch)save()};
 setTimeout(()=>Object.keys(D.cmConn||{}).forEach(reroute),6000);setInterval(()=>Object.keys(D.cmConn||{}).forEach(reroute),120000)}}
/* 29 Dec (Darshan): the "Drop here to move to …" strip sometimes stayed on screen after a drag (and followed to Tasks).
   It now always goes away when the drag ends, on any drop, on Esc, on leaving the CRM, and when nothing is being dragged. */
{let dragging=0;const clear=()=>document.querySelectorAll('.cmsegdrop').forEach(x=>x.remove());
 document.addEventListener('dragstart',()=>{dragging=1},true);
 ['dragend','drop'].forEach(t=>document.addEventListener(t,()=>{dragging=0;setTimeout(clear,30)},true));
 ['pointerup','mouseup','touchend','blur','visibilitychange'].forEach(t=>(t==='blur'?window:document).addEventListener(t,()=>setTimeout(()=>{if(!dragging)clear()},120),true));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){dragging=0;clear()}});
 const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(S.v!=='crm'||!dragging)clear()}catch(x){}return o};
 setInterval(()=>{if(!dragging&&document.querySelector('.cmsegdrop'))clear()},2000)}
