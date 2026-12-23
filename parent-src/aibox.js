/* ===================== ✨ AI box — like Claude (23 Dec) =====================
   One composer for the CRM lead window and the Task window: type, or tap 🎤 to speak (Hindi / English),
   ＋ to attach photos, PDFs, Word, Excel or text; ↑ to send, ■ to stop. It reads the lead / task and writes
   the quotation, mail, WhatsApp, reply, plan or summary; each answer can go out on WhatsApp, by mail,
   be posted to the task, or copied. Server: /api/ai/ask (Claude when a Claude key is set, else Cloudflare AI). */
const AIX={};
const aiS=k=>AIX[k]||(AIX[k]={t:'',files:[],rec:null,busy:null});
const aiMicI='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const aiUpI='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
function aiComp(k,ph){const s=aiS(k),rec=!!s.rec,busy=!!s.busy;
 return `<div class="aic ${rec?'rec':''}" data-aik="${h(k)}">
 ${s.files.length?`<div class="aic-fs">${s.files.map((f,i)=>`<span class="aic-f">${/^image\//.test(f.type)?`<img src="data:${h(f.type)};base64,${f.data}" alt="">`:`<i>${/pdf/.test(f.type)?'PDF':/sheet|excel|csv/.test(f.type+f.name)?'XLS':/word|doc/.test(f.type+f.name)?'DOC':'TXT'}</i>`}<b>${h(f.name)}</b><button data-a="aiFx" data-k="${h(k)}" data-i="${i}" aria-label="Remove">×</button></span>`).join('')}</div>`:''}
 ${rec?`<div class="aic-rec"><i></i>Listening… <b id="aic-tm-${h(k)}">0:00</b><span>tap ■ to stop</span></div>`:`<textarea class="aic-t" data-aik="${h(k)}" rows="1" placeholder="${h(ph||'Ask AI anything about this…')}">${h(s.t)}</textarea>`}
 <div class="aic-row"><label class="aic-ib" title="Attach photo, PDF, Word, Excel">＋<input type="file" hidden multiple accept="image/*,.pdf,.txt,.csv,.doc,.docx,.xls,.xlsx,.json" data-aif="${h(k)}"></label>
 <span class="sp"></span><span class="aic-hint">${busy?'Writing…':rec?'':'Enter to send'}</span>
 <button class="aic-ib ${rec?'on':''}" data-a="aiMic" data-k="${h(k)}" title="${rec?'Stop and use what I said':'Speak instead of typing'}">${rec?'■':aiMicI}</button>
 ${busy?`<button class="aic-go stop" data-a="aiStop" data-k="${h(k)}" aria-label="Stop">■</button>`:`<button class="aic-go" data-a="aiGo" data-k="${h(k)}" aria-label="Send">${aiUpI}</button>`}</div></div>`}
