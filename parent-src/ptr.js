/* ===================== Phone: pull down to refresh + ↻ refresh button =====================
   At the top of any screen, drag a finger down → "Release to refresh" → page reloads with fresh data
   (login stays). A small ↻ button (bottom-left) does the same with one tap. Not while a pop-up is open. */
const PTR={y0:0,x0:0,on:false,d:0};
const ptrGo=()=>{const el=document.querySelector('.ptrb');el&&el.classList.add('spin');try{sessionStorage.setItem('jdac_ptr_v',S.v||'')}catch(x){}setTimeout(async()=>{
 /* inside the employee app's Tasks screen: the app itself checks for an update, then reloads this screen */
 if(typeof APPM!=='undefined'&&APPM&&window.parent!==window){try{parent.postMessage({jdacRefresh:1},'*')}catch(x){}return}
 /* phone app (admin screen): get the newest version first */
 /* 16 Dec: phone app (admin screen) — pull down / ↻ = the full Sync in place (no app restart). App updates download quietly and apply at next open. */
 if(window.Capacitor&&typeof A!=='undefined'&&typeof A.appSync==='function'&&typeof tsOn==='function'&&tsOn()){try{await A.appSync()}catch(x){}const el2=document.querySelector('.ptrb');el2&&el2.classList.remove('spin');try{ptrShow(0)}catch(x){}return}
 if(typeof window.ptrGoFresh==='function')window.ptrGoFresh();else location.reload()},150)};
const ptrTop=t=>{for(let e=t;e&&e!==document.body;e=e.parentElement){const cs=getComputedStyle(e);if(/(auto|scroll)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+2&&e.scrollTop>0)return false}return (document.scrollingElement||document.documentElement).scrollTop<=0};
const ptrBlock=()=>document.querySelector('.sheet,.ov.on,.tmplay,.modal.on,dialog[open]')||document.documentElement.classList.contains('mconvon');
document.addEventListener('touchstart',e=>{if(!isMob()||e.touches.length!==1||ptrBlock()||!ptrTop(e.target)){PTR.on=false;return}PTR.on=true;PTR.y0=e.touches[0].clientY;PTR.x0=e.touches[0].clientX;PTR.d=0},{passive:true});
document.addEventListener('touchmove',e=>{if(!PTR.on)return;const dy=e.touches[0].clientY-PTR.y0,dx=Math.abs(e.touches[0].clientX-PTR.x0);if(dx>dy||dy<0){if(PTR.d)ptrShow(0);PTR.on=dy>=0&&dx<=dy;return}PTR.d=dy;ptrShow(dy)},{passive:true});
document.addEventListener('touchend',()=>{if(!PTR.on)return;PTR.on=false;if(PTR.d>90){ptrShow(90,1);ptrGo()}else ptrShow(0)},{passive:true});
function ptrShow(d,go){let el=document.querySelector('.ptri');if(!el){document.body.insertAdjacentHTML('beforeend','<div class="ptri"><i>↻</i><span></span></div>');el=document.querySelector('.ptri')}
 const h=Math.min(d,110);el.style.transform=`translate(-50%,${h-60}px)`;el.style.opacity=d>8?1:0;el.querySelector('i').style.transform=`rotate(${h*3}deg)`;el.querySelector('span').textContent=go?'Refreshing…':d>90?'Release to refresh':'Pull to refresh';el.classList.toggle('spin',!!go)}
/* ↻ button */
function ptrBtn(){if(document.querySelector('.ptrb'))return;document.body.insertAdjacentHTML('beforeend','<button class="ptrb" aria-label="Refresh" title="Refresh">↻</button>');document.querySelector('.ptrb').onclick=ptrGo}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{ptrBtn();const b=document.querySelector('.ptrb');b&&(b.classList.toggle('dsk',!isMob()))}catch(x){}return o}}
/* after a refresh, come back to the same section */
try{const v=sessionStorage.getItem('jdac_ptr_v');if(v){sessionStorage.removeItem('jdac_ptr_v');if(!APPM&&v!==S.v){S.v=v;setTimeout(()=>{try{render()}catch(x){}},50)}}}catch(x){}
document.head.insertAdjacentHTML('beforeend',`<style>
.ptri{position:fixed;left:50%;top:0;z-index:300;display:flex;align-items:center;gap:8px;background:#fff;color:#1B2A6B;border-radius:999px;padding:8px 14px 8px 10px;box-shadow:0 6px 20px rgba(16,24,40,.18);font:700 13px Inter,system-ui,sans-serif;opacity:0;transform:translate(-50%,-60px);pointer-events:none;transition:opacity .15s}
.ptri i{font-style:normal;font-size:18px;display:inline-block;width:20px;text-align:center}
.ptri.spin i,.ptrb.spin{animation:ptrs .7s linear infinite}@keyframes ptrs{to{transform:rotate(360deg)}}
.ptrb{position:fixed;left:12px;bottom:calc(80px + env(safe-area-inset-bottom));z-index:60;width:40px;height:40px;border-radius:50%;border:1px solid var(--line,#E4E7EC);background:rgba(255,255,255,.95);color:#1B2A6B;font-size:20px;line-height:1;box-shadow:0 4px 14px rgba(16,24,40,.14);cursor:pointer}
html:not(.mob) .ptrb{bottom:18px;left:auto;right:18px}html.inapp .ptrb{bottom:calc(14px + env(safe-area-inset-bottom))}
html.mob.mconvon .ptrb{display:none}body:has(.gabar) .ptrb{bottom:calc(150px + env(safe-area-inset-bottom))}
</style>`);
