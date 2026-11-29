/* ===================== Lead timeline = customer journey =====================
   Key moments only, oldest first, so any CSE understands the customer in 10 seconds:
   first contact (source / campaign), each day's WhatsApp conversation as one line (what the customer asked),
   calls per day, quotes, stage milestones (booked, paid, delivered, lost…), hand-overs, booking values, notes,
   and "came back after N months". A progress bar on top shows how far the customer has gone. */
const CJ_STG={Open:['New lead','•','#2F6BE0'],Contacted:['Contacted','💬','#0B6E8A'],'Quotation sent':['Quotation sent','🧾','#B8860B'],'Q Chase 1':['Followed up on quote','↻','#B8860B'],'Q Chase 2':['Followed up on quote (2nd)','↻','#B8860B'],
 Pickup:['Booked · pickup','📦','#7A2E8E'],'Payment pending':['Payment pending','⏳','#E8772E'],'Payment paid':['Paid','✅','#1F9D55'],Delivered:['Delivered','🏁','#1F9D55'],Closed:['Closed','✔','#1F9D55'],LSRATE:['Lost · price','✕','#C0392B'],LSUN:['Lost · not serviceable','✕','#C0392B']};
const CJ_BIG=/Booked|Paid|Delivered|Lost|Won|Order placed|Agreement|Joined|Onboarded|Active|Returned|On rent|Booked ·/i;
const cjDay=d=>{d=String(d||'').slice(0,10);if(!d)return '';const dt=new Date(d+'T12:00:00');return {dd:dt.getDate(),mm:dt.toLocaleDateString('en-IN',{month:'short'}),yy:dt.getFullYear(),wd:dt.toLocaleDateString('en-IN',{weekday:'short'})}};
const cjDays=(a,b)=>Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5);
const cjAgo=n=>n>=365?Math.round(n/365)+' year'+(n>=548?'s':''):n>=60?Math.round(n/30)+' months':n>=30?'1 month':n+' days';
function cjStg(c,s){if(CJ_STG[s])return CJ_STG[s];const fk=crmFkOf(c),col=(crmColsOf(fk).find(x=>x[2].includes(s))||[]);return [s,col[0]==='lost'?'✕':col[0]==='done'?'🏁':'➜',col[3]||'#667085']}
function cjEvents(c){const E=[],dOf=m=>String(m.d||c.at||TODAY).slice(0,10);
 const created=String(c.created||c.at||TODAY).slice(0,10),firstC=(c.ms||[]).find(m=>m.f==='c');
 E.push({d:created,tm:'00:00',k:'start',big:1,ic:'★',col:'#24408E',t:'First contact',s:`Came in via ${c.src||'WhatsApp'}${c.camp&&typeof wcName==='function'?' · campaign '+wcName(c.camp)+(D.waCode&&D.waCode[c.camp]&&D.waCode[c.camp].code?' ('+D.waCode[c.camp].code+')':''):''}`,q:firstC&&firstC.t});
 /* WhatsApp: one line per day */
 const byDay={};(c.ms||[]).filter(m=>m.f!=='note').forEach(m=>{const d=dOf(m);(byDay[d]=byDay[d]||[]).push(m)});
 Object.entries(byDay).forEach(([d,M])=>{const cu=M.filter(m=>m.f==='c'),us=M.filter(m=>m.f!=='c'),who=[...new Set(us.map(m=>m.f).filter(k=>P[k]))].map(nmF);
  const ask=cu.map(m=>m.t).filter(Boolean).sort((a,b)=>b.length-a.length)[0],quote=M.map(m=>(m.t||'').match(/₹\s?[\d,]+/)).find(Boolean);
  E.push({d,tm:(M[0].at||''),k:'wa',ic:'💬',col:'#1F9D55',t:cu.length&&us.length?'WhatsApp conversation':cu.length?'Customer messaged on WhatsApp':'We messaged on WhatsApp',s:`${M.length} message${M.length>1?'s':''}${who.length?' · '+who.join(', '):''}`,q:ask&&!(d===created&&ask===(firstC||{}).t)?ask:'',extra:quote?'Quote shared '+quote[0].replace(/\s/g,''):''})});
 /* calls: one line per day */
 const cb={};(typeof cmCallsOf==='function'?cmCallsOf(c):[]).forEach(x=>{const d=String(x.d||TODAY).slice(0,10);(cb[d]=cb[d]||[]).push(x)});
 Object.entries(cb).forEach(([d,L])=>{const con=L.filter(x=>x.st==='Connected'),mis=L.filter(x=>x.st==='Missed'),who=[...new Set(L.map(x=>x.k).filter(k=>P[k]))].map(nmF);
  E.push({d,tm:L[0].at||'',k:'call',ic:'📞',col:'#24408E',t:L.length>1?L.length+' calls':(L[0].dir==='in'?'Customer called':'We called'),s:[con.length?con.length+' connected'+(con[0].dur&&con[0].dur!=='—'?' · '+con.map(x=>x.dur).filter(x=>x&&x!=='—').join(', '):''):'',mis.length?mis.length+' missed':'',who.join(', ')].filter(Boolean).join(' · ')})});
 /* stages & key updates from the activity log */
 let lastStg='';(c.log||[]).slice().reverse().forEach(x=>{const t=String(x.t||''),d=String(x.at||TODAY).slice(0,10),by=x.by&&P[x.by]?nmF(x.by):'';
  let m=t.match(/^Stage → (.+)$/);if(m){const s=m[1].trim();if(s===lastStg)return;lastStg=s;const [l,ic,col]=cjStg(c,s);E.push({d,tm:x.tm||'',k:'stage',big:CJ_BIG.test(l),ic,col,t:l,s:by?'by '+by:''});return}
  if(/handed to/i.test(t)){E.push({d,tm:x.tm||'',k:'hand',ic:'🤝',col:'#7A2E8E',t:t.replace(/^.*→ /,'').replace(/^handed/,'Handed'),s:''});return}
  if(/^Booking value/i.test(t)){E.push({d,tm:x.tm||'',k:'val',ic:'₹',col:'#1F9D55',t:t,s:by?'by '+by:''});return}
  if(/^Auto-assigned|^Owner →|^Assigned/i.test(t)){E.push({d,tm:x.tm||'',k:'own',ic:'👤',col:'#667085',t:t.replace(/^Owner → /,'Now with ').replace(/^Auto-assigned to/,'Assigned to'),s:''});return}
  if(/^Campaign/i.test(t)&&!/removed/i.test(t))return;
  if(/resolved|reopened/i.test(t)){E.push({d,tm:x.tm||'',k:'stage',ic:/resolved/i.test(t)?'✔':'↺',col:'#667085',t,s:by?'by '+by:''})}});
 (c.ms||[]).filter(m=>m.f==='note').forEach(m=>E.push({d:dOf(m),tm:m.at||'',k:'tnote',ic:'📝',col:'#B8860B',t:'Team note',s:m.by&&P[m.by]?nmF(m.by):'',q:m.t}));
 E.sort((a,b)=>a.d.localeCompare(b.d)||(a.k==='start'?-1:b.k==='start'?1:0)||String(a.tm).localeCompare(String(b.tm)));
 /* came back after a long gap */
 const out=[];let prev='';E.forEach(e=>{if(prev&&e.k!=='start'&&cjDays(prev,e.d)>=30)out.push({d:e.d,k:'gap',t:'Came back after '+cjAgo(cjDays(prev,e.d))});out.push(e);prev=e.d});return out}