/* keep what was typed (and the cursor) across the panel's redraws */
document.addEventListener('input',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('aic-t')){aiS(t.dataset.aik).t=t.value;t.style.height='auto';t.style.height=Math.min(180,t.scrollHeight)+'px'}},true);
document.addEventListener('focusin',e=>{if(e.target.classList&&e.target.classList.contains('aic-t'))AIX._f=e.target.dataset.aik},true);
document.addEventListener('focusout',e=>{if(e.target.classList&&e.target.classList.contains('aic-t'))setTimeout(()=>{if(!document.activeElement||!document.activeElement.classList.contains('aic-t'))AIX._f=null},0)},true);
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(AIX._f){const t=document.querySelector(`.aic-t[data-aik="${CSS.escape(AIX._f)}"]`);if(t&&document.activeElement!==t){t.focus();const n=t.value.length;t.setSelectionRange(n,n)}}document.querySelectorAll('.aic-t').forEach(t=>{if(t.value){t.style.height='auto';t.style.height=Math.min(180,t.scrollHeight)+'px'}})}catch(x){}return o}}
document.addEventListener('keydown',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('aic-t')&&e.key==='Enter'&&!e.shiftKey&&!(typeof isMob==='function'&&isMob())){e.preventDefault();A.aiGo({dataset:{k:t.dataset.aik}})}},true);
document.addEventListener('change',async e=>{const f=e.target;if(!f||!f.dataset||!f.dataset.aif)return;const s=aiS(f.dataset.aif);
 for(const x of f.files){if(s.files.length>=5){toast('Up to 5 files');break}const tot=s.files.reduce((n,a)=>n+a.data.length*.75,0)+x.size;if(tot>5*1024*1024){toast('Files are too big — up to 5 MB in all');break}
  let blob=x;if(/^image\//.test(x.type)&&x.size>900000)blob=await aiShrink(x);const a=new Uint8Array(await blob.arrayBuffer());let b='';for(let i=0;i<a.length;i+=8192)b+=String.fromCharCode(...a.subarray(i,i+8192));
  s.files.push({name:x.name,type:blob.type||x.type||'',data:btoa(b)})}f.value='';aiRedraw(f.dataset.aif)},true);
/* phone photos are big: shrink to ~1600 px before sending */
function aiShrink(file){return new Promise(res=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const k=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>res(b||file),'image/jpeg',.82)};img.onerror=()=>res(file);img.src=u})}
function aiRedraw(k){const el=document.querySelector(`.aic[data-aik="${CSS.escape(k)}"]`);if(!el)return render();const ph=(el.querySelector('.aic-t')||{}).placeholder;const tmp=document.createElement('div');tmp.innerHTML=aiComp(k,ph);el.replaceWith(tmp.firstElementChild)}
A.aiFx=e=>{const s=aiS(e.dataset.k);s.files.splice(+e.dataset.i,1);aiRedraw(e.dataset.k)};
/* 🎤 dictation: record, then Whisper turns it into text in the box (Hindi, English, Hinglish) */
A.aiMic=async e=>{const k=e.dataset.k,s=aiS(k);
 if(s.rec){const r=s.rec;s.rec=null;try{r.mr.stop()}catch(x){}clearInterval(r.iv);aiRedraw(k);return}
 if(!navigator.mediaDevices||!window.MediaRecorder)return toast('This device cannot record here — type instead');
 let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(x){return toast('Allow the microphone to speak to the AI')}
 const ch=[],mr=new MediaRecorder(st);const t0=Date.now();mr.ondataavailable=ev=>{if(ev.data.size)ch.push(ev.data)};
 mr.onstop=async()=>{st.getTracks().forEach(t=>t.stop());const b=new Blob(ch,{type:mr.mimeType||'audio/webm'});if(b.size<1200){aiRedraw(k);return toast('Too short — hold on a little longer')}
  const a=new Uint8Array(await b.arrayBuffer());let x='';for(let i=0;i<a.length;i+=8192)x+=String.fromCharCode(...a.subarray(i,i+8192));
  s.t=(s.t?s.t.trim()+' ':'')+'…';aiRedraw(k);
  try{if(!(typeof LIVE!=='undefined'&&LIVE&&LV.tok))throw new Error('Speaking works on the live panel (log in)');const r=await lapi('POST','/api/ai/stt',{audio:btoa(x)});s.t=s.t.replace(/…$/,'')+r.text}catch(er){s.t=s.t.replace(/ ?…$/,'');toast(er.message||'Could not hear that')}
  AIX._f=k;aiRedraw(k);const t=document.querySelector(`.aic-t[data-aik="${CSS.escape(k)}"]`);if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length)}};
 mr.start();const iv=setInterval(()=>{const el=document.getElementById('aic-tm-'+k),d=Math.round((Date.now()-t0)/1000);if(el)el.textContent=Math.floor(d/60)+':'+String(d%60).padStart(2,'0');if(d>=120){const r=s.rec;if(r){s.rec=null;clearInterval(r.iv);try{r.mr.stop()}catch(x){}}}},500);
 s.rec={mr,iv};aiRedraw(k)};
