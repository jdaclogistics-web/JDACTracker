/* ===================== Speak a task 🎙 =====================
   Button next to "Add task". Record → server (Whisper + AI) fills title, description, who, project, company, due date, priority, subtasks →
   review card → "Create task" (uses the normal New task form, so saving / alerts work exactly as usual). */
const VTK={rec:null,chunks:[],t0:0,timer:0,stream:null,res:null};
function vtCtx(){const html=taskForm(),doc=new DOMParser().parseFromString(`<div>${html}</div>`,'text/html');
 const opts=id=>[...doc.querySelectorAll(`#${id} option`)].filter(o=>o.value).map(o=>({v:o.value,t:o.textContent.trim()}));
 const ppl=new Set([...doc.querySelectorAll('#nwho [data-k]')].map(b=>b.dataset.k));(typeof tkOthers==='function'?tkOthers():[]).forEach(k=>ppl.add(k));
 const people=[...ppl].filter(k=>P[k]&&!(typeof isGone==='function'&&isGone(k))).map(k=>({k,n:P[k].n||nm(k),r:String(P[k].r||'').split('·')[0].trim()}));
 const projects=opts('npp').map(o=>{const p=typeof tkPj==='function'?tkPj(o.v):null;return {id:o.v,name:o.t,team:p&&p.team||'',co:p&&p.co||''}});
 const companies=opts('nc').map(o=>({k:o.v,n:o.t}));const d=new Date();
 return {people,projects,companies,stages:[],today:TODAY,dow:d.toLocaleDateString('en-IN',{weekday:'long'})}}
const vtLang=()=>{try{return localStorage.getItem('vtLang')||'en-IN'}catch(e){return 'en-IN'}};
A.vtLang=e=>{try{localStorage.setItem('vtLang',e.dataset.k)}catch(x){}document.querySelectorAll('.vt-lang button').forEach(b=>b.classList.toggle('on',b.dataset.k===e.dataset.k))};
/* live words while speaking (Chrome / Android Chrome / Edge). The recording is still sent, so it also works where this is missing. */
function vtSRStart(){VTK.fin='';VTK.int='';const SR=window.SpeechRecognition||window.webkitSpeechRecognition,box=document.getElementById('vtlive');if(box){box.hidden=false;box.innerHTML='<span class="mut">Listening… your words will appear here</span>'}
 if(!SR){if(box)box.innerHTML='<span class="mut">Recording… (live words need Chrome — your speech is still read after you stop)</span>';return}
 try{const r=new SR();r.lang=vtLang();r.continuous=true;r.interimResults=true;r.onresult=ev=>{let fin='',int='';for(let i=0;i<ev.results.length;i++){const t=ev.results[i][0].transcript;if(ev.results[i].isFinal)fin+=t+' ';else int+=t}VTK.fin=fin;VTK.int=int;const b=document.getElementById('vtlive');if(b)b.innerHTML=h(fin)+'<i>'+h(int)+'</i>'};
  r.onend=()=>{if(VTK.rec&&VTK.rec.state==='recording'){try{r.start()}catch(e){}}};r.onerror=()=>{};r.start();VTK.sr=r}catch(e){VTK.sr=null}}
function vtSRStop(){const r=VTK.sr;VTK.sr=null;try{r&&r.stop()}catch(e){}}
A.vtOpen=()=>{VTK.res=null;sheet(`<div class="vt"><div class="vt-h"><span class="vt-i">🎙</span><div><h2>Speak a task</h2><p>Say what needs to be done, for whom, which team or project, by when, and any steps. Pick your language — your words show live as you speak.</p></div></div>
 <div class="vt-lang" role="group" aria-label="Language">${[['en-IN','English'],['hi-IN','हिंदी'],['mr-IN','मराठी']].map(([k,l])=>`<button class="${vtLang()===k?'on':''}" data-a="vtLang" data-k="${k}">${l}</button>`).join('')}</div>
 <button class="vt-mic" id="vtmic" data-a="vtTog" aria-label="Start recording"><span class="vt-dot"></span><b id="vtlbl">Tap to speak</b><small id="vttm"></small></button>
 <div class="vt-live" id="vtlive" aria-live="polite" hidden></div>
 <p class="xs mut" style="text-align:center;margin:6px 0 14px">Example: “Task for Nameera in HR — email Om to release the exit policies by Monday, high priority. Steps: draft the mail, get my approval, send it.”</p>
 <details class="vt-type"><summary>Or type it instead</summary><textarea id="vttx" rows="3" placeholder="Type the task the way you would say it…"></textarea><button class="btn sm" data-a="vtText">Make task</button></details>
 <div id="vtout"></div></div>`)};
