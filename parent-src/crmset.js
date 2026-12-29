/* ===================== CRM settings & automation (admin) =====================
   One settings screen per CRM (JDAC Logistics customers, transport partners, GovaaBazaar, Jupiter, HR…):
   • New leads: who gets them — whoever replies first (pick-up) · take turns (round robin) · always one person · leave unassigned
   • Returning customers (WhatsApp now, calls when the calling line is connected): go to the person who chatted last · the lead owner · whole team
   • Stage rules: when a lead reaches a stage → hand it to someone (e.g. Booking · pickup → Mohin), optionally make them owner,
     create a task for them, and remind the owner if the lead sits in a stage too long. */
const CRM_ADM=['darshan','nameera'];
if(!D.crmCfg)D.crmCfg={'log:cu':{assign:'pickup',pool:['neetu','balaji','imran'].filter(k=>P[k]),route:'last',cols:{pick:{to:P.mohin?'mohin':'',task:1}}}};
/* who can own leads in each CRM (the owner list shows only these people) */
const CRM_TEAM0={'log:fr':['balaji','mohin'],'log:cu':['neetu','balaji','imran'],'log:tr':['mohin','omadsul','shubham'],log:['neetu','balaji','imran'],gb:['atmaram'],jup:['zubair','shubham'],'hr:cl':['nameera','snehalb'],'hr:js':['nameera','snehalb'],hr:['nameera','snehalb'],studios:['omparvate','swapnil','himanshu']};
if(!D.crmTeamV1){D.crmTeamV1=1;Object.keys(CRM_TEAM0).forEach(fk=>{const c=D.crmCfg[fk]||(D.crmCfg[fk]={assign:'pickup',pool:[],route:'last',cols:{}});if(!c.team)c.team=CRM_TEAM0[fk].filter(k=>P[k])});save()}
if(!D.crmTeamFr){D.crmTeamFr=1;const c=D.crmCfg['log:fr']||(D.crmCfg['log:fr']={assign:'rr',pool:[],route:'last',cols:{}});if(!c.team||!c.team.length)c.team=['balaji','mohin'].filter(k=>P[k]);save()} /* 16 Dec: Franchisee CRM = Balaji + Mohin */
const crmTeamOf=fk=>{const c=D.crmCfg[fk]||D.crmCfg[String(fk).split(':')[0]];return ((c&&c.team&&c.team.length)?c.team:(CRM_TEAM0[fk]||CRM_TEAM0[String(fk).split(':')[0]]||[])).filter(k=>P[k])};
const crmFkOf=c=>{const co=(CM_CO.find(x=>x[2].includes(c.team))||[])[0]||'log',seg=typeof cmSegOf==='function'?cmSegOf(c):'';return seg?co+':'+seg:co};
const crmColsOf=fk=>((CM_FUN[fk]||CM_FUN[String(fk).split(':')[0]]||{cols:CM_GEN}).cols);
const crmColOfLead=(c,cols)=>(cols.find(x=>x[2].includes(c.stg))||cols[0])[0];
const crmCfgOf=fk=>D.crmCfg[fk]||(D.crmCfg[fk]={assign:'pickup',pool:[],route:'last',cols:{}});
const crmStaffLast=c=>{const m=[...(c.ms||[])].reverse().find(x=>x.f&&x.f!=='c'&&x.f!=='note'&&P[x.f]);return m&&m.f};
let CRM_BUSY=0;
function crmAuto(){if(CRM_BUSY||!Array.isArray(D.wa))return;CRM_BUSY=1;let ch=0;const first=!D.crmAutoInit;
 try{D.wa.forEach(c=>{const fk=crmFkOf(c),cols=crmColsOf(fk),col=crmColOfLead(c,cols),cfg=D.crmCfg[fk];
  if(c._ac===undefined){c._ac=col;c._ml=(c.ms||[]).length;c.colAt=c.colAt||TODAY;ch=1;
   if(!first&&cfg&&!c.to&&['rr','fixed'].includes(cfg.assign))c._rrWait=1;
   return}
  /* auto-routing: only people who are at work today (attendance + leave), campaign → CSE mapping first */
  if(c._rrWait&&!c.to&&cfg&&typeof crmRoute==='function'){const k=crmRoute(c,cfg,fk);if(k){c.to=k;c._rrWait=0;ch=1}}
  if(!cfg)return;
  /* returning customer → person who chatted last */
  const ml=(c.ms||[]).length;if(c._ml===undefined){c._ml=ml;ch=1}else if(ml>c._ml){const nw=(c.ms||[]).slice(c._ml);c._ml=ml;ch=1;
   if(cfg.route==='last'){const m=[...nw].reverse().find(x=>x.f&&x.f!=='c'&&x.f!=='note'&&P[x.f]),k=m&&m.f;if(k&&k!==c.to&&!CRM_ADM.includes(k)&&k!==c.hand&&crmTeamOf(fk).includes(k)){c.to=k;waLog(c,'Owner → '+nmF(k)+' (last to chat)')}}}
  /* stage rules */
  if(col!==c._ac){c._ac=col;c.colAt=TODAY;c._rem=0;ch=1;const r=(cfg.cols||{})[col],lbl=(cols.find(x=>x[0]===col)||[])[1]||col;
   if(r&&r.to&&P[r.to]){const by=c.to;c.hand=r.to;if(r.own)c.to=r.to;waLog(c,`${lbl} → handed to ${nmF(r.to)}`);
    if(r.task){const id=nid('k');D.tasks.push({id,t:`${lbl}: ${c.n}`,desc:`${c.n} · ${c.ph||c.num||''}\nReached “${lbl}”${by?' · lead owner '+nmF(by):''}. Open the customer in CRM for the chat and details.`,o:r.to,by:by||S.me,co:fk.split(':')[0],due:TODAY,pri:'High',type:'One-time',tags:['CRM'],st:'To do',lead:c.id});c.handTask=id}
    if(r.to===S.me)setTimeout(()=>toast(c.n+' handed to you'),50);else setTimeout(()=>toast(`${c.n} → ${nmF(r.to)}`),50)}}
  /* reminder when a lead sits too long in a stage */
  const r2=(cfg.cols||{})[col];if(r2&&+r2.days>0&&!c._rem&&c.colAt&&c.colAt<=addD(TODAY,-(+r2.days))&&c.to&&P[c.to]){c._rem=1;ch=1;const lbl=(cols.find(x=>x[0]===col)||[])[1]||col;
   D.tasks.push({id:nid('k'),t:`Follow up: ${c.n}`,desc:`${c.n} has been in “${lbl}” for ${r2.days}+ days. Move it forward or mark it lost.`,o:c.to,by:CRM_ADM[0],co:fk.split(':')[0],due:TODAY,pri:'Normal',type:'One-time',tags:['CRM','Reminder'],st:'To do',lead:c.id});waLog(c,'Reminder task for '+nmF(c.to))}
 });if(first){D.crmAutoInit=1;ch=1}if(ch)save()}catch(x){console.warn('crmAuto',x)}CRM_BUSY=0}
