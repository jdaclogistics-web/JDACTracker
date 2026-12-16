/* ===================== Repeating tasks (16 Dec 2026, Darshan) =====================
   One task at a time. Set it in the task window → "🔁 Repeat": Daily (working days) · Weekly (pick the day) ·
   Monthly (start day + due day, or last day of the month). When the task is marked Done, the server creates the
   next one automatically ON ITS START DATE — same people, team, company and subtasks (unticked).
   "Stop repeating" on the open task ends the series for good. Menu → "🔁 Repeating tasks" lists every series. */
const REP_WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const repOn=t=>!!(t&&t.rep&&typeof t.rep==='object'&&t.rep.sid&&t.rep.on!==false);
const repOrd=d=>d==='last'?'last day':d+((d%100>10&&d%100<14)?'th':(['th','st','nd','rd'][d%10]||'th'));
function repLbl(r){if(!r||typeof r!=='object'||!r.f)return '';if(r.f==='daily')return 'Every working day';
 if(r.f==='weekly')return 'Every '+REP_WD[+r.w||1]+(+r.gap?` · due +${r.gap} day${+r.gap>1?'s':''}`:'');
 return 'Every month'+(String(r.s)===String(r.d)?' · '+repOrd(r.s):` · ${repOrd(r.s)} → ${repOrd(r.d)}`)}
/* dates of the next cycle after `prev` (mirrors the server) */
function repNext(r,prev){const pad=n=>String(n).padStart(2,'0'),iso=d=>`${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`,add=(s,n)=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return iso(d)},ld=(y,m)=>new Date(Date.UTC(y,m+1,0)).getUTCDate(),din=(y,m,d)=>d==='last'?ld(y,m):Math.min(+d||1,ld(y,m));
 if(r.f==='daily'){let n=add(prev,1);if(new Date(n+'T00:00:00Z').getUTCDay()===0)n=add(n,1);return {start:n,due:n}}
 if(r.f==='weekly'){let s=add(prev,1);while(new Date(s+'T00:00:00Z').getUTCDay()!==(+r.w||1))s=add(s,1);return {start:s,due:add(s,Math.max(0,Math.min(6,+r.gap||0)))}}
 const p=new Date(prev+'T00:00:00Z'),sN=r.s==='last'?99:+r.s,dN=r.d==='last'?99:+r.d;
 for(let k=0;k<3;k++){const m0=p.getUTCMonth()+k,y=p.getUTCFullYear()+Math.floor(m0/12),m=((m0%12)+12)%12,st=iso(new Date(Date.UTC(y,m,din(y,m,r.s))));let dy=y,dm=m;if(dN<sN){dm++;if(dm>11){dm=0;dy++}}const du=iso(new Date(Date.UTC(dy,dm,din(dy,dm,r.d))));if(du>prev&&st!==prev)return {start:st,due:du}}
 return {start:add(prev,28),due:add(prev,30)}}
function repFirst(r){let x=repNext(r,(()=>{const d=new Date(TODAY+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-40);return d.toISOString().slice(0,10)})());for(let i=0;i<60&&x.due<TODAY;i++)x=repNext(r,x.due);return x}

