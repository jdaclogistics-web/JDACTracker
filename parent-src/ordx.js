/* ===================== Orders — round 3 (23 Dec, Darshan) =====================
   • Order window right side = Everything · ✨ AI, exactly like the CRM lead / task window: type or speak, attach,
     and send to the customer on WhatsApp, by your company mail, post to the order, or copy.
   • "Book on jdac.in" puts the order into the JDAC Logistics · Sellers CRM as a booking lead (CSE books it).
   • Self-delivery: pick the delivery person from the Goa warehouse team (Atmaram, Yogesh).
   • List / Invoices show ALL orders by default (only the Board starts on Open).
   • ⚙ Settings = one proper menu: Price list · Stages · Invoice details · Who can use Orders · Website orders ·
     Export · Test orders. Price list also as its own tab next to Retailers / Customers. */
const ORDAI={};
/* ---------- order window: Everything · ✨ AI ---------- */
const ordCtx=o=>({name:o.shop||o.cust,phone:o.mobile||'',company:(ORD_CO.find(x=>x[0]===o.co)||[])[1]||'GovaaBazaar',stage:o.status,city:o.city||'',biz:'Retailer / customer',
 notes:`Order ${o.inv_no} · ${new Date(o.created_at).toLocaleDateString('en-IN')} · ${o.items.map(i=>i.n+' × '+i.qty+' @ ₹'+i.rate).join(', ')} · total ₹${o.total} incl. GST ₹${o.gst} · payment ${o.paid?'received':'pending'}${o.pay?' ('+o.pay+')':''} · ships from ${o.wh||'—'}${o.mode==='jdac'?' · booked on jdac.in'+(o.awb?' AWB '+o.awb:''):o.mode==='self'?' · self-delivery by '+(o.dlv_name||'—'):''}${o.note?' · note: '+o.note:''}`,
 cofacts:(ORD.seller.n||'GovaaBazaar')+(ORD.seller.addr?' · '+ORD.seller.addr:'')+(ORD.seller.ph?' · '+ORD.seller.ph:''),me:typeof nmF==='function'?nmF(S.me):S.me,msgs:(o.log||[]).map(l=>({who:l.by||'',t:l.t}))});
function ordAIFeed(o){const L=ORDAI[o.id]||[];return `<div class="lwai">${L.length?L.map((m,i)=>m.r==='me'?`<div class="lwq">${h(m.t)}${(m.f||[]).length?`<small>📎 ${h(m.f.join(', '))}</small>`:''}</div>`:`<div class="lwa${m.err?' err':''}"><pre>${h(m.t)}</pre>${m.err||m.busy?'':`<div class="lwaa">${o.mobile?`<button class="btn sm" style="background:#1F9D55;border-color:#1F9D55" data-a="ordAIUse" data-k="wa" data-id="${o.id}" data-i="${i}">Send on WhatsApp</button>`:''}<button class="btn sm sec" data-a="ordAIUse" data-k="mail" data-id="${o.id}" data-i="${i}">Mail</button><button class="btn sm sec" data-a="ordAIUse" data-k="post" data-id="${o.id}" data-i="${i}">Post to order</button><button class="btn sm sec" data-a="ordAIUse" data-k="copy" data-id="${o.id}" data-i="${i}">Copy</button></div>`}</div>`).join(''):`<div class="lwe"><b>Ask the AI about this order.</b><br>It reads the order, the customer and the history — write the confirmation, a payment reminder, a dispatch update or the invoice mail. Type, speak 🎤 or attach ＋.</div>`}</div>
 <div class="lwchips">${[['Order confirmation','Write a WhatsApp order confirmation for this customer with the items and total'],['Payment reminder','Write a polite WhatsApp payment reminder for this order'],['Dispatch update','Write a WhatsApp message that the order is dispatched'+(o.awb?' with tracking '+o.awb:'')],['Invoice mail','Write an email sending the invoice for this order'],['Summary','Summarise this order: status, payment, delivery, next step']].map(([l,q])=>`<button data-a="aiGo" data-k="O${o.id}" data-q="${h(q)}">${l}</button>`).join('')}</div>${aiComp('O'+o.id,'Ask AI about this order — or speak 🎤 / attach ＋')}`}
{const _o=A.ordOpen;A.ordOpen=e=>{_o(e);const id=e.dataset.id,o=ORD.list.find(x=>x.id==id);const R=document.querySelector('#ov .od-r');if(!o||!R)return;const t=S.odR||'all';
 const rh=R.querySelector('.od-rh');if(rh)rh.outerHTML=`<div class="od-rt">${[['all','Everything',(o.log||[]).length],['ai','✨ AI',0]].map(([k,l,n])=>`<button class="${t===k?'on':''}" data-a="odR" data-t="${k}" data-id="${o.id}">${l}${n?` <em>${n}</em>`:''}</button>`).join('')}</div>`;
 if(t==='ai'){R.querySelector('.od-log')?.remove();R.querySelector('.od-c')?.remove();R.insertAdjacentHTML('beforeend',`<div class="od-ai">${ordAIFeed(o)}</div>`);R.classList.add('aion');setTimeout(()=>{const f=R.querySelector('.lwai');if(f)f.scrollTop=f.scrollHeight},30)}
 /* self-delivery: the Goa warehouse team */
 const who=document.getElementById('od-who');if(who){const dl=document.getElementById('od-ppl');if(dl)dl.innerHTML=ordWhTeam().map(n=>`<option value="${h(n)}">`).join('');if(!who.value)who.value='';who.placeholder='Goa warehouse: '+ordWhTeam().slice(0,3).join(', ')}
 if(o.mode==='jdac'){const dlb=R.parentElement.querySelector('.od-dl');const lead=(D.wa||[]).find(c=>c.ordId===o.id);if(dlb)dlb.insertAdjacentHTML('beforeend',`<div class="od-crm">${lead?`✅ In <b>JDAC Logistics · Sellers CRM</b> as “${h(lead.n)}” · ${h(lead.stg)} <button class="btn sm sec" data-a="ordToLead" data-id="${o.id}">Open lead</button>`:`<button class="btn sm" data-a="ordToCrm" data-id="${o.id}">🚚 Send to JDAC Logistics · Sellers CRM for booking</button>`}</div>`)}}}
