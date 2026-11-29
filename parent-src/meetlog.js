/* ===================== Meet · permanent meeting records (web + phone) =====================
   • One Meet screen for web and phone: start / join / schedule / take notes, then the full meeting history.
   • Every meeting is a permanent record: nobody can delete a meeting or any of its notes, transcript lines or action points.
   • Admins (Darshan, Nameera) see every meeting of every employee and can filter by person; staff see only meetings they are in.
   • Each meeting keeps: who was in it (staff + outside guests), Meet link, recording link, live transcript, notes,
     decisions, action points (→ tasks) and an automatic analysis (topics, who was mentioned, task progress). */
Object.assign(I,{lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'});
if(!D.meetV3){D.meetV3=1;(D.meet||[]).forEach(m=>{if(!m.by)m.by=(m.with||[])[0]||'darshan'});save()}
const mlSeen=m=>isAdm()||(m.with||[]).includes(S.me)||m.by===S.me;
const mlDur=m=>m.dur?m.dur+' min':(m.st&&!m.end?'Live now':'');
const mlTasks=m=>(m.acts||[]).map(a=>a.k&&(D.tasks||[]).find(t=>t.id===a.k)).filter(Boolean);
const mlDone=t=>/done|complete|approved/i.test(String(t.st||''));
const mlDayLbl=d=>d===TODAY?'Today':d===addD(TODAY,-1)?'Yesterday':d>TODAY?'Upcoming':fmt(d);
const ML_STOP=new Set('the a an and or but to of in on at for with is are was were be been it this that we you i he she they our your will can have has had do did not no yes ok okay so just also from by as all any then there here what when which who how about into out up down over more very please thank thanks hai hain ka ki ke ko se me mein aur bhi to na nahi haan ho kya kar karo karna tha thi the ye wo woh hum aap main ek decided decide goes going need needs check today tomorrow should would could said like make done next'.split(' '));
function mlTopics(m){const txt=[...(m.tr||[]).map(x=>x.t),...(m.log||[]).map(x=>x.t),m.notes||''].join(' ').toLowerCase().replace(/[^a-z0-9ऀ-ॿ ]+/g,' ');
 const c={};txt.split(/\s+/).forEach(w=>{if(w.length<4||ML_STOP.has(w)||/^\d+$/.test(w))return;c[w]=(c[w]||0)+1});
 return Object.entries(c).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,8)}
function mlMentioned(m){const txt=[...(m.tr||[]).map(x=>x.t),...(m.log||[]).map(x=>x.t)].join(' ');
 return STAFF.filter(k=>P[k]&&P[k].n&&new RegExp('\\b'+P[k].n.split(' ')[0].replace(/[^a-z]/gi,'')+'\\b','i').test(txt))}
const mlPeople=m=>[...(m.with||[]).map(k=>({n:nm(k)||k,k})),...(m.guests||[]).map(g=>({n:g,g:1}))];
const mlAvs=(m,max=5)=>{const L=mlPeople(m);return `<span class="mlavs">${L.slice(0,max).map(p=>`<span title="${h(p.n)}${p.g?' (guest)':''}">${av(p.n,'xs')}</span>`).join('')}${L.length>max?`<em>+${L.length-max}</em>`:''}</span>`};

/* ---------- Meet home: actions + organised history ---------- */
function mlHub(){const all=(D.meet||[]).filter(mlSeen),mon=TODAY.slice(0,7),wk=addD(TODAY,-6);
 const q=(S.mlQ||'').trim().toLowerCase(),who=isAdm()?(S.mlP||''):'',f=S.mlF||'all';
 let M=all.filter(m=>!who||(m.with||[]).includes(who)||m.by===who);
 if(f==='week')M=M.filter(m=>(m.dt||'')>=wk&&(m.dt||'')<=TODAY);
 if(f==='open')M=M.filter(m=>(m.acts||[]).length&&mlTasks(m).some(t=>!mlDone(t))||(m.log||[]).some(x=>x.k==='act'&&!x.task));
 if(f==='rec')M=M.filter(m=>(m.tr||[]).length||m.rec);
 if(q)M=M.filter(m=>[m.t,m.notes,...(m.tr||[]).map(x=>x.t),...(m.log||[]).map(x=>x.t),...mlPeople(m).map(p=>p.n)].join(' ').toLowerCase().includes(q));
 const regular=M.filter(m=>m.rep),hist=M.filter(m=>!m.rep).sort((a,b)=>String(b.dt||'').localeCompare(String(a.dt||''))||(b.st||0)-(a.st||0));
 const live=all.filter(m=>m.st&&!m.end);
 const thisMon=all.filter(m=>String(m.dt||'').startsWith(mon)&&!m.rep),mins=thisMon.reduce((a,m)=>a+(+m.dur||0),0),openA=all.reduce((a,m)=>a+mlTasks(m).filter(t=>!mlDone(t)).length,0),recN=all.filter(m=>(m.tr||[]).length||m.rec).length;
 const groups={};hist.forEach(m=>{const k=mlDayLbl(m.dt||TODAY);(groups[k]=groups[k]||[]).push(m)});
 const people=isAdm()?STAFF.filter(k=>P[k]&&(D.meet||[]).some(m=>(m.with||[]).includes(k)||m.by===k)):[];
 const card=m=>{const L=m.log||[],T=mlTasks(m),dn=T.filter(mlDone).length,acts=(m.acts||[]).length||L.filter(x=>x.k==='act').length,dec=L.filter(x=>x.k==='dec').length,c=m.link&&typeof meetCode==='function'?meetCode(m.link):'';
  return `<div class="mlc"><button class="mlc-b" data-a="gmOpenN" data-id="${m.id}"><div class="mlc1"><i class="${m.st&&!m.end?'live':''}">${ic('video')}</i><div class="mlc-t"><b>${h(m.t)}</b><small>${h(m.time||'')}${m.dt?' · '+fmt(m.dt):''}${mlDur(m)?' · '+mlDur(m):''}${m.by?' · by '+h(nmF(m.by)):''}</small></div>${mlAvs(m)}</div>
  ${m.notes?`<p>${h(String(m.notes).slice(0,160))}${String(m.notes).length>160?'…':''}</p>`:''}
  <div class="mlc2">${(m.tr||[]).length?`<span class="rec">● ${m.tr.length} transcript lines</span>`:''}${m.rec?'<span class="rec">▶ Recording</span>':''}${dec?`<span>✔ ${dec} decision${dec>1?'s':''}</span>`:''}${acts?`<span class="${T.length&&dn===T.length?'ok':'todo'}">➜ ${acts} action${acts>1?'s':''}${T.length?` · ${dn}/${T.length} done`:''}</span>`:''}${m.end?`<span class="lk">${ic('lock')}Saved record</span>`:m.st?'<span class="lv">Live</span>':'<span>Not started</span>'}</div></button>
  ${c&&!m.end?`<a class="mmc-j" href="${meetUrl(c)}" target="_blank" rel="noopener">Join</a>`:''}</div>`};
 const top=`<div class="mmt"><a class="mmt-new" href="https://meet.google.com/new" target="_blank" rel="noopener" data-a="gmNew">${ic('video')}<span><b>New meeting</b><small>Start an instant Google Meet · notes start here automatically</small></span></a>
 <div class="mmt-join"><input id="gmj" placeholder="Enter a code or link" autocomplete="off"><button data-a="gmJoin">Join</button></div>
 <div class="mmt-2"><button data-a="gmSched">${ic('cal')}Schedule</button><button data-a="gmQuick">${ic('notes')}Take notes</button></div></div>`;
 return `<div class="mlhub">${top}
 <div class="mlst"><div><b>${thisMon.length}</b><small>Meetings this month</small></div><div><b>${mins>=60?Math.floor(mins/60)+'h '+(mins%60)+'m':mins+'m'}</b><small>Time in meetings</small></div><div><b>${recN}</b><small>With transcript</small></div><div class="${openA?'warn':''}"><b>${openA}</b><small>Open action points</small></div></div>
 ${live.length?`<div class="msec">Live now</div><div class="mtl">${live.map(card).join('')}</div>`:''}
 <div class="mlbar"><input id="mlq" placeholder="Search meetings — title, person or anything said" value="${h(S.mlQ||'')}" autocomplete="off">
  ${isAdm()?`<select data-ch="mlP" aria-label="Person"><option value="">Everyone's meetings</option>${people.map(k=>`<option value="${k}" ${who===k?'selected':''}>${h(nm(k))} · ${(D.meet||[]).filter(m=>(m.with||[]).includes(k)||m.by===k).length}</option>`).join('')}</select>`:''}</div>
 <div class="mlchips">${[['all','All'],['week','This week'],['open','Open action points'],['rec','With transcript']].map(([k,l])=>`<button class="${f===k?'on':''}" data-a="mlF" data-t="${k}">${l}</button>`).join('')}</div>
 ${regular.length?`<div class="msec">Regular meetings</div><div class="mtl">${regular.map(card).join('')}</div>`:''}
 ${Object.keys(groups).map(g=>`<div class="msec">${h(g)} · ${groups[g].length}</div><div class="mtl">${groups[g].map(card).join('')}</div>`).join('')||(regular.length?'':`<div class="mempty"><b>No meetings ${q||who||f!=='all'?'match':'yet'}</b><small>${q||who||f!=='all'?'Try another search or filter':'Start or schedule a meeting above — it is saved here for good'}</small></div>`)}
 <p class="mlnote">${ic('lock')} Meeting records are permanent: no one can delete a meeting, its transcript, notes or action points.${isAdm()?' As admin you see every meeting of every employee.':' You see the meetings you are part of.'}</p></div>`}
mMeetHome=mlHub;
A.mlF=e=>{S.mlF=e.dataset.t;render()};
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.ch==='mlP'){S.mlP=e.target.value;render()}});
document.addEventListener('input',e=>{if(e.target.id==='mlq'){S.mlQ=e.target.value;const p=e.target.selectionStart;render();const i=document.getElementById('mlq');if(i){i.focus();i.setSelectionRange(p,p)}}});

/* ---------- Nothing in a meeting can be deleted ---------- */
A.gmDel=()=>toast('Meeting records are permanent — they can’t be deleted');A.gmDelGo=A.gmDel;

/* ---------- Who created it (for the admin history) ---------- */
const mlMark=fn=>function(){const before=new Set((D.meet||[]).map(m=>m.id)),r=fn.apply(this,arguments);(D.meet||[]).forEach(m=>{if(!before.has(m.id)&&!m.by){m.by=S.me;if(!(m.with||[]).includes(S.me))m.with=[S.me,...(m.with||[])]}});save();return r};
['gmNew','gmQuickGo','gmSchedGo','meetSave'].forEach(k=>{if(A[k])A[k]=mlMark(A[k])});

/* ---------- Ending a meeting always runs the analysis first ---------- */
const _gmEndML=A.gmEnd;A.gmEnd=function(){const m=gmM();if(m&&(m.tr||[]).length&&typeof gmAuto==='function')gmAuto(m);m.analysed=Date.now();return _gmEndML.apply(this,arguments)};

/* ---------- Meeting page: people, recording link, analysis, no delete ---------- */
function mlDetailTop(m){const P2=mlPeople(m),T=mlTasks(m),dn=T.filter(mlDone).length,top=mlTopics(m),men=mlMentioned(m).filter(k=>!(m.with||[]).includes(k));
 const L=m.log||[];
 return `<div class="card mlppl"><div class="mlppl-h"><b>People in this meeting · ${P2.length}</b><button class="btn sm sec" data-a="mlAdd">${ic('plus')}Add people</button></div>
 <div class="mlppl-l">${P2.map(p=>`<span class="mlp">${av(p.n,'xs')}${h(p.n)}${p.g?'<em>guest</em>':''}${p.k&&p.k===m.by?'<em>host</em>':''}</span>`).join('')||'<span class="xs mut">No one added yet</span>'}</div>
 <div class="mlrec"><b>Recording</b>${m.rec?`<a class="btn sm" href="${h(m.rec)}" target="_blank" rel="noopener">▶ Open recording</a><span class="xs mut">Saved ${m.recAt?fmt(m.recAt):''}${m.recBy?' by '+h(nmF(m.recBy)):''}</span>`:`<input id="mlRec" placeholder="Paste the Google Meet recording link (Google Drive)"><button class="btn sm" data-a="mlRecSave">Save</button>`}</div></div>
 ${(m.end||(m.tr||[]).length)?`<div class="card mlan"><b class="mh">📊 Meeting analysis</b>
 <div class="mlan-g"><div><small>Duration</small><b>${m.dur?m.dur+' min':m.st&&!m.end?'Live':'—'}</b></div><div><small>Transcript</small><b>${(m.tr||[]).length} lines</b></div><div><small>Decisions</small><b>${L.filter(x=>x.k==='dec').length}</b></div><div><small>Action points</small><b>${L.filter(x=>x.k==='act').length||(m.acts||[]).length}</b></div><div><small>Tasks done</small><b>${T.length?dn+' / '+T.length:'—'}</b></div></div>
 ${top.length?`<div class="mlan-r"><small>Main topics</small><div>${top.map(([w,n])=>`<span>${h(w)} <em>${n}</em></span>`).join('')}</div></div>`:''}
 ${men.length?`<div class="mlan-r"><small>Also talked about</small><div>${men.map(k=>`<span>${h(nm(k))}</span>`).join('')}</div></div>`:''}
 ${T.length?`<div class="mlan-r"><small>Follow-up of action points</small><ul>${T.map(t=>`<li class="${mlDone(t)?'ok':''}">${mlDone(t)?'✔':'○'} ${h(t.t)} <em>· ${h(nmF(t.o))} · ${h(t.st||'To do')}${t.due?' · due '+fmt(t.due):''}</em></li>`).join('')}</ul></div>`:''}
 </div>`:''}
 <p class="mlnote">${ic('lock')} Permanent record · created ${m.dt?fmt(m.dt):''}${m.by?' by '+h(nm(m.by)):''} · cannot be deleted by anyone</p>`}
const _noteViewML=noteView;noteView=function(){const m=gmM(),o=_noteViewML();if(!m)return o;
 const clean=o.replace(/<button class="btn sec gmdel"[^>]*>[\s\S]*?<\/button>/g,'').replace(/<button class="lnk" data-a="gmDel"[^>]*>[\s\S]*?<\/button>/g,'');
 const i=clean.indexOf('<div class="ntgrid">');return i<0?mlDetailTop(m)+clean:clean.slice(0,i)+mlDetailTop(m)+clean.slice(i)};
A.mlAdd=()=>{const m=gmM();if(!m)return;sheet(`<h2>Add people</h2><p class="xs mut">People added can see this meeting and its notes. People can only be added, not removed, so the record stays complete.</p>
 <div class="pickl">${STAFF.filter(k=>P[k]&&!(m.with||[]).includes(k)).map(k=>`<label><input type="checkbox" class="mlw" value="${k}"> ${h(nm(k))}</label>`).join('')||'<span class="xs mut">Everyone from the team is already in it</span>'}</div>
 <label for="mlG">Guests from outside (comma separated)</label><input id="mlG" placeholder="e.g. Krishna (Genmak), Sameer (Prakash Foods)"><button class="btn w" style="margin-top:12px" data-a="mlAddGo">Add</button>`)};
A.mlAddGo=()=>{const m=gmM();if(!m)return;const ks=[...document.querySelectorAll('.mlw:checked')].map(x=>x.value),gs=val('mlG').split(',').map(s=>s.trim()).filter(Boolean);
 if(!ks.length&&!gs.length)return toast('Pick someone to add');m.with=[...(m.with||[]),...ks];m.guests=[...(m.guests||[]),...gs];save();closeM();render();toast((ks.length+gs.length)+' added to the meeting')};
A.mlRecSave=()=>{const m=gmM(),v=val('mlRec');if(!m)return;if(!/^https?:\/\//i.test(v))return toast('Paste the full recording link');m.rec=v;m.recAt=TODAY;m.recBy=S.me;save();render();toast('Recording saved to this meeting')};

/* ---------- Web: Meet screen inside Communication (same as the phone) ---------- */
const _vChatML=V.chat;V.chat=()=>{if(isMob()||S.v!=='chat'||!['meet','notes'].includes(S.chm))return _vChatML();
 const hd=chatHead().replace(/<b>Team chat<\/b><small>[^<]*<\/small>/,'<b>Google Meet</b><small>Every meeting, its notes and action points · permanent record</small>');
 if(S.chm==='notes'&&S.gmN)return `<div class="cmwrap">${hd}<div class="wmeet wmeet-n">${noteView()}</div></div>`;
 return `<div class="cmwrap">${hd}<div class="wmeet">${mlHub()}</div></div>`};
A.mlBack=()=>{if(typeof gmStopMic==='function')gmStopMic();S.gmN=null;S.chm='meet';render();scrollTo(0,0)};

document.head.insertAdjacentHTML('beforeend',`<style>
.mlhub .mmt{background:#fff;border-radius:20px;padding:16px;box-shadow:0 1px 2px rgba(16,24,40,.05);display:flex;flex-direction:column;gap:10px}
.mlhub .mmt-new{display:flex;align-items:center;gap:14px;background:#0B57D0;color:#fff!important;border-radius:16px;padding:16px 18px;text-decoration:none}.mlhub .mmt-new svg{width:28px;height:28px;flex:none}.mlhub .mmt-new b{display:block;font-size:16px}.mlhub .mmt-new small{opacity:.85;font-size:12.5px}
.mlhub .mmt-join{display:flex;gap:8px}.mlhub .mmt-join input{flex:1;min-height:46px;border-radius:12px;margin:0}.mlhub .mmt-join button{border:0;background:#E8F0FE;color:#0B57D0;border-radius:12px;padding:0 22px;font:inherit;font-weight:800;cursor:pointer}
.mlhub .mmt-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mlhub .mmt-2 button{display:flex;align-items:center;justify-content:center;gap:7px;border:1px solid var(--line);background:#fff;border-radius:12px;padding:11px;font:inherit;font-weight:700;color:#344054;cursor:pointer}.mlhub .mmt-2 svg{width:17px;height:17px}
.mlhub .msec{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);margin:18px 2px 8px}
.mlhub .mtl{display:flex;flex-direction:column;gap:8px}
.mlst{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}.mlst>div{background:#fff;border-radius:14px;padding:10px 12px}.mlst b{display:block;font-size:20px;color:var(--navy,#1B2A6B)}.mlst small{font-size:11.5px;color:var(--mut)}.mlst .warn b{color:#C2410C}
.mlbar{display:flex;gap:8px;margin-top:14px}.mlbar input{flex:1;margin:0;min-height:42px;border-radius:12px}.mlbar select{width:auto;max-width:44%;margin:0;border-radius:12px}
.mlchips{display:flex;gap:6px;margin-top:8px;overflow-x:auto;scrollbar-width:none}.mlchips button{flex:none;border:1px solid var(--line);background:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-size:12.5px;font-weight:600;color:#344054;cursor:pointer}.mlchips button.on{background:#0B57D0;border-color:#0B57D0;color:#fff}
.mlc{display:flex;align-items:flex-start;gap:8px;background:#fff;border-radius:16px;padding:12px}.mlc-b{flex:1;min-width:0;border:0;background:none;text-align:left;font:inherit;padding:0;cursor:pointer}
.mlc1{display:flex;gap:10px;align-items:center}.mlc1>i{width:38px;height:38px;border-radius:12px;background:#E8F0FE;color:#0B57D0;display:grid;place-items:center;flex:none}.mlc1>i.live{background:#FDECEC;color:#C0392B}.mlc1>i svg{width:18px;height:18px}
.mlc-t{flex:1;min-width:0}.mlc-t b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mlc-t small{font-size:12px;color:var(--mut)}
.mlavs{display:flex;align-items:center;flex:none}.mlavs>span{margin-left:-6px;border:2px solid #fff;border-radius:50%;display:flex}.mlavs .av.xs{width:24px;height:24px;font-size:10px}.mlavs em{font-style:normal;font-size:11px;color:var(--mut);margin-left:4px}
.mlc p{margin:8px 0 0;font-size:13px;color:#344054;line-height:1.45}
.mlc2{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:8px;font-size:12px;font-weight:700;color:#475467}.mlc2 .rec{color:#C0392B}.mlc2 .ok{color:#1F9D55}.mlc2 .todo{color:#C2410C}.mlc2 .lv{color:#C0392B}.mlc2 .lk{display:inline-flex;align-items:center;gap:4px;color:#667085}.mlc2 .lk svg{width:12px;height:12px}
.mlc .mmc-j{border:0;background:#0B57D0;color:#fff!important;border-radius:999px;padding:7px 14px;font-size:13px;font-weight:700;text-decoration:none;flex:none}
.mlhub .mempty{background:#fff;border-radius:16px;padding:22px;text-align:center}.mlhub .mempty small{display:block;color:var(--mut);margin-top:4px}
.mlnote{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--mut);margin:14px 2px}.mlnote svg{width:13px;height:13px;flex:none}
.mlppl{margin-bottom:12px}.mlppl-h{display:flex;align-items:center;gap:8px;margin-bottom:8px}.mlppl-h b{flex:1}
.mlppl-l{display:flex;flex-wrap:wrap;gap:6px}.mlp{display:inline-flex;align-items:center;gap:6px;background:#F2F4F7;border-radius:999px;padding:3px 10px 3px 3px;font-size:13px;font-weight:600}.mlp .av.xs{width:22px;height:22px;font-size:9.5px}.mlp em{font-style:normal;font-size:10.5px;font-weight:700;color:#0B57D0;background:#E8F0FE;border-radius:999px;padding:0 6px}
.mlrec{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}.mlrec input{flex:1;min-width:200px;margin:0}
.mlan{margin-bottom:12px}.mlan-g{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:8px 0}.mlan-g>div{background:#F8FAFC;border-radius:12px;padding:8px 10px}.mlan-g small{display:block;font-size:11px;color:var(--mut)}.mlan-g b{font-size:16px}
.mlan-r{margin-top:10px}.mlan-r>small{display:block;font-size:11.5px;font-weight:700;color:var(--mut);text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px}.mlan-r>div{display:flex;flex-wrap:wrap;gap:6px}.mlan-r span{background:#EEF4FF;color:#1B2A6B;border-radius:999px;padding:3px 10px;font-size:12.5px;font-weight:600}.mlan-r span em{font-style:normal;color:#667085;font-weight:500}
.mlan-r ul{margin:0;padding:0;list-style:none}.mlan-r li{font-size:13px;padding:4px 0}.mlan-r li em{font-style:normal;color:var(--mut)}.mlan-r li.ok{color:#1F9D55}
.wmeet{max-width:760px;margin:18px auto 0;padding:0 4px}.wmeet-n{max-width:none}
@media(max-width:820px){.wmeet .gmgen,.nt .gmgen,.gmgen{flex-wrap:wrap;gap:8px}.gmgen>div:first-child{flex:1 1 100%!important}.gmpts .row{flex-wrap:wrap}.gmpts .row>.xs{flex:1 1 100%;order:3}.nthd{flex-wrap:wrap;gap:8px}.nthd>div{flex:1 1 calc(100% - 56px)!important}.mlst{grid-template-columns:repeat(2,1fr)}.mlan-g{grid-template-columns:repeat(3,1fr)}.mlbar{flex-direction:column}.mlbar select{max-width:none}}
</style>`);

/* ---------- Notetaker: start listening by itself + show clearly whether it is hearing the meeting ---------- */
const mlListen=()=>{try{if(!GMREC&&(window.SpeechRecognition||window.webkitSpeechRecognition))A.gmMic()}catch(x){}};
['gmNew','gmJoin','gmQuickGo','gmStart'].forEach(k=>{const f=A[k];if(f)A[k]=function(){const r=f.apply(this,arguments);mlListen();return r}});
{const _mic=A.gmMic;A.gmMic=function(){const r=_mic.apply(this,arguments);if(GMREC&&!GMREC.mlErr){GMREC.mlErr=1;GMREC.addEventListener('error',ev=>{const msg={'audio-capture':'No microphone found — plug one in or check Windows sound settings','network':'Listening needs internet — retrying…','service-not-allowed':'Chrome blocked listening — use Google Chrome (not Edge/Brave) and allow the microphone'}[ev.error];if(msg)toast(msg)})}return r}}
{const _mwH=mwHTML;mwHTML=function(m,pip){const o=_mwH(m,pip),n=(m.tr||[]).length,SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 const btn=!SR?`<button class="mwlisten na" disabled>${ic('mic')}Use Chrome</button>`:GMREC?`<button data-a="gmMic" class="mwlisten on"><span class="mwpulse"></span>Listening <em class="mwlc">${n}</em></button>`:`<button data-a="gmMic" class="mwlisten off">${ic('mic')}Start listening</button>`;
 const stat=!SR?`<div class="mwwarn">Live transcript only works in Google Chrome. You can still type notes.</div>`:GMREC?`<div class="mwheard"><small>Last heard</small><span class="mwlast1">${n?h(m.tr[n-1].t.slice(0,110)):'Waiting for someone to speak…'}</span></div>`:`<div class="mwwarn">⚠ Not taking down what is said. Tap <b>Start listening</b> and allow the microphone.</div>`;
 return o.replace(/<button data-a="gmMic"[^>]*>[\s\S]*?<\/button>/,btn).replace('<div class="mwty">',stat+'<div class="mwty">').replace(/<div class="mwm">“[\s\S]*?”<\/div>/,'')}}
setInterval(()=>{const m=typeof gmActive==='function'&&gmActive();if(!m||!GMREC)return;const n=(m.tr||[]).length,last=n?m.tr[n-1].t.slice(0,110):'';
 [document,...(PIPW?[PIPW.document]:[])].forEach(d=>{try{d.querySelectorAll('.mwlc').forEach(e=>e.textContent=n);if(last)d.querySelectorAll('.mwlast1').forEach(e=>e.textContent=last)}catch(x){}})},1200);
document.head.insertAdjacentHTML('beforeend',`<style>
.mwlisten{display:inline-flex;align-items:center;justify-content:center;gap:5px;font-weight:700!important;white-space:nowrap;font-size:12.5px!important}.mwlisten em{font-style:normal;background:#1F9D55;color:#fff;border-radius:999px;padding:0 6px;font-size:11px}.mwlisten svg{width:15px;height:15px}
.mwlisten.off{background:#FFF4E5!important;border-color:#F5B971!important;color:#B45309!important}
.mwlisten.on{background:#E8F7EE!important;border-color:#7DD3A0!important;color:#157F43!important}
.mwlisten.na{opacity:.6}
.mwpulse{width:9px;height:9px;border-radius:50%;background:#1F9D55;box-shadow:0 0 0 0 rgba(31,157,85,.6);animation:mwp 1.4s infinite}
@keyframes mwp{0%{box-shadow:0 0 0 0 rgba(31,157,85,.6)}70%{box-shadow:0 0 0 8px rgba(31,157,85,0)}100%{box-shadow:0 0 0 0 rgba(31,157,85,0)}}
.mwwarn{background:#FFF4E5;color:#92400E;border-radius:10px;padding:7px 10px;font-size:12px;line-height:1.35;margin:8px 0}
.mwheard{background:#F0FAF4;border-radius:10px;padding:7px 10px;margin:8px 0;font-size:12.5px;line-height:1.35}.mwheard small{display:block;font-size:10.5px;font-weight:700;color:#157F43;text-transform:uppercase;letter-spacing:.05em}
</style>`);
