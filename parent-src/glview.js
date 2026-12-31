/* Creative Library (TEST) — List / Grid switch with S · M · L size, and folders shown with what is inside
   (Darshan, 31 Dec 2026). Grid: every folder is a card with a cover made of its first 4 pictures + file count.
   List: every folder is a row with the names of its files. The choice is remembered on this device.
   To go back to the old look, remove the three gl* calls in glView (drivetest.js) and this file from build.sh. */
const GLV={pv:{},q:[],run:0};
const glVw=()=>{try{return localStorage.getItem('jdac_glv')||'grid'}catch(e){return 'grid'}};
const glSz=()=>{try{return localStorage.getItem('jdac_glz')||'m'}catch(e){return 'm'}};
A.glVw=e=>{try{localStorage.setItem('jdac_glv',e.dataset.t)}catch(x){}render()};
A.glSz=e=>{try{localStorage.setItem('jdac_glz',e.dataset.t)}catch(x){}render()};
function glBar(){const v=glVw(),z=glSz(),ar=glAr();
 return `<div class="glvb" role="group" aria-label="Refresh"><button data-a="glNow" title="Refresh this folder now">⟳ Refresh</button><button class="${ar?'on':''}" data-a="glArT" aria-pressed="${ar}" title="Check Google Drive every 20 seconds and when you come back to this tab">Auto ${ar?'on':'off'}</button></div><div class="glvb" role="group" aria-label="View"><button class="${v==='list'?'on':''}" data-a="glVw" data-t="list" aria-pressed="${v==='list'}" title="List view">☰ List</button><button class="${v==='grid'?'on':''}" data-a="glVw" data-t="grid" aria-pressed="${v==='grid'}" title="Grid view">▦ Grid</button></div>${v==='grid'?`<div class="glvb glvz" role="group" aria-label="Thumbnail size">${[['s','S','Small'],['m','M','Medium'],['l','L','Large']].map(([k,n,t])=>`<button class="${z===k?'on':''}" data-a="glSz" data-t="${k}" aria-pressed="${z===k}" title="${t} thumbnails">${n}</button>`).join('')}</div>`:''}`}
/* what is inside a folder: first 100 items, loaded 4 folders at a time, kept in memory */
function glPeek(id){if(GLV.pv[id]||!gdOn())return;GLV.pv[id]={busy:true,files:[],n:0};GLV.q.push(id);glPeekRun()}
function glPeekRun(){while(GLV.run<4&&GLV.q.length){const id=GLV.q.shift();GLV.run++;
 gdApi('files?'+new URLSearchParams({q:`'${id}' in parents and trashed=false`,fields:'nextPageToken,files(id,name,mimeType,thumbnailLink)',pageSize:'100',orderBy:'folder,name',supportsAllDrives:'true',includeItemsFromAllDrives:'true'}))
 .then(async j=>{const F=j.files||[],D=F.filter(x=>x.mimeType===FOLDER),P={files:F.filter(x=>x.mimeType!==FOLDER),dirs:D.length,more:!!j.nextPageToken};
  /* a folder that only holds folders (e.g. Classic PNG + Liquor PNG): look one level down for the cover and the count */
  if(!P.files.length&&D.length){const R=await Promise.all(D.slice(0,6).map(d=>gdApi('files?'+new URLSearchParams({q:`'${d.id}' in parents and trashed=false and mimeType!='${FOLDER}'`,fields:'nextPageToken,files(id,name,mimeType,thumbnailLink)',pageSize:'100',orderBy:'name',supportsAllDrives:'true',includeItemsFromAllDrives:'true'})).then(r=>({n:d.name,files:r.files||[],more:!!r.nextPageToken})).catch(()=>({n:d.name,files:[]}))));
   P.subs=R;P.in=R.reduce((a,r)=>a+r.files.length,0);P.inMore=R.some(r=>r.more)||D.length>6;const C=[];for(let i=0;i<4&&C.length<4;i++)R.forEach(r=>{const T=r.files.filter(x=>x.thumbnailLink);if(T[i]&&C.length<4)C.push(T[i])});P.cover=C}
  GLV.pv[id]=P})
 .catch(x=>{GLV.pv[id]={files:[],dirs:0,err:x.message}})
 .finally(()=>{GLV.run--;glPeekRun();clearTimeout(GLV.t);GLV.t=setTimeout(()=>{if(S.v==='crlt')render()},150)})}}
