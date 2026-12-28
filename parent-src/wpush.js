/* 11 Dec (Darshan): alerts on iPhone too.
   1) Web Push: iPhone (JDAC added to Home Screen from Safari, iOS 16.4+) and desktop browsers ring like a normal
      notification even when the app is closed; tapping it opens the task.
   2) Fallback for every phone/browser: the server keeps each alert; when the app is open (or opened later) a pop-up
      with a sound shows it, so nobody misses a tag or a task. */
const WP={on:0,shown:new Set()};
const wpNative=()=>!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
const wpIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const wpStand=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const wpOk=()=>!wpNative()&&location.protocol==='https:'&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const wpKey=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
async function wpSub(ask){if(!wpOk()||typeof LIVE==='undefined'||!LIVE||!LV.ok)return 'no';
 let p=Notification.permission;if(p==='default'&&ask)p=await Notification.requestPermission();if(p!=='granted')return p;
 const reg=await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;
 let s=await reg.pushManager.getSubscription();if(!s){const {key}=await lapi('GET','/api/webpush/key');s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:wpKey(key)})}
 await lapi('POST','/api/webpush/sub',{sub:s.toJSON()});return 'granted'}
A.wpOn=async()=>{try{toast('Switching alerts on…');const r=await wpSub(true);if(r!=='granted'){toast(r==='denied'?'Alerts are blocked. Allow notifications for JDAC in phone Settings.':'Alerts not switched on');return}
 const t=await lapi('POST','/api/push/test',{});toast(t.sent?'Alerts are on ✅ — a test alert was sent':'Alerts are on ✅');wpBar()}catch(x){toast('Could not switch alerts on: '+(x.message||x))}};
A.wpOff=()=>{try{localStorage.setItem('jdac_wp_off',Date.now())}catch(x){}const b=document.querySelector('.wpbar');b&&b.remove()};
function wpBar(){const old=document.querySelector('.wpbar');if(typeof LIVE==='undefined'||!LIVE||!LV.ok||wpNative()){old&&old.remove();return}
 let off=0;try{off=+localStorage.getItem('jdac_wp_off')||0}catch(x){}if(Date.now()-off<2*864e5){old&&old.remove();return}
 let html='';
 if(wpIOS()&&!wpStand()&&/Mobi|iPhone/.test(navigator.userAgent))html=`<span>🔔 <b>Get task alerts on iPhone:</b> tap <b>Share</b> → <b>Add to Home Screen</b>, then open JDAC from that icon.</span>`;
 else if(wpOk()&&Notification.permission==='default')html=`<span>🔔 <b>Turn on alerts</b> for new tasks and @mentions on this device</span><button class="wpgo" data-a="wpOn">Turn on</button>`;
 if(!html){old&&old.remove();return}if(old)return;
 document.body.insertAdjacentHTML('beforeend',`<div class="wpbar" role="status">${html}<button class="wpx" data-a="wpOff" aria-label="Close">✕</button></div>`)}
/* in-app pop-up for alerts (works on every phone, push or not) */
function wpBeep(){try{const c=new (window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.frequency.value=880;o.connect(g);g.connect(c.destination);g.gain.setValueAtTime(.001,c.currentTime);g.gain.exponentialRampToValueAtTime(.25,c.currentTime+.02);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.45);o.start();o.stop(c.currentTime+.5)}catch(x){}try{navigator.vibrate&&navigator.vibrate([120,60,120])}catch(x){}}
async function wpPoll(){if(window.parent!==window)return;/* inside the phone app the app itself shows the pop-up */if(typeof LIVE==='undefined'||!LIVE||!LV.ok||document.hidden)return;let r;try{r=await lapi('GET','/api/alerts'+(phDev()?'?d='+encodeURIComponent(phDev()):''))}catch(x){return}
 phClear(r.alerts||[]);
 nfSetN((r.alerts||[]).length);const L=(r.alerts||[]).filter(a=>!WP.shown.has(a.id));if(!L.length)return;L.forEach(a=>WP.shown.add(a.id));WP.last=(r.alerts||[]);wpBeep();
 let box=document.querySelector('.wpbox');if(!box){document.body.insertAdjacentHTML('beforeend','<div class="wpbox" aria-live="polite"></div>');box=document.querySelector('.wpbox')}
 L.slice(0,4).reverse().forEach(a=>box.insertAdjacentHTML('afterbegin',`<div class="wpcard" data-id="${a.id}"><button class="wpcx" data-a="wpSeen" data-id="${a.id}" aria-label="Dismiss">✕</button><button class="wpcb" data-a="wpOpen" data-id="${a.id}" data-t="${h(String((a.data||{}).taskId||''))}"><b>🔔 ${h(a.title||'JDAC')}</b><span>${h(a.body||'')}</span></button></div>`));
 if(L.length>4)toast(`+${L.length-4} more alerts`)}
A.wpSeen=(e,how)=>{const id=e.dataset.id;lapi('POST','/api/alerts/seen',{ids:[id],how:how==='open'?'open':'x'}).catch(()=>{});const c=document.querySelector(`.wpcard[data-id="${id}"]`);c&&c.remove()};
A.wpOpen=e=>{const a=(WP.last||[]).find(x=>String(x.id)===e.dataset.id);A.wpSeen(e,'open');nfSetN(NF.n-1);if(a)nfOpen(a,document.querySelector('.wpcard')?()=>nfShow():null)};
try{navigator.serviceWorker&&navigator.serviceWorker.addEventListener('message',ev=>{const d=ev.data||{};if(d.jdacOpenTask){let n=0;const tr=()=>{if(!tkOpenFromAlert(d.jdacOpenTask)&&++n<10)setTimeout(tr,700)};tr()}})}catch(x){}
setInterval(wpPoll,8000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){wpPoll();try{navigator.clearAppBadge&&navigator.clearAppBadge()}catch(x){}}});
setTimeout(()=>{wpPoll();wpBar();try{if(wpOk()&&Notification.permission==='granted')wpSub(false).catch(()=>{})}catch(x){}},4000);
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{wpBar()}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
.wpbar{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:90;display:flex;gap:10px;align-items:center;max-width:min(560px,94vw);padding:10px 12px 10px 16px;border-radius:16px;background:#0E1B3D;color:#fff;font-size:13.5px;box-shadow:0 18px 40px -16px rgba(0,0,0,.55)}
.wpbar b{color:#FFD27A}.wpgo{background:#2F6BE0;color:#fff;border:0;border-radius:10px;padding:8px 14px;font-weight:700;white-space:nowrap;cursor:pointer}.wpx{background:none;border:0;color:#9FB0D6;font-size:16px;cursor:pointer;padding:4px}
.wpbox{position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);right:12px;z-index:9999;display:flex;flex-direction:column;gap:8px;width:min(360px,92vw)}
.wpcard{position:relative;background:#fff;border:1px solid #DCE6F7;border-left:4px solid #2F6BE0;border-radius:14px;box-shadow:0 18px 36px -16px rgba(16,40,80,.45);animation:wpin .25s ease-out}
.wpcb{display:flex;flex-direction:column;gap:3px;text-align:left;width:100%;background:none;border:0;padding:12px 34px 12px 14px;cursor:pointer;font:inherit;color:#0E1B3D}.wpcb span{font-size:13px;color:#4A5873}
.wpcx{position:absolute;top:6px;right:6px;background:none;border:0;color:#8A97B2;font-size:14px;cursor:pointer;padding:4px}
@keyframes wpin{from{transform:translateY(-8px);opacity:0}to{transform:none;opacity:1}}
</style>`);
