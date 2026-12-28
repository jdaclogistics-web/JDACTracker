/* ===== 28 Dec (Darshan): one person, many devices + WhatsApp-style ticks =====
   1 · The morning / evening card is live: a task finished or moved on another device leaves it within seconds; once you used the
       card on one device it does not pop up by itself on the others. Alerts read on one device disappear from the others.
   2 · HR Desk → Employee Master → Phones: phone model, app version, online now, location tracing, and a message straight to the phone.
   3 · Sent alerts: ✓ sent · ✓✓ received · ✓✓ (blue) opened, each with its time. ===== */
const phDev=()=>{try{return (wpNative()?localStorage.getItem('jdac_phonedev'):localStorage.getItem('jdac_webdev'))||''}catch(x){return ''}};
function phReceipt(k,e){if(!k)return;try{const b=JSON.stringify({k,e,v:wpNative()?'phone':'web'});if(!(navigator.sendBeacon&&navigator.sendBeacon(API+'/api/alerts/r',b)))fetch(API+'/api/alerts/r',{method:'POST',mode:'no-cors',keepalive:true,body:b}).catch(()=>{})}catch(x){}}
/* ---- live card ---- */
const TBL={done:{},sig:'',busy:false};
const tbSlot=()=>tbHr()>=17?'pm':'am';
function tbDone(){const s=tbSlot(),k=TODAY+s;if(TBL.done[k])return;TBL.done[k]=1;NFB.auto=false;lapi('POST','/api/tasks/brief/done',{slot:s}).catch(()=>{delete TBL.done[k]})}
const tbSig=d=>JSON.stringify([d.me,d.team]);
async function tbLive(){if(TBL.busy||document.hidden||!document.querySelector('#ov .tbw')||document.querySelector('.tbw [data-busy]'))return;TBL.busy=true;
 try{const old=TB.d?tbSig(TB.d):'',d=await tbLoad(true);if(document.querySelector('#ov .tbw')&&!document.querySelector('.tbw [data-busy]')){
  if(NFB.auto&&d.handled&&d.handled[tbSlot()]&&!TBL.done[TODAY+tbSlot()]){NFB.auto=false;TBL.done[TODAY+tbSlot()]=1;NFB.st=[];closeM();toast('Already checked on your other device ✓')}
  else if(tbSig(d)!==old){const y=nfY();tbDraw(NFB.mode,d);nfY(y)}}}catch(x){}TBL.busy=false}
setInterval(tbLive,20000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tbLive()});
{const _c=closeM;closeM=function(){if(!NFB.in&&document.querySelector('#ov .tbw'))tbDone();return _c.apply(this,arguments)}}
/* ---- alerts read elsewhere leave this device ---- */
let phTags='';
function phClear(L){if(L.length>=20)return;const ids=new Set(L.map(a=>String(a.id)));document.querySelectorAll('.wpcard').forEach(c=>{if(!ids.has(c.dataset.id))c.remove()});
 const tags=new Set(L.map(a=>(a.data||{}).tag).filter(Boolean)),keys=new Set(L.map(a=>a.rk)),sig=[...ids].join();if(sig===phTags)return;phTags=sig;
 const mine=t=>/^(task-|brief-|team-|note-|app-update|lead)/.test(t||'');
 try{if(wpNative()){const P=Capacitor.Plugins&&Capacitor.Plugins.PushNotifications;P&&P.getDeliveredNotifications().then(r=>{const X=(r.notifications||[]).filter(n=>mine(n.tag)&&!tags.has(n.tag)).map(n=>({id:n.id,tag:n.tag}));if(X.length)P.removeDeliveredNotifications({notifications:X})}).catch(()=>{})}
  else if(navigator.serviceWorker)navigator.serviceWorker.getRegistration().then(g=>g&&g.getNotifications?g.getNotifications():[]).then(X=>X.forEach(n=>{if(n.data&&n.data.k&&!keys.has(n.data.k)&&(n.data.tab||'')!=='chat')n.close()})).catch(()=>{})}catch(x){}}
