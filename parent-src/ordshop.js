/* ===================== Salesman order screen — like govaabazaar.in "Build your box" (23 Dec) =====================
   Full-screen, phone-first: 1) pick the shop (search existing customers or add a new one) 2) tap products
   from the price list — photos, category chips, search, ＋ / − 3) the bar at the bottom shows items and ₹ —
   Review › payment, discount, note → Place order. Catalogue comes from Setup (imported from retailerbazaar.in). */
const OS={q:'',cat:'all',step:'shop',cq:''};
const osPast=()=>{const m=new Map();for(const o of ORD.list){const k=(String(o.mobile||'').replace(/\D/g,'').slice(-10))||(o.shop||o.cust).toLowerCase();if(!m.has(k))m.set(k,o)}return [...m.values()]};
const osCats=()=>{const m=new Map();ordAct().forEach(p=>{const c=p.cat||'Products';m.set(c,(m.get(c)||0)+1)});return [...m.entries()]};
const osLines=()=>ordLines();
const osSum=()=>{const P=ordPrice(osLines(),ORD.prod),disc=Math.min(P.total,+OF.c.disc||0);return {...P,disc,pay:P.total-disc,pcs:P.items.reduce((a,i)=>a+i.qty,0)}};
A.ordNew=e=>{const o=e&&e.dataset&&e.dataset.id&&ORD.list.find(x=>x.id==e.dataset.id);OF.id=o?o.id:null;OF.qty={};OF.rate={};OF.extra=[];
 OF.c=o?{cust:o.cust,mobile:o.mobile||'',shop:o.shop||'',city:o.city||'',address:o.address||'',gstin:o.gstin||'',pay:o.pay||'',wh:o.wh||'',disc:o.disc||0,note:o.note||'',src:o.src,picked:1}:{src:ORD.co==='rb'?'Retailer Bazaar':ORD.co==='gb'?'GovaaBazaar.com':'Sales',wh:ORD.co==='rb'||ORD.co==='gb'?'Goa · Porvorim':'',picked:0};
 if(o)o.items.forEach(i=>{if(i.id&&ORD.prod.some(p=>p.id===i.id)){OF.qty[i.id]=i.qty;const p=ORD.prod.find(x=>x.id===i.id);if(p&&p.rate!==i.rate)OF.rate[i.id]=i.rate}else OF.extra.push({n:i.n,qty:i.qty,rate:i.rate})});
 OS.q='';OS.cat='all';OS.cq='';OS.step=o||OF.c.picked?'items':'shop';try{closeM()}catch(x){}
 const go=()=>osDraw();if(!ORD.prod.length&&!ORD.at)ordLoad(true).then(go);else go()};
