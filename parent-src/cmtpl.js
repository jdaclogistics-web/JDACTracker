/* ===================== CRM: WhatsApp + Email templates on every lead (Darshan, 14 Dec) =====================
   Customer panel top: Call · WhatsApp · Email.
   • WhatsApp — Business API connected for this company → the WhatsApp chat with the 24-hour window (as before).
                Not connected → ready templates for this business: tap "Open WhatsApp" and WhatsApp opens on THIS customer
                with the message typed in (image, if any, is copied / shared to paste in). Or Copy.
   • Email    — company mail connected → (later) send from here and it shows in Mail › Sent.
                Not connected → email templates: "Open in Gmail" (to, subject and body filled) or Copy.
                Each email is also kept in Mail › Sent and on the customer's timeline.
   • {name} {me} {company} {phone} are filled in for you. Admins (Darshan, Nameera) add and edit templates per business;
     everyone sees the same templates (saved on the server). */
const CT_DEF={
 log:{wa:[['Welcome · rates','Hi {name} 👋\nThis is {me} from JDAC Logistics. Thank you for your enquiry!\n\nCheck rates instantly at jdac.in — no login, no advance. Pay after pickup.\nTell me the pickup pincode, drop pincode and weight, and I will share the best rate.'],
   ['Quote follow-up','Hi {name}, just following up on the quote we shared. Shall I book the pickup for you today? 🚚'],
   ['Pickup confirmed','Hi {name}, your pickup is confirmed ✅\nOur executive will reach you on time. Please keep the parcel packed and the invoice ready.'],
   ['KYC needed (one-time, free)','Hi {name}, before the pickup we need a one-time KYC — it is free and takes 2 minutes. Please share your Aadhaar / GST copy here. 🙏'],
   ['Payment reminder','Hi {name}, a gentle reminder: the payment for your shipment is pending. Please pay at your earliest. Thank you! 🙏']],
  mail:[['Rate quote','Your shipping quote — JDAC Logistics','Dear {name},\n\nThank you for your enquiry. Please find our quote below:\n\nPickup: \nDrop: \nWeight: \nRate: ₹\n\nNo login, no advance — you pay after pickup.\n\nRegards,\n{me}\nJDAC Logistics · {phone}'],
   ['Follow-up','Following up on your shipment','Dear {name},\n\nJust following up on our quote. Shall we schedule the pickup?\n\nRegards,\n{me}\nJDAC Logistics · {phone}'],
   ['Payment reminder','Payment reminder — JDAC Logistics','Dear {name},\n\nThis is a gentle reminder that the payment for your shipment is pending. Kindly clear it at the earliest.\n\nRegards,\n{me}\nJDAC Logistics · {phone}']]},
 hr:{wa:[['Intro · HR consultancy','Hi {name} 👋\nThis is {me} from JDAC HR Consultancy.\n\nWe hire trained staff for you — CSE, warehouse, office and more.\n• Registration ₹999\n• One month\'s salary as fee, only after joining\n• 60-day free replacement\n\nShall I take your requirement?'],
   ['Requirement details','Hi {name}, please share: role, number of people, salary range, location and joining date — I will start the hiring today.'],
   ['Profiles shared','Hi {name}, we have shared candidate profiles for your requirement. Please tell us the interview time that suits you.'],
   ['Follow-up after call','Hi {name}, thank you for your time on the call. As discussed, sharing the details here. Let me know if you have any questions 🙏']],
  mail:[['Proposal','Hiring proposal — JDAC HR Consultancy','Dear {name},\n\nThank you for speaking with us. Our terms:\n• Registration: ₹999\n• Fee: one month\'s salary of the hired candidate, only after joining\n• Free replacement within 60 days\n\nPlease share your requirement (role, count, salary, location, joining date) and we will start right away.\n\nRegards,\n{me}\nJDAC HR Consultancy · {phone}']]},
 gb:{wa:[['Catalogue','Hi {name} 👋 This is {me} from GovaaBazaar. Sharing our latest catalogue and retailer prices — reply with your order and we will dispatch quickly.'],
   ['Payment reminder','Hi {name}, a gentle reminder for the pending payment of your last order. Thank you! 🙏']],
  mail:[['Order confirmation','Your GovaaBazaar order','Dear {name},\n\nThank you for your order. We will dispatch it shortly and share the details.\n\nRegards,\n{me}\nGovaaBazaar']]},
 jup:{wa:[['Rental quote','Hi {name} 👋 This is {me} from Jupiter Equipment, Pune. Sharing the rental quote for the equipment you asked about. Delivery and set-up included.'],
   ['Rent reminder','Hi {name}, a gentle reminder that this month\'s rent is due. Thank you! 🙏']],
  mail:[['Rental quote','Rental quote — Jupiter Equipment','Dear {name},\n\nPlease find the rental quote below.\n\nRegards,\n{me}\nJupiter Equipment, Pune']]},
 '*':{wa:[['Hello','Hi {name} 👋 This is {me} from {company}. How can I help you?']],mail:[['Hello','{company}','Dear {name},\n\n\n\nRegards,\n{me}\n{company}']]}
};
const ctCo=c=>{const co=(typeof WACO!=='undefined'&&WACO[c.team])||(typeof cmCo==='function'?cmCo():'log');return co};
const ctList=(co,k)=>{const S2=(D.cmTpl||{})[co];if(S2&&Array.isArray(S2[k]))return S2[k];const d=CT_DEF[co]||CT_DEF['*'];return (d[k]||[]).map((x,i)=>k==='wa'?{id:'d'+i,n:x[0],t:x[1]}:{id:'d'+i,n:x[0],s:x[1],b:x[2]})};
const ctFill=(s,c)=>{const ci=typeof cmInfo==='function'?cmInfo(ctCo(c)):['','JDAC'],n=typeof cmNum==='function'?cmNum(ctCo(c)):{};
 return String(s||'').replace(/\{name\}/g,String(c.n||'').split(' ')[0]||'Sir/Madam').replace(/\{me\}/g,nmF(S.me)).replace(/\{company\}/g,ci[1]||'JDAC').replace(/\{phone\}/g,n.wa||n.vn||n.n||'')};
