/* ===================== WhatsApp click-to-chat campaigns → CRM funnel =====================
   • Om (performance marketing) gives every WhatsApp-CTA campaign a short code (e.g. LOG3) that sits at the end of its pre-filled text.
   • When a customer's first WhatsApp message contains that code, the lead is tagged with the campaign automatically.
     Until the WhatsApp API is live, the CSE pastes the customer's first message when adding the lead → same auto-tag.
   • At Booking the CSE enters the booking amount → value per campaign.
   • Ads Manager shows the funnel after the chat: Meta chats started → leads in CRM → contacted → quoted → booked → won,
     lost, irrelevant, value, cost per lead / booking and return on spend — per campaign. */
const WC_BOOK={log:'pick','log:cu':'pick',jup:'bk',gb:'ord','hr:cl':'sign','hr:js':'sel',studios:'onb','log:tr':'ver'};
D.waCode=D.waCode||{};
const wcCanEdit=()=>isAdm()||['omparvate','swapnil','himanshu'].includes(S.me);
/* every campaign that can carry a WhatsApp code: Meta campaigns from the Ads snapshot + ones added by hand */
function wcCampaigns(co){const L=[];if(typeof ADS!=='undefined')ADS.acc.forEach(a=>(ADS.C[a.k]||[]).forEach(r=>{const c=adCamp(r,a.k);if(!co||co==='all'||c.co===co)L.push({id:c.id,n:c.n,co:c.co,rt:c.rt,sp:c.sp,res:c.res,st:c.st,meta:1})}));
 Object.entries(D.waCode).forEach(([id,x])=>{if(x.manual&&(!co||co==='all'||x.co===co))L.push({id,n:x.n,co:x.co,rt:'msg',sp:+x.sp||0,res:0,st:'A'})});return L}
const wcName=id=>{const x=D.waCode[id]||{};if(x.n)return x.n;const c=wcCampaigns('all').find(c=>c.id===id);return c?c.n:'Campaign'};
const wcCodeRx=code=>new RegExp('(^|[^a-z0-9])'+String(code).replace(/[^a-z0-9]/gi,'')+'([^a-z0-9]|$)','i');
function wcDetect(t){t=String(t||'');if(!t)return null;const hit=Object.entries(D.waCode).filter(([,x])=>x.code).find(([,x])=>wcCodeRx(x.code).test(t));return hit?hit[0]:null}
/* tag leads from the customer's first message (runs before each screen draw) */
let WC_BUSY=0;
function wcAuto(){if(WC_BUSY||!Array.isArray(D.wa))return;WC_BUSY=1;let ch=0;try{const anyCode=Object.values(D.waCode).some(x=>x.code);
 D.wa.forEach(c=>{if(anyCode&&!c.camp&&!c.campChk){const m=(c.ms||[]).find(x=>x.f==='c');if(m){c.campChk=1;ch=1;const id=wcDetect(m.t);if(id){c.camp=id;c.campBy='auto';if(!c.src||c.src==='WhatsApp')c.src='WhatsApp ad';waLog(c,'Campaign: '+wcName(id)+' ('+D.waCode[id].code+')')}}}
  /* ask the owner for the booking amount when the lead reaches booking */
  const fk=crmFkOf(c),cols=crmColsOf(fk),col=crmColOfLead(c,cols);if(c._wv===undefined){c._wv=col;ch=1;return}
  if(col!==c._wv){const prev=c._wv;c._wv=col;ch=1;const bi=cols.findIndex(x=>x[0]===(WC_BOOK[fk]||WC_BOOK[fk.split(':')[0]])),ci=cols.findIndex(x=>x[0]===col),pi=cols.findIndex(x=>x[0]===prev);
   if(bi>=0&&ci>=bi&&col!=='lost'&&(pi<bi||prev==='lost')&&!c.val&&c.to===S.me)setTimeout(()=>A.wcVal({dataset:{id:c.id}}),120)}});
 if(ch)save()}catch(x){console.warn('wcAuto',x)}WC_BUSY=0}
{const _r=render;render=function(){try{wcAuto()}catch(x){}const o=_r.apply(this,arguments);try{wcPaint()}catch(x){}return o}}
/* ---------- CSE: booking amount ---------- */
A.wcVal=e=>{const c=D.wa.find(x=>x.id===e.dataset.id);if(!c)return;sheet(`<h2>Booking amount</h2><p class="sm mut">${h(c.n)}${c.camp?' · from '+h(wcName(c.camp)):''}</p><label for="wcv">Amount (₹)</label><input id="wcv" type="number" inputmode="numeric" min="0" value="${c.val||''}" placeholder="e.g. 1850"><p class="xs mut">Used to see how much business each campaign brings.</p><div class="row" style="gap:8px;margin-top:10px"><button class="btn" style="flex:1" data-a="wcValGo" data-id="${c.id}">Save</button><button class="btn sec" data-a="closeM">Later</button></div>`);setTimeout(()=>{const i=document.getElementById('wcv');if(i)i.focus()},50)};
A.wcValGo=e=>{const c=D.wa.find(x=>x.id===e.dataset.id),v=Math.round(+val('wcv')||0);if(!c)return;if(v<=0)return toast('Enter the amount');c.val=v;waLog(c,'Booking value ₹'+v.toLocaleString('en-IN'));save();closeM();render();toast('Saved ₹'+v.toLocaleString('en-IN'))};
/* ---------- new lead: paste the customer's first message ---------- */
{const _n=A.waNew;A.waNew=function(){const r=_n.apply(this,arguments);const sh=document.querySelector('.sheet');const at=sh&&sh.querySelector('label[for="wnm"]');if(at&&!document.getElementById('wnfirst')){
 const cs=wcCampaigns(typeof cmCo==='function'?cmCo():'all').filter(c=>D.waCode[c.id]&&D.waCode[c.id].code);
 at.insertAdjacentHTML('beforebegin',`<label for="wnfirst">Customer’s first message <span class="xs mut">(paste from WhatsApp)</span></label><textarea id="wnfirst" rows="2" placeholder="Paste exactly what the customer sent — the campaign is found from it"></textarea><div class="wcdet" id="wcdet"></div>
 <label for="wncamp">Campaign</label><select id="wncamp"><option value="">— not from an ad / don’t know —</option>${cs.map(c=>`<option value="${c.id}">${h(D.waCode[c.id].code)} · ${h(c.n)}</option>`).join('')}</select>`)}return r}}
