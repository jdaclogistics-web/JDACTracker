/* ===================== Task window v4 — two panes like Plane/ClickUp (Darshan, 9 Dec) =====================
   Web (wide screen): LEFT = title, actions, details grid, description, subtasks, waits for, files & links.
                      RIGHT = Everything · Comments · Activity · Files tabs, the feed, and the chat box at the bottom.
   Phone: same content in one column; chat box stays at the bottom.
   • Files & links: one gallery. YouTube / Drive links show their cover picture; images show a preview.
     "+ Link" and "+ File" work inline (no new window), so you never lose the task.
   • Files go to the server (everyone on the task can open them), not only the phone that added them.
   • A YouTube / Drive link written in a comment shows its cover inside the comment. */
const w4Wide=()=>window.innerWidth>=1000;
const w4URLs=s=>(String(s||'').match(/https?:\/\/[^\s<>"']+/g)||[]);
const w4Link=s=>h(s).replace(/https?:\/\/[^\s<>"']+/g,u=>`<a href="${u}" target="_blank" rel="noopener">${u.length>48?u.slice(0,46)+'…':u}</a>`);
const w4Ext=n=>(String(n||'').split('.').pop()||'').slice(0,4).toUpperCase();
function w4Items(t){const M=(t.media||[]).map((x,i)=>({k:'m',i,n:x.n||(tmId(x.u).k==='yt'?'YouTube video':tmId(x.u).k==='drive'?'Drive file':x.u.replace(/^https?:\/\/(www\.)?/,'').slice(0,40)),th:tmThumb(x),ic:tmIcon(x),by:x.by,d:x.at,u:x.u}));
 const F=(t.att||[]).map((a,i)=>({k:'a',i,n:a.n,th:a.img||'',ic:a.u?'🔗':w4Ext(a.n),by:a.by,d:a.d,u:a.u,s:a.s}));return [...M,...F]}
function w4Tile(t,x,can){const act=x.k==='m'?`data-a="tmPlay" data-id="${t.id}" data-i="${x.i}"`:`data-a="w4Open" data-id="${t.id}" data-i="${x.i}"`;
 return `<div class="w4f"><button class="w4fc" ${act} title="${h(x.u||x.n)}">${x.th?`<img src="${x.th}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<span class="w4fi">${h(x.ic)}</span>${x.th&&x.k==='m'?'<i class="w4pl">▶</i>':''}</button>
 <div class="w4fn"><b title="${h(x.n)}">${h(x.n)}</b><small>${h(x.by?nmF(x.by):'')}${x.d?' · '+fmt(x.d):''}${x.s?' · '+fKB(x.s):''}</small></div>${can?`<button class="w4fx" data-a="w4Del" data-id="${t.id}" data-k="${x.k}" data-i="${x.i}" aria-label="Remove">✕</button>`:''}</div>`}
function w4Files(t,can,big){const L=w4Items(t);
 return `<div class="tksec w4files" id="w4files"><div class="tksh"><b>Files & links${L.length?` <span class="mut">· ${L.length}</span>`:''}</b>${can?`<span class="w4add"><button class="lnk" data-a="w4LinkOpen" data-id="${t.id}">+ Link</button><label class="lnk">+ File<input type="file" class="sr" data-ch="w4File" data-id="${t.id}" multiple></label></span>`:''}</div>
 <div class="w4lf" hidden><input class="w4lu" placeholder="Paste a YouTube, Google Drive or any link" autocomplete="off"><input class="w4ln" placeholder="Name (optional)"><button class="btn sm" data-a="w4LinkGo" data-id="${t.id}">Add</button><button class="lnk" data-a="w4LinkX">Cancel</button></div>
 ${L.length?`<div class="w4g ${big?'big':''}">${L.map(x=>w4Tile(t,x,can)).join('')}</div>`:`<p class="tkdesc mut">Nothing yet — add a YouTube / Drive link or a file. Videos show their cover here.</p>`}</div>`}
/* ---------- the feed ---------- */
function w4Card(u){const r=tmId(u),th=tmThumb({u});if(!th&&r.k==='link')return '';return `<a class="w4lc" href="${h(u)}" target="_blank" rel="noopener">${th?`<span class="w4lct"><img src="${th}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"><i>▶</i></span>`:`<span class="w4lct ic">${tmIcon({u})}</span>`}<span class="w4lcn">${r.k==='yt'?'YouTube':r.k==='drive'?'Google Drive':r.k==='folder'?'Drive folder':r.k==='ig'?'Instagram':'Link'}<small>${h(u.replace(/^https?:\/\/(www\.)?/,'').slice(0,40))}</small></span></a>`}
function w4Feed(t,tab){const ev=typeof tkCreatedEv==='function'?tkCreatedEv(t):null,L=[...(ev?[ev]:[]),...(t.log||[])];const IT=w4Items(t);
 const pick=L.filter(m=>m&&(tab==='all'||(tab==='com'&&m.k==='msg')||(tab==='act'&&m.k!=='msg')));let last='';
 const out=pick.map(m=>{const day=m.d===TODAY?'Today':m.d===addD(TODAY,-1)?'Yesterday':fmt(m.d||TODAY),sep=day!==last?`<div class="w4day"><span>${day}</span></div>`:'';last=day;
  if(m.k!=='msg'&&m.e==='new')m={...m,t:w4NewTxt(t)};
  if(m.k!=='msg'){let card='';if(m.e==='att'){const x=IT.find(i=>{const n=String(i.n||'').slice(0,30),u=String(i.u||'').slice(0,30);return (n&&String(m.t).includes(n))||(u&&String(m.t).includes(u))});if(x&&tab==='all')card=`<div class="w4evc">${w4Tile(t,x,false)}</div>`}
   return sep+`<div class="w4ev"><i class="e-${m.e||''}">${/^Renamed/.test(m.t||'')?'✎':{st:'⇄',new:'＋',due:'⏰',att:'📎',desc:'✎',cc:'👤',ck:'✓',own:'👤',team:'⇢',pj:'📁',pri:'!'}[m.e]||'•'}</i><span><b>${h(nmF(m.by))}</b> ${h(m.t)}${m.why?` · <em>“${h(m.why)}”</em>`:''}</span><small>${h(m.at||'')}</small></div>${card}`}
  const me=m.by===S.me,cards=w4URLs(m.t).map(w4Card).join('');
  return sep+`<div class="w4m ${me?'me':''}">${av(nm(m.by))}<div class="w4mb"><div class="w4mh"><b>${h(nmF(m.by))}</b>${(m.to||[]).length?`<em>to ${m.to.map(k=>h(nmF(k))).join(', ')}</em>`:''}<small>${h(m.at||'')}</small></div><p>${w4Link(m.t).replace(/\n/g,'<br>')}</p>${cards}</div></div>`}).join('');
 return out||`<div class="w4empty">${tab==='com'?'No comments yet — write the first one below.':tab==='act'?'No activity yet.':'Nothing here yet.'}</div>`}
function w4Right(t,can){const tab=S.w4tab||'all',n=w4Items(t).length,nc=(t.log||[]).filter(m=>m.k==='msg').length;
 const T=[['all','Everything'],['com','Comments'+(nc?` <em>${nc}</em>`:'')],['act','Activity'],['files','Files'+(n?` <em>${n}</em>`:'')]];
 return `<div class="w4tabs" role="tablist">${T.map(([k,l])=>`<button role="tab" class="${tab===k?'on':''}" aria-selected="${tab===k}" data-a="w4Tab" data-k="${k}" data-id="${t.id}">${l}</button>`).join('')}</div>
 <div class="w4feed tklist" id="tkl">${tab==='files'?w4Files(t,can,true):w4Feed(t,tab)}</div>`}
/* ---------- build ---------- */
function w4Fix(w){if(!w||w.dataset.w4)return;const id=(w.querySelector('[data-id]')||{}).dataset;const t=id&&(D.tasks||[]).find(x=>x.id===id.id);if(!t)return;w.dataset.w4=1;
 const can=isAdm()||[t.o,t.by,...(t.with||[]),...(t.cc||[])].includes(S.me);
 if(!w.querySelector('#tdep')&&typeof tkDepCard==='function'){try{const sub=w.querySelector(':scope > .tksub');(sub||w.querySelector('.tkh')).insertAdjacentHTML('afterend',tkDepCard(t))}catch(x){}}
 /* one Files & links section instead of "Videos & files" + "Attachments" */
 const att=[...w.querySelectorAll(':scope > .tksec')].find(s=>{const b=s.querySelector('.tksh b');return b&&/^attachments/i.test(b.textContent)});if(att)att.remove();
 const med=w.querySelector(':scope > .tkmed'),dep=w.querySelector(':scope > #tdep'),sub=w.querySelector(':scope > .tksub');
 const fh=w4Files(t,can,false);if(med)med.outerHTML=fh;else (dep||sub||w.querySelector('.tkh')).insertAdjacentHTML('afterend',fh);
 /* order: details → description → subtasks → waits for → files & links */
 const desc=[...w.querySelectorAll(':scope > .tksec')].find(s=>{const b=s.querySelector('.tksh b');return b&&/^description/i.test(b.textContent)});
 let at=w.querySelector('.tkh');[desc,w.querySelector(':scope > .tksub'),w.querySelector(':scope > #tdep'),w.querySelector(':scope > #w4files')].filter(Boolean).forEach(s=>{at.insertAdjacentElement('afterend',s);at=s});
 /* split into two panes */
 const thr=w.querySelector(':scope > .tkthr'),cmp=w.querySelector(':scope > .tkc');if(thr)thr.remove();
 const L=document.createElement('div');L.className='w4L';[...w.children].forEach(c=>{if(c!==cmp)L.appendChild(c)});
 const R=document.createElement('div');R.className='w4R';R.innerHTML=w4Right(t,can);if(cmp){R.appendChild(cmp);w4Composer(cmp,t,can)}
 w.appendChild(L);w.appendChild(R);w.classList.add('w4');
 const sh=w.closest('.sheet');if(sh)sh.classList.add('w4sheet');w4Scroll()}
function w4Composer(c,t,can){if(c.querySelector('.w4att'))return;const tx=c.querySelector('#tkx');if(tx){tx.placeholder='Write a comment… (links to YouTube / Drive show a preview)';tx.rows=2}
 const box=c.querySelector('.tkin');if(box&&can)box.insertAdjacentHTML('afterend',`<div class="w4att"><button type="button" data-a="w4LinkOpen" data-id="${t.id}" data-in="1">🔗 Link</button><label>📎 File<input type="file" class="sr" data-ch="w4File" data-id="${t.id}" multiple></label><span>Enter to send · Shift+Enter new line</span></div>`)}
const w4Scroll=()=>setTimeout(()=>{const l=document.getElementById('tkl');if(l&&(S.w4tab||'all')!=='files')l.scrollTop=l.scrollHeight},30);
new MutationObserver(()=>{try{document.querySelectorAll('#ov .tkw[data-w3]:not([data-w4])').forEach(w4Fix);
 document.querySelectorAll('#ov .tkw.w4').forEach(w=>{const L=w.querySelector(':scope > .w4L');if(!L)return;[...w.children].forEach(c=>{if(c!==L&&!c.classList.contains('w4R'))L.appendChild(c)});const sh=w.parentElement;if(sh&&sh.classList.contains('sheet'))[...sh.children].forEach(c=>{if(c!==w&&!c.classList.contains('x'))L.appendChild(c)})})}catch(x){console.warn(x)}}).observe(document.body,{childList:true,subtree:true});
/* ---------- actions ---------- */
const w4T=e=>(D.tasks||[]).find(x=>x.id===(e.dataset.id||S.tkId));
A.w4Tab=e=>{S.w4tab=e.dataset.k;const t=w4T(e);const R=document.querySelector('#ov .w4R');if(!R||!t)return;const can=isAdm()||[t.o,t.by,...(t.with||[]),...(t.cc||[])].includes(S.me);
 const tmp=document.createElement('div');tmp.innerHTML=w4Right(t,can);R.querySelector('.w4tabs').replaceWith(tmp.children[0]);R.querySelector('.w4feed').replaceWith(tmp.children[0]);w4Scroll()};
A.w4LinkOpen=e=>{let f=e.dataset.in?null:e.closest('.w4files');if(!f)f=document.querySelector('#ov .w4L #w4files')||document.querySelector('#ov #w4files');if(!f)return;const lf=f.querySelector('.w4lf');lf.hidden=false;
 if(e.dataset.in){f.scrollIntoView({block:'nearest',behavior:'smooth'})}setTimeout(()=>{const i=lf.querySelector('.w4lu');i&&i.focus()},60)};
A.w4LinkX=e=>{const lf=e.closest('.w4lf');if(lf){lf.hidden=true;lf.querySelectorAll('input').forEach(i=>i.value='')}};
A.w4LinkGo=e=>{const t=w4T(e),lf=e.closest('.w4lf');if(!t||!lf)return;const u=lf.querySelector('.w4lu').value.trim(),n=lf.querySelector('.w4ln').value.trim();
 const U=u.split(/\s+/).filter(x=>/^https?:\/\//i.test(x));if(!U.length)return toast('Paste a full link starting with https://');
 t.media=t.media||[];U.forEach((x,i)=>t.media.push({u:x,n:n&&U.length>1?n+' '+(i+1):n,by:S.me,at:TODAY}));
 try{tkLog(t,{k:'ev',e:'att',t:'added '+(n||U[0]).slice(0,60)})}catch(_){}save();toast('Link added');try{tkRe(t)}catch(_){}};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.closest&&e.target.closest('.w4lf')){e.preventDefault();const b=e.target.closest('.w4lf').querySelector('[data-a="w4LinkGo"]');b&&A.w4LinkGo(b)}});
A.w4Del=e=>{const t=w4T(e);if(!t)return;const k=e.dataset.k,i=+e.dataset.i,arr=k==='m'?t.media:t.att;const x=arr&&arr[i];if(!x)return;if(!confirm('Remove “'+(x.n||x.u||'this')+'” from the task?'))return;
 arr.splice(i,1);try{tkLog(t,{k:'ev',e:'att',t:'removed '+(x.n||'a link')})}catch(_){}save();try{tkRe(t)}catch(_){}};
const w4Live=()=>typeof LIVE!=='undefined'&&LIVE&&typeof LV!=='undefined'&&LV.tok;
document.addEventListener('change',async e=>{const x=e.target;if(!x||!x.dataset||x.dataset.ch!=='w4File')return;const t=(D.tasks||[]).find(y=>y.id===x.dataset.id);const fs=[...(x.files||[])];x.value='';if(!t||!fs.length)return;
 for(const f of fs){if(f.size>25*1048576){toast(f.name+' is over 25 MB');continue}
  const a={id:nid('a'),n:f.name,s:f.size,ty:f.type,by:S.me,d:TODAY};
  try{if(w4Live()){toast('Uploading '+f.name+'…');const r=await fetch(API+'/api/task-files?task='+encodeURIComponent(t.id)+'&name='+encodeURIComponent(f.name),{method:'POST',headers:{Authorization:'Bearer '+LV.tok,'Content-Type':f.type||'application/octet-stream'},body:f});
    const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||('Upload failed ('+r.status+')'));a.fid=d.file.id}
   else{try{await FDB.put('tk_'+a.id,f)}catch(_){}}}catch(err){toast(err.message);continue}
  if(/^image\//.test(f.type)&&typeof makeThumb==='function')a.img=await new Promise(res=>{try{makeThumb(f,res)}catch(_){res(null)}});if(!a.img)delete a.img;
  (t.att=t.att||[]).push(a);try{tkLog(t,{k:'ev',e:'att',t:'attached '+f.name})}catch(_){}}
 save();toast('Attached');try{tkRe(t)}catch(_){}});
A.w4Open=async e=>{const t=w4T(e),a=t&&(t.att||[])[+e.dataset.i];if(!a)return;if(a.u){window.open(a.u,'_blank','noopener');return}
 let b=null;try{if(a.fid&&w4Live()){toast('Opening…');const r=await fetch(API+'/api/task-files/'+a.fid,{headers:{Authorization:'Bearer '+LV.tok}});if(!r.ok)throw new Error('Could not open ('+r.status+')');b=await r.blob()}else b=await FDB.get('tk_'+a.id)}catch(x){return toast(x.message)}
 if(!b)return toast('This file was added before files were saved online — ask '+nmF(a.by)+' to attach it again');
 const u=URL.createObjectURL(b);
 /* 16 Dec (Darshan): pictures open right inside the task (full size, tap anywhere to close) instead of a new tab */
 if(/^image\//.test(b.type||a.ty||'')||/\.(jpe?g|png|gif|webp)$/i.test(a.n||'')){const o=document.createElement('div');o.className='w4lb';o.innerHTML=`<div class="w4lbb"><img src="${u}" alt=""><div class="w4lbt"><b>${h(a.n||'')}</b><a href="${u}" download="${h(a.n||'image')}" class="btn sm sec">Download</a><button class="btn sm" data-x="1">Close</button></div></div>`;o.addEventListener('click',ev=>{if(ev.target===o||ev.target.dataset.x){o.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}});document.body.appendChild(o);return}
 const w=window.open(u,'_blank');if(!w){const l=document.createElement('a');l.href=u;l.download=a.n;l.click()}setTimeout(()=>URL.revokeObjectURL(u),60000)};
document.head.insertAdjacentHTML('beforeend',`<style>.w4lb{position:fixed;inset:0;z-index:100000;background:rgba(10,16,40,.82);display:grid;place-items:center;padding:16px}.w4lbb{max-width:min(96vw,1100px);max-height:94vh;display:flex;flex-direction:column;gap:8px}.w4lbb img{max-width:100%;max-height:82vh;object-fit:contain;border-radius:12px;background:#fff}.w4lbt{display:flex;gap:8px;align-items:center;color:#fff}.w4lbt b{flex:1;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.w4f .w4fc img{object-fit:cover}</style>`);
/* Enter sends (Shift+Enter = new line) on phone too when typing in the wide window */
document.head.insertAdjacentHTML('beforeend',`<style>
/* gallery */
#ov .w4g{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:10px;margin-top:10px}
#ov .w4g.big{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
#ov .w4f{position:relative;border:1px solid #E4E7EC;border-radius:10px;overflow:hidden;background:#fff}
#ov .w4fc{display:block;width:100%;aspect-ratio:16/10;position:relative;border:0;padding:0;margin:0;background:linear-gradient(135deg,#EEF2FF,#F8FAFC);cursor:pointer;overflow:hidden}
#ov .w4fc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#ov .w4fi{position:absolute;inset:0;display:grid;place-items:center;font-size:20px;font-weight:800;color:#24408E;letter-spacing:.03em}
#ov .w4fc img+.w4fi{display:none}
#ov .w4pl{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:34px;height:34px;border-radius:50%;background:rgba(16,24,40,.72);color:#fff;display:grid;place-items:center;font-style:normal;font-size:13px;padding-left:2px}
#ov .w4fn{padding:6px 8px 7px;min-width:0}#ov .w4fn b{display:block;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#101828}#ov .w4fn small{font-size:11px;color:#98A2B3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
#ov .w4fx{position:absolute;top:5px;right:5px;width:22px;height:22px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#475467;font-size:11px;cursor:pointer;opacity:0;transition:opacity .15s;box-shadow:0 1px 3px rgba(0,0,0,.15)}
#ov .w4f:hover .w4fx{opacity:1}@media(hover:none){#ov .w4fx{opacity:1}}
#ov .w4add{display:flex;gap:14px;align-items:center}#ov .w4add label{cursor:pointer;margin:0;color:#24408E;font-weight:700}
#ov .w4lf{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px;padding:10px;background:#F5F8FF;border-radius:10px}
#ov .w4lf[hidden]{display:none}
#ov .w4lf input{flex:1 1 220px;min-width:0;height:36px;margin:0}#ov .w4lf .w4ln{flex:1 1 140px}
/* waits for — tidier */
#ov .tdep{border:1px solid #E4E7EC;border-radius:12px;padding:12px 14px;background:#fff;margin:12px 0}
#ov .tdep-h b{font-size:14px}#ov .tdep-e{font-size:12.5px;color:#98A2B3;margin:4px 0 8px}
#ov .tdep-add select{height:34px;min-height:0;font-size:13px;border:1px dashed #C9D3E6;background:#FAFBFF;border-radius:8px;color:#24408E;font-weight:600;padding:0 10px;margin:0}
#ov .tdep-r{padding:6px 0}
/* feed */
#ov .w4tabs{display:flex;gap:2px;border-bottom:1px solid #E4E7EC;padding:0 8px;flex:none;background:#fff}
#ov .w4tabs button{flex:1;border:0;background:none;padding:12px 6px 11px;font:inherit;font-size:13.5px;font-weight:600;color:#667085;cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px;white-space:nowrap}
#ov .w4tabs button.on{color:#101828;border-bottom-color:#24408E}#ov .w4tabs em{font-style:normal;font-size:11px;background:#EEF2FF;color:#24408E;border-radius:10px;padding:1px 6px;margin-left:3px}
#ov .w4feed{padding:10px 16px 14px;background:#F8FAFC}
#ov .w4day{display:flex;align-items:center;gap:10px;margin:14px 0 8px;color:#667085;font-size:11.5px;font-weight:700}#ov .w4day:before,#ov .w4day:after{content:'';flex:1;height:1px;background:#E4E7EC}
#ov .w4ev{display:grid;grid-template-columns:22px 1fr auto;gap:8px;align-items:start;padding:5px 0;font-size:13px;color:#475467}
#ov .w4ev i{width:22px;height:22px;border-radius:50%;background:#EEF2FF;color:#24408E;display:grid;place-items:center;font-style:normal;font-size:11px}
#ov .w4ev b{color:#101828}#ov .w4ev small{color:#98A2B3;font-size:11px;white-space:nowrap;padding-top:2px}
#ov .w4evc{margin:2px 0 8px 30px;max-width:220px}
#ov .w4m{display:grid;grid-template-columns:28px 1fr;gap:8px;margin:10px 0}
#ov .w4m .av{width:28px;height:28px;font-size:10px}
#ov .w4mb{background:#fff;border:1px solid #E4E7EC;border-radius:4px 12px 12px 12px;padding:8px 11px;min-width:0}
#ov .w4m.me .w4mb{background:#EEF4FF;border-color:#D6E2FF}
#ov .w4mh{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}#ov .w4mh b{font-size:13px}#ov .w4mh em{font-size:11.5px;color:#667085}#ov .w4mh small{margin-left:auto;font-size:11px;color:#98A2B3}
#ov .w4mb p{margin:3px 0 0;font-size:13.5px;line-height:1.45;color:#1D2939;word-break:break-word}#ov .w4mb a{color:#2F6BE0}
#ov .w4lc{display:flex;gap:10px;align-items:center;margin-top:8px;border:1px solid #E4E7EC;border-radius:10px;overflow:hidden;background:#fff;text-decoration:none;color:#101828;max-width:340px}
#ov .w4lct{width:112px;aspect-ratio:16/9;position:relative;background:#EEF2FF;flex:none;display:grid;place-items:center;font-size:20px}
#ov .w4lct img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#ov .w4lct i{position:relative;width:26px;height:26px;border-radius:50%;background:rgba(16,24,40,.72);color:#fff;display:grid;place-items:center;font-style:normal;font-size:10px}
#ov .w4lcn{font-size:13px;font-weight:700;min-width:0;padding-right:8px}#ov .w4lcn small{display:block;font-weight:500;color:#98A2B3;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ov .w4empty{text-align:center;color:#98A2B3;font-size:13px;padding:40px 10px}
#ov .w4feed .w4files{border:0;background:none;padding:0;margin:0}
/* composer */
#ov .w4R .tkc{position:static!important;margin:0!important;border-top:1px solid #E4E7EC;background:#fff;padding:10px 14px 12px!important;box-shadow:none!important}
#ov .w4R .tkin textarea{min-height:44px;max-height:160px;resize:none}
#ov .w4att{display:flex;gap:6px;align-items:center;margin-top:8px;flex-wrap:wrap}
#ov .w4att button,#ov .w4att label{border:1px solid #E4E7EC;background:#fff;border-radius:8px;padding:5px 10px;font:inherit;font-size:12.5px;font-weight:600;color:#344054;cursor:pointer;margin:0}
#ov .w4att button:hover,#ov .w4att label:hover{background:#F5F8FF}#ov .w4att span{margin-left:auto;font-size:11px;color:#98A2B3}
/* two panes on wide screens */
@media(min-width:1000px){
 #ov .sheet.w4sheet{max-width:min(1240px,96vw)!important;width:min(1240px,96vw)!important;height:min(900px,92vh)!important;max-height:92vh!important;padding:0!important;overflow:hidden!important;display:flex}
 #ov .sheet.w4sheet>.tkw.w4{display:grid;grid-template-columns:minmax(0,1fr) minmax(380px,44%);width:100%;height:100%;min-height:0}
 #ov .w4L{overflow-y:auto;padding:22px 24px 28px;min-height:0}
 #ov .w4R{display:flex;flex-direction:column;min-height:0;border-left:1px solid #E4E7EC;background:#F8FAFC}
 #ov .w4R .w4feed{flex:1;overflow-y:auto;min-height:0;max-height:none!important}
 #ov .w4tabs{padding-right:60px}
}
@media(max-width:999.98px){#ov .w4R{margin-top:14px;border:1px solid #E4E7EC;border-radius:12px;overflow:hidden;background:#F8FAFC}#ov .w4R .w4feed{max-height:none}#ov .w4tabs button{font-size:12.5px;padding:11px 2px 10px}#ov .w4R .tkc{position:sticky!important;bottom:0;z-index:2}}
</style>`);

/* 14 Dec: the first history line names the task and its first due date — "created “ACPL meeting with Aman” · due Tue, 15 Dec · gave it to Aman" —
   so later renames, date moves and stage changes read clearly against where it started */
function w4Orig(t){const L=(t.log||[]).filter(l=>l&&l.k==='ev');const rn=L.find(l=>/^Renamed: “/.test(l.t||'')),du=L.find(l=>/^Due .+ → /.test(l.t||''));
 const title=(t.c0&&t.c0.t)||(rn?(String(rn.t).match(/^Renamed: “(.*?)” →/)||[])[1]:'')||t.t;
 const due=t.c0&&t.c0.due?fmt(t.c0.due):du?String(du.t).replace(/^Due (.+?) → .*$/,'$1'):(t.due?fmt(t.due):'no date');return {title,due}}
function w4NewTxt(t){const o=w4Orig(t),g=(t.log||[]).find(l=>l&&l.e==='new'&&/given to /.test(l.t||'')),who=g?String(g.t).replace(/^.*given to /,''):(t.o?nmF(t.o):'');return 'created “'+o.title+'” · due '+o.due+(who?' · gave it to '+who:'')}
{const _c=A.tCreate;A.tCreate=function(e){const n=(D.tasks||[]).length;const r=_c.apply(this,arguments);try{if(D.tasks.length>n){const t=D.tasks[D.tasks.length-1];t.c0={t:t.t,due:t.due||''};save()}}catch(x){}return r}}