const glCnt=p=>!p||p.busy?'Loading…':p.err?'Could not load':[(p.files.length||!p.dirs)?p.files.length+(p.more?'+':'')+' file'+(p.files.length===1?'':'s'):'',p.dirs?p.dirs+' folder'+(p.dirs===1?'':'s'):'',p.subs?p.in+(p.inMore?'+':'')+' file'+(p.in===1?'':'s')+' inside':''].filter(Boolean).join(' · ');
const glShort=n=>String(n).replace(/\.[a-z0-9]{2,5}$/i,'').replace(/^Packaging - /,'').split(' - ').pop();
function glFolders(cur,kids,act){act=act||'glIn';kids.forEach(f=>glPeek(f.id));const v=glVw(),z=glSz(),px=z==='l'?400:220;
 const head=`<div class="xs mut" style="margin:10px 0 6px">Folders in ${h(cur.n)} · ${kids.length}</div>`;
 if(v==='list')return head+`<div class="gllf">${kids.map(f=>{const p=GLV.pv[f.id],N=p&&p.files?p.files.map(x=>glShort(x.name)):[];
  return `<button class="gllr" data-a="${act}" data-t="${f.id}"><span class="gllt"><b>📁 ${h(f.n)}${glNew(f)?' <i class="glnw">NEW</i>':''}</b><small>${glCnt(p)}</small></span><span class="glln">${N.length?h(N.slice(0,14).join(' · '))+(N.length>14||(p&&p.more)?' …':''):p&&p.subs?h(p.subs.map(r=>'📁 '+r.n.trim()+' ('+r.files.length+(r.more?'+':'')+')').join(' · ')):''}</span></button>`}).join('')}</div>`;
 return head+`<div class="crg glz${z} glfg">${kids.map(f=>{const p=GLV.pv[f.id],T=p&&p.cover&&p.cover.length?p.cover:p&&p.files?p.files.filter(x=>x.thumbnailLink).slice(0,4):[];
  return `<button class="crt glfc${glNew(f)?' glnf':''}" data-a="${act}" data-t="${f.id}" aria-label="Open folder ${h(f.n)}"><div class="im gli glcv n${T.length}">${T.length?T.map(x=>`<img src="${h(x.thumbnailLink.replace(/=s\d+$/,'=s'+px))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'">`).join(''):'<span class="glk">📁</span>'}</div><div class="bd"><b title="${h(f.n)}">📁 ${h(f.n)}</b>${glNew(f)?'<i class="glnw glnwc">NEW</i>':''}<small>${glCnt(p)}</small></div></button>`}).join('')}</div>`}