const ctPh=c=>{const d=String(c.ph||'').replace(/\D/g,'');return d.length===10?'91'+d:d};
const ctEm=c=>c.email||c.em||((String(c.info||'').match(/[\w.+-]+@[\w-]+\.[\w.]+/)||[])[0])||'';
const ctWaOn=co=>{try{return cmhState(co,{k:'wa',f:[]})[0]==='live'}catch(x){return false}};
const ctMailOn=co=>{try{return cmhState(co,{k:'mail',f:[]})[0]==='live'&&!!D.mailSendOn}catch(x){return false}};
const ctCan=()=>isAdm();
/* ---- panel buttons ---- */
function ctBtns(root){(root||document).querySelectorAll('.cmda:not([data-ct])').forEach(b=>{const cb=b.querySelector('[data-a="cmCall"],[data-call]'),pane=b.closest('[data-lid]');
 const id=(pane&&pane.dataset.lid)||(cb&&(cb.dataset.id||cb.dataset.call));if(!id)return;const c=(D.wa||[]).find(x=>x.id===id);if(!c)return;b.dataset.ct=1;
 const wa=b.querySelector('[data-t="chat"]');if(wa&&!ctWaOn(ctCo(c))){wa.dataset.a='ctWa';wa.dataset.id=id;delete wa.dataset.t}
 const lp=b.classList.contains('lpa');b.insertAdjacentHTML('beforeend',lp?`<button class="lpwa ctem" data-a="ctMail" data-id="${id}">Email</button>`:`<button class="btn sm sec" data-a="ctMail" data-id="${id}">✉️ Email</button>`)})}
