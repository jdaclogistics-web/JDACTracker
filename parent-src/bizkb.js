/* ===== 29 Dec (Darshan): ⚙ CRM → 📚 Business knowledge — one place per business (company) for every document:
   terms & conditions, agreements, rate cards, policies, FAQs, scripts, brochures, images. Keep adding and replacing them.
   The AI reads all of it before it answers (lead AI chat, AI sales agent, receptionist, WhatsApp AI), and files marked
   "Can send" go to customers as a link when the AI or the team needs them. Shared by every sub-panel of that business. ===== */
const KB={co:null,d:null,q:'',busy:false};
const kbCoName=co=>{try{return cmInfo(co)[1]}catch(e){return co}};
const kbIcon=m=>/pdf/.test(m)?'📕':/image/.test(m)?'🖼️':/sheet|excel|csv/.test(m)?'📗':/word|document/.test(m)?'📘':/text/.test(m)?'📄':'📎';
const kbKB=n=>n<1024?n+' B':n<1048576?Math.round(n/1024)+' KB':(n/1048576).toFixed(1)+' MB';
const kbLink=tok=>API+'/kb/'+tok;
async function kbLoad(co){KB.co=co;try{KB.d=await lapi('GET','/api/kb?co='+encodeURIComponent(co))}catch(e){KB.d={err:e.message||'Could not load',files:[]}}if(document.querySelector('.kbw'))kbDraw()}
A.kbOpen=e=>{let co=(e&&e.dataset&&e.dataset.co)||cmCo();if(co==='all')co='log';KB.d=null;KB.co=co;kbDraw();kbLoad(co)};
function kbDraw(){const co=KB.co,d=KB.d,cos=cmCos().filter(k=>k!=='all'),ed=d&&d.canEdit,cats=(d&&d.cats)||['Terms & conditions','Agreements','Rate cards','Policies','FAQs','Scripts','Brochures & images','Company details','Other'];
 const F=((d&&d.files)||[]).filter(f=>!KB.q||(f.name+' '+(f.cat||'')+' '+(f.note||'')).toLowerCase().includes(KB.q.toLowerCase()));
 const by={};F.forEach(f=>(by[f.cat||'Other']=by[f.cat||'Other']||[]).push(f));
 const row=f=>`<div class="kbr"><span class="kbi">${kbIcon(f.mime)}</span><div class="kbt"><b>${h(f.name)}${f.ver>1?` <em>v${f.ver}</em>`:''}</b><small>${kbKB(f.size)} · ${h(nmF(f.by)||f.by||'')} · ${h(fmt(String(f.at).slice(0,10)))}${f.note?' · '+h(f.note):''}</small>
   <small class="${f.read?'ok':'bad'}">${f.read?`🤖 AI has read it (${f.chars.toLocaleString()} characters)`:'⚠ AI could not read this file — open “What AI read” and paste the text'}</small></div>
  <div class="kbx">${ed?`<label class="kbs"><input type="checkbox" data-a="kbT" data-id="${f.id}" data-k="ai" ${f.ai?'checked':''}> AI reads</label><label class="kbs"><input type="checkbox" data-a="kbT" data-id="${f.id}" data-k="send" ${f.send?'checked':''}> Can send</label>`:''}
  <button class="lnk" data-a="kbView" data-id="${f.id}">Open</button><button class="lnk" data-a="kbText" data-id="${f.id}">What AI read</button>${f.send&&f.tok?`<button class="lnk" data-a="kbCopy" data-tok="${f.tok}">Copy customer link</button>`:''}${ed?`<label class="lnk" style="cursor:pointer">Replace<input type="file" hidden data-kbrep="${f.id}"></label><button class="lnk bad" data-a="kbDel" data-id="${f.id}">Remove</button>`:''}</div></div>`;
 sheet(`<div class="kbw"><div class="kbh"><h2>📚 Business knowledge</h2><select onchange="A.kbCo(this)">${cos.map(k=>`<option value="${h(k)}" ${k===co?'selected':''}>${h(kbCoName(k))}</option>`).join('')}</select></div>
 <p class="kbn">Everything about <b>${h(kbCoName(co))}</b> — terms, agreements, rate cards, policies, FAQs, brochures, images. The AI reads these before every answer and call, for all its sub-panels. Files marked <b>Can send</b> go to customers as a link.</p>
 ${ed?`<div class="kbup"><select id="kb-cat">${cats.map(c=>`<option>${h(c)}</option>`).join('')}</select><label class="btn" style="cursor:pointer">＋ Upload files<input type="file" multiple hidden data-kbup></label><span class="xs mut">PDF, Word, Excel, images, text · up to 20 MB each</span>${KB.busy?'<span class="xs">Uploading and reading…</span>':''}</div>`:''}
 <input class="kbq" placeholder="Search files…" value="${h(KB.q)}" oninput="KB.q=this.value;clearTimeout(KB.tq);KB.tq=setTimeout(kbDraw,250)">
 ${!d?'<div class="empty">Loading…</div>':d.err?`<div class="empty">${h(d.err)}</div>`:F.length?Object.keys(by).sort((a,b)=>cats.indexOf(a)-cats.indexOf(b)).map(c=>`<div class="kbc">${h(c)} <i>${by[c].length}</i></div>${by[c].map(row).join('')}`).join(''):`<div class="empty">No files yet${ed?' — upload your terms, agreements, rate cards and policies':''}</div>`}</div>`);
 const ov=document.getElementById('ov');if(ov)ov.classList.add('aig-wide');const q=document.querySelector('.kbq');if(q&&KB.q){q.focus();q.setSelectionRange(KB.q.length,KB.q.length)}}