A.repOpen=e=>{const t=(D.tasks||[]).find(x=>String(x.id)===String(e.dataset.id));if(!t)return;const r=repOn(t)?t.rep:{f:'monthly',s:+String(t.due||TODAY).slice(8,10)||1,d:+String(t.due||TODAY).slice(8,10)||1,w:1,gap:0};
 const days=[...Array(31)].map((_,i)=>i+1);const opt=(v,cur)=>`<option value="${v}" ${String(v)===String(cur)?'selected':''}>${v==='last'?'Last day of month':repOrd(v)}</option>`;
 sheet(`<h2>🔁 Repeat this task</h2><p class="sm mut">Only one copy is open at a time. When it is marked <b>Done</b>, the next one appears by itself on its start date — same people, team and subtasks.</p>
 <div class="repf"><label>How often</label><div class="repseg">${[['daily','Daily'],['weekly','Weekly'],['monthly','Monthly']].map(([k,l])=>`<button type="button" class="${r.f===k?'on':''}" data-a="repF" data-f="${k}">${l}</button>`).join('')}</div></div>
 <div class="repf rep-w" ${r.f==='weekly'?'':'hidden'}><label>Starts on</label><select id="repW">${REP_WD.map((n,i)=>`<option value="${i}" ${+r.w===i?'selected':''}>${n}</option>`).join('')}</select><label>Due</label><select id="repGap">${[0,1,2,3,4,5,6].map(g=>`<option value="${g}" ${+r.gap===g?'selected':''}>${g?'+'+g+' day'+(g>1?'s':''):'Same day'}</option>`).join('')}</select></div>
 <div class="repf rep-m" ${r.f==='monthly'?'':'hidden'}><label>Starts on</label><select id="repS">${days.map(d=>opt(d,r.s)).join('')}${opt('last',r.s)}</select><label>Due on</label><select id="repD">${days.map(d=>opt(d,r.d)).join('')}${opt('last',r.d)}</select><p class="xs mut">e.g. GSTR-3B: starts 18th, due 20th · Salary MIS: last day of month</p></div>
 <div class="repf rep-d" ${r.f==='daily'?'':'hidden'}><p class="sm">Every working day (Monday–Saturday, Sunday skipped).</p></div>
 <input type="hidden" id="repFv" value="${r.f}"><div id="repPrev" class="note" style="margin-top:10px"></div>
 <button class="btn w" style="margin-top:12px" data-a="repSave" data-id="${h(String(t.id))}">${repOn(t)?'Save changes':'Start repeating'}</button>
 ${repOn(t)?`<button class="btn sec w" style="margin-top:8px;color:#B91C1C" data-a="repStop" data-id="${h(String(t.id))}">⏹ Stop repeating (no more copies)</button>`:''}`);repPrev()};
function repRead(){const f=val('repFv');return f==='weekly'?{f,w:+val('repW'),gap:+val('repGap')}:f==='monthly'?{f,s:val('repS')==='last'?'last':+val('repS'),d:val('repD')==='last'?'last':+val('repD')}:{f:'daily'}}
function repPrev(){const el=document.getElementById('repPrev');if(!el)return;const r=repRead(),a=repFirst(r),b=repNext(r,a.due);el.innerHTML=`<b>${h(repLbl(r))}</b><br><span class="sm">This one: ${fmt(a.start)}${a.start!==a.due?' → due '+fmt(a.due):''} · next: ${fmt(b.start)}${b.start!==b.due?' → due '+fmt(b.due):''}</span>`}
A.repF=e=>{document.getElementById('repFv').value=e.dataset.f;document.querySelectorAll('.repseg button').forEach(b=>b.classList.toggle('on',b===e));['w','m','d'].forEach(k=>{const x=document.querySelector('.rep-'+k);x&&(x.hidden=!(e.dataset.f[0]===k))});repPrev()};
document.addEventListener('change',e=>{if(e.target&&/^rep(W|Gap|S|D)$/.test(e.target.id))repPrev()});
A.repSave=e=>{const t=(D.tasks||[]).find(x=>String(x.id)===String(e.dataset.id));if(!t)return;const r=repRead(),was=repOn(t);
 const sid=was?t.rep.sid:('rep-'+String(t.id).replace(/[^a-z0-9]/gi,'').slice(-12)+Date.now().toString(36).slice(-4));t.rep={...(was?t.rep:{}),on:true,sid,...r};
 if(!was&&t.st!=='Done'){const c=repFirst(r);t.start=c.start;t.due=c.due}if(t.type!=='Recurring')t.type='Recurring';
 try{tkLog(t,{k:'ev',e:'rep',t:'Repeats: '+repLbl(r)})}catch(x){}save();closeM&&closeM();toast('🔁 '+repLbl(r)+' — next copy comes on its start date');render()};
