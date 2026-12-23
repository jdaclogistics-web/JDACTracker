/* ===================== Products & services · customer tiers (23 Dec) =====================
   JDAC Sales price list: every product has a price for Distributor / Pro / Prime / Star retailer, MRP, GST,
   HSN and an inner-pack MOQ. The salesman picks the customer's tier once; every card then shows that price,
   the MRP and the margin, and ADD / + / − move in packs of the MOQ. Only the categories switched ON in
   Products & services are offered in orders (the rest stay out of the way). */
const ORD_TIER=[['db','Distributor'],['pro','Pro retailer'],['prime','Prime retailer'],['star','Star retailer']];
const ordAct=()=>ORD.cats?ORD.prod.filter(p=>ORD.cats.includes(p.cat||'Products')):ORD.prod;
const ordHasTiers=()=>ORD.prod.some(p=>p.tiers);
const ordTP=(p,t)=>p&&p.tiers&&p.tiers[t||'pro']!=null?p.tiers[t||'pro']:p?p.rate:0;
function osTierApply(){const t=OF.c.tier||'pro';OF.rate={};ORD.prod.forEach(p=>{if(p.tiers){const v=ordTP(p,t);if(v!==p.rate)OF.rate[p.id]=v}})}
/* order screen: tier bar on the products step + tier-aware cards + MOQ packs */
{const _n=A.ordNew;A.ordNew=e=>{_n(e);const o=e&&e.dataset&&e.dataset.id&&ORD.list.find(x=>x.id==e.dataset.id);if(o&&o.tier)OF.c.tier=o.tier;if(!OF.c.tier)OF.c.tier='pro';osTierApply();if(document.getElementById('osw'))osDraw()}}
{const _p=A.osPick;A.osPick=e=>{const o=ORD.list.find(x=>x.id==e.dataset.id);_p(e);if(o&&o.tier){OF.c.tier=o.tier;osTierApply();osDraw()}}}
{const _d=osDraw;osDraw=function(){_d();const w=document.getElementById('osw');if(!w||OS.step!=='items'||!ordHasTiers())return;const bar=w.querySelector('.os-bar');if(!bar||bar.querySelector('.os-tier'))return;
 bar.insertAdjacentHTML('afterbegin',`<div class="os-tier"><span>Customer type</span>${ORD_TIER.map(([k,l])=>`<button class="${(OF.c.tier||'pro')===k?'on':''}" data-a="osTier" data-t="${k}">${l}</button>`).join('')}</div>`)}}
A.osTier=e=>{OF.c.tier=e.dataset.t;osTierApply();OS.keepScroll=1;osDraw()};
osCard=function(p){const q=OF.qty[p.id]||0,r=OF.rate[p.id]!=null?OF.rate[p.id]:p.rate,mg=p.mrp&&p.mrp>r?Math.round((p.mrp-r)/p.mrp*100):null;
 return `<div class="os-p ${q?'on':''}">${p.img?`<div class="os-im"><img src="${h(p.img)}" alt="" loading="lazy"></div>`:`<div class="os-im e">${ordIco(p.n)}</div>`}<div class="os-pb">${p.brand?`<small class="os-br">${h(p.brand)}</small>`:''}<b>${h(p.n)}</b><div class="os-pr"><span>${inr(r)}</span>${p.mrp&&p.mrp>r?`<s>MRP ${inr(p.mrp)}</s>`:''}${mg!=null?`<em>${mg}% margin</em>`:''}</div>${p.moq>1?`<small class="os-moq">Pack of ${p.moq} · ${p.gst}% GST</small>`:`<small class="os-moq">${p.gst}% GST</small>`}${osStep(p.id)}</div></div>`};
{const _a=A.osAdd;A.osAdd=e=>{const p=ORD.prod.find(x=>x.id===e.dataset.id),m=p&&p.moq>1?p.moq:1;if(m===1)return _a(e);OF.qty[p.id]=(OF.qty[p.id]||0)+m;osRedrawCard(p.id);try{navigator.vibrate&&navigator.vibrate(8)}catch(x){}}}
{const _s=A.osSub;A.osSub=e=>{const p=ORD.prod.find(x=>x.id===e.dataset.id),m=p&&p.moq>1?p.moq:1;if(m===1)return _s(e);OF.qty[p.id]=Math.max(0,(OF.qty[p.id]||0)-m);osRedrawCard(p.id)}}
/* send the tier with the order */
{const _f=ordApi;ordApi=async function(m,p,b){if(m==='POST'&&p==='/api/orders'&&b&&!b.tier&&OF&&OF.c&&OF.c.tier&&document.getElementById('osw'))b.tier=OF.c.tier;if(m==='POST'&&/^\/api\/orders\/\d+$/.test(p)&&b&&b.edit&&OF&&OF.c&&OF.c.tier)b.edit.tier=OF.c.tier;return _f(m,p,b)}}
/* ---------- Products & services tab ---------- */
ordPriceTab=function(){const q=ORD.q.trim().toLowerCase(),all=[...new Map(ORD.prod.map(p=>[p.cat||'Products',0])).keys()],on=c=>!ORD.cats||ORD.cats.includes(c),adm=isAdm();
 const L=ORD.prod.filter(p=>(adm||on(p.cat||'Products'))&&(!q||(p.n+' '+(p.cat||'')+' '+(p.brand||'')).toLowerCase().includes(q)));const tiers=ordHasTiers();
 const groups=[...new Set(L.map(p=>p.cat||'Products'))];
 return `${adm?`<div class="pt-cats"><b>Categories in use</b><small>Only the ones ON show to salesmen and in New order. ${ORD.imp&&ORD.imp.from?'Price list: '+h(ORD.imp.from):''}</small><div>${all.map(c=>`<button class="${on(c)?'on':''}" data-a="ptCat" data-t="${h(c)}">${on(c)?'✓ ':''}${h(c)} <em>${ORD.prod.filter(p=>(p.cat||'Products')===c).length}</em></button>`).join('')}</div><div class="row" style="gap:6px;margin-top:6px"><button class="btn sm sec" data-a="ptAll" data-t="1">All on</button><button class="btn sm sec" data-a="ptAll" data-t="0">All off</button><span class="sp"></span><button class="btn sm sec" data-a="ordSet" data-t="price">✎ Edit products</button></div></div>`:''}
 <div class="ord-k"><div><b>${ordAct().length}</b><span>products in use</span></div><div><b>${(ORD.cats||all).length}</b><span>categories in use</span></div><div><b>${ORD.prod.length}</b><span>in the price list</span></div><div><b>${tiers?'4':'1'}</b><span>${tiers?'customer price tiers':'price'}</span></div></div>
 ${L.length?`<div class="ord-tw"><table class="ord-t pt-t"><thead><tr><th>Product</th><th>MRP</th>${tiers?ORD_TIER.map(([k,l])=>`<th>${l.replace(' retailer','')}</th>`).join(''):'<th>Price</th>'}<th>Margin</th><th>GST</th><th>HSN</th><th>Pack</th></tr></thead><tbody>
 ${groups.map(g=>`<tr class="pt-g ${on(g)?'':'off'}"><td colspan="${tiers?10:7}">${h(g)}${on(g)?'':' · not in use'}</td></tr>`+L.filter(p=>(p.cat||'Products')===g).map(p=>{const mg=p.mrp&&p.mrp>p.rate?Math.round((p.mrp-p.rate)/p.mrp*100):null;return `<tr class="${on(g)?'':'off'}"><td><b>${h(p.n)}</b>${p.brand?`<br><small>${h(p.brand)}</small>`:''}</td><td>${p.mrp?inr(p.mrp):'—'}</td>${tiers?ORD_TIER.map(([k])=>`<td>${p.tiers&&p.tiers[k]!=null?inr(p.tiers[k]):'—'}</td>`).join(''):`<td><b>${inr(p.rate)}</b></td>`}<td>${mg!=null?`<span class="oc-pay ok">${mg}%</span>`:'—'}</td><td>${p.gst}%</td><td><small>${h(p.hsn||'')}</small></td><td><small>${p.moq>1?p.moq+' inner':''}${p.mp?' · '+p.mp+' master':''}</small></td></tr>`}).join('')).join('')}</tbody></table></div>`:`<div class="empty">No products — add them in ⚙ Settings › Products</div>`}`};
