/* ===================== Tasks · completed look + team notice, team activity, person work history =====================
   1. Completed tasks fade (greyed, green tick, title struck through) on board, list and phone cards.
   2. When a task is completed: a "✅ Task completed" message goes to that team's chat group, it is noted in the
      task chat, and whoever gave the task gets it in their 🔔 bell.
   3. Dashboard "Team activity": live feed of what moved, what got done, new tasks, updates.
   4. Person filter → "Work history" card: totals, on-time %, per project, and every task they finished (newest first). */
if(!D.tkDoneV1){D.tkDoneV1=1;(D.tasks||[]).forEach(t=>{if(t.st==='Done')t.doneMsg=1});try{save()}catch(x){}}
/* 17 Dec (Darshan got 4 alerts for one task): every open screen used to announce the same completion.
   Now only the screen of the person who marked it Done announces it; every other screen just notes it quietly. */
const TK_DONE_HERE=new Set(); /* tasks marked Done on THIS screen in this session — only this screen announces them (not your other phone/PC, not anyone else's) */
{const _ss=setSt;setSt=function(t,n){if(n==='Done'&&t&&t.st!=='Done')TK_DONE_HERE.add(t.id);return _ss.apply(this,arguments)}}
const tkDoneByMe=t=>TK_DONE_HERE.has(t.id);
function tkDoneSweep(){let ch=false;(D.tasks||[]).forEach(t=>{if(t.st==='Done'&&!t.doneMsg&&(!tkDoneByMe(t)||(D.msgs||[]).some(m=>m.tkdone===t.id))){t.doneMsg=1;t.doneAt=t.doneAt||TODAY;ch=true;return}
  if(t.st==='Done'&&!t.doneMsg){t.doneMsg=1;t.doneAt=t.doneAt||TODAY;ch=true;
  const who=[t.o,...(t.with||[])].filter(Boolean).map(nmF).join(' + ')||nmF(S.me),pj=t.pj&&tkPj(t.pj),gid=(typeof PJ2G!=='undefined'&&PJ2G[t.proj])||'pj_'+t.proj;
  D.msgs=D.msgs||[];if((D.groups||[]).some(g=>g.id===gid))D.msgs.push({id:nid('m'),g:gid,f:S.me,t:`✅ Task completed: "${t.t}" — by ${who}${pj&&!pj.gen?' · 📁 '+pj.n:''}`,at:nowT(),d:TODAY,tkdone:t.id});
  try{tkLog(t,{k:'msg',t:'✅ Task completed by '+who,to:t.by&&t.by!==S.me?[t.by]:[]})}catch(x){}}
 else if(t.st!=='Done'&&t.doneMsg){delete t.doneMsg;ch=true}});if(ch)try{save()}catch(x){}}
{const _r=render;render=function(){try{if(S.me)tkDoneSweep()}catch(x){}return _r.apply(this,arguments)}}
/* the old person bar reset the person filter on every render (web) — keep the choice */
peopleBar=function(){return ''};
/* faded look */
{const _kc=kCard;kCard=function(t){const o=_kc.apply(this,arguments);return t.st==='Done'?o.replace('class="kc"','class="kc kdone"'):o}}
{const _l=tkList;tkList=function(){let o=_l.apply(this,arguments);(D.tasks||[]).forEach(t=>{if(t.st==='Done')o=o.replace(`<tr data-a="tOpen" data-id="${t.id}"`,`<tr class="tkldone" data-a="tOpen" data-id="${t.id}"`)});return o}}
if(typeof mtkCard==='function'){const _m=mtkCard;mtkCard=function(t){const o=_m.apply(this,arguments);return t.st==='Done'?o.replace('class="mtkc"','class="mtkc mtkdone"'):o}}