A.odR=e=>{S.odR=e.dataset.t;A.ordOpen({dataset:{id:e.dataset.id}})};
const ordWhTeam=()=>{const L=[];try{Object.entries(P).forEach(([k,p])=>{if(p&&(p.team==='Warehouse'||p.team==='GovaaBazaar'||/warehouse/i.test(p.r||''))&&/goa/i.test((p.r||'')+(p.team||'')+(p.loc||'')))L.push(p.n||k)})}catch(x){}['Atmaram','Yogesh'].forEach(n=>{if(!L.some(x=>x.toLowerCase().startsWith(n.toLowerCase())))L.push(n)});return L};
{const _go=A.aiGo;A.aiGo=e=>{const k=e.dataset.k;if(k&&k[0]==='O'){const s=aiS(k),q=(e.dataset.q||s.t||'').trim();if(s.rec)return toast('Stop the recording first');if(s.busy)return;if(!q&&!s.files.length)return toast('Type or speak what you need');const files=s.files.slice();if(!e.dataset.q){s.t='';s.files=[]}
 const id=k.slice(1),o=ORD.list.find(x=>String(x.id)===id);if(!o)return;const L=ORDAI[o.id]=ORDAI[o.id]||[];S.odR='ai';return aiCall(k,L,'lead',ordCtx(o),q,files,null,()=>{if(document.querySelector('#ov .od'))A.ordOpen({dataset:{id:o.id}})})}return _go(e)}}
{const _st=A.aiStop;A.aiStop=e=>{const k=e.dataset.k;if(k&&k[0]==='O'){const s=aiS(k);if(s.busy){s.busy.stop=1;const w=s.busy.w;if(w){w.t='Stopped.';w.err=1;delete w.busy}s.busy=null}return A.ordOpen({dataset:{id:k.slice(1)}})}return _st(e)}}
A.ordAIUse=async e=>{const o=ORD.list.find(x=>x.id==e.dataset.id),m=o&&(ORDAI[o.id]||[])[+e.dataset.i];if(!m)return;const t=m.t,k=e.dataset.k;
 if(k==='copy'){try{await navigator.clipboard.writeText(t);toast('Copied')}catch(x){toast('Copy failed')}return}
 if(k==='wa'){const ph=String(o.mobile||'').replace(/\D/g,'').slice(-10);open('https://wa.me/91'+ph+'?text='+encodeURIComponent(t),'_blank');ordUp(o.id,{comment:'WhatsApp sent: '+t.slice(0,140)});return}
 if(k==='mail'){const sub=(t.match(/^Subject:\s*(.+)$/im)||[])[1]||('Your order '+o.inv_no),body=t.replace(/^Subject:.*\n+/i,'');if(typeof pmCompose==='function'&&window.jdMail&&jdMail.acc()&&jdMail.acc().email){closeM();return pmCompose({subject:sub,text:body})}open('https://mail.google.com/mail/?view=cm&fs=1&su='+encodeURIComponent(sub)+'&body='+encodeURIComponent(body),'_blank');return}
 if(k==='post'){ordUp(o.id,{comment:t.slice(0,600)},'Posted to the order')}};