function osDraw(){let w=document.getElementById('osw');if(!w){document.body.insertAdjacentHTML('beforeend','<div id="osw" class="osw" role="dialog" aria-label="New order"></div>');w=document.getElementById('osw');w.addEventListener('input',osInput);history.pushState({os:1},'')}
 const coN=(ORD_CO.find(x=>x[0]===ORD.co)||[])[1]||'',c=OF.c,sum=osSum();
 const top=`<div class="os-top"><button class="os-ib" data-a="osClose" aria-label="Close">✕</button><div class="os-tt"><b>${OF.id?'Edit order':'New order'}</b><small>${h(coN)}${ORD.seller.addr?' · '+h(ORD.seller.addr):''}</small></div>
  ${OS.step!=='shop'&&c.picked?`<button class="os-cust" data-a="osStep" data-t="shop">${av(c.shop||c.cust)}<span><b>${h(c.shop||c.cust)}</b><small>${h([c.shop?c.cust:'',c.mobile,c.city].filter(Boolean).join(' · '))}</small></span><i>Change</i></button>`:''}</div>`;
 let body='';
 if(OS.step==='shop'){const q=OS.cq.trim().toLowerCase(),L=osPast().filter(o=>!q||((o.shop||'')+' '+o.cust+' '+(o.mobile||'')+' '+(o.city||'')).toLowerCase().includes(q)).slice(0,30);
  body=`<div class="os-sec"><h2>Who is this order for?</h2><div class="os-search">${ic('search')}<input id="os-cq" value="${h(OS.cq)}" placeholder="Search shop, name or mobile" autocomplete="off" inputmode="search"></div>
  <div class="os-shops">${L.map(o=>`<button class="os-shop" data-a="osPick" data-id="${o.id}">${av(o.shop||o.cust)}<span><b>${h(o.shop||o.cust)}</b><small>${h([o.shop?o.cust:'',o.mobile,o.city].filter(Boolean).join(' · '))}</small></span><i>›</i></button>`).join('')||`<div class="os-none">${q?'No shop found — add it below':'No customers yet — add the first one below'}</div>`}</div>
  <div class="os-new"><b>＋ New customer</b><div class="of2"><label>Shop name<input id="os-shop" value="${h(c.picked?'':c.shop||'')}" placeholder="e.g. Coastal Mart"></label><label>Owner / contact<input id="os-cust" value="${h(c.picked?'':c.cust||'')}" placeholder="Name"></label></div><div class="of2"><label>Mobile<input id="os-mob" type="tel" inputmode="tel" value="${h(c.picked?'':c.mobile||'')}" placeholder="10-digit mobile"></label><label>Area / city<input id="os-city" value="${h(c.picked?'':c.city||'')}" placeholder="e.g. Mapusa"></label></div>
  <button class="btn w" data-a="osNewCust">Continue to products ›</button></div></div>`}
 else if(OS.step==='items'){const q=OS.q.trim().toLowerCase(),cats=osCats(),P=ordAct().filter(p=>(OS.cat==='all'||(p.cat||'Products')===OS.cat)&&(!q||(p.n+' '+(p.cat||'')).toLowerCase().includes(q)));
  body=`<div class="os-bar"><div class="os-search">${ic('search')}<input id="os-q" value="${h(OS.q)}" placeholder="Search ${ordAct().length} products" autocomplete="off" inputmode="search"></div>
  ${cats.length>1?`<div class="os-cats"><button class="${OS.cat==='all'?'on':''}" data-a="osCat" data-t="all">All <em>${ordAct().length}</em></button>${cats.map(([k,n])=>`<button class="${OS.cat===k?'on':''}" data-a="osCat" data-t="${h(k)}">${h(k)} <em>${n}</em></button>`).join('')}</div>`:''}</div>
  <div class="os-grid">${P.map(osCard).join('')||`<div class="os-none">${ORD.prod.length?'No product matches':'No price list yet — an admin adds products in Orders › Setup'}</div>`}</div>
  <div class="os-xtra"><button class="btn sm sec" data-a="osX">＋ Item not in the list</button>${(OF.extra||[]).map((x,i)=>`<div class="of-xr"><input data-osx="${i}" data-k="n" value="${h(x.n||'')}" placeholder="Item"><input data-osx="${i}" data-k="qty" inputmode="numeric" value="${x.qty||''}" placeholder="Qty"><input data-osx="${i}" data-k="rate" inputmode="decimal" value="${x.rate||''}" placeholder="₹ rate"><button data-a="osXd" data-i="${i}" aria-label="Remove">×</button></div>`).join('')}</div>`}
 else{body=`<div class="os-sec"><h2>Review order</h2><div class="os-rev">${sum.items.map(i=>{const p=ORD.prod.find(x=>x.id===i.id);return `<div class="os-rl">${p&&p.img?`<img src="${h(p.img)}" alt="" loading="lazy">`:`<i>${ordIco(i.n)}</i>`}<span><b>${h(i.n)}</b><small>${inr(i.rate)} × ${i.qty}</small></span>${p?osStep(p.id):''}<em>${inr(i.amt)}</em></div>`}).join('')||'<div class="os-none">No products yet</div>'}</div>
  <div class="of2"><label>Payment<select id="os-pay">${['','Cash','UPI','Credit (pay later)','Prepaid','COD','Bank transfer'].map(x=>`<option value="${x}" ${c.pay===x?'selected':''}>${x||'Not yet'}</option>`).join('')}</select></label><label>Discount ₹<input id="os-disc" inputmode="decimal" value="${c.disc||''}" placeholder="0"></label></div>
  <label class="os-l">Note<input id="os-note" value="${h(c.note||'')}" placeholder="Delivery time, scheme, anything…"></label>
  <details class="of-more"><summary>More: GSTIN, address, channel</summary><div class="of2"><label>Customer GSTIN<input id="os-gst" value="${h(c.gstin||'')}" style="text-transform:uppercase"></label><label>Channel<select id="os-src">${(ORD.co==='rb'?['Retailer Bazaar','Distributor Bazaar','WhatsApp','Phone call']:ORD.co==='gb'?['GovaaBazaar.com','WhatsApp','Phone call','Instagram']:['Sales','Phone call','WhatsApp','Website','Walk-in','Referral']).map(x=>`<option ${c.src===x?'selected':''}>${x}</option>`).join('')}</select></label></div><label class="os-l">Address<input id="os-addr" value="${h(c.address||'')}"></label><label class="os-l">Ships from<select id="os-wh">${['Goa · Porvorim','Nashik',...(c.wh&&!['Goa · Porvorim','Nashik'].includes(c.wh)?[c.wh]:[])].map(x=>`<option ${(c.wh||'Goa · Porvorim')===x?'selected':''}>${h(x)}</option>`).join('')}</select></label></details>
  <div class="of-sum"><div class="t"><span>Taxable value</span><b>${inr(sum.sub)}</b></div><div class="t"><span>GST (included)</span><b>${inr(sum.gst)}</b></div>${sum.disc?`<div class="t"><span>Discount</span><b>−${inr(sum.disc)}</b></div>`:''}<div class="g"><span>Total · ${sum.pcs} pcs</span><b>${inr(sum.pay)}</b></div></div></div>`}
 const foot=OS.step==='shop'?'':OS.step==='items'?`<div class="os-foot ${sum.pcs?'':'off'}"><span>🛒 <b>${sum.pcs}</b> pcs · <b>${inr(sum.pay)}</b><small>${sum.items.length} products</small></span><button class="btn" data-a="osStep" data-t="review" ${sum.pcs?'':'disabled'}>Review ›</button></div>`
  :`<div class="os-foot"><button class="btn sec" data-a="osStep" data-t="items">‹ Add more</button><button class="btn os-place" data-a="osSave" ${sum.pcs?'':'disabled'}>${OF.id?'Save changes':'Place order'} · ${inr(sum.pay)}</button></div>`;
 const keep=document.activeElement&&document.activeElement.id,sel=keep&&document.activeElement.selectionStart,sc=(w.querySelector('.os-body')||{}).scrollTop||0;
 w.innerHTML=top+`<div class="os-body">${body}</div>`+foot;
 const nb=w.querySelector('.os-body');if(nb&&OS.keepScroll)nb.scrollTop=sc;OS.keepScroll=0;
 if(keep){const x=document.getElementById(keep);if(x){x.focus();try{x.setSelectionRange(sel,sel)}catch(e){}}}}