A.kbCo=el=>{KB.q='';KB.d=null;KB.co=el.value;kbDraw();kbLoad(el.value)};
async function kbUp(files,rep){if(!files||!files.length)return;KB.busy=true;kbDraw();const cat=(document.getElementById('kb-cat')||{}).value||'Other';let n=0;
 for(const f of files){try{const q='co='+encodeURIComponent(KB.co)+'&name='+encodeURIComponent(f.name)+'&cat='+encodeURIComponent(cat)+(rep?'&replace='+encodeURIComponent(rep):'');
  const r=await fetch(API+'/api/kb?'+q,{method:'POST',headers:{Authorization:'Bearer '+LV.tok,'Content-Type':f.type||'application/octet-stream'},body:f});const j=await r.json();if(!r.ok)throw new Error(j.error||'Upload failed');n++}catch(e){toast(f.name+': '+(e.message||'failed'))}}
 KB.busy=false;toast(rep?'New version saved — AI reads the new one':(n+' file'+(n===1?'':'s')+' added — AI has read them'));kbLoad(KB.co)}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.hasAttribute)return;if(t.hasAttribute('data-kbup'))kbUp([...t.files]);else if(t.hasAttribute('data-kbrep'))kbUp([...t.files].slice(0,1),t.dataset.kbrep)});
A.kbT=async el=>{const id=el.dataset.id,k=el.dataset.k,f=(KB.d.files||[]).find(x=>x.id===id);if(!f)return;const v=!f[k];
 try{const r=await lapi('PATCH','/api/kb/'+id,{[k]:v});Object.assign(f,r.file);toast(k==='ai'?(v?'AI will read this file':'AI will not use this file'):(v?'Can be sent to customers':'No longer shared with customers'));kbDraw()}catch(e){toast(e.message)}};
