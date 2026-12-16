/* ===================== Real work plan (Darshan, 29 Nov night) =====================
   1. SMM flow for ad videos: Script/brief (Swapnil) → Shoot with the team (Swapnil) → Edit (Himanshu) → Ads live (Om) → Results.
      SMM stages + hand-over automation do the passing automatically. One task per ad set (5), each holds its 2 videos.
   2. Bahiram barter shoot day (Swapnil + Om).
   3. GovaaBazaar goal: 50 orders/day at ₹100 per order (₹5,000/day) by 31 Dec — daily numbers task + steps.
   Runs once for the company (server flag), replaces the two earlier SMM tasks. */
const TKP_FLAG='tk_plan_v3_20261129';
const TKP_SMM_STG=[{k:'brief',n:'Script / brief',c:'#7A2E8E',st:'Planning'},{k:'shoot',n:'Shoot',c:'#2F6BE0',st:'Working'},{k:'edit',n:'Edit',c:'#0B8A8A',st:'Working'},{k:'ads',n:'Ads setup',c:'#B8860B',st:'Working'},{k:'live',n:'Live · results',c:'#E8590C',st:'Review'},{k:'stuck',n:'Stuck',c:'#E03A3E',st:'Stuck'},{k:'done',n:'Completed',c:'#1F9D55',st:'Done'}];
const TKP_SMM_AUTO={shoot:{to:'swapnil',days:'1',msg:'Brief ready — please plan the shoot with the team.'},edit:{to:'himanshu',days:'2',msg:'Raw videos are in "Videos & files" — please edit (9:16, captions, hook in first 3 sec).'},ads:{to:'omparvate',days:'1',msg:'Edited videos ready — please set up the ad set and go live.'}};
function tkpRun(){const T=D.tasks,add=t=>{if(!T.some(x=>x.id===t.id))T.push(t)},base={by:'darshan',gv:TODAY,type:'One-time',log:[],start:TODAY};
 /* old two tasks go to the bin */
 D.trash=D.trash||[];['dk_vid10','dk_ads2'].forEach(id=>{const i=T.findIndex(t=>t.id===id);if(i>=0){D.trash.push({t:T[i],at:new Date().toISOString(),delBy:'darshan',why:'Replaced by ad-set flow'});T.splice(i,1)}});
 /* SMM stages + automation */
 D.tkCfg=D.tkCfg||{};D.tkCfg.smm={stages:TKP_SMM_STG,auto:TKP_SMM_AUTO};
 /* projects */
 D.tkProj=D.tkProj||[];const pj=(id,o)=>{const p=D.tkProj.find(x=>x.id===id);if(p)Object.assign(p,o);else D.tkProj.push({id,...o,by:'darshan',at:TODAY})};
 pj('pj_vid10',{team:'smm',n:'JDAC Logistics – One Campaign',co:'log',due:'2026-12-05'});
 pj('pj_bahiram',{team:'smm',n:'Bahiram barter shoot',co:(CO.bahiram?'bahiram':'studios'),due:'2026-12-06'});
 pj('pj_gb50',{team:'gb',teams:['gb','smm'],n:'GovaaBazaar → 50 orders/day @ ₹100',co:'gb',due:'2026-12-31'});
 /* 1 · five ad sets */
 TK_ANG.forEach((x,i)=>{const n=i+1;add({...base,id:'dk_as'+n,proj:'smm',pj:'pj_vid10',co:'log',o:'swapnil',with:['himanshu','omparvate'],cc:['himanshu','omparvate'],due:'2026-11-30',st:'Working',stg:'shoot',pri:'High',tags:['Ad set '+n,'Video'],
  t:`Ad set ${n} · ${x[0].split(' (')[0]} — 2 videos`,
  desc:`Angle: ${x[0]}
Hook line: “${x[1]}”

Flow (the task moves itself — just drag it to the next stage):
1. Script / brief — Swapnil writes what each video says (Ad 1 and Ad 2 must look different: different person, place or style)
2. Shoot — Swapnil gets the team (Neetu, CSEs, warehouse, anyone) to shoot. Put the raw videos in “🎬 Videos & files” (Google Drive link, shared “anyone with the link”), name them AS${n}-Ad1, AS${n}-Ad2
3. Edit — moves to Himanshu automatically: 9:16, captions, hook in first 3 sec, logo at end. Add the edited links in “Videos & files”
4. Ads setup — moves to Om automatically: ad set ${n}, ₹500/day, audience for this angle, WhatsApp code so leads show “Ad set ${n}” in the CRM
5. Live · results — Om posts daily: spend, leads, cost per lead. Target: ₹100 or less per lead/booking

Already shot: 6 of the 10 videos — tick below which ones are done.`,
  check:[{t:'Brief for Ad 1 and Ad 2',d:false},{t:'Ad 1 shot',d:false},{t:'Ad 2 shot',d:false},{t:'Ad 1 edited',d:false},{t:'Ad 2 edited',d:false},{t:'Ad set live (₹500/day) + WhatsApp code',d:false},{t:'Day 3 result: cost per lead ≤ ₹100? keep / change',d:false}]})});
 add({...base,id:'dk_newangle',proj:'smm',pj:'pj_vid10',co:'log',o:'omparvate',with:['swapnil'],cc:['swapnil'],due:'2026-12-01',st:'Planning',stg:'brief',pri:'Normal',type:'Daily',tags:['Ads','Testing'],
  t:'Daily: test one new angle + cut what is above ₹100 per lead',
  desc:`Every day (Om, with Swapnil for the video):
• Check each ad set: spend, leads, cost per lead (target ₹100 or less)
• Ad set above ₹150/lead for 3 days → pause it; below ₹100 → raise budget 20%
• Add one new angle (new ad set with 2 videos) — Swapnil makes it through the same flow
• Post the numbers in the task chat by 7 pm`});
 /* 2 · Bahiram */
 add({...base,id:'dk_bahiram',proj:'smm',pj:'pj_bahiram',co:(CO.bahiram?'bahiram':'studios'),o:'swapnil',with:['omparvate'],cc:['omparvate'],due:'2026-12-06',st:'Planning',stg:'brief',pri:'High',tags:['Bahiram','Barter','Shoot'],
  t:'Bahiram shoot day with 4–5 barter food creators',
  desc:`What: one full shoot day at Bahiram with 4–5 food creators on barter (free food for content + collab post).

Steps:
1. Shortlist 10 Pune food creators (Instagram, 5k–100k followers, real engagement)
2. Call/DM — confirm 4–5 on barter: free thali for them, they post 1 reel + story and tag Bahiram (collab post)
3. Fix the date with Bahiram (a weekday afternoon, not rush hour) and tell the kitchen
4. Shot list: thali reveal, eating reactions, kitchen, owner talk, offer
5. Shoot day: Swapnil shoots our own content too; collect all videos in “🎬 Videos & files”
6. Track: each creator's post link + views in the task chat

Done when: shoot is done, all creators have posted, links + views posted here.`,
  check:[{t:'Shortlist 10 creators',d:false},{t:'Confirm 4–5 on barter',d:false},{t:'Fix date with Bahiram',d:false},{t:'Shot list ready',d:false},{t:'Shoot day done',d:false},{t:'All creator posts live — links here',d:false}]});
 /* 3 · GovaaBazaar goal */
 D.goals=(D.goals||[]).filter(g=>!(g.id==='G1'&&/Christmas: 1,000/.test(g.t)));
 if(!D.goals.some(g=>g.id==='G_gb50'))D.goals.unshift({id:'G_gb50',kind:'daily',t:'GovaaBazaar: 50 orders a day at ₹100 per order',co:'gb',by:'2026-12-31',target:50,spendT:5000,cpoT:100,done:0,spend:0,
  ramp:[['2026-12-06',20,200],['2026-12-13',30,160],['2026-12-20',40,130],['2026-12-31',50,100]]});
 const g={g:'G_gb50',proj:'gb',pj:'pj_gb50',co:'gb'};
 add({...base,...g,id:'dk_gb_daily',o:'omparvate',due:TODAY,st:'Working',pri:'High',type:'Daily',tags:['GovaaBazaar','Daily numbers'],kpiOn:1,
  kpi:[{d:'2026-11-28',o:8,s:2419},{d:'2026-11-29',o:10,s:2485}],
  t:'Daily 7 pm: GovaaBazaar orders, ad spend, cost per order',
  desc:`Every day by 7 pm put today's numbers in “📈 Daily numbers” below: orders (from the website / Shopify, not only Meta) and Meta ad spend. The goal card on the Dashboard updates itself.

Target by 31 Dec: 50 orders/day · ₹5,000 spend/day · ₹100 per order.
Weekly checkpoints: 6 Dec 20/day (≤ ₹200) · 13 Dec 30/day (≤ ₹160) · 20 Dec 40/day (≤ ₹130) · 31 Dec 50/day (≤ ₹100).`});
 add({...base,...g,id:'dk_gb_scale',o:'omparvate',due:'2026-12-02',st:'To do',pri:'High',tags:['GovaaBazaar','Meta ads'],
  t:'Scale the winner, cut the rest (GovaaBazaar ads)',
  desc:`Meta today (29 Nov): ₹2,485 spent → 8 purchases tracked (≈ ₹310 each). Actual orders: 10.
• “Govaa | Trail 3 | 27Nov”: ₹2,223 → 6 purchases (₹371 each)
• “Govaa | Trail 2 | 14nov”: ₹261 → 2 purchases (₹131 each) — cheapest, but small
• Offer / Gift / Static / CJI (24 Nov): paused

Do:
1. Raise “Trail 2” by 20% a day while it stays under ₹200/order
2. Keep “Trail 3” only on ads under ₹300/order; turn off the rest inside it
3. Test 2 new ad sets a week with fresh creatives (from Swapnil + Himanshu)
4. Every change → one line in the task chat (what, why, date)`,
  check:[{t:'Trail 2 budget +20% (repeat daily while < ₹200)',d:false},{t:'Trail 3: off ads above ₹300/order',d:false},{t:'2 new ad sets live this week',d:false}]});
 add({...base,...g,id:'dk_gb_track',o:'omparvate',due:'2026-12-01',st:'To do',pri:'High',tags:['GovaaBazaar','Tracking'],
  t:'Fix purchase tracking — Meta saw 8 of 10 orders',
  desc:`Meta counted 8 purchases today, the store had 10. Missing orders mean Meta optimises on less data and cost per order looks higher.
• Check pixel + Conversions API purchase events in Events Manager (deduplication, value, currency)
• Test one order end-to-end
• Post the before/after match rate here`,
  check:[{t:'Events Manager: purchase event quality checked',d:false},{t:'Test order shows in Meta',d:false},{t:'Match rate posted',d:false}]});
 add({...base,...g,id:'dk_gb_creatives',proj:'smm',o:'swapnil',with:['himanshu'],cc:['himanshu','omparvate'],due:'2026-12-04',st:'Planning',stg:'brief',pri:'High',type:'Weekly',tags:['GovaaBazaar','Creatives'],
  t:'6 new GovaaBazaar ad creatives every week',
  desc:`Fresh creatives are the fastest way to bring cost per order down.
Each week: 6 creatives (3 videos + 3 statics) — gifting, unboxing, taste reaction, “Memories from Goa”, offer, reviews.
Swapnil shoots → Himanshu edits → links in “🎬 Videos & files” → Om tests them in new ad sets.`,
  check:[{t:'3 videos shot',d:false},{t:'3 statics designed',d:false},{t:'All 6 edited + uploaded here',d:false},{t:'Handed to Om',d:false}]});
 save()}
