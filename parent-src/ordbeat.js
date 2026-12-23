/* ===================== FMCG · Beat plan for salesmen (23 Dec) =====================
   A beat = an area / route of shops the salesman covers on a fixed weekday (e.g. "Mapusa market" every Monday).
   • Customers tab: a Beat column — tag every shop to a beat; add new shops that have not ordered yet.
   • Beat plan tab (salesman: "Today's beat", opens first): today's beats → the shops to visit, a progress bar,
     and for each shop: Take order · Visited, no order · Shop closed · Come later, plus Call / WhatsApp / Directions.
     Placing an order for a shop on today's beat marks it visited with an order. GPS is saved with each visit.
   • Weekly plan: which beats on which weekday, per salesman (owner plans for the team; a salesman plans his own). */
const BT={co:null,d:null,at:0,busy:false,who:null};
const btCo=()=>ORD.co==='fmcg'||!ORD.co?'rb':ORD.co;
const BT_DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const BT_RES={order:['🧾','Order taken','#15803D'],visited:['✓','Visited','#1D4ED8'],no_order:['✓','Visited · no order','#B45309'],closed:['🚪','Shop closed','#B42318'],later:['⏰','Come later','#7C3AED']};
const btDemo=()=>({beats:[],tags:{},extra:[],plan:{},visits:{},today:TODAY});
async function btLoad(force){const co=btCo();if(BT.busy||(!force&&BT.co===co&&BT.d&&Date.now()-BT.at<60000))return;BT.busy=true;
 try{const live=typeof LIVE!=='undefined'&&LIVE&&LV&&LV.tok;let d;if(live)d=await lapi('GET','/api/beats?co='+co);else{try{d=JSON.parse(localStorage.getItem('bt_'+co)||'null')}catch(e){}d=d||btDemo();d.today=TODAY}
  BT.d={...btDemo(),...d};BT.co=co;BT.at=Date.now()}catch(e){BT.d=BT.d||btDemo();toast(e.message||'Could not load beats')}BT.busy=false;if(S.v==='orders')render()}
async function btPost(b){const co=btCo(),live=typeof LIVE!=='undefined'&&LIVE&&LV&&LV.tok;
 if(live){const r=await lapi('POST','/api/beats',{co,...b});if(r.visits&&r.day){BT.d.visits[r.day]=r.visits}else Object.assign(BT.d,r);return r}
 const D0=BT.d||btDemo();if(b.beat){if(b.beat.del){D0.beats=D0.beats.filter(x=>x.n!==b.beat.n);for(const k in D0.tags)if(D0.tags[k]===b.beat.n)delete D0.tags[k]}else if(!D0.beats.some(x=>x.n===b.beat.n))D0.beats.push({n:b.beat.n,area:b.beat.area||''})}
 if(b.tag){if(b.tag.beat)D0.tags[b.tag.k]=b.tag.beat;else delete D0.tags[b.tag.k]}
 if(b.cust){const c={...b.cust,k:String(b.cust.mobile||'').replace(/\D/g,'').slice(-10)||String(b.cust.shop).toLowerCase(),shop:b.cust.shop,cust:b.cust.n||b.cust.shop};D0.extra=D0.extra.filter(x=>x.k!==c.k).concat(c);if(b.cust.beat)D0.tags[c.k]=b.cust.beat}
 if(b.plan){const w=b.plan.who||S.me;D0.plan[w]=D0.plan[w]||{};D0.plan[w][b.plan.day]=b.plan.beats}
 if(b.visit){const v=D0.visits[TODAY]=D0.visits[TODAY]||{};v[b.visit.k]={res:b.visit.res,by:S.me,at:new Date().toISOString(),note:b.visit.note||''}}
 BT.d=D0;try{localStorage.setItem('bt_'+co,JSON.stringify(D0))}catch(e){}return {ok:true}}
const btWho=()=>BT.who||S.me;
const btCan=()=>{try{return isTop()||isAdm()||(typeof fmOwner==='function'&&fmOwner(btCo()))}catch(e){return false}};
const btDow=()=>new Date(TODAY+'T12:00:00').getDay();
const btToday=()=>{const P0=(BT.d.plan[btWho()]||{});return P0[btDow()]||[]};
/* customers: shops from orders + shops added by hand (no order yet) */
{const _r=ordShopRows;ordShopRows=function(){const R=_r.apply(this,arguments);if(!isFm(ORD.co)||!BT.d)return R;const have=new Set(R.map(r=>r.k)),q=ORD.q.trim().toLowerCase();
 for(const c of BT.d.extra||[]){if(have.has(c.k))continue;if(q&&!((c.shop+' '+(c.cust||'')+' '+(c.mobile||'')+' '+(c.city||'')).toLowerCase().includes(q)))continue;R.push({k:c.k,shop:c.shop,cust:c.cust||c.shop,mobile:c.mobile,city:c.city,address:c.address,n:0,tot:0,due:0,old:null,last:'',by:fmNm?fmNm(c.by||''):'',ids:[],extra:1})}return R}}
