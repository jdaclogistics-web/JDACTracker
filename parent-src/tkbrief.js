/* ===== 26 Dec (Darshan): nobody misses a task.
   1 · Opening the app (web or phone) shows a short "Today" card once in the morning: new tasks and who gave them, due today, late.
       Darshan sir and Nameera also see "Team today" — who is doing what, who is behind.
   2 · After 5 pm the card becomes "Before you close": every pending task with Done / Today / Tomorrow buttons.
   3 · Saving a task for others shows who was told on their phone (📱) and who has no alerts.
   4 · HR Desk → App versions: who uses which app version, alerts on/off, what each person must do + "Remind to update". ===== */
const TB={d:null,at:0};
const tbHr=()=>new Date(Date.now()+5.5*36e5).getUTCHours();
const tbFirst=n=>String(n||'').trim().split(/\s+/)[0]||'';
async function tbLoad(force){if(!force&&TB.d&&Date.now()-TB.at<6e4)return TB.d;TB.d=await lapi('GET','/api/tasks/brief');TB.at=Date.now();return TB.d}
const tbDay=d=>{if(!d)return 'No date';const t=new Date(d+'T12:00:00');return d===TODAY?'Today':d===addD(TODAY,1)?'Tomorrow':t.toLocaleDateString('en-IN',{day:'numeric',month:'short'})};
function tbRow(x,eod){const late=x.late?`<em class="l">${x.days}d late</em>`:'',pri=/urgent|high/i.test(x.pri)?`<em class="p">${h(x.pri)}</em>`:'';
 const btns=eod||x.late?`<span class="tbb"><button data-a="tbMv" data-r="${h(x.rid)}" data-v="${h(x.v||'')}" data-to="done" title="Mark done">✓ Done</button>${x.late?`<button data-a="tbMv" data-r="${h(x.rid)}" data-v="${h(x.v||'')}" data-to="today">Today</button>`:''}<button data-a="tbMv" data-r="${h(x.rid)}" data-v="${h(x.v||'')}" data-to="tomorrow">Tomorrow</button></span>`:'';
 return `<div class="tbr"><button class="tbt ${NFB.seen.has(x.rid)?'op':''}" data-a="tbOpen" data-r="${h(x.rid)}" data-id="${h(x.cid||'L'+x.rid)}"><b>${h(x.t)}</b><small>${NFB.seen.has(x.rid)?'<em class="o">✓ Opened</em>':''}${late}${pri}${h(tbDay(x.due))} · from ${h(x.by)}</small></button>${btns}</div>`}
function tbTeam(T){if(!T||!T.length)return '';return `<div class="tbs">Team today · who is doing what</div><div class="tbtm">${T.map(p=>`<div class="tbp ${p.late?'bad':p.today?'':'ok'}"><b>${h(tbFirst(p.name))}</b><span>${p.today} today${p.late?` · <em>${p.late} late${p.worst>1?' ('+p.worst+'d)':''}</em>`:''} · ${p.open} open</span><small>${h(p.top||'')}</small></div>`).join('')}</div>`}
async function tbShow(mode,quiet){let d;try{d=await tbLoad(true)}catch(e){if(!quiet)toast(e.message||'Could not load');return}
 const m=d.me;if(quiet&&!m.today.length&&!m.late.length&&!m.fresh.length&&!(d.team&&d.team.length))return;
 if(quiet&&d.handled&&d.handled[tbHr()>=17?'pm':'am']){try{localStorage.setItem('tb_'+(tbHr()>=17?'pm':'am')+'_'+TODAY+'_'+S.me,'1')}catch(x){}return} /* 28 Dec: already used on another device */
 if(quiet&&document.getElementById('ov'))return; /* 28 Dec: the automatic card never draws over a task that was opened meanwhile */
 tbDraw(mode,d);NFB.auto=!!quiet}
