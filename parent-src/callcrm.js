/* ===================== Calls = the telecalling view of the same CRM =====================
   Same customers, same funnel stages as Board and WhatsApp — only the view changes, made for telecallers:
   • Left: calling queue — "Call now" (follow-ups due, missed calls to return, new leads never called), all, missed,
     follow-ups, never called, called today; funnel stage chips; each row shows last call, attempts, stage, owner, follow-up.
   • Middle: the call desk for one customer — big Call button, what they want, every call with this customer,
     and "Log this call": outcome, minutes, note, next follow-up and stage in one step.
   • Right: stage, owner, campaign, value, follow-up and the customer journey.
   The old call register (all calls in a table) stays one tap away as "Call log". */
const KC_OUT=[['int','Interested','Connected','#1F9D55'],['cb','Call back later','Connected','#B8860B'],['ni','Not interested','Connected','#C0392B'],['na','No answer','Not answered','#667085'],['busy','Busy','Not answered','#667085'],['off','Switched off / not reachable','Not answered','#667085'],['wrong','Wrong number','Wrong number','#C0392B']];
const kcCalls=c=>cmCallsOf(c).slice().sort((a,b)=>String(b.d||'').localeCompare(String(a.d||''))||String(b.at||'').localeCompare(String(a.at||'')));
const kcLast=c=>kcCalls(c)[0];
const kcMissed=c=>{const L=kcCalls(c);const i=L.findIndex(x=>x.dir==='in'&&x.st==='Missed');if(i<0)return false;return !L.slice(0,i).some(x=>x.dir==='out')};
const kcNever=c=>!kcCalls(c).some(x=>x.dir==='out');
const kcDue=c=>{const s=typeof waFuSt==='function'?waFuSt(c):'';return s==='late'||s==='today'};
const kcClosed=c=>['done','lost'].includes(cmColOf(c));
const kcWhy=c=>kcMissed(c)?['miss','Missed call · call back']:kcDue(c)?['due','Follow-up due']:kcNever(c)&&!kcClosed(c)?['new','Never called']:null;
const kcWhen=x=>!x?'':(x.d===TODAY?'Today':x.d===addD(TODAY,-1)?'Yesterday':fmt(x.d||TODAY))+(x.at?' '+x.at:'');
function kcList(all){const f=S.kcf||'now',q=(S.kcq||'').trim().toLowerCase(),col=S.kccol||'';
 const F={now:c=>!!kcWhy(c),all:()=>true,miss:kcMissed,fu:c=>!!(typeof waFuSt==='function'&&waFuSt(c)),never:c=>kcNever(c)&&!kcClosed(c),today:c=>kcCalls(c).some(x=>x.d===TODAY)};
 let L=all.filter(F[f]||F.all);if(col)L=L.filter(c=>cmColOf(c)===col);if(q)L=L.filter(c=>[c.n,c.ph,c.to&&nmF(c.to),c.stg].join(' ').toLowerCase().includes(q));
 const pr=c=>kcMissed(c)?0:kcDue(c)?1:kcNever(c)?2:3;
 return L.sort((a,b)=>f==='now'?pr(a)-pr(b)||String((kcLast(b)||{}).d||b.at).localeCompare(String((kcLast(a)||{}).d||a.at)):String(((kcLast(b)||{}).d||'')+((kcLast(b)||{}).at||'')).localeCompare(((kcLast(a)||{}).d||'')+((kcLast(a)||{}).at||''))||String(b.at).localeCompare(String(a.at)))}
function kcRow(c){const x=kcLast(c),why=kcWhy(c),n=kcCalls(c).filter(y=>y.dir==='out').length,col=CM_COL.find(y=>y[0]===cmColOf(c))||CM_COL[0];
 return `<button class="kcr ${S.cmd===c.id?'on':''}" data-a="kcPick" data-id="${c.id}"><span class="sfav">${sfIni(c.n)}</span><span class="kcrb"><span class="kcrt"><b>${h(c.n)}</b><small>${x?h(kcWhen(x)):''}</small></span>
 <span class="kcrm">${x?`<i class="kcdir ${x.st==='Missed'?'miss':x.dir}">${x.dir==='in'?'↙':'↗'}</i>${h(x.st==='Calling'?'Called':x.out||x.st||'')}${x.dur&&x.dur!=='—'?' · '+h(x.dur):''}${P[x.k]?' · '+h(nmF(x.k)):''}`:'<span class="mut">No calls yet · +91 '+h(c.ph)+'</span>'}</span>
 <span class="kcrc">${why?`<span class="kcwhy ${why[0]}">${why[1]}</span>`:''}<span class="kcstg" style="--c:${col[3]}">${h(c.stg==='Open'?'New lead':c.stg)}</span>${typeof waOwnP==='function'?waOwnP(c):''}${typeof waFuP==='function'?waFuP(c):''}${n>1?`<span class="kcatt">${n} attempts</span>`:''}</span></span></button>`}