/* 29 Dec: was run on every redraw (loops all leads) — now at most every 20 s, after the redraw */
let _caT=0;const _rCRM=render;render=function(){const o=_rCRM.apply(this,arguments);if(Date.now()-_caT>20000){_caT=Date.now();setTimeout(()=>{try{crmAuto()}catch(x){}},400)}return o};
/* people a lead was handed to (e.g. Mohin for pickups) see it in their CRM too */
{const _cl=cmList;cmList=function(){const L=_cl.apply(this,arguments);if(isAdm())return L;const ids=new Set(L.map(c=>c.id)),co=cmCo();
 return L.concat(D.wa.filter(c=>c.hand===S.me&&!ids.has(c.id)&&(CM_CO.find(x=>x[0]===co)||[,,[]])[2].includes(c.team)))}}

/* ---------- Settings screen ---------- */
function crmSetHTML(fk){const cfg=crmCfgOf(fk),cols=crmColsOf(fk),co=fk.split(':')[0],nmCo=(CM_CO.find(x=>x[0]===co)||[])[1]||co,segN=((CM_SEGS[co]||[]).find(x=>co+':'+x[0]===fk)||[])[1];
 const ppl=STAFF.filter(k=>P[k]&&!['sameer','nayan'].includes(k)&&P[k].kind!=='partner'&&!(typeof isZen==='function'&&isZen(k)));
 const opt=(v,sel,none)=>`${none?`<option value="">${none}</option>`:''}${ppl.map(k=>`<option value="${k}" ${sel===k?'selected':''}>${h(nm(k))}</option>`).join('')}`;
 const rad=(name,v,cur,l,s)=>`<label class="crs-r ${cur===v?'on':''}"><input type="radio" name="${name}" value="${v}" ${cur===v?'checked':''}><span><b>${l}</b><small>${s}</small></span></label>`;
 return `<div class="crs"><h2>CRM settings</h2><p class="xs mut">${h(nmCo)}${segN?' · '+h(segN):''} · changes apply to new activity from now on</p>
 <div class="crs-s"><div class="crs-h">People in this CRM</div><p class="xs mut" style="margin:0 0 6px">Only these people can be lead owners here — the Owner list on every customer shows just them.</p>
  <div class="crs-pool">${ppl.map(k=>`<label><input type="checkbox" class="crsTeam" value="${k}" ${crmTeamOf(fk).includes(k)?'checked':''}> ${h(nmF(k))}</label>`).join('')}</div></div>
 <div class="crs-s"><div class="crs-h">1 · New leads go to</div>
  ${rad('crsA','pickup',cfg.assign,'Whoever replies first','Lead stays open for the team; the first person to send a message becomes the owner')}
  ${rad('crsA','rr',cfg.assign,'Take turns (round robin)','Each new lead goes to the next person in the list below')}
  ${rad('crsA','fixed',cfg.assign,'Always one person',`<select id="crsF" style="margin:6px 0 0;width:auto">${opt('',cfg.fixed)}</select>`)}
  ${rad('crsA','manual',cfg.assign,'Leave unassigned','An admin assigns every lead by hand')}
  <div class="crs-pool"><small>People who take turns</small>${ppl.map(k=>`<label><input type="checkbox" class="crsP" value="${k}" ${(cfg.pool||[]).includes(k)?'checked':''}> ${h(nmF(k))}</label>`).join('')}</div></div>
 <div class="crs-s"><div class="crs-h">2 · When a known customer messages or calls again</div>
  ${rad('crsR','last',cfg.route,'Person who chatted with them last','The lead moves to whoever sent the last message (admins replying don’t take it over)')}
  ${rad('crsR','owner',cfg.route,'Always the lead owner','Stays with the owner whoever replied')}
  ${rad('crsR','all',cfg.route,'Whole team','Shown to everyone in this CRM')}
  <p class="xs mut" style="margin:6px 2px 0">Calls follow the same rule once the calling line is connected to the tracker.</p></div>
 <div class="crs-s"><div class="crs-h">3 · Stage rules (automation)</div><p class="xs mut" style="margin:0 0 8px">When a lead reaches a stage, hand it over and/or remind people.</p>
  <div class="crs-t"><div class="crs-th"><span>Stage</span><span>Hand over to</span><span>Make owner</span><span>Create task</span><span>Remind after</span></div>
  ${cols.map(x=>{const r=(cfg.cols||{})[x[0]]||{};return `<div class="crs-tr" data-col="${x[0]}"><span class="crs-st" style="--c:${x[3]}"><i></i>${h(x[1])}</span><select class="crsTo">${opt('',r.to,'— nobody —')}</select><label class="crs-ck"><input type="checkbox" class="crsOwn" ${r.own?'checked':''}></label><label class="crs-ck"><input type="checkbox" class="crsTask" ${r.task?'checked':''}></label><span class="crs-d"><input type="number" min="0" class="crsDays" value="${r.days||''}" placeholder="–"> days</span></div>`}).join('')}</div>
  <p class="xs mut" style="margin:8px 2px 0">Example: Booking · pickup → Mohin with “Create task” ticked: as soon as a CSE moves a lead to booking, Mohin gets a task and sees the customer in his CRM. The CSE stays the owner (for incentives) unless “Make owner” is ticked.</p></div>
 <button class="btn w" data-a="crmSetSave" data-fk="${fk}">Save settings</button></div>`}