A.vtTog=async()=>{if(VTK.rec&&VTK.rec.state==='recording')return vtStop();
 if(!navigator.mediaDevices||!window.MediaRecorder)return toast('This browser can’t record. Type the task instead.');
 try{VTK.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){return toast('Allow the microphone to speak a task')}
 VTK.chunks=[];VTK.rec=new MediaRecorder(VTK.stream);VTK.rec.ondataavailable=e=>{if(e.data.size)VTK.chunks.push(e.data)};VTK.rec.onstop=vtSend;VTK.rec.start(250);VTK.t0=Date.now();vtSRStart();
 const b=document.getElementById('vtmic');if(b){b.classList.add('on');b.setAttribute('aria-label','Stop recording')}const l=document.getElementById('vtlbl');if(l)l.textContent='Listening… tap to finish';
 VTK.timer=setInterval(()=>{const s=Math.round((Date.now()-VTK.t0)/1000),t=document.getElementById('vttm');if(t)t.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')} / 1:30`;if(s>=90)vtStop()},300)};
function vtStop(){clearInterval(VTK.timer);const sr=VTK.sr;VTK.sr=null;setTimeout(()=>{try{sr&&sr.stop()}catch(e){}},300);try{VTK.rec&&VTK.rec.state!=='inactive'&&VTK.rec.stop()}catch(e){}if(VTK.stream)VTK.stream.getTracks().forEach(t=>t.stop());const b=document.getElementById('vtmic');if(b)b.classList.remove('on');const l=document.getElementById('vtlbl');if(l)l.textContent='Working it out…'}
/* webm/ogg → 16 kHz mono WAV (base64) so the server can always read it */
async function vtWav(blob){const ab=await blob.arrayBuffer(),AC=window.AudioContext||window.webkitAudioContext,ac=new AC();const buf=await ac.decodeAudioData(ab);ac.close&&ac.close();
 const sr=16000,len=Math.ceil(buf.duration*sr),off=new OfflineAudioContext(1,len,sr),src=off.createBufferSource();src.buffer=buf;src.connect(off.destination);src.start();const r=await off.startRendering(),d=r.getChannelData(0);
 const out=new DataView(new ArrayBuffer(44+d.length*2)),w=(o,s)=>{for(let i=0;i<s.length;i++)out.setUint8(o+i,s.charCodeAt(i))};
 w(0,'RIFF');out.setUint32(4,36+d.length*2,true);w(8,'WAVE');w(12,'fmt ');out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,1,true);out.setUint32(24,sr,true);out.setUint32(28,sr*2,true);out.setUint16(32,2,true);out.setUint16(34,16,true);w(36,'data');out.setUint32(40,d.length*2,true);
 for(let i=0;i<d.length;i++){const v=Math.max(-1,Math.min(1,d[i]));out.setInt16(44+i*2,v<0?v*0x8000:v*0x7fff,true)}
 const bytes=new Uint8Array(out.buffer);let s='';for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));return btoa(s)}
async function vtSend(){const blob=new Blob(VTK.chunks,{type:VTK.rec&&VTK.rec.mimeType||'audio/webm'});if(blob.size<1500){const l=document.getElementById('vtlbl');if(l)l.textContent='Tap to speak';return toast('Too short — tap and speak again')}
 const said=((VTK.fin||'')+' '+(VTK.int||'')).trim();vtBusy(said?'Making the task…':'Reading your recording…');
 try{if(said.split(/\s+/).length>=3)await vtAsk({text:said});else{const audio=await vtWav(blob);await vtAsk({audio,lang:vtLang().slice(0,2)})}}catch(e){vtErr(e)}}
A.vtRedo=async()=>{const t=val('vtsaid');if(!t.trim())return;vtBusy('Updating the task…');try{await vtAsk({text:t})}catch(e){vtErr(e)}};
A.vtText=async()=>{const t=val('vttx');if(!t.trim())return toast('Type the task first');vtBusy('Reading your task…');try{await vtAsk({text:t})}catch(e){vtErr(e)}};
async function vtAsk(b){if(!(typeof LV!=='undefined'&&LV.ok))throw new Error('Speak a task works in the live panel (log in first)');
 const r=await lapi('POST','/api/ai/voice-task',{...b,ctx:vtCtx()});VTK.res=r;vtShow()}