new MutationObserver(()=>{try{ctBtns()}catch(x){}}).observe(document.body,{childList:true,subtree:true});
/* ---- WhatsApp sheet ---- */
A.ctWa=e=>{const c=(D.wa||[]).find(x=>x.id===e.dataset.id);if(!c)return;S.ctId=c.id;const co=ctCo(c),L=ctList(co,'wa');
 sheet(`<div class="ctsh"><h2>WhatsApp ${h(c.n||'')}</h2><p class="ctnote">+91 ${h(c.ph||'')} · WhatsApp Business isn't connected for ${h(cmInfo(co)[1])} yet — pick a message and WhatsApp opens on this customer with it typed in.</p>
 <div class="ctl">${L.map((t,i)=>`<div class="ctc"><div class="ctch"><b>${h(t.n)}</b>${t.img?'<span class="ctimg">🖼 image</span>':''}</div><pre>${h(ctFill(t.t,c))}</pre>
  <div class="ctca"><button class="btn sm" style="background:#1F9D55;border-color:#1F9D55" data-a="ctWaGo" data-i="${i}">Open WhatsApp</button><button class="btn sm sec" data-a="ctCopy" data-k="wa" data-i="${i}">Copy</button>${t.img?`<button class="btn sm sec" data-a="ctImg" data-i="${i}">Share image</button>`:''}</div></div>`).join('')}
 <div class="ctc"><b>Write your own</b><textarea id="ctOwn" rows="3" placeholder="Type a message…"></textarea><div class="ctca"><button class="btn sm" style="background:#1F9D55;border-color:#1F9D55" data-a="ctWaGo" data-i="own">Open WhatsApp</button></div></div></div>
 ${ctCan()?`<button class="lnk" data-a="ctEdit" data-k="wa">✎ Edit ${h(cmInfo(co)[1])} WhatsApp templates</button>`:''}</div>`)};
const ctC=()=>(D.wa||[]).find(x=>x.id===S.ctId);
const ctLog=(c,t)=>{try{waLog(c,t)}catch(x){}save()};
async function ctImgBlob(fid){const r=await fetch(API+'/api/task-files/'+fid,{headers:{Authorization:'Bearer '+LV.tok}});if(!r.ok)throw new Error('Image not found');return r.blob()}
A.ctWaGo=async e=>{const c=ctC();if(!c)return;const co=ctCo(c),own=e.dataset.i==='own',t=own?null:ctList(co,'wa')[+e.dataset.i];
 const msg=own?(document.getElementById('ctOwn')||{}).value||'':ctFill(t.t,c);if(!msg.trim())return toast('Type a message');
 if(t&&t.img&&LIVE&&LV.tok){try{const b=await ctImgBlob(t.img),png=b.type==='image/png'?b:await ctPng(b);await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);toast('Image copied — paste it in the chat (Ctrl+V)')}catch(x){toast('Tap "Share image" to send the picture')}}
 window.open('https://wa.me/'+ctPh(c)+'?text='+encodeURIComponent(msg),'_blank','noopener');ctLog(c,'WhatsApp opened'+(t?' · '+t.n:'')+' (by '+nmF(S.me)+')')};
async function ctPng(b){const u=URL.createObjectURL(b),im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u});const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;cv.getContext('2d').drawImage(im,0,0);URL.revokeObjectURL(u);return new Promise(r=>cv.toBlob(r,'image/png'))}
A.ctImg=async e=>{const c=ctC(),t=c&&ctList(ctCo(c),'wa')[+e.dataset.i];if(!t||!t.img)return;try{const b=await ctImgBlob(t.img),f=new File([b],'image.'+(b.type.split('/')[1]||'jpg'),{type:b.type});
 if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:ctFill(t.t,c)});return}const u=URL.createObjectURL(b);window.open(u,'_blank');setTimeout(()=>URL.revokeObjectURL(u),60000);toast('Image opened — save it and attach in WhatsApp')}catch(x){if(x&&x.name!=='AbortError')toast(x.message)}};
A.ctCopy=async e=>{const c=ctC();if(!c)return;const co=ctCo(c),k=e.dataset.k,t=ctList(co,k)[+e.dataset.i];if(!t)return;
 const txt=k==='wa'?ctFill(t.t,c):'Subject: '+ctFill(t.s,c)+'\n\n'+ctFill(t.b,c);try{await navigator.clipboard.writeText(txt);toast('Copied')}catch(x){toast('Could not copy')}ctLog(c,(k==='wa'?'WhatsApp':'Email')+' template copied · '+t.n)};