A.repStop=e=>{const t=(D.tasks||[]).find(x=>String(x.id)===String(e.dataset.id));if(!t||!repOn(t))return;if(!confirm('Stop repeating "'+t.t+'"? This copy stays; no more copies will be created.'))return;
 t.rep={...t.rep,on:false};t.type='One-time';try{tkLog(t,{k:'ev',e:'rep',t:'Repeat stopped'})}catch(x){}save();closeM&&closeM();toast('⏹ Repeat stopped — no more copies');render()};
/* button in the task window + label */
{const _o=A.tOpen;A.tOpen=function(e){const r=_o.apply(this,arguments);try{const id=e&&e.dataset&&e.dataset.id,t=(D.tasks||[]).find(x=>String(x.id)===String(id)),act=document.querySelector('#ov .tkact');
 if(t&&act&&!act.querySelector('.rep2b')&&(isAdm()||t.by===S.me||t.o===S.me)){act.querySelectorAll('.tkrepb').forEach(b=>{if(!tkIsRep(t))b.remove()});act.insertAdjacentHTML('beforeend',`<button class="rep2b ${repOn(t)?'on':''}" data-a="repOpen" data-id="${h(String(t.id))}">${repOn(t)?'🔁 '+h(repLbl(t.rep)):'🔁 Repeat…'}</button>`)}}catch(x){}return r}}
/* list column + Menu list of every series */
A.repList=()=>{const all=(D.tasks||[]).filter(t=>t.rep&&typeof t.rep==='object'&&t.rep.sid),by={};all.forEach(t=>{(by[t.rep.sid]=by[t.rep.sid]||[]).push(t)});
 const L=Object.values(by).map(a=>a.sort((x,y)=>String(y.due).localeCompare(String(x.due)))[0]).sort((a,b)=>(b.rep.on!==false)-(a.rep.on!==false)||String(a.t).localeCompare(String(b.t)));
 sheet(`<h2>🔁 Repeating tasks</h2><p class="sm mut">One open copy per task. Stop any series here — nothing more will be created.</p>${L.length?L.map(t=>`<div class="card" style="margin:8px 0"><div class="row nw" style="gap:10px"><div style="flex:1"><b>${h(t.t)}</b><div class="xs mut">${h(repLbl(t.rep))} · ${h(nmF(t.o))}${t.with&&t.with.length?' +'+t.with.length:''} · current: ${t.due?fmt(t.due):'—'} · ${h(t.st||'')}</div></div>${t.rep.on!==false?`<span class="pill g">On</span>${isAdm()||t.by===S.me?`<button class="btn sm sec" data-a="repStop" data-id="${h(String(t.id))}">Stop</button>`:''}`:'<span class="pill">Stopped</span>'}<button class="btn sm sec" data-a="tOpen" data-id="${h(String(t.id))}">Open</button></div></div>`).join(''):'<p class="mut">No repeating tasks yet. Open any task → 🔁 Repeat…</p>'}`)};
document.head.insertAdjacentHTML('beforeend',`<style>.rep2b{border:1px solid #C7D2FE;background:#EEF2FF;color:#3730A3;border-radius:10px;padding:7px 12px;font-weight:700;cursor:pointer}.rep2b.on{background:#3730A3;color:#fff;border-color:#3730A3}
.repf{display:grid;grid-template-columns:110px 1fr;gap:8px 10px;align-items:center;margin-top:12px}.repf>p{grid-column:1/-1;margin:0}.repseg{display:flex;gap:6px}.repseg button{flex:1;border:1px solid #CBD5E1;background:#fff;border-radius:10px;padding:8px;font-weight:700;cursor:pointer}.repseg button.on{background:#1E3A8A;color:#fff;border-color:#1E3A8A}</style>`);
