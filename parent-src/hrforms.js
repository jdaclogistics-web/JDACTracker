/* ===================== HR Consultancy → Forms (10 Dec, Darshan) =====================
   A "Forms" tab just before Billing. Same idea as Blue: the builder has three columns —
   Fields (＋ add a field, search, drag to reorder) · the form itself (edit names, help text, type, Required) ·
   settings (preview, share, duplicate, delete, Active, thank-you message, redirect link, colour, logo).
   File fields take photos / PDFs (Aadhaar, PAN, passbook…). Answers open with their files.
   The JDAC – Employee Onboarding Form is ready-made (created on the server). Cards zoom with a shadow on hover. */
const HF_T={text:['Text (single line)','T'],long:['Text (multi line)','¶'],phone:['Phone','☎'],email:['Email','@'],number:['Number','#'],date:['Date','📅'],choice:['Dropdown','▾'],radio:['Multiple choice','◉'],check:['Checkboxes','☑'],yesno:['Yes / No','⇄'],rating:['Rating 1–5','★'],file:['File upload','📎'],section:['Section heading','§']};
const HF_COL=['#00A0D2','#6E0F7A','#24408E','#1F9D55','#C2410C','#D92D20','#0796A6','#1D2939'];
let HFB=null;
const hfForms=()=>(FMS||[]).filter(f=>f.status!=='closed'&&((f.meta||{}).co==='hr'||/onboard|joining|job application/i.test(f.title)));
if(!CTABS.hr.some(x=>x[0]==='forms'))CTABS.hr.push(['forms','Forms']);
{const _v=V.co;V.co=()=>{let o=_v();if(S.co!=='hr'||o.includes('hrforms'))return o;const on=S.tab==='forms';
 const g=`<div class="hrg hrforms"><span>FORMS</span><div class="chips"><button role="tab" aria-selected="${on}" class="${on?'on':''}" data-a="tab" data-t="forms">Forms</button></div></div>`;
 return o.includes('<div class="hrg hrmis">')?o.replace('<div class="hrg hrmis">',g+'<div class="hrg hrmis">'):o.replace(/(<div class="hrtabs">[\s\S]*?)(<\/div><div style="margin-top:12px">)/,(x,a,b)=>a+g+b)}}
CP['hr:forms']=()=>{if(FMS==null){fmLoad();return '<div class="mempty">Loading forms…</div>'}const L=hfForms();
 const card=f=>{const m=f.meta||{},n=(f.fields||[]).filter(x=>x.type!=='section').length,fl=(f.fields||[]).filter(x=>x.type==='file').length;
  return `<div class="hfc" style="--c:${m.color||'#00A0D2'}"><div class="hfc-top" data-a="hfEdit" data-id="${f.id}" role="button" tabindex="0"><i>${h(f.icon||'📝')}</i><div><b>${h(f.title)}</b><small>${n} fields${fl?' · '+fl+' uploads':''} · ${f.status==='live'?'<em class="on">● Active</em>':'<em>Paused</em>'}</small></div></div>
  <div class="hfc-mid"><button data-a="hfAns" data-id="${f.id}"><b>${+f.answers||0}</b><small>submissions</small></button><span>${h(fmAgo(f.last_at))}</span></div>
  <div class="hfc-act"><button data-a="hfEdit" data-id="${f.id}">${ic('edit')}Edit</button><button data-a="hfAns" data-id="${f.id}">${ic('list')||''}Submissions</button><button data-a="fmShare" data-id="${f.id}">${ic('share')}Share</button><button data-a="fmCopy" data-id="${f.id}" aria-label="Copy link">${ic('clip')}</button></div></div>`};
 return `<div class="hfhead"><div><h3>Forms</h3><p class="mut sm">Build forms for joining, applications and documents. Share the link — answers and files come here.</p></div><button class="btn" data-a="hfNew">${ic('plus')}New form</button></div>
 <div class="hfgrid">${L.map(card).join('')||'<div class="mempty"><b>No forms yet</b><small>Press “New form”</small></div>'}</div>${fmLive()?'':'<p class="xs mut">Prototype: sign in (live) to get links anyone can open.</p>'}`};