A.crmSet=()=>{if(!isAdm())return toast('Only Darshan and Nameera can change CRM settings');sheet(crmSetHTML(cmFk()))};
A.crmSetSave=e=>{const fk=e.dataset.fk,cfg=crmCfgOf(fk),q=s=>document.querySelector(s);
 cfg.assign=(q('input[name="crsA"]:checked')||{}).value||'pickup';cfg.fixed=(q('#crsF')||{}).value||'';cfg.pool=[...document.querySelectorAll('.crsP:checked')].map(x=>x.value);
 if(cfg.assign==='rr'&&!cfg.pool.length)return toast('Tick who takes turns');cfg.route=(q('input[name="crsR"]:checked')||{}).value||'last';cfg.team=[...document.querySelectorAll('.crsTeam:checked')].map(x=>x.value);if(!cfg.team.length)return toast('Tick at least one person in this CRM');cfg.pool=cfg.pool.filter(k=>cfg.team.includes(k));if(cfg.assign==='fixed'&&cfg.fixed&&!cfg.team.includes(cfg.fixed))cfg.team.push(cfg.fixed);
 cfg.cols={};document.querySelectorAll('.crs-tr').forEach(r=>{const to=r.querySelector('.crsTo').value,own=r.querySelector('.crsOwn').checked,task=r.querySelector('.crsTask').checked,days=+r.querySelector('.crsDays').value||0;if(to||days)cfg.cols[r.dataset.col]={to,own:own&&!!to,task:task&&!!to,days}});
 save();closeM();render();toast('CRM settings saved')};
