/* ===================== Create salary slips: pick an employee + months, fill details, generate, view, download as PDF =====================
   HR Desk → Payroll & Rewards → "Create salary slips". Uses the same JDAC slip format (slipHTML).
   Inputs per month are kept in D.payx and also saved on the server (table salary_slips) so other logins see the same slips. */
const SG={rows:null,busy:0};
const sgMon=m=>new Date(m+'T12:00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'});
const sgMonths=(a,b)=>{const L=[];if(!a||!b)return L;let m=a;if(m>b)[a,b]=[b,a],m=a;while(m<=b&&L.length<24){L.push(m);m=mAdd(m,1)}return L};
/* payable / half days override for one month */
payCalc=(orig=>function(x,m){const k=orig(x,m),i=k.i||{};const fix=(ix,nv,pd)=>{if(nv==null||nv===''||!k.A||!k.A[ix])return;const old=Math.round(k.A[ix][3]),nw=Math.round(+nv*pd);k.A[ix][1]=+nv;k.A[ix][3]=+nv*pd;k.totA+=nw-old;k.net+=nw-old};
 fix(0,i.fullOv,k.pd);fix(1,i.halfOv,k.pd/2);if(i.fullOv!=null&&i.fullOv!=='')k.full=+i.fullOv;if(i.halfOv!=null&&i.halfOv!=='')k.half=+i.halfOv;return k})(payCalc);
const sgEmps=()=>D.emp.slice().filter(e=>e.n).sort((a,b)=>(a.st==='Exited')-(b.st==='Exited')||a.n.localeCompare(b.n));
/* ---------- server copy ---------- */
const sgLive=()=>typeof LV!=='undefined'&&LV.ok&&LV.tok;
async function sgPull(){if(!sgLive()||SG.busy)return;SG.busy=1;try{const r=await lapi('GET','/api/legacy/rows?tbl=salary_slips&limit=1000');const seen={};SG.rows=[];
 r.rows.forEach(x=>{if(!x.key||seen[x.key])return;seen[x.key]=1;if(x.deleted)return;SG.rows.push(x);const e=D.emp.find(y=>y.id===x.eid);if(e&&x.pin){D.payx[x.m]=D.payx[x.m]||{};D.payx[x.m][x.eid]=Object.assign(D.payx[x.m][x.eid]||{},x.pin)}});save()}catch(z){}SG.busy=0}
async function sgPush(x,m){const k=payCalc(x,m),row={key:x.id+'|'+m,eid:x.id,name:x.n,m,net:Math.round(k.net),full:k.full,half:k.half,pin:{...k.i},sal:x.sal||0,by:S.me,deleted:0};
 const L=SG.rows||(SG.rows=[]);const o=L.find(r=>r.key===row.key);if(o)Object.assign(o,row);else L.unshift(row);
 if(!sgLive()){D.slipGen=D.slipGen||[];D.slipGen=D.slipGen.filter(r=>r.key!==row.key);D.slipGen.unshift(row);save();return}
 try{if(o&&o._rid)await lapi('PATCH','/api/legacy/rows',{tbl:'salary_slips',id:o._rid,data:row});else{const r=await lapi('POST','/api/legacy/rows',{tbl:'salary_slips',data:row});row._rid=r.id;if(o)o._rid=r.id}}catch(z){toast('Saved on this device only: '+z.message)}}
