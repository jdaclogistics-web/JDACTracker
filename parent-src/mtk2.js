/* ===================== Phone Tasks · clean, compact, Asana-like (Darshan, 8 Dec) =====================
   One slim header: team ▾ · ⟳ · 🔔 · ⚙ — search — tabs: My work · Tasks · List · Calendar · Timeline · Insights.
   Tasks = sections by stage (tap to fold), one compact row per task: ○ tick (mark done) · title · project/subtasks ·
   due · avatar. My work = everything given to me: my tasks + my subtasks (also inside other people's tasks).
   Small round + to add a task; 🎙 Speak lives inside the new-task form, not on the screen. */
if(typeof MTKV!=='undefined'){MTKV.length=0;MTKV.push(['mine','My work'],['tasks','Tasks'],['list','List'],['cal','Calendar'],['time','Timeline'],['ins','Insights'])}
S.m2c=S.m2c||{};S.m2f=S.m2f||'open';
A.mtkV=e=>{const t=e.dataset.t;S.mtkv=t;S.mtkL=false;if(t==='cal')S.ttab='cal';else if(t==='time')S.ttab='time';else S.ttab='proj';render();scrollTo(0,0)};
const m2Can=t=>isAdm()||t.o===S.me||t.by===S.me||(t.with||[]).includes(S.me);
function m2Due(t){if(!t.due)return '<span class="m2d nd">No date</span>';const done=t.st==='Done',late=!done&&t.due<TODAY,tod=t.due===TODAY,tm=t.due===addD(TODAY,1);
 return `<span class="m2d ${late?'late':tod?'tod':''}">${tod?'Today':tm?'Tomorrow':fmt(t.due)}</span>`}
function m2Row(t){const done=t.st==='Done',can=m2Can(t),p=tkPj(t.pj),ck=t.check||[],dn=ck.filter(c=>c.d).length,W=(t.with||[]).length,sel=S.tkselOn&&(S.tksel||[]).includes(t.id);
 const meta=[p?`<span class="m2pj">📁 ${h(p.n)}</span>`:`<span class="m2tm"><i style="background:${projCol(t.proj)}"></i>${h(projN(t.proj))}</span>`,ck.length?`<span class="m2sub">☑ ${dn}/${ck.length}</span>`:'',t.pri==='High'&&!done?'<span class="m2hi">High</span>':''].join('');
 return `<div class="m2r ${done?'dn':''} ${S.tkselOn?'tksel':''} ${sel?'on':''}" data-a="tOpen" data-id="${t.id}">
 <button class="m2ck ${done?'on':''}" ${can&&!done&&!S.tkselOn?`data-a="tkGo" data-id="${t.id}" data-n="Done"`:''} aria-label="${done?'Done':'Mark done'}">${ic('check')}</button>
 <div class="m2b"><div class="m2t">${h(t.t)}</div><div class="m2m">${meta}</div></div>
 <div class="m2e">${m2Due(t)}<span class="m2av">${t.o?av(nm(t.o),'s'):''}${W?`<em>+${W}</em>`:''}</span></div></div>`}
const m2Sort=(a,b)=>{const la=a.st!=='Done'&&a.due&&a.due<TODAY,lb=b.st!=='Done'&&b.due&&b.due<TODAY;return (lb-la)||String(a.due||'9').localeCompare(String(b.due||'9'))};
function m2Sec(k,title,col,L,open){const c=S.m2c[k]===undefined?!open:S.m2c[k];
 return `<div class="m2s"><button class="m2sh" data-a="m2Fold" data-k="${h(k)}"><span class="m2ar">${c?'▸':'▾'}</span><i style="background:${col}"></i><b>${h(title)}</b><em>${L.length}</em></button>${c?'':`<div class="m2sl">${L.map(m2Row).join('')||'<div class="m2e0">Nothing here</div>'}</div>`}</div>`}