document.addEventListener('change',e=>{if(e.target.name==='crsA'||e.target.name==='crsR'){document.querySelectorAll(`input[name="${e.target.name}"]`).forEach(i=>i.closest('.crs-r').classList.toggle('on',i.checked))}});
/* CRM settings open from the company picker (⚙ Settings) — no extra toolbar button */
/* Owner lists: only the people of that CRM */
function crmOwnerFix(root){(root||document).querySelectorAll('select[data-ch="waTo"]').forEach(sel=>{const c=waGet(sel.dataset.id);if(!c)return;const T=crmTeamOf(crmFkOf(c)),L=[...T];if(!T.length)return;if(c.to&&!L.includes(c.to))L.push(c.to);
 const first=sel.options[0]?sel.options[0].textContent:'Unassigned';sel.innerHTML=`<option value="">${h(first)}</option>`+L.map(k=>`<option value="${k}" ${c.to===k?'selected':''}>${h(nmF(k))}${T.includes(k)?'':CRM_ADM.includes(k)?' (admin)':' (not in this CRM)'}</option>`).join('')})}
const _rOWN=render;render=function(){const r=_rOWN.apply(this,arguments);try{crmOwnerFix()}catch(x){}return r};
{const _sh=sheet;sheet=function(){const r=_sh.apply(this,arguments);try{crmOwnerFix()}catch(x){}return r}}
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||t.dataset.ch!=='waTo'||!t.value)return;const c=waGet(t.dataset.id);if(!c)return;if(crmTeamOf(crmFkOf(c)).length&&!crmTeamOf(crmFkOf(c)).includes(t.value)&&t.value!==c.to){e.stopImmediatePropagation();t.value=c.to||'';toast('Only people in this CRM can own its leads')}},true);
/* lead card: show who it was handed to */
document.head.insertAdjacentHTML('beforeend',`<style>
.sheet:has(.crs){max-width:760px!important;width:min(760px,96vw)!important}
.crs h2{margin-bottom:2px}.crs label{margin:0!important;font-weight:500;text-transform:none;letter-spacing:0;color:var(--ink)}.crs input[type=checkbox],.crs input[type=radio]{width:auto;min-height:0;margin:0;flex:none}
.crs-pool label{display:inline-flex!important;align-items:center;gap:6px;border:1px solid var(--line);border-radius:999px;padding:5px 11px;cursor:pointer;font-size:13px}.crs-pool label:has(input:checked){background:#EEF3FF;border-color:#24408E;color:#24408E;font-weight:700}.crs-s{border:1px solid var(--line);border-radius:14px;padding:12px;margin:12px 0}.crs-h{font-weight:800;font-size:14px;margin-bottom:8px}
.crs-r{display:flex!important;flex-direction:row;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:12px;padding:9px 11px;margin:6px 0;cursor:pointer}.crs-r.on{border-color:#24408E;background:#F3F6FD}.crs-r input{margin-top:3px;width:auto}.crs-r b{display:block;font-size:13.5px}.crs-r small{display:block;font-size:12px;color:var(--mut)}
.crs-pool{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:8px;font-size:13px}.crs-pool small{flex-basis:100%;font-weight:700;color:var(--mut)}.crs-pool input{width:auto}
.crs-t{display:flex;flex-direction:column;gap:6px}.crs-th,.crs-tr{display:grid;grid-template-columns:1.4fr 1.4fr .7fr .7fr .9fr;gap:8px;align-items:center}.crs-th{font-size:11px;font-weight:800;color:var(--mut);text-transform:uppercase;letter-spacing:.04em}
.crs-tr select{margin:0;padding:6px 8px;font-size:13px}.crs-ck{display:flex!important;justify-content:center}.crs-ck input{width:18px;height:18px}.crs-d{display:flex;align-items:center;gap:4px;font-size:12px;color:var(--mut)}.crs-d input{width:52px;margin:0;padding:6px}
.crs-st{display:flex;align-items:center;gap:7px;font-size:13px;font-weight:600}.crs-st i{width:9px;height:9px;border-radius:50%;background:var(--c);flex:none}
@media(max-width:700px){.crs-th{display:none}.crs-tr{grid-template-columns:1fr 1fr;border-bottom:1px solid var(--line);padding-bottom:8px}.crs-st{grid-column:1/-1}.crs-ck:before{content:attr(data-l)}}
</style>`);

