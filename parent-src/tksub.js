/* ===== Subtasks with their own date + person, and "My work" (1 Dec 2026) =====
   Every checklist item is a subtask: tick, title, optional due date, optional person.
   "My work" (next to the Tasks search) lists my open tasks AND the subtasks given to me, by team. */
const sbCan=t=>isAdm()||[t.o,t.by,...(t.with||[]),...(t.cc||[])].includes(S.me);
const sbPeople=t=>{const ppl=new Set([t.o,t.by,...(t.with||[])].filter(Boolean));const pr=(D.projects||[]).find(p=>p.id===t.proj);(pr&&pr.m||[]).forEach(k=>ppl.add(k));(typeof STAFF!=='undefined'?STAFF:[]).forEach(k=>ppl.add(k));return [...ppl].filter(k=>P[k]).sort((a,b)=>nmF(a).localeCompare(nmF(b)))};
function sbHTML(t){const C=t.check||[],n=C.length,dn=C.filter(c=>c.d).length,can=sbCan(t),pp=sbPeople(t);
 const rows=C.map((c,i)=>{const late=!c.d&&c.due&&c.due<TODAY;return `<div class="sbr ${c.d?'dn':''} ${late?'late':''}"><input type="checkbox" data-ch="tck" data-id="${t.id}" data-i="${i}" ${c.d?'checked':''} aria-label="Done">
  <span class="sbt">${h(c.t)}</span>
  <label class="sbd ${c.due?'on':''}" title="Subtask date">${c.due?(late?'⚠ ':'')+fmt(c.due):'＋ Date'}${can?`<input type="date" data-ch="sbDue" data-id="${t.id}" data-i="${i}" value="${c.due||''}">`:''}</label>
  <label class="sbo ${c.o?'on':''}" title="${c.o?h(nmF(c.o)):'Assign'}">${c.o?av(nm(c.o),'s')+`<b>${h(nmF(c.o).split(' ')[0])}</b>`:'＋ Person'}${can?`<select data-ch="sbWho" data-id="${t.id}" data-i="${i}"><option value="">— Nobody —</option>${pp.map(k=>`<option value="${k}" ${c.o===k?'selected':''}>${h(nmF(k))}</option>`).join('')}</select>`:''}</label>
  ${can?`<button class="sbx" data-a="sbDel" data-id="${t.id}" data-i="${i}" title="Remove subtask" aria-label="Remove">×</button>`:''}</div>`}).join('');
 return `<div class="tksec tksub"><div class="tksh"><b>Subtasks ${n?`<span>${dn}/${n}</span>`:''}</b></div>${n?`<div class="sbbar"><i style="width:${n?Math.round(dn/n*100):0}%"></i></div>`:''}${rows}
 ${can?`<div class="sbnew"><input id="sbnew" data-id="${t.id}" placeholder="＋ Add a subtask — press Enter" autocomplete="off"></div>`:''}</div>`}
{const _w=tkWin;tkWin=function(t){let o=_w.apply(this,arguments);o=o.replace(/<div class="tkck">[\s\S]*?<\/label><\/div>/,'');const k='<div class="tksec"><div class="tksh"><b>Attachments';const i=o.indexOf(k);return i>=0?o.slice(0,i)+sbHTML(t)+o.slice(i):o+sbHTML(t)}}
const sbT=e=>D.tasks.find(x=>x.id===e.dataset.id);
document.addEventListener('change',e=>{const d=e.target.dataset||{};if(!['sbDue','sbWho','tck'].includes(d.ch))return;const t=D.tasks.find(x=>x.id===d.id);if(!t)return;const c=(t.check||[])[+d.i];if(!c)return;
 if(d.ch==='tck'){setTimeout(()=>{tkLog(t,{k:'ev',e:'sub',t:(c.d?'☑ Done: ':'☐ Reopened: ')+c.t});save();if(document.querySelector('.tkw'))tkRe(t)},0);return}
 if(d.ch==='sbDue'){c.due=e.target.value||undefined;if(!c.due)delete c.due;tkLog(t,{k:'ev',e:'sub',t:'Subtask "'+c.t.slice(0,60)+'" date → '+(c.due?fmt(c.due):'none')})}
 if(d.ch==='sbWho'){const v=e.target.value;if(v)c.o=v;else delete c.o;tkLog(t,{k:'ev',e:'sub',t:'Subtask "'+c.t.slice(0,60)+'" → '+(v?nmF(v):'nobody')})}
 save();tkRe(t)});
