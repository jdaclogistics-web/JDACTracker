/* ===================== Employee documents (HR / Boss only) =====================
   Employee Master → Offer letter / Appoint. / Docs cells open a small window: set the status, attach the file, view it.
   Docs = Aadhaar, PAN and any other paper. Files live on the server (never shown to staff); the sheet only shows the status + 📎 count. */
const ED={list:null,busy:0};
const ED_K={offer:[['offer','Offer letter']],appt:[['appt','Appointment letter']],letters:[['exp','Work experience letter'],['appr','Appraisal / increment letter'],['desig','Designation change letter'],['reliev','Relieving letter'],['hrl','Other HR letter (warning, transfer…)']],docs:[['aadhaar','Aadhaar card'],['pan','PAN card'],['bank','Bank passbook / cancelled cheque'],['photo','Photo'],['edu','Education certificate'],['other','Other document']]};
const ED_ST={offer:['Pending','Allotted'],appt:['Pending','Allotted'],docs:['Pending','Submitted']};
const ED_T={offer:'Offer letter',appt:'Appointment letter',letters:'Other HR letters',docs:'Documents (ID, bank, photo, education)'};
/* 28 Dec (Darshan): only Darshan sir and Nameera can see, attach or open employee documents */
const edWho=()=>typeof canSwitchWho==='function'?canSwitchWho():isAdm();
const edOn=()=>typeof LV!=='undefined'&&LV.ok&&LV.tok;
async function edLoad(force){if(!edOn()||ED.busy||(ED.list&&!force))return;ED.busy=1;try{const r=await lapi('GET','/api/admin/emp-docs');ED.list=r.docs||[]}catch(e){}ED.busy=0}
const edOf=(eid,kinds)=>(ED.list||[]).filter(d=>d.eid===eid&&(!kinds||kinds.includes(d.kind)));
/* Employee Master cells → open the documents window */
{const _pm=pMaster;pMaster=function(){let o=_pm.apply(this,arguments);if(!edWho())return o;
 o=o.replace(/<button class="tgl ([^"]*)" data-a="empTgl" data-id="([^"]+)" data-f="(offer|appt|docs)">([^<]*)<\/button>/g,(m,c,id,f,t)=>{const n=edOf(id,ED_K[f].map(k=>k[0])).length;
  return `<button class="tgl ${c} edc" data-a="edOpen" data-id="${id}" data-f="${f}" title="${ED_T[f]}: status and files">${t}${n?`<i class="edclip" aria-label="${n} file${n>1?'s':''}">📎${n>1?n:''}</i>`:''}</button>`});
 if(edOn()&&!ED.list&&!ED.busy)edLoad().then(()=>{if(S.v==='people')render()});return o}}