/* ===================== Routing: who is at work today + campaign → CSE ===================== */
function crmAvail(k){const a=(D.att||[]).find(x=>x.k===k),lv=(D.leave||[]).some(l=>l.k===k&&/approved/i.test(l.st||'')&&l.from<=TODAY&&(l.to||l.from)>=TODAY);
 if(lv)return ['leave','On leave'];if(!a)return ['unknown','No attendance yet'];if(a.st==='Leave')return ['leave','On leave'];if(a.st==='Week off')return ['off','Week off'];
 if(a.out)return ['out','Clocked out '+a.out];if(a.st==='In'||a.st==='Late')return ['in','At work since '+(a.in||'')];return ['absent','Not clocked in']}
const crmCanRoute=fk=>isAdm()||(typeof cdCfg==='function'&&cdCfg(fk).mgr.includes(S.me));
function crmRoute(c,cfg,fk){if(!crmCanRoute(fk))return '';const skip=cfg.skipAbsent!==false;
 const cm=c.camp&&(cfg.campMap||{})[c.camp],base=(cm&&cm.length?cm:cfg.assign==='fixed'?[cfg.fixed]:(cfg.pool||[])).filter(k=>P[k]);if(!base.length)return '';
 const ok=skip?base.filter(k=>crmAvail(k)[0]==='in'):base;if(!ok.length)return '';
 let k;if(cfg.assign==='fixed'&&!(cm&&cm.length))k=ok[0];else{const key=cm&&cm.length?'rr_'+c.camp:'lastRR',order=base,start=order.indexOf(cfg[key]);for(let i=1;i<=order.length;i++){const x=order[(start+i)%order.length];if(ok.includes(x)){k=x;break}}cfg[key]=k}
 if(k)waLog(c,'Auto-assigned to '+nmF(k)+(cm&&cm.length?' (campaign '+((D.waCode||{})[c.camp]||{}).code+')':cfg.assign==='rr'?' (taking turns, at work today)':''));return k}
