/* ===================== Orders header like the CRM (23 Dec) =====================
   Company picker · website picker (FMCG) · 🔔 order alerts · ⚙ one settings menu (same look as CRM / Tasks):
   Products & services · Stages, invoice, access · Website owners & team · Beats · Exports · Delete test orders · Add company. */
const ordCustom=L=>{(L||[]).forEach(c=>{if(!c||!c.k)return;if(!ORD_CO.some(x=>x[0]===c.k))ORD_CO.push([c.k,c.n,c.c||'#24408E']);if(!ORD_ST[c.k])ORD_ST[c.k]=c.kind==='service'?ORD_ST.studios:ORD_ST.rb})};
try{ordCustom(JSON.parse(localStorage.getItem('ord_cos')||'[]'))}catch(e){}
{const _f=ordApi;ordApi=async function(m,p,b){const r=await _f(m,p,b);try{if(r&&Array.isArray(r.cos)){ordCustom(r.cos);localStorage.setItem('ord_cos',JSON.stringify(r.cos))}}catch(x){}return r}}
/* 🔔 */
const ordBellN=()=>{const L=ORD.list,st=ORD.st,me=S.me,day=864e5,now=Date.now();
 const fresh=L.filter(o=>o.status===st.s[0]&&now-new Date(o.created_at)<2*day),
  stuck=L.filter(o=>!st.done.includes(o.status)&&!st.x.includes(o.status)&&o.status!==st.s[0]&&now-new Date(o.updated_at||o.created_at)>3*day),
  late=L.filter(o=>!o.paid&&!st.x.includes(o.status)&&now-new Date(o.created_at)>30*day),
  mine=L.filter(o=>o.asg===me&&!st.done.includes(o.status)&&!st.x.includes(o.status)),
  noOne=typeof isFm==='function'&&isFm(ORD.co)&&typeof fmOwner==='function'&&FM.some(c=>fmOwner(c))?L.filter(o=>!o.asg&&o.status===st.s[0]):[];
 let beat=0;try{if(typeof BT!=='undefined'&&BT.d&&typeof btToday==='function'){const T=btToday(),V=BT.d.visits[BT.d.today||TODAY]||{};beat=Object.entries(BT.d.tags).filter(([k,b])=>T.includes(b)&&!V[k]).length}}catch(e){}
 return {fresh,stuck,late,mine,noOne,beat,n:fresh.length+stuck.length+late.length+mine.length+noOne.length+(beat?1:0),hot:late.length+stuck.length}};
const ordBellB=()=>{const b=ordBellN();return `<button class="cmhb ${b.hot?'hot':''}" data-a="ordBell" aria-label="Order alerts">${typeof sfi==='function'?sfi('bell',20):'🔔'}${b.n?`<i>${b.n>99?'99+':b.n}</i>`:''}</button>`};
A.ordBell=()=>{const b=ordBellN(),row=(o,s)=>`<button class="tkdl" data-a="ordBellGo" data-id="${o.id}"><span class="tkdd">${s}</span><span class="tkdt"><b>${h(o.shop||o.cust)}</b><small>${h(o.inv_no)} · ${h(o.status)} · ${inr(o.total)}${o.asg?' · '+h(fmNm(o.asg)):''}</small></span></button>`,
 sec=(n,L,col,s)=>L.length?`<div class="tkrs" style="color:${col}">${n} · ${L.length}</div>${L.slice(0,12).map(o=>row(o,s(o))).join('')}`:'',ago=o=>ordAgo(o.updated_at||o.created_at);
 sheet(`<h2>🔔 Order alerts</h2>${b.n?'':'<p class="mut">All clear.</p>'}
 ${b.beat?`<button class="tkdl" data-a="ordBellBeat"><span class="tkdd">📍</span><span class="tkdt"><b>${b.beat} shops left on today's beat</b><small>Open Today's beat</small></span></button>`:''}
 ${sec('Assigned to me · open',b.mine,'#0E7490',()=>'👤')}${sec('New orders · nobody assigned',b.noOne,'#2F6BE0',()=>'New')}${sec('New orders · to pack',b.fresh.filter(o=>!b.noOne.includes(o)),'#2F6BE0',()=>'New')}
 ${sec('Stuck more than 3 days',b.stuck,'#C0392B',ago)}${sec('Unpaid for over a month',b.late,'#B45309',o=>Math.floor((Date.now()-new Date(o.created_at))/864e5)+'d')}`)};
