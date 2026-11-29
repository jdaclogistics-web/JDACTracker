/* ===================== CRM · sources (no JustDial), source tags on every lead, source filter, deep search =====================
   • JustDial removed (not used yet): source list, connections, sample dashboard data, settings text.
   • Every lead shows a small source tag (Meta ad · Google ad · WhatsApp · Website · Referral · Call · Walk-in · IndiaMART…)
     on the board, lists, chats and search results.
   • "Source ▾" filter beside the person filter (web) / 🏷 on phone. Works on every view incl. dashboard.
   • Deep search: name, number, company, city, source, campaign, stage, owner, value, tags, notes, every message,
     call notes, history, follow-up note. Searching "meta", "google ad", "referral" lists those leads. */
/* 1 · JustDial out */
{const i=LP_SRC.indexOf('JustDial');if(i>=0)LP_SRC.splice(i,1)}
{const i=CMH_CONN.findIndex(x=>x.k==='jd');if(i>=0)CMH_CONN.splice(i,1)}
(D.wa||[]).forEach(c=>{if(/justdial/i.test(c.src||''))c.src='Other'});
/* sample leads: give a realistic mix of sources once (most were plain "WhatsApp") */
if(!D.srcMixV3){D.srcMixV3=1;const I={},CY=['Meta ad','Google ad','WhatsApp','Referral','Meta ad','Google ad','WhatsApp'];(D.wa||[]).forEach(c=>{if((c.src||'WhatsApp')!=='WhatsApp'||c.srcSet)return;const co=(typeof coOfTeam==='function'?coOfTeam(c.team)[0]:'')||c.team;const i=I[co]=(I[co]||0);I[co]++;c.src=CY[i%CY.length]});try{save()}catch(x){}}
const CM_SRC_C={'Meta ad':['#1877F2','ⓜ'],'Google ad':['#EA4335','G'],'WhatsApp':['#128C7E','✆'],'Website':['#6941C6','🌐'],'Referral':['#B54708','🤝'],'Call':['#0B6E8A','☎'],'Walk-in':['#475467','🚶'],'IndiaMART':['#2E5AAC','IM'],'Existing customer':['#1F9D55','★'],'Other':['#667085','•']};
const cmSrcOf=c=>c.src||'WhatsApp';
const cmSrcTag=c=>{const s=cmSrcOf(c),x=CM_SRC_C[s]||CM_SRC_C.Other;return `<span class="cmsrc" style="--sc:${x[0]}" title="Source: ${h(s)}${c.camp&&typeof wcName==='function'?' · '+h(wcName(c.camp)):''}"><i>${x[1]}</i>${h(s)}${c.camp&&typeof wcName==='function'?' · '+h(wcName(c.camp)):''}</span>`};
/* 2 · tags on cards / rows after every render */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(S.v==='crm'){document.querySelectorAll('.cmc[data-cid],#main [data-a="cmOpen"][data-id],#main [data-a="waPick"][data-id],#main [data-a="kcPick"][data-id]').forEach(el=>{if(el.querySelector('.cmsrc'))return;if(!el.matches('.cmc')&&el.closest('.cmc[data-cid],.cmf,button.cmb'))return;if(el.matches('button.cmb'))return;
 const c=D.wa.find(x=>x.id===(el.dataset.cid||el.dataset.id));if(!c)return;const t=el.querySelector('.cmtg')||el.querySelector('.cmt2')||el.querySelector('.cmsrb')||el.querySelector('.wa3lm,.kcrc')||el.querySelector('small')||el;
 if(t===el)el.insertAdjacentHTML('beforeend',cmSrcTag(c));else if(t.classList.contains('cmtg'))t.insertAdjacentHTML('afterbegin',cmSrcTag(c));else t.insertAdjacentHTML('afterend',`<div class="cmsrcw">${cmSrcTag(c)}</div>`)})}}catch(x){}return o}}