/* ---- Email sheet ---- */
A.ctMail=e=>{const c=(D.wa||[]).find(x=>x.id===e.dataset.id);if(!c)return;S.ctId=c.id;const co=ctCo(c),L=ctList(co,'mail'),em=ctEm(c);
 sheet(`<div class="ctsh"><h2>Email ${h(c.n||'')}</h2>
 <label for="ctTo" class="ctlab">To</label><input id="ctTo" type="email" value="${h(em)}" placeholder="customer@email.com">${em?'':'<p class="ctnote" style="margin-top:4px">No email on this customer yet — type it once and it is saved.</p>'}
 <p class="ctnote">Company mail isn't connected yet — "Open in Gmail" fills the email in your Gmail; it is also kept in Mail › Sent here.</p>
 <div class="ctl">${L.map((t,i)=>`<div class="ctc"><div class="ctch"><b>${h(t.n)}</b></div><div class="ctsub">${h(ctFill(t.s,c))}</div><pre>${h(ctFill(t.b,c))}</pre>
  <div class="ctca"><button class="btn sm" data-a="ctMailGo" data-i="${i}">Open in Gmail</button><button class="btn sm sec" data-a="ctCopy" data-k="mail" data-i="${i}">Copy</button><button class="btn sm sec" data-a="ctMailGo" data-i="${i}" data-m="1">Other mail app</button></div></div>`).join('')}</div>
 ${ctCan()?`<button class="lnk" data-a="ctEdit" data-k="mail">✎ Edit ${h(cmInfo(co)[1])} email templates</button>`:''}</div>`)};
A.ctMailGo=e=>{const c=ctC();if(!c)return;const to=((document.getElementById('ctTo')||{}).value||'').trim();if(!/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(to))return toast('Add the customer\'s email first');
 if(to!==ctEm(c))c.email=to;const t=ctList(ctCo(c),'mail')[+e.dataset.i];if(!t)return;const s=ctFill(t.s,c),b=ctFill(t.b,c);
 const url=e.dataset.m?`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`:`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`;
 window.open(url,'_blank','noopener');
 try{D.mail=D.mail||[];D.mail.push({id:nid('m'),from:S.me,to:['ext:'+to],cc:[],s,b:b+'\n\n— sent from your Gmail (opened from the CRM)',at:new Date().toISOString(),read:{[S.me]:1},crm:c.id})}catch(x){}
 ctLog(c,'Email · '+t.n+' → '+to+' (by '+nmF(S.me)+')');toast('Gmail opened — check and press Send')};
/* ---- edit templates (admins) — shared with everyone through the server ---- */
A.ctEdit=e=>{const c=ctC(),co=c?ctCo(c):(typeof cmCo==='function'?cmCo():'log'),k=e.dataset.k;S.ctK=k;S.ctCo=co;const L=ctList(co,k);
 sheet(`<div class="ctsh"><h2>${k==='wa'?'WhatsApp':'Email'} templates · ${h(cmInfo(co)[1])}</h2><p class="ctnote">Everyone in this business sees these. Use {name} {me} {company} {phone} — they are filled in automatically.</p>
 <div class="ctl">${L.map((t,i)=>`<div class="ctc ed" data-i="${i}"><input class="ctn" value="${h(t.n)}" placeholder="Template name">${k==='mail'?`<input class="cts" value="${h(t.s||'')}" placeholder="Subject">`:''}<textarea class="ctt" rows="5">${h(k==='wa'?t.t:t.b)}</textarea>
  ${k==='wa'?`<div class="ctca">${t.img?'<span class="ctimg">🖼 image attached</span><button class="lnk" data-a="ctImgRm" data-i="'+i+'">Remove image</button>':`<label class="lnk">＋ Add image<input type="file" accept="image/*" class="sr" data-ch="ctImgUp" data-i="${i}"></label>`}<span style="flex:1"></span><button class="lnk red" data-a="ctDel" data-i="${i}">Delete</button></div>`:`<div class="ctca"><span style="flex:1"></span><button class="lnk red" data-a="ctDel" data-i="${i}">Delete</button></div>`}</div>`).join('')}</div>
 <div class="row" style="gap:8px;margin-top:10px"><button class="btn sec" data-a="ctAdd">＋ New template</button><span class="sp"></span><button class="btn" data-a="ctSave">Save</button></div></div>`)};
function ctRead(){const k=S.ctK,co=S.ctCo,old=ctList(co,k);return [...document.querySelectorAll('.ctc.ed')].map(d=>{const i=+d.dataset.i,o=old[i]||{},n=d.querySelector('.ctn').value.trim()||'Template',tx=d.querySelector('.ctt').value;
 return k==='wa'?{id:o.id&&!/^d/.test(o.id)?o.id:nid('w'),n,t:tx,...(o.img?{img:o.img}:{})}:{id:o.id&&!/^d/.test(o.id)?o.id:nid('e'),n,s:d.querySelector('.cts').value,b:tx}})}
