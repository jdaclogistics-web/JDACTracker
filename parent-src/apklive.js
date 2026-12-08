/* ===================== Inside the APK: keep the app updating itself =====================
   Admin logins open this panel straight away. The app's updater must hear "app is OK" from every screen,
   otherwise it rolls the update back. Also checks for a newer version on open and when the app comes back. */
(function(){const C=window.Capacitor;if(!C||!(C.isNativePlatform&&C.isNativePlatform())||window.parent!==window)return;
 let U;try{U=C.registerPlugin?C.registerPlugin('CapacitorUpdater'):(C.Plugins||{}).CapacitorUpdater}catch(x){}if(!U)return;
 try{U.notifyAppReady()}catch(x){}
 const FEED='https://raw.githubusercontent.com/jdaclogistics-web/JDACTracker/live/version.json';let busy=false;
 async function chk(loud){if(busy)return false;busy=true;const say=m=>{if(loud)try{toast(m)}catch(x){}};try{const r=await fetch(FEED+'?t='+Date.now(),{cache:'no-store'});if(!r.ok){say('Could not reach the update server');return false}const v=await r.json();if(!v||!v.version||!v.url)return false;
  const cur=await U.current().catch(()=>null);if(cur&&cur.bundle&&cur.bundle.version===v.version){say('App is up to date ✓');return false}
  try{toast('New update downloading…');try{window.ldrShow&&window.ldrShow('Downloading the new version')}catch(_){}}catch(x){}const b=await U.download({url:v.url,version:v.version});try{toast('Updated — app is restarting');try{window.ldrShow&&window.ldrShow('Installing the update')}catch(_){}}catch(x){}await U.set(b);return true}catch(e){console.warn('apk update',e);say('Update failed: '+((e&&e.message)||e)+' — install the latest APK from Settings');return false}finally{busy=false}}
 window.apkUpdateNow=chk;
 setTimeout(chk,2500);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')chk()});setInterval(()=>{if(document.visibilityState==='visible')chk()},300000)})();
