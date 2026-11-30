/* ===================== Mark attendance from anywhere (website + app) =====================
   • "📸 Mark attendance" at the top of More (phone) — opens the front camera right away
   • Photo is stamped with name, day, date, exact time and exact address (road, area, city, PIN + GPS), then Retake / Upload
   • After upload the photo is shown with time and place; HR's Today list shows everyone's selfies
   • Inside the employee app's Tasks screen: a "Mark in" bar when the day has not started */
const AM={busy:false,urls:{}};
const amIST=()=>{const d=new Date(Date.now()+330*6e4);return {day:d.toLocaleDateString('en-IN',{weekday:'long',timeZone:'UTC'}),date:d.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}),time:d.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true,timeZone:'UTC'}).toUpperCase()}};
const amPos=()=>new Promise((res,rej)=>{if(!navigator.geolocation)return rej(new Error('GPS not available on this device'));navigator.geolocation.getCurrentPosition(p=>res({lat:p.coords.latitude,lng:p.coords.longitude,accuracy:p.coords.accuracy}),()=>rej(new Error('Location is needed — turn on GPS and tap Allow')),{enableHighAccuracy:true,timeout:20000,maximumAge:30000})});
async function amPlace(p){const get=async u=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),4000);try{const r=await fetch(u,{signal:c.signal,headers:{'Accept-Language':'en'}});return r.ok?await r.json():null}catch(x){return null}finally{clearTimeout(t)}};
 const n=await get(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&lat=${p.lat}&lon=${p.lng}`),a=n&&n.address;
 if(a){const first=[a.house_number,a.building||a.amenity||a.shop||a.office,a.road].filter(Boolean).join(' ');const out=[...new Set([first,a.neighbourhood||a.quarter,a.suburb,a.city||a.town||a.village||a.county,a.postcode].filter(Boolean))].join(', ');if(out)return out}
 const j=await get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${p.lat}&longitude=${p.lng}&localityLanguage=en`);return j?[...new Set([j.locality,j.city,j.postcode].filter(Boolean))].join(', '):''}
window.amPlace=amPlace;
const amLines=(pos,who)=>{const t=amIST();return [`${who?who+' · ':''}${t.day}`,`${t.date} · ${t.time}`,...(pos.place?['📍 '+pos.place]:[]),`📍 ${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)}${pos.accuracy?` (±${Math.round(pos.accuracy)} m)`:''}`]};
const amFit=(ov,w,hh)=>{const v=ov.querySelector('.amview'),f=ov.querySelector('.amframe');if(!v||!f||!w)return;const k=Math.min((v.clientWidth-24)/w,v.clientHeight/hh);f.style.width=Math.round(w*k)+'px';f.style.height=Math.round(hh*k)+'px'};
function amCamera(pos,who,title){return new Promise(async(resolve,reject)=>{let stream;try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:960},height:{ideal:1280}},audio:false})}catch(x){return reject(new Error('Camera blocked — allow camera for this app / site'))}
 const ov=document.createElement('div');ov.className='amc';document.body.appendChild(ov);const stop=()=>stream.getTracks().forEach(t=>t.stop());
 const info=()=>`<div class="aminfo">${amLines(pos,who).map(l=>`<div>${h(l)}</div>`).join('')}</div>`;
 const live=()=>{ov.innerHTML=`<div class="amtop">📸 ${h(title)} — take your selfie</div><div class="amview"><div class="amframe"><video playsinline autoplay muted></video><div class="amring"></div></div></div>${info()}<div class="ambar"><button class="amx">Cancel</button><button class="amshot" aria-label="Take photo"></button><span class="amsp"></span></div>`;
  const v=ov.querySelector('video');v.srcObject=stream;const fit=()=>{if(v.videoWidth)amFit(ov,v.videoWidth,v.videoHeight)};v.onloadedmetadata=fit;fit();
  ov.querySelector('.amx').onclick=()=>{stop();ov.remove();reject(Object.assign(new Error('cancelled'),{cancelled:true}))};
  ov.querySelector('.amshot').onclick=()=>{const w=v.videoWidth,hh=v.videoHeight;if(!w)return;const s=Math.min(1,640/w),c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(hh*s);const g=c.getContext('2d');g.save();g.translate(c.width,0);g.scale(-1,1);g.drawImage(v,0,0,c.width,c.height);g.restore();
   const fs0=Math.max(12,Math.round(c.width/30));g.font=`600 ${fs0}px system-ui,sans-serif`;const L=[];amLines(pos,who).forEach(t=>{let cur='';String(t).split(' ').forEach(w=>{const nx=cur?cur+' '+w:w;if(g.measureText(nx).width>c.width-fs0*1.4&&cur){L.push(cur);cur='   '+w}else cur=nx});L.push(cur)});const fs=fs0,pad=Math.round(fs*.7),lh=Math.round(fs*1.4),bh=pad*2+lh*L.length;
   g.fillStyle='rgba(0,0,0,.58)';g.fillRect(0,c.height-bh,c.width,bh);g.fillStyle='#fff';g.font=`600 ${fs}px system-ui,sans-serif`;g.textBaseline='top';L.forEach((t,i)=>g.fillText(t,pad,c.height-bh+pad+i*lh,c.width-pad*2));review(c.toDataURL('image/jpeg',.66),c.width,c.height)}};
 const review=(u,rw,rh)=>{ov.innerHTML=`<div class="amtop">Check your photo</div><div class="amview"><div class="amframe"><img alt="Your photo" src="${u}"></div></div>${info()}<div class="ambar"><button class="amre">↺ Retake</button><button class="amok">✓ Upload</button></div>`;amFit(ov,rw,rh);ov.querySelector('.amre').onclick=live;ov.querySelector('.amok').onclick=()=>{stop();ov.remove();resolve(u)}};
 live()})}