async function ptSave(cats){ORD.cats=cats&&cats.length?cats:null;render();try{await ordApi('POST','/api/orders-settings',{co:ORD.co,cats:cats||[]})}catch(x){toast(x.message)}}
A.ptCat=e=>{const all=[...new Set(ORD.prod.map(p=>p.cat||'Products'))],cur=ORD.cats||all.slice(),c=e.dataset.t;const nx=cur.includes(c)?cur.filter(x=>x!==c):[...cur,c];if(!nx.length)return toast('Keep at least one category on');ptSave(nx.length===all.length?[]:nx)};
A.ptAll=e=>{const all=[...new Set(ORD.prod.map(p=>p.cat||'Products'))];if(e.dataset.t==='1')return ptSave([]);ptSave([all[0]]);toast('Now switch ON the categories you sell')};
/* the preview keeps the categories too */
{const _f=ordApi;ordApi=async function(m,p,b){if(!(typeof LIVE!=='undefined'&&LIVE&&LV.tok)&&p==='/api/orders-settings'&&b&&Array.isArray(b.cats)){return {ok:true,cats:b.cats}}return _f(m,p,b)}}
document.head.insertAdjacentHTML('beforeend',`<style>
.os-tier{display:flex;gap:6px;align-items:center;overflow-x:auto;scrollbar-width:none}.os-tier::-webkit-scrollbar{display:none}.os-tier span{font-size:12px;color:#667085;font-weight:600;flex:none}
.os-tier button{flex:none;border:1px solid #D0D5DD;background:#fff;border-radius:10px;padding:6px 11px;font:600 12.5px Inter,sans-serif;color:#344054;cursor:pointer}.os-tier button.on{background:#B8860B;border-color:#B8860B;color:#fff}
.os-br{font-size:10.5px;color:#98A2B3;text-transform:uppercase;letter-spacing:.04em;font-weight:700}.os-pr em{font-style:normal;font-size:11px;font-weight:700;color:#15803D;background:#E8F7EE;border-radius:6px;padding:1px 5px}.os-moq{font-size:11px;color:#667085}
.pt-cats{background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin-bottom:10px;display:grid;gap:4px}.pt-cats>small{color:var(--mut);font-size:12px}.pt-cats>div:first-of-type{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.pt-cats button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:5px 11px;font:600 12.5px Inter,sans-serif;color:#667085;cursor:pointer}.pt-cats button.on{background:#ECFDF3;border-color:#1F9D55;color:#14532D}.pt-cats em{font-style:normal;opacity:.6;font-weight:500}
.pt-t tr.pt-g td{background:#F4F6FA;font-weight:800;font-size:12.5px;color:#24408E}.pt-t tr.off td{opacity:.45}
</style>`);
/* Retailer Bazaar Goa runs on the JDAC price list now: no website import box there */
{const _s=A.ordSet;A.ordSet=e=>{_s(e);if(ORD.co==='rb'&&ordHasTiers())document.querySelectorAll('#ov .os-imp').forEach(x=>x.remove())}}