A.edOpen=async e=>{if(!edWho())return toast('Only Darshan sir and Nameera can open employee documents');const id=e.dataset.id,f=e.dataset.f||'all',x=D.emp.find(y=>y.id===id);if(!x)return;ED.cur={id,f};edSheet();if(edOn()){await edLoad(true);if(ED.cur&&ED.cur.id===id)edSheet()}};
function edSheet(){const {id,f}=ED.cur,x=D.emp.find(y=>y.id===id);const groups=f==='all'?['offer','appt','letters','docs']:[f];
 const blk=g=>{const st=ED_ST[g]||[],cur=x[g];return `<div class="ed-g"><div class="ed-gh"><b>${ED_T[g]}</b>${g==='letters'?'':`<div class="ed-st" role="group" aria-label="${ED_T[g]} status">${[...st,'—'].map(v=>`<button class="${cur===v?'on':''}" data-a="edSt" data-g="${g}" data-v="${v}">${v==='—'?'Not needed':v}</button>`).join('')}</div>`}</div>
  ${ED_K[g].map(([k,lbl])=>{const L=edOf(id,[k]);return `<div class="ed-k"><span class="ed-kl">${lbl}</span>${L.map(d=>`<div class="ed-f"><span class="ed-fi">${/pdf/.test(d.mime)?'PDF':/image/.test(d.mime)?'IMG':'FILE'}</span><div class="ed-fn"><b>${h(d.name)}</b><small>${(d.size/1024).toFixed(0)} KB · ${h(fmtS?fmtS(d.at.slice(0,10)):d.at.slice(0,10))} · ${h(d.by||'')}</small></div><button class="btn sm sec" data-a="edView" data-d="${d.id}">View</button><button class="ib" data-a="edDel" data-d="${d.id}" aria-label="Remove ${h(d.name)}" title="Remove">✕</button></div>`).join('')}
   <label class="ed-up"><input type="file" accept="application/pdf,image/*,.doc,.docx" data-ed="${g}|${k}" hidden>＋ ${L.length?'Add another':'Attach '+lbl}</label></div>`}).join('')}</div>`};
 sheet(`<div class="ed"><div class="ed-h"><span class="ed-i">📎</span><div><h2>${h(x.n)}</h2><p>${h(x.id)} · ${h(x.desig||'')} · only Darshan sir and Nameera can see these files</p></div></div>
 ${edOn()?'':'<div class="ed-warn">Log in to the live panel to attach or view files. You can still change the status here.</div>'}
 ${ED.list?'':edOn()?'<div class="xs mut" style="margin-bottom:8px">Loading files…</div>':''}${groups.map(blk).join('')}
 ${f!=='all'?`<button class="btn sm sec" data-a="edOpen" data-id="${id}" data-f="all" style="margin-top:4px">All documents of ${h(x.n.split(' ')[0])}</button>`:''}</div>`)}
A.edSt=e=>{const x=D.emp.find(y=>y.id===ED.cur.id);if(!x)return;x[e.dataset.g]=e.dataset.v;logA('Employee '+x.id+' '+e.dataset.g+' → '+e.dataset.v);save();edSheet();toast('Status saved')};
document.addEventListener('change',async ev=>{const inp=ev.target;if(!inp.dataset||!inp.dataset.ed||!inp.files||!inp.files[0])return;const [g,k]=inp.dataset.ed.split('|'),file=inp.files[0],x=D.emp.find(y=>y.id===ED.cur.id);
 if(!edOn())return toast('Log in to the live panel to attach files');if(file.size>15*1024*1024)return toast('File too large (max 15 MB)');
 const lab=inp.closest('.ed-up');if(lab)lab.textContent='Uploading…';
 try{const r=await fetch(API+`/api/admin/emp-docs?eid=${encodeURIComponent(x.id)}&kind=${k}&name=${encodeURIComponent(file.name)}`,{method:'POST',headers:{'Content-Type':file.type||'application/octet-stream',Authorization:'Bearer '+LV.tok},body:file});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Upload failed');(ED.list=ED.list||[]).push(d.doc);
  const done=(ED_ST[g]||[])[1];if(done&&x[g]!==done){x[g]=done;save()}logA('Attached '+k+' for '+x.id);toast('Attached ✓');edSheet();if(S.v==='people')render()}
 catch(e2){toast(e2.message);edSheet()}});
A.edView=async e=>{const d=(ED.list||[]).find(z=>z.id===e.dataset.d);if(!d)return;const w=/image|pdf/.test(d.mime)?window.open('','_blank'):null;toast('Opening…');
 try{const r=await fetch(API+'/api/admin/emp-docs/'+d.id,{headers:{Authorization:'Bearer '+LV.tok}});if(!r.ok)throw new Error('Could not open the file');const b=await r.blob(),u=URL.createObjectURL(new Blob([b],{type:d.mime||b.type}));
  if(w&&!w.closed){w.location.href=u}else{const a=document.createElement('a');a.href=u;a.download=d.name;document.body.appendChild(a);a.click();a.remove()}setTimeout(()=>URL.revokeObjectURL(u),60000)}
 catch(e2){if(w)w.close();toast(e2.message)}};
A.edDel=async e=>{const d=(ED.list||[]).find(z=>z.id===e.dataset.d);if(!d||!confirm('Remove '+d.name+'? This deletes the file.'))return;
 try{await lapi('POST','/api/admin/emp-docs/'+d.id+'/delete');ED.list=ED.list.filter(z=>z.id!==d.id);toast('Removed');edSheet();if(S.v==='people')render()}catch(e2){toast(e2.message)}};