/* ---------- Book on jdac.in → JDAC Logistics · Sellers CRM ---------- */
function ordSellerTeam(){try{const T=cmTeams('log');return T.find(t=>/cse|seller/i.test(t))||T[0]}catch(x){return 'cse'}}
A.ordToCrm=e=>{const o=ORD.list.find(x=>x.id==e.dataset.id);if(!o)return;if((D.wa||[]).some(c=>c.ordId===o.id))return toast('Already in the Sellers CRM');
 const pcs=o.items.reduce((a,i)=>a+i.qty,0),info=`Book shipment for order ${o.inv_no} (${(ORD_CO.find(x=>x[0]===o.co)||[])[1]||''})\nFrom: ${o.wh||'Goa · Porvorim'}\nTo: ${o.shop||o.cust}, ${[o.address,o.city].filter(Boolean).join(', ')} · ${o.mobile||''}\nItems: ${o.items.map(i=>i.n+' × '+i.qty).join(', ')} (${pcs} pcs)\nInvoice value: ₹${o.total}${o.paid?'':' · payment pending'}`;
 const c={id:nid('w'),n:(o.shop||o.cust)+' · '+o.inv_no,ph:o.mobile||'',city:o.city||'',team:ordSellerTeam(),to:null,stg:'New lead',tags:['Order booking',(ORD_CO.find(x=>x[0]===o.co)||[])[1]||'Orders'],lab:[],unread:1,at:TODAY,src:'Orders panel',created:TODAY,info,ordId:o.id,log:[{at:TODAY,t:'From Orders · '+o.inv_no+' · book on jdac.in'}],ms:[]};
 D.wa=D.wa||[];D.wa.unshift(c);save();ordUp(o.id,{comment:'Sent to JDAC Logistics · Sellers CRM for booking on jdac.in'},'Sent to the Sellers CRM — the CSE team books it on jdac.in')};
A.ordToLead=e=>{const c=(D.wa||[]).find(x=>x.ordId==e.dataset.id);if(!c)return;closeM();S.v='crm';try{S.cmco='log'}catch(x){}render();setTimeout(()=>A.cmOpen({dataset:{id:c.id}}),60)};
{const _d=A.odDlv;A.odDlv=e=>{_d(e);if(e.dataset.t==='jdac'){const o=ORD.list.find(x=>x.id==e.dataset.id);if(o&&!(D.wa||[]).some(c=>c.ordId===o.id))setTimeout(()=>A.ordToCrm({dataset:{id:o.id}}),400)}}}
/* ---------- List / Invoices start on All ---------- */
{const _v=A.ordV;A.ordV=e=>{const t=e.dataset.t;if(t==='list'||t==='inv'||t==='feed')ORD.f='all';else if(t==='board'&&ORD.f==='all')ORD.f='open';return _v(e)}}
/* ---------- Price list tab ---------- */
function ordPriceTab(){const q=ORD.q.trim().toLowerCase(),L=ORD.prod.filter(p=>!q||(p.n+' '+(p.cat||'')).toLowerCase().includes(q)),cats=[...new Set(ORD.prod.map(p=>p.cat||'Products'))];
 return `${isAdm()?`<div class="row" style="justify-content:flex-end;margin-bottom:8px"><button class="btn sm sec" data-a="ordSet" data-t="price">✎ Edit price list</button></div>`:''}<div class="ord-k"><div><b>${ORD.prod.length}</b><span>products</span></div><div><b>${cats.length}</b><span>categories</span></div><div><b>${ORD.prod.filter(p=>p.mrp&&p.mrp>p.rate).length}</b><span>with MRP</span></div><div><b>${h((ORD.imp&&ORD.imp.from||'').replace('https://','')||'Setup')}</b><span>price list from</span></div></div>
 ${L.length?`<div class="ord-tw"><table class="ord-t"><thead><tr><th></th><th>Product</th><th>Category</th><th>MRP</th><th>Your price</th><th>Margin</th><th>GST</th></tr></thead><tbody>${L.map(p=>{const mg=p.mrp&&p.mrp>p.rate?Math.round((p.mrp-p.rate)/p.mrp*100):null;return `<tr>${`<td>${p.img?`<img src="${h(p.img)}" alt="" loading="lazy" style="width:38px;height:38px;object-fit:cover;border-radius:8px">`:ordIco(p.n)}</td>`}<td><b>${h(p.n)}</b></td><td>${h(p.cat||'—')}</td><td>${p.mrp?inr(p.mrp):'—'}</td><td><b>${inr(p.rate)}</b></td><td>${mg!=null?`<span class="oc-pay ok">${mg}%</span>`:'—'}</td><td>${p.gst}%</td></tr>`}).join('')}</tbody></table></div>`:`<div class="empty">No products — add them in ⚙ Settings › Price list</div>`}`}
