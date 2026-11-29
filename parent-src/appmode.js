/* ===================== Inside the employee Android app (panel.html?app=1) =====================
   The APK shows this same panel for Tasks, so the phone app looks and works exactly like the website.
   The app keeps its own Home (attendance, GPS, selfie), Chat and Me; here only Tasks is shown, without the
   panel's own bottom bar / sidebar. Login is shared with the app (same saved token). */
const APPM=/[?&]app=1/.test(location.search);
if(APPM){document.documentElement.classList.add('inapp');S.v='tasks';setTimeout(()=>{try{render()}catch(x){}},0);
 {const _r=render;render=function(){if(S.v!=='tasks'&&(!LIVE||LV.ok))S.v='tasks';return _r.apply(this,arguments)}}
 window.addEventListener('message',e=>{const d=e.data||{};if(d.jdacGo==='tasks'){S.v='tasks';try{closeM()}catch(x){}render()}if(d.jdacReload){try{if(typeof tsPull==='function')tsPull()}catch(x){}}});
 const tell=()=>{try{parent.postMessage({jdacPanel:'ready',open:(myTasks()||[]).filter(t=>t.st!=='Done'&&(t.o===S.me||(t.with||[]).includes(S.me))).length},'*')}catch(x){}};
 setTimeout(tell,1500);setInterval(tell,30000);
 document.head.insertAdjacentHTML('beforeend',`<style>
 html.inapp .bnav,html.inapp .mnav,html.inapp .sb,html.inapp .sidebar,html.inapp .mtopbar,html.inapp .mhead{display:none!important}
 html.inapp body{padding-bottom:0!important}
 html.inapp .mtkfab,html.inapp .mtfab{bottom:calc(18px + env(safe-area-inset-bottom))!important}
 </style>`)}