/* Edit employee → "📎 Documents" button */
{const _ee=A.empEdit;A.empEdit=function(e){const o=_ee.apply(this,arguments);try{const id=e&&e.dataset&&e.dataset.id,sh=document.querySelector('#ov .sheet');if(id&&sh&&!sh.querySelector('.ed-open')&&edWho()){const n=edOf(id).length;
 sh.insertAdjacentHTML('afterbegin',`<button class="btn sm sec ed-open" data-a="edOpen" data-id="${id}" data-f="all">📎 Documents${n?' ('+n+')':''} — letters, Aadhaar, PAN, bank</button>`)}}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
.edc{position:relative}.edclip{font-style:normal;font-size:11px;margin-left:4px}
.ed-h{display:flex;gap:12px;align-items:center;margin-bottom:14px}.ed-h h2{margin:0;font-size:19px}.ed-h p{margin:2px 0 0;font-size:12.5px;color:var(--mut)}
.ed-i{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;background:linear-gradient(135deg,#0E7C6B,#18A58C);font-size:19px;flex:none}
.ed-warn{background:#FFFAEB;border:1px solid #FEDF89;color:#93370D;border-radius:12px;padding:9px 12px;font-size:12.5px;margin-bottom:10px}
.ed-g{border:1px solid #E4E7EC;border-radius:14px;padding:12px;margin-bottom:10px;background:#fff}.ed-gh{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}.ed-gh b{flex:1;font-size:14.5px}
.ed-st{display:inline-flex;background:#F2F4F7;border-radius:999px;padding:3px}.ed-st button{border:0;background:none;border-radius:999px;padding:5px 11px;font-size:12px;font-weight:600;color:#475467;cursor:pointer}.ed-st button.on{background:#0E7C6B;color:#fff}
.ed-k{padding:6px 0;border-top:1px dashed #EAECF0}.ed-k:first-of-type{border-top:0}.ed-kl{display:block;font-size:12px;font-weight:700;color:#344054;margin-bottom:6px}
.ed-f{display:flex;align-items:center;gap:8px;padding:6px 0}.ed-fi{width:38px;height:38px;border-radius:9px;background:#F2FBF8;color:#0E7C6B;font:800 10px Inter,sans-serif;display:grid;place-items:center;flex:none}
.ed-fn{flex:1;min-width:0}.ed-fn b{display:block;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ed-fn small{font-size:11.5px;color:var(--mut)}.ed-f .ib{border:0;background:none;color:#98A2B3;cursor:pointer;padding:6px}.ed-f .ib:hover{color:#B42318}
.ed-up{display:inline-block;border:1.5px dashed #9ED9C8;color:#0E7C6B;border-radius:10px;padding:7px 12px;font-size:12.5px;font-weight:600;cursor:pointer;margin-top:2px}.ed-up:hover{background:#F2FBF8}
.ed-open{width:100%;margin:0 0 12px;justify-content:center}
</style>`);

/* Open an employee's profile → 📎 Documents button on top (Darshan sir and Nameera only) */
{const _ev=A.empView;A.empView=function(e){const o=_ev.apply(this,arguments);try{const id=e&&e.dataset&&e.dataset.id,sh=document.querySelector('#ov .sheet')||document.querySelector('.sheet');if(id&&sh&&edWho()&&!sh.querySelector('.ed-open')){const n=edOf(id).length;
 sh.insertAdjacentHTML('afterbegin',`<button class="btn sm sec ed-open" data-a="edOpen" data-id="${id}" data-f="all">📎 Documents${n?' ('+n+')':''} — offer, appointment &amp; all letters, Aadhaar, PAN, bank</button>`);if(edOn()&&!ED.list)edLoad().then(()=>{const b=sh.querySelector('.ed-open');const k=edOf(id).length;if(b&&k)b.textContent='📎 Documents ('+k+') — offer, appointment & all letters, Aadhaar, PAN, bank'})}}catch(x){}return o}}
