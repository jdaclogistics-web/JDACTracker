/* ===== Dashboard v7 (16 Dec 2026, Darshan) — one compact home for admins and for every employee =====
   Admin (Darshan / Nameera / HR): Today strip · Needs you · Companies · Team at a glance · Leads by CRM · Milestones.
   Employee: Today strip · My tasks (late + today) · My leads to call · My week + my targets.
   Search, Accounts (Snehal) and partner logins keep their own screens. */
const D7={};
const d7Open=t=>t.st!=='Done'&&!t.del&&!t.deleted;
const d7Late=t=>d7Open(t)&&t.due&&t.due<TODAY;
const d7DoneOn=(t,d)=>t.st==='Done'&&String(t.doneAt||t.closedAt||'').slice(0,10)===d;
const d7Week=()=>{const x=new Date(TODAY+'T12:00:00');x.setDate(x.getDate()-((x.getDay()+6)%7));return x.toISOString().slice(0,10)};
const d7Pct=(v,g)=>g?Math.max(0,Math.min(100,Math.round((+v||0)/g*100))):0;
const d7Tile=(n,l,cls,a)=>`<${a?'button':'div'} class="d7t ${cls||''}" ${a||''}><b>${n}</b><span>${l}</span></${a?'button':'div'}>`;
const d7Leads=()=>(D.wa||[]).filter(c=>c&&(c.metaId||c.stg));
const d7Fk=c=>{try{return typeof crmFkOf==='function'?crmFkOf(c):(c.co||'log')}catch(x){return c.co||'log'}};
const d7CrmName=fk=>{const [co,sg]=String(fk).split(':');try{if(sg&&typeof SEG_NM!=='undefined'&&SEG_NM[co]&&SEG_NM[co][sg])return SEG_NM[co][sg][0]}catch(x){}try{return cmInfo(co)[1]}catch(x){return (CO[co]||{n:co}).n}};
const d7Bucket=s=>{s=String(s||'');if(/^new|^open/i.test(s))return 'n';if(/lost|irrelevant|not interested|junk/i.test(s))return 'l';if(/book|won|order placed|active|onboard|sign|paid|deliver|placed|done|partner/i.test(s))return 'w';return 'p'};
const d7Greet=()=>{const hr=new Date().getHours();return hr<12?'Good morning':hr<17?'Good afternoon':'Good evening'};
const d7Head=()=>`<div class="d7h"><div><div class="d7g">${d7Greet()}</div><h1>${h(nmF(S.me))}</h1></div><div class="d7d">${new Date(TODAY+'T12:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short'})}</div></div>
 <div class="search dsearch d7s"><span aria-hidden="true">${ic('search')}</span><label class="sr" for="q">Search</label><input id="q" data-in="q" value="${h(S.q||'')}" placeholder="Search tasks, leads, people…"></div>`;