document.addEventListener('input',e=>{if(e.target.id!=='wnfirst')return;const id=wcDetect(e.target.value),d=document.getElementById('wcdet'),s=document.getElementById('wncamp');if(d)d.innerHTML=id?`✓ Campaign found: <b>${h(wcName(id))}</b> (${h(D.waCode[id].code)})`:e.target.value.trim()?'No campaign code in this message — pick one below if you know it':'';if(s&&id)s.value=id});
{const _g=A.waNewGo;A.waNewGo=function(){const first=(document.getElementById('wnfirst')||{}).value||'',pick=(document.getElementById('wncamp')||{}).value||'',n=D.wa.length;const r=_g.apply(this,arguments);
 if(D.wa.length>n){const c=D.wa.find(x=>x.id===S.wac)||D.wa[0];if(first.trim()){c.ms=[{f:'c',t:first.trim(),at:nowT()},...(c.ms||[])];c.campChk=1}const id=pick||wcDetect(first);if(id){c.camp=id;c.campBy=pick&&pick!==wcDetect(first)?'cse':'auto';c.src='WhatsApp ad';waLog(c,'Campaign: '+wcName(id))}save();render()}return r}}
/* ---------- show the campaign on cards and in the lead panel ---------- */
function wcPaint(){if(S.v!=='crm'&&S.v!=='chat')return;
 document.querySelectorAll('.cmc[data-cid]').forEach(el=>{const c=D.wa.find(x=>x.id===el.dataset.cid);if(!c||!c.camp||el.querySelector('.wcchip'))return;const x=D.waCode[c.camp]||{};const t=el.querySelector('.cmn')||el;t.insertAdjacentHTML('beforeend',`<span class="wcchip" title="${h(wcName(c.camp))}">📣 ${h(x.code||'Ad')}${c.val?' · ₹'+c.val.toLocaleString('en-IN'):''}</span>`)});
 document.querySelectorAll('.cmdg').forEach(g=>{const s=g.querySelector('select[data-ch="waTo"],select[data-ch="cmStg"]');if(!s||g.querySelector('[data-ch="wcCamp"]'))return;const c=D.wa.find(x=>x.id===s.dataset.id);if(!c)return;
  const cs=wcCampaigns('all').filter(k=>D.waCode[k.id]&&D.waCode[k.id].code);
  g.insertAdjacentHTML('beforeend',`<label>Campaign<select data-ch="wcCamp" data-id="${c.id}"><option value="">Not from an ad</option>${cs.map(k=>`<option value="${k.id}" ${c.camp===k.id?'selected':''}>${h(D.waCode[k.id].code)} · ${h(k.n)}</option>`).join('')}</select></label><label>Booking value (₹)<input data-ch="wcValIn" data-id="${c.id}" type="number" min="0" value="${c.val||''}" placeholder="—" style="min-height:36px;font-size:13px"></label>`)})}
