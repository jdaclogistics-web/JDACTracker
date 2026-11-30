/* ===================== Mark attendance from anywhere (website + app) =====================
   • "📸 Mark attendance" at the top of More (phone) — opens the front camera right away
   • Photo is stamped with name, day, date, exact time (IST) and place (area, city + GPS), then Retake / Upload
   • After upload the photo is shown with time and place; HR's Today list shows everyone's selfies
   • Inside the employee app's Tasks screen: a "Mark in" bar when the day has not started */
const AM={busy:false,urls:{}};
const amIST=()=>{const d=new Date(Date.now()+330*6e4);return {day:d.toLocaleDateString('en-IN',{weekday:'long',timeZone:'UTC'}),date:d.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}),time:d.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true,timeZone:'UTC'})}};
const amPos=()=>new Promise((res,rej)=>{if(!navigator.geolocation)return rej(new Error('GPS not available on this device'));navigator.geolocation.getCurrentPosition(p=>res({lat:p.coords.latitude,lng:p.coords.longitude,accuracy:p.coords.accuracy}),()=>rej(new Error('Location is needed — turn on GPS and tap Allow')),{enableHighAccuracy:true,timeout:20000,maximumAge:30000})});
async function amPlace(p){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),3500);const r=await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${p.lat}&longitude=${p.lng}&localityLanguage=en`,{signal:c.signal});clearTimeout(t);if(!r.ok)return '';const j=await r.json();const adm=((j.localityInfo||{}).administrative||[]).map(a=>a.name).filter(Boolean);return [...new Set([j.locality,adm[adm.length-1],j.city,j.principalSubdivision].filter(Boolean))].slice(0,3).join(', ')}catch(x){return ''}}
const amLines=(pos,who)=>{const t=amIST();return [`${who?who+' · ':''}${t.day}`,`${t.date} · ${t.time} IST`,...(pos.place?['📍 '+pos.place]:[]),`📍 ${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)}${pos.accuracy?` (±${Math.round(pos.accuracy)} m)`:''}`]};
function amCamera(pos,who,title){return new Promise(async(resolve,reject)=>{let stream;try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:960},height:{ideal:1280}},audio:false})}catch(x){return reject(new Error('Camera blocked — allow camera for this app / site'))}
 const ov=document.createElement('div');ov.className='amc';document.body.appendChild(ov);const stop=()=>stream.getTracks().forEach(t=>t.stop());
 const live=()=>{ov.innerHTML=`<video playsinline autoplay muted></video><div class="amring"></div><p class="amtip">${h(title)} — keep your face in the circle</p><div class="amst">${amLines(pos,who).map(l=>`<div>${h(l)}</div>`).join('')}</div><div class="ambar"><button class="amx">Cancel</button><button class="amshot" aria-label="Take photo"></button><span style="width:80px"></span></div>`;
  const v=ov.querySelector('video');v.srcObject=stream;ov.querySelector('.amx').onclick=()=>{stop();ov.remove();reject(Object.assign(new Error('cancelled'),{cancelled:true}))};
  ov.querySelector('.amshot').onclick=()=>{const w=v.videoWidth,hh=v.videoHeight;if(!w)return;const s=Math.min(1,560/w),c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(hh*s);const g=c.getContext('2d');g.save();g.translate(c.width,0);g.scale(-1,1);g.drawImage(v,0,0,c.width,c.height);g.restore();
   const L=amLines(pos,who),fs=Math.max(12,Math.round(c.width/30)),pad=Math.round(fs*.7),lh=Math.round(fs*1.4),bh=pad*2+lh*L.length;g.fillStyle='rgba(0,0,0,.58)';g.fillRect(0,c.height-bh,c.width,bh);g.fillStyle='#fff';g.font=`600 ${fs}px system-ui,sans-serif`;g.textBaseline='top';L.forEach((t,i)=>g.fillText(t,pad,c.height-bh+pad+i*lh,c.width-pad*2));review(c.toDataURL('image/jpeg',.62))}};
 const review=u=>{ov.innerHTML=`<img alt="Your photo" src="${u}"><p class="amtip">Check your photo — time and place are printed on it</p><div class="ambar"><button class="amre">↺ Retake</button><button class="amok">✓ Upload</button></div>`;ov.querySelector('.amre').onclick=live;ov.querySelector('.amok').onclick=()=>{stop();ov.remove();resolve(u)}};
 live()})}
async function amToday(){try{return (await lapi('GET','/api/day/today')).session||null}catch(x){return undefined}}
A.amGo=async()=>{if(AM.busy)return;if(!LIVE||!LV.me)return toast('Log in to mark attendance');AM.busy=true;try{closeM&&closeM()}catch(x){}
 try{const s=await amToday();if(s===undefined)throw new Error('No internet — try again');if(s&&s.end_at){toast('Today\'s attendance is already closed ✅');return}
  const out=!!s;toast('Getting your location…');const pos=await amPos();pos.place=await amPlace(pos);
  const url=await amCamera(pos,LV.me.name,out?'Close day':'Mark in');const photo=url.split(',')[1];toast('Uploading…');
  const r=await lapi('POST',out?'/api/day/end':'/api/day/start',{...pos,photo,client_id:'pn-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),...(out?{date:s.date}:{})});
  try{localStorage.setItem('jdac_sf_'+LV.me.id+'_'+TODAY+'_'+(out?'out':'in'),url)}catch(x){}
  const t=amIST();sheet(`<div class="amdone"><img alt="Attendance photo" src="${url}"><h2>${out?'Day closed':'Attendance marked'} ✅</h2><p><b>${t.time} IST</b> · ${h(t.day)}, ${h(t.date)}</p><p class="mut">📍 ${h(pos.place||(pos.lat.toFixed(5)+', '+pos.lng.toFixed(5)))}</p><button class="btn w" data-a="closeM">Done</button></div>`);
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
 const w=document.createElement('span');w.className='amth';w.innerHTML=[['ph','In'],['ph2','Out']].filter(([k])=>a[k]).map(([k,l])=>`<button data-ref="${h(a[k])}" data-l="${l} · ${h(k==='ph'?a.in:a.out)}" aria-label="${l} selfie"><img alt=""><small>${l}</small></button>`).join('');li.insertBefore(w,b.nextSibling);
 w.querySelectorAll('button').forEach(async x=>{const u=await amImg(x.dataset.ref);if(u)x.querySelector('img').src=u;x.onclick=()=>{if(!u)return;document.body.insertAdjacentHTML('beforeend',`<div class="ambig"><img alt="Selfie" src="${u}"><p>${h(e.n)} · ${h(x.dataset.l)}</p></div>`);const g=document.querySelector('.ambig');g.onclick=()=>g.remove()}})})}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{setTimeout(amThumbs,0)}catch(x){}return o}}
document.addEventListener('click',()=>setTimeout(amThumbs,50));
document.head.insertAdjacentHTML('beforeend',`<style>
.amc{position:fixed;inset:0;z-index:500;background:#000;display:flex;align-items:center;justify-content:center}
.amc video{width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}.amc img{width:100%;height:100%;object-fit:contain}
.amring{position:absolute;top:42%;left:50%;width:62vmin;height:78vmin;max-width:300px;max-height:380px;transform:translate(-50%,-50%);border:3px dashed rgba(255,255,255,.75);border-radius:50%;pointer-events:none}
.amtip{position:absolute;top:calc(14px + env(safe-area-inset-top));left:0;right:0;text-align:center;color:#fff;font:600 14px system-ui,sans-serif;text-shadow:0 1px 3px #000;margin:0}
.amst{position:absolute;left:12px;right:12px;bottom:118px;background:rgba(0,0,0,.55);color:#fff;border-radius:12px;padding:8px 12px;font:600 13px/1.45 system-ui,sans-serif}
.ambar{position:absolute;bottom:0;left:0;right:0;display:flex;align-items:center;justify-content:space-around;padding:18px 16px calc(24px + env(safe-area-inset-bottom));background:linear-gradient(transparent,rgba(0,0,0,.7))}
.ambar button{border:0;cursor:pointer;font:700 15px system-ui,sans-serif;border-radius:14px;padding:12px 18px}.amshot{width:72px;height:72px;border-radius:50%!important;background:#fff;box-shadow:0 0 0 5px rgba(255,255,255,.35);padding:0!important}
.amx{background:rgba(255,255,255,.18);color:#fff}.amok{background:#16A34A;color:#fff}.amre{background:#fff;color:#0B1220}
.ambtn{display:flex;align-items:center;gap:12px;width:100%;margin:10px 0 14px;padding:14px;border:0;border-radius:16px;background:linear-gradient(135deg,#F47A20,#E2611A);color:#fff;text-align:left;cursor:pointer;box-shadow:0 6px 16px rgba(244,122,32,.3)}
.ambtn span{font-size:26px}.ambtn div{flex:1}.ambtn b{display:block;font-size:16px}.ambtn small{opacity:.9;font-size:12.5px}.ambtn i{font-style:normal;font-size:24px}
.amdone{text-align:center}.amdone img{width:min(260px,80%);border-radius:16px;display:block;margin:4px auto 12px;box-shadow:0 6px 18px rgba(0,0,0,.18)}.amdone h2{margin:0 0 4px}.amdone p{margin:2px 0}.amdone .btn{margin-top:14px}
.ammini{display:block;width:calc(100% - 24px);margin:10px 12px 0;padding:11px 14px;border:0;border-radius:12px;background:#FFF4EA;color:#9A4A0B;font:600 13.5px Inter,system-ui,sans-serif;text-align:left;cursor:pointer}.ammini b{color:#E2611A}
.amth{display:flex;gap:4px;margin-left:auto;margin-right:8px}.amth button{position:relative;width:38px;height:48px;padding:0;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:#EEF1F6;cursor:pointer}
.amth img{width:100%;height:100%;object-fit:cover;display:block}.amth img:not([src]){visibility:hidden}.amth small{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.55);color:#fff;font-size:9px;font-weight:700;line-height:1.4}
.ambig{position:fixed;inset:0;z-index:500;background:rgba(0,0,0,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px}.ambig img{max-width:100%;max-height:82vh;border-radius:12px}.ambig p{color:#fff;font-weight:700;margin-top:10px}
</style>`);