/* ---------- ⚙ Settings: one proper menu ---------- */
{const _set=A.ordSet;A.ordSet=e=>{const sec=(e&&e.dataset&&e.dataset.t)||'';if(sec==='price'||sec==='more'){S.osSec=sec;_set();S.osSec='';return}
 const coN=(ORD_CO.find(x=>x[0]===ORD.co)||[])[1];
 sheet(`<h2>Orders settings <small class="mut" style="font-weight:500">${h(coN)}</small></h2><div class="osm">
 ${[['price','🏷','Price list & products','Products, MRP, your price, GST — import from retailerbazaar.in / govaabazaar.in'],['more','⚙️','Stages, invoice details, access','Order stages · business name & GSTIN · who gets full panel / salesman view · website orders'],['exp-o','⬇','Export orders','All orders with items, GST, payment, delivery — Excel / CSV'],['exp-r','⬇','Export customers','Orders, bought, outstanding, oldest unpaid'],['exp-i','⬇','Export invoices (for Tally)','Invoice no, date, taxable, GST, total, paid'],['test','🧹','Delete test orders','Removes the orders marked TEST']].map(([k,i,t,d])=>`<button class="osm-i" data-a="ordSetGo" data-t="${k}"><i>${i}</i><span><b>${t}</b><small>${d}</small></span><em>›</em></button>`).join('')}</div>`)}}