/* activity feed + work history on the dashboard */
const tkAgo=l=>{const d=l.d||TODAY;return (d===TODAY?'Today':d===addD(TODAY,-1)?'Yesterday':fmt(d))+(l.at?' · '+l.at:'')};
function tkFeed(L,n){const E=[];L.forEach(t=>(t.log||[]).forEach(l=>E.push({t,l})));E.sort((a,b)=>(b.l.ts||0)-(a.l.ts||0)||String(b.l.d||'').localeCompare(String(a.l.d||'')));
 const ico=l=>l.k==='msg'?(/Task completed/.test(l.t)?'✅':'💬'):({st:'⇄',new:'＋',due:'⏰',att:'📎',desc:'✎',cc:'👤',ck:'✓',own:'➜'}[l.e]||'•');
 return E.slice(0,n||12).map(({t,l})=>`<button class="tkfd" data-a="tOpen" data-id="${t.id}"><i class="${/Task completed/.test(l.t||'')?'ok':''}">${ico(l)}</i><span><b>${h(nmF(l.by||''))}</b> ${h(l.k==='msg'&&!/Task completed/.test(l.t)?'wrote: '+String(l.t).slice(0,80):l.t||'')}<small>${h(t.t)} · ${tkAgo(l)}</small></span></button>`).join('')||'<div class="xs mut">No activity yet</div>'}
function tkHistory(k){const L=tkScope().filter(t=>t.o===k||(t.with||[]).includes(k)),done=L.filter(t=>t.st==='Done').sort((a,b)=>String(b.doneAt||b.due).localeCompare(String(a.doneAt||a.due))),open=L.filter(t=>t.st!=='Done'),late=open.filter(t=>t.due&&t.due<TODAY),
 onT=done.filter(t=>!t.doneAt||!t.due||String(t.doneAt).slice(0,10)<=t.due).length,pc=done.length?Math.round(onT/done.length*100):0;
 const byPj={};L.forEach(t=>{const p=tkPj(t.pj),key=p?p.id:'_'+t.proj;byPj[key]=byPj[key]||{n:p&&!p.gen?p.n:projN(t.proj)+(p&&p.gen?' · General':''),all:0,dn:0};byPj[key].all++;if(t.st==='Done')byPj[key].dn++});
 const days=t=>{const s=t.gv||t.start,e=String(t.doneAt||'').slice(0,10);if(!s||!e)return '';const n=Math.max(0,Math.round((new Date(e)-new Date(s))/864e5));return n?n+'d':'same day'};
 return `<div class="cdc tkhist"><div class="cdh"><span class="tkhav">${av(nm(k))}</span><span class="tkhnm"><b>${h(nmF(k))} · work history</b><small>${h((P[k]||{}).r||'')}</small></span><button class="lnk" data-a="mtkWhoGo" data-k="all" style="margin-left:auto">✕ Everyone</button></div>
 <div class="cdk tk6">${[[L.length,'Tasks','#2F6BE0'],[done.length,'Completed','#1F9D55'],[pc+'%','On time','#0B8A8A'],[open.length,'Open','#B8860B'],[late.length,'Late','#C0392B'],[Object.keys(byPj).length,'Projects','#7A2E8E']].map(([v,l,c])=>`<div style="--c:${c}"><b>${v}</b><span>${l}</span></div>`).join('')}</div>
 <div class="tkhg2"><div><div class="tkrs">By project</div>${Object.values(byPj).sort((a,b)=>b.all-a.all).map(x=>`<div class="tkhp2"><span>${h(x.n)}</span><div class="tkpg"><i style="width:${x.dn/x.all*100}%"></i></div><b>${x.dn}/${x.all}</b></div>`).join('')}</div>
 <div><div class="tkrs">Finished · newest first</div>${done.slice(0,15).map(t=>{const lt=t.due&&t.doneAt&&String(t.doneAt).slice(0,10)>t.due;return `<button class="tkdl" data-a="tOpen" data-id="${t.id}"><span class="tkdd">${fmt(String(t.doneAt||t.due).slice(0,10))}</span><span class="tkdt"><b>${h(t.t)}</b><small>${h((tkPj(t.pj)&&!tkPj(t.pj).gen?tkPj(t.pj).n:projN(t.proj)))}${days(t)?' · took '+days(t):''}</small></span><span class="tkds" style="--c:${lt?'#C0392B':'#1F9D55'}">${lt?'Late':'On time'}</span></button>`}).join('')||'<div class="xs mut" style="padding:8px 0">Nothing finished yet in this period</div>'}
 ${open.length?`<div class="tkrs">Still open · ${open.length}</div>${open.sort((a,b)=>String(a.due).localeCompare(String(b.due))).slice(0,8).map(t=>`<button class="tkdl" data-a="tOpen" data-id="${t.id}"><span class="tkdd ${t.due&&t.due<TODAY?'late':''}">${t.due?fmt(t.due):'—'}</span><span class="tkdt"><b>${h(t.t)}</b><small>${h(t.st)}</small></span></button>`).join('')}`:''}</div></div>
 <div class="tkrs">Recent activity</div><div class="tkfdl">${tkFeed(L.map(t=>({...t,log:(t.log||[]).filter(l=>l.by===k||/Task completed/.test(l.t||''))})),8)}</div></div>`}
{const _d=tkDash;tkDash=function(){let o=_d.apply(this,arguments);const feed=`<div class="cdc tkact"><div class="cdh"><b>Team activity</b><span class="xs mut" style="margin-left:auto">what's moving right now</span></div><div class="tkfdl">${tkFeed(tkScope(),12)}</div></div>`;
 const i=o.indexOf('<div class="cdc team"><div class="cdh"><b>Team scoreboard');o=i<0?o.replace(/<\/div><\/div>$/,feed+'</div></div>'):o.slice(0,i)+feed+o.slice(i);
 if(S.kw&&S.kw!=='all'&&P[S.kw])o=o.replace('<div class="cdgrid">','<div class="cdgrid">'+tkHistory(S.kw));return o}}
