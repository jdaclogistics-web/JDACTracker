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