cmTimeline=function(c){const E=cjEvents(c),fk=crmFkOf(c),cols=crmColsOf(fk),col=crmColOfLead(c,cols),flow=cols.filter(x=>x[0]!=='lost'),ci=flow.findIndex(x=>x[0]===col),lost=col==='lost';
 const created=String(c.created||c.at||TODAY).slice(0,10),last=E.filter(e=>e.k!=='gap').slice(-1)[0],bookings=E.filter(e=>/Booked/i.test(e.t)).length,paid=E.filter(e=>/^Paid|Delivered/i.test(e.t)).length,days=cjDays(created,TODAY);
 const [sl,,scol]=cjStg(c,c.stg);
 const head=`<div class="cjh"><div class="cjbar">${flow.map((x,i)=>`<i class="${lost?'':i<=ci?'on':''}" style="--c:${x[3]}" title="${h(x[1])}"></i>`).join('')}</div>
  <div class="cjnow"><span class="cjpill" style="--c:${scol}">${h(sl)}</span><span class="xs mut">${lost?'Lost':'Step '+(ci+1)+' of '+flow.length}${c.to&&P[c.to]?' · with '+h(nmF(c.to)):''}</span></div>
  <div class="cjstats"><div><b>${days?cjAgo(days):'Today'}</b><span>customer${days?' for':''}</span></div><div><b>${(c.ms||[]).filter(m=>m.f==='c').length}</b><span>messages from them</span></div><div><b>${bookings}</b><span>booking${bookings===1?'':'s'}</span></div><div><b>${c.val?'₹'+Number(c.val).toLocaleString('en-IN'):paid?paid:'—'}</b><span>${c.val?'booked value':'paid / delivered'}</span></div></div></div>`;
 let lastY='',lastD='';const body=E.map(e=>{if(e.k==='gap'){lastD='';return `<div class="cjgap"><span>⏸ ${h(e.t)}</span></div>`}const D0=cjDay(e.d),yr=D0.yy!==+TODAY.slice(0,4)&&D0.yy+''!==lastY?(lastY=D0.yy+'',`<div class="cjyr">${D0.yy}</div>`):'';
  const same=e.d===lastD;lastD=e.d;return yr+`<div class="cje ${e.big?'big':''} ${e.k} ${same?'same':''}" style="--c:${e.col}"><div class="cjd">${same?'':`<b>${D0.dd}</b><small>${D0.mm}</small>`}</div><div class="cjdot">${e.ic}</div><div class="cjc"><div class="cjt"><b>${h(e.t)}</b>${e.d===TODAY?'<em>Today</em>':''}</div>${e.s?`<div class="cjs">${h(e.s)}</div>`:''}${e.q?`<div class="cjq">“${h(String(e.q).slice(0,140))}${String(e.q).length>140?'…':''}”</div>`:''}${e.extra?`<div class="cjx">${h(e.extra)}</div>`:''}</div></div>`}).join('');
 return head+`<div class="cjl">${body}</div>${last?`<div class="cjend">Last activity ${last.d===TODAY?'today':cjAgo(cjDays(last.d,TODAY))+' ago'} · ${h(last.t)}</div>`:''}`};