document.addEventListener('keydown',e=>{if(e.target.id!=='sbnew'||e.key!=='Enter')return;e.preventDefault();const v=e.target.value.trim();if(!v)return;const t=D.tasks.find(x=>x.id===e.target.dataset.id);if(!t)return;
 (t.check=t.check||[]).push({t:v.slice(0,200),d:false});tkLog(t,{k:'ev',e:'sub',t:'＋ Subtask: '+v.slice(0,80)});save();tkRe(t);setTimeout(()=>document.getElementById('sbnew')?.focus(),30)});
A.sbDel=e=>{const t=sbT(e);if(!t)return;const c=t.check[+e.dataset.i];if(!c||!confirm('Remove subtask "'+c.t+'"?'))return;t.check.splice(+e.dataset.i,1);tkLog(t,{k:'ev',e:'sub',t:'Removed subtask: '+c.t.slice(0,80)});save();tkRe(t)};
if(typeof TA_TYPES!=='undefined'&&!TA_TYPES.some(x=>x[0]==='sub'))TA_TYPES.splice(3,0,['sub','Subtasks','☑️']);

/* ---- My work: my open tasks + subtasks given to me, grouped by team ---- */
S.mw=S.mw||{who:'',f:'open'};
function mwItems(who){const L=[];(isAdm()?D.tasks:myTasks()).forEach(t=>{const tdn=t.st==='Done';
 if(t.o===who&&!tdn)L.push({k:'task',t,due:t.due,title:t.t,sub:(t.check||[]).length?`${(t.check||[]).filter(c=>c.d).length}/${t.check.length} subtasks`:''});
 (t.check||[]).forEach((c,i)=>{if(c.o===who&&!c.d&&!tdn)L.push({k:'sub',t,i,due:c.due||t.due,title:c.t,sub:'in “'+t.t.slice(0,60)+'”'})})});return L}
function mwBody(){const who=S.mw.who||S.me,f=S.mw.f,wk=addD(TODAY,6);let L=mwItems(who);
 const cnt={late:L.filter(x=>x.due&&x.due<TODAY).length,today:L.filter(x=>x.due===TODAY).length,week:L.filter(x=>x.due&&x.due>=TODAY&&x.due<=wk).length,open:L.length};
 L=L.filter(x=>f==='late'?x.due&&x.due<TODAY:f==='today'?x.due===TODAY:f==='week'?x.due&&x.due>=TODAY&&x.due<=wk:true).sort((a,b)=>String(a.due||'9').localeCompare(String(b.due||'9')));
 const G={};L.forEach(x=>{const k=x.t.proj||'';(G[k]=G[k]||[]).push(x)});
 const ppl=isAdm()?[...new Set([...(typeof STAFF!=='undefined'?STAFF:[]),...D.tasks.map(t=>t.o)])].filter(k=>P[k]).sort((a,b)=>nmF(a).localeCompare(nmF(b))):[];
 const row=x=>{const late=x.due&&x.due<TODAY;return `<button class="mwr" data-a="mwOpen" data-id="${x.t.id}"><span class="mwk ${x.k}">${x.k==='sub'?'Subtask':'Task'}</span><span class="mwm"><b>${h(x.title)}</b><small>${h(x.sub)}</small></span><span class="mwd ${late?'late':x.due===TODAY?'tod':''}">${x.due?(late?'⚠ ':'')+fmt(x.due):'—'}</span></button>`};
 return `<div class="tahd"><div><h2>${who===S.me?'My work':h(nmF(who))+'’s work'}</h2><p class="xs mut">Open tasks and subtasks${who===S.me?' given to you':''}, by team</p></div>${ppl.length?`<select class="mwsel" data-ch="mwWho">${ppl.map(k=>`<option value="${k}" ${k===who?'selected':''}>${h(nmF(k))}</option>`).join('')}</select>`:''}</div>
 <div class="tatys">${[['open','All open'],['late','Overdue'],['today','Today'],['week','Next 7 days']].map(([k,l])=>`<button class="${f===k?'on':''}" data-a="mwF" data-k="${k}">${l} <em>${cnt[k]}</em></button>`).join('')}</div>
 <div class="talist">${Object.keys(G).length?Object.entries(G).sort((a,b)=>String(projN(a[0])||'~').localeCompare(String(projN(b[0])||'~'))).map(([k,xs])=>`<div class="tagrp"><i class="mwdot" style="--pc:${typeof projCol==='function'?projCol(k):'#64748B'}"></i>${h(projN(k)||'No team')} · ${xs.length}</div>${xs.map(row).join('')}`).join(''):'<div class="taempty">Nothing here 🎉</div>'}</div>`}