const sgList=()=>(SG.rows||D.slipGen||[]).filter(r=>!r.deleted&&D.emp.some(e=>e.id===r.eid)).sort((a,b)=>b.m.localeCompare(a.m)||a.name.localeCompare(b.name));
/* ---------- step 1: employee + months ---------- */
A.sgNew=e=>{if(!isAdm()&&!isAcc())return toast('Only HR / Accounts can create slips');const last=monStart(addD(monStart(TODAY),-1)),pre=e&&e.dataset&&e.dataset.id||'';
 sheet(`<div class="sgx"><div class="sgx-h"><span class="sgx-i">₹</span><div><h2>Create salary slips</h2><p>Pick the employee and the months. Next you can check the details for each month.</p></div></div>
 <label for="sg-e">Employee</label><select id="sg-e">${sgEmps().map(x=>`<option value="${x.id}"${x.id===pre?' selected':''}>${h(x.n)} · ${x.id}${x.st==='Exited'?' (exited)':''}</option>`).join('')}</select>
 <div class="grid g2"><div><label for="sg-f">From month</label><input id="sg-f" type="month" value="${last.slice(0,7)}"></div><div><label for="sg-t">To month</label><input id="sg-t" type="month" value="${last.slice(0,7)}"></div></div>
 <div class="sgx-q"><span>Quick:</span><button class="chip" data-a="sgQ" data-n="1">Last month</button><button class="chip" data-a="sgQ" data-n="3">Last 3 months</button><button class="chip" data-a="sgQ" data-n="6">Last 6 months</button></div>
 <label for="sg-s">Monthly salary (in-hand) ₹</label><input id="sg-s" type="number" inputmode="numeric" placeholder="e.g. 18000">
 <p class="xs mut" style="margin:4px 0 0">Filled from the Employee Master. Change it here only if it was different for these months.</p>
 <button class="btn w" style="margin-top:16px" data-a="sgNext">Next · fill details</button></div>`);
 const se=document.getElementById('sg-e'),fill=()=>{const x=D.emp.find(y=>y.id===se.value);document.getElementById('sg-s').value=x&&x.sal||''};se.addEventListener('change',fill);fill()};
A.sgQ=e=>{const n=+e.dataset.n,t=monStart(addD(monStart(TODAY),-1));document.getElementById('sg-t').value=t.slice(0,7);document.getElementById('sg-f').value=mAdd(t,1-n).slice(0,7)};
A.sgNext=()=>{const x=D.emp.find(y=>y.id===val('sg-e'));if(!x)return toast('Pick an employee');const f=val('sg-f'),t=val('sg-t');if(!f||!t)return toast('Pick the months');
 const ms=sgMonths(f+'-01',t+'-01');if(!ms.length)return toast('Pick the months');const s=+val('sg-s')||0;if(!s)return toast('Enter the monthly salary');
 if(s!==x.sal){if(!x.sal||confirm(`Save ₹${s.toLocaleString('en-IN')} as ${x.n}'s salary in the Employee Master too?\n\nOK = yes · Cancel = only for these slips`))x.sal=s;else SG.salOv=s}else SG.salOv=0;
 SG.x=x.id;SG.ms=ms;save();sgStep2()};
/* ---------- step 2: details per month ---------- */
function sgStep2(){const x=D.emp.find(y=>y.id===SG.x),ms=SG.ms;const keep=x.sal;if(SG.salOv)x.sal=SG.salOv;
 const rows=ms.map(m=>{const i=payIn(x,m),k=payCalc(x,m),pre=x.doj&&monEnd(m)<x.doj;const n=(id,v,w)=>`<input id="${id}" type="number" inputmode="decimal" value="${v==null?'':v}" style="width:${w||70}px">`;
  return `<tr${pre?' class="sgx-off"':''}><td><b>${sgMon(m)}</b>${pre?'<div class="xs" style="color:#B42318">Before joining date</div>':''}</td><td>${n('sg-fd-'+m,k.full)}</td><td>${n('sg-hd-'+m,k.half,56)}</td><td>${n('sg-in-'+m,i.inc||0,84)}</td><td>${n('sg-ls-'+m,i.last||0,84)}</td><td>${n('sg-de-'+m,i.ded||0,84)}</td></tr>`}).join('');
 if(SG.salOv)x.sal=keep;
 sheet(`<div class="sgx"><div class="sgx-h"><span class="sgx-i">₹</span><div><h2>${h(x.n)} · ${ms.length} month${ms.length>1?'s':''}</h2><p>Payable days come from attendance (30-day month). Change any number before you generate.</p></div></div>
 <div class="sgx-t"><table><thead><tr><th>Month</th><th>Payable days</th><th>Half days</th><th>Incentive / bonus ₹</th><th>Last month salary ₹</th><th>Deduction / advance ₹</th></tr></thead><tbody>${rows}</tbody></table></div>
 <p class="xs mut">For DA, TA (km), mobile allowance and advances, open a slip after generating and tap “Edit this month”.</p>
 <div class="row" style="gap:8px;margin-top:14px"><button class="btn sec" data-a="sgNew" data-id="${x.id}">Back</button><span class="sp"></span><button class="btn" data-a="sgGo">Generate ${ms.length} slip${ms.length>1?'s':''}</button></div></div>`);
 const sh=document.querySelector('.sheet');if(sh)sh.classList.add('wide')}