A.aiStop=e=>{const k=e.dataset.k,s=aiS(k);if(s.busy){s.busy.stop=1;const w=s.busy.w;if(w){w.t='Stopped.';w.err=1;delete w.busy}s.busy=null;if(k[0]==='T')aiTkRe(k.slice(1));else render()}};
/* send: lead (L…) or task (T…) */
A.aiGo=e=>{const k=e.dataset.k,s=aiS(k),q=(e.dataset.q||s.t||'').trim();if(s.rec)return toast('Stop the recording first');if(s.busy)return;if(!q&&!s.files.length)return toast('Type or speak what you need');
 const files=s.files.slice();if(!e.dataset.q){s.t='';s.files=[]}
 if(k[0]==='L')return aiLead(k.slice(1),q,files);if(k[0]==='T')return aiTask(k.slice(1),q,files)};
async function aiCall(k,list,kind,ctx,q,files,after,redraw){redraw=redraw||(()=>render());const s=aiS(k);list.push({r:'me',t:q,f:files.map(f=>f.name)});const w={r:'ai',t:'✨ Writing…',busy:1};list.push(w);const job={w};s.busy=job;redraw();aiBottom();
 try{if(!window.__aiTest&&!(typeof LIVE!=='undefined'&&LIVE&&LV.tok))throw new Error('AI works on the live panel (log in)');
  const r=await lapi('POST','/api/ai/ask',{kind,ctx,ask:q,files,chat:list.filter(x=>x!==w&&!x.busy&&!x.err).slice(-10)});if(job.stop)return;w.t=r.text;delete w.busy;after&&after()}
 catch(x){if(job.stop)return;w.t=x.message||'AI failed — try again';w.err=1;delete w.busy}
 if(s.busy===job)s.busy=null;redraw();aiBottom()}
function aiBottom(){setTimeout(()=>{['lwfeed','tkl'].forEach(id=>{const f=document.getElementById(id);if(f)f.scrollTop=f.scrollHeight})},40)}
/* ---------- CRM lead ---------- */
function aiLead(id,q,files){const c=waGet(id);if(!c)return;const L=LPAI[c.id]=LPAI[c.id]||[];S.lpR='ai';if(typeof isMob==='function'&&isMob())S.cmtab='ai';
 aiCall('L'+id,L,'lead',lwLead(c),q,files,()=>{try{waLog(c,'AI: '+q.slice(0,60))}catch(x){}})}
A.lwAsk=e=>{const c=waGet(e.dataset.id||(document.querySelector('.cmd.lp')||{dataset:{}}).dataset.lid);if(!c)return;A.aiGo({dataset:{k:'L'+c.id,q:e.dataset.q||''}})};
lwBar=function(c){return `<div class="lwbar"><div class="lwchips">${[['Quotation · WhatsApp','Make a quotation for WhatsApp for this customer'],['Quotation · Mail','Make a quotation email for this customer'],['Follow-up','Write a short follow-up WhatsApp message for this customer'],['Reply','Write the best reply to the customer\'s last message'],['Summary','Summarise this customer: what they want, where we stand, next step']].map(([l,q])=>`<button data-a="lwAsk" data-q="${h(q)}" data-id="${c.id}">${l}</button>`).join('')}</div>${aiComp('L'+c.id,'Ask AI — e.g. quotation 25 kg Pune to Delhi ₹1,850')}</div>`};
/* ---------- Task ---------- */
const TKAI={};
const aiTk=id=>(D.tasks||[]).find(x=>x.id===id);
const aiTaskCtx=t=>{const pj=(typeof D!=='undefined'&&(D.proj||D.projects||[]).find&&(D.proj||D.projects||[]).find(p=>p.id===t.pj))||null;
 return {title:t.t,status:t.st,priority:t.pri,due:t.due,owner:typeof nmF==='function'?nmF(t.o):t.o,with:(t.with||[]).map(k=>typeof nmF==='function'?nmF(k):k),company:t.co,project:pj?(pj.n||pj.name):t.pj,notes:t.desc||t.notes||'',
  subtasks:(t.check||[]).map(x=>({t:x.t||x.s||x.n||'',done:!!(x.d||x.done),due:x.due||''})),msgs:(t.log||[]).slice(-40).map(m=>({who:typeof nmF==='function'?nmF(m.by):m.by,t:(m.k==='msg'?'':'[update] ')+(m.t||'')})),me:typeof nmF==='function'?nmF(S.me):S.me}};
