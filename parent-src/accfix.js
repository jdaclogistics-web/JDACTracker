/* ===================== ACCOUNTS · audit fixes =====================
   1. Salaries come from the real staff list (HR Employee Master): one payroll entry per company per month,
      a line per employee (name · ID · designation · salary), paid on the 7th of the next month from the company bank.
   2. Paid CSE/Ops incentives (HR ledger) are booked as a "Staff incentives" expense automatically.
   3. Negative amounts show as −₹… (not ₹-…).
   4. Day book opens on the latest day that has entries (not an empty day).
   5. Phone: every report readable without sideways scrolling — report picker with all 23 reports,
      statements (P&L, balance sheet, trial balance…) as label → amount lists, other reports as one card per row with totals. */
const AX_UNIT={'Goa Team':'gb','Warehouse · Pune':'jup','Customer Success':'log','Operations':'log','Accounts':'log','HR':'hr','Marketing':'studios'};
if(!EXCAT.includes('Staff incentives'))EXCAT.splice(EXCAT.indexOf('Salaries')+1,0,'Staff incentives');
/* 3 · money format */
/* (done in acc3.js) */
/* 1 + 2 · payroll and incentives from HR */
function axHrSync(){if(!D.ax)return;const E=(D.emp||[]).filter(e=>e.k&&e.st==='Active'&&+e.sal>0&&AX_UNIT[e.unit]);
 const sig=JSON.stringify(E.map(e=>[e.k,e.sal,e.unit,e.doj]));let ch=false;
 if(D.ax.paySig!==sig){ch=true;D.ax.paySig=sig;
  D.ax.txns=D.ax.txns.filter(t=>!(t.ty==='expense'&&t.cat==='Salaries'&&(t.payroll||t.by==='System')));
  const ds=D.ax.txns.map(t=>t.dt).sort(),first=(ds[0]||TODAY).slice(0,7);let ym=first;
  const nextYm=y=>{const d=new Date(y+'-01T12:00:00');d.setMonth(d.getMonth()+1);return d.toISOString().slice(0,7)};
  while(ym<TODAY.slice(0,7)){const pay=nextYm(ym)+'-07';if(pay>TODAY)break;const monEnd=nextYm(ym)+'-00';
   AXCO.forEach(co=>{const L=E.filter(e=>AX_UNIT[e.unit]===co&&(!e.doj||e.doj<=ym+'-31'));if(!L.length)return;const acct=(D.ax.accts.find(a=>a.co===co&&a.type==='bank')||D.ax.accts.find(a=>a.type==='bank')||{}).id;
    const tot=L.reduce((a,e)=>a+(+e.sal),0),mn=new Date(ym+'-01T12:00:00').toLocaleDateString('en-IN',{month:'short',year:'numeric'});
    D.ax.txns.push({id:'pay_'+co+'_'+ym,ty:'expense',co,dt:pay,cat:'Salaries',payroll:ym,party:'',note:'Salaries for '+mn+' · '+L.length+' staff (from HR payroll)',
     lines:L.map(e=>({n:`${e.n||nm(e.k)} · ${e.id} · ${e.desig||''}`,qty:1,rate:+e.sal,gst:0,hsn:''})),mode:'Bank',acct,no:'SAL/'+co.toUpperCase().slice(0,3)+'/'+ym.replace('-',''),by:'Payroll',at:pay,pd0:tot,pd:tot})});
   ym=nextYm(ym)}}
 (D.ledger||[]).forEach((l,i)=>{if(!/^Paid/i.test(l.st||'')||l.ax)return;const e=(D.emp||[]).find(x=>x.k===l.k)||{},co=AX_UNIT[e.unit]||'log',acct=(D.ax.accts.find(a=>a.co===co&&a.type==='cash')||D.ax.accts.find(a=>a.co===co)||{}).id;
  const id='inc_'+i+'_'+l.k;l.ax=id;ch=true;D.ax.txns.push({id,ty:'expense',co,dt:TODAY,cat:'Staff incentives',party:'',lines:[{n:`${nmF(l.k)} · ${l.what}`,qty:1,rate:+l.amt,gst:0,hsn:''}],mode:'Cash',acct,no:'INC/'+co.toUpperCase().slice(0,3)+'/'+(i+1),by:S.me,at:TODAY,pd0:+l.amt,pd:+l.amt,note:'Incentive approved by HR'})});
 if(ch)save()}
{const _s=axSeed;axSeed=function(){const r=_s.apply(this,arguments);try{axHrSync()}catch(x){console.warn('axHrSync',x)}return r}}
{const _p=A.axIncPay;A.axIncPay=function(){const r=_p.apply(this,arguments);axHrSync();render();return r}}
/* 4 · day book: latest day with entries in the period */
{const _d=AXR.daybook;AXR.daybook=function(){if(!S.axday){const [a,b]=axPer(),L=D.ax.txns.filter(t=>axCoOk(t)&&t.dt>=a&&t.dt<=b&&t.dt<=TODAY).map(t=>t.dt).sort();S.axday=L[L.length-1]||TODAY}return _d.apply(this,arguments)}}
{const _per=A.axmPerGo;if(_per)A.axmPerGo=function(){S.axday=null;return _per.apply(this,arguments)}}
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.axc==='per')S.axday=null},true);
/* 5 · phone report view */
const axmStrip=s=>String(s==null?'':s);
function axmRepCards(R){const num=R.num||[],C=R.cols;
 if(R.cls==='axfin'&&C.length===2)return `<div class="axmrl">${R.rows.map(r=>`<div class="axmrr ${r._c||''}"><span>${axmStrip(r[0])}</span><b>${axmStrip(r[1])}</b></div>`).join('')}</div>`;
 if(R.cls==='axfin'&&C.length===4){const side=(i,j)=>`<div class="axmrl"><div class="axmrr axgh"><span>${C[i]}</span><b></b></div>${R.rows.filter(r=>axmStrip(r[i])).map(r=>`<div class="axmrr ${r._c||''}"><span>${r[i]}</span><b>${axmStrip(r[j])}</b></div>`).join('')}${R.foot?`<div class="axmrr axtot"><span>${R.foot[i]||'Total'}</span><b>${R.foot[j]||''}</b></div>`:''}</div>`;return side(0,1)+side(2,3)}
 if(C.length<=3&&num.length>=1&&!num.includes(0))return `<div class="axmrl">${R.rows.map(r=>`<div class="axmrr ${r._c||''}"><span>${r[0]}</span><b>${num.map(i=>r[i]).filter(Boolean).join(' · ')}</b></div>`).join('')}${R.foot?`<div class="axmrr axtot"><span>${R.foot[0]}</span><b>${num.map(i=>R.foot[i]).filter(Boolean).join(' · ')}</b></div>`:''}</div>`;
 const plain=x=>axmStrip(x).replace(/<[^>]*>/g,'').trim(),empty=x=>{const t=plain(x);return !t||t==='—'||/^[−-]?₹0(\.00)?$/.test(t)};
 const txt=C.map((c,i)=>i).filter(i=>!num.includes(i)),ci=re=>C.findIndex((c,i)=>re.test(plain(c)));
 const tI=[/^(Party|Supplier|Customer|Party \/ details|Item|Particulars|Category|Company|Staff|Description|Account|Name|Month|Rate)/i].map(ci)[0];
 const titleI=tI>=0?tI:(txt.find(i=>!/date/i.test(plain(C[i])))??txt[0]);
 const PREF=[/^Total due/i,/^Total$/i,/^Amount/i,/^Net/i,/^Running balance/i,/^Total tax/i,/^Profit/i,/^Closing/i,/^Value/i,/^Stock value/i,/^Balance/i];
 let mainI=null;for(const re of PREF){const i=ci(re);if(i>=0&&num.includes(i)){mainI=i;break}}
 const card=(r,tot)=>{let m=mainI;if(m==null||empty(r[m]))m=num.find(i=>!empty(r[i]))??mainI;
  const title=plain(r[titleI])||'—',sub=txt.filter(i=>i!==titleI).map(i=>plain(r[i])).filter(x=>x&&x!=='—'&&x!==title);
  const kv=num.filter(i=>i!==m&&!empty(r[i]));
  return `<div class="axmrc ${tot?'tot':''} ${r._c||''}"><div class="axmrch"><div><b>${tot?'Total':h(title)}</b>${!tot&&sub.length?`<small>${h(sub.join(' · ')).replace(/-/g,'‑')}</small>`:''}</div>${m!=null?`<div class="axmrv"><strong>${axmStrip(r[m])}</strong><em>${h(plain(C[m]))}</em></div>`:''}</div>
  ${kv.length?`<div class="axmrkv">${kv.map(i=>`<span><i>${h(plain(C[i]))}</i>${axmStrip(r[i])}</span>`).join('')}</div>`:''}</div>`};
 return `${R.foot?card(R.foot,1):''}<div class="axmrcs">${R.rows.slice(0,S.axmMore?9999:60).map(r=>card(r)).join('')}</div>${R.rows.length>60&&!S.axmMore?`<button class="axmmore" data-a="axmRepMore">Show all ${R.rows.length} rows</button>`:''}`}
{const _rep=AXV.reports;AXV.reports=function(){if(!isMob())return _rep.apply(this,arguments);const r=S.axr||'pl';let R={t:'',cols:[],rows:[]};try{R=(AXR[r]||AXR.pl)()}catch(e){R={t:'Report',cols:['Error'],rows:[[h(String(e.message||e))]]}}
 return `<div class="axmrep"><select class="axmrpick" data-axc="rep" aria-label="Report">${AXREP.map(([g,L])=>`<optgroup label="${g}">${L.map(([k,n])=>`<option value="${k}" ${r===k?'selected':''}>${n}</option>`).join('')}</optgroup>`).join('')}</select>
 <div class="axmrh"><div><b>${R.t}</b><small>${axCoN(S.axc)} · ${axPer()[2]}${R.sub?' · '+R.sub:''}</small></div><button class="axib" data-a="axCsv" data-t="rep">${ic('dl')}</button><button class="axib" data-a="axPrint">${ic('doc')}</button></div>
 ${R.tool?`<div class="axmrt">${R.tool}</div>`:''}${R.top||''}${R.rows.length?axmRepCards(R):'<div class="axcard axempty" style="padding:28px;text-align:center">Nothing to show for this period</div>'}${R.note?`<p class="axnote">${R.note}</p>`:''}</div>`}}
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.axc==='rep'){S.axr=e.target.value;S.axmMore=0;render();scrollTo(0,0)}});
A.axmRepMore=()=>{S.axmMore=1;render()};
document.head.insertAdjacentHTML('beforeend',`<style>
.axmrep{padding-bottom:20px}
.axmrpick{width:100%;margin:0 0 10px;min-height:46px;border-radius:14px;font-weight:700;font-size:15px;background:#fff}
.axmrh{display:flex;align-items:center;gap:8px;margin-bottom:10px}.axmrh>div{flex:1;min-width:0}.axmrh b{display:block;font-size:19px}.axmrh small{font-size:12px;color:var(--mut)}.axmrh .axib{width:42px;height:42px;padding:0;justify-content:center}
.axmrt{margin-bottom:10px}.axmrt input,.axmrt select{width:100%;margin:0}
.axmrl{background:#fff;border-radius:16px;overflow:hidden;margin-bottom:10px;border:1px solid #E5EAF3}
.axmrr{display:flex;align-items:baseline;gap:10px;padding:11px 14px;border-top:1px solid #F0F2F5;font-size:14px}.axmrr:first-child{border-top:0}.axmrr span{flex:1;min-width:0}.axmrr b{font-variant-numeric:tabular-nums;white-space:nowrap;font-weight:600}
.axmrr.axgh{background:#F1F5F9;font-size:11.5px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#475467}.axmrr.axsub span,.axmrr.axsub b{font-weight:800}.axmrr.axtot{background:#EEF2FF}.axmrr.axtot span,.axmrr.axtot b{font-weight:800;font-size:15px}
.axmrcs{display:flex;flex-direction:column;gap:8px}
.axmrc{background:#fff;border:1px solid #E5EAF3;border-radius:14px;padding:11px 13px}.axmrc.tot{background:#EEF2FF;border-color:#C7D2FE;margin-bottom:10px}
.axmrch{display:flex;gap:10px;align-items:flex-start}.axmrch>div{flex:1;min-width:0}.axmrch b{display:block;font-size:14.5px;overflow:hidden;text-overflow:ellipsis}.axmrch small{display:block;font-size:12px;color:var(--mut);margin-top:1px}.axmrch strong{font-size:15.5px;white-space:nowrap;font-variant-numeric:tabular-nums}
.axmrv{text-align:right;flex:none}.axmrv strong{display:block;font-size:15.5px;white-space:nowrap;font-variant-numeric:tabular-nums}.axmrv em{font-style:normal;font-size:10.5px;color:var(--mut)}
.axmrkv{display:flex;flex-wrap:wrap;gap:4px 6px;margin-top:8px}.axmrkv span{display:inline-flex;gap:5px;align-items:baseline;background:#F8FAFC;border-radius:8px;padding:3px 8px;font-size:12.5px;font-weight:700;font-variant-numeric:tabular-nums}.axmrkv i{font-style:normal;font-weight:500;color:var(--mut);font-size:11px}
.axmrm{text-align:right;font-size:10.5px;color:var(--mut);margin-top:-2px}
.axmrk{display:flex;justify-content:space-between;gap:10px;font-size:12.5px;margin-top:4px}.axmrk span:first-child{color:var(--mut)}
.axmrg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin-top:8px}.axmrg>div{background:#F8FAFC;border-radius:8px;padding:5px 7px;min-width:0}.axmrg span{display:block;font-size:10px;color:var(--mut);text-transform:uppercase;letter-spacing:.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.axmrg b{font-size:12.5px;white-space:nowrap;font-variant-numeric:tabular-nums}
.axmmore{display:block;width:100%;margin-top:10px;border:1px solid #E5EAF3;background:#fff;border-radius:12px;padding:12px;font:inherit;font-weight:700;color:#24408E}
</style>`);