document.head.insertAdjacentHTML('beforeend',`<style>
.cjh{background:linear-gradient(135deg,#F5F8FF,#fff);border:1px solid #E3E9F7;border-radius:16px;padding:12px 12px 10px;margin-bottom:14px}
.cjbar{display:flex;gap:4px}.cjbar i{flex:1;height:6px;border-radius:4px;background:#E4E7EC}.cjbar i.on{background:var(--c)}
.cjnow{display:flex;align-items:center;gap:8px;margin:8px 0 10px}.cjpill{background:color-mix(in srgb,var(--c) 14%,#fff);color:var(--c);border-radius:999px;padding:3px 10px;font-size:12px;font-weight:800}
.cjstats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.cjstats>div{background:#fff;border:1px solid #EEF1F6;border-radius:12px;padding:7px 8px}.cjstats b{display:block;font-size:14.5px;color:#101828}.cjstats span{font-size:10.5px;color:var(--mut)}
.cjl{position:relative;padding-left:0}.cjl:before{content:'';position:absolute;left:61px;top:6px;bottom:6px;width:2px;background:linear-gradient(#DCE3F2,#EEF1F6)}
.cje{position:relative;display:grid;grid-template-columns:40px 30px 1fr;gap:6px;align-items:start;margin-bottom:10px}
.cjd{text-align:center;line-height:1.05;padding-top:2px}.cjd b{display:block;font-size:17px;color:#101828}.cjd small{font-size:10.5px;color:var(--mut);text-transform:uppercase;font-weight:700}
.cjdot{position:relative;z-index:1;width:30px;height:30px;border-radius:50%;background:#fff;border:2px solid var(--c);display:grid;place-items:center;font-size:13px;color:var(--c);font-weight:800}
.cje.big .cjdot{background:var(--c);color:#fff;box-shadow:0 0 0 4px color-mix(in srgb,var(--c) 18%,transparent)}
.cjc{background:#fff;border:1px solid #EEF1F6;border-radius:12px;padding:8px 10px;min-width:0}.cje.big .cjc{border-color:color-mix(in srgb,var(--c) 40%,#fff);background:color-mix(in srgb,var(--c) 6%,#fff)}
.cjt{display:flex;align-items:center;gap:6px}.cjt b{font-size:13.5px}.cje.big .cjt b{color:var(--c)}.cjt em{font-style:normal;font-size:10.5px;font-weight:800;background:#EEF3FF;color:#24408E;border-radius:999px;padding:0 6px}
.cjs{font-size:12px;color:var(--mut);margin-top:1px}.cjq{font-size:12.5px;color:#344054;margin-top:5px;border-left:3px solid #E4E7EC;padding-left:8px;font-style:italic}.cjx{display:inline-block;margin-top:5px;font-size:11.5px;font-weight:800;color:#B8860B;background:#FFF8E6;border-radius:6px;padding:1px 7px}
.cje.wa .cjc,.cje.call .cjc,.cje.own .cjc{background:#FCFCFD}
.cjgap{display:flex;justify-content:center;margin:4px 0 12px;position:relative;z-index:1}.cjgap span{background:#F2F4F7;color:#475467;border-radius:999px;padding:3px 12px;font-size:11.5px;font-weight:700}
.cjyr{margin:4px 0 8px 46px;font-size:11px;font-weight:800;color:var(--mut);letter-spacing:.06em}
.cje.same{margin-top:-4px}.cjend{text-align:center;font-size:11.5px;color:var(--mut);margin-top:4px}
</style>`);