A.ordBellGo=e=>{closeM();setTimeout(()=>A.ordOpen({dataset:{id:e.dataset.id}}),60)};
A.ordBellBeat=()=>{closeM();S.ov='beat';render()};
/* bell sits right after the pickers, before ⚙ — for every company */
{const _s=ordSubDD;ordSubDD=function(){return _s.apply(this,arguments)+ordBellB()}}
/* ⚙ one menu, CRM style */
{const _set=A.ordSet;A.ordSet=e=>{const sec=(e&&e.dataset&&e.dataset.t)||'';if(sec)return _set(e);
 const fm=typeof isFm==='function'&&isFm(ORD.co),coN=fm?'FMCG · '+((FM_I[ORD.co]||FM_I.fmcg)[0]):(ORD_CO.find(x=>x[0]===ORD.co)||[])[1],it=(a,i,t,s)=>`<button class="tkmi" data-a="ordMGo" data-t="${a}"><span class="tkmic">${i}</span><span><b>${t}</b><small>${s}</small></span></button>`;
 sheet(`<h2>⚙ Orders settings · ${h(coN||'')}</h2><div class="tkml">
 ${it('price','🏷️','Products & services',fm?'One price list for all three websites — MRP, distributor / retailer prices, GST, packs':'Products, prices, GST')}
 ${it('more','🧩','Stages, invoice details, access','Order stages · business name & GSTIN · full panel / salesman view')}
 ${fm?it('own','👥','Website owners & team','Swapnil runs GovaaBazaar.in, Atmaram runs RetailerBazaar.in — they assign orders to their team'):''}
 ${fm?it('beats','📍','Beats','Areas / routes salesmen cover on fixed weekdays'):''}
 ${it('exp-o','⬇️','Export orders','All orders with items, GST, payment, delivery')}
 ${it('exp-r','⬇️','Export customers','Orders, bought, outstanding, oldest unpaid')}
 ${it('exp-i','⬇️','Export invoices (for Tally)','Invoice no, date, taxable, GST, total, paid')}
 ${it('test','🧹','Delete test orders','Removes the orders marked TEST')}
 ${it('addco','➕','Add company','A new business whose orders are tracked here')}
 </div>`)}}
A.ordMGo=e=>{const t=e.dataset.t;closeM();setTimeout(async()=>{if(t==='own'){A.ordSet({dataset:{t:'more'}});setTimeout(()=>{const x=document.querySelector('#ov .fm-own');if(x)x.scrollIntoView({block:'start'})},80)}
 else if(t==='beats'){await btLoad(true);A.btBeats()}else if(t==='addco')A.ordAddCo();else A.ordSetGo({dataset:{t}})},60)};
A.ordAddCo=()=>sheet(`<h2>➕ Add company</h2><div class="of"><label>Company name<input id="oac-n" placeholder="e.g. Spice World"></label>
 <label>What it sells<select id="oac-k"><option value="goods">Products to deliver (Punched → Packing → Dispatched → Delivered)</option><option value="service">Services (Confirmed → In progress → Delivered)</option></select></label>
 <label>Colour<input id="oac-c" type="color" value="#24408E"></label><button class="btn w" data-a="ordAddCoGo">Add company</button><div class="xs mut">You can change its stages, products and access in ⚙ after adding.</div></div>`);
A.ordAddCoGo=async()=>{const n=val('oac-n');if(!n)return toast('Enter the company name');try{const live=typeof LIVE!=='undefined'&&LIVE&&LV&&LV.tok;let r;
 if(live)r=await ordApi('POST','/api/orders-settings',{co:ORD.co,addCo:{n,kind:val('oac-k'),c:val('oac-c')}});else{const k=n.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,8);const L=JSON.parse(localStorage.getItem('ord_cos')||'[]');L.push({k,n,c:val('oac-c'),kind:val('oac-k')});localStorage.setItem('ord_cos',JSON.stringify(L));r={cos:L,co:{k}}}
 ordCustom(r.cos);closeM();A.ordCo({dataset:{t:r.co.k}});toast(n+' added')}catch(x){toast(x.message)}};