function kcDesk(c){const L=kcCalls(c),ask=(c.info||((c.ms||[]).find(m=>m.f==='c')||{}).t||''),o=S.kco||'',open=L[0]&&L[0].st==='Calling'&&L[0].k===S.me;
 const why=kcWhy(c);
 return `<div class="kcd"><div class="kch"><button class="ib wa3bk" data-a="waBack" aria-label="Back">‹</button><span class="sfav">${sfIni(c.n)}</span><div style="flex:1;min-width:0"><b>${h(c.n)}</b><div class="xs mut">+91 ${h(c.ph)}${c.src?' · '+h(c.src):''}</div></div>
  <a class="ib" href="https://wa.me/91${h(telN(c.ph).slice(-10))}" target="_blank" rel="noopener" aria-label="WhatsApp">${ic('chat')}</a><button class="kccall" data-a="kcCall" data-id="${c.id}">${ic('phone')}<span>Call</span></button></div>
 <div class="kcbody">
  ${why?`<div class="kcban ${why[0]}">${why[0]==='miss'?'📵 They called and nobody picked up — call back first':why[0]==='due'?'⏰ Follow-up due: '+h((c.fu&&c.fu.t)||'')+'':'✨ New lead — first call'}</div>`:''}
  ${ask?`<div class="kcask"><small>What they want</small><p>“${h(String(ask).slice(0,220))}”</p></div>`:''}
  <div class="kclog ${open?'hot':''}"><div class="kclh"><b>${open?'📞 On a call — log it when you hang up':'Log a call'}</b>${open?'':'<span class="xs mut">after you speak to the customer</span>'}</div>
   <div class="kcouts">${KC_OUT.map(([k,l,,col])=>`<button class="${o===k?'on':''}" style="--c:${col}" data-a="kcOut" data-t="${k}">${l}</button>`).join('')}</div>
   <div class="kcf"><div><label for="kcdur">Minutes</label><input id="kcdur" placeholder="e.g. 3:10" value="${h(S.kcdur||'')}"></div><div style="flex:2"><label for="kcstg">Move stage to</label><select id="kcstg"><option value="">Keep: ${h(c.stg)}</option>${CM_COL.map(x=>`<optgroup label="${h(x[1])}">${x[2].map(s=>`<option value="${h(s)}">${h(s)}</option>`).join('')}</optgroup>`).join('')}</select></div></div>
   <label for="kcnote">What was said</label><textarea id="kcnote" rows="2" placeholder="Short note — rate asked, weight, when to call again…">${h(S.kcnote||'')}</textarea>
   <label>Next follow-up</label><div class="kcfu">${[['',"None"],[TODAY,'Today'],[addD(TODAY,1),'Tomorrow'],[addD(TODAY,3),'In 3 days'],[addD(TODAY,7),'Next week']].map(([d,l])=>`<button class="${(S.kcfu??(o==='cb'||o==='na'||o==='busy'?addD(TODAY,1):''))===d?'on':''}" data-a="kcFu" data-d="${d}">${l}</button>`).join('')}<input type="time" id="kcfut" value="${h(S.kcfut||'11:00')}" aria-label="Time"></div>
   <button class="btn w" style="margin-top:10px" data-a="kcSave" data-id="${c.id}">Save call</button></div>
  <div class="kcsec">Calls with this customer · ${L.length}</div>
  <div class="kchist">${L.map(x=>`<div class="kchi"><i class="kcdir ${x.st==='Missed'?'miss':x.dir}">${x.dir==='in'?'↙':'↗'}</i><div style="flex:1;min-width:0"><div class="row nw" style="gap:6px"><b>${x.dir==='in'?'Incoming':'Outgoing'}</b><span class="kcst ${String(x.st).replace(/\s/g,'')}">${h(x.out?(KC_OUT.find(y=>y[0]===x.out)||[0,x.st])[1]:x.st)}</span><span class="sp"></span><span class="xs mut">${h(kcWhen(x))}</span></div>
   <div class="xs mut">${P[x.k]?h(nmF(x.k)):''}${x.dur&&x.dur!=='—'?' · '+h(x.dur):''}</div>${x.note?`<div class="kcn">${h(x.note)}</div>`:''}${x.rec?`<audio controls src="${h(x.rec)}" style="height:30px;margin-top:4px;max-width:100%"></audio>`:''}</div></div>`).join('')||'<div class="xs mut" style="padding:8px 0">No calls yet — this will be the first one</div>'}</div></div></div>`}