/* ---------- builder ---------- */
A.hfNew=()=>hfOpen({id:null,title:'Untitled form',icon:'📝',becomes:'entry',status:'live',fields:[{key:'q1',label:'Full name',type:'text',required:true,ph:'Enter text…'}],meta:{desc:'',thanks:'Your submission has been received.',color:'#00A0D2',co:'hr',logo:'hr'}});
A.hfEdit=e=>{const f=fmOf(e.dataset.id);if(f)hfOpen(JSON.parse(JSON.stringify(f)))};
function hfOpen(f){HFB=f;HFB.meta=HFB.meta||{};HFB.meta.co='hr';S.hfSel=null;S.hfq='';hfDraw()}
const hfIcon=t=>(HF_T[t]||HF_T.text)[1];
function hfInput(x){const ph=h(x.ph||'');switch(x.type){
 case 'long':return `<div class="hf-in hf-ta">${ph||'Enter text…'}</div>`;case 'date':return `<div class="hf-in">📅 <span>Pick a date…</span></div>`;case 'phone':return `<div class="hf-in">☎ <span>${ph||'98765 43210'}</span></div>`;
 case 'email':return `<div class="hf-in">✉ <span>${ph||'email@example.com'}</span></div>`;case 'file':return `<div class="hf-drop">⬆<span>Drop files or click to upload</span></div>`;
 case 'choice':case 'radio':case 'check':{const O=x.options||[],op=S.hfOps===x.key;
  const pv=x.type==='choice'?`<div class="hf-in hf-dd"><span>Select</span><i>▾</i></div>`:`<div class="hf-opv">${O.slice(0,4).map(o=>`<span>${x.type==='radio'?'◯':'☐'} ${h(o)}</span>`).join('')}${O.length>4?`<span class="mut">+${O.length-4} more</span>`:''}</div>`;
  return pv+`<button type="button" class="hf-opb" data-a="hfOpsT" data-k="${x.key}">${op?'✓ Done':'✎ Edit options'} <small>${O.length} option${O.length===1?'':'s'}</small></button>`+(op?`<textarea class="hf-ops" data-hf="ops" data-k="${x.key}" rows="${Math.min(10,Math.max(3,O.length+1))}" placeholder="One option per line">${h(O.join('\n'))}</textarea>`:'')}
 case 'yesno':return `<div class="hf-yn"><span>Yes</span><span>No</span></div>`;case 'rating':return `<div class="hf-yn">${[1,2,3,4,5].map(n=>`<span>★${n}</span>`).join('')}</div>`;case 'section':return '';
 default:return `<div class="hf-in">T <span>${ph||'Enter text…'}</span></div>`}}