A.m2Fold=e=>{const k=e.dataset.k;const cur=S.m2c[k];S.m2c[k]=cur===undefined?true:!cur;render()};
A.m2F=e=>{S.m2f=e.dataset.k;render()};
function m2Tasks(){const pid=S.kp&&S.kp!=='all'&&!S.tkpj?S.kp:'all',ST=tkStages(pid),L=tkScope(),f=S.m2f;
 const open=L.filter(t=>t.st!=='Done'),late=open.filter(t=>t.due&&t.due<TODAY),dn=L.filter(t=>t.st==='Done');
 const seg=`<div class="m2seg">${[['open','Open',open.length],['late','Late',late.length],['done','Done',dn.length]].map(([k,l,n])=>`<button class="${f===k?'on':''} ${k==='late'&&n?'bad':''}" data-a="m2F" data-k="${k}">${l} <b>${n}</b></button>`).join('')}</div>`;
 let body='';
 if(f==='late')body=m2Sec('late','Late','#D92D20',late.slice().sort(m2Sort),true);
 else if(f==='done')body=m2Sec('done','Completed','#1F9D55',dn.slice().sort((a,b)=>String(b.due||'').localeCompare(String(a.due||''))),true);
 else body=ST.filter(s=>s.st!=='Done'&&!/done|complete/i.test(s.n)).map(s=>{const T=open.filter(t=>tkStageOf(t,ST).k===s.k).sort(m2Sort);return T.length?m2Sec('st_'+s.k,s.n,s.c,T,true):''}).join('')||'<div class="m2e0 big">No open tasks here 🎉</div>';
 return seg+body}
/* ---- My work ---- */
function m2Mine(){const who=S.mw&&S.mw.who||S.me,f=(S.mw&&S.mw.f)||'open';let d;try{d=mwData(who)}catch(x){d={tasks:[],subs:[]}}
 const wk=addD(TODAY,6),pass=due=>f==='late'?due&&due<TODAY:f==='today'?due===TODAY:f==='week'?due&&due>=TODAY&&due<=wk:true;
 const T=d.tasks.filter(t=>pass(t.due)).sort(m2Sort),SB=d.subs.filter(x=>pass(x.due)).sort((a,b)=>String(a.due||'9').localeCompare(String(b.due||'9')));
 const all=[...d.tasks.map(t=>t.due),...d.subs.map(x=>x.due)],n=k=>all.filter(x=>k==='late'?x&&x<TODAY:k==='today'?x===TODAY:k==='week'?x&&x>=TODAY&&x<=wk:true).length;
 const ppl=isAdm()&&typeof tkStaffKeys==='function'?tkStaffKeys().sort((a,b)=>nmF(a).localeCompare(nmF(b))):[];
 const sub=x=>{const late=x.due&&x.due<TODAY;return `<div class="m2r m2sr" data-a="tOpen" data-id="${x.t.id}"><input type="checkbox" class="m2cb" data-ch="tck" data-id="${x.t.id}" data-i="${x.i}" onclick="event.stopPropagation()" aria-label="Done">
  <div class="m2b"><div class="m2t">${h(String(x.c.t||''))}</div><div class="m2m"><span class="m2in">in ${h(String(x.t.t||'').slice(0,60))}</span></div></div>
  <div class="m2e"><span class="m2d ${late?'late':x.due===TODAY?'tod':x.due?'':'nd'}">${x.due?(x.due===TODAY?'Today':fmt(x.due)):'No date'}</span></div></div>`};
 const hr=new Date().getHours(),hi=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening',dueN=n('late')+n('today');
 return `<div class="m2mine"><div class="m2hero"><div class="m2hi">${who===S.me?hi+', '+h(String(nmF(S.me)).split(' ')[0]):'Viewing'}</div>
 ${ppl.length?mwPickBtn(who,ppl):`<div class="m2ht">My work</div>`}
 <div class="m2hs">${dueN?`<b>${dueN}</b> need${dueN>1?'':'s'} attention today`:'Nothing due today ✨'} · ${d.tasks.length} tasks · ${d.subs.length} subtasks</div></div>
 <div class="m2kp">${[['late','Overdue'],['today','Today'],['week','Next 7 days'],['open','All open']].map(([k,l])=>`<button class="${f===k?'on':''} ${k==='late'&&n('late')?'bad':''}" data-a="mwF" data-k="${k}"><b>${n(k)}</b><span>${l}</span></button>`).join('')}</div>
 ${m2Sec('mw_t','Tasks','#24408E',T,true)}
 <div class="m2s"><button class="m2sh" data-a="m2Fold" data-k="mw_s"><span class="m2ar">${S.m2c.mw_s?'▸':'▾'}</span><i style="background:#7A2E8E"></i><b>Subtasks</b><em>${SB.length}</em></button>${S.m2c.mw_s?'':`<div class="m2sl">${SB.map(sub).join('')||'<div class="m2e0">No subtasks</div>'}</div>`}</div></div>`}