A.ordSetGo=e=>{const k=e.dataset.t;if(k==='price'||k==='more'){closeM();return A.ordSet({dataset:{t:k}})}
 if(k==='exp-o'){closeM();ORD.f='all';return A.ordCsv()}if(k==='exp-r'){closeM();return A.ordShopCsv()}
 if(k==='exp-i'){closeM();const L=ORD.list.filter(o=>!ORD.st.x.includes(o.status)),q=v=>'"'+String(v??'').replace(/"/g,'""')+'"',rows=[['Invoice','Date','Customer','GSTIN','Taxable','GST','CGST','SGST','Total','Paid','Mode'],...L.map(o=>[o.inv_no,new Date(o.created_at).toLocaleDateString('en-IN'),o.shop||o.cust,o.gstin,o.sub,o.gst,(o.gst/2).toFixed(2),(o.gst/2).toFixed(2),o.total,o.paid?'Yes':'No',o.pay])];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(x=>x.map(q).join(',')).join('\r\n')],{type:'text/csv'}));a.download='invoices-'+ORD.co+'-'+TODAY+'.csv';document.body.append(a);a.click();a.remove();return}
 if(k==='test'){closeM();return A.osClrT()}};
/* remember where the price list came from */
{const _l=ordLoad;ordLoad=async f=>{await _l(f);try{ORD.imp=ORD.imp||null}catch(x){}}}

document.head.insertAdjacentHTML('beforeend',`<style>
.od-rt{display:flex;gap:4px;border-bottom:1px solid var(--line);margin-bottom:6px}.od-rt button{border:0;background:none;padding:8px 12px;font:600 13.5px Inter,sans-serif;color:#475467;cursor:pointer;border-bottom:2px solid transparent}.od-rt button.on{color:#24408E;border-color:#24408E}.od-rt em{font-style:normal;background:#EEF2FB;border-radius:999px;padding:0 6px;font-size:11px}
.od-ai{display:grid;gap:8px;min-height:0}.od-ai .lwai{max-height:46vh;overflow:auto}html:not(.mob) .od-r.aion{grid-template-rows:auto 1fr}
.od-crm{margin-top:8px;font-size:13px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.osm{display:grid;gap:6px}.osm-i{display:flex;align-items:center;gap:12px;width:100%;border:1px solid var(--line);background:#fff;border-radius:14px;padding:11px 12px;font:inherit;text-align:left;cursor:pointer}.osm-i:hover{background:#F8FAFC}
.osm-i i{font-style:normal;font-size:20px;width:30px;text-align:center}.osm-i span{flex:1}.osm-i b{display:block;font-size:14.5px}.osm-i small{color:#667085;font-size:12px}.osm-i em{font-style:normal;color:#98A2B3;font-size:20px}
</style>`);

/* ===================== 23 Dec · round 4 ===================== */
/* JDAC Logistics · Sellers CRM: a lead that reaches Booking / Payment / Delivered becomes an order in Orders › JDAC Logistics
   (one order per lead — the server links them by the lead id, so two people never make two orders). */
const ORDSYNC={t:0,busy:false};
function ordCrmSync(){if(ORDSYNC.busy||Date.now()-ORDSYNC.t<20000)return;ORDSYNC.t=Date.now();if(!(ordFull()||ordSales())&&!isAdm())return;
 let L=[];try{const since=addD(TODAY,-14);L=(D.wa||[]).filter(c=>!c.ordId&&!c.ordTry&&typeof ctCo==='function'&&ctCo(c)==='log'&&['pick','pay','done'].includes(cmColOf(c))&&String(c.at||c.created||'')>=since).slice(0,10)}catch(x){return}
 if(!L.length)return;ORDSYNC.busy=true;(async()=>{for(const c of L){c.ordTry=1;const col=cmColOf(c),route=[c.from,c.to2||c.dest].filter(Boolean).join(' → ');
  try{const r=await ordApi('POST','/api/orders',{co:'log',src:'CRM · Sellers',ext_id:String(c.id),cust:c.n||'Seller',mobile:String(c.ph||'').replace(/\D/g,'').slice(-10),city:c.city||'',items:[{n:'Shipment booking'+(route?' · '+route:''),qty:1,rate:+c.val||+c.bval||0}],status:col==='done'?'Delivered':'Booked',pay:col==='pay'?'':'',note:'From Sellers CRM'+(c.info?' · '+String(c.info).slice(0,300):'')});
   if(r&&r.order){c.ordId=r.order.id;try{waLog(c,'Order '+r.order.inv_no+' created in Orders › JDAC Logistics')}catch(x){}}}catch(x){delete c.ordTry}}
  save();ORDSYNC.busy=false;if(S.v==='orders'&&ORD.co==='log')ordLoad(true)})()}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(typeof LIVE!=='undefined'&&LIVE&&LV.ok)setTimeout(ordCrmSync,1500)}catch(x){}return o}}
