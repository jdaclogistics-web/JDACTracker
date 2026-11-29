/* ===================== Tasks · videos & files (Google Drive / YouTube links) with previews =====================
   Inside a task: "🎬 Videos & files" — paste a Google Drive or YouTube link (+ a short name, e.g. AS1-Ad1).
   Shows a thumbnail grid; tap → plays right there (Drive preview / YouTube embed). Card on the board shows the
   first video's cover + count. Saved on the task (t.media), so everyone sees it on web and phone.
   Drive files must be shared "Anyone with the link can view" for the cover to show. */
const tmId=u=>{u=String(u||'');let m=u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([\w-]{20,})/)||u.match(/[?&]id=([\w-]{20,})/);if(m&&/google/.test(u))return {k:'drive',id:m[1]};
 m=u.match(/drive\.google\.com\/drive\/(?:u\/\d\/)?folders\/([\w-]{20,})/);if(m)return {k:'folder',id:m[1]};
 m=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/);if(m)return {k:'yt',id:m[1]};
 m=u.match(/instagram\.com\/(?:reel|p)\/([\w-]+)/);if(m)return {k:'ig',id:m[1]};return {k:'link'}};
const tmThumb=x=>{const r=tmId(x.u);return r.k==='drive'?`https://drive.google.com/thumbnail?id=${r.id}&sz=w480`:r.k==='yt'?`https://img.youtube.com/vi/${r.id}/hqdefault.jpg`:''};
const tmIcon=x=>({folder:'📁',ig:'📸',link:'🔗',drive:'🎬',yt:'▶'})[tmId(x.u).k];
function tmGrid(t,can){const M=t.media||[];
 return `<div class="tksec tkmed"><div class="tksh"><b>🎬 Videos & files${M.length?` <span class="mut">· ${M.length}</span>`:''}</b>${can?`<button class="lnk" data-a="tmAdd" data-id="${t.id}">+ Add link</button>`:''}</div>
 ${M.length?`<div class="tmg">${M.map((x,i)=>{const th=tmThumb(x);return `<div class="tmi"><button class="tmc" data-a="tmPlay" data-id="${t.id}" data-i="${i}" title="${h(x.u)}">${th?`<img src="${th}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<span class="tmic">${tmIcon(x)}</span>${th?'<i class="tmpl">▶</i>':''}</button><div class="tmn"><b>${h(x.n||'Video '+(i+1))}</b><small>${h(nmF(x.by||''))}${x.at?' · '+fmt(x.at):''}</small></div>${can?`<button class="tmx" data-a="tmDel" data-id="${t.id}" data-i="${i}" aria-label="Remove">✕</button>`:''}</div>`}).join('')}</div>`
 :`<p class="tkdesc mut">No videos yet — paste a Google Drive / YouTube link${can?'':' (only the people on this task can add)'}</p>`}</div>`}
{const _w=tkWin;tkWin=function(t){const o=_w.apply(this,arguments);const can=isAdm()||[t.o,t.by,...(t.with||[])].includes(S.me);return o.replace('<div class="tksec"><div class="tksh"><b>Description</b>',tmGrid(t,can)+'<div class="tksec"><div class="tksh"><b>Description</b>')}}
A.tmAdd=e=>{const id=e.dataset.id;const box=document.querySelector('.tkmed');if(!box||box.querySelector('.tmf'))return;box.querySelector('.tksh').insertAdjacentHTML('afterend',`<div class="tmf"><input id="tmu" placeholder="Paste Google Drive / YouTube link" autocomplete="off"><input id="tmn" placeholder="Name e.g. AS1-Ad1 (optional)"><button class="btn sm" data-a="tmSave" data-id="${id}">Add</button></div>`);setTimeout(()=>{const u=document.getElementById('tmu');u&&u.focus()},30)};
A.tmSave=e=>{const t=D.tasks.find(x=>x.id===e.dataset.id);if(!t)return;const u=(document.getElementById('tmu')||{}).value||'',n=(document.getElementById('tmn')||{}).value||'';if(!/^https?:\/\//i.test(u.trim()))return toast('Paste a full link starting with https://');
 t.media=t.media||[];u.split(/\s+/).filter(x=>/^https?:/.test(x)).forEach((x,i,a)=>t.media.push({u:x.trim(),n:(n.trim()&&a.length>1?n.trim()+' '+(i+1):n.trim()),by:S.me,at:TODAY}));
 try{tkLog(t,{k:'ev',e:'att',t:'Added video / file: '+(n||u).slice(0,60)})}catch(x){}save();try{tkRe(t)}catch(x){}render();toast('Added · everyone on the task can see it')};
A.tmDel=e=>{const t=D.tasks.find(x=>x.id===e.dataset.id);if(!t)return;const x=t.media.splice(+e.dataset.i,1)[0];try{tkLog(t,{k:'ev',e:'att',t:'Removed: '+((x&&x.n)||'link')})}catch(_){}save();try{tkRe(t)}catch(_){}render()};
A.tmPlay=e=>{const t=D.tasks.find(x=>x.id===e.dataset.id),x=t&&t.media[+e.dataset.i];if(!x)return;const r=tmId(x.u);
 const src=r.k==='drive'?`https://drive.google.com/file/d/${r.id}/preview`:r.k==='yt'?`https://www.youtube.com/embed/${r.id}`:'';
 if(!src){window.open(x.u,'_blank','noopener');return}
 document.body.insertAdjacentHTML('beforeend',`<div class="tmplay" data-a="tmClose"><div class="tmbox" onclick="event.stopPropagation()"><div class="tmbh"><b>${h(x.n||t.t)}</b><a href="${h(x.u)}" target="_blank" rel="noopener" class="lnk">Open in ${r.k==='yt'?'YouTube':'Drive'} ↗</a><button data-a="tmClose" aria-label="Close">✕</button></div><iframe src="${src}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe></div></div>`)};
A.tmClose=()=>document.querySelectorAll('.tmplay').forEach(x=>x.remove());
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.target.id==='tmu'||e.target.id==='tmn')){const b=document.querySelector('[data-a=tmSave]');b&&b.click()}if(e.key==='Escape')A.tmClose()});
/* cover on cards */
const tmCover=t=>{const M=t.media||[];if(!M.length)return '';const th=M.map(tmThumb).find(Boolean);return `<div class="tmcv">${th?`<img src="${th}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('noimg');this.remove()">`:''}<span>🎬 ${M.length}</span></div>`};
{const _k=kCard;kCard=function(t){const o=_k.apply(this,arguments);const c=tmCover(t);return c?o.replace(/(<div class="kc[^"]*"[^>]*>)/,'$1'+c):o}}
if(typeof mtkCard==='function'){const _m=mtkCard;mtkCard=function(t){const o=_m.apply(this,arguments);const M=t.media||[];return M.length?o.replace('<div class="mtkc2">',`<div class="mtkc2"><span class="mtkmd">🎬 ${M.length}</span>`):o}}
document.head.insertAdjacentHTML('beforeend',`<style>
.tmg{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin-top:8px}
.tmi{position:relative;min-width:0}.tmc{position:relative;display:block;width:100%;aspect-ratio:9/12;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:linear-gradient(135deg,#1B2A6B,#24408E);cursor:pointer;padding:0}
.tmc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.tmic{position:absolute;left:8px;top:8px;font-size:14px;background:rgba(0,0,0,.45);color:#fff;border-radius:8px;padding:2px 6px}
.tmc:not(:has(img)) .tmic{left:50%;top:50%;transform:translate(-50%,-50%);font-size:28px;background:none}
.tmpl{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:40px;height:40px;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;display:grid;place-items:center;font-style:normal;font-size:16px}
.tmn{margin-top:5px;line-height:1.2}.tmn b{display:block;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tmn small{font-size:11px;color:var(--mut)}
.tmx{position:absolute;right:6px;top:6px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(0,0,0,.55);color:#fff;font-size:11px;cursor:pointer}
.tmf{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr) auto;gap:6px;margin-top:8px}.tmf input{margin:0!important;min-height:38px;font-size:13.5px!important}.tmf .btn{margin:0!important}
@media(max-width:560px){.tmf{grid-template-columns:1fr}.tmg{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}}
.tmplay{position:fixed;inset:0;z-index:200;background:rgba(10,16,40,.75);display:grid;place-items:center;padding:16px}
.tmbox{width:min(420px,100%);height:min(780px,calc(100vh - 32px));background:#000;border-radius:16px;overflow:hidden;display:flex;flex-direction:column}
.tmbh{display:flex;align-items:center;gap:10px;background:#fff;padding:8px 10px}.tmbh b{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tmbh button{border:0;background:#F2F4F7;border-radius:8px;width:30px;height:30px;cursor:pointer}
.tmbox iframe{flex:1;border:0;width:100%}
.tmcv{position:relative;height:96px;margin:-2px -2px 8px;border-radius:10px;overflow:hidden;background:linear-gradient(135deg,#1B2A6B,#24408E)}.tmcv img{width:100%;height:100%;object-fit:cover;display:block}.tmcv span{position:absolute;right:6px;bottom:6px;font-size:11px;font-weight:800;color:#fff;background:rgba(0,0,0,.55);border-radius:6px;padding:1px 6px}
.mtkmd{font-weight:700;color:#1B2A6B}
</style>`);