document.addEventListener('change',e=>{const d=e.target.dataset||{};if(d.ch==='wcCamp'){const c=D.wa.find(x=>x.id===d.id);if(!c)return;c.camp=e.target.value||null;c.campBy='cse';waLog(c,c.camp?'Campaign set to '+wcName(c.camp):'Campaign removed');save();render();toast('Campaign saved')}
 if(d.ch==='wcValIn'){const c=D.wa.find(x=>x.id===d.id);if(!c)return;c.val=Math.max(0,Math.round(+e.target.value||0))||null;waLog(c,'Booking value '+(c.val?'₹'+c.val.toLocaleString('en-IN'):'cleared'));save();toast('Value saved')}});
/* ---------- funnel numbers per campaign ---------- */
function wcStats(L){const o={leads:L.length,con:0,quo:0,book:0,won:0,lost:0,irr:0,open:0,val:0};
 L.forEach(c=>{const fk=crmFkOf(c),cols=crmColsOf(fk).filter(x=>x[0]!=='lost'),col=crmColOfLead(c,crmColsOf(fk)),bi=cols.findIndex(x=>x[0]===(WC_BOOK[fk]||WC_BOOK[fk.split(':')[0]])),ci=cols.findIndex(x=>x[0]===col);
  if(col==='lost'){if(/LSUN|irrel|not suitable|spam|junk|wrong/i.test(c.stg))o.irr++;else o.lost++;if(c.val)o.val+=c.val;return}
  if(ci>=1)o.con++;if(ci>=2)o.quo++;if(bi>=0&&ci>=bi)o.book++;if(col==='done'||c.stg==='Payment paid')o.won++;else o.open++;if(c.val)o.val+=c.val});return o}