A.sgGo=async()=>{const x=D.emp.find(y=>y.id===SG.x),keep=x.sal;if(SG.salOv)x.sal=SG.salOv;
 try{for(const m of SG.ms){const i=payIn(x,m),g=id=>{const v=val(id);return v===''?null:+v};const k0={...i};delete i.fullOv;delete i.halfOv;const base=payCalc(x,m);
  const fd=g('sg-fd-'+m),hd=g('sg-hd-'+m);i.fullOv=fd!=null&&fd!==base.full?fd:null;i.halfOv=hd!=null&&hd!==base.half?hd:null;i.inc=g('sg-in-'+m)||0;i.last=g('sg-ls-'+m)||0;i.ded=g('sg-de-'+m)||0;
  if(SG.salOv)i.salOv=SG.salOv;else delete i.salOv;await sgPush(x,m)}}finally{x.sal=keep}
 logA('Salary slips generated '+x.id+' '+SG.ms[0].slice(0,7)+(SG.ms.length>1?' to '+SG.ms[SG.ms.length-1].slice(0,7):''));save();toast(SG.ms.length+' salary slip'+(SG.ms.length>1?'s':'')+' ready');A.sgList({dataset:{id:x.id}})};
/* a slip made with a one-off salary uses that salary */
payCalc=(orig=>function(x,m){const i=(D.payx[m]||{})[x.id];if(i&&i.salOv&&i.salOv!==x.sal){const s=x.sal;try{x.sal=i.salOv;return orig(x,m)}finally{x.sal=s}}return orig(x,m)})(payCalc);
/* ---------- list ---------- */
A.sgList=async e=>{const only=e&&e.dataset&&e.dataset.id||'';SG.only=only;sgListShow();if(sgLive()){await sgPull();if(document.querySelector('.sgx-list'))sgListShow()}};
function sgListShow(){const only=SG.only,L=sgList().filter(r=>!only||r.eid===only);const by={};L.forEach(r=>{(by[r.eid]=by[r.eid]||[]).push(r)});
 sheet(`<div class="sgx sgx-list"><div class="sgx-h"><span class="sgx-i">₹</span><div><h2>Salary slips</h2><p>${L.length} slip${L.length===1?'':'s'}${only?' · '+h((D.emp.find(y=>y.id===only)||{}).n||''):''}</p></div></div>
 <div class="row" style="gap:8px;margin-bottom:10px"><select id="sg-of" aria-label="Show slips of">${['<option value="">All employees</option>',...sgEmps().filter(x=>sgList().some(r=>r.eid===x.id)).map(x=>`<option value="${x.id}"${x.id===only?' selected':''}>${h(x.n)}</option>`)].join('')}</select><span class="sp"></span><button class="btn sm" data-a="sgNew" data-id="${only}">＋ Create slips</button></div>
 ${L.length?Object.keys(by).map(id=>{const R=by[id],x=D.emp.find(y=>y.id===id);return `<div class="sgx-emp"><div class="sgx-eh"><b>${h(x.n)}</b><span class="xs mut">${x.id} · ${h(x.desig||'')}</span><span class="sp"></span>${R.length>1?`<button class="btn sm sec" data-a="sgPdfAll" data-id="${id}">${ic('dl')}All ${R.length} as one PDF</button>`:''}</div>
  ${R.map(r=>`<div class="sgx-r"><div><b>${sgMon(r.m)}</b><div class="xs mut">Net ₹${(+r.net||0).toLocaleString('en-IN')}${r.createdBy_name?' · by '+h(r.createdBy_name):''}</div></div><span class="sp"></span><button class="btn sm sec" data-a="sgView" data-id="${id}" data-m="${r.m}">View</button><button class="btn sm" data-a="sgPdf" data-id="${id}" data-m="${r.m}">${ic('dl')}PDF</button><button class="ib" data-a="sgDel" data-id="${id}" data-m="${r.m}" aria-label="Remove slip" title="Remove">✕</button></div>`).join('')}</div>`}).join(''):'<div class="empty">No salary slips yet. Tap “＋ Create slips”.</div>'}</div>`);
 const sh=document.querySelector('.sheet');if(sh)sh.classList.add('wide');const of=document.getElementById('sg-of');if(of)of.addEventListener('change',()=>{SG.only=of.value;sgListShow()})}