async function tkpCheck(){if(D[TKP_FLAG])return true;if(!D.tk_fresh_20261129)return false; /* after the fresh start */
 if(typeof tsOn==='function'&&tsOn()){if(!isAdm()||(typeof isZen==='function'&&isZen())||!TS.ready)return false;
  try{const r=await lapi('GET','/api/legacy/rows?tbl=app_flags&q='+TKP_FLAG+'&limit=5');if((r.rows||[]).some(x=>x.k===TKP_FLAG)){D[TKP_FLAG]=1;save();return true}
   tkpRun();D[TKP_FLAG]=1;save();await tsPush();if(typeof tksPush==='function')await tksPush(true);await lapi('POST','/api/legacy/rows',{tbl:'app_flags',data:{k:TKP_FLAG,by:S.me,note:'SMM ad-set flow, Bahiram, GovaaBazaar goal'}});render();toast('New plan added: 5 ad sets, Bahiram shoot, GovaaBazaar goal');return true}catch(x){return false}}
 tkpRun();D[TKP_FLAG]=1;save();render();return true}
{let n=0;const iv=setInterval(async()=>{n++;if(await tkpCheck()||n>150)clearInterval(iv)},2500)}

/* ---- 📈 Daily numbers inside a task (t.kpi = [{d,o,s}]) ---- */
function kpiBox(t){const K=(t.kpi||[]).slice().sort((a,b)=>b.d.localeCompare(a.d)),can=isAdm()||[t.o,...(t.with||[])].includes(S.me),td=K.find(x=>x.d===TODAY)||{};
 const g=(D.goals||[]).find(x=>x.id===t.g)||{},cpo=x=>x.o?Math.round(x.s/x.o):0;
 return `<div class="tksec kpib"><div class="tksh"><b>📈 Daily numbers</b>${g.target?`<span class="xs mut">target ${g.target}/day · ₹${g.cpoT}/order</span>`:''}</div>
 ${can?`<div class="kpif"><label>Date<input type="date" id="kpd" value="${TODAY}"></label><label>Orders<input type="number" id="kpo" min="0" value="${td.o??''}" placeholder="0"></label><label>Ad spend ₹<input type="number" id="kps" min="0" value="${td.s??''}" placeholder="0"></label><button class="btn sm" data-a="kpiSave" data-id="${t.id}">Save</button></div>`:''}
 ${K.length?`<table class="kpit"><tr><th>Day</th><th>Orders</th><th>Spend</th><th>₹/order</th></tr>${K.slice(0,10).map(x=>`<tr><td>${fmt(x.d)}</td><td><b>${x.o}</b></td><td>₹${Number(x.s).toLocaleString('en-IN')}</td><td class="${g.cpoT&&cpo(x)>g.cpoT?'bad':'ok'}">₹${cpo(x)}</td></tr>`).join('')}</table>`:'<p class="tkdesc mut">No numbers yet</p>'}</div>`}
{const _w=tkWin;tkWin=function(t){const o=_w.apply(this,arguments);return t.kpiOn?o.replace('<div class="tksec tkmed">',kpiBox(t)+'<div class="tksec tkmed">'):o}}
A.kpiSave=e=>{const t=D.tasks.find(x=>x.id===e.dataset.id);if(!t)return;const d=val('kpd')||TODAY,o=+val('kpo'),s=+val('kps');if(isNaN(o)||isNaN(s))return toast('Enter orders and spend');
 t.kpi=(t.kpi||[]).filter(x=>x.d!==d);t.kpi.push({d,o,s,by:S.me});t.kpi.sort((a,b)=>a.d.localeCompare(b.d));if(t.kpi.length>120)t.kpi=t.kpi.slice(-120);
 try{tkLog(t,{k:'msg',t:`📈 ${fmt(d)}: ${o} orders · ₹${s} spend · ₹${o?Math.round(s/o):0}/order`,to:[]})}catch(x){}save();try{tkRe(t)}catch(x){}render();toast('Saved · Dashboard goal updated')};