/* WhatsApp = click and log: the message opens in WhatsApp with the text ready; the panel writes it on the order / task */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href*="wa.me/"]');if(!a)return;
 const card=a.closest('[data-oid],[data-id]');const od=document.querySelector('#ov .od');
 let id=null;if(a.closest('.ordc'))id=a.closest('.ordc').dataset.oid;else if(od&&a.closest('#ov'))id=(od.querySelector('[data-a="ordCm"]')||{dataset:{}}).dataset.id;
 if(id&&S.v==='orders'){const txt=decodeURIComponent((a.href.split('text=')[1]||'')).slice(0,300);setTimeout(()=>ordUp(id,{comment:'💬 WhatsApp sent from the panel'+(txt?': '+txt:'')}),300)}},true);
{const _u=A.aiTkUse;A.aiTkUse=async e=>{const r=await _u(e);if(e.dataset.k==='wa'){const t=aiTk(e.dataset.id),m=t&&(TKAI[t.id]||[])[+e.dataset.i];if(t&&m){tkLog(t,{k:'ev',e:'cc',t:'💬 WhatsApp sent from the panel: '+m.t.slice(0,200)});save();toast('Logged on the task')}}return r}}
/* Dashboard: this company in detail (sales by day, stages, top customers, products, salesmen) + all companies */
{const _m=ordMoney;ordMoney=function(){const base=_m();if(!ORD.all)return base;const L=ORD.list.filter(o=>!ORD.st.x.includes(o.status)),co=(ORD_CO.find(x=>x[0]===ORD.co)||[])[1];
 const days=[...Array(14)].map((_,i)=>addD(TODAY,i-13)),by=d=>L.filter(o=>String(o.created_at).slice(0,10)===d||new Date(o.created_at).toISOString().slice(0,10)===d).reduce((a,o)=>a+o.total,0),V=days.map(by),mx=Math.max(1,...V);
 const top=(f)=>{const m=new Map();L.forEach(o=>f(o).forEach(([k,v])=>m.set(k,(m.get(k)||0)+v)));return [...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,5)};
 const cust=top(o=>[[o.shop||o.cust,o.total]]),prod=top(o=>o.items.map(i=>[i.n,i.amt])),sm=top(o=>[[String(o.by_name||'—').split(' ')[0],o.total]]);
 const lst=(t,L,f)=>`<div class="odb-c"><b>${t}</b>${L.length?L.map(([k,v],i)=>`<div class="odb-r"><span>${i+1}. ${h(k)}</span><em>${f(v)}</em></div>`).join(''):'<div class="xs mut">—</div>'}</div>`;
 const stg=ORD.st.s.map(k=>[k,ORD.list.filter(o=>o.status===k).length]);
 return `<div class="odb"><div class="odb-h"><b>${h(co)}</b><span>last 14 days</span></div>
 <div class="odb-bars">${days.map((d,i)=>`<div title="${fmt(d)} · ${inr(V[i])}"><i style="height:${Math.round(V[i]/mx*100)}%"></i><small>${d.slice(8)}</small></div>`).join('')}</div>
 <div class="odb-st">${stg.map(([k,n])=>`<span style="--c:${ordTag(k)}"><b>${n}</b>${h(k)}</span>`).join('')}</div>
 <div class="odb-g">${lst('Top customers',cust,inr)}${lst('Top products',prod,inr)}${lst('By salesman',sm,inr)}</div></div>
 <div class="odb-h" style="margin-top:14px"><b>All companies</b></div>${base}`}}
document.head.insertAdjacentHTML('beforeend',`<style>
.ord-k.ord-k6{grid-template-columns:repeat(6,minmax(0,1fr))}html.mob .ord-k.ord-k6{grid-template-columns:repeat(3,minmax(0,1fr))}
.odb{background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 14px;display:grid;gap:12px}.odb-h{display:flex;align-items:baseline;gap:8px}.odb-h b{font-size:15px}.odb-h span{font-size:12px;color:var(--mut)}
.odb-bars{display:grid;grid-template-columns:repeat(14,1fr);gap:4px;height:120px;align-items:end}.odb-bars>div{display:grid;grid-template-rows:1fr auto;height:100%;align-items:end;text-align:center}.odb-bars i{display:block;background:#24408E;border-radius:6px 6px 2px 2px;min-height:2px}.odb-bars small{font-size:10px;color:var(--mut)}
.odb-st{display:flex;gap:6px;flex-wrap:wrap}.odb-st span{display:flex;align-items:center;gap:6px;border:1px solid var(--line);border-left:4px solid var(--c);border-radius:10px;padding:5px 10px;font-size:12.5px}.odb-st b{font-size:15px}
.odb-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}html.mob .odb-g{grid-template-columns:1fr}.odb-c{background:#F9FAFB;border-radius:12px;padding:10px 12px;display:grid;gap:4px}.odb-c>b{font-size:13px}.odb-r{display:flex;justify-content:space-between;gap:8px;font-size:12.5px}.odb-r span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.odb-r em{font-style:normal;font-weight:700}
</style>`);
