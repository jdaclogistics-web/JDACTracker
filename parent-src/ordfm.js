/* ===================== FMCG · three websites, one product list (23 Dec) =====================
   One "FMCG · Govaa" company in Orders with three sub-panels — every order says which website / customer set it came from:
   GovaaBazaar.in  = D2C customers, sold at MRP              (run by Swapnil)
   RetailerBazaar.in = retailers, Pro / Prime / Star price    (run by Atmaram — orders + packing / dispatch / delivery board)
   DistributorBazaar.in = distributors, Distributor DP        (DP = delivery price incl. GST; basic = before GST)
   "All FMCG" shows every order of the three together. The channel owner assigns each order to a team person. */
const FM=['gb','rb','db'];const isFm=c=>c==='fmcg'||FM.includes(c);
const FM_I={fmcg:['All FMCG','every website','#B8860B'],gb:['GovaaBazaar.in','D2C customers · MRP','#7a4a26'],rb:['RetailerBazaar.in','Retailers · Pro / Prime / Star','#B8860B'],db:['DistributorBazaar.in','Distributors · DP','#4B5E2A']};
ORD_ST.db=ORD_ST.rb;ORD_ST.fmcg=ORD_ST.rb;
ORD.own=ORD.own||{gb:{own:['swapnil'],team:[]},rb:{own:['atmaram'],team:['yogesh']},db:{own:[],team:[]}};
const fmNm=k=>(P[k]&&P[k].n)||(k?k[0].toUpperCase()+k.slice(1):'');
const fmPeople=co=>{const O=ORD.own[co]||{own:[],team:[]};return [...new Set([...(O.own||[]),...(O.team||[])])]};
const fmOwner=co=>{try{return isTop()||isAdm()||((ORD.own[co]||{}).own||[]).includes(S.me)}catch(e){return false}};
const fmChP=(p,co)=>{const t=p.tiers||{},v=co==='gb'?p.mrp:co==='db'?t.db:t.pro;return {...p,rate:v!=null?v:p.rate}};
/* data: owners come with every load; owners + team get the full Orders panel */
{const _f=ordApi;ordApi=async function(m,p,b){
 const live=typeof LIVE!=='undefined'&&LIVE&&LV&&LV.tok;
 if(!live&&m==='GET'&&/co=(fmcg|db)\b/.test(p)){const co=p.match(/co=(\w+)/)[1],R=await _f(m,p.replace(/co=\w+/,'co=rb'),b);let O=R.orders||[];if(co==='fmcg'){for(const c of ['gb','db']){try{const x=await _f(m,p.replace(/co=\w+/,'co='+c),b);O=O.concat(x.orders||[])}catch(e){}}O.sort((a,b)=>b.id-a.id)}else O=O.filter(o=>o.co==='db');return {...R,orders:O,products:(R.products||[]).map(x=>fmChP(x,co==='fmcg'?'rb':co))}}
 if(!live&&m==='GET'&&/co=gb\b/.test(p)){const R=await _f(m,p,b),Rb=await _f(m,p.replace(/co=gb/,'co=rb'),b);if((Rb.products||[]).some(x=>x.tiers))return {...R,products:Rb.products.map(x=>fmChP(x,'gb'))};return R}
 if(!live&&m==='POST'&&p==='/api/orders'&&b&&b.co==='db'){const r=await _f(m,p,{...b,co:'rb'});if(r&&r.order){r.order.co='db';r.order.inv_no=r.order.inv_no.replace(/^RB/,'DB')}return r}
 if(!live&&m==='POST'&&/^\/api\/orders\/\d+$/.test(p)&&b&&b.asg!==undefined){const o=ORD.list.find(x=>x.id==p.split('/').pop());if(o){o.asg=b.asg||null;(o.log=o.log||[]).push({at:new Date().toISOString(),by:(P[S.me]||{}).n,t:b.asg?'Assigned to '+(b.asgName||b.asg):'Unassigned'})}return {ok:true,order:o}}
 if(!live&&p==='/api/orders-settings'&&b&&b.owners){return {ok:true,owners:{...ORD.own,...b.owners}}}
 const r=await _f(m,p,b);
 if(m==='GET'&&/^\/api\/orders\?co=/.test(p)&&r){if(r.owners)ORD.own=r.owners;if(isFm((p.match(/co=(\w+)/)||[])[1])&&r.access){const k=[].concat(...FM.map(fmPeople));r.access={...r.access,full:[...new Set([...(r.access.full||[]),...k])]}}}
 return r}}
