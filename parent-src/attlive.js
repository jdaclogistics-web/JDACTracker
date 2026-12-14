/* ===================== Live attendance refresh + correct Me page when previewing someone =====================
   1. Today's attendance (D.att) was read once at page open, so a panel opened early kept showing staff as "Not in".
      Now it re-reads /api/admin/today every 2 min (tab visible), when the tab comes back, and when Attendance / Today is opened.
      If the date changed since the page opened, the page reloads so TODAY is right.
   2. Me page: when an admin switches to another person, show THAT person's selfie and in/out — not the logged-in user's. */
const ALV={busy:false,at:0};
function alvRow(r,E){const e=E.find(x=>x.rid===r.emp.id);if(!e)return null;const s=r.session;
 const st=r.status==='leave'?'Leave':r.status==='off'?'Week off':r.status==='marked'?({Present:'In','Half Day':'In',Absent:'Not in',Leave:'Leave','Week Off':'Week off'}[r.mark.status]||'Not in'):s?(r.late?'Late':'In'):'Not in';
 return {k:e.k,in:s?istHM(s.start_at):'',out:s&&s.end_at?istHM(s.end_at):'',st,gps:r.last?(r.status==='no_signal'?'No signal '+r.last_min+' min':'Live · '+(r.last_min!=null?r.last_min+' min ago':'')):(s?(e.city||''):''),rid:r.emp.id,sid:s?s.id:null,ph:s&&s.start_photo||'',ph2:s&&s.end_photo||'',la:s&&s.start_lat,lo:s&&s.start_lng,la2:s&&s.end_lat,lo2:s&&s.end_lng,sa:s?s.start_at:'',ea:s&&s.end_at||''}}
/* keep every server row (employees are matched by server id); rows with today's punch first so name-key lookups find them */
function alvSort(rows){const rank=a=>a.in?3:a.st==='Leave'||a.st==='Week off'?2:a.st!=='Not in'?1:0;return rows.map((a,i)=>[a,i]).sort((x,y)=>rank(y[0])-rank(x[0])||x[1]-y[1]).map(x=>x[0])}
async function alvPull(force){if(!LIVE||!LV.ok||!LV.me||ALV.busy)return;if(!['boss','hr','developer'].includes(LV.me.role))return;
 if(iso(new Date())!==TODAY){location.reload();return}
 if(!force&&Date.now()-ALV.at<60000)return;ALV.busy=true;
 try{const td=await lapi('GET','/api/admin/today');const E=D.emp||[];const rows=alvSort(td.rows.map(r=>alvRow(r,E)).filter(Boolean));
  const sig=a=>JSON.stringify(a.map(x=>[x.k,x.in,x.out,x.st,x.gps]));const changed=sig(rows)!==sig(D.att||[]);D.att=rows;ALV.at=Date.now();ALV.raw=td.rows;ALV.sum=td.summary;
  if(changed){save();const busy=document.querySelector('.sheet,.modal,.ov')||(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));if(!busy)render()}}
 catch(x){}ALV.busy=false}
if(LIVE){
 setInterval(()=>{if(document.visibilityState==='visible')alvPull()},120000);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(LV.ok&&iso(new Date())!==TODAY)return location.reload();alvPull()}});
 /* first load: also keep the raw times so the Me page preview can show them */
 const _ld=lvLoad;lvLoad=async function(){const o=await _ld.apply(this,arguments);ALV.at=0;alvPull(true);return o};
 /* opening People / HR Desk / Dashboard re-reads straight away (at most once a minute) */
 const _go=A.go;if(typeof _go==='function')A.go=function(){const o=_go.apply(this,arguments);setTimeout(()=>alvPull(),50);return o};
}
/* Me page: previewing another person → their own attendance from today's list */
{const _f=amMeFill;amMeFill=async function(){if(!LIVE||!LV.me)return _f.apply(this,arguments);const mine=lvKey(LV.me);
 if(!S.me||S.me===mine){if(AM.me&&AM.me.k&&AM.me.k!==mine)AM.me=null;const o=await _f.apply(this,arguments);if(AM.me)AM.me.k=mine;return o}
 const box=document.getElementById('amme');if(!box)return;
 if(!AM.me||AM.me.k!==S.me){const a=(D.att||[]).find(x=>x.k===S.me);const s=a&&a.sa?{start_at:a.sa,end_at:a.ea||null}:null;AM.me={k:S.me,s,u:''};AM.meAt=Date.now();if(s&&a.ph&&typeof amImg==='function'){AM.me.u=await amImg(a.ph)}}
 const b=document.getElementById('amme');if(!b)return;const s=AM.me.s;b.className='mpatt '+(s?'on':'off');
 b.innerHTML=s?`<button class="mpph" data-a="amMeBig" aria-label="View attendance photo">${AM.me.u?`<img alt="" src="${AM.me.u}">`:'<span>📷</span>'}</button>
  <div class="mpinfo"><span class="mpbadge">Present</span>
   <div class="mptimes"><div><small>IN</small><b>${amTm(s.start_at)}</b></div><i aria-hidden="true"></i><div><small>OUT</small><b>${s.end_at?amTm(s.end_at):'—'}</b></div></div>
   <small class="mpdur">${s.end_at?'Worked '+amDur(s.start_at,s.end_at):'Day open · '+amDur(s.start_at)+' so far'}</small></div>`
  :`<div class="mpph none"><span>📷</span></div><div class="mpinfo"><span class="mpbadge">Not marked</span><small class="mpdur">${h(nmF(S.me)||'They')} has not marked attendance today</small></div>`}}