const btBeatOf=k=>BT.d&&BT.d.tags[k]||'';
/* Customers tab: Beat column + Add shop */
{const _s=ordShops;ordShops=function(){let x=_s.apply(this,arguments);if(!isFm(ORD.co))return x;if(!BT.d){btLoad();return x}
 const opts=k=>`<select class="bt-sel" data-btk="${h(k)}" aria-label="Beat"><option value="">— no beat —</option>${BT.d.beats.map(b=>`<option ${btBeatOf(k)===b.n?'selected':''}>${h(b.n)}</option>`).join('')}<option value="__new">＋ New beat…</option></select>`;
 x=x.replace('<th>Area</th>','<th>Area</th><th>Beat</th>').replace(/(<tr data-a="ordShop" data-k="([^"]*)"><td>[\s\S]*?<\/td><td>[\s\S]*?<\/td>)/g,(m,a,k)=>a+`<td data-stop="1">${opts(k.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>'))}</td>`);
 const n=Object.keys(BT.d.tags).length;
 x=x.replace(/Invalid Date/g,'—');return `<div class="bt-cbar"><span><b>${BT.d.beats.length}</b> beats · <b>${n}</b> shops tagged</span><span class="sp"></span><button class="btn sm sec" data-a="btAddCust">＋ Add shop</button><button class="btn sm sec" data-a="btBeats">Beats</button></div>`+x}}
document.addEventListener('change',async e=>{const t=e.target;if(!t||!t.classList||!t.classList.contains('bt-sel'))return;let v=t.value;const k=t.dataset.btk;
 if(v==='__new'){v=(prompt('New beat name (area / route), e.g. Mapusa market')||'').trim();if(!v){render();return}await btPost({beat:{n:v}})}
 try{await btPost({tag:{k,beat:v}});toast(v?'Beat: '+v:'Beat removed');render()}catch(x){toast(x.message)}});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.bt-sel,[data-stop="1"] select'))e.stopPropagation()},true);
A.btAddCust=()=>sheet(`<h2>Add a shop</h2><div class="of"><div class="of2"><label>Shop name<input id="bt-s" placeholder="e.g. Naik General Stores"></label><label>Owner name<input id="bt-n"></label><label>Mobile<input id="bt-m" inputmode="tel"></label><label>Area / city<input id="bt-c"></label></div><label>Address<input id="bt-a"></label>
 <label>Beat<select id="bt-b"><option value="">— no beat —</option>${(BT.d?BT.d.beats:[]).map(b=>`<option>${h(b.n)}</option>`).join('')}</select></label><button class="btn w" data-a="btAddCustGo">Add shop</button></div>`);
A.btAddCustGo=async()=>{const shop=val('bt-s');if(!shop)return toast('Enter the shop name');try{await btPost({cust:{shop,n:val('bt-n'),mobile:val('bt-m'),city:val('bt-c'),address:val('bt-a'),beat:val('bt-b')}});closeM();render();toast('Shop added')}catch(x){toast(x.message)}};
A.btBeats=()=>{const L=BT.d?BT.d.beats:[];sheet(`<h2>Beats</h2><div class="xs mut" style="margin:-6px 0 10px">A beat is one area / route of shops visited on the same day.</div><div class="list">${L.map(b=>{const n=Object.values(BT.d.tags).filter(x=>x===b.n).length;return `<div class="li"><div class="tx"><b>${h(b.n)}</b><div class="m">${n} shops${b.area?' · '+h(b.area):''}</div></div>${btCan()?`<button class="btn sm sec" data-a="btDelBeat" data-t="${h(b.n)}">Delete</button>`:''}</div>`}).join('')||'<div class="empty">No beats yet</div>'}</div>
 <div class="row" style="gap:8px;margin-top:10px"><input id="bt-nb" placeholder="New beat, e.g. Mapusa market" style="flex:1"><button class="btn" data-a="btNewBeat">Add</button></div>`)};