const osStep=id=>{const q=OF.qty[id]||0;return q?`<div class="os-st"><button data-a="osSub" data-id="${id}" aria-label="Less">−</button><input inputmode="numeric" data-osq="${id}" value="${q}" aria-label="Quantity"><button data-a="osAdd" data-id="${id}" aria-label="More">+</button></div>`:`<button class="os-add" data-a="osAdd" data-id="${id}">ADD</button>`};
function osCard(p){const q=OF.qty[p.id]||0,r=OF.rate[p.id]!=null?OF.rate[p.id]:p.rate;
 return `<div class="os-p ${q?'on':''}">${p.img?`<div class="os-im"><img src="${h(p.img)}" alt="" loading="lazy"></div>`:`<div class="os-im e">${ordIco(p.n)}</div>`}<div class="os-pb"><b>${h(p.n)}</b><div class="os-pr"><span>${inr(r)}</span>${p.mrp&&p.mrp>r?`<s>${inr(p.mrp)}</s>`:''}</div>${osStep(p.id)}</div></div>`}
function osInput(e){const t=e.target;
 if(t.id==='os-q'){OS.q=t.value;clearTimeout(OS.t);OS.t=setTimeout(osDraw,160);return}
 if(t.id==='os-cq'){OS.cq=t.value;clearTimeout(OS.t);OS.t=setTimeout(osDraw,160);return}
 if(t.dataset.osq){OF.qty[t.dataset.osq]=Math.max(0,parseInt(t.value)||0);osFoot();return}
 if(t.dataset.osx!=null){const x=OF.extra[+t.dataset.osx];if(x){x[t.dataset.k]=t.dataset.k==='n'?t.value:+t.value||0;osFoot()}return}
 if(t.id==='os-disc'){OF.c.disc=+t.value||0;osFoot()}
 if(t.id==='os-pay')OF.c.pay=t.value;if(t.id==='os-note')OF.c.note=t.value}
