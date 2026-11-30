/* ===================== Inside the APK: keep the app updating itself =====================
   Admin logins open this panel straight away. The app's updater must hear "app is OK" from every screen,
   otherwise it rolls the update back. Also checks for a newer version on open and when the app comes back. */
(function(){const C=window.Capacitor;if(!C||!(C.isNativePlatform&&C.isNativePlatform())||window.parent!==window)return;
 let U;try{U=C.registerPlugin?C.registerPlugin('CapacitorUpdater'):(C.Plugins||{}).CapacitorUpdater}catch(x){}if(!U)return;
 try{U.notifyAppReady()}catch(x){}
 const FEED='https://raw.githubusercontent.com/jdaclogistics-web/JDACTracker/live/version.json';let busy=false;
 async function chk(){if(busy)return false;busy=true;try{const r=await fetch(FEED+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=await r.json();if(!v||!v.version||!v.url)return;
  const cur=await U.current().catch(()=>null);if(cur&&cur.bundle&&cur.bundle.version===v.version)return false;
  try{toast('New update downloading…')}catch(x){}const b=await U.download({url:v.url,version:v.version});try{toast('Updated — app is restarting')}catch(x){}await U.set(b);return true}catch(e){console.warn('apk update',e);return false}finally{busy=false}}
 window.apkUpdateNow=chk;
 setTimeout(chk,2500);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')chk()})})();