A.btNewBeat=async()=>{const n=val('bt-nb');if(!n)return toast('Name the beat');try{await btPost({beat:{n}});A.btBeats();render()}catch(x){toast(x.message)}};
A.btDelBeat=async e=>{if(!confirm('Delete beat '+e.dataset.t+'? Its shops stay, without a beat.'))return;try{await btPost({beat:{n:e.dataset.t,del:1}});A.btBeats();render()}catch(x){toast(x.message)}};
/* ---------- Beat plan tab ---------- */
function ordBeat(){if(!BT.d||BT.co!==btCo()){btLoad();return `<div class="empty">Loading beats…</div>`}
 const who=btWho(),today=btToday(),V=BT.d.visits[BT.d.today||TODAY]||{},rows=ordShopRows(),byK=new Map(rows.map(r=>[r.k,r]));
 const ppl=[...new Set([S.me,...(typeof fmPeople==='function'?fmPeople(btCo()):[]),...Object.keys(BT.d.plan)])].filter(Boolean);
 const shops=today.length?[...new Set(Object.entries(BT.d.tags).filter(([k,b])=>today.includes(b)).map(([k])=>k))].map(k=>byK.get(k)||{k,shop:k,cust:'',n:0,due:0,ids:[]}):[];
 const done=shops.filter(r=>V[r.k]).length,ord=shops.filter(r=>V[r.k]&&V[r.k].res==='order').length,pct=shops.length?Math.round(done/shops.length*100):0;
 const sel=btCan()&&ppl.length>1?`<label class="bt-who">Salesman<select data-ch="btWhoPick">${ppl.map(k=>`<option value="${h(k)}" ${k===who?'selected':''}>${h(fmNm(k))}</option>`).join('')}</select></label>`:'';
 const head=`<div class="bt-h"><div><small>${new Date(TODAY+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'})} · ${h(fmNm(who))}</small><b>${today.length?h(today.join(' + ')):'No beat planned for today'}</b></div><span class="sp"></span>${sel}</div>`;
 const prog=today.length?`<div class="bt-prog"><div class="bt-bar"><i style="width:${pct}%"></i></div><div class="bt-k"><span><b>${done}/${shops.length}</b> shops visited</span><span><b>${ord}</b> orders</span><span><b>${shops.length-done}</b> left</span>${done===shops.length&&shops.length?'<span class="ok">✅ Beat complete</span>':''}</div></div>`
  :`<div class="bt-pick"><b>Pick today's beat</b>${BT.d.beats.length?`<div class="bt-chips">${BT.d.beats.map(b=>`<button data-a="btPickToday" data-t="${h(b.n)}">${h(b.n)} <em>${Object.values(BT.d.tags).filter(x=>x===b.n).length}</em></button>`).join('')}</div>`:`<div class="xs mut">No beats yet — make beats in Customers (Beat column) or <button class="lnk" data-a="btBeats">add a beat</button>.</div>`}</div>`;
 const card=r=>{const v=V[r.k],R=v&&BT_RES[v.res],tel=String(r.mobile||'').replace(/\D/g,''),wa=tel?'https://wa.me/'+(tel.length===10?'91'+tel:tel):'',map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([r.shop,r.address,r.city,'Goa'].filter(Boolean).join(', '));
  return `<div class="bt-c ${v?'done':''}" style="--rc:${R?R[2]:'#D0D5DD'}"><div class="bt-ct"><span class="sfav">${h(ini(r.shop||'?'))}</span><div class="bt-cw"><b>${h(r.shop)}</b><small>${h([r.cust!==r.shop?r.cust:'',r.mobile,r.city].filter(Boolean).join(' · '))}</small><small>${r.n?`${r.n} orders · last ${new Date(r.last).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}`:'No order yet'}${r.due?` · <b style="color:#B45309">${inr(r.due)} due</b>`:''}</small></div>${R?`<span class="bt-res">${R[0]} ${R[1]}<small>${new Date(v.at).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'})}</small></span>`:''}</div>
  <div class="bt-ca"><button class="btn sm" data-a="btOrder" data-k="${h(r.k)}">🧾 Take order</button><button class="btn sm sec" data-a="btVisit" data-k="${h(r.k)}" data-t="no_order">✓ No order</button><button class="btn sm sec" data-a="btVisit" data-k="${h(r.k)}" data-t="closed">🚪 Closed</button><button class="btn sm sec" data-a="btVisit" data-k="${h(r.k)}" data-t="later">⏰ Later</button><span class="sp"></span>${tel?`<a class="cmb call" href="tel:${h(r.mobile)}" title="Call">${ic('phone')}</a><a class="cmb wa" href="${wa}" target="_blank" rel="noopener" title="WhatsApp">${ic('chat')}</a>`:''}<a class="cmb" href="${map}" target="_blank" rel="noopener" title="Directions">📍</a></div></div>`};
 const list=today.length?(shops.length?`<div class="bt-list">${shops.sort((a,b)=>(!!V[a.k])-(!!V[b.k])).map(card).join('')}</div>`:`<div class="empty">No shops tagged to ${h(today.join(' + '))} yet — tag shops in the Customers tab (Beat column).</div>`):'';
 const P0=BT.d.plan[who]||{};
 const week=`<div class="bt-week"><div class="bt-wh"><b>Weekly beat plan · ${h(fmNm(who))}</b><small>Tap a day to choose its beats</small></div><div class="bt-days">${[1,2,3,4,5,6,0].map(d=>`<button class="${d===btDow()?'on':''}" data-a="btDay" data-t="${d}"><b>${BT_DAYS[d]}</b><span>${(P0[d]||[]).map(h).join('<br>')||'<i>—</i>'}</span></button>`).join('')}</div></div>`;
 const hist=(()=>{const D=Object.keys(BT.d.visits).sort().reverse().slice(0,7);if(!D.length)return '';return `<div class="bt-hist"><b>Last visits</b>${D.map(d=>{const X=Object.values(BT.d.visits[d]).filter(v=>!v.by||v.by===who);if(!X.length)return '';return `<div><span>${d===TODAY?'Today':new Date(d+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}</span><span>${X.length} visits · ${X.filter(v=>v.res==='order').length} orders</span></div>`}).join('')}</div>`})();
 return `<div class="bt">${head}${prog}${list}${week}${hist}</div>`}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.ch==='btWhoPick'){BT.who=t.value;render()}});
A.btPickToday=async e=>{const P0=(BT.d.plan[btWho()]||{})[btDow()]||[];try{await btPost({plan:{who:btWho(),day:btDow(),beats:[...new Set([...P0,e.dataset.t])]}});render()}catch(x){toast(x.message)}};
A.btDay=e=>{const d=+e.dataset.t,cur=(BT.d.plan[btWho()]||{})[d]||[];sheet(`<h2>${BT_DAYS[d]} · beats for ${h(fmNm(btWho()))}</h2><div class="bt-chips">${BT.d.beats.map(b=>`<label class="os-ck"><input type="checkbox" class="bt-dck" value="${h(b.n)}" ${cur.includes(b.n)?'checked':''}>${h(b.n)}</label>`).join('')||'<div class="empty">No beats yet</div>'}</div><button class="btn w" style="margin-top:12px" data-a="btDaySave" data-t="${d}">Save</button>`)};
A.btDaySave=async e=>{const beats=[...document.querySelectorAll('.bt-dck:checked')].map(x=>x.value);try{await btPost({plan:{who:btWho(),day:+e.dataset.t,beats}});closeM();render()}catch(x){toast(x.message)}};
const btLoc=()=>new Promise(r=>{try{if(!navigator.geolocation)return r(null);navigator.geolocation.getCurrentPosition(p=>r({la:+p.coords.latitude.toFixed(5),lo:+p.coords.longitude.toFixed(5)}),()=>r(null),{timeout:4000,maximumAge:120000})}catch(e){r(null)}});
A.btVisit=async e=>{const k=e.dataset.k,res=e.dataset.t;let note='';if(res==='later')note=prompt('When to come back / note (optional)')||'';const loc=await btLoc();try{await btPost({visit:{k,res,note,loc}});render();toast(BT_RES[res][1])}catch(x){toast(x.message)}};
/* Take order: the usual order screen, the shop already filled in */
A.btOrder=async e=>{const k=e.dataset.k,r=ordShopRows().find(x=>x.k===k)||{};const go=()=>{A.ordNew({dataset:{}});setTimeout(()=>{try{OF.c={...OF.c,cust:r.cust||r.shop,shop:r.shop,mobile:r.mobile||'',city:r.city||'',address:r.address||''};OF.bk=k;OS.step='items';osDraw()}catch(x){}},60)};
 if(ORD.co==='fmcg'){ORD.co='rb';ORD.list=[];ORD.at=0;await ordLoad(true)}go()};
/* an order for a shop on today's beat marks the visit */
{const _f=ordApi;ordApi=async function(m,p,b){const r=await _f(m,p,b);try{if(m==='POST'&&p==='/api/orders'&&r&&r.order&&BT.d){const tel=String(r.order.mobile||'').replace(/\D/g,'').slice(-10),k=(typeof OF!=='undefined'&&OF.bk)||tel||String(r.order.shop||r.order.cust||'').toLowerCase();if(k&&BT.d.tags[k]){btPost({visit:{k,res:'order',note:r.order.inv_no}}).catch(()=>{})}if(typeof OF!=='undefined')OF.bk=null}}catch(x){}return r}}
/* List "Group by": Beat */
if(typeof ORDG!=='undefined'&&!ORDG.some(x=>x[0]==='beat')){ORDG.push(['beat','Beat']);const _gv=ordgVal;ordgVal=(o,g)=>{if(g!=='beat')return _gv(o,g);const k=String(o.mobile||'').replace(/\D/g,'').slice(-10)||String(o.shop||o.cust||'').toLowerCase(),b=btBeatOf(k);return b?[b,'📍 '+b,'#0E7490']:['_','No beat','#98A2B3']}}
{const _v=A.ordV;A.ordV=e=>{if(e.dataset.t==='beat'||e.dataset.t==='shops')btLoad();return _v(e)}}
{const _c=A.ordCo;A.ordCo=e=>{BT.d=null;BT.co=null;return _c(e)}}
document.head.insertAdjacentHTML('beforeend',`<style>
.bt{display:grid;gap:12px}.bt-h{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid var(--line,#E4E7EC);border-radius:14px;padding:12px 14px}.bt-h small{display:block;color:#667085;font-size:12px}.bt-h b{font-size:17px}
.bt-who{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:#475467}.bt-who select{border:1px solid #D0D5DD;border-radius:8px;padding:6px 8px;font:inherit}
.bt-prog{background:#fff;border:1px solid var(--line,#E4E7EC);border-radius:14px;padding:12px 14px}.bt-bar{height:10px;background:#EEF2F6;border-radius:99px;overflow:hidden}.bt-bar i{display:block;height:100%;background:linear-gradient(90deg,#1F9D55,#16A34A);border-radius:99px}
.bt-k{display:flex;gap:16px;flex-wrap:wrap;margin-top:8px;font-size:13px;color:#475467}.bt-k .ok{color:#15803D;font-weight:700}
.bt-pick{background:#FFFBEB;border:1px solid #FDE68A;border-radius:14px;padding:12px 14px;display:grid;gap:8px}.bt-chips{display:flex;flex-wrap:wrap;gap:8px}.bt-chips button{border:1px solid #D0D5DD;background:#fff;border-radius:999px;padding:7px 12px;font:600 13px Inter,sans-serif;cursor:pointer}.bt-chips em{font-style:normal;color:#98A2B3}
.bt-list{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(340px,1fr))}.bt-c{background:#fff;border:1px solid var(--line,#E4E7EC);border-left:5px solid var(--rc);border-radius:14px;padding:12px;display:grid;gap:10px}.bt-c.done{background:#FCFCFD}
.bt-ct{display:flex;gap:10px;align-items:flex-start}.bt-cw{flex:1;display:grid;gap:2px;min-width:0}.bt-cw b{font-size:15px}.bt-cw small{color:#667085;font-size:12px}.bt-res{font-size:12px;font-weight:700;color:var(--rc);text-align:right;display:grid}.bt-res small{font-weight:500;color:#98A2B3}
.bt-ca{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.bt-ca .cmb{width:34px;height:34px;display:grid;place-items:center;border:1px solid var(--line,#E4E7EC);border-radius:10px;text-decoration:none}
.bt-week{background:#fff;border:1px solid var(--line,#E4E7EC);border-radius:14px;padding:12px 14px}.bt-wh{display:flex;align-items:baseline;gap:8px;margin-bottom:8px}.bt-wh small{color:#98A2B3;font-size:12px}
.bt-days{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}.bt-days button{border:1px solid var(--line,#E4E7EC);background:#F9FAFB;border-radius:10px;padding:8px;text-align:left;display:grid;gap:4px;cursor:pointer;font:500 12px Inter,sans-serif;color:#344054;min-height:64px;align-content:start}.bt-days button.on{border-color:#B8860B;background:#FFFBEB}.bt-days b{font-size:12.5px}.bt-days i{color:#98A2B3}
.bt-hist{background:#fff;border:1px solid var(--line,#E4E7EC);border-radius:14px;padding:12px 14px;display:grid;gap:6px;font-size:13px}.bt-hist div{display:flex;justify-content:space-between;color:#475467}
.bt-cbar{display:flex;align-items:center;gap:8px;margin-bottom:10px;font-size:13px;color:#475467}.bt-sel{border:1px solid #D0D5DD;border-radius:8px;padding:4px 6px;font:inherit;font-size:12.5px;max-width:160px}
@media(max-width:700px){.bt-list{grid-template-columns:1fr}.bt-days{grid-template-columns:repeat(4,1fr)}.bt-h{flex-wrap:wrap}}
</style>`);
