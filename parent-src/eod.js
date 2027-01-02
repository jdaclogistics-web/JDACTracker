/* 2 Jan 2027 (Darshan): Daily report — a bar on Home right below Clock in / Clock out, phone and desktop.
   • CSEs (Neetu, Balaji, Imran, Mohin): name, date, talk time, total / outgoing calls, bookings, amount received, lead stages.
   • HR recruiter (Snehal B): positions worked on, candidates called, interviews sent, selected, employees onboarded,
     companies contacted / onboarded, openings received, notes.
   • Everyone sees only their own reports. Only Darshan sir and Nameera see everyone's (the server checks this too). */
{const EOD={rows:[],cfg:{},boss:false,at:0,busy:false,tab:'fill',range:'day',who:'',from:'',to:'',kind:''};
 const myName=()=>(typeof LV!=='undefined'&&LV&&LV.me&&LV.me.name)||((typeof ME==='function'&&ME())?ME().n:'')||'';
 const eodBossMe=()=>/^(darshan|nameera|namira)\b/i.test(myName())||['darshan','nameera'].includes(S.me);
 const myEmp=()=>(D.emp||[]).find(e=>e.k===S.me)||{};
 const myKind=()=>{if(eodBossMe())return '';const n=myName().toLowerCase(),u=String(myEmp().unit||myEmp().team||'').toLowerCase(),dz=String(myEmp().desig||'').toLowerCase();
  if(/^snehal\b/.test(n)&&(/hr|recruit/.test(u+' '+dz)))return 'hr';if(/recruit/.test(dz))return 'hr';
  if(/^(neetu|balaji|imran|mohin)\b/.test(n)||/customer|cse|support/.test(u+' '+dz))return 'cse';return ''};
 window.eodKind=myKind;
 const STG0=['New','Contacted','Interested','Follow-up','Booked','Lost'].map((l,i)=>({id:'s'+(i+1),label:l}));
 const stages=()=>((EOD.cfg&&EOD.cfg.stages&&EOD.cfg.stages.length?EOD.cfg.stages:STG0)).filter(s=>!s.off);
 const live=()=>typeof cmLive==='function'?cmLive():(typeof LIVE!=='undefined'&&LIVE);
 const n0=v=>{const x=Number(String(v??'').replace(/[,\s]/g,''));return isFinite(x)&&x>0?x:0},w0=v=>Math.floor(n0(v));
 const inr=v=>'₹'+n0(v).toLocaleString('en-IN',{maximumFractionDigits:2}),cnt=v=>n0(v).toLocaleString('en-IN'),hm=m=>Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m';
 const nice=d=>{try{const[y,m,dd]=d.split('-').map(Number);return new Date(y,m-1,dd).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}catch(x){return d}};
 const HRF=[['pos','Positions worked on','txt','e.g. Telecaller, Delivery boy, Accountant'],['called','Candidates called','n'],['isent','Interviews sent','n'],['ipos','Interviews sent for (positions)','txt','e.g. 2 × Telecaller at ABC Pvt Ltd'],['sel','Selected','n'],['selpos','Selected for (positions / names)','txt'],['eon','Employees onboarded (joined)','n'],['cco','Companies contacted','n'],['con','Companies onboarded','n'],['conn','Companies onboarded (names)','txt'],['open','New openings received','n'],['note','Notes','area']];
 async function load(force){if(!force&&Date.now()-EOD.at<30000)return;if(!live()){EOD.rows=(D.eodLocal||[]).slice();EOD.boss=eodBossMe();EOD.at=Date.now();return}
  const all=eodBossMe()?'&all=1':'';const from=new Date(Date.now()-62*864e5).toISOString().slice(0,10);
  try{const r=await lapi('GET','/api/eod?from='+from+all);EOD.rows=r.rows||[];EOD.cfg=r.cfg||{};EOD.boss=!!r.boss;EOD.at=Date.now()}catch(x){EOD.err=x.message}}
 const mine=()=>EOD.rows.filter(r=>live()?(r.emp===myName()||!EOD.boss):r.who===S.me);
 const todayMine=()=>{const k=myKind();return mine().find(r=>r.date===TODAY&&r.kind===k)};
 /* ── Home bar ── */
 const bar=()=>{const k=myKind(),b=eodBossMe();if(!k&&!b)return '';
  if(b){const t=EOD.rows.filter(r=>r.date===TODAY),ppl=new Set(t.map(r=>r.emp||r.who)).size;return `<div id="eodbar" class="eodb boss"><span class="eodb-i">📝</span><div class="eodb-t"><b>Daily reports</b><small>${ppl?ppl+' submitted today':'None submitted yet today'} · CSE & HR</small></div><button class="eodb-b" data-a="eodOpen" data-t="all">View</button></div>`}
  const r=todayMine();return `<div id="eodbar" class="eodb ${r?'done':''}"><span class="eodb-i">${r?'✓':'📝'}</span><div class="eodb-t"><b>${r?'Daily report submitted':'Daily report'}</b><small>${r?'Today · tap Edit to change it':k==='hr'?'HR Consultancy · Company & Employees':'Calls, bookings & lead stages'}</small></div><button class="eodb-b" data-a="eodOpen" data-t="fill">${r?'Edit':'Fill report'}</button></div>`};
 const paint=()=>{if(S.v!=='home'||document.getElementById('eodbar'))return;const h=bar();if(!h)return;
  const a=document.getElementById('amhome')||document.querySelector('#main .d7s,#main .dsearch,#main .search');
  if(a)a.insertAdjacentHTML('afterend',h);else{const m=document.querySelector('#main');m&&m.insertAdjacentHTML('afterbegin',h)}
  if(Date.now()-EOD.at>30000&&!EOD.busy){EOD.busy=true;load().finally(()=>{EOD.busy=false;const o=document.getElementById('eodbar');if(o){o.outerHTML=bar()}})}};
 {const _r=render;render=function(){const o=_r.apply(this,arguments);try{paint()}catch(x){}return o}}
 new MutationObserver(()=>{if(S.v==='home'&&!document.getElementById('eodbar'))try{paint()}catch(x){}}).observe(document.getElementById('main')||document.body,{childList:true});
 /* ── Form ── */
 const v=id=>{const e=document.getElementById(id);return e?e.value:''};
 const formCSE=r=>{const d=(r&&r.data)||{},g=d.g||{};return `
  <div class="eodg"><label>Talk time</label><div class="eod2"><input id="eo_th" inputmode="numeric" placeholder="0" value="${d.t?Math.floor(d.t/60):''}"><span>hrs</span><input id="eo_tm" inputmode="numeric" placeholder="0" value="${d.t?d.t%60:''}"><span>min</span></div></div>
  <div class="eodg"><label for="eo_c">Total calls</label><input id="eo_c" inputmode="numeric" placeholder="0" value="${d.c??''}"></div>
  <div class="eodg"><label for="eo_o">Outgoing calls</label><input id="eo_o" inputmode="numeric" placeholder="0" value="${d.o??''}"></div>
  <div class="eodg"><label for="eo_b">Bookings done</label><input id="eo_b" inputmode="numeric" placeholder="0" value="${d.b??''}"></div>
  <div class="eodg"><label for="eo_a">Amount received (₹)</label><input id="eo_a" inputmode="decimal" placeholder="0" value="${d.a??''}"></div>
  <h3 class="eodh">Lead stages <small>total <b id="eo_ls">0</b></small></h3>
  <div class="eodst">${stages().map(s=>`<div class="eodsr"><label for="eg_${s.id}">${h(s.label)}</label><div class="eodct"><button type="button" data-a="eodStep" data-s="${s.id}" data-d="-1" aria-label="One less">−</button><input id="eg_${s.id}" data-g="${s.id}" inputmode="numeric" placeholder="0" value="${g[s.id]||''}"><button type="button" data-a="eodStep" data-s="${s.id}" data-d="1" aria-label="One more">+</button></div></div>`).join('')}</div>`};
 const formHR=r=>{const d=(r&&r.data)||{};return HRF.map(([k,l,t,ph])=>`<div class="eodg ${t==='n'?'':'wide'}"><label for="eh_${k}">${h(l)}</label>${t==='area'?`<textarea id="eh_${k}" rows="3" placeholder="${h(ph||'')}">${h(d[k]||'')}</textarea>`:`<input id="eh_${k}" ${t==='n'?'inputmode="numeric" placeholder="0"':`placeholder="${h(ph||'')}"`} value="${h(d[k]??'')}">`}</div>`).join('')};
 const collect=k=>{if(k==='hr'){const o={};HRF.forEach(([x,,t])=>{o[x]=t==='n'?w0(v('eh_'+x)):v('eh_'+x).trim()});return o}
  const g={};stages().forEach(s=>{const x=w0(v('eg_'+s.id));if(x)g[s.id]=x});return {t:w0(v('eo_th'))*60+Math.min(59,w0(v('eo_tm'))),c:w0(v('eo_c')),o:w0(v('eo_o')),b:w0(v('eo_b')),a:n0(v('eo_a')),g}};
 const txt=(k,d,name,date)=>k==='hr'?['*JDAC HR Daily Report*','Date: '+nice(date),'Name: '+name,'',...HRF.map(([x,l,t])=>t==='n'?l+': '+cnt(d[x]):(d[x]?l+': '+d[x]:'')).filter(Boolean)].join('\n')
  :['*JDAC Daily Report*','Date: '+nice(date),'Name: '+name,'','Talk time: '+hm(d.t||0),'Total calls: '+cnt(d.c),'Outgoing calls: '+cnt(d.o),'Bookings: '+cnt(d.b),'Amount received: '+inr(d.a),'','*Lead stages*',...stages().map(s=>s.label+': '+cnt((d.g||{})[s.id]))].join('\n');
 const fillTab=(kind,date)=>{const k=kind||myKind()||'cse';date=date||EOD.date||TODAY;const r=mine().find(x=>x.date===date&&x.kind===k);
  return `<div class="eodf" data-k="${k}"><div class="eodg"><label>Name</label><input value="${h(myName())}" disabled></div><div class="eodg"><label for="eo_d">Date</label><input id="eo_d" type="date" max="${TODAY}" value="${date}" data-a="eodDate"></div>
  ${r?`<p class="eodnote">You already sent a report for ${nice(date)} — saving replaces it.</p>`:''}
  ${k==='hr'?formHR(r):formCSE(r)}
  <p id="eo_err" class="eoderr"></p>
  <div class="eodact"><button class="btn" data-a="eodSave" data-k="${k}">${r?'Save changes':'Submit report'}</button><button class="btn sec" data-a="eodWa" data-k="${k}">WhatsApp</button><button class="btn sec" data-a="eodCopy" data-k="${k}">Copy</button></div></div>`};
 const rng=()=>{const t=new Date(TODAY);if(EOD.range==='day')return [TODAY,TODAY];if(EOD.range==='week'){const d=new Date(t);d.setDate(d.getDate()-((d.getDay()+6)%7));return [d.toISOString().slice(0,10),TODAY]}
  if(EOD.range==='month')return [TODAY.slice(0,8)+'01',TODAY];return [EOD.from||TODAY,EOD.to||TODAY]};
 const listTab=all=>{const [a,b]=rng();let L=(all?EOD.rows:mine()).filter(r=>r.date>=a&&r.date<=b);if(all&&EOD.who)L=L.filter(r=>(r.emp||r.who)===EOD.who);if(all&&EOD.kind)L=L.filter(r=>r.kind===EOD.kind);
  const people=[...new Set(EOD.rows.map(r=>r.emp||r.who))].sort();
  const cse=L.filter(r=>r.kind==='cse'),hr=L.filter(r=>r.kind==='hr'),sum=(A,f)=>A.reduce((s,r)=>s+n0(f(r.data||{})),0);
  const chips=`<div class="eodr">${[['day','Today'],['week','This week'],['month','This month'],['custom','Pick dates']].map(([k,l])=>`<button class="${EOD.range===k?'on':''}" data-a="eodRng" data-r="${k}">${l}</button>`).join('')}</div>
   ${EOD.range==='custom'?`<div class="eod2 eodcus"><input type="date" id="eo_f" value="${a}" max="${TODAY}" data-a="eodCus"><span>to</span><input type="date" id="eo_t" value="${b}" max="${TODAY}" data-a="eodCus"></div>`:''}
   ${all?`<div class="eod2 eodfl">${dd('who','👤',EOD.who||'Everyone',[['','Everyone'],...people.map(p=>[p,p])],EOD.who)}${dd('kind','🗂',EOD.kind==='cse'?'CSE report':EOD.kind==='hr'?'HR report':'CSE & HR',[['','CSE & HR'],['cse','CSE report'],['hr','HR report']],EOD.kind)}</div>`:''}`;
  const tot=`${cse.length?`<div class="eodtot"><div><b>${cnt(sum(cse,d=>d.c))}</b><small>Calls</small></div><div><b>${hm(sum(cse,d=>d.t))}</b><small>Talk time</small></div><div><b>${cnt(sum(cse,d=>d.b))}</b><small>Bookings</small></div><div><b>${inr(sum(cse,d=>d.a))}</b><small>Received</small></div></div>`:''}
   ${hr.length?`<div class="eodtot hr"><div><b>${cnt(sum(hr,d=>d.isent))}</b><small>Interviews sent</small></div><div><b>${cnt(sum(hr,d=>d.sel))}</b><small>Selected</small></div><div><b>${cnt(sum(hr,d=>d.eon))}</b><small>Employees joined</small></div><div><b>${cnt(sum(hr,d=>d.con))}</b><small>Companies onboarded</small></div></div>`:''}`;
  const card=r=>{const d=r.data||{},nm=r.emp||(P[r.who]||{}).n||'';return `<button class="eodc ${r.kind}" data-a="eodView" data-id="${h(r.id)}"><div class="eodc-h"><b>${h(nm)}</b><span>${nice(r.date)} · ${r.kind==='hr'?'HR':'CSE'}</span></div><div class="eodc-m">${r.kind==='hr'?`<span>📞 ${cnt(d.called)} called</span><span>🗓 ${cnt(d.isent)} interviews</span><span>✅ ${cnt(d.sel)} selected</span><span>👤 ${cnt(d.eon)} joined</span><span>🏢 ${cnt(d.con)} companies</span>`:`<span>📞 ${cnt(d.c)} calls</span><span>⏱ ${hm(d.t||0)}</span><span>📦 ${cnt(d.b)} bookings</span><span>💰 ${inr(d.a)}</span>`}</div></button>`};
  const miss=all&&EOD.range==='day'?(()=>{const want=(D.emp||[]).filter(e=>e.st==='Active'&&/^(neetu|balaji|imran|mohin|snehal b)/i.test(typeof awNm==='function'?awNm(e):e.n)),got=new Set(L.map(r=>String(r.emp||'').split(' ')[0].toLowerCase()));const m=want.filter(e=>!got.has(String(e.n).split(' ')[0].toLowerCase()));return m.length?`<p class="eodmiss">Not submitted yet: <b>${m.map(e=>h(typeof awNm==='function'?awNm(e):e.n)).join(', ')}</b></p>`:''})():'';
  const table=`<div class="eodtw"><table class="eodt"><thead><tr><th>Date</th><th>Name</th><th>Report</th><th>Calls</th><th>Talk time</th><th>Bookings</th><th>Received</th><th>Interviews</th><th>Selected</th><th>Joined</th><th>Companies</th></tr></thead><tbody>${L.map(r=>{const d=r.data||{},c=r.kind==='cse',nm=r.emp||(P[r.who]||{}).n||'';return `<tr data-a="eodView" data-id="${h(r.id)}"><td>${nice(r.date)}</td><td><span class="eodav ${r.kind}">${h(nm.split(' ').map(x=>x[0]).join('').slice(0,2))}</span><b>${h(nm)}</b></td><td><span class="eodtag ${r.kind}">${c?'CSE':'HR'}</span></td><td>${c?cnt(d.c):'—'}</td><td>${c?hm(d.t||0):'—'}</td><td>${c?cnt(d.b):'—'}</td><td>${c?inr(d.a):'—'}</td><td>${c?'—':cnt(d.isent)}</td><td>${c?'—':cnt(d.sel)}</td><td>${c?'—':cnt(d.eon)}</td><td>${c?'—':cnt(d.con)}</td></tr>`}).join('')}</tbody></table></div>`;
  return chips+miss+tot+(L.length?`<div class="eodl">${L.map(card).join('')}</div>${table}`:`<div class="eodnone">No reports for this period</div>`)};
 function dd(k,ic,label,opts,cur){return `<div class="eodd" data-k="${k}"><button type="button" class="eodd-b" data-a="eodDd" data-k="${k}"><span>${ic}</span><b>${h(label)}</b><i>▾</i></button><div class="eodd-m">${opts.map(([v,l])=>`<button type="button" class="${String(cur||'')===String(v)?'on':''}" data-a="eodPick" data-k="${k}" data-v="${h(v)}">${String(cur||'')===String(v)?'✓ ':''}${h(l)}</button>`).join('')}</div></div>`}
 const shell=()=>{const b=eodBossMe(),k=myKind(),T=[...(k?[['fill','Fill report'],['mine','My reports']]:[]),...(b?[['all','All reports']]:[]),...(b?[['stg','Lead stages']]:[])];if(!T.find(t=>t[0]===EOD.tab))EOD.tab=T[0][0];
  const body=EOD.tab==='fill'?fillTab():EOD.tab==='mine'?listTab(false):EOD.tab==='all'?listTab(true):stgTab();
  return `<div class="eod"><h2>📝 Daily report</h2><div class="eodtabs">${T.map(([t,l])=>`<button class="${EOD.tab===t?'on':''}" data-a="eodTab" data-t="${t}">${l}</button>`).join('')}</div><div id="eodbody">${body}</div></div>`};
 const stgTab=()=>`<p class="xs mut">These are the lead stages the CSEs fill in. Renaming a stage keeps its past numbers.</p><div id="eostg">${((EOD.cfg.stages&&EOD.cfg.stages.length)?EOD.cfg.stages:STG0).map(s=>`<div class="eod2 eostr" data-id="${s.id}"><input value="${h(s.label)}" maxlength="40"><label class="xs"><input type="checkbox" ${s.off?'':'checked'}> shown</label></div>`).join('')}</div><div class="eodact"><button class="btn sec" data-a="eodStgAdd">＋ Add a stage</button><button class="btn" data-a="eodStgSave">Save stages</button></div>`;
 const redraw=()=>{const o=document.querySelector('.eod');if(o)o.outerHTML=shell();else sheet(shell());sumLs()};
 const sumLs=()=>{const e=document.getElementById('eo_ls');if(e)e.textContent=stages().reduce((a,s)=>a+w0(v('eg_'+s.id)),0)};
 document.addEventListener('input',ev=>{if(ev.target.closest&&ev.target.closest('.eodst'))sumLs()});
 A.eodOpen=async e=>{EOD.tab=e.dataset.t||'fill';EOD.date=TODAY;sheet(shell());await load(true);redraw()};
 A.eodTab=e=>{EOD.tab=e.dataset.t;redraw()};
 A.eodDate=e=>{EOD.date=e.value||TODAY;redraw()};
 A.eodDd=e=>{const w=e.closest('.eodd');document.querySelectorAll('.eodd.open').forEach(x=>{if(x!==w)x.classList.remove('open')});w.classList.toggle('open')};
 A.eodPick=e=>{if(e.dataset.k==='who')EOD.who=e.dataset.v;else EOD.kind=e.dataset.v;redraw()};
 document.addEventListener('click',ev=>{if(!ev.target.closest||!ev.target.closest('.eodd'))document.querySelectorAll('.eodd.open').forEach(x=>x.classList.remove('open'))});
 A.eodRng=e=>{EOD.range=e.dataset.r;redraw()};A.eodCus=()=>{EOD.from=v('eo_f');EOD.to=v('eo_t');redraw()};A.eodWho=e=>{EOD.who=e.value;redraw()};A.eodKindF=e=>{EOD.kind=e.value;redraw()};
 A.eodStep=e=>{const i=document.getElementById('eg_'+e.dataset.s);if(i){i.value=Math.max(0,w0(i.value)+Number(e.dataset.d))||'';sumLs()}};
 const check=(k,d)=>{const date=v('eo_d');if(!date)return 'Choose the date.';if(date>TODAY)return 'The date is in the future.';
  if(k==='cse'){if(v('eo_c').trim()==='')return 'Enter total calls. Use 0 if there were none.';if(v('eo_o').trim()==='')return 'Enter outgoing calls. Use 0 if there were none.';if(d.o>d.c)return 'Outgoing calls are more than total calls.';if(w0(v('eo_tm'))>59)return 'Minutes must be 59 or less.'}
  else if(!HRF.some(([x,,t])=>t==='n'?d[x]:false)&&!d.pos&&!d.note)return 'Fill in at least one number or the positions you worked on.';};
 A.eodSave=async e=>{const k=e.dataset.k,d=collect(k),p=check(k,d),err=document.getElementById('eo_err');if(p){err.textContent=p;return}err.textContent='';const date=v('eo_d');
  e.disabled=true;e.textContent='Saving…';
  try{if(live())await lapi('POST','/api/eod',{kind:k,date,data:d});else{D.eodLocal=(D.eodLocal||[]).filter(r=>!(r.who===S.me&&r.kind===k&&r.date===date));D.eodLocal.unshift({id:S.me+':'+k+':'+date,who:S.me,emp:myName(),kind:k,date,data:d,at:new Date().toISOString()});save()}
   toast('Report saved ✓');await load(true);EOD.tab='mine';redraw();const o=document.getElementById('eodbar');if(o)o.outerHTML=bar()}catch(x){err.textContent='Not saved: '+(x.message||'check your connection')+'. You can send it on WhatsApp instead.';e.disabled=false;e.textContent='Submit report'}};
 A.eodWa=e=>{const k=e.dataset.k;open('https://wa.me/?text='+encodeURIComponent(txt(k,collect(k),myName(),v('eo_d')||TODAY)),'_blank')};
 A.eodCopy=async e=>{const k=e.dataset.k;try{await navigator.clipboard.writeText(txt(k,collect(k),myName(),v('eo_d')||TODAY));toast('Copied')}catch(x){toast('Could not copy')}};
 A.eodView=e=>{const r=EOD.rows.find(x=>x.id===e.dataset.id);if(!r)return;const nm=r.emp||(P[r.who]||{}).n||'',t=txt(r.kind,r.data||{},nm,r.date),own=!EOD.boss||nm===myName();
  sheet(`<div class="eod"><h2>${h(nm)} · ${nice(r.date)}</h2><pre class="eodpre">${h(t)}</pre><div class="eodact">${own&&myKind()===r.kind?`<button class="btn" data-a="eodEdit" data-d="${r.date}">Edit</button>`:''}<button class="btn sec" data-a="eodWaT" data-id="${h(r.id)}">WhatsApp</button><button class="btn sec" data-a="eodOpen" data-t="${EOD.boss&&!own?'all':'mine'}">Back</button></div></div>`)};
 A.eodWaT=e=>{const r=EOD.rows.find(x=>x.id===e.dataset.id);if(r)open('https://wa.me/?text='+encodeURIComponent(txt(r.kind,r.data||{},r.emp||'',r.date)),'_blank')};
 A.eodEdit=e=>{EOD.tab='fill';EOD.date=e.dataset.d;sheet(shell());sumLs()};
 A.eodStgAdd=()=>{const b=document.getElementById('eostg');b&&b.insertAdjacentHTML('beforeend',`<div class="eod2 eostr" data-id="s${Date.now().toString(36).slice(-5)}"><input placeholder="New stage" maxlength="40"><label class="xs"><input type="checkbox" checked> shown</label></div>`)};
 A.eodStgSave=async()=>{const st=[...document.querySelectorAll('#eostg .eostr')].map(r=>({id:r.dataset.id,label:r.querySelector('input').value.trim(),off:!r.querySelector('input[type=checkbox]').checked})).filter(s=>s.label);
  try{if(live())await lapi('POST','/api/eod/cfg',{stages:st});EOD.cfg={stages:st};toast('Stages saved');redraw()}catch(x){toast('Not saved: '+x.message)}};
 document.head.insertAdjacentHTML('beforeend',`<style>
 .eodb{display:flex;align-items:center;gap:12px;margin:10px 0;padding:12px 14px;border-radius:16px;background:linear-gradient(135deg,#EEF4FF,#fff);border:1px solid #C9DAFF;box-shadow:0 6px 18px -12px rgba(36,70,168,.5)}
 .eodb.done{background:linear-gradient(135deg,#ECFDF3,#fff);border-color:#A7E3BF}.eodb.boss{background:linear-gradient(135deg,#FFF8E6,#fff);border-color:#F2D58A}
 .eodb-i{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-size:18px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.06);flex:none}
 .eodb-t{flex:1;min-width:0}.eodb-t b{display:block;font-size:14.5px;color:#0F1B3D}.eodb-t small{font-size:12px;color:#5B6785}
 .eodb-b{border:0;background:#2446A8;color:#fff;font:700 13px Inter,sans-serif;border-radius:11px;padding:9px 14px;cursor:pointer;white-space:nowrap}.eodb.done .eodb-b{background:#1F9D55}.eodb.boss .eodb-b{background:#B7791F}
 .eod h2{margin:0 0 10px}.eodtabs{display:flex;gap:6px;margin-bottom:14px;flex-wrap:wrap}.eodtabs button,.eodr button{border:1px solid #D5DDF0;background:#fff;border-radius:99px;padding:7px 13px;font:600 13px Inter,sans-serif;cursor:pointer;color:#2A3553}
 .eodtabs button.on,.eodr button.on{background:#2446A8;color:#fff;border-color:#2446A8}
 .eodf{display:grid;grid-template-columns:1fr 1fr;gap:10px 12px}.eodf .eodg.wide,.eodf .eodh,.eodf .eodst,.eodf .eodact,.eodf .eoderr,.eodf .eodnote{grid-column:1/-1}
 .eodg label{display:block;font:600 12px Inter,sans-serif;color:#5B6785;margin-bottom:4px}.eodg input,.eodg textarea,.eodfl select{width:100%;box-sizing:border-box;border:1px solid #D5DDF0;border-radius:11px;padding:10px 11px;font:500 15px Inter,sans-serif;background:#fff}
 .eod2{display:flex;align-items:center;gap:6px}.eod2 input{flex:1;min-width:0}.eod2 span{font-size:12px;color:#5B6785}
 .eodh{margin:8px 0 0;font-size:15px;display:flex;justify-content:space-between;align-items:center}.eodh small{font-size:12px;color:#5B6785}
 .eodst{display:grid;grid-template-columns:1fr 1fr;gap:8px}.eodsr{display:flex;align-items:center;justify-content:space-between;gap:8px;border:1px solid #E3E8F4;border-radius:12px;padding:6px 8px}.eodsr label{font:600 13px Inter,sans-serif}
 .eodct{display:flex;align-items:center;gap:4px}.eodct button{width:32px;height:32px;border-radius:9px;border:1px solid #D5DDF0;background:#F5F8FF;font-size:17px;cursor:pointer}.eodct input{width:48px;text-align:center;border:1px solid #D5DDF0;border-radius:9px;padding:6px 4px;font:600 15px Inter,sans-serif}
 .eodact{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}.eoderr{color:#C2410C;font-weight:600;font-size:13px;margin:0;min-height:0}.eodnote{margin:0;font-size:12.5px;color:#9A3412;background:#FFF7ED;border-radius:10px;padding:8px 10px}
 .eodr{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.eodcus,.eodfl{margin-bottom:10px}.eodfl select{flex:1}
 .eodtot{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:6px 0 12px}.eodtot div{background:#F3F6FF;border-radius:12px;padding:10px;text-align:center}.eodtot.hr div{background:#F6F0FF}.eodtot b{display:block;font-size:17px;color:#0F1B3D}.eodtot small{font-size:11px;color:#5B6785}
 .eodl{display:flex;flex-direction:column;gap:8px}.eodc{text-align:left;border:1px solid #E3E8F4;background:#fff;border-radius:14px;padding:11px 13px;cursor:pointer;font:inherit;transition:transform .12s,box-shadow .12s}.eodc:hover{transform:translateY(-1px);box-shadow:0 6px 16px -10px rgba(0,0,0,.3)}
 .eodc.cse{border-left:4px solid #2446A8}.eodc.hr{border-left:4px solid #7B2D8B}.eodc-h{display:flex;justify-content:space-between;gap:8px}.eodc-h span{font-size:12px;color:#5B6785}
 .eodc-m{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:6px;font-size:12.5px;color:#2A3553}
 .eodnone{text-align:center;color:#5B6785;padding:24px}.eodmiss{font-size:12.5px;color:#9A3412;background:#FFF7ED;border-radius:10px;padding:8px 10px;margin:0 0 10px}
 .eodpre{white-space:pre-wrap;font:500 14px/1.6 Inter,sans-serif;background:#F7F9FD;border-radius:12px;padding:12px;margin:0 0 12px}
 .eostr{margin-bottom:8px}.eostr input[type=checkbox]{width:auto}
 .eodb{transition:transform .22s cubic-bezier(.2,.8,.2,1),box-shadow .22s;cursor:pointer}.eodb:hover{transform:scale(1.012);box-shadow:0 14px 30px -14px rgba(36,70,168,.45)}.eodb.boss:hover{box-shadow:0 14px 30px -14px rgba(183,121,31,.5)}
 .eodb-b{transition:transform .15s,box-shadow .15s,filter .15s}.eodb-b:hover{transform:translateY(-1px);box-shadow:0 8px 18px -8px rgba(0,0,0,.4);filter:brightness(1.08)}
 .sheet:has(.eod){max-width:min(1040px,94vw)!important;width:min(1040px,94vw)!important}
 .eod h2{font:800 22px 'Inter Display',Inter,sans-serif;letter-spacing:-.01em}
 .eodtabs{background:#F2F5FB;padding:4px;border-radius:14px;display:inline-flex}.eodtabs button{border:0;background:transparent;border-radius:11px;transition:background .15s,color .15s}.eodtabs button.on{background:#fff;color:#1B2A6B;box-shadow:0 2px 8px -2px rgba(16,24,64,.18)}
 .eodr button{transition:all .15s}.eodr button:hover{border-color:#2446A8;color:#2446A8}.eodr button.on:hover{color:#fff}
 .eodd{position:relative;flex:1}.eodd-b{width:100%;display:flex;align-items:center;gap:8px;border:1px solid #D5DDF0;background:#fff;border-radius:12px;padding:10px 12px;cursor:pointer;font:600 14px Inter,sans-serif;color:#1B2A6B;transition:border-color .15s,box-shadow .15s}
 .eodd-b b{flex:1;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}.eodd-b i{font-style:normal;color:#7A86A8;transition:transform .2s}.eodd.open .eodd-b{border-color:#2446A8;box-shadow:0 0 0 3px rgba(36,70,168,.12)}.eodd.open .eodd-b i{transform:rotate(180deg)}
 .eodd-m{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:50;background:#fff;border:1px solid #E3E8F4;border-radius:14px;box-shadow:0 18px 40px -16px rgba(16,24,64,.35);padding:6px;max-height:280px;overflow:auto;opacity:0;transform:translateY(-6px) scale(.98);pointer-events:none;transition:opacity .16s,transform .16s}
 .eodd.open .eodd-m{opacity:1;transform:none;pointer-events:auto}.eodd-m button{display:block;width:100%;text-align:left;border:0;background:none;padding:9px 11px;border-radius:9px;font:500 14px Inter,sans-serif;color:#2A3553;cursor:pointer}.eodd-m button:hover{background:#F2F5FB}.eodd-m button.on{background:#EEF3FF;color:#2446A8;font-weight:700}
 .eodtot div{transition:transform .18s,box-shadow .18s}.eodtot div:hover{transform:scale(1.04);box-shadow:0 10px 22px -14px rgba(36,70,168,.5)}
 .eodtw{display:none;border:1px solid #E3E8F4;border-radius:16px;overflow:auto;max-height:52vh}
 .eodt{width:100%;border-collapse:separate;border-spacing:0;font:500 13.5px Inter,sans-serif}.eodt th{position:sticky;top:0;z-index:1;background:linear-gradient(180deg,#13205A,#1B2A6B);color:#F4D58D;font:700 11.5px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-align:left;padding:12px;white-space:nowrap}
 .eodt td{padding:11px 12px;border-bottom:1px solid #EEF1F8;white-space:nowrap;color:#2A3553}.eodt tbody tr{cursor:pointer;transition:transform .16s,box-shadow .16s,background .16s}.eodt tbody tr:hover{background:#F6F8FF;transform:scale(1.008);box-shadow:0 8px 20px -14px rgba(16,24,64,.45);position:relative;z-index:1}
 .eodt td b{font-weight:700;color:#0F1B3D}.eodav{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;font:700 10.5px Inter,sans-serif;color:#fff;margin-right:8px;vertical-align:middle;background:#2446A8}.eodav.hr{background:#7B2D8B}
 .eodtag{font:700 10.5px Inter,sans-serif;border-radius:99px;padding:3px 9px}.eodtag.cse{background:#EEF3FF;color:#2446A8}.eodtag.hr{background:#F6EEFF;color:#7B2D8B}
 .eodc{transition:transform .16s,box-shadow .16s}
 .eodg input:focus,.eodg textarea:focus{outline:none;border-color:#2446A8;box-shadow:0 0 0 3px rgba(36,70,168,.12)}
 @media(min-width:901px){.eodtw{display:block}.eodl{display:none}.eodf{grid-template-columns:repeat(3,1fr)}.eodst{grid-template-columns:repeat(3,1fr)}}
 @media(max-width:600px){.eodf{grid-template-columns:1fr 1fr}.eodst{grid-template-columns:1fr}.eodtot{grid-template-columns:1fr 1fr}}
 </style>`)}