/* owners land on their own website's panel */
{const _l=ordLoad;ordLoad=async f=>{await _l(f);if(!ORD._fmHome&&ORD.co==='fmcg'&&!isTop()&&!isAdm()){ORD._fmHome=1;const mine=FM.filter(c=>fmPeople(c).includes(S.me));if(mine.length===1){ORD.co=mine[0];ORD.list=[];ORD.at=0;return _l(true)}}}}
/* website picker: a second dropdown right next to the FMCG company picker */
function ordSubDD(){if(!isFm(ORD.co)||isMob())return '';const I=FM_I[ORD.co]||FM_I.fmcg,cnt=c=>c==='fmcg'?ORD.list.length:ORD.list.filter(o=>o.co===c).length;
 return `<div class="ccdd fm-dd ${S.fmdd?'open':''}"><button class="ccbtn" data-a="fmDD" aria-haspopup="listbox" aria-expanded="${!!S.fmdd}" style="--cc:${I[2]}"><span class="cctx"><b>${h(I[0])}</b><small>${h(I[1])}</small></span><span class="ccchev">▾</span></button>
 ${S.fmdd?`<div class="ccmenu" role="listbox">${['fmcg',...FM].map(c=>{const [n,d,col]=FM_I[c],own=c==='fmcg'?'':((ORD.own[c]||{}).own||[]).map(fmNm).join(', ');return `<button role="option" class="${ORD.co===c?'on':''}" data-a="fmSub" data-t="${c}" style="--cc:${col}"><span class="ccav">${h(n.slice(0,2).toUpperCase())}</span><span class="cctx"><b>${h(n)}</b><small>${h(d)}${own?' · '+h(own):''}${ORD.co===c?' · '+cnt(c)+' orders':''}</small></span></button>`}).join('')}</div>`:''}</div>`}
A.fmDD=()=>{S.fmdd=!S.fmdd;S.ocdd=false;render()};
document.addEventListener('click',e=>{if(S.fmdd&&S.v==='orders'&&!(e.target.closest&&e.target.closest('.fm-dd'))){S.fmdd=false;render()}},true);
A.fmSub=e=>{S.fmdd=false;A.ordCo({dataset:{t:e.dataset.t}})};
/* cards: which website the order came from + who it is assigned to */
const fmTag=o=>(ORD.co==='fmcg'&&FM_I[o.co]?`<span class="fm-tag" style="--fc:${FM_I[o.co][2]}">${h(FM_I[o.co][0].replace('.in',''))}</span>`:'')+(o.asg?`<span class="fm-asg">👤 ${h(fmNm(o.asg))}</span>`:'');
{const _k=ordKc;ordKc=function(o,mob){const x=_k(o,mob),t=fmTag(o);if(!t)return x;const i=x.indexOf('<div class="cmtg">');return i<0?x:x.slice(0,i)+`<div class="fm-tags">${t}</div>`+x.slice(i)}}
{const _c=ordCard;ordCard=function(o){const x=_c(o),t=fmTag(o);if(!t)return x;const i=x.indexOf('<div class="oc-pics">');return i<0?x:x.slice(0,i)+`<div class="fm-tags">${t}</div>`+x.slice(i)}}
/* order window: Website + Assigned to */
{const _o=A.ordOpen;A.ordOpen=e=>{_o(e);const o=ORD.list.find(x=>x.id==(e.dataset&&e.dataset.id));if(!o||!isFm(o.co))return;const w=document.querySelector('#ov .od-who');if(!w)return;
 const ppl=fmPeople(o.co).concat(typeof ordWhTeam==='function'?(ordWhTeam()||[]).map(x=>{const n=String(x.k||x).toLowerCase();return STAFF.find(k=>k===n||fmNm(k).toLowerCase()===n)||n.split(' ')[0]}):[]).filter((k,i,a)=>k&&typeof k==='string'&&a.indexOf(k)===i);
 const I=FM_I[o.co]||FM_I.rb,can=fmOwner(o.co);
 w.insertAdjacentHTML('afterend',`<div class="fm-od"><span class="fm-tag" style="--fc:${I[2]}">${h(I[0])}</span><small>${h(I[1])}${o.tier&&o.co==='rb'?' · '+h({pro:'Pro',prime:'Prime',star:'Star'}[o.tier]||o.tier)+' retailer':''}</small><span class="sp"></span><label>Assigned to ${can?`<select data-a="fmAsg" data-id="${o.id}"><option value="">— nobody —</option>${ppl.map(k=>`<option value="${h(k)}" ${o.asg===k?'selected':''}>${h(fmNm(k))}</option>`).join('')}</select>`:`<b>${o.asg?h(fmNm(o.asg)):'—'}</b>`}</label></div>`);
 const sel=document.querySelector('#ov [data-a="fmAsg"]');if(sel){sel.onclick=ev=>ev.stopPropagation();sel.onchange=async()=>{const v=sel.value;try{const r=await ordApi('POST','/api/orders/'+o.id,{asg:v,asgName:fmNm(v)});const i=ORD.list.findIndex(x=>x.id===o.id);if(r&&r.order&&i>=0)ORD.list[i]=r.order;render();toast(v?'Assigned to '+fmNm(v):'Unassigned')}catch(x){toast(x.message)}}}}}