A.sgView=e=>{const x=D.emp.find(y=>y.id===e.dataset.id),m=e.dataset.m;S.pm=m;
 sheet(`${slipHTML(x,m)}<div class="row" style="margin-top:14px;justify-content:center;gap:8px"><button class="btn sec" data-a="sgList" data-id="${x.id}">Back</button>${isAdm()||isAcc()?`<button class="btn sec" data-a="slipEdit" data-id="${x.id}">${ic('edit')}Edit this month</button>`:''}<button class="btn" data-a="sgPdf" data-id="${x.id}" data-m="${m}">${ic('dl')}Download PDF</button></div>`);
 const sh=document.querySelector('.sheet');if(sh)sh.classList.add('wide')};
A.sgDel=async e=>{const id=e.dataset.id,m=e.dataset.m,key=id+'|'+m;if(!confirm('Remove the '+sgMon(m)+' slip from this list?'))return;const r=(SG.rows||D.slipGen||[]).find(z=>z.key===key);if(r){r.deleted=1;if(sgLive()&&r._rid)try{await lapi('PATCH','/api/legacy/rows',{tbl:'salary_slips',id:r._rid,data:{deleted:1}})}catch(z){}}save();sgListShow();toast('Slip removed')};
/* edits from "Edit this month" also update the saved slip */
{const _ss=A.slipSave;A.slipSave=e=>{_ss(e);const x=D.emp.find(y=>y.id===e.dataset.id),m=S.pm;if(x&&m&&sgList().some(r=>r.key===x.id+'|'+m))sgPush(x,m)}}
/* ---------- PDF ---------- */
const sgLoad=src=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`)){const t=setInterval(()=>{if(window.jspdf&&window.html2canvas){clearInterval(t);ok()}},100);setTimeout(()=>{clearInterval(t);ok()},8000);return}const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
async function sgLibs(){if(window.jspdf&&window.html2canvas)return;await sgLoad('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');await sgLoad('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')}
async function sgMakePdf(x,ms){await sgLibs();const {jsPDF}=window.jspdf,pdf=new jsPDF({unit:'mm',format:'a4',orientation:'portrait'});
 const box=document.createElement('div');box.style.cssText='position:fixed;left:-10000px;top:0;width:820px;background:#fff;padding:18px';document.body.appendChild(box);
 try{for(let j=0;j<ms.length;j++){box.innerHTML=slipHTML(x,ms[j]);await new Promise(r=>setTimeout(r,60));const c=await html2canvas(box,{scale:2,backgroundColor:'#ffffff',useCORS:true,logging:false});
  const W=210-16,H=c.height*W/c.width;if(j)pdf.addPage();pdf.addImage(c.toDataURL('image/jpeg',0.92),'JPEG',8,8,W,Math.min(H,297-16))}}finally{box.remove()}return pdf.output('blob')}
async function sgSave(name,blob){try{if(typeof DLNS!=='undefined'&&DLNS){await DLNS.save({filename:name,data:blob});toast('Saved '+name);return}}catch(z){return toast('Save was cancelled')}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);toast('Downloaded '+name)}
const sgFile=(x,ms)=>`Salary_slip_${x.n.replace(/[^A-Za-z0-9]+/g,'_')}_${ms[0].slice(0,7)}${ms.length>1?'_to_'+ms[ms.length-1].slice(0,7):''}.pdf`;
async function sgPdfGo(x,ms){toast('Making PDF…');try{const b=await sgMakePdf(x,ms);await sgSave(sgFile(x,ms),b)}catch(z){toast('Could not load the PDF maker (check internet). Opening print instead — choose “Save as PDF”.');sgPrint(x,ms)}}
function sgPrint(x,ms){const css=[...document.querySelectorAll('style')].map(s=>s.textContent).join('').match(/\.ss[^{]*\{[^}]*\}/g)||[];const w=window.open('','_blank');if(!w)return toast('Allow pop-ups to print');
 w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${sgFile(x,ms).replace('.pdf','')}</title><style>body{font-family:Inter,Arial,sans-serif;margin:16px;color:#1B1E24}.pg{page-break-after:always}${css.join('')}</style></head><body>${ms.map(m=>`<div class="pg">${slipHTML(x,m)}</div>`).join('')}<script>setTimeout(()=>print(),500)<\/script></body></html>`);w.document.close()}