function osFoot(){const w=document.getElementById('osw');if(!w)return;const f=w.querySelector('.os-foot'),sum=osSum();if(!f)return;
 if(OS.step==='items'){f.classList.toggle('off',!sum.pcs);f.querySelector('span').innerHTML=`🛒 <b>${sum.pcs}</b> pcs · <b>${inr(sum.pay)}</b><small>${sum.items.length} products</small>`;f.querySelector('button').disabled=!sum.pcs}
 else{OS.keepScroll=1;osDraw()}}
const osRedrawCard=id=>{const w=document.getElementById('osw');if(!w)return;const b=w.querySelector(`[data-id="${CSS.escape(id)}"]`);const card=b&&b.closest('.os-p,.os-rl');if(OS.step==='review'){OS.keepScroll=1;return osDraw()}if(card){const p=ORD.prod.find(x=>x.id===id);const tmp=document.createElement('div');tmp.innerHTML=osCard(p);card.replaceWith(tmp.firstElementChild)}osFoot()};
A.osAdd=e=>{const id=e.dataset.id;OF.qty[id]=(OF.qty[id]||0)+1;osRedrawCard(id);try{navigator.vibrate&&navigator.vibrate(8)}catch(x){}};
A.osSub=e=>{const id=e.dataset.id;OF.qty[id]=Math.max(0,(OF.qty[id]||0)-1);osRedrawCard(id)};
A.osCat=e=>{OS.cat=e.dataset.t;osDraw();const b=document.querySelector('#osw .os-body');if(b)b.scrollTop=0};
A.osStep=e=>{if(e.dataset.t==='review'){OF.c.pay=OF.c.pay||'';}OS.step=e.dataset.t;osDraw();const b=document.querySelector('#osw .os-body');if(b)b.scrollTop=0};
A.osPick=e=>{const o=ORD.list.find(x=>x.id==e.dataset.id);if(!o)return;Object.assign(OF.c,{cust:o.cust.replace(/^Test · /,''),mobile:o.mobile||'',shop:o.shop||'',city:o.city||'',address:o.address||'',gstin:o.gstin||'',picked:1});OS.step='items';osDraw()};
A.osNewCust=()=>{const v=id=>((document.getElementById(id)||{}).value||'').trim(),shop=v('os-shop'),cust=v('os-cust')||shop,mob=v('os-mob');
 if(!shop&&!cust)return toast('Enter the shop or customer name');if(mob&&mob.replace(/\D/g,'').length<10)return toast('Mobile number looks short');
 const dup=mob&&osPast().find(o=>String(o.mobile||'').replace(/\D/g,'').slice(-10)===mob.replace(/\D/g,'').slice(-10));if(dup&&confirm(`${dup.shop||dup.cust} already has this mobile. Use that customer?`))return A.osPick({dataset:{id:dup.id}});
 Object.assign(OF.c,{shop,cust,mobile:mob,city:v('os-city'),picked:1});OS.step='items';osDraw()};
A.osX=()=>{OF.extra=OF.extra||[];OF.extra.push({n:'',qty:1,rate:''});OS.keepScroll=1;osDraw();const L=document.querySelectorAll('#osw [data-osx][data-k="n"]');L[L.length-1]&&L[L.length-1].focus()};
A.osXd=e=>{OF.extra.splice(+e.dataset.i,1);OS.keepScroll=1;osDraw()};
A.osClose=()=>{const n=osSum().pcs;if(n&&!OF.id&&!confirm('Leave without placing this order?'))return;osShut()};
function osShut(){const w=document.getElementById('osw');if(w){w.remove();if(history.state&&history.state.os){OS.skip=1;history.back()}}}
addEventListener('popstate',()=>{if(OS.skip){OS.skip=0;return}const w=document.getElementById('osw');if(!w)return;if(OS.step==='review'){OS.step='items';history.pushState({os:1},'');osDraw();return}w.remove()});
A.osSave=async()=>{const v=id=>((document.getElementById(id)||{}).value||'').trim(),c=OF.c,sum=osSum();if(!sum.pcs)return toast('Add at least one product');
 const b={co:ORD.co,cust:c.cust||c.shop,mobile:c.mobile,shop:c.shop,city:c.city,address:v('os-addr')||c.address||'',gstin:v('os-gst')||c.gstin||'',disc:+v('os-disc')||0,src:v('os-src')||c.src,wh:v('os-wh')||c.wh,pay:v('os-pay'),note:v('os-note'),items:osLines()};
 const btn=document.querySelector('#osw .os-place');if(btn){btn.disabled=true;btn.textContent='Placing…'}
 try{const r=OF.id?await ordApi('POST','/api/orders/'+OF.id,{edit:b}):await ordApi('POST','/api/orders',{...b,paid:/^(cash|upi|prepaid|bank)/i.test(b.pay)});const o=r.order,i=ORD.list.findIndex(x=>x.id===o.id);if(i>=0)ORD.list[i]=o;else ORD.list.unshift(o);
  osShut();render();toast((OF.id?'Saved · ':'✅ Order placed · ')+o.inv_no+' · '+inr(o.total))}
 catch(er){if(btn){btn.disabled=false;btn.textContent=(OF.id?'Save changes':'Place order')+' · '+inr(sum.pay)}toast(er.message||'Could not save')}};