function hfDraw(){const f=HFB;if(!f)return;const old=document.getElementById('hfb'),sc=old?(old.querySelector('.hf-mid')||{}).scrollTop:0,ls=old?(old.querySelector('.hf-fl')||{}).scrollTop:0;if(old)old.remove();
 const m=f.meta,col=m.color||'#00A0D2',q=(S.hfq||'').toLowerCase(),F=f.fields||[];
 const left=F.map((x,i)=>({x,i})).filter(({x})=>!q||x.label.toLowerCase().includes(q)).map(({x,i})=>`<button class="hf-fi ${S.hfSel===x.key?'on':''} ${x.type==='section'?'sec':''}" draggable="true" data-hfd="${i}" data-a="hfGo" data-k="${x.key}"><i>${hfIcon(x.type)}</i><span>${h(x.label||'Untitled')}</span>${x.required?'<em>*</em>':''}</button>`).join('');
 const card=(x,i)=>`<div class="hf-card ${x.type==='section'?'sec':''} ${S.hfSel===x.key?'on':''}" id="hfc-${x.key}" data-hfd="${i}" data-hfk="${x.key}"><span class="hf-grip" draggable="true" data-hfd="${i}" title="Drag to move">⠿</span>
  <div class="hf-row"><input class="hf-lab" data-hf="label" data-k="${x.key}" value="${h(x.label)}" placeholder="${x.type==='section'?'Section heading':'Field name'}" aria-label="Field name"><select class="hf-type" data-hf="type" data-k="${x.key}" aria-label="Field type">${Object.entries(HF_T).map(([k,[l]])=>`<option value="${k}" ${x.type===k?'selected':''}>${l}</option>`).join('')}</select></div>
  <input class="hf-help" data-hf="help" data-k="${x.key}" value="${h(x.help||'')}" placeholder="Add a short help line (optional)…" aria-label="Help text">
  ${hfInput(x)}${['text','long','phone','email','number'].includes(x.type)?`<input class="hf-ph" data-hf="ph" data-k="${x.key}" value="${h(x.ph||'')}" placeholder="Placeholder inside the box (optional)" aria-label="Placeholder">`:''}
  <div class="hf-foot"><button class="hf-ic" data-a="hfCp" data-i="${i}" title="Duplicate">⧉</button><button class="hf-ic del" data-a="hfRm" data-i="${i}" title="Delete">🗑</button><span class="sp"></span>${x.type==='section'?'':`<label class="hf-req">Required<input type="checkbox" data-hf="required" data-k="${x.key}" ${x.required?'checked':''}><i></i></label>`}</div></div>`;
 const add=`<div class="hf-addm" id="hfadd" hidden>${Object.entries(HF_T).map(([k,[l,i]])=>`<button data-a="hfAdd" data-t="${k}"><i>${i}</i>${l}</button>`).join('')}</div>`;
 document.body.insertAdjacentHTML('beforeend',`<div id="hfb" class="hfb" style="--c:${col}" role="dialog" aria-label="Form builder">
 <div class="hf-bar"><button class="hf-back" data-a="hfX" aria-label="Close">←</button><b>${f.id?'Edit form':'New form'}</b><span class="sp"></span><span class="xs" style="opacity:.7">${f.slug?h(fmUrl(f)):'Not published yet'}</span><button class="btn" data-a="hfSave">${f.id?'Save changes':'Publish form'}</button></div>
 <div class="hf-cols">
  <aside class="hf-left"><div class="hf-lh"><b>Fields</b><button class="hf-plus" data-a="hfAddM" aria-label="Add a field">＋</button>${add}</div><input class="hf-q" id="hfq" placeholder="Search fields…" value="${h(S.hfq||'')}" aria-label="Search fields"><div class="hf-fl">${left||'<p class="xs mut" style="padding:10px">No fields</p>'}</div></aside>
  <main class="hf-mid"><div class="hf-form"><div class="hf-logo"><img src="${m.logo==='hr'?'../hr-logo.png':'../jdac-logo.png'}" alt=""></div>
   <input class="hf-title" data-hf="title" value="${h(f.title)}" aria-label="Form title"><textarea class="hf-desc" data-hf="desc" rows="2" placeholder="Add a description for your form…">${h(m.desc||'')}</textarea>
   ${F.map(card).join('')}<button class="hf-end" data-a="hfAddM">＋ Add a field at the end</button><div class="hf-sub">Submit</div><p class="hf-pw">Powered by <b>${m.logo==='hr'?'JDAC HR Consultancy':'JDAC'}</b></p></div></main>
  <aside class="hf-right"><div class="hf-acts"><button data-a="hfPrev" title="Preview">👁</button><button data-a="hfShr" title="Share">${ic('share')||'↗'}</button><button data-a="hfDup" title="Duplicate">⧉</button><button class="del" data-a="hfDel" title="Delete">🗑</button></div>
   <div class="hf-set"><label class="hf-tog"><span><b>Active</b><small>Accept submissions</small></span><input type="checkbox" data-hf="active" ${f.status!=='draft'?'checked':''}><i></i></label>
   <label>Thank you message<textarea data-hf="thanks" rows="3">${h(m.thanks||'')}</textarea><small>Shown after someone submits the form.</small></label>
   <label>Redirect URL<input data-hf="redirect" value="${h(m.redirect||'')}" placeholder="https://jdaclogistics.com"><small>Optional — opens 2 seconds after submitting.</small></label>
   <label>Colour</label><div class="hf-cols2">${HF_COL.map(c=>`<button class="${c===col?'on':''}" style="background:${c}" data-a="hfCol" data-c="${c}" aria-label="Colour ${c}"></button>`).join('')}</div>
   <label>Logo</label><div class="hf-seg"><button class="${m.logo==='hr'?'on':''}" data-a="hfLogo" data-v="hr">JDAC HR Consultancy</button><button class="${m.logo!=='hr'?'on':''}" data-a="hfLogo" data-v="">JDAC</button></div>
   <p class="xs mut" style="margin-top:12px">Answers stay private — only admins and HR can open them and their files.</p></div></aside>
 </div></div>`);
 const B=document.getElementById('hfb');const mid=B.querySelector('.hf-mid');if(mid)mid.scrollTop=sc;const fl=B.querySelector('.hf-fl');if(fl)fl.scrollTop=ls}
const hfK=k=>(HFB.fields||[]).find(x=>x.key===k);
document.addEventListener('input',e=>{const t=e.target;if(!HFB||!t.closest||!t.closest('#hfb'))return;if(t.id==='hfq'){S.hfq=t.value;const p=t.selectionStart;hfDraw();const n=document.getElementById('hfq');n.focus();n.setSelectionRange(p,p);return}
 const w=t.dataset.hf;if(!w)return;const x=t.dataset.k?hfK(t.dataset.k):null;
 if(x){if(w==='label'){x.label=t.value;const li=document.querySelector(`#hfb .hf-fi[data-k="${x.key}"] span`);if(li)li.textContent=t.value||'Untitled'}else if(w==='help')x.help=t.value;else if(w==='ph')x.ph=t.value;else if(w==='ops')x.options=t.value.split('\n').map(s=>s.trim()).filter(Boolean)}
 else if(w==='title')HFB.title=t.value;else if(w==='desc')HFB.meta.desc=t.value;else if(w==='thanks')HFB.meta.thanks=t.value;else if(w==='redirect')HFB.meta.redirect=t.value.trim()});