/* ---- Dashboard goal card for a daily target ---- */
{const _g=goalCards;goalCards=function(){const G=(D.goals||[]).filter(g=>g.kind==='daily'),rest=_g.apply(this,arguments);if(!G.length)return rest;
 const one=g=>{const tk=D.tasks.find(t=>t.g===g.id&&t.kpiOn),K=(tk&&tk.kpi||[]).slice().sort((a,b)=>a.d.localeCompare(b.d)),last=K[K.length-1]||{o:0,s:0,d:''},cpo=last.o?Math.round(last.s/last.o):0;
  const ck=(g.ramp||[]).find(r=>r[0]>=TODAY)||[g.by,g.target,g.cpoT],steps=D.tasks.filter(t=>t.g===g.id&&!t.kpiOn),dn=steps.filter(t=>t.st==='Done').length,now=steps.find(t=>t.st!=='Done');
  const max=Math.max(g.target,...K.map(x=>x.o)),bars=K.slice(-14).map(x=>`<i style="height:${Math.max(4,x.o/max*100)}%" title="${fmt(x.d)}: ${x.o} orders · ₹${x.o?Math.round(x.s/x.o):0}/order" class="${x.o>=g.target?'hit':''}"></i>`).join('');
  return `${st('Goal')}<div class="goal ggd"><div class="k">${h(CO[g.co]?CO[g.co].n:'').toUpperCase()} · BY ${fmt(g.by).toUpperCase()} · ${daysTo(g.by)} DAYS LEFT</div><h3>${h(g.t)}</h3>
  <div class="ggk"><div><b>${last.o}<small>/${g.target}</small></b><span>orders ${last.d===TODAY?'today':last.d?fmt(last.d):''}</span></div><div><b>₹${cpo}<small>/₹${g.cpoT}</small></b><span>per order</span></div><div><b>₹${Number(last.s).toLocaleString('en-IN')}<small>/₹${Number(g.spendT).toLocaleString('en-IN')}</small></b><span>ad spend</span></div><div><b>${ck[1]}</b><span>needed by ${fmt(ck[0])} (≤ ₹${ck[2]})</span></div></div>
  <div class="ggb"><div class="ggbars">${bars||'<span class="xs" style="opacity:.7">Daily numbers will show here</span>'}</div><div class="ggt" style="bottom:${g.target/max*100}%"><span>${g.target}/day</span></div></div>
  <div class="ggr">${(g.ramp||[]).map(r=>`<span class="${r[0]<TODAY?'past':''}"><b>${fmt(r[0])}</b>${r[1]}/day · ≤₹${r[2]}</span>`).join('')}</div>
  <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">${tk?`<button class="ggbtn" data-a="tOpen" data-id="${tk.id}">📈 Daily numbers · ${h(nmF(tk.o))}</button>`:''}<span class="xs" style="opacity:.85">${dn}/${steps.length} steps done</span></div>
  ${now?`<button class="now" data-a="tOpen" data-id="${now.id}" style="border:0;color:#fff;width:100%;text-align:left">${av(nm(now.o))}<div style="flex:1"><b>Now: ${h(nmF(now.o))}</b><div class="xs" style="opacity:.8">${h(now.t)} · due ${fmt(now.due)}</div></div>${ic('right')}</button>`:''}</div>`};
 const t=document.createElement('template');t.innerHTML=rest;[...t.content.querySelectorAll('.goal')].forEach(el=>{const h3=el.querySelector('h3');if(h3&&G.some(g=>g.t===h3.textContent)){const prev=el.previousElementSibling;el.remove();if(prev&&/Goal/.test(prev.textContent)&&prev.className&&!prev.querySelector('.goal'))prev.remove()}});
 return G.map(one).join('')+t.innerHTML}}