/* New order from "All FMCG": first pick the website, then the usual screen with that website's prices */
{const _n=A.ordNew;A.ordNew=async e=>{const id=e&&e.dataset&&e.dataset.id,o=id&&ORD.list.find(x=>x.id==id);
 if(ORD.co==='fmcg'){if(o&&FM.includes(o.co)){ORD.co=o.co;await ordLoad(true);return _n(e)}
  return sheet(`<h2>New order · which website?</h2><div class="fm-pick">${FM.map(c=>{const [n,d,col]=FM_I[c];return `<button style="--fc:${col}" data-a="fmNew" data-t="${c}"><b>${h(n)}</b><small>${h(d)}</small></button>`}).join('')}</div>`)}
 return _n(e)}}
A.fmNew=async e=>{closeM();ORD.co=e.dataset.t;ORD.list=[];ORD.at=0;render();await ordLoad(true);A.ordNew({dataset:{}})};
/* customer type per website: retailers pick Pro / Prime / Star; distributors pay DP; D2C pays MRP */
const fmTierDef=()=>({rb:'pro',db:'db',gb:'mrp'})[ORD.co]||'pro';
{const _t=osTierApply;osTierApply=function(){if(!OF.c.tier||(ORD.co!=='rb'&&OF.c.tier!==fmTierDef()))OF.c.tier=fmTierDef();if(ORD.co!=='rb'){OF.rate={};return}return _t()}}
{const _d=osDraw;osDraw=function(){_d();const w=document.getElementById('osw');if(!w)return;if(ORD.co!=='rb')w.querySelectorAll('.os-tier').forEach(x=>x.remove());else w.querySelectorAll('.os-tier button[data-t="db"]').forEach(x=>x.remove());
 if(OS.step==='items'&&FM_I[ORD.co]){const bar=w.querySelector('.os-bar');if(bar&&!bar.querySelector('.fm-who'))bar.insertAdjacentHTML('afterbegin',`<div class="fm-who" style="--fc:${FM_I[ORD.co][2]}"><b>${h(FM_I[ORD.co][0])}</b><small>${h(FM_I[ORD.co][1])}</small></div>`)}}}
{const _c=osCard;osCard=function(p){let x=_c(p);if(ORD.co==='db'){const r=OF.rate[p.id]!=null?OF.rate[p.id]:p.rate,bs=r*100/(100+(+p.gst||0));x=x.replace('<small class="os-moq">',`<small class="os-moq">Basic ${inr(Math.round(bs*100)/100)} + GST · `)}return x}}
/* Products & services: one list for all three websites, each website's price side by side */
{const _p=ordPriceTab;ordPriceTab=function(){let x=_p();if(!isFm(ORD.co))return x;
 x=x.replace('<th>MRP</th>','<th>MRP<br><small>GovaaBazaar</small></th>').replace('<th>Distributor</th>','<th>Distributor DP<br><small>DistributorBazaar</small></th>').replace('<th>Pro</th>','<th>Pro<br><small>RetailerBazaar</small></th>');
 return `<div class="fm-note">Same products on all three websites — only the price and the customer change. Distributor DP is the delivery price incl. GST; basic = before GST.</div>`+x}}