/* 3 · source filter */
const cmSrcList=()=>{const C={};(typeof cmWA==='function'?cmWA():D.wa).forEach(c=>{const s=cmSrcOf(c);C[s]=(C[s]||0)+1});return Object.entries(C).sort((a,b)=>b[1]-a[1])};
{const _l=cmList;cmList=function(){const L=_l.apply(this,arguments);return S.cmsrc?L.filter(c=>cmSrcOf(c)===S.cmsrc):L}}
A.cmSrcPick=()=>{const L=cmSrcList(),all=L.reduce((a,x)=>a+x[1],0);sheet(`<h2>Leads from</h2><div class="tkpl"><button class="${!S.cmsrc?'on':''}" data-a="cmSrcGo" data-k=""><i style="background:#24408E"></i><b>All sources</b><em>${all}</em></button>${L.map(([s,n])=>{const x=CM_SRC_C[s]||CM_SRC_C.Other;return `<button class="${S.cmsrc===s?'on':''}" data-a="cmSrcGo" data-k="${h(s)}"><span class="cmsrcI" style="--sc:${x[0]}">${x[1]}</span><b>${h(s)}</b><em>${n}</em></button>`}).join('')}</div>`)};
A.cmSrcGo=e=>{S.cmsrc=e.dataset.k||null;closeM();render()};
{const _v=V.crm;V.crm=function(){let o=_v.apply(this,arguments);const on=!!S.cmsrc,x=on?(CM_SRC_C[S.cmsrc]||CM_SRC_C.Other):null;
 const b=`<button class="btn sm sec cmdb ${on?'on':''}" data-a="cmSrcPick">🏷 ${on?h(S.cmsrc):'All sources'} ▾</button>${on?'<button class="cmdx" data-a="cmSrcGo" data-k="" aria-label="All sources">✕</button>':''}`,m=`<button class="cmdm ${on?'on':''}" data-a="cmSrcPick" aria-label="Source">🏷${on?'<i></i>':''}</button>`;
 if(o.includes('data-a="cfPick">👤'))o=o.replace(/(<button class="btn sm sec cfb[^>]*data-a="cfPick">[\s\S]*?<\/button>(<button class="cmdx" data-a="cfClear"[^>]*>✕<\/button>)?)/,'$1'+b);
 else if(o.includes('class="btn sm sec cmdb'))o=o.replace('<button class="btn sm sec cmdb',b+'<button class="btn sm sec cmdb');
 if(o.includes('data-a="cfPick" aria-label="Person"'))o=o.replace(/(<button class="cmdm[^"]*" data-a="cfPick" aria-label="Person">[\s\S]*?<\/button>)/,'$1'+m);
 if(on&&isMob())o=o.replace(/(<div class="mcrh">[\s\S]*?<\/div><\/div>)/,`$1<div class="cmdbar">🏷 ${h(S.cmsrc)} <button data-a="cmSrcGo" data-k="">All sources</button></div>`);
 return o}}
/* 4 · deep search */
{const _s=cmSearch;cmSearch=function(q){const R=_s.apply(this,arguments),ql=String(q).toLowerCase().trim();if(ql.length<2)return R;const by=new Map(R.map(r=>[r.c.id,r]));
 const hit=(c,lbl,txt)=>{let r=by.get(c.id);if(!r){r={c,hits:[]};by.set(c.id,r);R.push(r)}if(!r.hits.some(x=>x[0]===lbl))r.hits.push([lbl,typeof hiQ==='function'?hiQ(String(txt),ql):h(String(txt))])};
 const words=ql.split(/\s+/).filter(Boolean),has=t=>{t=String(t||'').toLowerCase();return t&&(t.includes(ql)||words.length>1&&words.every(w=>t.includes(w)))};
 cmWA().forEach(c=>{const ci=typeof coOfTeam==='function'?coOfTeam(c.team):[];
  if(has(cmSrcOf(c)))hit(c,'Source',cmSrcOf(c));
  if(c.camp&&typeof wcName==='function'&&has(wcName(c.camp)))hit(c,'Campaign',wcName(c.camp));
  if(has(c.stg))hit(c,'Stage',c.stg);
  if(c.to&&has(nmF(c.to)))hit(c,'Owner',nmF(c.to));
  if(c.cover&&has(nmF(c.cover)))hit(c,'Covering',nmF(c.cover));
  if(has(ci[1])||has(ci[3]))hit(c,'Company',ci[1]||ci[3]);
  ['city','co','comp','firm','email','addr','gst','info'].forEach(k=>{if(c[k]&&typeof c[k]==='string'&&has(c[k])&&k!=='info')hit(c,k==='email'?'Email':k==='city'?'City':k==='gst'?'GST':'Details',c[k])});
  if(c.val&&String(c.val).includes(ql.replace(/[^\d]/g,''))&&/\d/.test(ql))hit(c,'Value','₹'+c.val);
  if(c.fu&&has(c.fu.t))hit(c,'Follow-up',c.fu.t);
  (c.log||[]).forEach(l=>{if(has(l.t))hit(c,'History',l.t)});
  (c.calls||[]).forEach(x=>{if(has(x.note||x.n||x.out))hit(c,'Call',x.note||x.n||x.out)});
  (D.calls||[]).forEach(x=>{if((x.lead===c.id||x.cid===c.id)&&has(x.note||x.out))hit(c,'Call',x.note||x.out)});
 });
 return R}}
{const _sv=searchView;searchView=function(){let o=_sv.apply(this,arguments);o=o.replace('names, numbers, tags, every WhatsApp message and note','names, numbers, source, campaign, stage, owner, company, tags, messages, notes, calls, history');
 (D.wa||[]).forEach(c=>{const k=`data-a="cmOpen" data-id="${c.id}"`;if(o.includes(k))o=o.replace(new RegExp(`(${k}[^>]*>[\\s\\S]*?)(<span class="stgp">)`),(m,a1,a2)=>a1+cmSrcTag(c)+a2)});return o}}
/* placeholder text */
{const _v=V.crm;V.crm=function(){return _v.apply(this,arguments).replace(/placeholder="Search (any customer:|customers —)[^"]*"/,isMob()?'placeholder="Search anything"':'placeholder="Search anything — name, number, source (Meta, Google), stage, owner, message…"')}}
document.head.insertAdjacentHTML('beforeend',`<style>
.cmsrc{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;color:var(--sc);background:color-mix(in srgb,var(--sc) 10%,#fff);border:1px solid color-mix(in srgb,var(--sc) 25%,#fff);border-radius:999px;padding:1px 8px 1px 3px;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis;line-height:16px;vertical-align:middle}
.cmsrc i{font-style:normal;width:15px;height:15px;border-radius:50%;background:var(--sc);color:#fff;display:grid;place-items:center;font-size:9px;font-weight:800;flex:none}
.cmsrcw{margin-top:4px;line-height:1}.cmtg .cmsrc{margin-right:4px}.cmsri .cmsrc{margin:0}
.cmc>.cmsrcw{margin:2px 0 4px}
@media(max-width:820px){html.mob .mcrh .cmdm{width:40px!important;min-width:40px!important;height:40px!important;padding:0!important;font-size:16px}html.mob .mcrh{gap:5px!important}}
.cmsrcI{width:26px;height:26px;border-radius:8px;background:var(--sc);color:#fff;display:grid;place-items:center;font-size:12px;font-weight:800;flex:none}
</style>`);