function ctPut(L){const k=S.ctK,co=S.ctCo;D.cmTpl=D.cmTpl||{};D.cmTpl[co]=D.cmTpl[co]||{};D.cmTpl[co][k]=L;save();ctPush()}
A.ctAdd=()=>{const L=ctRead();L.push(S.ctK==='wa'?{id:nid('w'),n:'New template',t:'Hi {name}, '}:{id:nid('e'),n:'New template',s:'',b:'Dear {name},\n\n\n\nRegards,\n{me}'});ctPut(L);A.ctEdit({dataset:{k:S.ctK}})};
A.ctDel=e=>{const L=ctRead();L.splice(+e.dataset.i,1);ctPut(L);A.ctEdit({dataset:{k:S.ctK}})};
A.ctImgRm=e=>{const L=ctRead();delete L[+e.dataset.i].img;ctPut(L);A.ctEdit({dataset:{k:S.ctK}})};
A.ctSave=()=>{ctPut(ctRead());toast('Templates saved for everyone');const c=ctC();if(c)(S.ctK==='wa'?A.ctWa:A.ctMail)({dataset:{id:c.id}});else closeM()};
document.addEventListener('change',async e=>{const x=e.target;if(!x||!x.dataset||x.dataset.ch!=='ctImgUp')return;const f=x.files&&x.files[0];if(!f)return;if(!(LIVE&&LV.tok))return toast('Images can be added when online');
 try{toast('Uploading image…');const r=await fetch(API+'/api/task-files?task=tpl&name='+encodeURIComponent(f.name),{method:'POST',headers:{Authorization:'Bearer '+LV.tok,'Content-Type':f.type||'image/jpeg'},body:f});const d=await r.json();if(!r.ok)throw new Error(d.error||'Upload failed');
  const L=ctRead();L[+x.dataset.i].img=d.file.id;ctPut(L);A.ctEdit({dataset:{k:S.ctK}});toast('Image added')}catch(err){toast(err.message)}});
/* server sync of templates (same shared settings as projects / stages) */
let ctLast='';async function ctPush(){if(!(typeof LIVE!=='undefined'&&LIVE&&isAdm()))return;const j=JSON.stringify(D.cmTpl||{});if(j===ctLast)return;try{await lapi('POST','/api/team/settings',{settings:{cmTpl:D.cmTpl||{}}});ctLast=j}catch(x){toast('Templates not saved to server: '+x.message)}}
async function ctPull(){if(!(typeof LIVE!=='undefined'&&LIVE&&typeof LV!=='undefined'&&LV.tok))return;try{const r=await lapi('GET','/api/team/settings'),s=(r.settings||{}).cmTpl;if(s&&typeof s==='object'){D.cmTpl=s;ctLast=JSON.stringify(s)}}catch(x){}}
setTimeout(ctPull,4000);setInterval(()=>{if(document.visibilityState==='visible')ctPull()},120000);
document.head.insertAdjacentHTML('beforeend',`<style>
.ctsh h2{margin-bottom:4px}.ctnote{font-size:12.5px;color:#667085;background:#F5F8FF;border-radius:10px;padding:8px 10px;margin:6px 0 10px}
.ctl{display:flex;flex-direction:column;gap:10px;max-height:60vh;overflow:auto;padding-right:2px}
.ctc{border:1px solid #E4E7EC;border-radius:12px;padding:10px 12px;background:#fff}.ctch{display:flex;align-items:center;gap:8px}.ctch b{font-size:14px}
.ctc pre{white-space:pre-wrap;font:inherit;font-size:13px;color:#344054;margin:6px 0 8px;max-height:150px;overflow:auto;background:#F9FAFB;border-radius:8px;padding:8px}
.ctsub{font-size:13px;font-weight:700;color:#101828;margin-top:6px}.ctca{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.ctimg{font-size:11.5px;background:#EEF2FF;color:#24408E;border-radius:10px;padding:1px 8px}.ctlab{font-size:12px;font-weight:700;color:#667085}
.cmda.lpa[data-ct]{grid-template-columns:1fr 1fr 1fr!important}
#ov:has(.ctsh),.ov:has(.ctsh){z-index:100050!important}
.lpa .ctem{background:#EEF2FF!important;color:#24408E!important;border-color:#C9D3F0!important}
.ctc.ed input,.ctc.ed textarea{width:100%;margin:0 0 6px}.ctc textarea{width:100%}
</style>`);