/* ---- a message from Darshan sir / HR ---- */
function phNote(a){const ap=a.data&&a.data.view==='update';sheet(`<div class="phn"><h2>${h(String(a.title||'Message').replace(/^💬\s*/u,''))}</h2><p>${h(a.body||'')}</p><small>${a.at?h(nfDayN(nfIst(a.at).slice(0,10)))+', '+h(nfTime(a.at)):''}</small>${ap&&/Android/i.test(navigator.userAgent)?'<a class="btn w" href="https://ultimate-darkgoldenrod-elk-26.hostingersite.com/JDAC-Tracker.apk" target="_blank" rel="noopener">Install update</a>':''}<button class="btn ${ap?'sec ':''}w" data-a="closeM">OK</button></div>`)}

/* ---- ticks ---- */
const phT=t=>{const d=nfIst(t).slice(0,10);return (d===TODAY?'':new Date(d+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'})+', ')+nfTime(t)};
function phTick(a){if(a.open_at)return ['b','✓✓','Opened'];if(a.read_at)return ['b','✓✓','Seen'];if(a.got_at)return ['g','✓✓','Received'];
 if(!a.tracked)return ['o','·',a.seen?'Seen (no time saved)':'Sent before ticks started'];
 if(a.sent_at)return ['s','✓','Sent, not received yet'];return a.devices?['w','!','Phone refused it']:['w','🕓','Waiting: no phone alerts']}
function phLogRow(a,nm){const [c,m,t]=phTick(a);const st=[['Sent',a.sent_at||a.created_at],['Received',a.got_at],[a.open_at||!a.read_at?'Opened':'Seen',a.open_at||a.read_at]];
 return `<div class="phl"><div class="phl1">${nm?`<b>${h(a.name)}</b>`:''}<span class="pht ${c}"><i>${m}</i> ${t}</span></div><div class="phl2">${h(String(a.title||''))}</div>${a.body?`<small>${h(a.body)}</small>`:''}<div class="phs">${st.map(([k,v])=>`<span class="${v?'':'no'}">${k} <b>${v?phT(v):'—'}</b></span>`).join('')}</div>${a.by_name?`<small>from ${h(a.by_name)}</small>`:''}</div>`}
const PHL={d:null,more:false,k:'all',err:''};
async function phLog(older){const L=PHL.d||[],q=[];if(PHL.k!=='all')q.push('kind='+PHL.k);if(older&&L.length)q.push('before='+L[L.length-1].id);
 try{const r=await lapi('GET','/api/admin/alerts-log'+(q.length?'?'+q.join('&'):''));PHL.d=older?L.concat(r.alerts):r.alerts;PHL.more=r.more;PHL.err='';PHL.long=!!older||(PHL.long&&older)}catch(x){PHL.err=x.message||'Could not load'}phPaint()}
const phOn=()=>S.v==='people'&&S.ptab==='apps';
function phPaint(){if(!phOn()||S.phv!=='log')return;const b=document.getElementById('phlog');if(b)b.innerHTML=phLogHTML()}
function phLogHTML(){if(!PHL.d)return `<p class="nfe">${PHL.err?h(PHL.err):'Loading…'}</p>`;if(!PHL.d.length)return '<p class="nfe">Nothing here.</p>';return `<div class="phgrid">${PHL.d.map(a=>phLogRow(a,true)).join('')}</div>${PHL.more?'<button class="btn sec w" data-a="phMore">Show older</button>':''}`}
setInterval(()=>{if(document.hidden||!phOn())return;if(S.phv==='log'){if(!PHL.long)phLog()}},15000);

/* ---- phone facts ---- */
const phOnl=p=>{const t=Math.max(p.phone?Date.parse(p.phone.last):0,p.web?Date.parse(p.web.last):0);return t&&Date.now()-t<5*6e4};
const phVer=p=>{const x=p.phone;if(!x)return ['r','No phone app'];if(!/push/i.test(x.apk||''))return ['r','Old APK · install new one'];const old=TBV.d&&TBV.d.latest&&x.build&&String(x.build)<TBV.d.latest;return p.receipts?[old?'a':'g',old?'New APK · update waiting':'New APK · up to date']:['a','Older APK · works, no exact received time']};
function phTrace(p){const t=p.trace||{},m=t.at?(Date.now()-Date.parse(t.at))/6e4:1e9;
 if(!t.on)return ['n','Not live-traced · '+(t.start?'marked in '+nfTime(t.start):'not marked in today')];
 if(t.day==='none')return ['n','Not traced now · day not started'];if(t.day==='closed')return ['n','Not traced now · day closed'];
 return m<=15?['g','Traced now · '+tbAgo(t.at)]:['r','Day is open but no location · last '+(t.at?tbAgo(t.at):'never')]}
const phLn=(k,[c,t])=>`<div class="phk"><span>${k}</span><b class="${c}">${h(t)}</b></div>`;
function phFacts(p){const x=p.phone;return phLn('Phone',x?['',(x.model||'Android')+(x.os?' · '+x.os:'')]:['r','Not installed'])+phLn('App',phVer(p))+phLn('Alerts',p.alerts?['g','On']:['r','Off'])+phLn('Tracing',phTrace(p))+phLn('Last open',[phOnl(p)?'g':'',phOnl(p)?'Open now':x?tbAgo(x.last)+' on phone':p.web?tbAgo(p.web.last)+' on web':'—'])}
tbvPage=function(){const d=TBV.d;S.phv=S.phv||'ppl';if(!d){tbvLoad();return '<div class="card" style="padding:18px">Loading phones…</div>'}if(d.err)return `<div class="card" style="padding:18px">${h(d.err)} <button class="lnk" data-a="tbvRe">Try again</button></div>`;
 const tabs=`<div class="nft phtabs"><button class="${S.phv==='ppl'?'on':''}" data-a="phV" data-t="ppl">People & phones</button><button class="${S.phv==='log'?'on':''}" data-a="phV" data-t="log">Sent alerts ✓✓</button><span></span><button class="phre" data-a="tbvRe" aria-label="Refresh">↻</button></div>`;
 if(S.phv==='log'){if(!PHL.d&&!PHL.err)setTimeout(()=>phLog(),0);return tabs+`<p class="phhelp"><span class="pht s"><i>✓</i> sent</span> <span class="pht g"><i>✓✓</i> received by the phone</span> <span class="pht b"><i>✓✓</i> opened or seen</span> <span class="pht w"><i>🕓</i> phone alerts are off, shows when they open the app</span></p>${chips([['all','All'],['msg','Messages'],['wait','Not received yet']],PHL.k,'phK')}<div id="phlog" style="margin-top:10px">${phLogHTML()}</div>`}
 const P=d.people||[],need=P.filter(p=>!p.ok),onl=P.filter(phOnl),ex=P.filter(p=>p.phone&&!p.receipts),F={need,on:onl,old:ex,all:P},f=F[TBV.f]?TBV.f:'all',L=F[f],n=TBV.sel.size;
 return tabs+chips([['all','Everyone',P.length],['on','Open now',onl.length],['need','Needs action',need.length],['old','Older APK',ex.length]],f,'tbvF')+
  `<div class="phact"><button class="btn sm" data-a="phMsg">💬 Message ${n?n+' selected':'these '+L.length}</button><button class="btn sm sec" data-a="tbvRem">⬆️ Ask ${n?n+' selected':'these '+L.length} to update</button>${n?'<button class="lnk" data-a="phNone">Clear</button>':''}</div>
  <div class="phgrid">${L.map(p=>`<div class="phc ${p.ok?'':'bad'}"><label class="phh"><input type="checkbox" data-a="tbvSel" data-id="${p.id}" ${TBV.sel.has(p.id)?'checked':''}><span><b>${h(p.name)}</b><small>${h(p.role||'')}</small></span>${phOnl(p)?'<em>● Open now</em>':''}</label>${phFacts(p)}${p.need.length?`<p class="phneed">${p.need.map(h).join(' · ')}</p>`:''}<div class="phb"><button class="btn sm sec" data-a="phMsg" data-id="${p.id}">💬 Message</button><button class="btn sm sec" data-a="phPer" data-id="${p.id}">✓✓ Alerts</button></div></div>`).join('')||'<p class="nfe">Nobody here.</p>'}</div>
  <p class="xs mut">Latest phone update ${h(String(d.latest||'—').replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2}).*/,'$3/$2 $4:$5'))}. "Open now" means the app or web page was open in the last 5 minutes. Only warehouse and field staff are traced, and only between starting and closing their day.</p>`};
TBV.f='all';
A.phV=e=>{S.phv=e.dataset.t;render()};A.phK=e=>{PHL.k=e.dataset.t;PHL.d=null;PHL.long=false;render()};A.phMore=()=>phLog(true);A.phNone=()=>{TBV.sel.clear();render()};
const phCur=()=>{const P=(TBV.d&&TBV.d.people)||[];if(TBV.sel.size)return [...TBV.sel];const f=TBV.f;return P.filter(p=>f==='need'?!p.ok:f==='on'?phOnl(p):f==='old'?p.phone&&!p.receipts:true).map(p=>p.id)};
const phAsk=(ids,what)=>ids.length<4||confirm(`Send ${what} to ${ids.length} people?`);
A.tbvRem=async()=>{const ids=phCur();if(!ids.length||!phAsk(ids,'the update reminder'))return;try{const r=await lapi('POST','/api/admin/app-remind',{ids});toast(`Reminder sent to ${r.people} · ${r.phones} phone(s)`);TBV.sel.clear();render()}catch(e){toast(e.message||'Could not send')}};
{const _re=A.tbvRe;A.tbvRe=function(){PHL.d=null;PHL.err='';PHL.long=false;return _re.apply(this,arguments)}}
let phTo=[];
A.phMsg=e=>{phTo=e.dataset.id?[+e.dataset.id]:phCur();const P=((TBV.d||{}).people||[]).filter(p=>phTo.includes(p.id));if(!phTo.length)return toast('Choose someone first');
 sheet(`<div class="phn"><h2>Message to ${P.length===1?h(P[0].name):P.length+' people'}</h2>${P.length===1?phFacts(P[0]):`<p class="xs mut">${P.map(p=>h(tbFirst(p.name))).join(', ')}</p>`}<textarea id="phtx" rows="4" maxlength="500" placeholder="Write the message. It rings on the phone."></textarea><button class="btn w" data-a="phSend">Send now</button></div>`);setTimeout(()=>{const t=document.getElementById('phtx');t&&t.focus()},80)};
A.phSend=async b=>{const t=(val('phtx')||'').trim();if(!t)return toast('Write the message first');if(!phAsk(phTo,'this message'))return;b.disabled=true;try{const r=await lapi('POST','/api/admin/notify',{ids:phTo,text:t});toast(`Sent to ${r.people} · ${r.phones} phone(s)`);TBV.sel.clear();PHL.d=null;if(phTo.length===1)A.phPer({dataset:{id:phTo[0]}});else{NFB.st=[];closeM();S.phv='log';if(phOn())render()}}catch(x){b.disabled=false;toast(x.message||'Could not send')}};
A.phPer=async e=>{const id=+e.dataset.id;const p=((TBV.d||{}).people||[]).find(x=>x.id===id)||{name:'',need:[]};const draw=o=>sheet(`<div class="phn" data-per="${id}"><h2>${h(p.name)}</h2>${p.trace?phFacts(p):''}<button class="btn sm sec" style="margin:10px 0" data-a="phMsg" data-id="${id}">💬 Message</button><div class="nfd">Last alerts</div>${o}</div>`);draw('<p class="nfe">Loading…</p>');
 const pull=async()=>{const r=await lapi('GET','/api/admin/alerts-log?n=15&emp='+id);if(!document.querySelector(`#ov [data-per="${id}"]`))return false;const y=nfY();draw(r.alerts.map(a=>phLogRow(a)).join('')||'<p class="nfe">No alerts yet.</p>');nfY(y);return true};
 try{if(!await pull())return;const t=setInterval(async()=>{if(document.hidden)return;try{if(!await pull())clearInterval(t)}catch(x){}},6000)}catch(x){draw(`<p class="nfe">${h(x.message||'Could not load')}</p>`)}};

/* ---- Employee Master: the App column and the profile show the phone ---- */
const phRid=id=>{const x=(D.emp||[]).find(y=>String(y.id)===String(id));return x&&((TBV.d||{}).people||[]).find(p=>p.id===x.rid)};
const phCan=()=>typeof LV!=='undefined'&&LV.ok&&(isTop()||isAdm());
function phMaster(){if(S.v!=='people'||!phCan())return;const T=document.querySelector('.master');if(!T)return;if(!TBV.d){if(!TBV.w){TBV.w=1;lapi('GET','/api/admin/app-versions').then(d=>{TBV.d=d;phMaster()}).catch(()=>{}).finally(()=>{TBV.w=0})}return}
 T.querySelectorAll('tbody tr').forEach(tr=>{const b=tr.querySelector('[data-a="empHist"][data-id],[data-a="empEdit"][data-id]'),td=b&&b.closest('td')&&b.closest('td').previousElementSibling;if(!td||td.dataset.ph)return;const p=phRid(b.dataset.id);if(!p)return;td.dataset.ph=1;const [c,t]=phVer(p),x=p.phone;
  td.innerHTML=`<button class="phm" data-a="phPer" data-id="${p.id}" title="Phone, tracing and alerts"><b class="${c}">${h(t.split(' · ')[0])}</b><small>${h(x?x.model||'Android':'')}</small><small class="${phOnl(p)?'g':''}">${phOnl(p)?'● Open now':x?tbAgo(x.last):''}</small></button>`})}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{phMaster()}catch(x){}return o}}
{const _e=A.empView;A.empView=function(e){const o=_e.apply(this,arguments);try{if(phCan()){const id=e.dataset.id,put=()=>{const s=document.querySelector('#ov .sheet'),p=phRid(id);if(s&&p&&!s.querySelector('.phpro')){const l=s.querySelector('.list');l&&l.insertAdjacentHTML('afterend',`<div class="phpro"><div class="nfd">Phone & alerts</div>${phFacts(p)}<div class="phb"><button class="btn sm sec" data-a="phMsg" data-id="${p.id}">💬 Message</button><button class="btn sm sec" data-a="phPer" data-id="${p.id}">✓✓ Alerts</button></div></div>`)}};if(TBV.d)put();else lapi('GET','/api/admin/app-versions').then(d=>{TBV.d=d;put()}).catch(()=>{})}}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
.phtabs .phre{padding:7px 12px}.phact{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0;align-items:center}.phgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:10px;margin-bottom:10px}
.phc,.phl{background:#fff;border:1px solid #E5E7EB;border-radius:14px;padding:12px 14px;min-width:0}.phh{display:flex;gap:10px;align-items:flex-start;cursor:pointer;margin-bottom:6px}.phh input{width:18px!important;height:18px!important;min-height:0!important;margin:2px 0 0;flex:0 0 18px;padding:0}.phh span{flex:1;min-width:0}.phh b{display:block;font-size:15px;color:#0F172A}.phh small{font-size:12px;color:#64748B}.phh em{font:700 12px Inter,sans-serif;color:#157A40;white-space:nowrap}
.phk{display:flex;gap:10px;font-size:13px;padding:4px 0;border-top:1px solid #F1F5F9}.phk span{flex:0 0 70px;color:#64748B}.phk b{flex:1;min-width:0;font-weight:600;color:#0F172A;overflow-wrap:anywhere}.phk b.g,.phm .g{color:#157A40}.phk b.r,.phm .r{color:#B42318}.phk b.a,.phm .a{color:#93590A}.phk b.n{color:#475569}
.phneed{margin:6px 0 0;font-size:12.5px;color:#B42318}.phb{display:flex;gap:8px;margin-top:10px}.phb .btn{flex:1}
.phhelp{display:flex;flex-wrap:wrap;gap:6px 14px;margin:4px 0 10px;font-size:12.5px;color:#475569}.phl1{display:flex;justify-content:space-between;gap:8px;font-size:14px}.pht{font:600 12.5px Inter,sans-serif;color:#64748B}.pht i{font-style:normal;font-weight:800;letter-spacing:-3px;margin-right:4px}.pht.b{color:#1D5FD1}.pht.w{color:#B42318}.pht.w i{letter-spacing:0}
.phl2{font-size:13.5px;font-weight:600;color:#0F172A;margin-top:3px;overflow-wrap:anywhere}.phl small{display:block;font-size:12px;color:#64748B;white-space:pre-line;overflow-wrap:anywhere}.phs{display:flex;flex-wrap:wrap;gap:4px 14px;margin:6px 0 2px;font-size:12px;color:#64748B}.phs b{color:#0F172A;font-weight:600}.phs .no b{color:#94A3B8}
.phn h2{margin:0 0 8px;font-size:19px}.phn>p{font-size:15.5px;line-height:1.5;white-space:pre-line;overflow-wrap:anywhere;margin:0 0 8px}.phn .btn.w{margin-top:10px}.phn textarea{width:100%;margin-top:10px;font-size:16px}.phn .phl{margin-bottom:8px}
.phm{border:0;background:none;text-align:left;cursor:pointer;font:inherit;padding:2px 0;max-width:170px}.phm b{display:block;font-size:12.5px}.phm small{display:block;font-size:11.5px;color:#64748B}.phpro{margin:4px 0 12px}
</style>`);
