/* ===================== Always the newest version =====================
   The website checks for a newer build when opened, every 3 minutes and whenever the tab comes back.
   If there is one, it reloads by itself (or shows "Update ready" if something is being typed / a pop-up is open).
   Pull-to-refresh and ↻ always load the newest files (no stale browser copy). */
const WV={shown:false};
const wvFresh=()=>{const u=new URL(location.href);u.searchParams.set('r',Date.now().toString(36));return u.toString()};
try{const u=new URL(location.href);if(u.searchParams.has('r')){u.searchParams.delete('r');history.replaceState(null,'',u.pathname+(u.search||'')+u.hash)}}catch(x){}
const wvBusy=()=>document.querySelector('.sheet,.amc,.sfc,.tmplay')||(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&document.activeElement.value);
async function wvCheck(){if(!/^https:/.test(location.protocol)||window.Capacitor||typeof PANEL_BUILD==='undefined')return;try{const t=await (await fetch(location.pathname+'?v='+Date.now(),{cache:'no-store'})).text();const m=t.match(/PANEL_BUILD='(\w+)'/);if(!m||m[1]===PANEL_BUILD)return;
 if(!wvBusy()){location.replace(wvFresh());return}if(WV.shown)return;WV.shown=true;document.body.insertAdjacentHTML('beforeend','<button class="wvbar">✨ New version ready — tap to update</button>');document.querySelector('.wvbar').onclick=()=>location.replace(wvFresh())}catch(x){}}
setTimeout(wvCheck,4000);setInterval(()=>{if(document.visibilityState==='visible')wvCheck()},180000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')wvCheck()});
/* pull-to-refresh / ↻ → newest files */
try{if(typeof ptrGo==='function'){window.ptrGoFresh=()=>{try{sessionStorage.setItem('jdac_ptr_v',S.v||'')}catch(x){}location.replace(wvFresh())}}}catch(x){}
document.head.insertAdjacentHTML('beforeend',`<style>.wvbar{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);z-index:600;border:0;border-radius:999px;background:#1B2A6B;color:#fff;font:700 13.5px Inter,system-ui,sans-serif;padding:10px 16px;box-shadow:0 8px 20px rgba(0,0,0,.25);cursor:pointer}</style>`);
