/* ===================== Inside the employee Android app (panel.html?app=1) =====================
   The APK shows this same panel for Tasks, so the phone app looks and works exactly like the website.
   The app keeps its own Home (attendance, GPS, selfie), Chat and Me; here only Tasks is shown, without the
   panel's own bottom bar / sidebar. Login is shared with the app (same saved token). */
const APPM=/[?&]app=1/.test(location.search);
if(APPM){document.documentElement.classList.add('inapp');S.v='tasks';
 /* 23 Dec: the app's Mail button opens the company mailbox here (same screen as the website) */
 {const m=location.search.match(/[?&]open=(\w+)/);if(m&&!['mail','more'].includes(m[1])){S.v=m[1];S.appV=m[1]}if(m&&m[1]==='more')setTimeout(()=>{try{A.mobMore()}catch(x){}},900)}
 if(/[?&]open=mail/.test(location.search)){S.appMail=1;S.v='chat';S.chm='email';document.documentElement.classList.add('inapp-mail')}
setTimeout(()=>{try{render()}catch(x){}},0);
 /* 23 Dec: the app opens any panel section it is sent to (Orders, CRM, Accounts, HR Desk, Wallet, Contacts…) — only the panel's own Home stays the app's Home */
 S.appV=S.appV||'tasks';
 const OPENV=(location.search.match(/[?&]open=(\w+)/)||[])[1];let openDone=!OPENV||['mail','more'].includes(OPENV);
 {const _r=render;render=function(){if(!openDone){openDone=true;S.v=OPENV;S.appV=OPENV}if(S.appMail){S.v='chat';S.chm='email'}else if((!S.v||S.v==='home')&&(!LIVE||LV.ok))S.v=S.appV||'tasks';else if(S.v&&S.v!=='chat'&&S.v!=='home'&&typeof allowed==='function'&&LIVE&&LV.ok&&!allowed(S.v)&&!['co','orders'].includes(S.v))S.v='tasks';return _r.apply(this,arguments)}}
 window.addEventListener('message',e=>{const d=e.data||{};if(d.jdacGo==='tasks'){S.appMail=0;document.documentElement.classList.remove('inapp-mail');S.v='tasks';S.appV='tasks';try{closeM()}catch(x){}render()}if(d.jdacGo&&!['tasks','mail','more'].includes(d.jdacGo)){S.appMail=0;document.documentElement.classList.remove('inapp-mail');S.v=d.jdacGo;S.appV=d.jdacGo;try{closeM()}catch(x){}render()}if(d.jdacGo==='more'){S.appMail=0;document.documentElement.classList.remove('inapp-mail');if(!S.v||S.v==='home')S.v='tasks';try{closeM()}catch(x){}render();setTimeout(()=>{try{A.mobMore()}catch(x){}},60)}if(d.jdacGo==='mail'){S.appMail=1;document.documentElement.classList.add('inapp-mail');S.v='chat';S.chm='email';S.pmOld=0;try{closeM()}catch(x){}render()}if(d.jdacReload){try{if(typeof tsPull==='function')tsPull()}catch(x){}}});
 const tell=()=>{try{parent.postMessage({jdacPanel:'ready',open:(myTasks()||[]).filter(t=>t.st!=='Done'&&(t.o===S.me||(t.with||[]).includes(S.me))).length},'*')}catch(x){}};
 setTimeout(tell,1500);setInterval(tell,30000);
 document.head.insertAdjacentHTML('beforeend',`<style>
 html.inapp .bnav,html.inapp .mnav,html.inapp .sb,html.inapp .sidebar,html.inapp .mtopbar,html.inapp .mhead{display:none!important}
 html.inapp body{padding-bottom:0!important}
 html.inapp-mail .mctop3,html.inapp-mail .mctabs,html.inapp-mail .pm-back{display:none!important}
 html.inapp .mtkfab,html.inapp .mtfab{bottom:calc(18px + env(safe-area-inset-bottom))!important}
 </style>`)}