async function amToday(){try{return (await lapi('GET','/api/day/today')).session||null}catch(x){return undefined}}
A.amGo=async()=>{if(AM.busy)return;if(!LIVE||!LV.me)return toast('Log in to mark attendance');AM.busy=true;try{closeM&&closeM()}catch(x){}
 try{const s=await amToday();if(s===undefined)throw new Error('No internet — try again');if(s&&s.end_at){toast('Today\'s attendance is already closed ✅');return}
  const out=!!s;toast('Getting your location…');const pos=await amPos();pos.place=await amPlace(pos);
  const url=await amCamera(pos,LV.me.name,out?'Close day':'Mark in');const photo=url.split(',')[1];toast('Uploading…');
  const r=await lapi('POST',out?'/api/day/end':'/api/day/start',{...pos,photo,client_id:'pn-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),...(out?{date:s.date}:{})});
  try{localStorage.setItem('jdac_sf_'+LV.me.id+'_'+TODAY+'_'+(out?'out':'in'),url)}catch(x){}
  const t=amIST();sheet(`<div class="amdone"><img alt="Attendance photo" src="${url}"><h2>${out?'Day closed':'Attendance marked'} ✅</h2><p><b>${t.time}</b> · ${h(t.day)}, ${h(t.date)}</p><p class="amaddr">📍 ${h(pos.place||'Address not found')}</p><p class="xs mut">GPS ${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)} · <a href="https://maps.google.com/?q=${pos.lat},${pos.lng}" target="_blank" rel="noopener">Open in Google Maps ↗</a></p><button class="btn w" data-a="closeM">Done</button></div>`);
  try{parent!==window&&parent.postMessage({jdacDayChanged:1},'*')}catch(x){}try{lvLoad&&LV.me&&['boss','hr','developer'].includes(LV.me.role)&&setTimeout(lvLoad,800)}catch(x){}
 }catch(e){if(!(e&&e.cancelled))toast(e.message||'Could not mark attendance')}finally{AM.busy=false}};
A.closeM=()=>{try{closeM()}catch(x){}};
/* More (phone): big button on top */
if(typeof A.mobMore==='function'){const _m=A.mobMore;A.mobMore=function(){const o=_m.apply(this,arguments);try{if(LIVE&&LV.me&&LV.me.role!=='partner'){const sh=document.querySelector('.sheet');if(sh&&!sh.querySelector('.ambtn'))(sh.querySelector('h2,h3')||sh.firstElementChild).insertAdjacentHTML('afterend',`<button class="ambtn" data-a="amGo"><span>📸</span><div><b>Mark attendance</b><small>Selfie with time & place · in or close day</small></div><i>›</i></button>`)}}catch(x){}return o}}
/* inside the employee app's Tasks screen */
window.addEventListener('message',e=>{const d=e.data||{};if(!APPM||!d.jdacDay)return;let b=document.querySelector('.ammini');if(d.jdacDay==='none'){if(!b){document.body.insertAdjacentHTML('afterbegin','<button class="ammini">📸 You have not marked attendance today — <b>Mark in</b></button>');document.querySelector('.ammini').onclick=()=>parent.postMessage({jdacMark:1},'*')}}else if(b)b.remove()});
/* HR → Today: everyone's selfie next to their name */
async function amImg(ref){if(!ref)return '';if(AM.urls[ref])return AM.urls[ref];try{const r=await fetch(API+'/api/admin/photo?ref='+encodeURIComponent(ref),{headers:{Authorization:'Bearer '+LV.tok}});if(!r.ok)return '';return AM.urls[ref]=URL.createObjectURL(await r.blob())}catch(x){return ''}}
function amThumbs(){if(!LIVE||S.v!=='people')return;document.querySelectorAll('.tdacc .li').forEach(li=>{if(li.querySelector('.amth'))return;const b=li.querySelector('[data-a="empView"][data-id]');const e=b&&D.emp.find(x=>x.id===b.dataset.id);const a=e&&D.att.find(x=>x.k===e.k);if(!a||!a.ph)return;
 const w=document.createElement('span');w.className='amth';w.innerHTML=[['ph','In','la','lo'],['ph2','Out','la2','lo2']].filter(([k])=>a[k]).map(([k,l,la,lo])=>`<button data-ref="${h(a[k])}" data-l="${l} · ${h(k==='ph'?a.in:a.out)}" data-la="${a[la]||''}" data-lo="${a[lo]||''}" aria-label="${l} selfie"><img alt=""><small>${l}</small></button>`).join('');li.insertBefore(w,b.nextSibling);
 w.querySelectorAll('button').forEach(async x=>{const u=await amImg(x.dataset.ref);if(u)x.querySelector('img').src=u;x.onclick=async()=>{if(!u)return;const la=+x.dataset.la,lo=+x.dataset.lo,has=la&&lo;document.body.insertAdjacentHTML('beforeend',`<div class="ambig"><img alt="Selfie" src="${u}"><p>${h(e.n)} · ${h(x.dataset.l)}</p>${has?`<p class="ambpl">📍 Finding address…</p><a href="https://maps.google.com/?q=${la},${lo}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Open in Google Maps ↗</a>`:''}</div>`);const g=document.querySelector('.ambig');g.onclick=()=>g.remove();if(has){const pl=await amPlace({lat:la,lng:lo});const q=g.querySelector('.ambpl');if(q)q.textContent='📍 '+(pl||(la.toFixed(5)+', '+lo.toFixed(5)))}}})})}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{setTimeout(amThumbs,0)}catch(x){}return o}}
document.addEventListener('click',()=>setTimeout(amThumbs,50));
document.head.insertAdjacentHTML('beforeend',`<style>
.amc{position:fixed;inset:0;z-index:500;background:#0B1220;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}
.amtop{color:#fff;text-align:center;padding:14px 12px 10px;font:700 15px system-ui,sans-serif}
.amview{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 12px}
.amframe{position:relative;width:100%;height:100%;border-radius:18px;overflow:hidden;background:#000}
.amframe video,.amframe img{width:100%;height:100%;object-fit:cover;display:block}.amframe video{transform:scaleX(-1)}
.amring{position:absolute;top:46%;left:50%;width:62%;height:66%;transform:translate(-50%,-50%);border:3px dashed rgba(255,255,255,.7);border-radius:50%;pointer-events:none}
.aminfo{color:#fff;margin:10px 12px 0;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.1);font:600 14px/1.5 system-ui,sans-serif}.aminfo div:first-child{font-weight:800}
.ambar{display:flex;gap:12px;align-items:center;justify-content:center;padding:14px 16px calc(30px + env(safe-area-inset-bottom))}
.ambar button{border:0;cursor:pointer;font:800 16px system-ui,sans-serif;border-radius:14px;padding:16px 10px;flex:1}
.ambar .amshot{flex:none;width:76px;height:76px;border-radius:50%;background:#fff;box-shadow:0 0 0 6px rgba(255,255,255,.3);padding:0}.amsp{flex:1;max-width:110px}
.amx{background:rgba(255,255,255,.16);color:#fff;max-width:110px}.amok{background:#16A34A;color:#fff}.amre{background:#fff;color:#0B1220}
.ambtn{display:flex;align-items:center;gap:12px;width:100%;margin:10px 0 14px;padding:14px;border:0;border-radius:16px;background:linear-gradient(135deg,#F47A20,#E2611A);color:#fff;text-align:left;cursor:pointer;box-shadow:0 6px 16px rgba(244,122,32,.3)}
.ambtn span{font-size:26px}.ambtn div{flex:1}.ambtn b{display:block;font-size:16px}.ambtn small{opacity:.9;font-size:12.5px}.ambtn i{font-style:normal;font-size:24px}
.amdone{text-align:center}.amdone img{width:min(260px,80%);border-radius:16px;display:block;margin:4px auto 12px;box-shadow:0 6px 18px rgba(0,0,0,.18)}.amdone h2{margin:0 0 4px}.amdone p{margin:2px 0}.amdone .btn{margin-top:14px}
.ammini{display:block;width:calc(100% - 24px);margin:10px 12px 0;padding:11px 14px;border:0;border-radius:12px;background:#FFF4EA;color:#9A4A0B;font:600 13.5px Inter,system-ui,sans-serif;text-align:left;cursor:pointer}.ammini b{color:#E2611A}
.amth{display:flex;gap:4px;margin-left:auto;margin-right:8px}.amth button{position:relative;width:38px;height:48px;padding:0;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:#EEF1F6;cursor:pointer}
.amth img{width:100%;height:100%;object-fit:cover;display:block}.amth img:not([src]){visibility:hidden}.amth small{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.55);color:#fff;font-size:9px;font-weight:700;line-height:1.4}
.ambig{position:fixed;inset:0;z-index:500;background:rgba(0,0,0,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px}.ambig img{max-width:100%;max-height:82vh;border-radius:12px}.ambig p{color:#fff;font-weight:700;margin-top:10px;text-align:center}.ambig a{color:#9CC3FF;font-weight:700;margin-top:4px}.amaddr{font-weight:700;color:#1B2A6B;margin-top:6px!important}
</style>`);
/* Me page: today's attendance photo + big green PRESENT (or red NOT MARKED with a Mark button) */
AM.me=null;AM.meAt=0;
async function amMeFill(){const box=document.getElementById('amme');if(!box||!LIVE||!LV.me)return;
 if(!AM.me||Date.now()-AM.meAt>60000){const s=await amToday();if(s===undefined){box.innerHTML='<p class="mut">Could not load today\'s attendance (no internet)</p>';return}AM.me={s};AM.meAt=Date.now();
  if(s){let u='';try{u=localStorage.getItem('jdac_sf_'+LV.me.id+'_'+TODAY+'_in')||''}catch(x){}if(!u&&s.start_photo){try{const r=await fetch(API+'/api/my/selfie?which=in',{headers:{Authorization:'Bearer '+LV.tok}});if(r.ok)u=URL.createObjectURL(await r.blob())}catch(x){}}AM.me.u=u}}
 const b2=document.getElementById('amme');if(!b2)return;const s=AM.me.s,tm=x=>new Date(x).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true,timeZone:'Asia/Kolkata'}).toUpperCase();
 b2.className='ammecard '+(s?'on':'off');
 b2.innerHTML=s?`${AM.me.u?`<button class="ammeph" data-a="amMeBig"><img alt="Today's attendance photo" src="${AM.me.u}"></button>`:''}<div><div class="ammest">✅ PRESENT</div><p><b>In ${tm(s.start_at)}</b>${s.end_at?` · Out ${tm(s.end_at)}`:' · day open'}</p><p class="mut sm">Today · ${new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short',timeZone:'Asia/Kolkata'})}</p>${s.end_at?'':`<button class="btn sm sec" data-a="amGo">Close day (selfie)</button>`}</div>`
  :`<div><div class="ammest">NOT MARKED YET</div><p class="mut sm">You have not marked attendance today</p><button class="btn" data-a="amGo">📸 Mark attendance</button></div>`}
A.amMeBig=()=>{const u=AM.me&&AM.me.u;if(!u)return;document.body.insertAdjacentHTML('beforeend',`<div class="ambig"><img alt="Selfie" src="${u}"></div>`);const g=document.querySelector('.ambig');g.onclick=()=>g.remove()};
/* Me page order: today's attendance → this month's attendance → late notice → leave / week-off / more → salary slip last */
function amMeHead(C){const hd=C.querySelector('.mehead');if(!hd)return;const av=hd.querySelector('.av'),h1=hd.querySelector('h1'),sub=hd.querySelector('.mewho .mut'),chip=hd.querySelector('.latechip');
 const d=new Date(TODAY+'T12:00:00'),n=document.createElement('div');n.className='mehd2';
 n.innerHTML=`${av?av.outerHTML:''}<div class="mhn"><b>${h1?h1.textContent:''}</b><span>${sub?sub.textContent:''}</span></div><div class="mhd"><b>${d.toLocaleDateString('en-IN',{weekday:'short'})}</b><span>${d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</span></div>`;
 hd.replaceWith(n);if(chip)AM.lateTxt=[chip.dataset.t,chip.dataset.d]}
function amMeOrder(o){try{const t=document.createElement('template');t.innerHTML=o;const C=t.content;AM.lateTxt=null;amMeHead(C);const g=C.querySelector('.grid.g2');if(!g)return t.innerHTML;
 const cards=[...g.querySelectorAll(':scope > div > .card, :scope > .card, :scope > div > details.card')];if(!cards.length)return o;
 const txt=c=>(c.textContent||'');const today=cards.find(c=>/^\s*TODAY/i.test(txt(c))),slip=cards.find(c=>c.classList.contains('meslip')),month=cards.find(c=>c!==today&&c!==slip&&/Present/.test(txt(c))&&/20\d\d/.test(txt(c))&&c.querySelector('.ac,table,.cal,.mcal,[class*="cal"]'))||cards.find(c=>c!==today&&c!==slip&&/\d+\s*Present/.test(txt(c)));
 const live=LIVE&&LV.me;const rest=cards.filter(c=>![today,slip,month].includes(c)),col=document.createElement('div');col.className='mestack';[live?null:today,month,...rest,slip].filter(Boolean).forEach(c=>col.appendChild(c));
 let note=C.querySelector('.latenote');if(!note&&AM.lateTxt&&AM.lateTxt[0]){note=document.createElement('div');note.className='latenote soft';note.innerHTML=`<b>${h(AM.lateTxt[0])}</b><div class="sm">${h(AM.lateTxt[1]||'')}</div>`}if(note&&month)month.after(note);g.replaceWith(col);return t.innerHTML}catch(x){return o}}
{const _me=V.me;V.me=function(){const o=amMeOrder(_me.apply(this,arguments));return LIVE&&LV.me?`<div class="ammecard" id="amme"><p class="mut">Loading today's attendance…</p></div>`+o:o}}
/* the old in-page camera (no retake, no details) → the full attendance camera */
{const _c=A.clock;A.clock=function(){if(LIVE&&LV.me)return A.amGo();return _c.apply(this,arguments)}}
document.head.insertAdjacentHTML('beforeend','<style>.mehd2{display:flex;align-items:center;gap:12px;margin:0 0 14px}.mehd2 .av{flex:none}.mhn{flex:1;min-width:0}.mhn b{display:block;font-size:20px;line-height:1.2}.mhn span{display:block;font-size:13px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mhd{flex:none;text-align:right;line-height:1.25}.mhd b{display:block;font-size:13px;color:var(--navy)}.mhd span{font-size:12.5px;color:var(--mut);white-space:nowrap}.mestack{display:flex;flex-direction:column;gap:14px;max-width:760px}.mestack>.card{margin:0}</style>');
{const _r=render;render=function(){const o=_r.apply(this,arguments);if(S.v==='me')setTimeout(amMeFill,0);return o}}
{const _g=A.amGo;A.amGo=async function(){await _g.apply(this,arguments);AM.me=null;if(S.v==='me')amMeFill()}}
document.head.insertAdjacentHTML('beforeend',`<style>
.ammecard{display:flex;gap:14px;align-items:center;padding:14px;border-radius:18px;margin:0 0 14px;background:#fff;border:1px solid var(--line)}
.ammecard.on{background:#ECFDF3;border-color:#ABEFC6}.ammecard.off{background:#FEF3F2;border-color:#FECDCA}
.ammest{font-size:24px;font-weight:900;letter-spacing:.5px}.ammecard.on .ammest{color:#079455}.ammecard.off .ammest{color:#D92D20}
.ammecard p{margin:2px 0}.ammecard .btn{margin-top:8px}
.ammeph{flex:none;width:84px;height:108px;border:0;padding:0;border-radius:12px;overflow:hidden;cursor:pointer;background:#0B1220}.ammeph img{width:100%;height:100%;object-fit:cover;display:block}
</style>`);

/* Me page: the "Late … times" notice can be closed (stays closed for that month) */
function amLateX(){if(S.v!=='me')return;const mk='jdac_latex_'+(S.mym||monStart(TODAY));let off=false;try{off=!!localStorage.getItem(mk)}catch(x){}
 document.querySelectorAll('#main .latenote:not(button)').forEach(n=>{if(off){n.remove();return}if(n.querySelector('.lnx'))return;n.style.position='relative';n.style.paddingRight='40px';n.insertAdjacentHTML('beforeend','<button class="lnx" aria-label="Close">✕</button>');n.querySelector('.lnx').onclick=()=>{try{localStorage.setItem(mk,1)}catch(x){}n.remove()}})}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{amLateX()}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend','<style>.lnx{position:absolute;right:8px;top:8px;width:28px;height:28px;border-radius:50%;border:0;background:rgba(0,0,0,.08);cursor:pointer;font-size:13px}</style>');