/* 28 Dec: drawing is separate, so the card can come back exactly as it was after a task is closed */
function tbDraw(mode,d){const m=d.me,eod=mode==='eod',n=m.today.length+m.late.length;NFB.mode=mode;try{localStorage.setItem('tb_'+(tbHr()>=17?'pm':'am')+'_'+TODAY+'_'+S.me,'1')}catch(x){}
 const greet=eod?`🌙 Before you close, ${h(d.name)}`:`☀️ Good ${tbHr()<12?'morning':'afternoon'}, ${h(d.name)}`;
 const sum=[m.fresh.length?`<b>${m.fresh.length}</b> new`:'',`<b>${m.today.length}</b> due today`,m.late.length?`<b class="l">${m.late.length}</b> late`:'',`<b>${m.open}</b> open`].filter(Boolean).join('<i>·</i>');
 const fresh=!eod&&m.fresh.length?`<div class="tbs">New for you</div>${m.fresh.map(x=>tbRow(x,false)).join('')}`:'';
 const body=eod?(n?`<p class="tbn">These are still open. Mark them done, or move them to today / tomorrow so nothing is forgotten.</p>${m.late.map(x=>tbRow(x,true)).join('')}${m.today.map(x=>tbRow(x,true)).join('')}`:'<p class="tbn">🎉 Nothing pending for today. Well done.</p>')
  :`${fresh}${m.late.length?`<div class="tbs l">Late</div>${m.late.map(x=>tbRow(x,false)).join('')}`:''}${(()=>{const fr=new Set(m.fresh.map(x=>x.rid)),T=m.today.filter(x=>!fr.has(x.rid));return T.length?`<div class="tbs">Due today</div>${T.map(x=>tbRow(x,false)).join('')}`:''})()}${!n&&!m.fresh.length?`<p class="tbn">Nothing due today.${m.later.length?' Next: '+h(m.later[0].t)+' · '+h(tbDay(m.later[0].due)):''}</p>`:''}`;
 sheet(`<div class="tbw" data-m="${mode}"><h2>${greet}</h2><div class="tbsum">${sum}</div>${d.top?tbTeam(d.team):''}${d.top&&(n||m.fresh.length)?'<div class="tbs">Your own tasks</div>':''}${body}
  <div class="tbf"><button class="btn w" data-a="tbGo">Open my tasks</button><button class="btn sec w" data-a="nfList">🔔 All notifications</button>${eod?'':`<button class="btn sec w" data-a="tbEod">End-of-day check</button>`}</div></div>`)}
A.tbMv=async(b)=>{const rid=b.dataset.r,to=b.dataset.to,row=b.closest('.tbr');row&&row.setAttribute('data-busy',1);row&&row.querySelectorAll('.tbb button').forEach(x=>x.disabled=true);tbDone();
 try{const r=await lapi('POST','/api/tasks/move',to==='done'?{rid,done:1}:{rid,to,v:b.dataset.v});toast(r.already?(/moved/i.test(r.msg||'')?'Already moved to '+tbDay(r.due)+' on another device · kept that':r.msg||'Already done'):r.next?'Done for today ✓ · comes back '+tbDay(r.next):to==='done'?'Marked done ✓':'Moved to '+to);if(row){row.style.opacity='.35';row.removeAttribute('data-busy')}try{TS.v=null;tsPull()}catch(e){}setTimeout(tbLive,400)}
 catch(e){if(row){row.removeAttribute('data-busy');row.querySelectorAll('.tbb button').forEach(x=>x.disabled=false)}toast(e.message||'Could not move')}};
A.tbGo=()=>{closeM();S.v='tasks';render()};
A.tbEod=()=>tbShow('eod');
A.tbOpen=e=>{const mode=NFB.mode,y=nfY(),r=e.dataset.r;tbDone();if(nfInto(()=>tbBack(mode,y),()=>A.tOpen(e)))NFB.seen.add(r);else toast('This task is still loading — try again in a moment')};
function tbBack(mode,y){if(!TB.d)return tbShow(mode);tbDraw(mode,TB.d);nfY(y);tbLoad(true).then(d=>{if(!document.querySelector('#ov .tbw'))return;const k=nfY();tbDraw(mode,d);nfY(k)}).catch(()=>{})}
A.tkRem=()=>tbShow(tbHr()>=17?'eod':'am');
/* once a day in the morning, once in the evening — on web and inside the phone app */
function tbAuto(){try{if(!S.me||!LV.ok||document.querySelector('.ov'))return;const eod=tbHr()>=17,k='tb_'+(eod?'pm':'am')+'_'+TODAY+'_'+S.me;if(tbHr()<7||localStorage.getItem(k))return;
 localStorage.setItem(k,'1');tbShow(eod?'eod':'am',true)}catch(e){}}
