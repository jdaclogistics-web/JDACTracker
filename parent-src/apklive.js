/* ===================== Inside the APK: keep the app updating itself =====================
   Admin logins open this panel straight away. The app's updater must hear "app is OK" from every screen,
   otherwise it rolls the update back. Also checks for a newer version on open and when the app comes back. */
(function(){const C=window.Capacitor;if(!C||!(C.isNativePlatform&&C.isNativePlatform())||window.parent!==window)return;
 let U;try{U=C.registerPlugin?C.registerPlugin('CapacitorUpdater'):(C.Plugins||{}).CapacitorUpdater}catch(x){}if(!U)return;
 try{U.notifyAppReady()}catch(x){}
 const FEED='https://jdac-tracker-api.jdaclogistics.workers.dev/app/version.json' /* 16 Dec: through our own server — GitHub fails on some networks */;let busy=false;
 /* 9 Dec fix: never block the screen while downloading (small bar at the top instead), give up after 2 min,
    and reuse a copy that was already downloaded (the app's own updater may have fetched it a moment earlier). */
 const bar=(pc,msg)=>{let x=document.getElementById('apkbar');if(pc===null){x&&x.remove();return}if(!x){x=document.createElement('div');x.id='apkbar';x.style.cssText='position:fixed;left:0;right:0;top:0;z-index:99999;background:#1F3780;color:#fff;font:600 12.5px/1.2 system-ui,sans-serif;padding:calc(env(safe-area-inset-top,0px) + 6px) 14px 7px;display:flex;gap:10px;align-items:center;box-shadow:0 2px 8px rgba(0,0,0,.2)';document.body.appendChild(x)}
  x.innerHTML=`<span style="flex:1">${msg}</span><span style="width:90px;height:5px;border-radius:3px;background:rgba(255,255,255,.25);overflow:hidden"><i style="display:block;height:100%;width:${Math.max(4,pc|0)}%;background:#F57C2B"></i></span>`};
 try{U.addListener&&U.addListener('download',i=>{if(busy&&i&&i.percent!=null)bar(i.percent,'Updating the app… '+(i.percent|0)+'%')})}catch(x){}
 const clearOv=()=>{try{document.getElementById('ldrOv')?.remove()}catch(x){}};
 const within=(p,ms)=>Promise.race([p,new Promise((_,rj)=>setTimeout(()=>rj(new Error('took too long')),ms))]);
 async function chk(loud){if(busy)return false;busy=true;const say=m=>{if(loud)try{toast(m)}catch(x){}};try{const r=await fetch(FEED+'?t='+Date.now(),{cache:'no-store'});if(!r.ok){say('Could not reach the update server');return false}const v=await r.json();if(!v||!v.version||!v.url)return false;
  const cur=await U.current().catch(()=>null);if(cur&&cur.bundle&&cur.bundle.version===v.version){say('App is up to date ✓');return false}
  let b=null;try{const L=await U.list();b=((L&&L.bundles)||[]).find(x=>x.version===v.version&&!/error|delete/i.test(x.status||''))||null}catch(x){}
  if(!loud){/* 12 Dec: quiet — download in the background, never restart while someone is working */
   if(!b)b=await within(U.download({url:v.url,version:v.version}),300000);try{await U.next({id:b.id})}catch(x){}readyChip(b);return true}
  if(!b){bar(3,'Updating the app…');b=await within(U.download({url:v.url,version:v.version}),120000)}
  bar(100,'Update ready — restarting…');await new Promise(r=>setTimeout(r,400));await U.set(b);return true}
  catch(e){console.warn('apk update',e);bar(null);clearOv();say('Update failed: '+((e&&e.message)||e)+' — tap Sync to try again');return false}finally{busy=false;setTimeout(()=>{bar(null);clearOv()},1500)}}
 function readyChip(b){if(document.getElementById('apkrdy'))return;const x=document.createElement('button');x.id='apkrdy';x.type='button';x.textContent='✨ New version ready · Tap to update';
  x.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 84px);z-index:99998;border:0;border-radius:999px;background:#1F3780;color:#fff;font:600 13px system-ui,sans-serif;padding:10px 16px;box-shadow:0 6px 18px rgba(0,0,0,.25)';
  x.onclick=async()=>{x.textContent='Updating…';try{await U.set(b)}catch(e){x.remove()}};document.body.appendChild(x)}
 window.apkUpdateNow=chk;
 setTimeout(chk,2500);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')chk()});setInterval(()=>{if(document.visibilityState==='visible')chk()},300000)})();