document.head.insertAdjacentHTML('beforeend',`<style>
.kpif{display:grid;grid-template-columns:1.2fr 1fr 1fr auto;gap:6px;align-items:end;margin:8px 0}.kpif label{margin:0;font-size:11px;font-weight:700;color:#667085;text-transform:uppercase}.kpif input{margin:3px 0 0!important;min-height:38px;font-size:14px!important}.kpif .btn{margin:0!important;min-height:38px}
.kpit{width:100%;border-collapse:collapse;font-size:13px}.kpit th{text-align:left;font-size:11px;color:#667085;text-transform:uppercase;padding:5px 6px;border-bottom:1px solid var(--line)}.kpit td{padding:6px;border-bottom:1px solid #F0F2F5}.kpit td.bad{color:#C0392B;font-weight:700}.kpit td.ok{color:#1F9D55;font-weight:700}
@media(max-width:560px){.kpif{grid-template-columns:1fr 1fr}.kpif .btn{grid-column:1/-1}}
.ggd .ggk{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:10px 0}.ggk>div{background:rgba(255,255,255,.1);border-radius:12px;padding:8px 10px;min-width:0}.ggk b{display:block;font-size:20px;color:#fff}.ggk b small{font-size:12px;opacity:.7;font-weight:600}.ggk span{font-size:11.5px;color:#cfe8ee}
.ggb{position:relative;height:70px;margin:4px 0 8px}.ggbars{display:flex;align-items:flex-end;gap:4px;height:100%}.ggbars i{flex:1;max-width:28px;background:rgba(255,255,255,.45);border-radius:4px 4px 0 0}.ggbars i.hit{background:#4ADE80}
.ggt{position:absolute;left:0;right:0;border-top:1.5px dashed rgba(255,255,255,.7)}.ggt span{position:absolute;right:0;top:-16px;font-size:10.5px;color:#fff;opacity:.85}
.ggr{display:flex;gap:6px;flex-wrap:wrap}.ggr span{font-size:11.5px;color:#fff;background:rgba(255,255,255,.12);border-radius:8px;padding:3px 8px}.ggr span b{margin-right:4px}.ggr span.past{opacity:.5}
.ggbtn{border:0;background:#fff;color:#0B3A4A;font:inherit;font-weight:800;font-size:13px;border-radius:10px;padding:8px 12px;cursor:pointer}
@media(max-width:560px){.ggd .ggk{grid-template-columns:1fr 1fr}}
</style>`);
/* 16 Dec (Darshan): GovaaBazaar 50 orders/day card removed from the Dashboard — it already lives in Milestones */
{const _g2=goalCards;goalCards=function(){const o=_g2.apply(this,arguments);if(!/ggd/.test(o))return o;const t=document.createElement('template');t.innerHTML=o;
 t.content.querySelectorAll('.goal.ggd').forEach(el=>{const p=el.previousElementSibling;el.remove();if(p&&!p.classList.contains('goal')&&/^\s*Goal\s*$/i.test(p.textContent||''))p.remove()});return t.innerHTML}}