/* ---- header ---- */
mtkHead=function(){const PR=myProjects(),cur=PR.find(p=>p.id===S.kp),v=mtkView(),b=tkBellN(),pj=tkPj(S.tkpj),dOn=!!tkdRange(),who=S.kw&&S.kw!=='all'?S.kw:'';
 const open=tkOpenL(tkScope()).length;
 return `<div class="m2hd"><div class="m2h1"><button class="m2team" data-a="tkPick2"><i style="background:${projCol(cur?cur.id:'all')}"></i><b>${h(cur?cur.n:'All teams')}</b><span>▾</span></button>
 <button class="m2ib" data-a="appSync" aria-label="Sync">⟳</button><button class="m2ib ${b.late?'hot':''}" data-a="tkBell" aria-label="Notifications">${sfi('bell',19)}${b.n?`<i>${b.n>99?'99+':b.n}</i>`:''}</button>${isAdm()?`<button class="m2ib" data-a="tkMenu" aria-label="Settings">⚙</button>`:''}</div>
 <div class="m2qr"><div class="m2q">${ic('search')}<input id="tkq" placeholder="Search…" value="${h(S.tkq||'')}" autocomplete="off"></div>
 <div class="m2vw"><button class="m2vb" data-a="m2VPick" aria-haspopup="true">${M2VI[v]||'📋'} <b>${h((MTKV.find(x=>x[0]===v)||[0,'View'])[1])}</b> ▾</button><div class="m2vm" hidden>${MTKV.map(([k,l])=>`<button class="${v===k?'on':''}" data-a="mtkV" data-t="${k}"><span>${M2VI[k]||'•'}</span>${l}${k==='tasks'?` <em>${open}</em>`:''}</button>`).join('')}</div></div></div>
 ${v==='mine'?'':`<div class="m2fl"><button class="${pj?'on':''}" data-a="tkPj">📁 ${pj?h(pj.n):'Projects'}</button>${pj?'<button class="x" data-a="tkPjGo" data-t="" aria-label="Clear project">✕</button>':''}
 <button class="${dOn?'on':''}" data-a="tkDt">📅 ${h(tkdLabel())}</button>${dOn?'<button class="x" data-a="tkDtClear" aria-label="All time">✕</button>':''}
 ${isAdm()?`<button class="${who?'on':''}" data-a="mtkWho">👤 ${who?h(nmF(who)):'Everyone'}</button>${who?'<button class="x" data-a="mtkWhoGo" data-k="all" aria-label="Everyone">✕</button>':''}`:''}
 <button class="${S.tkselOn?'on':''}" data-a="tkSelT">☑ ${S.tkselOn?'Selecting':'Select'}</button></div>`}</div>`};
/* ---- the page ---- */
{const _v=V.tasks;V.tasks=function(){if(!(typeof isMob==='function'&&isMob()))return _v.apply(this,arguments);const v=mtkView();
 if(!['mine','tasks','list'].includes(v)){const o=_v.apply(this,arguments);return o.replace(/<button class="mtkfab"[\s\S]*?<\/button>/,'')+m2Fab()}
 let body='';try{body=v==='mine'?m2Mine():v==='list'?tkMList():m2Tasks()}catch(err){console.error('tasks',err);body=`<div class="m2e0 big">Could not load: ${h(String(err&&err.message||err))}</div>`}
 const bar=typeof tkSelBar==='function'?tkSelBar():'';
 return `<div class="mtk m2" data-v="${v}">${mtkHead()}${body}</div>${bar}${m2Fab()}`}}