function aiTask(id,q,files){const t=aiTk(id);if(!t)return;const L=TKAI[id]=TKAI[id]||[];aiCall('T'+id,L,'task',aiTaskCtx(t),q,files,null,()=>aiTkRe(id))}
const aiTkRe=id=>{if(document.querySelector('#ov .w4R'))A.w4Tab({dataset:{k:S.w4tab||'ai',id}});else render()};
function aiTaskFeed(t){const L=TKAI[t.id]||[];return `<div class="lwai tkai">${L.length?L.map((m,i)=>m.r==='me'?`<div class="lwq">${h(m.t)}${(m.f||[]).length?`<small>📎 ${h(m.f.join(', '))}</small>`:''}</div>`:`<div class="lwa${m.err?' err':''}"><pre>${h(m.t)}</pre>${m.err||m.busy?'':`<div class="lwaa"><button class="btn sm" data-a="aiTkUse" data-k="post" data-id="${t.id}" data-i="${i}">Post to task</button><button class="btn sm sec" data-a="aiTkUse" data-k="wa" data-id="${t.id}" data-i="${i}">WhatsApp</button><button class="btn sm sec" data-a="aiTkUse" data-k="mail" data-id="${t.id}" data-i="${i}">Mail</button><button class="btn sm sec" data-a="aiTkUse" data-k="copy" data-id="${t.id}" data-i="${i}">Copy</button></div>`}</div>`).join(''):`<div class="lwe"><b>Ask the AI about this task.</b><br>It reads the task, its subtasks and the whole history. Ask for a summary, a plan, a mail, a WhatsApp, a quotation — type, speak 🎤 or attach a file ＋.</div>`}</div>
 <div class="lwchips tkaichips">${[['Summary','Summarise this task: Done · Pending · Next step'],['Next steps','What should I do next on this task? Give a short checklist'],['Write a mail','Write the email I should send for this task'],['WhatsApp','Write a WhatsApp message for this task'],['Update for team','Write a short update for the team on this task']].map(([l,q])=>`<button data-a="aiGo" data-k="T${h(t.id)}" data-q="${h(q)}">${l}</button>`).join('')}</div>`}
A.aiTkUse=async e=>{const t=aiTk(e.dataset.id),m=t&&(TKAI[t.id]||[])[+e.dataset.i];if(!m)return;const txt=m.t,k=e.dataset.k;
 if(k==='copy'){try{await navigator.clipboard.writeText(txt);toast('Copied')}catch(x){toast('Copy failed')}return}
 if(k==='wa'){open('https://wa.me/?text='+encodeURIComponent(txt),'_blank');return}
 if(k==='mail'){const sub=(txt.match(/^Subject:\s*(.+)$/im)||[])[1]||t.t,body=txt.replace(/^Subject:.*\n+/i,'');if(typeof window.pmComposeFrom==='function'&&window.jdMail&&jdMail.acc()&&jdMail.acc().email)return pmCompose({subject:sub,text:body});open('https://mail.google.com/mail/?view=cm&fs=1&su='+encodeURIComponent(sub)+'&body='+encodeURIComponent(body),'_blank');return}
 if(k==='post'){S.w4tab='com';A.w4Tab({dataset:{k:'com',id:t.id}});setTimeout(()=>{const x=document.getElementById('tkx');if(x){x.value=txt;x.focus();x.dispatchEvent(new Event('input',{bubbles:true}));toast('Check it and press Send')}},60)}};
{const _w=w4Right;w4Right=function(t,can){const o=_w(t,can),tab=S.w4tab||'all';
 const T=o.replace(/(<div class="w4tabs" role="tablist">[\s\S]*?)(<\/div>)/,(m,a,b)=>a+`<button role="tab" class="${tab==='ai'?'on':''}" aria-selected="${tab==='ai'}" data-a="w4Tab" data-k="ai" data-id="${t.id}">✨ AI</button>`+b);
 if(tab!=='ai')return T;return T.replace(/(<div class="w4feed tklist" id="tkl">)[\s\S]*$/,`$1${aiTaskFeed(t)}</div>`)}}