A.sgPdf=e=>{const x=D.emp.find(y=>y.id===e.dataset.id);if(x)sgPdfGo(x,[e.dataset.m])};
A.sgPdfAll=e=>{const x=D.emp.find(y=>y.id===e.dataset.id);if(!x)return;const ms=sgList().filter(r=>r.eid===x.id).map(r=>r.m).sort();sgPdfGo(x,ms)};
/* the existing per-month slip "Download" now gives a PDF too */
A.slipDl=e=>{const x=D.emp.find(y=>y.id===e.dataset.id);if(x)sgPdfGo(x,[S.pm||monStart(TODAY)])};
/* ---------- entry point: HR Desk → Payroll & Rewards ---------- */
{const _pv=V.people;V.people=()=>{let out=_pv();if(S.ptab!=='pay'||!(isAdm()||isAcc()))return out;const n=sgList().length;
 const bar=`<div class="sgx-bar"><div class="sgx-i">₹</div><div style="flex:1;min-width:180px"><b>Salary slips</b><div class="xs mut">Create slips for any employee and any months, then view or download them as PDF.</div></div><button class="btn sm sec" data-a="sgList">View slips${n?' ('+n+')':''}</button><button class="btn sm" data-a="sgNew">＋ Create salary slips</button></div>`;
 const i=out.indexOf('<div class="row" style="margin-bottom:10px"><button class="btn sm sec" data-a="payNav"');return i>=0?out.slice(0,i)+bar+out.slice(i):out+bar};
 if(LIVE)setTimeout(()=>{const t=setInterval(()=>{if(LV.ok){clearInterval(t);if(['boss','hr','developer'].includes((LV.me||{}).role))sgPull()}},1500);setTimeout(()=>clearInterval(t),60000)},500)}
document.head.insertAdjacentHTML('beforeend',`<style>
.sgx-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:linear-gradient(135deg,#F2FBF8,#E6F6F1);border:1px solid #BFE5DA;border-radius:16px;padding:12px 14px;margin:0 0 12px}
.sgx-i{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(135deg,#0E7C6B,#18A58C);color:#fff;font:800 19px Outfit,sans-serif;flex:none;box-shadow:0 6px 16px rgba(14,124,107,.25)}
.sgx-h{display:flex;gap:12px;align-items:center;margin-bottom:14px}.sgx-h h2{margin:0;font-size:19px}.sgx-h p{margin:2px 0 0;font-size:12.5px;color:var(--mut)}
.sgx label{display:block;font-size:12px;font-weight:700;color:#344054;margin:10px 0 4px}.sgx select,.sgx input{width:100%}
.sgx-q{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:10px;font-size:12px;color:var(--mut)}.sgx-q .chip{border:1px solid #BFE5DA;background:#fff;border-radius:999px;padding:5px 11px;font-size:12px;cursor:pointer;color:#0E7C6B;font-weight:600}
.sgx-t{overflow:auto;border:1px solid #E4E7EC;border-radius:12px}.sgx-t table{border-collapse:collapse;width:100%;font-size:13px}.sgx-t th{background:#F2FBF8;color:#0E5E52;font-size:11.5px;text-align:left;padding:8px;white-space:nowrap}.sgx-t td{padding:7px 8px;border-top:1px solid #EEF1F4;white-space:nowrap}.sgx-t input{padding:6px 8px;border-radius:8px}
.sgx-off td{opacity:.55}.sgx-emp{border:1px solid #E4E7EC;border-radius:14px;padding:10px 12px;margin-bottom:10px;background:#fff}.sgx-eh{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;margin-bottom:6px}
.sgx-r{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px dashed #EAECF0}.sgx-r .ib{border:0;background:none;color:#98A2B3;cursor:pointer;font-size:14px;padding:6px}.sgx-r .ib:hover{color:#B42318}
@media(max-width:820px){.sgx-bar .btn{flex:1}.sgx-r{flex-wrap:wrap}.sgx-r>div{flex:1 1 100%}}
</style>`);
