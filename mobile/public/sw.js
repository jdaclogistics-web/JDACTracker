// Lets Chrome / iPhone install JDAC as an app. Always uses the network (live data).
// Also shows task / @mention alerts sent by Web Push (iPhone home-screen app, desktop browsers).
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',()=>{});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){d={title:'JDAC Tracker',body:e.data?e.data.text():''}}
 const data=d.data||{};e.waitUntil(Promise.all([self.registration.showNotification(d.title||'JDAC Tracker',{body:d.body||'',tag:d.tag,data,icon:'icon-192.png',badge:'icon-192.png',renotify:!!d.tag}),self.navigator&&self.navigator.setAppBadge?self.navigator.setAppBadge().catch(()=>{}):0]))});
self.addEventListener('notificationclick',e=>{e.notification.close();const d=e.notification.data||{},q=d.taskId?('?task='+encodeURIComponent(d.taskId)):'';
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L){if('focus' in c){c.postMessage({jdacOpenTask:d.taskId||'',tab:d.tab||''});return c.focus()}}return self.clients.openWindow(self.registration.scope+q)}))});
