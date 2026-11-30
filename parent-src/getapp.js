/* ===================== "Get the app" on phones (website only, not inside the APK) =====================
   Android: big button to download the JDAC app (APK). Also registers the website so Chrome can "Install" it. */
const APK_URL='https://github.com/jdaclogistics-web/JDACTracker/releases/download/apk-latest/JDAC-Tracker.apk';
try{if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(x){}
const gaShow=()=>!APPM&&!/[?&]apk=1/.test(location.search)&&!window.Capacitor&&/Android/i.test(navigator.userAgent)&&!/[?&]app=1/.test(location.search)&&!matchMedia('(display-mode: standalone)').matches;
function gaBar(){if(!gaShow()||document.querySelector('.gabar'))return;let off=0;try{off=+localStorage.getItem('jdac_ga_off')||0}catch(x){}if(Date.now()-off<3*864e5&&!document.querySelector('.lvwrap'))return;
 const box=document.querySelector('.lvcard')||document.body;const html=`<div class="gabar"><span>📲 <b>JDAC app</b> for attendance, tasks & chat</span><a class="gabtn" href="${APK_URL}" download>Download app</a>${box===document.body?'<button class="gax" aria-label="Close">✕</button>':''}</div>`;
 box===document.body?document.body.insertAdjacentHTML('beforeend',html):box.insertAdjacentHTML('beforeend',html);
 const x=document.querySelector('.gax');x&&(x.onclick=()=>{try{localStorage.setItem('jdac_ga_off',Date.now())}catch(_){}document.querySelector('.gabar').remove()})}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{gaBar()}catch(x){}return o}}setTimeout(()=>{try{gaBar()}catch(x){}},800);
document.head.insertAdjacentHTML('beforeend',`<style>
.gabar{position:fixed;left:10px;right:10px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:90;display:flex;align-items:center;gap:8px;background:#1B2A6B;color:#fff;border-radius:14px;padding:10px 10px 10px 14px;box-shadow:0 8px 24px rgba(0,0,0,.25);font-size:13px}
.gabar span{flex:1;min-width:0}.gabtn{background:#F47A20;color:#fff!important;font-weight:800;border-radius:10px;padding:9px 12px;text-decoration:none;white-space:nowrap}
.gax{border:0;background:transparent;color:#fff;font-size:15px;padding:4px 6px;cursor:pointer}
.lvcard .gabar{position:static;margin-top:16px;box-shadow:none}body:has(.sheet) .gabar,body:has(.amc) .gabar{display:none}
</style>`);