/* Setup: import the price list from a website + delete test orders */
{const _s=A.ordSet;A.ordSet=e=>{_s(e);const f=document.querySelector('#ov .of');if(!f||f.dataset.sec==='more')return;f.insertAdjacentHTML('afterbegin',`<div class="os-imp"><b>Price list from a website</b><small>Takes every product with its price, MRP, category and photo.</small><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm sec" data-a="osImp" data-t="https://retailerbazaar.in">retailerbazaar.in</button><button class="btn sm sec" data-a="osImp" data-t="https://govaabazaar.in">govaabazaar.in</button><button class="btn sm sec" data-a="osClrT" style="margin-left:auto">🧹 Delete test orders</button></div></div>`)}}
A.osImp=async e=>{if(!confirm('Replace this company\'s product list with the products from '+e.dataset.t+'?'))return;e.disabled=true;e.textContent='Reading…';try{const r=await ordApi('POST','/api/orders-settings',{co:ORD.co,importFrom:e.dataset.t});ORD.prod=r.products||[];closeM();render();toast(ORD.prod.length+' products imported')}catch(x){e.disabled=false;e.textContent=e.dataset.t.replace('https://','');toast(x.message)}};
A.osClrT=async()=>{if(!confirm('Delete all TEST orders of this company?'))return;try{const r=await ordApi('POST','/api/orders-settings',{co:ORD.co,clearTest:1});ORD.list=ORD.list.filter(o=>o.src!=='Test');closeM();render();toast((r.deleted||0)+' test orders deleted')}catch(x){toast(x.message)}};