document.addEventListener('change',e=>{const t=e.target;if(!HFB||!t.closest||!t.closest('#hfb'))return;const w=t.dataset.hf,x=t.dataset.k?hfK(t.dataset.k):null;
 if(x&&w==='type'){x.type=t.value;if(['choice','radio','check'].includes(x.type)&&!(x.options||[]).length)x.options=['Option 1','Option 2'];if(x.type==='section')x.required=false;hfDraw()}
 else if(x&&w==='required'){x.required=t.checked;const li=document.querySelector(`#hfb .hf-fi[data-k="${x.key}"]`);if(li){const em=li.querySelector('em');if(t.checked&&!em)li.insertAdjacentHTML('beforeend','<em>*</em>');if(!t.checked&&em)em.remove()}}
 else if(w==='active')HFB.status=t.checked?'live':'draft'});
A.hfAddM=e=>{const m=document.getElementById('hfadd');if(!m)return;m.hidden=!m.hidden;if(!m.hidden&&e&&e.closest&&e.closest('.hf-end')){m.classList.add('low')}else m.classList.remove('low')};
document.addEventListener('mousedown',e=>{const m=document.getElementById('hfadd');if(m&&!m.hidden&&!e.target.closest('#hfadd')&&!e.target.closest('[data-a="hfAddM"]'))m.hidden=true});
A.hfAdd=e=>{const t=e.dataset.t,k='q'+Date.now().toString(36);HFB.fields.push({key:k,label:t==='section'?'New section':(HF_T[t]||HF_T.text)[0],type:t,required:false,options:['choice','radio','check'].includes(t)?['Option 1','Option 2']:undefined});S.hfSel=k;hfDraw();
 setTimeout(()=>{const c=document.getElementById('hfc-'+k);if(c){c.scrollIntoView({behavior:'smooth',block:'center'});const i=c.querySelector('.hf-lab');i.focus();i.select()}},60)};
A.hfGo=e=>{S.hfSel=e.dataset.k;document.querySelectorAll('#hfb .hf-card.on,#hfb .hf-fi.on').forEach(x=>x.classList.remove('on'));const c=document.getElementById('hfc-'+e.dataset.k);if(c){c.classList.add('on');c.scrollIntoView({behavior:'smooth',block:'center'})}e.classList&&e.classList.add('on')};
A.hfRm=e=>{const x=HFB.fields[+e.dataset.i];if(x&&!confirm('Delete the field "'+(x.label||'Untitled')+'"?'))return;HFB.fields.splice(+e.dataset.i,1);hfDraw()};
A.hfCp=e=>{const i=+e.dataset.i,x=JSON.parse(JSON.stringify(HFB.fields[i]));x.key='q'+Date.now().toString(36);x.label+=' (copy)';HFB.fields.splice(i+1,0,x);hfDraw()};
A.hfCol=e=>{HFB.meta.color=e.dataset.c;hfDraw()};A.hfLogo=e=>{HFB.meta.logo=e.dataset.v||undefined;hfDraw()};
A.hfX=()=>{if(!confirm('Close the form builder? Changes not saved will be lost.'))return;document.getElementById('hfb').remove();HFB=null};
A.hfPrev=()=>{if(!HFB.slug)return toast('Publish the form first, then preview it');open(fmUrl(HFB),'_blank')};
A.hfShr=()=>{if(!HFB.id)return toast('Publish the form first');A.fmShare({dataset:{id:HFB.id}})};
A.hfDup=()=>{HFB=JSON.parse(JSON.stringify(HFB));HFB.id=null;HFB.slug=null;HFB.title+=' (copy)';hfDraw();toast('Copy made — press Publish to save it')};
A.hfDel=async()=>{if(!HFB.id){document.getElementById('hfb').remove();HFB=null;return}if(!confirm('Delete "'+HFB.title+'"? Its link stops working.'))return;const f=fmOf(HFB.id);document.getElementById('hfb').remove();HFB=null;await fmPatch(f,{status:'closed'});toast('Form deleted')};
A.hfSave=async()=>{const f=HFB;f.title=(f.title||'').trim();if(!f.title)return toast('Give the form a title');f.fields=f.fields.filter(x=>(x.label||'').trim());if(!f.fields.some(x=>x.type!=='section'))return toast('Add at least one field');
 f.isNew=!f.id;const m=f.meta,b={title:f.title,icon:f.icon,desc:m.desc,thanks:m.thanks,color:m.color,co:'hr',logo:m.logo,redirect:m.redirect,becomes:f.becomes||'entry',project_id:f.project_id||'',project_name:f.project_name||'HR Consultancy',fields:f.fields,status:f.status==='draft'?'draft':'live'};
 if(fmLive()){try{if(f.id){await lapi('PATCH','/api/forms/'+f.id,b);await lapi('PATCH','/api/forms/'+f.id,{status:b.status})}else{const r=await lapi('POST','/api/forms',b);f.slug=r.slug}}catch(x){return toast(x.message)}await fmLoad(1)}
 else{if(f.id)Object.assign(fmOf(f.id)||{},f);else{f.id='L'+Date.now().toString(36);f.slug=f.title.toLowerCase().replace(/[^a-z0-9]+/g,'-');f.answers=0;(D.formsX=D.formsX||[]).unshift(f);FMS=D.formsX}save()}
 const was=!f.isNew&&!!f.id;document.getElementById('hfb').remove();HFB=null;render();toast(was?'Form saved':'Form published — share the link')};
