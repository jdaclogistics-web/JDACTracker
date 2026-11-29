/* ===================== Audit fixes · absent staff (CRM + Tasks) =====================
   Gaps found in the audit and closed here:
   1. "Customer comes back → person who chatted last" ignored attendance. Now, if that person is not at work,
      the chat goes to someone at work today (same rules as new leads) and it is noted.
   2. Leads owned by an absent person sat untouched (unread messages, follow-ups due). Now a teammate at work
      "covers" them for the day: they see the lead in their list with "Covering for X"; the owner stays the owner.
      Cover ends automatically when the owner clocks in.
   3. Manual assign (owner dropdown, bulk assign) now shows who is absent and warns before giving a lead to them.
   4. Tasks: "Who?" chips show who is on leave / absent today. */
const crmAway=k=>{if(!k)return false;const a=crmAvail(k)[0];return ['leave','off','absent','out'].includes(a)};
const crmAwayTxt=k=>crmAvail(k)[1];
{const _a=crmAuto;crmAuto=function(){const r=_a.apply(this,arguments);try{if(!Array.isArray(D.wa))return r;let ch=0;
 D.wa.forEach(c=>{const fk=crmFkOf(c),cfg=D.crmCfg&&D.crmCfg[fk];if(!cfg||cfg.skipAbsent===false)return;
  /* owner back at work → end cover */
  if(c.cover&&(!crmAway(c.to)||c.coverD!==TODAY)){delete c.cover;delete c.coverD;ch=1}
  if(!c.to||!crmAway(c.to)||c.cover)return;
  const due=typeof waFuSt==='function'&&['late','today'].includes(waFuSt(c)),live=c.unread>0;if(!due&&!live)return;
  const pool=crmTeamOf(fk).filter(k=>k!==c.to&&P[k]&&crmAvail(k)[0]==='in'&&!CRM_ADM.includes(k));if(!pool.length)return;
  const load=k=>D.wa.filter(x=>x.to===k||x.cover===k).length,k=pool.sort((a,b)=>load(a)-load(b))[0];
  c.cover=k;c.coverD=TODAY;ch=1;waLog(c,nmF(k)+' covering for '+nmF(c.to)+' ('+crmAwayTxt(c.to)+')')});
 if(ch)save()}catch(x){}return r}}
/* 1 · last chatter absent → route to someone at work */
{const _a=crmAuto;crmAuto=function(){const before=new Map((D.wa||[]).map(c=>[c.id,c.to]));const r=_a.apply(this,arguments);try{let ch=0;(D.wa||[]).forEach(c=>{const was=before.get(c.id);if(c.to&&c.to!==was&&crmAway(c.to)){const fk=crmFkOf(c),cfg=D.crmCfg&&D.crmCfg[fk];if(!cfg||cfg.skipAbsent===false)return;const k=typeof crmRoute==='function'?crmRoute(c,cfg,fk):'';if(k&&k!==c.to){waLog(c,nmF(c.to)+' is not at work ('+crmAwayTxt(c.to)+') → '+nmF(k));c.to=k;ch=1}}});if(ch)save()}catch(x){}return r}}
/* covering person sees the lead */
{const _l=cmList;cmList=function(){const L=_l.apply(this,arguments);if(!cmJunior||!cmJunior())return L;const ex=(D.wa||[]).filter(c=>c.cover===S.me&&!L.includes(c));return ex.length?[...L,...ex]:L}}
/* cover badge + owner dropdown absence: after every render */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(S.v==='crm'){document.querySelectorAll('.cmc[data-cid]').forEach(el=>{const c=D.wa.find(x=>x.id===el.dataset.cid);if(c&&c.cover&&!el.querySelector('.cmcov')){const l=el.querySelector('.cml')||el.querySelector('.cmt2')||el.querySelector('.cmt');l&&l.insertAdjacentHTML(l.classList.contains('cml')?'beforebegin':'afterend',`<div class="cmcov">🤝 ${h(nmF(c.cover))} covering for ${h(nmF(c.to))}</div>`)}});
 document.querySelectorAll('select[data-ch="waTo"] option[value]').forEach(op=>{const k=op.value;if(k&&P[k]&&crmAway(k)&&!op.dataset.aw){op.dataset.aw=1;op.textContent+=' · '+crmAwayTxt(k)}})}}catch(x){}return o}}
/* 3 · owner dropdown + bulk assign show absence; warn */
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.ch==='waTo'&&t.value&&crmAway(t.value))setTimeout(()=>toast('⚠ '+nmF(t.value)+' is not at work today ('+crmAwayTxt(t.value)+')'),400)});
{const _g=A.cmBkGo;A.cmBkGo=function(e){const v=e.dataset.v;if(e.dataset.t==='who'&&v&&crmAway(v)&&!e.dataset.ok){sheet(`<h2>${h(nmF(v))} is not at work today</h2><p class="mut">${h(crmAwayTxt(v))}. Leads given now may wait until tomorrow.</p><div class="row" style="gap:8px;margin-top:12px"><button class="btn sec" style="flex:1" data-a="cmBk" data-t="who">Pick someone else</button><button class="btn" style="flex:1" data-a="cmBkGo" data-t="who" data-v="${v}" data-ok="1">Give anyway</button></div>`);return}return _g.apply(this,arguments)}}
/* 4 · Tasks "Who?" chips: mark people away today */
if(typeof tkWhoPj==='function'){const _w=tkWhoPj;tkWhoPj=function(){const r=_w.apply(this,arguments);r[0]=r[0].replace(/data-k="([^"]+)"([^>]*)>([^<]*)</g,(m,k,a,t)=>P[k]&&crmAway(k)&&!/tkaway/.test(m)?`data-k="${k}"${a} title="${h(crmAwayTxt(k))}">${t} <small class="tkaway">${h(crmAvail(k)[0]==='leave'?'on leave':crmAvail(k)[0]==='off'?'week off':'away')}</small><`:m);return r}}
document.head.insertAdjacentHTML('beforeend',`<style>
.cmcov{font-size:11.5px;font-weight:700;color:#7A2E8E;background:#F6EEFA;border-radius:6px;padding:2px 7px;margin:4px 0 2px;display:inline-block}
.tkaway{font-size:10px;font-weight:700;color:#B54708;background:#FEF0C7;border-radius:5px;padding:0 4px;margin-left:3px}
</style>`);