/* ---------------- admin ---------------- */
function d7Admin(){
 const T=(D.tasks||[]).filter(t=>!t.del&&!t.deleted),open=T.filter(d7Open),late=open.filter(d7Late),dueT=open.filter(t=>t.due===TODAY),doneT=T.filter(t=>d7DoneOn(t,TODAY));
 const L=d7Leads(),newT=L.filter(c=>String(c.created||c.at||'').slice(0,10)===TODAY),unas=L.filter(c=>!c.to&&d7Bucket(c.stg)==='n');
 const A_=D.att||[],inN=A_.filter(a=>['In','Late'].includes(a.st)).length;
 const strip=`<div class="d7strip">${d7Tile(dueT.length,'tasks due today','',`data-a="d7Go" data-v="tasks"`)}${d7Tile(late.length,'overdue',late.length?'bad':'',`data-a="d7Go" data-v="tasks" data-f="late"`)}${d7Tile(doneT.length,'done today','good')}${d7Tile(newT.length,'new leads today','',`data-a="d7Go" data-v="crm"`)}${A_.length?d7Tile(`${inN}<small>/${A_.length}</small>`,'people in','',`data-a="d7Go" data-v="people"`):''}</div>`;
 let N=[];try{N=needs().map((x,i)=>[...x,i]).filter(x=>x[1]>0&&allowed(x[0]))}catch(x){}
 if(unas.length)N.push(['crm',unas.length,'new leads not assigned','c3',null,'crm']);
 const need=`<div class="d7sec"><h2>Needs you</h2>${N.length?`<div class="d7need">${N.map(x=>x[5]==='crm'?`<button class="d7n" data-a="d7Go" data-v="crm"><b>${x[1]}</b><span>${h(x[2])}</span></button>`:`<button class="d7n ${x[3]}" data-a="need" data-i="${x[5]}"><b>${x[1]}</b><span>${h(x[2])}</span></button>`).join('')}</div>`:`<div class="d7ok">✓ All clear — nothing waiting for you</div>`}</div>`;
 const cos=(typeof COK!=='undefined'?COK:Object.keys(CO)).filter(k=>CO[k]);
 const coCard=k=>{const ot=open.filter(t=>t.co===k),lt=ot.filter(d7Late),tg=(D.targets||[]).filter(t=>t.co===k),pc=tg.length?Math.round(tg.reduce((a,t)=>a+d7Pct(t.v,t.goal),0)/tg.length):null,ld=L.filter(c=>d7Fk(c).split(':')[0]===k),ldT=ld.filter(c=>String(c.created||c.at||'').slice(0,10)===TODAY).length;
  return `<button class="d7co" data-a="d7Co" data-k="${k}" style="--cc:${CO[k].c||'#0B1F3A'}"><div class="d7cot"><b>${h(coShort(k))}</b>${lt.length?`<span class="d7red">${lt.length} late</span>`:''}</div>
  <div class="d7com"><span><b>${ot.length}</b> open tasks</span><span><b>${ld.length}</b> leads${ldT?` · +${ldT} today`:''}</span></div>
  ${pc!=null?`<div class="d7bar"><i style="width:${pc}%"></i></div><small>${pc}% of today's targets</small>`:'<small class="mut">No targets set</small>'}</button>`};
 const coSec=`<div class="d7sec"><h2>Companies</h2><div class="d7cos">${cos.map(coCard).join('')}</div></div>`;
 const ppl=[...new Set([...STAFF,...open.map(t=>t.o)])].filter(k=>k&&P[k]&&!['darshan','nameera'].includes(k)&&P[k].kind!=='partner'&&P[k].kind!=='ext'&&!(typeof isGone==='function'&&isGone(k)));
 const R=ppl.map(k=>{const mine=T.filter(t=>t.o===k),o=mine.filter(d7Open),a=A_.find(x=>x.k===k);return {k,o:o.length,l:o.filter(d7Late).length,d:mine.filter(t=>d7DoneOn(t,TODAY)).length,st:a?a.st:''}}).filter(r=>r.o||r.d||r.st).sort((a,b)=>b.l-a.l||b.o-a.o);
 const RL=D7.all?R:R.slice(0,8);
 const team=`<div class="d7sec"><h2>Team at a glance</h2><p class="d7tx">Each person's tasks: <b>Open</b> = not finished yet · <b>Late</b> = past the due date · <b>Done</b> = finished today. Tap a name to see their tasks.</p><div class="d7team"><div class="d7p d7ph" aria-hidden="true"><span></span><span>Person</span><span>Open</span><span>Late</span><span>Done</span></div>${RL.map(r=>`<button class="d7p" data-a="person" data-k="${r.k}">${av(nm(r.k))}<span class="d7pn"><b>${h(nmF(r.k))}</b><small>${h((P[r.k]||{}).team||'')}${r.st?` · <i class="d7st ${/In|Late/.test(r.st)?'in':''}">${h(r.st)}</i>`:''}</small></span><span class="d7pc" title="${r.o} open tasks (not finished)">${r.o}</span><span class="d7pc ${r.l?'bad':''}" title="${r.l} late (past due date)">${r.l}</span><span class="d7pc good" title="${r.d} done today">${r.d}</span></button>`).join('')||'<div class="d7ok">No open work</div>'}</div>${R.length>8?`<button class="lnk d7more" data-a="d7All">${D7.all?'Show less':'Show all '+R.length}</button>`:''}</div>`;
 const by={};L.forEach(c=>{const fk=d7Fk(c);(by[fk]=by[fk]||[]).push(c)});
 const crm=Object.keys(by).length?`<div class="d7sec"><h2>Leads by CRM</h2>${Object.entries(by).sort((a,b)=>b[1].length-a[1].length).map(([fk,X])=>{const c={n:0,p:0,w:0,l:0};X.forEach(x=>c[d7Bucket(x.stg)]++);const tot=X.length,seg=(k,cl,l)=>c[k]?`<i class="${cl}" style="flex:${c[k]}" title="${l}: ${c[k]}"></i>`:'';
  return `<button class="d7crm" data-a="d7Go" data-v="crm" data-fk="${h(fk)}"><div class="d7crmt"><b>${h(d7CrmName(fk))}</b><span>${tot} leads</span></div><div class="d7fun">${seg('n','fn','New')}${seg('p','fp','Working')}${seg('w','fw','Won')}${seg('l','fl','Lost')}</div><div class="d7leg"><span><i class="fn"></i>New ${c.n}</span><span><i class="fp"></i>Working ${c.p}</span><span><i class="fw"></i>Won ${c.w}</span><span><i class="fl"></i>Lost ${c.l}</span></div></button>`}).join('')}</div>`:'';
 let ms='';try{ms=`<div class="d7sec d7ms">${milestone()}</div>`}catch(x){}
 return `<div class="d7">${d7Head()}${strip}${need}<div class="d7two">${coSec}${team}</div>${crm}${ms}</div>`}

/* ---------------- employee ---------------- */
function d7Staff(){
 const me=S.me,T=(D.tasks||[]).filter(t=>!t.del&&!t.deleted&&(typeof tkInvolved==='function'?tkInvolved(t,me):(t.o===me||(t.with||[]).includes(me)))),open=T.filter(d7Open),late=open.filter(d7Late),dueT=open.filter(t=>t.due===TODAY),wk=d7Week(),doneT=T.filter(t=>d7DoneOn(t,TODAY)),doneW=T.filter(t=>t.st==='Done'&&String(t.doneAt||t.closedAt||'').slice(0,10)>=wk);
 const myL=(D.wa||[]).filter(c=>c.to===me),call=myL.filter(c=>d7Bucket(c.stg)==='n'||(c.fu&&!c.fu.done&&c.fu.d<=TODAY));
 const tg=(D.targets||[]).filter(t=>t.who===me);
 const strip=`<div class="d7strip">${d7Tile(dueT.length,'due today','',`data-a="d7Go" data-v="tasks"`)}${d7Tile(late.length,'overdue',late.length?'bad':'',`data-a="d7Go" data-v="tasks" data-f="late"`)}${d7Tile(doneT.length,'done today','good')}${myL.length?d7Tile(call.length,'leads to call','',`data-a="d7Go" data-v="crm"`):''}${tg[0]?d7Tile(`${+tg[0].v||0}<small>/${tg[0].goal}</small>`,h(tg[0].unit||'target')+' '+(tg[0].per==='week'?'this week':'today')):''}</div>`;
 const rows=[...late.sort((a,b)=>String(a.due).localeCompare(String(b.due))),...dueT].slice(0,8);
 const tasks=`<div class="d7sec"><h2>My tasks <button class="lnk" data-a="d7Go" data-v="tasks">All tasks →</button></h2>${rows.length?`<div class="d7list">${rows.map(t=>`<button class="d7r" data-a="tOpen" data-id="${t.id}"><span class="d7dot ${d7Late(t)?'bad':''}"></span><span class="d7rt"><b>${h(t.t||'')}</b><small>${d7Late(t)?'Late · was due '+fmt(t.due):'Due today'}${t.o!==me&&t.o?' · '+h(nmF(t.o)):''}</small></span><span class="d7st2">${h(t.st||'')}</span></button>`).join('')}</div>`:`<div class="d7ok">✓ Nothing late or due today${open.length?` · ${open.length} open later`:''}</div>`}</div>`;
 const leads=myL.length?`<div class="d7sec"><h2>My leads to call <button class="lnk" data-a="d7Go" data-v="crm">Open CRM →</button></h2>${call.length?`<div class="d7list">${call.slice(0,5).map(c=>`<button class="d7r" data-a="d7Go" data-v="crm"><span class="d7dot"></span><span class="d7rt"><b>${h(c.n||'')}</b><small>${h(c.ph||'')}${c.fu&&c.fu.d<=TODAY?' · follow-up due':' · new lead'}</small></span></button>`).join('')}</div>`:'<div class="d7ok">✓ All your leads are called</div>'}</div>`:'';
 const week=`<div class="d7sec"><h2>My week</h2><div class="d7wk"><div><b>${doneW.length}</b><span>tasks done this week</span></div><div><b>${open.length}</b><span>open tasks</span></div></div>${tg.map(t=>{const p=d7Pct(t.v,t.goal);return `<div class="d7tg"><div class="d7tgt"><b>${h(t.l)}</b><span>${+t.v||0}/${t.goal} ${h(t.unit||'')} · per ${h(t.per||'day')}</span></div><div class="d7bar"><i style="width:${p}%"></i></div></div>`}).join('')}</div>`;
 return `<div class="d7">${d7Head()}${strip}<div class="d7two">${tasks}${leads||week}</div>${leads?week:''}</div>`}

/* ---------------- wiring ---------------- */
{const _h7=V.home;V.home=function(){
 try{if(S.q||(typeof isZen==='function'&&isZen())||K()==='acc'||K()==='partner')return _h7.apply(this,arguments);
  const top=(typeof isTop==='function'&&isTop())||isAdm();return top?d7Admin():d7Staff()}catch(x){console.warn('dash7',x);return _h7.apply(this,arguments)}}}
A.d7Go=e=>{const v=e.dataset.v;if(v==='tasks'){S.v='tasks';if(e.dataset.f==='late')S.tf='late'}else if(v==='crm'){S.v='crm';const fk=e.dataset.fk;if(fk){const [co,sg]=fk.split(':');S.cmco=co;if(sg)S.cmseg=sg}}else S.v=v;render();try{window.scrollTo(0,0)}catch(x){}};
A.d7Co=e=>{S.co=e.dataset.k;S.v='co';S.tab=null;render();try{window.scrollTo(0,0)}catch(x){}};
A.d7All=()=>{D7.all=!D7.all;render()};
document.head.insertAdjacentHTML('beforeend',`<style>
.d7{max-width:1180px;margin:0 auto;padding-bottom:20px}
.d7h{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin:4px 0 12px}.d7g{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--o2,#C2410C)}.d7h h1{margin:2px 0 0;font-size:26px;line-height:1.15}.d7d{font-size:13px;font-weight:600;color:#667085;white-space:nowrap}
.d7s{margin:0 0 14px!important}
.d7strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:16px}
.d7t{background:linear-gradient(135deg,#0B1F3A,#1E3A8A);color:#fff;border:0;border-radius:16px;padding:14px 16px;text-align:left;display:flex;flex-direction:column;gap:2px;cursor:pointer;font:inherit;box-shadow:0 6px 18px rgba(11,31,58,.18)}
.d7t:not(button){cursor:default}.d7t b{font-size:28px;font-weight:800;line-height:1.1}.d7t b small{font-size:15px;opacity:.7}.d7t span{font-size:12.5px;opacity:.85}
.d7t.bad{background:linear-gradient(135deg,#7F1D1D,#C0392B)}.d7t.good{background:linear-gradient(135deg,#065F46,#1F9D55)}
.d7sec{background:var(--card,#fff);border:1px solid var(--line,#E4E7EC);border-radius:18px;padding:14px 16px;margin-bottom:14px}
.d7sec h2{font-size:16px;margin:0 0 10px;display:flex;align-items:center;gap:8px}.d7sec h2 .mut{font-size:12px;font-weight:500}.d7sec h2 .lnk{margin-left:auto;font-size:13px}
.d7need{display:flex;flex-wrap:wrap;gap:8px}.d7n{display:flex;align-items:center;gap:8px;border:1px solid var(--line,#E4E7EC);background:#FFF7ED;border-radius:12px;padding:8px 12px;cursor:pointer;font:inherit;text-align:left}.d7n b{font-size:20px;color:#C2410C}.d7n span{font-size:13px;font-weight:600}
.d7ok{font-size:14px;color:#1F9D55;font-weight:600;padding:6px 2px}
.d7two{display:grid;grid-template-columns:1fr 1fr;gap:14px}.d7two>.d7sec{margin-bottom:14px}
.d7cos{display:grid;grid-template-columns:1fr 1fr;gap:10px}.d7co{border:1px solid var(--line,#E4E7EC);border-left:4px solid var(--cc);background:#fff;border-radius:14px;padding:10px 12px;text-align:left;cursor:pointer;font:inherit;display:flex;flex-direction:column;gap:6px}
.d7cot{display:flex;justify-content:space-between;align-items:center;gap:6px}.d7cot b{font-size:14px}.d7red{font-size:11px;font-weight:700;color:#fff;background:#C0392B;border-radius:20px;padding:2px 8px}
.d7com{display:flex;gap:12px;font-size:12px;color:#475467}.d7com b{color:#101828}.d7co small{font-size:11.5px;color:#667085}
.d7bar{height:7px;background:#EEF0F4;border-radius:6px;overflow:hidden}.d7bar i{display:block;height:100%;background:linear-gradient(90deg,#2F6BE0,#1F9D55);border-radius:6px}
.d7team{display:flex;flex-direction:column}.d7p{display:grid;grid-template-columns:auto 1fr 34px 34px 34px;align-items:center;gap:8px;border:0;border-bottom:1px solid #F0F2F5;background:none;padding:7px 2px;text-align:left;cursor:pointer;font:inherit}.d7p:last-child{border-bottom:0}.d7ph{cursor:default;padding:0 2px 4px;font-size:10.5px;font-weight:700;color:#98A2B3;text-transform:uppercase;letter-spacing:.04em}.d7ph span:nth-child(n+3){text-align:center}.d7ph span:nth-child(2){grid-column:1/3}.d7ph span:first-child{display:none}.d7tx{margin:-4px 0 8px;font-size:12px;color:#667085;line-height:1.45}
.d7p .av{width:32px!important;height:32px!important;font-size:12px!important}.d7pn{display:flex;flex-direction:column;min-width:0}.d7pn b{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.d7pn small{font-size:11.5px;color:#667085}
.d7st{font-style:normal;color:#98A2B3}.d7st.in{color:#1F9D55;font-weight:600}
.d7pc{text-align:center;font-weight:700;font-size:14px;border-radius:8px;padding:3px 0;background:#F2F4F7}.d7pc.bad{background:#FDECEA;color:#C0392B}.d7pc.good{background:#E7F6EC;color:#1F9D55}
.d7more{margin-top:6px}
.d7crm{width:100%;border:1px solid var(--line,#E4E7EC);border-radius:14px;background:#fff;padding:10px 12px;margin-bottom:8px;text-align:left;cursor:pointer;font:inherit;display:flex;flex-direction:column;gap:6px}
.d7crmt{display:flex;justify-content:space-between}.d7crmt b{font-size:14px}.d7crmt span{font-size:13px;font-weight:700;color:#344054}
.d7fun{display:flex;height:10px;border-radius:6px;overflow:hidden;background:#EEF0F4}.d7fun i{display:block}.fn{background:#2F6BE0}.fp{background:#B8860B}.fw{background:#1F9D55}.fl{background:#C0392B}
.d7leg{display:flex;flex-wrap:wrap;gap:10px;font-size:11.5px;color:#475467}.d7leg i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px}
.d7list{display:flex;flex-direction:column}.d7r{display:flex;align-items:center;gap:10px;border:0;border-bottom:1px solid #F0F2F5;background:none;padding:9px 2px;text-align:left;cursor:pointer;font:inherit}.d7r:last-child{border-bottom:0}
.d7dot{width:9px;height:9px;border-radius:50%;background:#2F6BE0;flex:none}.d7dot.bad{background:#C0392B}.d7rt{flex:1;min-width:0;display:flex;flex-direction:column}.d7rt b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.d7rt small{font-size:12px;color:#667085}
.d7st2{font-size:11.5px;font-weight:600;color:#475467;background:#F2F4F7;border-radius:20px;padding:2px 8px;white-space:nowrap}
.d7wk{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px}.d7wk div{background:#F5F7FB;border-radius:12px;padding:10px 12px}.d7wk b{font-size:24px;display:block}.d7wk span{font-size:12px;color:#667085}
.d7tg{margin-top:8px}.d7tgt{display:flex;justify-content:space-between;gap:8px;font-size:13px;margin-bottom:4px}.d7tgt span{color:#667085;font-size:12px;white-space:nowrap}
.d7ms .mspanel{margin:0!important;box-shadow:none!important;border:0!important;padding:0!important;background:none!important}
@media(max-width:820px){.d7two{grid-template-columns:1fr}.d7h h1{font-size:22px}.d7t b{font-size:24px}.d7strip{grid-template-columns:repeat(2,1fr)}}
</style>`);

/* 16 Dec: sync status line on Tasks (last wrapper, so nothing redraws over it) — login the server sees, tasks sent / total, or the sync error */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(S.v==='tasks'){const m=document.getElementById('main');if(m&&!m.querySelector('.syncln')){const d=TS.diag||{},t=d.at?d.at.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'';
 const txt=TS.err?`⚠ Sync error: ${h(TS.err)} · showing ${(D.tasks||[]).length} saved tasks`:d.total!=null?`Last synced ${t} · ${d.sent} of ${d.total} tasks · login: ${h(d.login||'')} (${h(d.role||'')})${d.all?' · sees all':''}`:TS.busy?`Syncing with the server… · ${(D.tasks||[]).length} saved tasks shown meanwhile`:`Not synced yet · ${(D.tasks||[]).length} saved tasks · live ${typeof tsOn==='function'&&tsOn()?'on':'off'}`;
 const st0=TS.busy?'busy':TS.diag?String(TS.diag.at):'none';m.insertAdjacentHTML('afterbegin',`<div class="syncln" data-st="${h(st0)}" style="font-size:12px;color:${TS.err?'#C0392B':'#667085'};padding:4px 4px 8px;font-weight:600">${txt}</div>`)}}}catch(x){}return o}}
/* 16 Dec: keep the sync line current while a sync runs */
setInterval(()=>{try{if(S.v==='tasks'&&!document.querySelector('.sheet')){const e=document.querySelector('.syncln');const want=TS.busy?'busy':TS.diag?String(TS.diag.at):'none';if(e&&e.dataset.st!==want){e.remove();render()}}}catch(x){}},2000);