A.mwOpenPanel=()=>{sheet(`<div class="tawrap mwwrap">${mwBody()}</div>`);document.querySelector('#ov .sheet')?.classList.add('tash')};
const mwRe=()=>{const w=document.querySelector('#ov .mwwrap');if(w)w.innerHTML=mwBody()};
A.mwF=e=>{S.mw.f=e.dataset.k;mwRe()};A.mwOpen=e=>{closeM();A.tOpen(e)};
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.ch==='mwWho'){S.mw.who=e.target.value;mwRe()}});
const mwN=()=>mwItems(S.me).filter(x=>x.due&&x.due<=TODAY).length;
{const _h=tkHeadHTML;tkHeadHTML=function(){let o=_h.apply(this,arguments);if(isMob())return o;const n=mwN();
 const btn=`<button class="mwbtn" data-a="mwOpenPanel" title="My tasks and subtasks">🗂 My work${n?`<em>${n}</em>`:''}</button>`;return o.replace('<div class="tkhs">',btn+'<div class="tkhs">')}}
document.head.insertAdjacentHTML('beforeend',`<style>
.tksub .tksh span{background:#EEF2FF;color:#24408E;border-radius:999px;padding:1px 8px;font-size:12px;margin-left:4px}
.sbbar{height:5px;background:#EEF2F6;border-radius:9px;overflow:hidden;margin:6px 0 4px}.sbbar i{display:block;height:100%;background:#12B76A;border-radius:9px}
.sbr{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid #F2F4F7;font-size:13.5px}.sbr input[type=checkbox]{width:17px;height:17px;flex:none;accent-color:#12B76A}
.sbt{flex:1;min-width:0}.sbr.dn .sbt{text-decoration:line-through;color:#98A2B3}
.sbd,.sbo{position:relative;flex:none;display:inline-flex!important;flex-direction:row!important;margin:0!important;align-items:center;gap:4px;font-size:12px;color:#98A2B3;border:1px dashed #D0D5DD;border-radius:999px;padding:3px 9px;cursor:pointer;white-space:nowrap}
.sbd.on,.sbo.on{border-style:solid;border-color:#E4E7EC;color:#344054;background:#F9FAFB}.sbr.late .sbd{color:#D92D20;border-color:#FDA29B;background:#FEF3F2}
.sbo.on{padding:2px 9px 2px 3px}.sbo b{font-weight:600;display:inline!important;margin:0!important}.sbo>*{flex:none}.sbo .av,.sbo [class*=av]{margin:0!important}
.sbd input,.sbo select{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%}
.sbx{flex:none;border:0;background:none;color:#98A2B3;font-size:18px;cursor:pointer;padding:0 4px}.sbx:hover{color:#D92D20}
.sbnew input{width:100%;margin-top:8px;height:38px;border:1px dashed #D0D5DD;border-radius:10px;padding:0 12px;font-size:13.5px;background:#fff}.sbnew input:focus{border-style:solid;border-color:#24408E;outline:0}
.mwbtn{position:relative;flex:none;display:inline-flex;align-items:center;gap:6px;align-self:center;height:48px;line-height:1;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;font-weight:700;font-size:14px;padding:0 16px;margin-right:10px;cursor:pointer;white-space:nowrap}.mwbtn:hover{background:rgba(255,255,255,.16)}
.mwbtn em{position:absolute;top:-6px;right:-6px;min-width:22px;height:22px;border-radius:11px;background:#D92D20;color:#fff;font-style:normal;font-size:11.5px;font-weight:800;display:grid;place-items:center;padding:0 5px;border:2px solid #14214F}
.mwsel{flex:none;width:auto;max-width:220px;height:36px;border:1px solid #D0D5DD;border-radius:10px;padding:0 8px;margin-right:44px;font-size:13px}
.tatys button em{font-style:normal;font-weight:800;margin-left:3px;opacity:.75}
.mwdot{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--pc);margin-right:6px}
.mwr,.mwr *{font-style:normal!important}.mwr{display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:0;border-bottom:1px solid #F2F4F7;background:none;padding:10px 4px;cursor:pointer}.mwr:hover{background:#F9FAFB}
.mwk{flex:none;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.03em;border-radius:6px;padding:3px 7px;background:#EEF2FF;color:#24408E}.mwk.sub{background:#ECFDF3;color:#067647}
.mwm{flex:1;min-width:0;display:flex;flex-direction:column}.mwm b{font-size:13.5px;font-weight:600;color:#101828;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mwm small{font-size:12px;color:#667085;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mwd{flex:none;font-size:12.5px;color:#475467;font-weight:600}.mwd.late{color:#D92D20}.mwd.tod{color:#B54708}
</style>`);
/* a subtask given to me makes its parent task visible to me */
{const _mt=myTasks;myTasks=function(){const L=_mt.apply(this,arguments);if(isAdm())return L;const ids=new Set(L.map(t=>t.id));return L.concat((D.tasks||[]).filter(t=>!ids.has(t.id)&&(t.check||[]).some(c=>c.o===S.me)))}}