/* a fresh attendance pull invalidates the cached Me card */
{const _p=alvPull;alvPull=async function(){const o=await _p.apply(this,arguments);if(AM.me&&LV.me&&AM.me.k!==lvKey(LV.me))AM.me=null;return o}}
/* Attendance → Today: "Updated 11:42 · Refresh" so HR can pull the latest punches on demand */
A.alvNow=async()=>{toast('Refreshing attendance…');await alvPull(true);render();toast('Attendance updated')};
{const _pa=pAtt;pAtt=function(){const o=_pa.apply(this,arguments);if(!LIVE||S.av!=='day')return o;const t=ALV.at?new Date(ALV.at).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'—';
 return o.replace('<div class="dstats">',`<div class="alvbar"><span>Live from the app · updated ${t}</span><button class="btn sm sec" data-a="alvNow">↻ Refresh</button><button class="btn sm" data-a="alvDiag">🔍 Check everyone</button><button class="btn sm sec" data-a="alvAuth">🔐 Login problems</button></div><div class="dstats">`)}}
document.head.insertAdjacentHTML('beforeend','<style>.alvwhy{margin-top:10px;padding-top:8px;border-top:1px dashed #E5E9F2}.alvwhy ul{margin:6px 0 0;padding:0;list-style:none}.alvwhy li{display:flex;gap:8px;flex-wrap:wrap;font-size:12.5px;padding:3px 0}.alvcard .alvwhy li span{color:var(--mut);font-weight:500}.alvbar{display:flex;align-items:center;justify-content:flex-end;gap:10px;margin:4px 0 8px;font-size:12.5px;color:var(--mut)}</style>');

/* HR Desk: "Server check" card — what the server says right now, straight from the database, even if a name doesn't match the list below */
function alvCard(){if(!LIVE||!ALV.raw)return '';const R=ALV.raw.filter(r=>r.session),E=D.emp||[];
 const t=ALV.at?new Date(ALV.at).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'—';
 const rows=R.map(r=>{const e=E.find(x=>x.rid===r.emp.id),ok=e&&attOf(e,TODAY)==='P'||e&&['P','HD'].includes(attOf(e,TODAY));return `<li class="${ok?'':'bad'}"><b>${h(r.emp.name)}</b><span>${h(istHM(r.session.start_at))}${r.session.end_at?' – '+h(istHM(r.session.end_at)):''}</span>${ok?'':'<em>not matched in list</em>'}</li>`}).join('');
 return `<div class="alvcard"><div class="alvh"><b>Server check · ${R.length} of ${ALV.raw.length} active staff marked in today</b><span>updated ${t}</span><button class="btn sm sec" data-a="alvNow">↻ Refresh</button></div>${R.length?`<details class="alvdd"><summary>✓ Marked in on the server <b>${R.length}</b></summary><ul>${rows}</ul></details>`:'<p class="xs mut">The server has no punches for today yet.</p>'}${alvWhy()}</div>`}