/* person picked on board / list → small link to the history */
{const _h=tkHeadHTML;tkHeadHTML=function(){const o=_h.apply(this,arguments);if(!S.kw||S.kw==='all'||!P[S.kw]||tkView()==='dash')return o;return o.replace('<button class="btn sm sec tkrec"',`<button class="btn sm sec tkhistb" data-a="tkV" data-t="dash" title="Work history of ${h(nmF(S.kw))}">📜 History</button><button class="btn sm sec tkrec"`)}}
document.head.insertAdjacentHTML('beforeend',`<style>
.kc.kdone,.mtkc.mtkdone{opacity:.55;filter:saturate(.35);background:#F6FBF7!important;border-left-color:#1F9D55!important}.kc.kdone:hover,.mtkc.mtkdone:active{opacity:.85;filter:none}
.kc.kdone>b,.mtkc.mtkdone .mtkc1 b{text-decoration:line-through;text-decoration-color:rgba(31,157,85,.6);color:#475467!important}.kc.kdone>b:before,.mtkc.mtkdone .mtkc1 b:before{content:'✓ ';color:#1F9D55;text-decoration:none;display:inline-block;margin-right:2px}
.tkl tr.tkldone td{opacity:.55}.tkl tr.tkldone .tkl-t b{text-decoration:line-through;text-decoration-color:rgba(31,157,85,.6)}.tkl tr.tkldone td:first-child{box-shadow:inset 3px 0 0 #1F9D55}
.cdc.tkact,.cdc.tkhist{display:block!important;grid-column:1/-1}.cdc.tkact .cdh,.cdc.tkhist .cdh{display:flex;align-items:center;gap:10px;margin-bottom:6px}
.tkfdl{display:flex;flex-direction:column}.tkfd{display:flex;gap:10px;align-items:flex-start;width:100%;border:0!important;box-shadow:none!important;border-radius:0!important;border-top:1px solid #F0F2F5;background:none;padding:8px 2px;font:inherit;text-align:left;cursor:pointer}.tkfd:first-child{border-top:0}.tkfd:hover{background:#FAFBFD}
.tkfd i{flex:none;width:26px;height:26px;border-radius:8px;background:#F2F4F7;display:grid;place-items:center;font-style:normal;font-size:13px}.tkfd i.ok{background:#E8F7EE}.tkfd span{font-size:13px;color:#344054;min-width:0}.tkfd small{display:block;font-size:11.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tkhist{border:1.5px solid #C9D6F5!important;background:linear-gradient(180deg,#F5F8FF,#fff 140px)!important}.tkhist .cdh{display:flex;align-items:center;gap:10px}.tkhnm{display:flex;flex-direction:column}.tkhnm small{font-size:12px;color:var(--mut);font-weight:500}
.tkhg2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:18px;margin-top:8px}.tkhp2{display:grid;grid-template-columns:minmax(0,1fr) 90px 38px;gap:8px;align-items:center;font-size:13px;padding:5px 0}.tkhp2 span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tkhp2 b{text-align:right;font-size:12px}
.tkhistb{background:#F5F8FF!important;border-color:#C9D6F5!important;color:#1B2A6B!important}
@media(max-width:820px){.tkhg2{grid-template-columns:1fr;gap:6px}.tkhist .cdk.tk6 small{display:none}}
</style>`);