const wcPerRange=()=>{const p=typeof adPer==='function'?adPer():'m';return p==='y'?[addD(TODAY,-1),addD(TODAY,-1)]:p==='w'?[addD(TODAY,-6),TODAY]:[addD(TODAY,-29),TODAY]};
function wcLeadsOf(id){const r=wcPerRange();return (D.wa||[]).filter(c=>c.camp===id&&String(c.created||c.at||'')>=r[0]&&String(c.created||c.at||'')<=r[1])}
const wcCell=(n,base)=>`<td><b>${n}</b>${base?`<small>${Math.round(n/base*100)}%</small>`:''}</td>`;
function wcTable(co){const C=wcCampaigns(co).filter(c=>(D.waCode[c.id]||{}).code||c.rt==='msg'),tracked=C.filter(c=>(D.waCode[c.id]||{}).code);
 const r=wcPerRange(),untag=(D.wa||[]).filter(c=>!c.camp&&/whatsapp/i.test(c.src||'WhatsApp')&&String(c.created||c.at||'')>=r[0]&&String(c.created||c.at||'')<=r[1]&&(co==='all'||crmFkOf(c).split(':')[0]===co));
 const rows=tracked.map(c=>{const s=wcStats(wcLeadsOf(c.id));return {c,s}}).sort((a,b)=>b.s.leads-a.s.leads||b.c.sp-a.c.sp);
 const T=rows.reduce((a,{c,s})=>({sp:a.sp+c.sp,res:a.res+(c.rt==='msg'?c.res:0),leads:a.leads+s.leads,con:a.con+s.con,quo:a.quo+s.quo,book:a.book+s.book,won:a.won+s.won,lost:a.lost+s.lost,irr:a.irr+s.irr,val:a.val+s.val}),{sp:0,res:0,leads:0,con:0,quo:0,book:0,won:0,lost:0,irr:0,val:0});
 const need=C.filter(c=>c.rt==='msg'&&c.st==='A'&&!(D.waCode[c.id]||{}).code).length;
 const stage=[['Chats started (Meta)',T.res],['Leads in CRM',T.leads],['Contacted',T.con],['Quoted',T.quo],['Booked',T.book],['Won / paid',T.won]],mx=Math.max(1,...stage.map(x=>x[1]));
 return `<div class="ad-card wcard"><div class="ad-ch"><b>WhatsApp chats → CRM funnel</b>${wcCanEdit()?`<button class="btn sm sec" data-a="wcCodes" data-co="${co}">Campaign codes${need?` <em>${need} missing</em>`:''}</button>`:''}</div>
 ${!tracked.length?`<div class="wcempty"><b>No campaign codes yet</b><p class="xs mut">Give each WhatsApp-CTA campaign a short code (e.g. LOG1) at the end of its pre-filled message. Chats with that code are tagged automatically and their whole journey shows here.</p>${wcCanEdit()?`<button class="btn sm" data-a="wcCodes" data-co="${co}">Set campaign codes</button>`:''}</div>`:`
 <div class="wcfun">${stage.map(([l,n],i)=>`<div class="wcfs"><span>${l}</span><div class="wcfb"><i style="width:${Math.max(3,n/mx*100)}%"></i></div><b>${n}</b>${i?`<em>${stage[i-1][1]?Math.round(n/stage[i-1][1]*100)+'%':'—'}</em>`:'<em></em>'}</div>`).join('')}</div>
 <div class="wcsum"><span><b>${T.lost}</b> lost</span><span><b>${T.irr}</b> irrelevant</span><span><b>₹${T.val.toLocaleString('en-IN')}</b> booked value</span><span><b>${T.book?adInr(T.sp/T.book):'—'}</b> per booking</span><span><b>${T.sp?(T.val/T.sp).toFixed(1)+'×':'—'}</b> return on spend</span></div>
 <div class="wctw"><table class="wct"><thead><tr><th>Campaign</th><th>Spent</th><th>Chats (Meta)</th><th>Leads</th><th>Contacted</th><th>Quoted</th><th>Booked</th><th>Won</th><th>Lost</th><th>Irrelevant</th><th>Value</th><th>₹ / lead</th><th>₹ / booking</th></tr></thead><tbody>
 ${rows.map(({c,s})=>`<tr><td><button class="lnk" data-a="adOpen" data-id="${c.id}"><span class="wccode">${h(D.waCode[c.id].code)}</span>${h(c.n)}</button></td><td>${adInr(c.sp)}</td><td>${c.rt==='msg'?c.res:'—'}</td>${wcCell(s.leads,c.rt==='msg'?c.res:0)}${wcCell(s.con,s.leads)}${wcCell(s.quo,s.leads)}${wcCell(s.book,s.leads)}${wcCell(s.won,s.leads)}<td>${s.lost}</td><td>${s.irr}</td><td>₹${s.val.toLocaleString('en-IN')}</td><td>${s.leads?adInr(c.sp/s.leads):'—'}</td><td>${s.book?adInr(c.sp/s.book):'—'}</td></tr>`).join('')}
 ${untag.length?`<tr class="wcun"><td>Not tagged (no code in first message)</td><td>—</td><td>—</td><td><b>${untag.length}</b></td><td colspan="9" class="xs mut">CSEs can set the campaign on these leads in CRM</td></tr>`:''}</tbody></table></div>`}
 <p class="xs mut" style="margin:8px 0 0">Leads that came in during the selected period · chats started comes from Meta, everything after it from the CRM.</p></div>`}