setTimeout(function tbLoop(){tbAuto();setTimeout(tbLoop,6e4)},5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(tbAuto,1500)});
/* opened from a phone alert: ?brief=am|eod|team */
{const q=new URLSearchParams(location.search).get('brief');if(q)setTimeout(function w(){if(LV.ok&&S.me)tbShow(q==='eod'?'eod':'am');else setTimeout(w,800)},1200)}

/* 3 · after saving: who was told */
{const _l=lapi;lapi=async function(m,p,b){const r=await _l.apply(this,arguments);try{if(m==='POST'&&p==='/api/team/tasks'&&r&&Array.isArray(r.notified)&&r.notified.length){
 const L=r.notified.flatMap(x=>x.to),ok=L.filter(x=>x.app),no=L.filter(x=>!x.app),nm=[...new Set(ok.map(x=>x.name))],nn=[...new Set(no.map(x=>x.name))];
 toast(`✅ Task sent${nm.length?' · 📱 '+nm.join(', '):''}${nn.length?' · no alerts: '+nn.join(', ')+' (sees it when they open the app)':''}`)}}catch(e){}return r}}

/* 4 · HR Desk → App versions */
const TBV={d:null,f:'need',sel:new Set()};
async function tbvLoad(){try{TBV.d=await lapi('GET','/api/admin/app-versions')}catch(e){TBV.d={err:e.message||'Could not load'}}if(S.v==='people'&&S.ptab==='apps')render()}
const tbAgo=t=>{if(!t)return '—';const m=(Date.now()-new Date(t))/6e4;return m<60?Math.max(1,Math.round(m))+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago'};
function tbvPage(){const d=TBV.d;if(!d){tbvLoad();return '<div class="card" style="padding:18px">Loading who uses which app…</div>'}if(d.err)return `<div class="card" style="padding:18px">${h(d.err)} <button class="lnk" data-a="tbvRe">Try again</button></div>`;
 const P=d.people||[],need=P.filter(p=>!p.ok),ok=P.filter(p=>p.ok),L=TBV.f==='ok'?ok:TBV.f==='all'?P:need;
 const vb=b=>b?String(b).replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2}).*/,'$3/$2 $4:$5'):'—';
 const row=p=>{const ph=p.phone;return `<tr class="${p.ok?'':'bad'}"><td><label class="tbck"><input type="checkbox" data-a="tbvSel" data-id="${p.id}" ${TBV.sel.has(p.id)?'checked':''}><span><b>${h(p.name)}</b><small>${h(p.role||'')}</small></span></label></td>
  <td>${ph?`${h(ph.model||'Android')}<small>${h(ph.os||'')}</small>`:'<span class="tbx">No phone app</span>'}</td>
  <td>${ph?`${/push/i.test(ph.apk||'')?'✅':'⚠️'} ${h(ph.apk||'?')}<small>update ${vb(ph.build)}${d.latest&&ph.build&&ph.build!==d.latest?' · <b class="tbx">old</b>':''}</small>`:'—'}</td>
  <td>${p.alerts?'🔔 On':'<span class="tbx">🔕 Off</span>'}</td><td>${ph?(ph.loc==='off'?'<span class="tbx">Off</span>':ph.loc==='precise'?'On':ph.loc||'—'):'—'}</td>
  <td>${ph?tbAgo(ph.last):'—'}${p.web?`<small>web ${tbAgo(p.web.last)}</small>`:''}</td>
  <td>${p.ok?'<span class="tbok">✓ All good</span>':p.need.map(x=>`<span class="tbnd">${h(x)}</span>`).join('')}</td></tr>`};
 return `<div class="tbvh"><div><b>App versions</b><small>Latest phone update: ${vb(d.latest)} · everyone must have the new app with alerts ON, on phone and web</small></div><span class="sp"></span>
  <button class="btn sm sec" data-a="tbvRe">↻ Refresh</button><button class="btn sm" data-a="tbvRem" ${need.length?'':'disabled'}>🔔 Remind ${TBV.sel.size?TBV.sel.size+' selected':'all '+need.length+' to update'}</button></div>
  <div class="stats"><div><b style="color:var(--r)">${need.length}</b><span>need action</span></div><div><b style="color:var(--g)">${ok.length}</b><span>all good</span></div><div><b>${P.filter(p=>p.phone).length}/${P.length}</b><span>have the app</span></div><div><b>${P.filter(p=>p.alerts).length}</b><span>alerts on</span></div></div>
  ${chips([['need','Needs action',need.length],['ok','All good',ok.length],['all','Everyone',P.length]],TBV.f,'tbvF')}
  <div class="tbvt"><table><thead><tr><th>Person</th><th>Phone</th><th>App version</th><th>Alerts</th><th>Location</th><th>Last opened</th><th>What to do</th></tr></thead><tbody>${L.map(row).join('')||'<tr><td colspan="7" class="mut">Nobody here.</td></tr>'}</tbody></table></div>
  <p class="xs mut">A phone shows here after the person opens the app once. "Old" = the phone has not taken the latest live update yet: open the app on Wi-Fi and close/reopen it. "Install the new APK" = the phone has the old app that cannot ring for tasks.</p>`}