/* everyone the server has NO punch for today, with the reason we can see: did their app open today, which version, when they last marked */
function alvWhy(){const N=(ALV.raw||[]).filter(r=>!r.session&&!['leave','off','marked'].includes(r.status));if(!N.length)return '';
 const dt=x=>{if(!x)return '';const d=new Date(x);return d.toLocaleDateString('en-IN',{day:'numeric',month:'short'})},tm=x=>new Date(x).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'});
 const li=N.map(r=>{const a=r.app,today=a&&a.seen&&iso(new Date(a.seen))===TODAY;
  const app=!a?'App never opened on a phone':today?`App opened today ${tm(a.seen)}${a.web?' (website)':''} — but did not mark`:`App last opened ${dt(a.seen)}`;
  const last=r.last_day?`last marked ${dt(r.last_day+'T12:00:00')}`:'never marked';
  return `<li class="bad"><b>${h(r.emp.name)}</b><span>${app} · ${last}</span></li>`}).join('');
 return `<details class="alvwhy alvdd"><summary>✗ Not on the server today <b>${N.length}</b></summary><p class="xs mut">If someone here says their phone shows "Present", their phone is showing an old day. Ask them to close the app fully, open it again and tap <b>Mark in</b>. Or tap <b>Mark</b> next to their name below to mark for them.</p><ul>${li}</ul></details>`}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(LIVE&&S.v==='people'&&ALV.raw){const m=document.getElementById('main')||document.body;if(!m.querySelector('.alvcard')){const st=m.querySelector('.dstats,.stats');if(st&&/Not started|Not marked/i.test(m.textContent))st.insertAdjacentHTML('beforebegin',alvCard())}}}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>.alvcard{border:1px solid #CFE3F5;background:#F5FAFF;border-radius:14px;padding:12px 14px;margin:6px 0 12px}.alvh{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.alvh b{flex:1;font-size:14px;color:#1B2A6B}.alvh span{font-size:12px;color:var(--mut)}
.alvcard ul{list-style:none;margin:10px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px}.alvcard li{display:flex;flex-wrap:wrap;gap:6px;align-items:baseline;background:#fff;border:1px solid #E4ECF5;border-radius:10px;padding:6px 10px;font-size:13px}.alvcard li span{color:#067647;font-weight:700}.alvcard li em{width:100%;font-style:normal;font-size:11px;color:#B42318}.alvcard li.bad{border-color:#FECDCA;background:#FFF6F5}</style>`);

/* 🔍 Check everyone: full server picture for every employee — today's punch, last day marked, when their phone app / website last opened */
A.alvDiag=async()=>{sheet('<div class="adg"><h2>Attendance check</h2><p class="mut">Loading from the server…</p></div>');document.querySelector('#ov .sheet')?.classList.add('adsh');
 let r;try{r=await lapi('GET','/api/admin/att-diag')}catch(e){document.querySelector('#ov .adg').innerHTML='<h2>Attendance check</h2><p class="bad">Could not load: '+h(String(e&&e.message||e))+'</p>';return}
 const tm=x=>x?new Date(x).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'—',dd=x=>x?new Date(x+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'}):'never';
 const P=(r.people||[]).filter(p=>p.active).sort((a,b)=>(!!b.today)-(!!a.today)||String(a.name).localeCompare(String(b.name)));
 const mk=Object.fromEntries((r.marks||[]).map(m=>[m.emp_id,m.status]));
 const row=p=>{const st=p.today?'<span class="adok">✓ marked '+h(istHM(p.today))+'</span>':mk[p.id]?'<span class="adok">✓ '+h(mk[p.id])+' (by HR)</span>':'<span class="adno">✗ not on server</span>';
  const app=p.phone_app?`${tm(p.phone_app.seen)}${p.phone_app.build?' · v'+h(String(p.phone_app.build)).slice(0,14):''}`:'<span class="adno">never opened on a phone</span>';
  return `<tr class="${p.today||mk[p.id]?'':'bad'}"><td><b>${h(p.name)}</b><small>${h(p.login||'')}${p.has_phone?'':' · no mobile'}</small></td><td>${st}</td><td>${dd(p.last_day)}<small>${p.days} days total</small></td><td>${app}</td><td>${p.web?tm(p.web):'—'}</td></tr>`};
 document.querySelector('#ov .adg').innerHTML=`<h2>Attendance check · server day ${h(r.today)}</h2>
 <p class="mut">Server time now ${tm(r.now)} · marks per day: ${(r.per_day||[]).map(x=>dd(x.date)+' <b>'+x.n+'</b>').join(' · ')||'none'}</p>
 <table class="adt"><thead><tr><th>Person</th><th>Today</th><th>Last marked</th><th>Phone app last opened</th><th>Website last opened</th></tr></thead><tbody>${P.map(row).join('')}</tbody></table>
 <h3>Latest 30 marks on the server</h3><table class="adt"><tbody>${(r.newest||[]).map(x=>`<tr><td>${h(x.name||'#'+x.emp_id)}</td><td>${h(x.date)}</td><td>${tm(x.started_at)}</td><td>${x.ended_at?tm(x.ended_at):''}</td></tr>`).join('')}</tbody></table>`};
document.head.insertAdjacentHTML('beforeend',`<style>.sheet.adsh{max-width:1050px!important;width:96vw!important}.adg h2{margin:0 0 4px}.adg h3{margin:16px 0 6px}.adt{width:100%;border-collapse:collapse;font-size:12.5px}.adt th{text-align:left;background:#1E2B6B;color:#fff;padding:6px 8px}.adt td{padding:6px 8px;border-bottom:1px solid #EEF0F4;vertical-align:top}.adt td small{display:block;color:#98A2B3;font-size:11px}.adt tr.bad td{background:#FFF6F5}.adok{color:#1F9D55;font-weight:700}.adno{color:#C0392B;font-weight:700}</style>`);

document.head.insertAdjacentHTML('beforeend',`<style>.alvdd{margin-top:8px;border:1px solid #E6E9F0;border-radius:14px;background:#fff;box-shadow:0 8px 20px -16px rgba(67,56,202,.5)}.alvdd>summary{list-style:none;cursor:pointer;padding:10px 14px;font-weight:700;display:flex;align-items:center;gap:8px}.alvdd>summary::-webkit-details-marker{display:none}.alvdd>summary b{margin-left:auto;background:linear-gradient(90deg,#7C3AED,#DB2777);color:#fff;border-radius:999px;padding:1px 9px}.alvdd>summary:after{content:'▾';color:#7C3AED}.alvdd[open]>summary:after{content:'▴'}.alvdd>ul,.alvdd>p{padding:0 14px 10px;max-height:320px;overflow:auto}.alvwhy.alvdd{border-top:1px solid #E6E9F0}</style>`);

/* 🔐 Login problems (9 Dec): who got logged out, when, and why — straight from the server */
A.alvAuth=async()=>{sheet('<div class="adg"><h2>Login problems</h2><p class="mut">Loading from the server…</p></div>');
 try{const d=await lapi('GET','/api/admin/auth-fails');const F=d.fails||[],L=d.logouts||[];const t=x=>{try{return new Date(x).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}catch(e){return x}};
  const by={};F.forEach(f=>{(by[f.name||('#'+f.emp_id)]=by[f.name||('#'+f.emp_id)]||[]).push(f)});
  const body=Object.keys(by).length?Object.entries(by).map(([n,R])=>`<div class="aph"><b>${h(n)}</b> · ${R.length} refused request${R.length>1?'s':''} · last ${t(R[0].at)}<div class="mut sm">Reason: ${h(R[0].reason)} · on ${h(R[0].path)} · ${/Android|wv/.test(R[0].ua)?'phone app':'browser'}</div></div>`).join(''):'<p class="mut">Nobody has been refused in the last 7 days.</p>';
  const lo=L.length?`<h3 style="margin:16px 0 6px">Recent logouts and login changes</h3>${L.map(x=>`<div class="mut sm">${t(x.at)} · ${h(x.name||x.row_id||'')} · ${x.action==='auto_logout_24h'?'auto-logout after 24 h on the phone':h(x.action.replace('_',' '))}${x.new_data&&/token_version|active|status/.test(x.new_data)?' · '+h(String(x.new_data).slice(0,90)):''}</div>`).join('')}`:'';
  const sh=document.querySelector('#ov .sheet');if(sh)sh.innerHTML=`<div class="adg"><h2>Login problems</h2><p class="mut sm">Every time the server refuses someone's login (which logs them out), it is noted here with the reason.</p>${body}${lo}</div>`}
 catch(e){const sh=document.querySelector('#ov .sheet');if(sh)sh.innerHTML=`<h2>Login problems</h2><p class="mut">${h(e.message)}</p>`}};
document.head.insertAdjacentHTML('beforeend','<style>.aph{padding:10px 12px;border:1px solid #EAECF0;border-radius:12px;margin:8px 0}</style>');
/* 14 Dec: attendance always opens on today (it used to stay on the last day looked at, so the Week sheet missed today) */
try{if(S.ad&&S.ad!==TODAY)S.ad=TODAY}catch(x){}