A.kbDel=async el=>{if(!confirm('Remove this file? The AI will stop using it.'))return;try{await lapi('POST','/api/kb/'+el.dataset.id+'/delete',{});toast('Removed');kbLoad(KB.co)}catch(e){toast(e.message)}};
A.kbView=async el=>{try{const r=await fetch(API+'/api/kb/'+el.dataset.id+'/file',{headers:{Authorization:'Bearer '+LV.tok}});if(!r.ok)throw new Error('Could not open');const u=URL.createObjectURL(await r.blob());window.open(u,'_blank')}catch(e){toast(e.message)}};
A.kbCopy=el=>{const u=kbLink(el.dataset.tok);try{navigator.clipboard.writeText(u);toast('Customer link copied')}catch(e){prompt('Customer link',u)}};
A.kbText=async el=>{const id=el.dataset.id,f=(KB.d.files||[]).find(x=>x.id===id);let t='';try{t=(await lapi('GET','/api/kb/'+id+'/text')).text}catch(e){}
 sheet(`<h2>What the AI read · ${h(f?f.name:'')}</h2><p class="xs mut" style="margin:-4px 0 8px">Correct or add anything here — the AI uses exactly this text.</p><textarea id="kb-tx" rows="18" style="width:100%;box-sizing:border-box;font:13px/1.5 Inter,sans-serif">${h(t)}</textarea>
 <div class="row" style="gap:8px;margin-top:10px">${KB.d&&KB.d.canEdit?`<button class="btn" data-a="kbTxSave" data-id="${id}">Save</button>`:''}<button class="btn sec" data-a="kbOpen" data-co="${h(KB.co)}">Back to files</button></div>`)};
A.kbTxSave=async el=>{try{await lapi('PATCH','/api/kb/'+el.dataset.id,{text:val('kb-tx')});toast('Saved — the AI uses the new text');A.kbOpen({dataset:{co:KB.co}})}catch(e){toast(e.message)}};

/* ⚙ CRM menu entry, above AI agents */
{const _m=A.cmMenu;A.cmMenu=function(){const o=_m.apply(this,arguments);try{const box=document.querySelector('#ov .tkml');if(box&&!box.querySelector('[data-t="kbOpen"]'))box.insertAdjacentHTML('afterbegin',`<button class="tkmi" data-a="cmMGo" data-t="kbOpen"><span class="tkmic">📚</span><span><b>Business knowledge</b><small>Terms, agreements, rate cards, policies, brochures — the AI reads them all and sends them to customers</small></span></button>`)}catch(x){}return o}}
/* AI agents → Project knowledge shows the files too */
{const _p=aigProjBody;aigProjBody=function(co){const o=_p.apply(this,arguments);return o.replace('<div class="aig-pjs">',`<div class="aig-note" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">📁 <span>Files of this business (terms, agreements, rate cards, policies, images) are also read by all 3 agents.</span><button class="btn sm" data-a="kbOpen" data-co="${h(co)}">Open business knowledge</button></div><div class="aig-pjs">`)}}

/* the AI gets the company so it reads its business files */
{const _l=lapi;lapi=async function(m,p,b){try{if(m==='POST'&&b&&(p==='/api/ai/crm'||p==='/api/ai/ask')){const co=cmCo()==='all'?'log':cmCo();if(p==='/api/ai/crm'&&b.lead&&!b.lead.co)b.lead.co=co;if(p==='/api/ai/ask'&&b.ctx&&!b.ctx.co)b.ctx.co=co}}catch(x){}return _l.apply(this,arguments)}}