/* drag to reorder (left list or the grip on a card) */
let HFD=null;
document.addEventListener('dragstart',e=>{const el=e.target.closest&&e.target.closest('#hfb [data-hfd][draggable]');if(!el)return;HFD=+el.dataset.hfd;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');const c=el.closest('.hf-card');if(c)c.classList.add('drag')});
document.addEventListener('dragover',e=>{if(HFD==null)return;const t=e.target.closest&&e.target.closest('#hfb .hf-card,#hfb .hf-fi');if(!t)return;e.preventDefault();document.querySelectorAll('#hfb .over').forEach(x=>x.classList.remove('over'));t.classList.add('over')});
document.addEventListener('drop',e=>{if(HFD==null)return;const t=e.target.closest&&e.target.closest('#hfb .hf-card,#hfb .hf-fi');if(!t)return;e.preventDefault();const to=+t.dataset.hfd,fr=HFD;HFD=null;if(fr===to)return hfDraw();const [x]=HFB.fields.splice(fr,1);HFB.fields.splice(to,0,x);hfDraw()});
document.addEventListener('dragend',()=>{if(HFD!=null){HFD=null}document.querySelectorAll('#hfb .over,#hfb .drag').forEach(x=>x.classList.remove('over','drag'))});
{const _r=render;render=function(){_r.apply(this,arguments);if(HFB&&!document.getElementById('hfb'))hfDraw()}}
/* ---------- submissions ---------- */
A.hfAns=async e=>{const f=fmOf(e.dataset.id);if(!f)return;let A0=FMA[f.id];if(!A0){if(fmLive()){try{A0=(await lapi('GET','/api/forms/'+f.id+'/answers')).answers||[]}catch(x){return toast(x.message)}}else A0=[];FMA[f.id]=A0}
 sheet(`<div class="hfa"><h2>${h(f.title)}</h2><div class="row" style="gap:6px;margin:4px 0 12px"><span class="pill">${A0.length} submissions</span><span class="sp"></span>${A0.length?`<button class="btn sm sec" data-a="fmCsv" data-id="${f.id}">${ic('dl')}Excel / CSV</button>`:''}<button class="btn sm sec" data-a="fmShare" data-id="${f.id}">${ic('share')}Share link</button></div>
 ${A0.map(a=>{const d=a.data||{},FL=d.__files||{},nm0=Object.entries(d).find(([k])=>/name/i.test(k)&&k!=='__files'),ph=Object.entries(d).find(([k,v])=>/phone|mobile/i.test(k)&&typeof v==='string'&&v);
  return `<details class="hfa-r"><summary><b>${h(nm0?nm0[1]:'Submission #'+a.id)}</b><small>${h(String(a.created_at||'').replace('T',' ').slice(0,16))}${Object.keys(FL).length?' · 📎 '+Object.values(FL).flat().length+' files':''}</small></summary>
  <div class="hfa-b">${Object.entries(d).filter(([k,v])=>k!=='__files'&&v).map(([k,v])=>`<div class="hfa-k"><span>${h(k)}</span>${FL[k]?`<div class="hfa-f">${FL[k].map(x=>`<button data-a="hfFile" data-k="${h(x.k)}">📄 ${h(x.n)}</button>`).join('')}</div>`:`<b>${h(v)}</b>`}</div>`).join('')}
  <div class="row" style="gap:6px;margin-top:8px">${ph?`<a class="btn sm sec" href="tel:${h(String(ph[1]).replace(/\D/g,''))}">${ic('phone')}Call</a><a class="btn sm sec" href="https://wa.me/91${h(String(ph[1]).replace(/\D/g,'').slice(-10))}" target="_blank" rel="noopener">${ic('chat')}WhatsApp</a>`:''}</div></div></details>`}).join('')||'<div class="mempty"><b>No submissions yet</b><small>Share the link to start collecting</small></div>'}</div>`)};
A.hfFile=async e=>{const k=e.dataset.k;if(!fmLive())return toast('Files open when signed in (live)');const w=open('about:blank','_blank');
 try{const r=await fetch(API+'/api/forms/file?k='+encodeURIComponent(k),{headers:{Authorization:'Bearer '+LV.tok}});if(!r.ok)throw new Error('Could not open the file ('+r.status+')');const u=URL.createObjectURL(await r.blob());if(w)w.location=u;else open(u,'_blank')}catch(x){if(w)w.close();toast(x.message)}};
/* the generic Forms list (Tasks → Forms) should show file answers as names, not [object Object] */
{const _a=A.fmAns;A.fmAns=async function(e){const f=fmOf(e.dataset.id);if(f&&(((f.meta||{}).co==='hr')||(f.fields||[]).some(x=>x.type==='file')))return A.hfAns(e);return _a.apply(this,arguments)}}
document.head.insertAdjacentHTML('beforeend',`<style>
.hrforms .chips button{gap:6px}
.hfhead{display:flex;align-items:flex-start;gap:12px;margin-bottom:14px}.hfhead h3{margin:0;font:800 19px Outfit,sans-serif}.hfhead p{margin:2px 0 0}.hfhead .btn{margin-left:auto}
.hfgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.hfc{background:#fff;border:1px solid #E4E7EC;border-radius:16px;overflow:hidden;transition:transform .18s ease,box-shadow .18s ease;border-top:4px solid var(--c)}
.hfc:hover{transform:translateY(-3px) scale(1.015);box-shadow:0 18px 40px -18px rgba(16,24,40,.35)}
.hfc-top{display:flex;gap:12px;align-items:center;padding:14px 16px;cursor:pointer}.hfc-top i{font-style:normal;font-size:24px;width:46px;height:46px;border-radius:12px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 12%,#fff)}
.hfc-top b{display:block;font-size:15px;color:#101828}.hfc-top small{color:#667085;font-size:12px}.hfc-top em{font-style:normal;color:#98A2B3}.hfc-top em.on{color:#1F9D55;font-weight:700}
.hfc-mid{display:flex;align-items:center;gap:10px;padding:0 16px 12px}.hfc-mid button{border:0;background:color-mix(in srgb,var(--c) 10%,#fff);border-radius:10px;padding:6px 12px;cursor:pointer;display:flex;align-items:baseline;gap:6px}.hfc-mid button b{font-size:18px;color:var(--c)}.hfc-mid button small{color:#475467}.hfc-mid span{font-size:12px;color:#98A2B3;margin-left:auto}
.hfc-act{display:flex;gap:4px;border-top:1px solid #F2F4F7;padding:8px 10px}.hfc-act button{border:0;background:transparent;display:inline-flex;align-items:center;gap:5px;padding:6px 9px;border-radius:8px;font:inherit;font-size:12.5px;font-weight:600;color:#344054;cursor:pointer}.hfc-act button:hover{background:#F2F4F7}.hfc-act button:last-child{margin-left:auto}.hfc-act svg{width:15px;height:15px}
/* builder */
.hfb{position:fixed;inset:0;z-index:300;background:#F4F6FB;display:flex;flex-direction:column;font-size:14px}
.hf-bar{display:flex;align-items:center;gap:12px;padding:10px 16px;background:#0F1B3D;color:#fff}.hf-bar b{font-size:15px}.hf-bar .btn{background:var(--c);border-color:var(--c)}
.hf-back{border:0;background:rgba(255,255,255,.12);color:#fff;width:34px;height:34px;border-radius:10px;font-size:18px;cursor:pointer}
.hf-cols{flex:1;display:grid;grid-template-columns:260px 1fr 300px;gap:16px;padding:16px;min-height:0}
.hf-left,.hf-right{background:#fff;border:1px solid #E4E7EC;border-radius:16px;display:flex;flex-direction:column;min-height:0;overflow:hidden}
.hf-lh{display:flex;align-items:center;justify-content:space-between;padding:14px 14px 8px;position:relative}.hf-lh b{font-size:15px}
.hf-plus{width:30px;height:30px;border-radius:9px;border:1px solid #E4E7EC;background:#fff;font-size:18px;cursor:pointer;color:var(--c)}.hf-plus:hover{background:var(--c);color:#fff}
.hf-addm{position:absolute;top:44px;right:10px;z-index:5;background:#fff;border:1px solid #E4E7EC;border-radius:12px;box-shadow:0 16px 40px rgba(16,24,40,.18);padding:6px;width:220px;max-height:60vh;overflow:auto}
.hf-addm button{display:flex;align-items:center;gap:10px;width:100%;border:0;background:transparent;padding:8px 10px;border-radius:8px;cursor:pointer;font:inherit;font-size:13.5px;text-align:left}.hf-addm button:hover{background:#F5F8FF}.hf-addm i{font-style:normal;width:22px;text-align:center;color:var(--c);font-weight:800}
.hf-q{margin:0 12px 8px;width:auto!important}.hf-fl{overflow:auto;padding:0 8px 10px;flex:1}
.hf-fi{display:flex;align-items:center;gap:10px;width:100%;border:0;background:transparent;padding:8px 10px;border-radius:9px;cursor:grab;font:inherit;font-size:13.5px;text-align:left;color:#344054;transition:background .12s,transform .12s}
.hf-fi:hover{background:#F5F8FF;transform:translateX(2px)}.hf-fi.on{background:color-mix(in srgb,var(--c) 12%,#fff);color:#101828;font-weight:700}.hf-fi i{font-style:normal;width:20px;text-align:center;color:#98A2B3}.hf-fi span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hf-fi em{font-style:normal;color:#D92D20}
.hf-fi.sec{font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#98A2B3;margin-top:6px}.hf-fi.over{box-shadow:inset 0 2px 0 var(--c)}
.hf-mid{overflow:auto;min-height:0;border-radius:16px}.hf-form{max-width:720px;margin:0 auto;padding:6px 4px 40px}
.hf-logo{text-align:center;margin:8px 0}.hf-logo img{height:64px;object-fit:contain}
.hf-title{display:block;width:100%;text-align:center;font:800 24px Outfit,sans-serif;border:0!important;background:transparent!important;color:#101828;padding:6px!important}
.hf-desc{display:block;width:100%;border:1px solid #E4E7EC!important;border-radius:12px;background:#fff!important;padding:12px!important;margin:8px 0 16px;resize:vertical}
.hf-card{position:relative;background:#fff;border:1px solid #E4E7EC;border-radius:16px;padding:16px 18px 10px 30px;margin-bottom:12px;transition:transform .18s ease,box-shadow .18s ease,border-color .18s}
.hf-card:hover{transform:scale(1.012);box-shadow:0 16px 36px -16px rgba(16,24,40,.32);border-color:#D0D5DD}.hf-card.on{border-color:var(--c);box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 18%,transparent)}
.hf-card.over{box-shadow:0 -3px 0 var(--c)}.hf-card.drag{opacity:.4}.hf-card.sec{background:color-mix(in srgb,var(--c) 8%,#fff);border-left:4px solid var(--c)}
.hf-grip{position:absolute;left:8px;top:18px;color:#B0B6C3;cursor:grab;font-size:15px}
.hf-row{display:flex;gap:10px;align-items:center}.hf-lab{flex:1;font-weight:800!important;font-size:15px!important;text-transform:uppercase;letter-spacing:.01em;border:0!important;background:transparent!important;padding:2px 0!important;color:#101828}
.hf-type{width:auto!important;font-size:12px!important;padding:4px 8px!important;border-radius:8px!important;background:#F2F4F7!important;border:0!important;color:#344054;font-weight:600}
.hf-help,.hf-ph{display:block;width:100%;border:0!important;background:transparent!important;padding:2px 0!important;font-size:12.5px!important;color:#667085;text-transform:none}
.hf-help{text-transform:uppercase;letter-spacing:.02em;margin-bottom:8px}.hf-ph{margin-top:4px;font-style:italic}
.hf-in{border:1px solid #E4E7EC;border-radius:10px;padding:10px 12px;color:#98A2B3;background:#FAFBFC;display:flex;gap:8px;align-items:center}.hf-ta{min-height:70px;align-items:flex-start}
.hf-drop{border:1.5px dashed #D0D5DD;border-radius:12px;padding:16px;text-align:center;color:#98A2B3;display:flex;flex-direction:column;gap:4px;align-items:center}
.hf-ops{width:100%;font-size:13px!important}.hf-yn{display:flex;gap:8px}.hf-yn span{flex:1;text-align:center;border:1px solid #E4E7EC;border-radius:10px;padding:8px;color:#667085}
.hf-foot{display:flex;align-items:center;gap:6px;margin-top:10px;padding-top:8px;border-top:1px solid #F2F4F7}
.hf-ic{border:0;background:transparent;width:30px;height:30px;border-radius:8px;cursor:pointer;color:#667085;opacity:.5;transition:opacity .15s}.hf-card:hover .hf-ic{opacity:1}.hf-ic:hover{background:#F2F4F7}.hf-ic.del:hover{background:#FEE4E2}
.hf-req{display:flex!important;align-items:center;gap:8px;font-size:13px!important;font-weight:600;color:#475467;margin:0!important;text-transform:none!important;letter-spacing:0!important;cursor:pointer}
.hf-req input,.hf-tog input{position:absolute;opacity:0;width:0;height:0}.hf-req i,.hf-tog i{width:36px;height:20px;border-radius:20px;background:#D0D5DD;position:relative;transition:background .15s;flex:none}
.hf-req i:after,.hf-tog i:after{content:'';position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .15s;box-shadow:0 1px 2px rgba(0,0,0,.2)}
.hf-req input:checked+i,.hf-tog input:checked+i{background:var(--c)}.hf-req input:checked+i:after,.hf-tog input:checked+i:after{left:18px}
.hf-end{display:block;width:100%;border:1.5px dashed #C9D1E0;background:transparent;border-radius:14px;padding:18px;color:#667085;font:inherit;font-weight:600;cursor:pointer;margin:4px 0 14px}.hf-end:hover{border-color:var(--c);color:var(--c);background:#fff}
.hf-sub{background:var(--c);color:#fff;text-align:center;border-radius:12px;padding:14px;font-weight:800;font-size:16px;opacity:.9}.hf-pw{text-align:center;color:#98A2B3;font-size:12.5px}.hf-pw b{color:var(--c)}
.hf-right{overflow:auto}.hf-acts{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:12px;border-bottom:1px solid #F2F4F7}
.hf-acts button{height:40px;border:0;border-radius:10px;background:var(--c);color:#fff;font-size:16px;cursor:pointer;display:grid;place-items:center;transition:transform .12s}.hf-acts button:hover{transform:translateY(-1px)}.hf-acts button.del{background:#fff;border:1px solid #E4E7EC;color:#D92D20}.hf-acts svg{width:17px;height:17px}
.hf-set{padding:12px 14px}.hf-set>label{display:block;margin:14px 0 6px;font-size:12.5px;font-weight:700;color:#344054}.hf-set>label textarea,.hf-set>label input{margin-top:6px;width:100%}.hf-set small{display:block;font-weight:400;color:#98A2B3;font-size:11.5px;margin-top:4px}
.hf-tog{display:flex!important;align-items:center;justify-content:space-between;margin:2px 0 6px!important;cursor:pointer;position:relative}.hf-tog b{display:block;font-size:14px;color:#101828}.hf-tog span small{margin:0}
.hf-cols2{display:flex;gap:8px;flex-wrap:wrap}.hf-cols2 button{width:28px;height:28px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #E4E7EC;cursor:pointer}.hf-cols2 button.on{box-shadow:0 0 0 2px #101828}
.hf-seg{display:flex;background:#F2F4F7;border-radius:10px;padding:3px}.hf-seg button{flex:1;border:0;background:transparent;border-radius:8px;padding:7px;font:inherit;font-size:12.5px;font-weight:600;color:#475467;cursor:pointer}.hf-seg button.on{background:#fff;color:#101828;box-shadow:0 1px 3px rgba(0,0,0,.1)}
@media(max-width:1000px){.hf-cols{grid-template-columns:1fr;overflow:auto}.hf-left{max-height:220px}.hf-mid{overflow:visible}.hf-bar .xs{display:none}}
.hfa-r{border:1px solid #E4E7EC;border-radius:12px;margin-bottom:8px;background:#fff;transition:box-shadow .15s}.hfa-r:hover{box-shadow:0 8px 20px -12px rgba(16,24,40,.3)}
.hfa-r summary{display:flex;justify-content:space-between;gap:10px;padding:12px 14px;cursor:pointer;list-style:none}.hfa-r summary small{color:#667085}.hfa-b{padding:0 14px 12px}
.hfa-k{display:flex;gap:12px;padding:6px 0;border-top:1px solid #F2F4F7}.hfa-k span{width:42%;color:#667085;font-size:12.5px}.hfa-k b{flex:1;font-size:13.5px;word-break:break-word}
.hfa-f{display:flex;flex-wrap:wrap;gap:6px;flex:1}.hfa-f button{border:1px solid #D0D5DD;background:#F9FAFB;border-radius:8px;padding:5px 9px;font:inherit;font-size:12.5px;cursor:pointer}.hfa-f button:hover{background:#EEF4FF;border-color:#2F6BE0}
</style>`);

/* 15 Dec (Darshan): dropdown questions show as a closed dropdown in the builder; the option list opens only with "Edit options" */
A.hfOpsT=e=>{const k=e.dataset.k;S.hfOps=S.hfOps===k?null:k;hfDraw()};
document.head.insertAdjacentHTML('beforeend',`<style>.hf-dd{display:flex;justify-content:space-between;align-items:center;color:#667085}.hf-dd i{font-style:normal;color:#0B4A6B}
.hf-opv{display:flex;flex-direction:column;gap:6px;color:#475467;font-size:13.5px}.hf-opb{margin-top:8px;border:1px dashed #9FD8DF;background:#F4FAFB;color:#0B4A6B;border-radius:9px;padding:6px 10px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}.hf-opb small{color:#667085;font-weight:500;margin-left:4px}.hf-opb:hover{transform:scale(1.03);box-shadow:0 8px 16px -10px rgba(11,74,107,.5)}</style>`);