document.head.insertAdjacentHTML('beforeend',`<style>
.osw{position:fixed;inset:0;z-index:9980;background:#F6F7F9;display:flex;flex-direction:column}
.os-top{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;background:#1B2A5C;color:#fff;flex-wrap:wrap}
.os-ib{width:38px;height:38px;border-radius:12px;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:16px;cursor:pointer}
.os-tt{flex:1;min-width:120px}.os-tt b{display:block;font-size:16px}.os-tt small{font-size:12px;color:#B9C6E4}
.os-cust{display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:5px 10px 5px 6px;color:#fff;font:inherit;cursor:pointer;max-width:100%;text-align:left}
.os-cust .av{width:30px;height:30px;font-size:11px}.os-cust b{display:block;font-size:13.5px}.os-cust small{display:block;font-size:11px;color:#C9D3E6}.os-cust i{font-style:normal;font-size:12px;color:#FFD08A;margin-left:6px}
.os-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 0 110px}
.os-sec{max-width:760px;margin:0 auto;padding:14px 14px 0;display:grid;gap:12px}.os-sec h2{margin:2px 0 0;font-size:18px}
.os-search{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #E1E5EC;border-radius:14px;padding:0 12px}.os-search input{flex:1;border:0;outline:0;font:inherit;font-size:16px;padding:11px 0;background:none;min-width:0}
.os-shops{display:grid;gap:6px;max-height:42vh;overflow:auto}.os-shop{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #E6E9EF;border-radius:14px;padding:9px 12px;font:inherit;text-align:left;cursor:pointer}.os-shop span{flex:1;min-width:0}.os-shop b{display:block;font-size:14.5px}.os-shop small{color:#667085;font-size:12px}.os-shop i{font-style:normal;color:#98A2B3;font-size:20px}
.os-new{background:#fff;border:1px solid #E6E9EF;border-radius:16px;padding:12px;display:grid;gap:10px}.os-new label,.os-l{display:grid;gap:4px;font-size:12.5px;color:#475467;font-weight:600}
.os-new input,.os-l input,.os-sec select,.os-sec .of2 input{font:inherit;font-size:15px;font-weight:400;border:1px solid #E1E5EC;border-radius:10px;padding:10px 11px;background:#fff;width:100%;box-sizing:border-box;min-width:0}
.os-none{color:#667085;text-align:center;padding:22px 8px;font-size:14px}
.os-bar{position:sticky;top:0;z-index:2;background:#F6F7F9;padding:10px 12px 6px;display:grid;gap:8px;max-width:1200px;margin:0 auto}
.os-cats{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}.os-cats::-webkit-scrollbar{display:none}.os-cats button{flex:none;border:1px solid #E1E5EC;background:#fff;border-radius:999px;padding:7px 13px;font:inherit;font-size:13px;font-weight:600;color:#344054;cursor:pointer}.os-cats button.on{background:#1B2A5C;border-color:#1B2A5C;color:#fff}.os-cats em{font-style:normal;opacity:.6;font-weight:500;margin-left:2px}
.os-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;padding:4px 12px;max-width:1200px;margin:0 auto}
.os-p{background:#fff;border:1px solid #E6E9EF;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;transition:border-color .12s,box-shadow .12s}.os-p.on{border-color:#1B2A5C;box-shadow:0 0 0 1px #1B2A5C}
.os-im{aspect-ratio:1/1;background:#F4F1EC;display:grid;place-items:center;overflow:hidden}.os-im img{width:100%;height:100%;object-fit:cover}.os-im.e{font-size:44px}
.os-pb{padding:8px 10px 10px;display:grid;gap:4px;flex:1;align-content:space-between}.os-pb>b{font-size:13px;line-height:1.3;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;min-height:34px}
.os-pr{display:flex;align-items:baseline;gap:6px}.os-pr span{font-weight:800;font-size:15px}.os-pr s{color:#98A2B3;font-size:12px}
.os-add{border:1.5px solid #1B2A5C;color:#1B2A5C;background:#fff;border-radius:10px;padding:7px;font:800 13px Inter,sans-serif;letter-spacing:.04em;cursor:pointer;width:100%}.os-add:active{background:#EEF2FB}
.os-st{display:grid;grid-template-columns:36px 1fr 36px;background:#1B2A5C;border-radius:10px;overflow:hidden}.os-st button{border:0;background:none;color:#fff;font-size:18px;font-weight:700;height:34px;cursor:pointer}.os-st input{border:0;background:none;color:#fff;text-align:center;font:800 15px Inter,sans-serif;width:100%;min-width:0;outline:0}
.os-xtra{max-width:1200px;margin:10px auto 0;padding:0 12px;display:grid;gap:6px}
.os-foot{position:fixed;left:0;right:0;bottom:0;z-index:3;display:flex;align-items:center;gap:10px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #E6E9EF;box-shadow:0 -6px 20px rgba(16,24,40,.08)}
.os-foot span{flex:1;font-size:15px}.os-foot small{display:block;font-size:12px;color:#667085}.os-foot .btn{padding:12px 18px;font-size:15px}.os-foot.off span{opacity:.5}.os-place{flex:1;background:#1F9D55!important;border-color:#1F9D55!important}
.os-rev{display:grid;gap:6px}.os-rl{display:grid;grid-template-columns:44px 1fr auto auto;gap:10px;align-items:center;background:#fff;border:1px solid #E6E9EF;border-radius:14px;padding:8px 10px}.os-rl img,.os-rl>i{width:44px;height:44px;border-radius:10px;object-fit:cover;background:#F4F1EC;display:grid;place-items:center;font-style:normal;font-size:24px}
.os-rl b{display:block;font-size:13.5px}.os-rl small{color:#667085;font-size:12px}.os-rl em{font-style:normal;font-weight:800;font-size:14px;min-width:70px;text-align:right}.os-rl .os-st{width:112px}.os-rl .os-add{width:80px}
.os-imp{background:#F4F6FA;border:1px solid #E4E7EC;border-radius:12px;padding:10px 12px;display:grid;gap:6px}.os-imp small{color:#667085}
@media(min-width:900px){.os-grid{grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:14px}.os-foot{left:50%;transform:translateX(-50%);max-width:1200px;border-radius:18px 18px 0 0}}
</style>`);