/* [[FILE: name]] in an AI reply → a file card with the customer link (lead AI chat + practice chats) */
const kbFileCard=name=>{const f=((KB.d&&KB.d.co===cmCo()?KB.d:KB.d)||{files:[]}).files.find(x=>x.name.toLowerCase()===String(name).toLowerCase());
 return `<div class="aig-act wa">📎 <b>File for the customer · ${h(name)}</b>${f&&f.tok?`<small>${h(kbLink(f.tok))}</small><button class="lnk" data-a="kbCopy" data-tok="${f.tok}">Copy link</button>`:'<small>Open Business knowledge to check this file is marked “Can send”.</small>'}</div>`};
{const _pa=aigParse;aigParse=function(t){const files=[];const r=_pa(String(t||'').replace(/\[\[\s*FILE\s*:\s*([^\]]+)\]\]/gi,(m,v)=>{files.push(v.trim());return ''}));r.acts=r.acts.concat(files.map(v=>({k:'FILE',v})));return r}}
{const _ah=aigActHtml;aigActHtml=function(x){return x.k==='FILE'?kbFileCard(x.v):_ah(x)}}
/* in the lead's AI chat: show the file card, and put the customer link into the text when sent */
setInterval(()=>{try{document.querySelectorAll('.lpai .m.ai:not([data-kbf]), .lwai .lwam:not([data-kbf]), .aig-m.ai:not([data-kbf])').forEach(el=>{el.dataset.kbf=1;const H=el.innerHTML;if(!/\[\[\s*FILE\s*:/i.test(H))return;
 el.innerHTML=H.replace(/\[\[\s*FILE\s*:\s*([^\]]+)\]\]/gi,(m,v)=>kbFileCard(v.trim()))})}catch(e){}},1200);
{const _s=A.lwSend;A.lwSend=async e=>{try{const c=(D.wa||[]).find(x=>x.id===(document.querySelector('.cmd.lp')||{dataset:{}}).dataset.lid),m=c&&(LPAI[c.id]||[])[+e.dataset.i];
 if(m&&/\[\[\s*FILE\s*:/i.test(m.t)){if(!KB.d||KB.co!==cmCo())await kbLoad(cmCo()==='all'?'log':cmCo());m.t=m.t.replace(/\[\[\s*FILE\s*:\s*([^\]]+)\]\]/gi,(x,v)=>{const f=(KB.d.files||[]).find(y=>y.name.toLowerCase()===v.trim().toLowerCase());return f&&f.tok?`📎 ${f.name}: ${kbLink(f.tok)}`:''})}}catch(x){}return _s(e)}}

document.head.insertAdjacentHTML('beforeend',`<style>
.kbw .kbh{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding-right:48px}.kbw .kbh h2{margin:0}.kbw .kbh select{border:1px solid #D0D5DD;border-radius:8px;padding:6px 10px;font:600 13px Inter,sans-serif}
.kbn{font-size:13px;color:#475467;margin:8px 0 12px}.kbup{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#EEF4FF;border:1px dashed #84ADFF;border-radius:12px;padding:12px;margin-bottom:10px}
.kbup label.btn{color:#fff!important;display:inline-flex!important;align-items:center;height:auto!important;min-height:0!important;padding:9px 16px!important;margin:0!important;width:auto!important}.kbup select,.kbw .kbh select{width:auto!important;max-width:100%}.kbx label.lnk{color:#24408E;font-weight:600}.kbup select{border:1px solid #D0D5DD;border-radius:8px;padding:7px 10px;font:13px Inter,sans-serif;background:#fff}.kbq{width:100%;box-sizing:border-box;border:1px solid #D0D5DD;border-radius:10px;padding:9px 12px;font:14px Inter,sans-serif;margin-bottom:8px}
.kbc{font:700 11px Inter,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#667085;margin:12px 0 6px}.kbc i{font-style:normal;opacity:.7}
.kbr{display:flex;gap:10px;align-items:flex-start;border:1px solid #E4E7EC;border-radius:12px;padding:10px 12px;margin-bottom:6px;background:#fff}.kbi{font-size:22px;line-height:1}
.kbt{flex:1;min-width:0}.kbt b{display:block;font-size:14px;word-break:break-word}.kbt b em{font-style:normal;font-size:11px;background:#EEF4FF;color:#3538CD;border-radius:6px;padding:1px 6px}.kbt small{display:block;font-size:11.5px;color:#667085;margin-top:2px}
.kbt small.ok{color:#067647}.kbt small.bad{color:#B42318}.kbx{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;justify-content:flex-end;max-width:46%}
.kbs{display:flex;align-items:center;gap:4px;font-size:12px;color:#344054;white-space:nowrap}.kbs input{width:15px!important;height:15px!important;min-height:0!important;margin:0!important;padding:0!important}
.kbx .lnk{font-size:12px}.kbx .lnk.bad{color:#B42318}@media(max-width:640px){.kbr{flex-wrap:wrap}.kbx{max-width:100%;justify-content:flex-start;width:100%}}
</style>`);