A.tbvRe=()=>{TBV.d=null;render()};A.tbvF=el=>{TBV.f=el.dataset.t;render()};
A.tbvSel=el=>{const id=Number(el.dataset.id);TBV.sel.has(id)?TBV.sel.delete(id):TBV.sel.add(id);setTimeout(render,0)};
A.tbvRem=async()=>{const P=(TBV.d&&TBV.d.people)||[],ids=TBV.sel.size?[...TBV.sel]:P.filter(p=>!p.ok).map(p=>p.id);if(!ids.length)return;
 try{const r=await lapi('POST','/api/admin/app-remind',{ids});toast(`Reminder sent to ${r.people} · reached ${r.phones} phone(s)`);TBV.sel.clear();render()}catch(e){toast(e.message||'Could not send')}};
{const _pv=V.people;V.people=function(){const isA=S.ptab==='apps';if(isA&&!(isTop()||isAdm()))S.ptab='today';if(!isA||!(isTop()||isAdm())){const o=_pv.apply(this,arguments);if(!(isTop()||isAdm()))return o;const t=document.createElement('template');t.innerHTML=o;const c=t.content.querySelector('.chips[role="tablist"]');if(!c)return o;c.insertAdjacentHTML('beforeend','<button role="tab" aria-selected="false" data-a="ptab" data-t="apps">Phones</button>');return t.innerHTML}
 S.ptab='today';const o=_pv.apply(this,arguments);S.ptab='apps';
 const t=document.createElement('template');t.innerHTML=o;const c=t.content.querySelector('.chips[role="tablist"]');
 if(c){c.querySelectorAll('button').forEach(b=>{b.classList.remove('on');b.setAttribute('aria-selected','false')});c.insertAdjacentHTML('beforeend','<button role="tab" aria-selected="true" class="on" data-a="ptab" data-t="apps">Phones</button>');
  let n=c.nextSibling;while(n){const nx=n.nextSibling;n.remove();n=nx}c.insertAdjacentHTML('afterend','<div style="margin-top:12px">'+tbvPage()+'</div>')}
 return t.innerHTML}}

/* web panel reports itself too, so HR sees who opens the web link and on which update */
setTimeout(()=>{try{if(window.Capacitor||/[?&](app|apk)=1/.test(location.search)||!LV.tok)return;let id=localStorage.getItem('jdac_webdev');if(!id){id='web-'+Math.random().toString(36).slice(2,10);localStorage.setItem('jdac_webdev',id)}
 const ua=navigator.userAgent,br=/Edg\//.test(ua)?'Edge':/Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':/Firefox\//.test(ua)?'Firefox':'Browser',os=/Windows/.test(ua)?'Windows':/Mac OS/.test(ua)?'Mac':/Android/.test(ua)?'Android':/iPhone|iPad/.test(ua)?'iPhone':'';
 lapi('POST','/api/app/ping',{device_id:id,model:br+(os?' · '+os:''),os:'web',build:typeof PANEL_BUILD!=='undefined'?PANEL_BUILD:''}).catch(()=>{})}catch(e){}},9000);