function glFiles(L,tile,none){const v=glVw(),z=glSz();
 if(v==='list')return `<div class="gllf">${L.map(x=>`<button class="gllr glfr" data-a="glPv" data-id="${x.id}"><span class="glth">${x.thumbnailLink?`<img src="${h(x.thumbnailLink)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:(GDI[x.kind]||GDI.file)}</span><span class="gllt"><b>${h(x.name)}</b><small>${x.modifiedTime?new Date(x.modifiedTime).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):''}${x.size?' · '+gdSize(+x.size):''}${gdRes(x)}</small></span></button>`).join('')}${none}</div>`;
 const big=z==='l'?s=>s.replace(/(<img src="[^"]*?)=s\d+"/,'$1=s400"'):s=>s;
 return `<div class="crg glz${z}">${L.map(x=>big(tile(x))).join('')}${none}</div>`}
document.head.insertAdjacentHTML('beforeend',`<style>
.glnw{display:inline-block;font:700 10px Inter;font-style:normal;letter-spacing:.04em;background:#F97316;color:#fff;border-radius:6px;padding:2px 6px;vertical-align:middle}.crt.glnf{position:relative;outline:2px solid #F97316;outline-offset:-2px;box-shadow:0 0 0 4px rgba(249,115,22,.15)}.glnwc{position:absolute;top:8px;left:8px;z-index:2}.gllr .glnw{margin-left:6px}
.sheet .glpvb{display:flex;gap:8px;flex-wrap:wrap;align-items:stretch}.sheet .glpvb .btn{flex:1 1 0;min-width:120px;display:inline-flex!important;align-items:center;justify-content:center;text-align:center;margin:0!important;min-height:46px;height:46px;padding:0 12px;box-sizing:border-box;text-decoration:none;line-height:1.2;font:inherit;font-weight:700;font-size:15px}
.glvb{display:inline-flex;border:1px solid #D6DEEA;border-radius:10px;overflow:hidden;background:#fff;flex:none}.glvb button{border:0;background:none;padding:7px 12px;font:600 12.5px Inter;color:#24408E;cursor:pointer;white-space:nowrap}.glvb button+button{border-left:1px solid #D6DEEA}.glvb button.on{background:#24408E;color:#fff}.glvz button{padding:7px 11px;min-width:34px}
.crg.glzs{grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px}.crg.glzm{grid-template-columns:repeat(auto-fill,minmax(170px,1fr))}.crg.glzl{grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:14px}
.crg.glzs .crt .bd{padding:6px 8px}.crg.glzs .crt .bd b{font-size:12px}.crg.glzs .crt .bd small{font-size:10.5px}
html.mob #main[data-v="crl"] .crg.glzs,html.mob #main[data-v="crlt"] .crg.glzs{grid-template-columns:repeat(4,1fr);gap:6px}html.mob #main[data-v="crl"] .crg.glzm,html.mob #main[data-v="crlt"] .crg.glzm{grid-template-columns:repeat(3,1fr);gap:8px}html.mob #main[data-v="crl"] .crg.glzl,html.mob #main[data-v="crlt"] .crg.glzl{grid-template-columns:repeat(2,1fr);gap:10px}
.glfg{margin-bottom:6px}.glcv{display:grid!important;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:2px;align-items:stretch!important}.glcv img{position:static!important;width:100%;height:100%;min-height:0;object-fit:cover}.glcv.n1{grid-template-columns:1fr;grid-template-rows:1fr}.glcv.n2{grid-template-rows:1fr}.glcv.n3 img:first-child{grid-row:1/3}.glfc .bd b{color:#24408E}
.gllf{display:grid;gap:6px;margin-bottom:8px}.gllr{display:grid;grid-template-columns:minmax(200px,300px) minmax(0,1fr);gap:4px 14px;align-items:center;width:100%;text-align:left;border:1px solid var(--line);background:#fff;border-radius:10px;padding:9px 12px;font:inherit;cursor:pointer}.gllr:hover{background:#F8FAFC}.gllt{min-width:0}.gllt b{display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gllt small{display:block;font-size:11.5px;color:var(--mut)}.glln{font-size:12.5px;color:#475569;line-height:1.45}
.gllr.glfr{grid-template-columns:44px minmax(0,1fr)}.glth{width:44px;height:44px;border-radius:8px;background:#F1F5F9;overflow:hidden;display:grid;place-items:center;font-size:20px}.glth img{width:100%;height:100%;object-fit:cover}
@media(max-width:820px){.gllr{grid-template-columns:1fr}.gllr.glfr{grid-template-columns:44px minmax(0,1fr)}}
</style>`);

/* (31 Dec) Auto refresh: every 20 s, and when the tab gets focus, the open folder is checked against Google Drive.
   The screen is redrawn only when folders or files were added, removed, renamed or moved. Switch: "Auto on/off". */
const glAr=()=>{try{return localStorage.getItem('jdac_glar')!=='0'}catch(e){return true}};
A.glArT=()=>{try{localStorage.setItem('jdac_glar',glAr()?'0':'1')}catch(x){}render()};
A.glNow=()=>{glSync(true)};
let glSyB=0;
async function glSync(force){if(glSyB||S.v!=='crlt'||!gdOn()||(!force&&(document.hidden||!glAr())))return;
 if(document.querySelector('.sheet'))return;
 const cur=glCur(),id=cur&&cur.id,key=glKey(),e=GL.c[key];if(!id||id==='★'||(e&&e.busy))return;
 glSyB=1;let ch=false;
 try{const L=(await gdList(`'${id}' in parents and mimeType='${FOLDER}' and trashed=false`)).map(x=>({id:x.id,n:x.name,c:x.createdTime||''})).sort((a,b)=>(glNew(b)-glNew(a))||(glNew(a)?b.c.localeCompare(a.c):a.n.localeCompare(b.n)));
  const sig=l=>l.map(f=>f.id+'|'+f.n).join(','),old=(GL.sub[id]||{}).list||[];
  if(glCur().id===id&&sig(L)!==sig(old)){GL.sub[id]={list:L};ch=true}
  if(e&&!(S.glQ||'').trim()&&glKey()===key){const j=await gdApi('files?'+new URLSearchParams({q:key,fields:GDF,pageSize:String(GL_PG),orderBy:'modifiedTime desc',supportsAllDrives:'true',includeItemsFromAllDrives:'true'}));
   const got=(j.files||[]).map(x=>({...x,kind:gdKind(x.mimeType)})),fs=l=>l.map(x=>x.id+'|'+x.name+'|'+(x.modifiedTime||'')).join(',');
   if(fs(got)!==fs(e.files.slice(0,got.length))||(!j.nextPageToken&&e.files.length!==got.length)){GL.c[key]={files:got,tok:j.nextPageToken||'',done:!j.nextPageToken,busy:false,err:''};ch=true}}
  /* what sits inside each folder card: re-read quietly, swap in only when different */
  const kids=((GL.sub[id]||{}).list||[]).slice(0,60);
  for(let i=0;i<kids.length;i+=6){await Promise.all(kids.slice(i,i+6).map(async f=>{const p=GLV.pv[f.id];if(!p||p.busy||p.subs)return;
   try{const r=await gdApi('files?'+new URLSearchParams({q:`'${f.id}' in parents and trashed=false`,fields:'nextPageToken,files(id,name,mimeType,thumbnailLink)',pageSize:'100',orderBy:'folder,name',supportsAllDrives:'true',includeItemsFromAllDrives:'true'}));
    const F=r.files||[],fl=F.filter(x=>x.mimeType!==FOLDER),D=F.filter(x=>x.mimeType===FOLDER).length,k=l=>l.map(x=>x.id+x.name).join(',');
    if(k(fl)!==k(p.files||[])||D!==(p.dirs||0)){if(!fl.length&&D){delete GLV.pv[f.id]}else GLV.pv[f.id]={files:fl,dirs:D,more:!!r.nextPageToken};ch=true}}catch(x){}}))}
 }catch(x){}
 glSyB=0;if(ch&&S.v==='crlt'&&!document.querySelector('.sheet')){render();if(force)toast('Updated from Google Drive ✓')}else if(force)toast('Already up to date ✓')}
setInterval(()=>glSync(false),20000);
window.addEventListener('focus',()=>setTimeout(()=>glSync(false),400));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>glSync(false),400)});

/* (31 Dec) Search also finds FOLDERS by name: "govaa cookies" shows the folder "Govaa - Cookies", "khari" shows
   "Snack Ups - Khari". Every word typed must be in the folder name ("goa" also matches "govaa"). Looks in the
   company folders and the folders one level inside them. */
const glNorm=t=>String(t).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function glFolderHits(q){const T=glNorm(q).split(' ').filter(Boolean);if(!T.length)return '';
 const CO=glCo();CO.forEach(f=>{if(!GL.sub[f.id])setTimeout(()=>glSubs(f.id),0)});
 const seen=new Set(),H=[];const add=(f,par)=>{if(seen.has(f.id))return;const n=' '+glNorm(f.n)+' ';
  if(T.every(t=>n.includes(t)||(t==='goa'&&n.includes('govaa'))||(t.endsWith('s')&&t.length>3&&n.includes(t.slice(0,-1))))){seen.add(f.id);H.push({id:f.id,n:f.n,c:f.c||'',par})}};
 CO.forEach(f=>add(f,''));Object.keys(GL.sub).forEach(k=>((GL.sub[k]||{}).list||[]).forEach(f=>add(f,k)));
 GLV.hit={};H.forEach(f=>GLV.hit[f.id]=f);
 return H.length?glFolders({n:'your search “'+q+'”'},H.slice(0,40),'glHit'):''}
A.glHit=e=>{const f=(GLV.hit||{})[e.dataset.t];if(!f)return;const CO=glCo(),P=[{id:f.id,n:f.n}];let k=f.par,g=0;
 while(k&&g++<8){const c=CO.find(x=>x.id===k);if(c){P.unshift({id:c.id,n:c.n});k='';break}
  let up='',nm='Folder';Object.keys(GL.sub).some(pk=>{const m=((GL.sub[pk]||{}).list||[]).find(x=>x.id===k);if(m){up=pk;nm=m.n;return true}});P.unshift({id:k,n:nm});k=up}
 glGo([{id:'',n:'Company'},...P])};

/* (31 Dec) Google Drive section: "Find all 4K videos". Reads every video in the Drive with its real resolution
   from Google and lists the ones whose short side is 2160 or more. The list is kept on this device until re-run. */
const G4={run:0,n:0,list:null,low:0,unk:0,err:'',at:''};
try{const j=JSON.parse(localStorage.getItem('jdac_g4k')||'null');if(j&&j.list){G4.list=j.list;G4.low=j.low||0;G4.unk=j.unk||0;G4.at=j.at||'';G4.n=j.n||0}}catch(e){}
async function gd4kScan(){if(G4.run||!gdOn())return;G4.run=1;G4.n=0;G4.err='';const L=[];let low=0,unk=0,pt='';render();
 try{do{const j=await gdApi('files?'+new URLSearchParams({q:"mimeType contains 'video/' and trashed=false",fields:'nextPageToken,files(id,name,size,modifiedTime,webViewLink,videoMediaMetadata(width,height))',pageSize:'1000',supportsAllDrives:'true',includeItemsFromAllDrives:'true',...(pt?{pageToken:pt}:{})}));
   (j.files||[]).forEach(x=>{G4.n++;const v=x.videoMediaMetadata;if(!v||!v.width||!v.height){unk++;return}if(Math.min(v.width,v.height)>=2160)L.push({id:x.id,n:x.name,w:v.width,h:v.height,s:+x.size||0,d:(x.modifiedTime||'').slice(0,10),u:x.webViewLink||''});else low++});
   pt=j.nextPageToken||'';render()}while(pt);
  L.sort((a,b)=>b.d.localeCompare(a.d));G4.list=L;G4.low=low;G4.unk=unk;G4.at=new Date().toISOString();
  try{localStorage.setItem('jdac_g4k',JSON.stringify({list:L.slice(0,800),low,unk,at:G4.at,n:G4.n}))}catch(e){}}catch(e){G4.err=e.message}
 G4.run=0;render()}
A.gd4k=()=>gd4kScan();A.gd4kX=()=>{G4.open=!G4.open;render()};
function gd4kCard(){if(!gdOn()||!gdrOk())return '';const L=G4.list;
 return `<div class="card" style="margin:12px 0;border:1px solid #BFD3FB"><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><b>🎬 4K videos in the Drive</b><span class="sp"></span>${L?`<button class="lnk" data-a="gd4kX">${G4.open?'Hide list':'Show list'}</button>`:''}<button class="btn sec" data-a="gd4k" ${G4.run?'disabled':''}>${G4.run?'Checking… '+G4.n+' videos':L?'Check again':'Find all 4K videos'}</button></div>
  ${G4.err?`<div class="xs" style="color:#B42318;margin-top:6px">⚠ ${h(G4.err)}</div>`:''}
  ${L?`<div class="xs mut" style="margin-top:4px"><b style="color:#16794C">${L.length} video${L.length===1?'':'s'} in real 4K</b> · ${G4.low} below 4K · ${G4.unk} Google has not measured yet · ${G4.n} checked${G4.at?' · '+new Date(G4.at).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):''}</div>`:`<div class="xs mut" style="margin-top:4px">Checks the real resolution of every video (not the file name). 4K = 2160 pixels or more on the short side.</div>`}
  ${L&&G4.open?`<div style="max-height:340px;overflow:auto;margin-top:8px;border-top:1px solid var(--line)">${L.map(x=>`<div class="row" style="gap:8px;padding:6px 0;border-bottom:1px solid var(--line);flex-wrap:nowrap"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${h(x.n)}">${h(x.n)}</span><span class="xs mut" style="white-space:nowrap">${x.w}×${x.h} · ${gdSize(x.s)} · ${h(x.d)}</span><a class="lnk xs" href="${h(x.u||'#')}" target="_blank" rel="noopener">Open</a></div>`).join('')||'<div class="xs mut" style="padding:8px 0">No 4K video found.</div>'}</div>`:''}</div>`}