function vtBusy(t){const o=document.getElementById('vtout');if(o)o.innerHTML=`<div class="vt-busy"><span class="vt-spin"></span>${h(t)}</div>`}
function vtErr(e){const o=document.getElementById('vtout');if(o)o.innerHTML=`<div class="vt-err">${h(e.message||'Something went wrong')}. Try again, or type the task.</div>`;const l=document.getElementById('vtlbl');if(l)l.textContent='Tap to speak'}
function vtShow(){const {transcript,task:t}=VTK.res,o=document.getElementById('vtout');if(!o)return;const l=document.getElementById('vtlbl');if(l)l.textContent='Tap to speak again';
 const ctx=vtCtx(),pj=ctx.projects.find(p=>p.id===t.project),co=ctx.companies.find(c=>c.k===t.company);
 const who=t.assignees.length?t.assignees.map(k=>h(nmF(k)||nm(k))).join(', '):'<span class="mut">Not said — you’ll be asked</span>';
 const row=(k,v)=>`<div class="vt-r"><span>${k}</span><b>${v}</b></div>`;
 o.innerHTML=`<div class="vt-card"><label class="vt-sl" for="vtsaid">You said — fix any word and tap Update</label><div class="vt-said2"><textarea id="vtsaid" rows="2">${h(transcript)}</textarea><button class="btn sm sec" data-a="vtRedo">Update</button></div>
 <div class="vt-title">${h(t.title)}${t.priority==='High'?' <em class="vt-hi">High</em>':''}</div>${t.desc?`<p class="vt-desc">${h(t.desc)}</p>`:''}
 ${row('Who',who)}${row('Project',pj?h(pj.name):'<span class="mut">Not said</span>')}${co?row('Company',h(co.n)):''}${row('Due',t.due?h(new Date(t.due+'T12:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})):'<span class="mut">No date</span>')}
 ${t.subtasks.length?`<div class="vt-sub"><span>Subtasks</span><ol>${t.subtasks.map(s=>`<li>${h(s.t)}${s.who?` <small>· ${h(nmF(s.who)||nm(s.who))}</small>`:''}${s.due?` <small>· ${h(s.due.slice(8))}/${h(s.due.slice(5,7))}</small>`:''}</li>`).join('')}</ol></div>`:''}
 <div class="vt-act"><button class="btn sec" data-a="vtFill">Edit before saving</button><button class="btn" data-a="vtMake">✓ Create task</button></div></div>`}
/* put the result into the normal New task form */
function vtFill(){const t=VTK.res.task;A.tNew();const sv=(id,v)=>{const e=document.getElementById(id);if(e&&v!=null&&v!==''){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}};
 sv('nt',t.title);sv('nd',t.desc);if(t.project)sv('npp',t.project);if(t.company)sv('nc',t.company);sv('ndu',t.due);
 const np=document.getElementById('np');if(np)np.checked=t.priority==='High';
 sv('nck',t.subtasks.map(s=>s.t+(s.who?' — '+(nmF(s.who)||nm(s.who)):'')+(s.due?' (by '+s.due.slice(8)+'/'+s.due.slice(5,7)+')':'')).join('\n'));
 if(t.assignees.length){const box=document.getElementById('nwho');if(box){[...box.querySelectorAll('[data-k].on')].forEach(b=>{if(!t.assignees.includes(b.dataset.k))b.click()})}
  t.assignees.forEach(k=>{const b=document.getElementById('nwho')&&document.querySelector(`#nwho [data-k="${k}"]`);if(b){if(!b.classList.contains('on'))b.click()}else{const s=document.getElementById('tkox');if(s){s.value=k;s.dispatchEvent(new Event('change',{bubbles:true}))}}})}
 return t}
A.vtFill=()=>{vtFill();toast('Check the details and tap “Assign task”')};
A.vtMake=()=>{const t=vtFill();if(!t.assignees.length)return toast('Pick who it is for, then tap “Assign task”');const n=D.tasks.length;const b=document.querySelector('[data-a="tCreate"]');if(b)b.click();
 if(D.tasks.length>n){const k=D.tasks[D.tasks.length-1];if(k&&VTK.res.task.subtasks.length&&Array.isArray(k.check)){/* keep who/when on subtasks */VTK.res.task.subtasks.forEach((s,i)=>{if(k.check[i]){if(s.who)k.check[i].who=s.who;if(s.due)k.check[i].due=s.due}});save()}toast('Task created ✓')}};