const m2Fab=()=>`<button class="m2fab" data-a="tNew" aria-label="Add task">${ic('plus')}</button>`;
/* 🎙 lives inside the new-task form */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(typeof isMob==='function'&&isMob()&&S.v==='tasks')document.querySelectorAll('.vt-fab,[data-a="vtOpen"]:not(.m2spk)').forEach(x=>{if(!x.closest('.sheet'))x.remove()})}catch(x){}return o}}
new MutationObserver(()=>{const nt=document.querySelector('.sheet #nt');if(!nt||document.querySelector('.sheet .m2spk')||typeof A.vtOpen!=='function')return;
 nt.insertAdjacentHTML('beforebegin','<button type="button" class="m2spk" data-a="vtOpen">🎙 Speak the task instead</button>')}).observe(document.body,{childList:true,subtree:true});
document.head.insertAdjacentHTML('beforeend',`<style>
@media (max-width:760px){
.mtk.m2{padding-bottom:110px}
.m2hd{position:sticky;top:0;z-index:30;background:var(--bg,#F2F4F7);padding:6px 0 6px;margin:-4px 0 4px}
.m2h1{display:flex;align-items:center;gap:6px}
.m2team{flex:1;min-width:0;display:flex;align-items:center;gap:8px;height:40px;border:1px solid var(--line);background:#fff;border-radius:12px;padding:0 12px;font:inherit;cursor:pointer}
.m2team i{width:10px;height:10px;border-radius:50%;flex:none}.m2team b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.m2team span{margin-left:auto;color:#98A2B3;font-size:11px}
.m2ib{position:relative;width:40px;height:40px;flex:none;border:1px solid var(--line);background:#fff;border-radius:12px;font-size:18px;color:#24408E;display:grid;place-items:center;cursor:pointer}
.m2ib i{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;border-radius:9px;background:#D92D20;color:#fff;font:700 10.5px/18px Inter,sans-serif;font-style:normal;padding:0 4px}
.m2q{display:flex;align-items:center;gap:8px;height:38px;margin-top:6px;border:1px solid var(--line);background:#fff;border-radius:12px;padding:0 12px;color:#98A2B3}.m2q input{flex:1;border:0;outline:0;font:inherit;font-size:14.5px;background:none;min-width:0}
.m2tabs{display:flex;gap:2px;margin-top:8px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid var(--line)}.m2tabs::-webkit-scrollbar{display:none}
.m2tabs button{flex:none;border:0;background:none;font:inherit;font-size:14px;font-weight:600;color:#667085;padding:8px 10px;border-bottom:2px solid transparent;margin-bottom:-1px;cursor:pointer;white-space:nowrap}
.m2tabs button.on{color:#24408E;border-bottom-color:#24408E}.m2tabs em{font-style:normal;font-size:11px;background:#EEF2FF;color:#24408E;border-radius:9px;padding:1px 6px;margin-left:2px}
.m2fl{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-top:8px}.m2fl::-webkit-scrollbar{display:none}
.m2fl button{flex:none;height:30px;border:1px solid var(--line);background:#fff;border-radius:999px;padding:0 11px;font:inherit;font-size:12.5px;font-weight:600;color:#344054;white-space:nowrap;cursor:pointer}
.m2fl button.on{background:#EEF3FF;border-color:#24408E;color:#1B2A6B}.m2fl button.x{width:30px;padding:0;color:#667085}
.m2seg{display:flex;background:#E9EDF3;border-radius:10px;padding:3px;margin:6px 0 10px}.m2seg button{flex:1;border:0;background:none;border-radius:8px;height:30px;font:inherit;font-size:13px;font-weight:600;color:#475467;cursor:pointer}
.m2seg button.on{background:#fff;color:#101828;box-shadow:0 1px 3px rgba(16,24,40,.12)}.m2seg button.bad b{color:#D92D20}.m2seg b{font-weight:700;color:#98A2B3;margin-left:2px}.m2seg .on b{color:#24408E}
.m2s{margin-bottom:10px}.m2sh{display:flex;align-items:center;gap:7px;width:100%;border:0;background:none;font:inherit;padding:6px 2px;cursor:pointer;text-align:left}
.m2sh .m2ar{width:12px;color:#98A2B3;font-size:11px}.m2sh i{width:8px;height:8px;border-radius:50%}.m2sh b{font-size:13.5px;color:#101828}.m2sh em{font-style:normal;font-size:12px;color:#98A2B3;font-weight:600}
.m2sl{background:#fff;border:1px solid var(--line);border-radius:14px;overflow:hidden}
.m2r{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid #F2F4F7;cursor:pointer;min-height:56px}.m2r:last-child{border-bottom:0}.m2r:active{background:#F8FAFC}
.m2r.tksel.on{background:#EEF3FF}
.m2ck{flex:none;width:24px;height:24px;border-radius:50%;border:1.6px solid #C2C9D6;background:#fff;color:transparent;display:grid;place-items:center;padding:0;cursor:pointer}
.m2ck .ico{width:14px;height:14px}.m2ck:active{border-color:#1F9D55;color:#1F9D55}.m2ck.on{background:#1F9D55;border-color:#1F9D55;color:#fff}
.m2b{flex:1;min-width:0}.m2t{font-size:14.5px;font-weight:600;color:#101828;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.m2r.dn .m2t{color:#98A2B3;text-decoration:line-through}
.m2m{display:flex;flex-wrap:wrap;gap:4px 8px;margin-top:3px;font-size:11.5px;color:#667085}.m2m span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.m2tm{display:inline-flex;align-items:center;gap:4px}.m2tm i{width:6px;height:6px;border-radius:50%}.m2pj{color:#24408E;font-weight:600}.m2hi{color:#C2410C;font-weight:700}.m2in{color:#667085}
.m2e{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:4px}
.m2d{font-size:12px;font-weight:600;color:#475467;white-space:nowrap}.m2d.late{color:#D92D20}.m2d.tod{color:#B54708}.m2d.nd{color:#98A2B3;font-weight:500}
.m2av{display:flex;align-items:center;gap:2px}.m2av .av{width:22px;height:22px;font-size:9.5px}.m2av em{font-style:normal;font-size:10.5px;color:#667085;font-weight:600}
.m2e0{padding:14px;text-align:center;color:#98A2B3;font-size:13px}.m2e0.big{padding:40px 10px;font-size:14px}
.m2kp{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0 12px}.m2kp button{border:1px solid var(--line);background:#fff;border-radius:12px;padding:8px 4px;font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:1px}
.m2kp b{font-size:19px;color:#101828}.m2kp span{font-size:10.5px;color:#667085;font-weight:600;text-align:center;line-height:1.2}.m2kp .on{border-color:#24408E;background:#EEF3FF}.m2kp .bad b{color:#D92D20}
.m2who{width:100%;height:38px;border:1px solid var(--line);border-radius:12px;padding:0 10px;font:inherit;font-weight:600;margin-top:4px;background:#fff}
.m2cb{flex:none;width:20px;height:20px;margin:0 2px;accent-color:#1F9D55}
.m2fab{position:fixed;right:16px;bottom:calc(92px + env(safe-area-inset-bottom));z-index:40;width:54px;height:54px;border-radius:50%;border:0;background:#24408E;color:#fff;display:grid;place-items:center;box-shadow:0 8px 20px rgba(36,64,142,.35);cursor:pointer}
.m2fab .ico{width:24px;height:24px;stroke-width:2.4}
.mtkfab,.vt-fab{display:none!important}
.m2spk{width:100%;border:1px dashed #C4B5FD;background:#F7F4FF;color:#5B21B6;border-radius:12px;padding:9px;font:inherit;font-size:13.5px;font-weight:700;margin-bottom:10px;cursor:pointer}
}
</style>`);
/* phone Tasks has ⟳ in its header → hide the floating ↻ there (it covered the list) */
{const tog=()=>document.body.classList.toggle('m2on',!!(typeof isMob==='function'&&isMob()&&S.v==='tasks'));const _r=render;render=function(){const o=_r.apply(this,arguments);try{tog()}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend','<style>body.m2on .ptrb{display:none!important}</style>');
/* Home "My day" → Tasks › My work */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a="go"][data-v="tasks"]');if(!b||!(typeof isMob==='function'&&isMob()))return;if(/my day|my work/i.test(b.textContent||'')){S.mtkv='mine';S.ttab='proj'}},true);

/* views as one button next to a shorter search (like Notifications / Settings) */
const M2VI={mine:'✅',tasks:'📋',list:'☰',cal:'📅',time:'⏱',ins:'📊'};
A.m2VPick=e=>{const m=e.closest('.m2vw').querySelector('.m2vm');m.hidden=!m.hidden};
document.addEventListener('click',e=>{const m=document.querySelector('.m2vm:not([hidden])');if(m&&!e.target.closest('.m2vb'))setTimeout(()=>{m.hidden=true},0)},true);
document.head.insertAdjacentHTML('beforeend',`<style>
.m2qr{display:flex;gap:8px;align-items:center}.m2qr .m2q{flex:1;min-width:0}
.m2vw{position:relative;flex:none}.m2vb{display:flex;align-items:center;gap:6px;height:40px;padding:0 12px;border-radius:12px;border:1px solid #DDE3F0;background:#24408E;color:#fff;font:inherit;font-size:14px;cursor:pointer;white-space:nowrap}.m2vb b{font-weight:700}
.m2vm{position:absolute;right:0;top:calc(100% + 6px);z-index:80;min-width:200px;background:#fff;border-radius:14px;box-shadow:0 18px 40px -12px rgba(16,24,40,.4);border:1px solid #E6E9F0;padding:6px}
.m2vm button{display:flex;align-items:center;gap:10px;width:100%;padding:11px 12px;border:0;background:none;border-radius:10px;font:inherit;font-size:15px;font-weight:600;color:#101828;text-align:left}.m2vm button.on{background:#EEF2FF;color:#24408E}.m2vm button span{width:22px;text-align:center}
.m2vm em{margin-left:auto;font-style:normal;font-size:11px;background:#EEF2FF;color:#24408E;border-radius:9px;padding:1px 7px}
</style>`);

/* My work (phone) — soft luxury look: midnight → plum banner with champagne accents, pastel tiles */
document.head.insertAdjacentHTML('beforeend',`<style>
.m2mine .m2hero{background:linear-gradient(135deg,#1F2A4D 0%,#3B2F5C 60%,#5B3F6E 100%);border-radius:18px;padding:16px 16px 14px;color:#F4EBDD;margin:4px 0 12px;position:relative;overflow:hidden;box-shadow:0 14px 28px -18px rgba(31,42,77,.8)}
.m2mine .m2hero:after{content:'';position:absolute;right:-40px;top:-50px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(212,175,122,.35),transparent 70%)}
.m2hi{font-size:12.5px;letter-spacing:.3px;color:#D9C29B;font-weight:600}.m2ht{font-size:22px;font-weight:800;margin:2px 0}
.m2hero .m2who{position:relative;z-index:1;margin:6px 0 4px;width:100%;background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(217,194,155,.45);border-radius:12px;padding:9px 12px;font:inherit;font-size:16px;font-weight:700;appearance:auto}.m2hero .m2who option{color:#101828}
.m2hs{font-size:13px;opacity:.92;margin-top:4px}.m2hs b{color:#E9C98F;font-size:15px}
.m2mine .m2kp{display:grid!important;grid-template-columns:repeat(4,1fr);gap:8px}
.m2mine .m2kp button{border-radius:14px!important;border:1px solid transparent!important;padding:10px 4px!important;display:flex;flex-direction:column;align-items:center;gap:2px}
.m2mine .m2kp button b{font-size:22px!important}
.m2mine .m2kp button:nth-child(1){background:#FBEFEF!important;color:#9B3D46!important}
.m2mine .m2kp button:nth-child(2){background:#FBF4E6!important;color:#8C6A2B!important}
.m2mine .m2kp button:nth-child(3){background:#ECF3EF!important;color:#3F6B57!important}
.m2mine .m2kp button:nth-child(4){background:#EFEDF7!important;color:#4F4485!important}
.m2mine .m2kp button.on{border-color:currentColor!important;box-shadow:0 8px 18px -10px currentColor}
.m2mine .m2kp button span{font-size:11.5px;font-weight:700;opacity:.85}
.m2mine .m2s{border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 4px 14px -10px rgba(31,42,77,.4)}
.m2mine .m2sh{background:linear-gradient(90deg,#F6F1EA,#fff)!important}
</style>`);