function kcSide(c){return `<aside class="wa3r kcside"><div class="cmdg">${cmStgSel(c)}${cmOwnSel(c)}</div><div class="cmdl">Follow-up</div>${waFuSt(c)?`<div class="row nw" style="gap:6px">${waFuP(c)}<span class="sp"></span><button class="lnk" data-a="waFuDone" data-id="${c.id}">Mark done</button></div>`:`<button class="sfmt" data-a="waFuS" data-id="${c.id}">${sfi('bell',13)}Set follow-up</button>`}
 <div class="cmdl">Tags</div><div class="sftg">${(c.tags||[]).map(waTag).join('')||'<span class="xs mut">—</span>'}</div><div class="cmdl">Journey</div>${cmTimeline(c)}</aside>`}
function kcView(all){const L=kcList(all),f=S.kcf||'now',d=S.cmd&&all.find(x=>x.id===S.cmd);if(!d)S.cmd=null;
 const cnt=k=>({now:all.filter(c=>!!kcWhy(c)).length,miss:all.filter(kcMissed).length,fu:all.filter(c=>!!waFuSt(c)).length,never:all.filter(c=>kcNever(c)&&!kcClosed(c)).length,today:all.filter(c=>kcCalls(c).some(x=>x.d===TODAY)).length,all:all.length})[k];
 const mine=D.callLog.filter(x=>x.d===TODAY&&(isAdm()||x.k===S.me)),con=mine.filter(x=>x.st==='Connected').length;
 const stats=`<div class="kcstats"><div><b>${mine.filter(x=>x.dir==='out').length}</b><span>calls made today</span></div><div><b>${con}</b><span>connected</span></div><div class="${cnt('miss')?'r':''}"><b>${cnt('miss')}</b><span>missed to return</span></div><div class="${cnt('now')?'o':''}"><b>${cnt('now')}</b><span>to call now</span></div></div>`;
 const list=`<div class="wa3l kcl">${stats}<div class="kcq">${ic('search')}<input id="kcq" placeholder="Search name, number, owner…" value="${h(S.kcq||'')}" autocomplete="off"></div>
  <div class="kcchips">${[['now','📞 Call now'],['miss','Missed'],['fu','Follow-ups'],['never','Never called'],['today','Called today'],['all','All']].map(([k,l])=>`<button class="${f===k?'on':''}" data-a="kcF" data-t="${k}">${l} <span>${cnt(k)}</span></button>`).join('')}</div>
  <div class="kcfun">${CM_COL.map(x=>{const n=all.filter(c=>cmColOf(c)===x[0]).length;return `<button class="${S.kccol===x[0]?'on':''}" style="--c:${x[3]}" data-a="kcCol" data-t="${x[0]}" title="${h(x[1])}"><i></i>${h(x[1].split(/ [·&/]/)[0])} <span>${n}</span></button>`}).join('')}</div>
  <div class="kclist">${L.slice(0,cmLim('kc')).map(kcRow).join('')}${L.length>cmLim('kc')?`<button class="cmmore" data-a="cmMore" data-t="kc">Show ${Math.min(60,L.length-cmLim('kc'))} more · ${L.length-cmLim('kc')} left</button>`:''}${L.length?'<button class="kcloglink" data-a="kcLog">Open full call log ›</button>':''}${L.length?'':`<div class="wclempty"><b>${f==='now'?'Nobody waiting for a call 🎉':'Nothing here'}</b><small>${f==='now'?'Missed calls, due follow-ups and new leads show here':'Try another filter'}</small></div>`}</div></div>`;
 const mid=d?kcDesk(d):`<div class="wa3c kcemp"><div class="wclw"><div class="wclwi">${ic('phone')}</div><b>Calling desk</b><p>Pick a customer on the left. “Call now” lists who to call first: missed calls, follow-ups due today and new leads nobody has called yet.</p><button class="btn sm sec" data-a="kcLog" style="margin-top:12px">Open full call log</button></div></div>`;
 return `<div class="wa3 kc ${d?'sel':''}">${list}${d?`<div class="wa3c">${mid}</div>`:mid}${d?kcSide(d):''}</div>`}