document.head.insertAdjacentHTML('beforeend',`<style>
.tbw h2{margin:0 0 6px;font-size:19px}.tbsum{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:13px;color:#475569;margin-bottom:10px}.tbsum i{color:#CBD5E1;font-style:normal}.tbsum b{color:#0F172A}.tbsum b.l{color:#D92D20}
.tbs{font:700 11px Inter,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#64748B;margin:12px 0 6px}.tbs.l{color:#D92D20}
.tbr{display:flex;gap:8px;align-items:center;border:1px solid #E5E7EB;border-radius:12px;padding:8px 10px;margin-bottom:6px;background:#fff}
.tbt{flex:1;min-width:0;border:0;background:none;text-align:left;padding:0;cursor:pointer}.tbt b{display:block;font-size:14px;line-height:1.3;color:#0F172A}.tbt small{display:flex;flex-wrap:wrap;gap:5px;font-size:11.5px;color:#64748B;margin-top:2px}
.tbt em{font-style:normal;font-weight:700;border-radius:6px;padding:0 5px}.tbt em.l{background:#FEE4E2;color:#B42318}.tbt em.p{background:#FEF0C7;color:#B54708}
.tbb{display:flex;gap:4px;flex-shrink:0}.tbb button{border:1px solid #D0D5DD;background:#fff;border-radius:8px;padding:5px 8px;font:600 12px Inter,sans-serif;cursor:pointer;white-space:nowrap}.tbb button:first-child{background:#1F9D55;border-color:#1F9D55;color:#fff}
.tbn{font-size:13.5px;color:#475569;margin:6px 0}.tbf{display:grid;gap:6px;margin-top:14px}
.tbtm{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px}.tbp{border:1px solid #E5E7EB;border-left:4px solid #24408E;border-radius:10px;padding:7px 9px;background:#fff}.tbp.bad{border-left-color:#D92D20}.tbp.ok{border-left-color:#1F9D55}
.tbp b{display:block;font-size:13.5px}.tbp span{font-size:12px;color:#475569}.tbp em{color:#D92D20;font-style:normal;font-weight:700}.tbp small{display:block;font-size:11px;color:#94A3B8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media(max-width:560px){.tbr{flex-wrap:wrap}.tbb{width:100%}.tbb button{flex:1}}
.tbvh{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.tbvh b{display:block;font-size:16px}.tbvh small{font-size:12px;color:#64748B}
.tbvt{overflow:auto;border:1px solid #E5E7EB;border-radius:12px;background:#fff;margin:10px 0}.tbvt table{width:100%;border-collapse:collapse;font-size:13px}.tbvt th{text-align:left;font-size:11px;text-transform:uppercase;color:#64748B;padding:8px 10px;background:#F8FAFC;white-space:nowrap}
.tbvt td{padding:8px 10px;border-top:1px solid #F1F5F9;vertical-align:top}.tbvt td small{display:block;font-size:11px;color:#94A3B8}.tbvt tr.bad td:first-child{box-shadow:inset 3px 0 #D92D20}
.tbck{display:flex;gap:8px;align-items:flex-start;min-width:150px}.tbck input{width:16px!important;height:16px!important;min-height:0!important;margin:2px 0 0;flex:0 0 16px;padding:0}.tbck small{display:block;font-size:11px;color:#94A3B8}.tbx{color:#B42318;font-weight:600}.tbok{color:#1F9D55;font-weight:700}.tbnd{display:inline-block;background:#FEF3F2;color:#B42318;border-radius:6px;padding:1px 6px;margin:0 4px 3px 0;font-size:11.5px;font-weight:600}
</style>`);