/* settings: who is available today + skip-absent switch + campaign → CSE mapping */
{const _h=crmSetHTML;crmSetHTML=function(fk){let o=_h.apply(this,arguments);const cfg=crmCfgOf(fk),T=crmTeamOf(fk),co=fk.split(':')[0];
 const avail=`<div class="crs-s"><div class="crs-h">Today’s routing</div><label class="crs-r ${cfg.skipAbsent!==false?'on':''}" style="margin-bottom:8px"><input type="checkbox" id="crsSkip" ${cfg.skipAbsent!==false?'checked':''}><span><b>Only give leads to people at work today</b><small>Uses attendance and leave: absent, on leave, week off or clocked out → skipped. New leads wait until someone in the list clocks in.</small></span></label>
  <div class="crav">${T.map(k=>{const a=crmAvail(k);return `<span class="crav1 ${a[0]}">${h(nmF(k))}<small>${h(a[1])}</small></span>`}).join('')||'<span class="xs mut">Add people to this CRM first</span>'}</div></div>`;
 const camps=(typeof wcCampaigns==='function'?wcCampaigns(co):[]).filter(x=>(D.waCode||{})[x.id]&&D.waCode[x.id].code);const M=cfg.campMap||{};
 const cmap=`<div class="crs-s"><div class="crs-h">Campaign → people</div><p class="xs mut" style="margin:0 0 6px">Leads from a campaign go only to the people ticked for it (taking turns, at work today). Leave a campaign empty to use the normal rule.</p>
  ${camps.length?camps.map(x=>`<div class="crcm"><div><span class="wccode">${h(D.waCode[x.id].code)}</span>${h(x.n)}</div><div class="crs-pool">${T.map(k=>`<label><input type="checkbox" class="crsCm" data-c="${x.id}" value="${k}" ${(M[x.id]||[]).includes(k)?'checked':''}> ${h(nmF(k))}</label>`).join('')}</div></div>`).join(''):'<p class="xs mut">No WhatsApp campaign codes for this company yet (Ads Manager → Campaign codes).</p>'}</div>`;
 return o.replace('<div class="crs-s"><div class="crs-h">2 ·',avail+cmap+'<div class="crs-s"><div class="crs-h">2 ·')}}
{const _s=A.crmSetSave;A.crmSetSave=function(e){const fk=e.dataset.fk,cfg=crmCfgOf(fk),sk=document.getElementById('crsSkip');const M={};document.querySelectorAll('.crsCm:checked').forEach(x=>{(M[x.dataset.c]=M[x.dataset.c]||[]).push(x.value)});
 const r=_s.apply(this,arguments);if(sk)cfg.skipAbsent=sk.checked;cfg.campMap=M;save();return r}}
document.head.insertAdjacentHTML('beforeend',`<style>
.crav{display:flex;flex-wrap:wrap;gap:6px}.crav1{display:inline-flex;flex-direction:column;border-radius:10px;padding:5px 10px;font-size:13px;font-weight:700;background:#F2F4F7;color:#475467}.crav1 small{font-size:10.5px;font-weight:600;opacity:.85}.crav1.in{background:#E8F7EE;color:#157F43}.crav1.leave,.crav1.off{background:#FFF4E5;color:#B45309}.crav1.absent,.crav1.out{background:#FDECEC;color:#B42318}
.crcm{border-top:1px solid #F0F2F5;padding:8px 0}.crcm>div:first-child{font-size:13px;font-weight:700;margin-bottom:6px}
</style>`);
