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
/* the old in-page camera (no retake, no details) → the full attendance camera */
{const _c=A.clock;A.clock=function(){if(LIVE&&LV.me)return A.amGo();return _c.apply(this,arguments)}}/* ===================== Me page (live): one premium layout =====================
   1. Profile card: photo, name, ID · designation, date (with year) on the right — the only date on the page
   2. Today's attendance inside the same card: selfie + bold green PRESENT / red NOT MARKED, In → Out times, hours
   3. This month: compact numbers (Present · Half day · Leave · Absent · Late) + calendar folded (tap to open)
   4. Leave, week-off swap, more, salary slip last */
AM.me=null;AM.meAt=0;
const amTm=x=>new Date(x).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true,timeZone:'Asia/Kolkata'}).toUpperCase();
const amDur=(a,b)=>{const m=Math.max(0,Math.round(((b?new Date(b):new Date())-new Date(a))/6e4));return Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m'};
async function amMeFill(){const box=document.getElementById('amme');if(!box||!LIVE||!LV.me)return;
 if(!AM.me||Date.now()-AM.meAt>60000){const s=await amToday();if(s===undefined){box.innerHTML='<p class="mpoff">Could not load today\'s attendance — check internet and pull down to refresh</p>';return}AM.me={s};AM.meAt=Date.now();
  if(s){let u='';try{u=localStorage.getItem('jdac_sf_'+LV.me.id+'_'+TODAY+'_in')||''}catch(x){}if(!u&&s.start_photo){try{const r=await fetch(API+'/api/my/selfie?which=in',{headers:{Authorization:'Bearer '+LV.tok}});if(r.ok)u=URL.createObjectURL(await r.blob())}catch(x){}}AM.me.u=u}}
 const b=document.getElementById('amme');if(!b)return;const s=AM.me.s;b.className='mpatt '+(s?'on':'off');
 b.innerHTML=s?`<button class="mpph" data-a="amMeBig" aria-label="View attendance photo">${AM.me.u?`<img alt="" src="${AM.me.u}" onerror="this.outerHTML='<span>📷</span>'">`:'<span>📷</span>'}</button>
  <div class="mpinfo"><span class="mpbadge">Present</span>
   <div class="mptimes"><div><small>IN</small><b>${amTm(s.start_at)}</b></div><i aria-hidden="true"></i><div><small>OUT</small><b>${s.end_at?amTm(s.end_at):'—'}</b></div></div>
   <small class="mpdur">${s.end_at?'Worked '+amDur(s.start_at,s.end_at):'Day open · '+amDur(s.start_at)+' so far'}</small>
   ${s.end_at?'':'<button class="mpbtn" data-a="amGo">Close day · selfie</button>'}</div>`
  :`<div class="mpph none"><span>📷</span></div><div class="mpinfo"><span class="mpbadge">Not marked</span><small class="mpdur">You have not marked attendance today</small><button class="mpbtn pri" data-a="amGo">📸 Mark attendance</button></div>`}
A.amMeBig=()=>{const u=AM.me&&AM.me.u;if(!u)return;document.body.insertAdjacentHTML('beforeend',`<div class="ambig"><img alt="Selfie" src="${u}"></div>`);const g=document.querySelector('.ambig');g.onclick=()=>g.remove()};
function amMePage(o){try{if(!(LIVE&&LV.me))return o;const t=document.createElement('template');t.innerHTML=o;const C=t.content;
 const hd=C.querySelector('.mehead'),av=hd&&hd.querySelector('.av'),h1=hd&&hd.querySelector('h1'),sub=hd&&hd.querySelector('.mewho .mut');
 const cards=[...C.querySelectorAll('.card')],txt=c=>c.textContent||'';
 const month=cards.find(c=>c.querySelector('[data-a="myMon"]')),slip=C.querySelector('.meslip'),today=cards.find(c=>/^\s*TODAY/i.test(txt(c)));
 const others=cards.filter(c=>c!==month&&c!==slip&&c!==today&&!c.closest('.memore .meinner')&&!c.classList.contains('meinner')&&!(month&&month.contains(c)));
 const d=new Date(TODAY+'T12:00:00'),dt=d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}),wd=d.toLocaleDateString('en-IN',{weekday:'long'});
 let monthHTML='';if(month){const title=(month.querySelector('b[style*="flex:1"]')||{}).textContent||'';const st=[...month.querySelectorAll('.stats > div')].map(x=>[(x.querySelector('b')||{}).textContent||'0',(x.querySelector('span')||{}).textContent||'']);
  let late=0;try{const e=empOf(S.me);if(e&&typeof lateInfo==='function')late=lateInfo(e,S.mym||monStart(TODAY)).L.length}catch(x){}
  const col=['g','o','b','r'],lbl=['Present','Half day','Leave','Absent'];const cal=month.querySelector('.mycal'),leg=cal&&cal.nextElementSibling;
  monthHTML=`<section class="mpcard"><div class="mpmh"><button data-a="myMon" data-n="-1" aria-label="Previous month">‹</button><b>${h(title)}</b><button data-a="myMon" data-n="1" aria-label="Next month">›</button></div>
   <div class="mpst">${st.slice(0,4).map((x,i)=>`<div class="${col[i]}"><b>${h(x[0])}</b><span>${lbl[i]}</span></div>`).join('')}<div class="${late?'o':'m'}"><b>${late}</b><span>Late</span></div></div>
   ${late?`<p class="mplate">${late%3===0?'Every 3rd late in a month counts as a half day':`${3-late%3} more late mark${3-late%3>1?'s':''} this month = 1 half day`}</p>`:''}
   <details class="mpcal" ${S.mpCal?'open':''}><summary><span>📅 View calendar</span><i>⌄</i></summary>${cal?cal.outerHTML:''}${leg&&leg.classList.contains('row')?leg.outerHTML:''}</details></section>`}
 const head=`<section class="mphero"><div class="mptop">${av?av.outerHTML:''}<div class="mpname"><b>${h(h1?h1.textContent:LV.me.name)}</b>${(()=>{const p=(sub?sub.textContent:'').replace(/\s*·\s*\d{1,2}:\d\d\s*[–-]\s*\d{1,2}:\d\d.*$/,'').split('·').map(x=>x.trim()).filter(Boolean);return `<span class="mpmeta">${p[0]?`<em>${h(p[0])}</em>`:''}${p.slice(1).map(x=>`<i>${h(x)}</i>`).join('')}</span>`})()}</div><div class="mpdate"><small>${h(wd)}</small><b>${h(dt)}</b></div></div><div id="amme" class="mpatt"><p class="mpoff">Loading today's attendance…</p></div></section>`;
 const wrap=document.createElement('div');wrap.className='mp';wrap.innerHTML=head+monthHTML;others.forEach(c=>{c.classList.add('mpother');wrap.appendChild(c)});if(slip)wrap.appendChild(slip);
 C.querySelectorAll('.latenote,.latechip').forEach(x=>x.remove());
 const main=C.querySelector('.mehead')?C.querySelector('.mehead').parentNode:null;const out=document.createElement('template');out.content.appendChild(wrap);return out.innerHTML}catch(x){return o}}
{const _me=V.me;V.me=function(){return amMePage(_me.apply(this,arguments))}}
document.addEventListener('toggle',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('mpcal'))S.mpCal=e.target.open},true);
{const _r=render;render=function(){const o=_r.apply(this,arguments);if(S.v==='me')setTimeout(amMeFill,0);return o}}
{const _g=A.amGo;A.amGo=async function(){await _g.apply(this,arguments);AM.me=null;if(S.v==='me')amMeFill()}}
document.head.insertAdjacentHTML('beforeend',`<style>
.mp{display:flex;flex-direction:column;gap:14px;max-width:640px;margin:0 auto}
.mphero{border-radius:22px;overflow:hidden;background:#fff;box-shadow:0 10px 30px rgba(16,24,40,.10);border:1px solid #E7EAF0}
.mptop{position:relative;display:flex;align-items:center;gap:14px;padding:18px 16px 20px;color:#fff;background:radial-gradient(130% 160% at 100% 0%,#3561C9 0%,#1E3283 42%,#111C4E 100%);overflow:hidden}
.mptop:before{content:'';position:absolute;right:-40px;top:-60px;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.14),transparent 70%)}
.mptop:after{content:'';position:absolute;left:0;right:0;bottom:0;height:3px;background:linear-gradient(90deg,#F47A20,#FBBF24 60%,transparent)}
.mptop .av{position:relative;flex:none;width:56px!important;height:56px!important;font-size:21px!important;font-weight:800;box-shadow:0 0 0 2px #111C4E,0 0 0 4px #F59E0B,0 8px 18px rgba(0,0,0,.35)}
.mpname{position:relative;flex:1;min-width:0}.mpname b{display:block;font-size:20px;font-weight:800;line-height:1.15;letter-spacing:.3px}
.mpmeta{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:7px}.mpmeta em{font-style:normal;font-size:11px;font-weight:800;letter-spacing:1px;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22)}
.mpmeta i{font-style:normal;font-size:12.5px;font-weight:600;color:#C7D3F5;white-space:nowrap}
.mpdate{position:relative;flex:none;text-align:right;line-height:1.3;padding-left:14px;border-left:1px solid rgba(255,255,255,.18)}.mpdate small{display:block;font-size:10.5px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#FBBF24}.mpdate b{font-size:14px;font-weight:800;white-space:nowrap}
.mpatt{display:flex;gap:14px;align-items:center;padding:16px}.mpoff{margin:0;color:var(--mut);font-size:13.5px}
.mpph{flex:none;width:92px;height:118px;border-radius:16px;overflow:hidden;border:0;padding:0;background:#EEF1F6;display:grid;place-items:center;cursor:pointer;box-shadow:0 4px 12px rgba(16,24,40,.12)}
.mpph img{width:100%;height:100%;object-fit:cover;display:block}.mpph span{font-size:28px;opacity:.5}.mpph.none{cursor:default;box-shadow:none;border:2px dashed #D0D5DD;background:#F9FAFB}
.mpinfo{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}
.mpbadge{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;font-weight:800;font-size:12px;letter-spacing:.8px;padding:4px 10px;border-radius:999px}
.mpatt.on .mpbadge{color:#067647;background:#DCFAE6;border:1px solid #ABEFC6}.mpatt.on .mpbadge:before{content:'';width:7px;height:7px;border-radius:50%;background:#17B26A;box-shadow:0 0 0 3px rgba(23,178,106,.2)}
.mpatt.off .mpbadge{color:#B42318;background:#FEF3F2;border:1px solid #FECDCA}.mpatt.off .mpbadge:before{content:'';width:7px;height:7px;border-radius:50%;background:#F04438}
.mptimes{display:flex;align-items:center;gap:10px}.mptimes div{display:flex;flex-direction:column}.mptimes small{font-size:10.5px;font-weight:800;letter-spacing:1px;color:var(--mut)}.mptimes b{font-size:16px;font-weight:800;color:#101828;white-space:nowrap}
.mptimes i{flex:1;max-width:40px;height:2px;background:linear-gradient(90deg,#12B76A,#D0D5DD);border-radius:2px}
.mpdur{font-size:12.5px;color:var(--mut)}
.mpbtn{align-self:flex-start;border:1px solid #D0D5DD;background:#fff;color:#1B2A6B;font:700 13.5px Inter,system-ui,sans-serif;border-radius:10px;padding:9px 14px;cursor:pointer}.mpbtn.pri{background:#1B2A6B;color:#fff;border-color:#1B2A6B}
.mpcard{background:#fff;border:1px solid #E7EAF0;border-radius:20px;padding:14px 14px 10px;box-shadow:0 4px 14px rgba(16,24,40,.05)}
.mpmh{display:flex;align-items:center;gap:8px;margin-bottom:12px}.mpmh b{flex:1;text-align:center;font-size:16px}.mpmh button{width:36px;height:36px;border-radius:10px;border:1px solid #E4E7EC;background:#fff;font-size:20px;line-height:1;cursor:pointer;color:#1B2A6B}
.mpst{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.mpst div{border-radius:12px;padding:8px 4px;text-align:center;background:#F9FAFB}.mpst b{display:block;font-size:20px;line-height:1.1}.mpst span{font-size:10.5px;color:var(--mut);font-weight:600}
.mpst .g b{color:#079455}.mpst .o b{color:#DC6803}.mpst .b b{color:#1570EF}.mpst .r b{color:#D92D20}.mpst .m b{color:#98A2B3}
.mpst .g{background:#ECFDF3}.mpst .o{background:#FFFAEB}.mpst .b{background:#EFF8FF}.mpst .r{background:#FEF3F2}
.mplate{margin:8px 2px 0;font-size:12px;color:#B54708}
.mpcal{margin-top:10px;border-top:1px solid #F2F4F7}.mpcal summary{display:flex;align-items:center;justify-content:space-between;padding:10px 2px 4px;cursor:pointer;list-style:none;font-weight:700;color:#1B2A6B;font-size:14px}.mpcal summary::-webkit-details-marker{display:none}
.mpcal summary i{font-style:normal;font-size:18px;transition:transform .2s}.mpcal[open] summary i{transform:rotate(180deg)}.mpcal .mycal{margin-top:8px}
.mp .mpother{margin:0;border-radius:18px;padding:14px}.mp .mpother .empty{padding:10px 0!important;min-height:0!important}.mp .mpother .list{margin-top:6px!important}.mp .meslip{margin:0;border-radius:18px}
</style>`);
/* ===================== Phone Home: greeting header (premium) =====================
   Left: "GOOD EVENING" + "Hi, Nameera" in an elegant serif · Right top: the day's line, with the date under it */
{const _h=V.home;V.home=function(){const o=_h.apply(this,arguments);if(!isMob())return o;try{const t=document.createElement('template');t.innerHTML=o;const m=t.content.querySelector('.mhero');if(!m)return o;
 const gr=(m.querySelector('small')||{}).textContent||'',nmv=((m.querySelector('h1')||{}).textContent||'').replace(/^Hi,\s*/,'').replace(/\s*👋\s*$/,''),q=((m.querySelector('.mquote')||{}).textContent||'').replace(/^✦\s*/,'');
 const d=new Date(TODAY+'T12:00:00');const n=document.createElement('div');n.className='mhero2';
 n.innerHTML=`<div class="mh2l"><small>${h(gr)}</small><h1>Hi, <b>${h(nmv)}</b> <span aria-hidden="true">👋</span></h1></div><div class="mh2r">${q?`<em>“${h(q.replace(/\.$/,''))}”</em>`:''}<span><small>${h(d.toLocaleDateString('en-IN',{weekday:'long'}))}</small><b>${h(d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}))}</b></span></div>`;
 m.replaceWith(n);return t.innerHTML}catch(x){return o}}}
document.head.insertAdjacentHTML('beforeend',`<style>
.mhero2{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:6px 2px 16px}
.mh2l{min-width:0}.mh2l small{display:block;font:800 11px Inter,system-ui,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#C2410C;margin-bottom:4px}
.mh2l h1{margin:0;font-family:'Playfair Display',Georgia,'Times New Roman',serif;font-weight:600;font-size:30px;line-height:1.1;color:#101828;letter-spacing:.2px}
.mh2l h1 b{font-weight:700;color:#1B2A6B}.mh2l h1 span{font-size:24px}
.mh2r{flex:none;max-width:46%;text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:8px;padding-top:2px}
.mh2r em{font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:14px;line-height:1.3;color:#475467}
.mh2r span{display:flex;flex-direction:column;align-items:flex-end;line-height:1.2;padding:6px 10px;border-radius:12px;background:#fff;border:1px solid #E7EAF0;box-shadow:0 2px 8px rgba(16,24,40,.05)}
.mh2r span small{font:800 10px Inter,system-ui,sans-serif;letter-spacing:1.3px;text-transform:uppercase;color:#98A2B3}.mh2r span b{font:800 13.5px Inter,system-ui,sans-serif;color:#1B2A6B;white-space:nowrap}
</style>`);