const aiTkBox=()=>{const R=document.querySelector('#ov .w4R');if(!R)return;const on=(S.w4tab||'all')==='ai';R.classList.toggle('w4ai',on);const id=((R.querySelector('[data-a="w4Tab"]')||{}).dataset||{}).id;let b=R.querySelector(':scope > .w4aic');
 if(!on||!id){if(b)b.remove();return}const html=aiComp('T'+id,'Ask AI about this task — or speak 🎤 / attach ＋');if(b){const tmp=document.createElement('div');tmp.innerHTML=html;b.replaceChildren(tmp.firstElementChild)}else R.insertAdjacentHTML('beforeend',`<div class="w4aic">${html}</div>`)};
{const _t=A.w4Tab;A.w4Tab=e=>{_t(e);aiTkBox()}}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{aiTkBox()}catch(x){}return o}}
new MutationObserver(()=>{const R=document.querySelector('#ov .w4R');if(R&&(S.w4tab||'all')==='ai'&&!R.querySelector(':scope > .w4aic'))aiTkBox()}).observe(document.body,{childList:true,subtree:true});
/* aiRedraw for the task box lives inside .w4aic — same element swap works */

document.head.insertAdjacentHTML('beforeend',`<style>
.aic{border:1px solid #D9DEE7;border-radius:20px;background:#fff;padding:8px 10px 6px;box-shadow:0 1px 3px rgba(16,24,40,.06);display:grid;gap:4px}
.aic:focus-within{border-color:#B9C6DE;box-shadow:0 0 0 3px rgba(36,64,142,.08)}
.aic-t{border:0;outline:0;resize:none;font:inherit;font-size:15px;line-height:1.45;padding:6px 4px;min-height:24px;max-height:180px;background:none;width:100%;box-sizing:border-box;color:#101828}
.aic-row{display:flex;align-items:center;gap:6px}.aic-row .sp{flex:1}.aic-hint{font-size:11.5px;color:#98A2B3}html.mob .aic-hint{display:none}
.aic-ib{width:34px;height:34px;border-radius:50%;border:0;background:none;display:grid;place-items:center;color:#475467;font-size:20px;cursor:pointer}.aic-ib:hover{background:#F2F4F7}.aic-ib.on{background:#FEE4E2;color:#D92D20;font-size:14px}
.aic-go{width:34px;height:34px;border-radius:50%;border:0;background:#24408E;color:#fff;display:grid;place-items:center;cursor:pointer}.aic-go:hover{background:#1B3170}.aic-go.stop{background:#101828;font-size:13px}
.aic-fs{display:flex;gap:6px;flex-wrap:wrap;padding:2px 2px 4px}.aic-f{display:flex;align-items:center;gap:6px;background:#F4F6FA;border:1px solid #E4E7EC;border-radius:12px;padding:4px 6px;max-width:220px;font-size:12.5px}
.aic-f img{width:34px;height:34px;object-fit:cover;border-radius:8px}.aic-f i{font-style:normal;font:800 10px Inter,sans-serif;background:#24408E;color:#fff;border-radius:6px;padding:8px 5px}.aic-f b{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.aic-f button{border:0;background:none;font-size:16px;color:#667085;cursor:pointer}
.aic-rec{display:flex;align-items:center;gap:8px;padding:8px 4px;font-size:14px;color:#B42318}.aic-rec i{width:10px;height:10px;border-radius:50%;background:#D92D20;animation:aicp 1s infinite}.aic-rec span{color:#98A2B3;font-size:12px}@keyframes aicp{50%{opacity:.3}}
.lwbar .aic{margin-top:6px}.lwq small{display:block;opacity:.85;font-size:11.5px;margin-top:2px}
.w4R.w4ai > .tkc{display:none!important}.w4aic{padding:8px 10px 10px;border-top:1px solid #EEF0F4;background:#fff}
.tkai{padding:6px 2px}.tkaichips{padding:4px 2px 8px}
</style>`);