/* Settings: who runs each website */
{const _s=A.ordSet;A.ordSet=e=>{_s(e);if(!isFm(ORD.co))return;document.querySelectorAll('#ov .os-imp').forEach(x=>x.remove());const f=document.querySelector('#ov .of');if(!f||!isAdm()&&!isTop())return;
 const all=STAFF.slice().sort((a,b)=>fmNm(a).localeCompare(fmNm(b)));
 f.insertAdjacentHTML('afterbegin',`<div class="fm-own"><b>Who runs each website</b><small>The owner sees all its orders, moves the board (packing → dispatch → delivery) and assigns orders to the team.</small>${FM.map(c=>{const O=ORD.own[c]||{own:[],team:[]};return `<div class="fm-or" data-co="${c}"><span class="fm-tag" style="--fc:${FM_I[c][2]}">${h(FM_I[c][0])}</span><label>Owner<select data-fo="own">${['',...all].map(k=>`<option value="${h(k)}" ${(O.own||[])[0]===k?'selected':''}>${k?h(fmNm(k)):'— none —'}</option>`).join('')}</select></label><label>Team<input data-fo="team" value="${h((O.team||[]).map(fmNm).join(', '))}" placeholder="names, comma separated"></label></div>`}).join('')}<button class="btn sm" data-a="fmOwnSave" style="justify-self:start">Save owners</button></div>`)}}
A.fmOwnSave=async()=>{const nk=n=>{const t=n.trim().toLowerCase();return STAFF.find(k=>k===t||fmNm(k).toLowerCase()===t||fmNm(k).toLowerCase().split(' ')[0]===t)||t.split(' ')[0]};const v={};
 document.querySelectorAll('#ov .fm-or').forEach(r=>{const own=r.querySelector('[data-fo="own"]').value;v[r.dataset.co]={own:own?[own]:[],team:r.querySelector('[data-fo="team"]').value.split(',').map(x=>x.trim()).filter(Boolean).map(nk)}});
 try{const r=await ordApi('POST','/api/orders-settings',{co:ORD.co,owners:v});ORD.own=r.owners||{...ORD.own,...v};toast('Owners saved');render()}catch(x){toast(x.message)}};
/* Accounts: in All FMCG, money per website */
{const _a=ordInvs;ordInvs=function(L,emp){const x=_a(L,emp);if(ORD.co!=='fmcg')return x;const live=o=>!ORD.st.x.includes(o.status);
 const rows=FM.map(c=>{const X=L.filter(o=>o.co===c&&live(o)),s=X.reduce((a,o)=>a+o.total,0),g=X.filter(o=>o.paid).reduce((a,o)=>a+o.total,0),t=X.reduce((a,o)=>a+o.gst,0);return `<tr data-a="fmSub" data-t="${c}"><td><span class="fm-tag" style="--fc:${FM_I[c][2]}">${h(FM_I[c][0])}</span><br><small>${h(FM_I[c][1])}</small></td><td>${X.length}</td><td><b>${inr(s)}</b></td><td>${inr(t)}</td><td style="color:#15803D">${inr(g)}</td><td style="color:#B45309">${inr(s-g)}</td></tr>`}).join('');
 return `<div class="ord-tw" style="margin-bottom:12px"><table class="ord-t"><thead><tr><th>Website</th><th>Invoices</th><th>Sales</th><th>GST</th><th>Received</th><th>To collect</th></tr></thead><tbody>${rows}</tbody></table></div>`+x}}