/* button next to "Add task" (web + phone) */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(!isAdm()&&!(typeof assignable==='function'&&assignable().length>1))return o;
 document.querySelectorAll('[data-a="tNew"]').forEach(b=>{if(b.dataset.vt)return;b.dataset.vt=1;const fab=b.classList.contains('mtkfab')||b.classList.contains('mtfab');
  b.insertAdjacentHTML('afterend',fab?`<button class="vt-fab" data-a="vtOpen" aria-label="Speak a task">🎙</button>`:`<button class="btn sm vt-btn" data-a="vtOpen" title="Speak a task">🎙 Speak task</button>`)})}catch(e){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
.vt-btn{background:linear-gradient(135deg,#6D28D9,#8B5CF6)!important;color:#fff!important;border:0!important;margin-left:6px}
.vt-fab{position:fixed;right:18px;bottom:calc(150px + env(safe-area-inset-bottom));width:52px;height:52px;border-radius:50%;border:0;background:linear-gradient(135deg,#6D28D9,#8B5CF6);color:#fff;font-size:22px;box-shadow:0 10px 24px rgba(109,40,217,.35);z-index:40}
.vt-h{display:flex;gap:12px;align-items:center;margin-bottom:16px}.vt-h h2{margin:0;font-size:19px}.vt-h p{margin:2px 0 0;font-size:12.5px;color:var(--mut)}
.vt-i{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;background:linear-gradient(135deg,#6D28D9,#8B5CF6);font-size:20px;flex:none}
.vt-mic{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;padding:22px 10px;border-radius:18px;border:1.5px dashed #C4B5FD;background:#F7F4FF;cursor:pointer;color:#4C1D95}
.vt-mic b{font-size:15px}.vt-mic small{font-size:12px;color:#7C3AED;min-height:14px}
.vt-dot{width:58px;height:58px;border-radius:50%;background:linear-gradient(135deg,#6D28D9,#8B5CF6);box-shadow:0 8px 22px rgba(109,40,217,.35);position:relative}
.vt-dot:after{content:'🎙';position:absolute;inset:0;display:grid;place-items:center;font-size:24px}
.vt-mic.on{border-style:solid;border-color:#DC2626;background:#FEF2F2;color:#991B1B}.vt-mic.on .vt-dot{background:#DC2626;animation:vtp 1.2s infinite}.vt-mic.on .vt-dot:after{content:'■';color:#fff;font-size:20px}
@keyframes vtp{0%{box-shadow:0 0 0 0 rgba(220,38,38,.45)}100%{box-shadow:0 0 0 18px rgba(220,38,38,0)}}
.vt-lang{display:flex;gap:6px;justify-content:center;margin:0 0 10px}.vt-lang button{border:1px solid #DDD6FE;background:#fff;color:#5B21B6;border-radius:999px;padding:6px 14px;font-weight:600;font-size:13px;cursor:pointer}.vt-lang button.on{background:#6D28D9;color:#fff;border-color:#6D28D9}
.vt-live{margin-top:10px;min-height:52px;border:1px solid #E9E3FF;background:#FBFAFF;border-radius:12px;padding:10px 12px;font-size:15px;line-height:1.5;color:#1B1E24}.vt-live i{color:#7C3AED;font-style:normal;opacity:.75}
.vt-sl{display:block;font-size:11.5px;color:var(--mut);margin-bottom:4px}.vt-said2{display:flex;gap:6px;align-items:flex-start;margin-bottom:10px}.vt-said2 textarea{flex:1;font-size:13px}
.vt-type summary{cursor:pointer;font-size:13px;color:#6D28D9;font-weight:600;margin-bottom:8px}.vt-type textarea{width:100%;margin-bottom:8px}
.vt-busy{display:flex;gap:10px;align-items:center;justify-content:center;padding:16px;color:#4C1D95;font-weight:600}.vt-spin{width:18px;height:18px;border:3px solid #DDD6FE;border-top-color:#7C3AED;border-radius:50%;animation:vts .8s linear infinite}@keyframes vts{to{transform:rotate(360deg)}}
.vt-err{background:#FEF3F2;border:1px solid #FECDCA;color:#B42318;border-radius:12px;padding:10px 12px;font-size:13px}
.vt-card{border:1px solid #E9E3FF;border-radius:16px;padding:14px;background:#fff;box-shadow:0 8px 24px rgba(76,29,149,.08);margin-top:6px}
.vt-said{font-size:12.5px;color:var(--mut);font-style:italic;margin-bottom:10px}.vt-title{font:700 16px Outfit,Inter,sans-serif;color:#1B1E24}.vt-hi{font-style:normal;font-size:11px;background:#FEE4E2;color:#B42318;border-radius:999px;padding:2px 8px;margin-left:6px}
.vt-desc{font-size:13px;color:#475467;margin:6px 0 8px}.vt-r{display:flex;gap:10px;padding:7px 0;border-top:1px solid #F2F4F7;font-size:13px}.vt-r span{width:74px;color:var(--mut);flex:none}
.vt-sub{border-top:1px solid #F2F4F7;padding-top:8px;font-size:13px}.vt-sub>span{color:var(--mut)}.vt-sub ol{margin:6px 0 0 18px;padding:0}.vt-sub li{margin:3px 0}.vt-sub small{color:#7C3AED}
.vt-act{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}
</style>`);