/* hook into the CRM: Calls tab = this view; the old register = "Call log" */
{const _cv=crmView;crmView=function(){if((S.cmv||'board')!=='calls')return _cv.apply(this,arguments);if(S.kcLog)return '<button class="crmback" data-a="kcLogX">'+ic('back')+'Back to calling desk</button>'+_cv.apply(this,arguments);
 if(S.cmq)return _cv.apply(this,arguments);const all=cmList();return cmTools(all,`<button class="btn sm sec" data-a="kcLog">Call log</button>`)+kcView(all)}}
A.kcPick=e=>{S.cmd=e.dataset.id;S.kco='';S.kcnote='';S.kcdur='';S.kcfu=undefined;render()};
A.kcF=e=>{S.kcf=e.dataset.t;render()};A.kcCol=e=>{S.kccol=S.kccol===e.dataset.t?'':e.dataset.t;render()};
A.kcLog=()=>{S.kcLog=1;S.cmd=null;render()};A.kcLogX=()=>{S.kcLog=0;render()};
const kcKeep=()=>{const n=document.getElementById('kcnote'),d=document.getElementById('kcdur'),t=document.getElementById('kcfut');if(n)S.kcnote=n.value;if(d)S.kcdur=d.value;if(t)S.kcfut=t.value};
A.kcOut=e=>{kcKeep();S.kco=S.kco===e.dataset.t?'':e.dataset.t;render()};A.kcFu=e=>{kcKeep();S.kcfu=e.dataset.d;render()};
A.kcCall=e=>{const c=waGet(e.dataset.id);if(!c)return;kcKeep();cmDoCall(WACO[c.team]||'log',c.n,c.ph,c);if(isMob())try{location.href='tel:+91'+telN(c.ph).slice(-10)}catch(x){}};
A.kcSave=e=>{const c=waGet(e.dataset.id);if(!c)return;kcKeep();const o=KC_OUT.find(x=>x[0]===S.kco);if(!o)return toast('Pick how the call went');
 const note=(S.kcnote||'').trim(),dur=(S.kcdur||'').trim()||'—',stg=val('kcstg'),fu=S.kcfu??(['cb','na','busy'].includes(o[0])?addD(TODAY,1):''),fut=S.kcfut||'11:00';
 let x=kcCalls(c).find(y=>y.st==='Calling'&&y.k===S.me&&y.d===TODAY);if(!x){x={id:nid('cl'),k:S.me,co:WACO[c.team]||'log',to:c.n,ph:c.ph,dir:'out',at:nowT(),d:TODAY};D.callLog.push(x)}
 Object.assign(x,{st:o[2],out:o[0],dur,note});if(!c.to)c.to=S.me;c.at=TODAY;
 waLog(c,`Call · ${o[1]}${dur!=='—'?' · '+dur:''}${note?' — '+note.slice(0,80):''}`);
 if(note)c.ms.push({f:'note',by:S.me,t:'📞 '+o[1]+': '+note,at:nowT(),d:TODAY});
 if(stg&&stg!==c.stg)cmSetStg(c,stg);else if(c.stg==='Open'&&o[2]==='Connected'){c.stg='Contacted';waLog(c,'Stage → Contacted')}
 if(fu){const t=o[0]==='na'||o[0]==='busy'||o[0]==='off'?'Try calling '+c.n+' again':'Call '+c.n+' back';const old=c.fu&&!c.fu.done&&(D.tasks||[]).find(y=>y.id===c.fu.task);const tk=old||{id:nid('k'),by:S.me,proj:((D.projects||[])[0]||{}).id,st:'To do',pri:'Normal',type:'One-time',tags:['Follow-up','Call'],desc:`Lead: ${c.n} · +91 ${c.ph}`,check:[],lead:c.id};
  Object.assign(tk,{t,o:c.to||S.me,due:fu,tm:fut});if(!old)D.tasks.unshift(tk);c.fu={d:fu,tm:fut,t,by:S.me,o:c.to||S.me,task:tk.id};waLog(c,'Follow-up set · '+(fu===TODAY?'today':fmt(fu))+' '+fut)}
 else if(c.fu&&!c.fu.done&&o[2]==='Connected'&&['int','ni'].includes(o[0])){c.fu.done=1;const t=(D.tasks||[]).find(y=>y.id===c.fu.task);if(t)t.st='Done'}
 S.kco='';S.kcnote='';S.kcdur='';S.kcfu=undefined;save();render();toast('Call saved'+(fu?' · follow-up '+(fu===TODAY?'today':fmt(fu)):''))};
