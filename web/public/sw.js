// Lets Chrome / iPhone install JDAC as an app. Always uses the network (live data).
// Also shows task / @mention alerts sent by Web Push (iPhone home-screen app, desktop browsers).
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
/* Fast loading (12 Dec 2026): the JDAC Parent page (~3 MB) is kept on the device, so it opens straight away.
   A fresh copy is saved in the background every time; the page's own version check reloads when a newer build is live.
   Pull-to-refresh / "New version ready" (?r=…) always get the newest file from the network. Live data is never cached. */
const PG='jdac-page-v1'; /* v2 15 Dec */
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||q.mode!=='navigate')return;
 const u=new URL(q.url),root=new URL(self.registration.scope);if(u.origin!==root.origin)return;
 if(u.pathname!==root.pathname&&u.pathname!==root.pathname+'index.html')return;
 const key=root.href;
 const net=fetch(q,{cache:'no-store'}).then(r=>{if(r&&r.ok&&r.type==='basic'){const c=r.clone();caches.open(PG).then(x=>x.put(key,c)).catch(()=>{})}return r});
 if(u.searchParams.has('r')){e.respondWith(net.catch(()=>caches.match(key).then(c=>c||Response.error())));return}
 /* 15 Dec: newest page first (no old screen flashing before the new one); the saved copy is used only if the network is slow (>3 s) or offline */
 e.respondWith(new Promise(res=>{let done=false;const fb=()=>caches.match(key).then(c=>{if(!done&&c){done=true;res(c)}});const t=setTimeout(fb,3000);
  net.then(r=>{clearTimeout(t);if(!done){done=true;res(r)}}).catch(()=>{clearTimeout(t);caches.match(key).then(c=>{if(!done){done=true;res(c||Response.error())}})})}))});
const RC=(k,e)=>k?fetch('https://jdac-tracker-api.jdaclogistics.workers.dev/api/alerts/r',{method:'POST',mode:'no-cors',keepalive:true,body:JSON.stringify({k,e,v:'web'})}).catch(()=>{}):0; /* 28 Dec: received / opened ticks */
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){d={title:'JDAC Tracker',body:e.data?e.data.text():''}}
 const data=d.data||{};e.waitUntil(Promise.all([RC(data.k,'got'),self.registration.showNotification(d.title||'JDAC Tracker',{body:d.body||'',tag:d.tag,data,icon:'icon-192.png',badge:'icon-192.png',renotify:!!d.tag}),self.navigator&&self.navigator.setAppBadge?self.navigator.setAppBadge().catch(()=>{}):0]))});
self.addEventListener('notificationclick',e=>{e.notification.close();const d=e.notification.data||{};e.waitUntil(Promise.resolve(RC(d.k,'open')));const q=d.taskId?('?task='+encodeURIComponent(d.taskId)):'';
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L){if('focus' in c){c.postMessage({jdacOpenTask:d.taskId||'',tab:d.tab||''});return c.focus()}}return self.clients.openWindow(self.registration.scope+q)}))});