/* Ads Manager page + campaign detail */
{const _v=adsView;adsView=function(){const o=_v.apply(this,arguments);if((S.adPl||'meta')!=='meta')return o;const co=S.adCo||(S.stC&&AD_CO[S.stC]?S.stC:'all');return o.replace('<div class="ad-sec">Ads Manager</div>',wcTable(co)+'<div class="ad-sec">Ads Manager</div>')}}
{const _o=A.adOpen;A.adOpen=function(e){const r=_o.apply(this,arguments);const id=e.dataset.id,x=D.waCode[id]||{},sh=document.querySelector('.sheet'),at=sh&&sh.querySelector('label[for="adtg"]');if(!at)return r;
 const s=wcStats(wcLeadsOf(id));at.insertAdjacentHTML('beforebegin',`<div class="ad-sec">After the chat · CRM</div><div class="wcone">${x.code?`<div class="ad-kpi in">${[[s.leads,'leads in CRM'],[s.con,'contacted'],[s.quo,'quoted'],[s.book,'booked'],[s.won,'won'],[s.lost+' / '+s.irr,'lost / irrelevant'],['₹'+s.val.toLocaleString('en-IN'),'booked value']].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>`:'<p class="xs mut">No WhatsApp code yet — set one so chats from this campaign are tagged.</p>'}
 ${wcCanEdit()?`<div class="grid g2"><div><label for="wcc1">WhatsApp code</label><input id="wcc1" value="${h(x.code||'')}" placeholder="e.g. LOG3" maxlength="12"></div><div><label for="wct1">Pre-filled message</label><input id="wct1" value="${h(x.text||'')}" placeholder="Hi JDAC, I want a courier quote LOG3"></div></div><button class="btn sm" style="margin-top:8px" data-a="wcSaveOne" data-id="${id}">Save code</button>`:x.code?`<p class="sm">Code <b>${h(x.code)}</b> · “${h(x.text||'')}”</p>`:''}</div>`);return r}}
A.wcSaveOne=e=>{const id=e.dataset.id,code=val('wcc1').trim().toUpperCase().replace(/\s+/g,''),text=val('wct1').trim();if(!wcSetCode(id,code,text))return;save();toast(code?'Code saved — new chats with '+code+' are tagged':'Code removed');render()};
function wcSetCode(id,code,text){if(code&&!/^[A-Z0-9]{2,12}$/.test(code)){toast('Code: 2–12 letters/numbers, no spaces');return false}
 if(code){const dup=Object.entries(D.waCode).find(([k,x])=>k!==id&&x.code===code);if(dup){toast(code+' is already used by '+wcName(dup[0]));return false}
  if(text&&!wcCodeRx(code).test(text)){toast('Put the code '+code+' inside the pre-filled message');return false}}
 const prev=D.waCode[id]||{};if(!code&&!prev.manual){delete D.waCode[id];return true}D.waCode[id]={...prev,code,text,by:S.me,at:TODAY};
 /* re-check untagged leads with the new code */
 (D.wa||[]).forEach(c=>{if(!c.camp)c.campChk=0});return true}
A.wcCodes=e=>{const co=e.dataset.co||'all',C=wcCampaigns(co).filter(c=>c.rt==='msg'||(D.waCode[c.id]||{}).code).sort((a,b)=>(b.st==='A')-(a.st==='A')||b.sp-a.sp);let n=0;const pre=(AD_CO[co]?String(co).slice(0,3):'C').toUpperCase();
 sheet(`<div class="wcc"><h2>WhatsApp campaign codes</h2><p class="xs mut">Add a short code at the end of each campaign’s pre-filled message, e.g. “Hi JDAC, I need a courier quote <b>${pre}1</b>”. When a chat starts with that code, the lead is tagged with the campaign.</p>
 <div class="wccl">${C.map(c=>{const x=D.waCode[c.id]||{};n++;return `<div class="wccr" data-id="${c.id}"><div class="wccn"><b>${h(c.n)}</b><small>${c.st==='A'?'Active':'Paused'} · ${adInr(c.sp)} · ${c.rt==='msg'?c.res+' chats':'—'}</small></div><input class="wccC" value="${h(x.code||'')}" placeholder="${pre}${n}" maxlength="12" aria-label="Code"><input class="wccT" value="${h(x.text||'')}" placeholder="Pre-filled message with the code" aria-label="Pre-filled message"></div>`}).join('')||'<p class="xs mut">No WhatsApp campaigns for this company in the Ads snapshot.</p>'}</div>
 <details class="wcadd"><summary>＋ Campaign not in the list (e.g. Google, or a new one)</summary><div class="grid g2"><div><label for="wcmn">Campaign name</label><input id="wcmn"></div><div><label for="wcmc">Code</label><input id="wcmc" maxlength="12" placeholder="${pre}${n+1}"></div></div><label for="wcmt">Pre-filled message</label><input id="wcmt"><label for="wcms">Spend so far (₹, optional)</label><input id="wcms" type="number" min="0"></details>
 <button class="btn w" style="margin-top:12px" data-a="wcCodesSave" data-co="${co}">Save codes</button></div>`)};
A.wcCodesSave=e=>{const co=e.dataset.co;let ok=true,cnt=0;document.querySelectorAll('.wccr').forEach(r=>{if(!ok)return;const code=r.querySelector('.wccC').value.trim().toUpperCase().replace(/\s+/g,''),t=r.querySelector('.wccT').value.trim(),id=r.dataset.id;if(!code&&!D.waCode[id])return;if(!wcSetCode(id,code,t))ok=false;else if(code)cnt++});
 if(!ok)return;const mn=val('wcmn').trim(),mc=val('wcmc').trim().toUpperCase();if(mn&&mc){const id='m_'+nid('c');D.waCode[id]={manual:1,n:mn,co:AD_CO[co]?co:'log',sp:+val('wcms')||0};if(!wcSetCode(id,mc,val('wcmt').trim())){delete D.waCode[id];return}cnt++}
 save();closeM();render();toast(cnt+' campaign code'+(cnt===1?'':'s')+' saved')};
document.head.insertAdjacentHTML('beforeend',`<style>
.wcchip{display:inline-block;margin-top:3px;background:#FFF4E5;color:#B45309;border-radius:6px;padding:1px 6px;font-size:10.5px;font-weight:800;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.wcdet{font-size:12.5px;color:#157F43;margin:4px 0 0;min-height:16px}
.wcard .ad-ch{align-items:center}.wcard .ad-ch em{font-style:normal;background:#FDECEC;color:#C0392B;border-radius:999px;padding:0 6px;font-size:11px;margin-left:4px}
.wcempty{text-align:center;padding:10px}.wcempty p{max-width:460px;margin:6px auto 10px}
.wcfun{display:flex;flex-direction:column;gap:6px;margin:6px 0 10px}.wcfs{display:grid;grid-template-columns:150px 1fr 50px 44px;gap:8px;align-items:center;font-size:13px}.wcfs span{color:#475467}.wcfb{background:#F2F4F7;border-radius:6px;height:12px;overflow:hidden}.wcfb i{display:block;height:100%;background:#24408E;border-radius:6px}.wcfs b{text-align:right}.wcfs em{font-style:normal;font-size:11.5px;color:var(--mut)}
.wcsum{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:12.5px;color:#475467;margin-bottom:10px}.wcsum b{color:var(--ink)}
.wctw{overflow-x:auto;border:1px solid var(--line);border-radius:12px}.wct{width:100%;border-collapse:collapse;font-size:12.5px;white-space:nowrap}.wct th{background:#F8FAFC;text-align:left;font-size:11px;color:var(--mut);font-weight:800;padding:8px;text-transform:uppercase;letter-spacing:.03em}.wct td{padding:8px;border-top:1px solid #F0F2F5}.wct td small{display:block;color:var(--mut);font-size:10.5px}.wct .lnk{text-align:left;max-width:240px;overflow:hidden;text-overflow:ellipsis}.wcun td{background:#FFFBF2}
.wccode{display:inline-block;background:#24408E;color:#fff;border-radius:6px;padding:0 6px;font-size:11px;font-weight:800;margin-right:6px}
.sheet:has(.wcc){max-width:820px!important;width:min(820px,96vw)!important}
.wccl{display:flex;flex-direction:column;gap:8px;margin-top:10px}.wccr{display:grid;grid-template-columns:1.3fr 90px 1.7fr;gap:8px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:8px 10px}.wccr input{margin:0;min-height:38px}.wccn{min-width:0}.wccn b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wccn small{font-size:11.5px;color:var(--mut)}
.wcadd{margin-top:12px;border:1px dashed var(--line);border-radius:12px;padding:10px}.wcadd summary{cursor:pointer;font-weight:700;color:#24408E}
@media(max-width:700px){.wccr{grid-template-columns:1fr 90px}.wccr .wccT{grid-column:1/-1}.wcfs{grid-template-columns:110px 1fr 40px 36px;font-size:12px}}
</style>`);