document.addEventListener('input',e=>{if(e.target.id==='kcq'){S.kcq=e.target.value;const p=e.target.selectionStart;render();const i=document.getElementById('kcq');if(i){i.focus();i.setSelectionRange(p,p)}}});
/* the Calls tab label shows how many to call now */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(S.v==='crm'){const n=cmList().filter(c=>!!kcWhy(c)).length;document.querySelectorAll('[data-a="cmV"][data-t="calls"]').forEach(b=>{let em=b.querySelector('.kcbadge');if(n){if(!em){em=document.createElement('em');em.className='kcbadge';b.appendChild(em)}em.textContent=n}else if(em)em.remove()})}}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
.wa3.kc{grid-template-columns:350px minmax(0,1fr) 330px}.wa3.kc:not(.sel){grid-template-columns:350px minmax(0,1fr)}
.kcl{display:flex;flex-direction:column;min-height:0;border-right:1px solid var(--line)}
.kcstats{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:10px 10px 4px}.kcstats>div{background:#F5F7FB;border-radius:10px;padding:6px 4px;text-align:center}.kcstats b{display:block;font-size:17px;color:#101828}.kcstats span{font-size:9.5px;color:var(--mut);line-height:1.1;display:block}.kcstats .r b{color:#C0392B}.kcstats .o b{color:#C2410C}
.kcq{display:flex;align-items:center;gap:8px;margin:6px 10px;background:#F2F4F7;border-radius:12px;padding:0 12px}.kcq svg{width:16px;height:16px;color:#667085}.kcq input{border:0;background:none;margin:0;min-height:38px;padding:0;flex:1;box-shadow:none}
.kcchips,.kcfun{display:flex;gap:5px;padding:2px 10px 6px;overflow-x:auto;scrollbar-width:none}.kcchips button,.kcfun button{flex:none;border:1px solid var(--line);background:#fff;border-radius:999px;padding:5px 10px;font:inherit;font-size:12px;font-weight:600;color:#344054;cursor:pointer}.kcchips button span,.kcfun button span{color:var(--mut);font-weight:700}
.kcchips button.on{background:#1F9D55;border-color:#1F9D55;color:#fff}.kcchips button.on span{color:#fff}
.kcfun{border-bottom:1px solid var(--line);padding-bottom:8px}.kcfun button{font-size:11.5px;padding:4px 9px}.kcfun i{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--c);margin-right:4px}.kcfun button.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 12%,#fff)}
.kclist{flex:1;overflow-y:auto;min-height:0}
.kcr{display:flex;gap:10px;width:100%;border:0;border-bottom:1px solid #F0F2F5;border-left:3px solid transparent;background:#fff;padding:10px 12px;text-align:left;font:inherit;cursor:pointer;color:var(--ink)}.kcr:hover{background:#F7F8FB}.kcr.on{background:#EEF8F2;border-left-color:#1F9D55}
.kcrb{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.kcrt{display:flex;gap:6px}.kcrt b{flex:1;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kcrt small{font-size:11px;color:var(--mut);white-space:nowrap}
.kcrm{font-size:12.5px;color:#475467;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kcrc{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px}
.kcdir{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;font-style:normal;font-size:11px;font-weight:800;margin-right:4px;background:#E8F7EE;color:#1F9D55}.kcdir.in{background:#EEF3FF;color:#24408E}.kcdir.miss{background:#FDECEC;color:#C0392B}
.kcwhy{font-size:10.5px;font-weight:800;border-radius:6px;padding:1px 6px}.kcwhy.miss{background:#FDECEC;color:#C0392B}.kcwhy.due{background:#FFF4E5;color:#B45309}.kcwhy.new{background:#EEF3FF;color:#24408E}
.kcstg{font-size:10.5px;font-weight:800;border-radius:6px;padding:1px 6px;color:var(--c);background:color-mix(in srgb,var(--c) 12%,#fff)}.kcatt{font-size:10.5px;color:var(--mut);font-weight:700}
.kcd{display:flex;flex-direction:column;min-height:0;height:100%}.kch{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid var(--line);background:#fff}
.kccall{display:inline-flex;align-items:center;gap:8px;border:0;background:linear-gradient(135deg,#1F9D55,#17B26A);color:#fff;border-radius:999px;padding:10px 20px;font:inherit;font-weight:800;font-size:15px;cursor:pointer;box-shadow:0 6px 16px rgba(31,157,85,.3)}.kccall svg{width:18px;height:18px}
.kcbody{flex:1;overflow-y:auto;padding:14px;background:#F8FAFC}
.kcban{border-radius:12px;padding:9px 12px;font-size:13px;font-weight:700;margin-bottom:10px}.kcban.miss{background:#FDECEC;color:#B42318}.kcban.due{background:#FFF4E5;color:#B45309}.kcban.new{background:#EEF3FF;color:#24408E}
.kcask{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px}.kcask small{font-size:11px;font-weight:800;color:var(--mut);text-transform:uppercase;letter-spacing:.04em}.kcask p{margin:4px 0 0;font-size:13.5px;font-style:italic}
.kclog{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px}.kclog.hot{border-color:#1F9D55;box-shadow:0 0 0 3px rgba(31,157,85,.12)}.kclh{display:flex;align-items:baseline;gap:8px;margin-bottom:8px}.kclh b{font-size:14px}
.kcouts{display:flex;flex-wrap:wrap;gap:6px}.kcouts button{border:1px solid var(--line);background:#fff;border-radius:10px;padding:7px 10px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;color:#344054}.kcouts button.on{background:var(--c);border-color:var(--c);color:#fff}
.kcf{display:flex;gap:8px;margin-top:4px}.kcf>div{flex:1}.kcf input,.kcf select{margin:0}
.kcfu{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.kcfu button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:5px 11px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}.kcfu button.on{background:#24408E;border-color:#24408E;color:#fff}.kcfu input{width:auto;margin:0;min-height:32px;padding:4px 8px}
.kcsec{font-size:11px;font-weight:800;color:var(--mut);text-transform:uppercase;letter-spacing:.05em;margin:16px 2px 8px}
.kchist{display:flex;flex-direction:column;gap:6px}.kchi{display:flex;gap:8px;background:#fff;border:1px solid #EEF1F6;border-radius:12px;padding:9px 10px}.kchi b{font-size:13px}
.kcst{font-size:10.5px;font-weight:800;border-radius:6px;padding:1px 6px;background:#F2F4F7;color:#475467}.kcst.Connected{background:#E8F7EE;color:#157F43}.kcst.Missed,.kcst.Wrongnumber{background:#FDECEC;color:#B42318}.kcst.Calling{background:#EEF3FF;color:#24408E}
.kcn{font-size:12.5px;color:#344054;margin-top:4px;border-left:3px solid #E4E7EC;padding-left:8px}
.kcside .cjh{display:none}.kcside .cjl:before{left:61px}
.kcemp{display:grid;place-items:center;background:#F8FAFC}
.kcloglink{display:block;width:100%;border:0;background:none;color:#24408E;font:inherit;font-weight:700;font-size:13px;padding:14px;cursor:pointer}html.mob .cmbar [data-a="kcLog"],html.mob [data-a="kcLog"].btn{display:none}
.kcbadge{font-style:normal;background:#C2410C;color:#fff;border-radius:999px;padding:0 6px;font-size:11px;font-weight:800;margin-left:4px}
@media(max-width:1200px){.wa3.kc{grid-template-columns:320px minmax(0,1fr)}.kcside{display:none}}
@media(max-width:820px){.wa3.kc,.wa3.kc:not(.sel){grid-template-columns:1fr;height:auto;min-height:calc(100vh - 230px)}.wa3.kc.sel .kcl{display:none}.wa3.kc:not(.sel) .kcemp{display:none}.kcbody{padding:12px}.kch .wa3bk{display:grid}.kccall{padding:10px 16px}.kclist{max-height:none}}
</style>`);