document.head.insertAdjacentHTML('beforeend',`<style>
.fm-dd .ccbtn{min-width:190px}.fm-dd .ccbtn .cctx b{white-space:nowrap}.fm-sub{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 0 10px;padding:2px}.fm-sub::-webkit-scrollbar{display:none}
.fm-sub button{flex:none;display:grid;grid-template-columns:auto auto;column-gap:8px;align-items:center;text-align:left;border:1px solid var(--line,#E4E7EC);background:#fff;border-radius:12px;padding:8px 12px;cursor:pointer;font-family:inherit;border-left:4px solid var(--fc)}
.fm-sub button b{font-size:13.5px;color:#101828}.fm-sub button small{grid-column:1;font-size:11.5px;color:#667085}.fm-sub button em{grid-row:1/3;grid-column:2;font-style:normal;font-weight:800;font-size:12px;background:var(--fc);color:#fff;border-radius:999px;padding:2px 8px}
.fm-sub button.on{background:color-mix(in srgb,var(--fc) 10%,#fff);border-color:var(--fc)}
.fm-tags{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}.fm-tag{display:inline-block;font-size:11px;font-weight:700;color:var(--fc);background:color-mix(in srgb,var(--fc) 12%,#fff);border-radius:6px;padding:2px 7px}.fm-asg{font-size:11px;font-weight:600;color:#344054;background:#F2F4F7;border-radius:6px;padding:2px 7px}
.fm-od{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0;padding:8px 10px;background:#F9FAFB;border:1px solid var(--line,#E4E7EC);border-radius:10px}.fm-od small{color:#667085}.fm-od label{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600}.fm-od select{border:1px solid #D0D5DD;border-radius:8px;padding:5px 8px;font:inherit}
.fm-pick{display:grid;gap:8px}.fm-pick button{display:grid;text-align:left;gap:2px;padding:14px;border:1px solid var(--line,#E4E7EC);border-left:5px solid var(--fc);border-radius:12px;background:#fff;cursor:pointer;font-family:inherit}.fm-pick b{font-size:15px}.fm-pick small{color:#667085}
.fm-who{display:flex;align-items:baseline;gap:8px;padding:2px 2px 6px}.fm-who b{color:var(--fc);font-size:13px}.fm-who small{color:#667085;font-size:12px}
.fm-note{font-size:12.5px;color:#475467;background:#FFFBEB;border:1px solid #FDE68A;border-radius:10px;padding:8px 10px;margin-bottom:10px}
.fm-own{display:grid;gap:8px;background:#F9FAFB;border:1px solid var(--line,#E4E7EC);border-radius:12px;padding:12px;margin-bottom:14px}.fm-own>small{color:#667085;font-size:12px}
.fm-or{display:grid;grid-template-columns:150px 1fr 1.4fr;gap:8px;align-items:end}.fm-or label{display:grid;gap:3px;font-size:12px;color:#475467}.fm-or select,.fm-or input{border:1px solid #D0D5DD;border-radius:8px;padding:7px 8px;font:inherit}
@media(max-width:700px){.fm-or{grid-template-columns:1fr}}
</style>`);

/* phone: the three websites as a chip row under the header (no room for a second dropdown) */
{const _v=V.orders;V.orders=function(){const x=_v.apply(this,arguments);if(!isMob()||!isFm(ORD.co)||typeof x!=='string')return x;const m='<div class="cmbar"><div class="mtabs">',i=x.indexOf(m);if(i<0)return x;
 const row=`<div class="fm-chips">${['fmcg',...FM].map(c=>{const [n,,col]=FM_I[c];return `<button class="${ORD.co===c?'on':''}" style="--fc:${col}" data-a="fmSub" data-t="${c}">${h(c==='fmcg'?'All FMCG':n.replace('.in',''))}</button>`}).join('')}</div>`;return x.slice(0,i)+row+x.slice(i)}}
document.head.insertAdjacentHTML('beforeend',`<style>.fm-chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 0 8px;padding:2px}.fm-chips::-webkit-scrollbar{display:none}.fm-chips button{flex:none;border:1px solid var(--line,#E4E7EC);background:#fff;border-radius:999px;padding:6px 12px;font:700 12.5px Inter,sans-serif;color:#344054;cursor:pointer}.fm-chips button.on{background:var(--fc);border-color:var(--fc);color:#fff}</style>`);
