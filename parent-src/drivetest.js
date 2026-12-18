/* ===== Creative Library (TEST) — Google Drive of design.jdac@gmail.com =====
   Test branch only. Only the people in CRL_WHO: Darshan sir, Himanshu, Swapnil, Om Parvate (Performance Marketing).
   Browser-only: Google sign-in gives a 1-hour access token; files go straight between the browser and Google Drive.
   Nothing is sent to the JDAC server. The Client ID (not secret) is kept in this browser. */
const CRL_WHO=['darshan','himanshu','swapnil','omparvate'];const crlOk=()=>CRL_WHO.includes(S.me);
const _tabsCT=tabsFor;tabsFor=function(who){let T=_tabsCT(who);if(crlOk()&&!T.some(x=>x[0]==='crlt')){const i=T.findIndex(x=>x[0]==='crl');T.splice(i>=0?i+1:T.length,0,['crlt','Creative Library (TEST)','pic'])}return T};
const _allowedCT=allowed;allowed=function(v){if(v==='crlt')return crlOk();return _allowedCT(v)};

const GD={acct:'design.jdac@gmail.com',tok:null,exp:0,tc:null,busy:'',err:'',path:[{id:'root',n:'My Drive'}],items:null,tree:null,q:'',up:[],gis:false};
const GDK='jdac-gd-cid',GDT='jdac-gd-tree';
const gdCid=()=>{try{return localStorage.getItem(GDK)||''}catch(e){return ''}};
try{const t=JSON.parse(localStorage.getItem(GDT)||'null');if(t&&t.f)GD.tree=t}catch(e){}
const gdOn=()=>!!GD.tok&&Date.now()<GD.exp-60000;
const FOLDER='application/vnd.google-apps.folder';
const gdSize=n=>!n?'':n>1e9?(n/1e9).toFixed(1)+' GB':n>1e6?(n/1e6).toFixed(1)+' MB':Math.max(1,Math.round(n/1e3))+' KB';
const gdKind=m=>m===FOLDER?'folder':/^image\//.test(m)?'image':/^video\//.test(m)?'video':/pdf/.test(m)?'pdf':/spreadsheet|excel|csv/.test(m)?'sheet':/document|word/.test(m)?'doc':/presentation|powerpoint/.test(m)?'slides':'file';
const GDI={folder:'📁',image:'🖼️',video:'🎬',pdf:'📄',sheet:'📊',doc:'📝',slides:'📽️',file:'📎'};

function gdLoadGis(){return new Promise((ok,no)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return ok();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>ok();s.onerror=()=>no(new Error('Could not load Google sign-in. Check the internet connection.'));document.head.appendChild(s)})}
async function gdConnect(){const cid=gdCid();if(!cid)return gdSetup();GD.err='';GD.busy='Opening Google sign-in…';render();
 try{await gdLoadGis();
  if(!GD.tc||GD.tc._cid!==cid){GD.tc=google.accounts.oauth2.initTokenClient({client_id:cid,scope:'https://www.googleapis.com/auth/drive',hint:GD.acct,prompt:'',callback:r=>{if(r.error){GD.err='Google sign-in was not completed ('+r.error+').';GD.busy='';render();return}GD.tok=r.access_token;GD.exp=Date.now()+(+r.expires_in||3600)*1000;GD.busy='';gdOpen(GD.path[GD.path.length-1].id,true)},error_callback:e=>{GD.err=e&&e.type==='popup_closed'?'Sign-in window was closed.':'Google sign-in failed: '+((e&&e.message)||(e&&e.type)||'unknown');GD.busy='';render()}});GD.tc._cid=cid}
  GD.tc.requestAccessToken({prompt:GD.tok?'':'consent'})}catch(e){GD.err=e.message;GD.busy='';render()}}
async function gdApi(path,opt={}){if(!gdOn())throw new Error('Google session ended — press Connect again.');
 const r=await fetch('https://www.googleapis.com/drive/v3/'+path,{...opt,headers:{Authorization:'Bearer '+GD.tok,...(opt.headers||{})}});
 if(r.status===401){GD.tok=null;throw new Error('Google session ended — press Connect again.')}
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error((j.error&&j.error.message)||('Google Drive error '+r.status));return j}
const GDF='nextPageToken,files(id,name,mimeType,size,modifiedTime,thumbnailLink,iconLink,webViewLink,webContentLink,parents)';
async function gdList(q){let out=[],pt='';do{const j=await gdApi('files?'+new URLSearchParams({q,fields:GDF,pageSize:'1000',orderBy:'folder,name',supportsAllDrives:'true',includeItemsFromAllDrives:'true',...(pt?{pageToken:pt}:{})}));out=out.concat(j.files||[]);pt=j.nextPageToken||''}while(pt);return out}
async function gdOpen(id,keep){GD.busy='Loading files…';GD.err='';if(!keep)GD.q='';render();
 try{GD.items=await gdList(`'${id}' in parents and trashed=false`)}catch(e){GD.err=e.message;GD.items=GD.items||[]}GD.busy='';render()}
async function gdSearch(){const q=(GD.q||'').trim().replace(/['\\]/g,'');if(!q)return gdOpen(GD.path[GD.path.length-1].id);GD.busy='Searching the whole Drive…';render();
 try{GD.items=await gdList(`name contains '${q}' and trashed=false`)}catch(e){GD.err=e.message}GD.busy='';render()}
/* Sync: walk every folder once and keep the folder tree (names + counts) in this browser */
async function gdSync(){if(!gdOn())return gdConnect();GD.busy='Syncing all folders… 0';GD.err='';render();
 try{const all=await gdList(`mimeType='${FOLDER}' and trashed=false and 'me' in owners`);GD.busy='Syncing all folders… '+all.length;render();
  const f={};all.forEach(x=>f[x.id]={id:x.id,n:x.name,p:(x.parents||[])[0]||'root'});
  GD.tree={f,at:new Date().toISOString(),n:all.length};try{localStorage.setItem(GDT,JSON.stringify(GD.tree))}catch(e){}
  toast(all.length+' folders synced')}catch(e){GD.err=e.message}GD.busy='';render()}
function gdTreeHtml(){const t=GD.tree;if(!t)return '';const kids={};Object.values(t.f).forEach(x=>(kids[x.p]=kids[x.p]||[]).push(x));Object.values(kids).forEach(L=>L.sort((a,b)=>a.n.localeCompare(b.n)));
 const cur=GD.path[GD.path.length-1].id,open=S.gdOpen||{};
 const node=(x,d)=>{const k=kids[x.id]||[],o=!!open[x.id];return `<div class="gdtn" style="padding-left:${d*14}px">${k.length?`<button class="gdtg" data-a="gdTg" data-id="${x.id}" aria-label="${o?'Close':'Open'}">${o?'▾':'▸'}</button>`:'<span class="gdtg"></span>'}<button class="gdtl ${cur===x.id?'on':''}" data-a="gdGo" data-id="${x.id}">📁 ${h(x.n)}${k.length?` <small>${k.length}</small>`:''}</button></div>${o?k.map(c=>node(c,d+1)).join(''):''}`};
 const roots=Object.values(t.f).filter(x=>!t.f[x.p]).sort((a,b)=>a.n.localeCompare(b.n));
 return `<div class="gdtree"><div class="gdth"><b>All folders</b><span class="xs mut">${t.n} · synced ${new Date(t.at).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</span></div><button class="gdtl ${cur==='root'?'on':''}" data-a="gdGo" data-id="root">🏠 My Drive</button>${roots.map(x=>node(x,0)).join('')}</div>`}
function gdPathTo(id){const t=GD.tree,P=[];let x=t&&t.f[id],g=0;while(x&&g++<40){P.unshift({id:x.id,n:x.n});x=t.f[x.p]}return [{id:'root',n:'My Drive'},...P]}
/* Upload: resumable upload with a progress bar (works for big videos) */
function gdUpload(files,toId){const pid=toId||GD.path[GD.path.length-1].id;[...files].forEach(file=>{const u={n:file.name,p:0,st:'up'};GD.up.push(u);render();
 fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true',{method:'POST',headers:{Authorization:'Bearer '+GD.tok,'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':file.type||'application/octet-stream','X-Upload-Content-Length':String(file.size)},body:JSON.stringify({name:file.name,parents:[pid]})})
 .then(r=>{if(!r.ok)throw new Error('Upload could not start ('+r.status+')');const loc=r.headers.get('Location');if(!loc)throw new Error('Upload could not start');
  return new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open('PUT',loc);x.setRequestHeader('Content-Type',file.type||'application/octet-stream');x.upload.onprogress=e=>{if(e.lengthComputable){u.p=Math.round(e.loaded/e.total*100);const el=document.querySelector(`[data-gdu="${GD.up.indexOf(u)}"]`);if(el)el.style.width=u.p+'%'}};x.onload=()=>x.status<300?ok():no(new Error('Upload failed ('+x.status+')'));x.onerror=()=>no(new Error('Upload failed — network'));x.send(file)})})
 .then(()=>{u.st='ok';u.p=100;toast('Uploaded '+file.name);GL.files=null;gdOpen(GD.path[GD.path.length-1].id,true)}).catch(e=>{u.st='err';u.e=e.message;render()})})}
function gdSetup(){sheet(`<h2>Connect Google Drive (TEST)</h2><p class="sm">Paste the <b>OAuth Client ID</b> from Google Cloud (account <b>${GD.acct}</b>). It ends with <code>.apps.googleusercontent.com</code>. It is not a password.</p>
 <label class="fl" for="gdcid">Client ID</label><input id="gdcid" value="${h(gdCid())}" placeholder="1234567890-abc...apps.googleusercontent.com">
 <button class="btn w" data-a="gdSaveCid" style="margin-top:10px">Save &amp; connect</button>
 <details style="margin-top:12px"><summary class="sm"><b>How to get the Client ID (one time, ~10 min)</b></summary><ol class="sm" style="padding-left:18px;line-height:1.6">
 <li>Open <b>console.cloud.google.com</b> signed in as <b>${GD.acct}</b> → create a project “JDAC Tracker”.</li>
 <li>APIs &amp; Services → Library → <b>Google Drive API</b> → Enable.</li>
 <li>OAuth consent screen → External → app name “JDAC Tracker”, your email → Save. Under <b>Test users</b> add <b>${GD.acct}</b>.</li>
 <li>Credentials → Create credentials → <b>OAuth client ID</b> → Web application. Under <b>Authorized JavaScript origins</b> add <code>https://jdaclogistics-web.github.io</code> → Create.</li>
 <li>Copy the <b>Client ID</b> and paste it above. Do not share the Client secret.</li></ol></details>`)}

/* ===== Library gallery built from the Drive itself =====
   Chips = Drive folder names (row 1: main folders, row 2: sub-folders of the picked one).
   Cards = the Drive files, only linked (Google thumbnail + Open / Download / Copy link). Nothing is copied anywhere. */
const GL={files:null,folders:null,busy:false,err:'',at:''};const GL_MAX=120;
async function glLoad(){if(GL.busy||!gdOn())return;GL.busy=true;GL.err='';render();
 try{const [fo,fi]=await Promise.all([gdList(`mimeType='${FOLDER}' and trashed=false and 'me' in owners`),gdList(`mimeType!='${FOLDER}' and trashed=false and 'me' in owners`)]);
  const f={};fo.forEach(x=>f[x.id]={id:x.id,n:x.name,p:(x.parents||[])[0]||'root'});GL.folders=f;
  GD.tree={f,at:new Date().toISOString(),n:fo.length};try{localStorage.setItem(GDT,JSON.stringify(GD.tree))}catch(e){}
  const chain=id=>{const c=[];let x=f[id],g=0;while(x&&g++<40){c.unshift(x.id);x=f[x.p]}return c};
  GL.files=fi.map(x=>{const c=chain((x.parents||[])[0]);return {...x,top:c[0]||'',sub:c[1]||'',kind:gdKind(x.mimeType)}}).sort((a,b)=>String(b.modifiedTime||'').localeCompare(String(a.modifiedTime||'')));
  GL.at=new Date().toISOString()}catch(e){GL.err=e.message;GL.files=GL.files||[]}GL.busy=false;render()}
const glN=id=>(GL.folders&&GL.folders[id]||{}).n||'';
const GLK=[['','All files'],['image','Photos'],['video','Videos'],['pdf','PDF'],['other','Other']];
function glView(on){
 if(!on)return `<div class="card note" style="margin:4px 0 18px">Connect Google Drive above to see the library. The filters are your Drive folder names, and every card is a link to the file in Drive (nothing is copied).</div>`;
 if(GL.files===null)return `<div class="card note" style="margin:4px 0 18px">${GL.err?'⚠ '+h(GL.err):'Loading the Drive library…'}</div>`;
 const errB=GL.err?`<div class="gderr" style="margin:0 0 10px">⚠ ${h(GL.err)} · press ⟳ to try again</div>`:'';
 const F=GL.files,f=GL.folders||{},q=(S.glQ||'').trim().toLowerCase(),top=S.glT||'',sub=S.glS||'',ki=S.glK||'';
 const tops=[...new Set(F.map(x=>x.top).filter(Boolean))].sort((a,b)=>glN(a).localeCompare(glN(b)));
 const loose=F.filter(x=>!x.top).length;
 let L=F;if(top==='~')L=L.filter(x=>!x.top);else if(top)L=L.filter(x=>x.top===top);
 const subs=top&&top!=='~'?[...new Set(L.map(x=>x.sub).filter(Boolean))].sort((a,b)=>glN(a).localeCompare(glN(b))):[];
 const inTop=L.length,direct=top&&top!=='~'?L.filter(x=>!x.sub).length:0;
 if(sub==='~')L=L.filter(x=>!x.sub);else if(sub&&subs.includes(sub))L=L.filter(x=>x.sub===sub);
 const L0=L;if(ki)L=L.filter(x=>ki==='other'?!['image','video','pdf'].includes(x.kind):x.kind===ki);
 if(q)L=L.filter(x=>[x.name,glN(x.top),glN(x.sub)].join(' ').toLowerCase().includes(q));
 const cnt=(id,k)=>F.filter(x=>x[k]===id).length;
 const r1=chips([['','All',F.length],...tops.map(t=>[t,glN(t),cnt(t,'top')]),...(loose?[['~','Not in a folder',loose]]:[])],top,'glT');
 const r2=subs.length?chips([['','All in '+glN(top),inTop],...subs.map(t=>[t,glN(t),cnt(t,'sub')]),...(direct?[['~','Loose in '+glN(top),direct]]:[])],subs.includes(sub)||sub==='~'?sub:'','glS'):'';
 const r3=chips(GLK.map(([k,n])=>[k,n,k?L0.filter(x=>k==='other'?!['image','video','pdf'].includes(x.kind):x.kind===k).length||'':L0.length]),ki,'glK');
 const tile=x=>`<button class="crt" data-a="glPv" data-id="${x.id}" aria-label="${h(x.name)}"><div class="im gli">${x.thumbnailLink?`<img src="${h(x.thumbnailLink)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<span class="glk">${GDI[x.kind]||GDI.file}</span>${x.kind==='video'?`<em>${ic('play')}</em>`:''}</div><div class="bd"><b>${h(x.name)}</b><small>${h(glN(x.sub)||glN(x.top)||'My Drive')}${x.modifiedTime?' · '+new Date(x.modifiedTime).toLocaleDateString('en-IN',{month:'short',year:'numeric'}):''}</small></div></button>`;
 const more=L.length>(S.glMax||GL_MAX);
 return `<div style="margin:4px 0 22px">${errB}<div class="row" style="gap:8px;margin:0 0 10px"><div class="search" style="flex:1;min-width:220px;margin:0"><span aria-hidden="true">${ic('search')}</span><label class="sr" for="glq">Search the Drive library</label><input id="glq" value="${h(S.glQ||'')}" placeholder="Search file or folder name…"></div><label class="btn" style="cursor:pointer">${ic('up')}Add creatives<input type="file" multiple data-ch="glUp" hidden></label><button class="btn sec" data-a="glRe" title="Load the Drive again">⟳</button></div>
 ${r1}${r2?`<div style="margin-top:8px">${r2}</div>`:''}
 <div class="row" style="margin:10px 0 12px;gap:8px">${r3}<span class="sp"></span><span class="xs mut">${L.length} file${L.length===1?'':'s'}${GL.busy?' · refreshing…':''}</span></div>
 <div class="crg">${L.slice(0,S.glMax||GL_MAX).map(tile).join('')||`<div style="grid-column:1/-1">${empty('No files here',q?'Nothing matches “'+h(S.glQ)+'”':'This folder has no files yet. Use “Add creatives”.')}</div>`}</div>
 ${more?`<button class="btn sec w" style="margin-top:12px" data-a="glMore">Show more (${L.length-(S.glMax||GL_MAX)} left)</button>`:''}</div>`}
A.glT=e=>{S.glT=e.dataset.t;S.glS='';S.glMax=0;render()};A.glS=e=>{S.glS=e.dataset.t;S.glMax=0;render()};A.glK=e=>{S.glK=e.dataset.t;S.glMax=0;render()};
A.glMore=()=>{S.glMax=(S.glMax||GL_MAX)+GL_MAX;render()};A.glRe=()=>{GL.files=null;glLoad()};
A.glPv=e=>{const x=(GL.files||[]).find(r=>r.id===e.dataset.id);if(!x)return;const big=x.thumbnailLink?x.thumbnailLink.replace(/=s\d+$/,'=s1600'):'';
 const where=[glN(x.top),glN(x.sub)].filter(Boolean).join(' / ')||'My Drive',dl=x.webContentLink||('https://drive.google.com/uc?export=download&id='+x.id);
 sheet(`<h2 style="word-break:break-word">${h(x.name)}</h2><p class="xs mut">📁 ${h(where)}${x.size?' · '+gdSize(+x.size):''}${x.modifiedTime?' · '+fmt(x.modifiedTime.slice(0,10)):''}</p>
 ${big?`<img src="${h(big)}" alt="" referrerpolicy="no-referrer" style="width:100%;max-height:60vh;object-fit:contain;border-radius:12px;background:#F1F5F9;margin:8px 0">`:`<div class="note" style="text-align:center;font-size:40px;margin:8px 0">${GDI[x.kind]||GDI.file}</div>`}
 <div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn" href="${h(x.webViewLink||'#')}" target="_blank" rel="noopener">Open in Drive</a>${x.kind==='folder'?'':`<a class="btn sec" href="${h(dl)}" target="_blank" rel="noopener">Download</a>`}<button class="btn sec" data-a="gdCopy" data-u="${h(x.webViewLink||'')}">Copy link</button></div>
 <p class="xs mut" style="margin-top:10px">This opens the file in Google Drive. Nothing is copied to the tracker.</p>`)};
document.addEventListener('input',e=>{if(e.target.id!=='glq')return;S.glQ=e.target.value;S.glMax=0;const p=e.target.selectionStart;render();const i=document.getElementById('glq');if(i){i.focus();try{i.setSelectionRange(p,p)}catch(x){}}});
document.addEventListener('change',ev=>{const t=ev.target;if(!t||t.dataset.ch!=='glUp'||!t.files||!t.files.length)return;if(!gdOn())return gdConnect();
 const to=(S.glS&&S.glS!=='~')?S.glS:(S.glT&&S.glT!=='~')?S.glT:'root';toast('Uploading to '+(glN(to)||'My Drive')+'…');gdUpload(t.files,to);t.value=''});
V.crlt=()=>{const cid=gdCid(),on=gdOn(),cur=GD.path[GD.path.length-1];
 if(on&&GD.items===null&&!GD.busy)setTimeout(()=>gdOpen(cur.id,true),0);
 if(on&&GL.files===null&&!GL.busy&&!GL.err)setTimeout(glLoad,0);
 const head=page('Creative Library (TEST)','Google Drive of '+GD.acct+' · only Darshan sir, Himanshu, Swapnil and Om see this test section');
 const bar=`<div class="card gdbar"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><span style="font-size:24px">🧪</span><div style="flex:1;min-width:220px"><b>Google Drive (Beta)</b> ${on?'<span class="gdok">● Connected</span>':'<span class="gdno">● Not connected</span>'}<div class="xs mut">${GD.acct}${cid?'':' · Client ID not set yet'}</div></div>
 ${on?`<button class="btn sec" data-a="gdSync">⟳ Sync all folders</button><label class="btn" style="cursor:pointer">⬆ Upload here<input type="file" multiple data-ch="gdUp" hidden></label>`:`<button class="btn" data-a="gdConn">${cid?'Connect Google Drive':'Set up Google Drive'}</button>`}<button class="lnk xs" data-a="gdSet">Settings</button></div>
 ${GD.err?`<div class="gderr">⚠ ${h(GD.err)}</div>`:''}${GD.busy?`<div class="gdbusy"><i></i>${h(GD.busy)}</div>`:''}
 ${GD.up.length?`<div class="gdups">${GD.up.map((u,i)=>`<div class="gdu"><span>${h(u.n)}</span><div class="gdpb"><i data-gdu="${i}" style="width:${u.p}%;${u.st==='err'?'background:#DC2626':u.st==='ok'?'background:#1F9D55':''}"></i></div><small>${u.st==='ok'?'Done':u.st==='err'?h(u.e||'Failed'):u.p+'%'}</small></div>`).join('')}<button class="lnk xs" data-a="gdUpClr">Clear</button></div>`:''}</div>`;
 if(!on)return head+bar+glView(false)+(GD.tree?`<div class="gdwrap">${gdTreeHtml()}<div class="gdmain"><div class="note">Connect to open files. The folder list above was synced earlier.</div></div></div>`:'')+`<div class="note" style="margin-top:12px">Everything here talks straight to Google Drive from your browser. Nothing is copied to the JDAC server, and other staff can't see this section.</div>`;
 const L=GD.items||[],F=L.filter(x=>x.mimeType===FOLDER),Fi=L.filter(x=>x.mimeType!==FOLDER);
 const crumbs=`<div class="gdcr">${GD.path.map((p,i)=>i===GD.path.length-1?`<b>${h(p.n)}</b>`:`<button class="lnk" data-a="gdCr" data-i="${i}">${h(p.n)}</button> <span class="mut">/</span> `).join('')}</div>`;
 const srch=`<div class="row" style="gap:8px;margin:10px 0"><input class="gdq" placeholder="Search the whole Drive by file name" value="${h(GD.q)}" data-ch="gdQ" aria-label="Search Drive"><button class="btn sec" data-a="gdFind">Search</button>${GD.q?`<button class="lnk" data-a="gdClr">Clear</button>`:''}</div>`;
 const card=x=>{const k=gdKind(x.mimeType);return k==='folder'?`<button class="gdf" data-a="gdIn" data-id="${x.id}" data-n="${h(x.name)}">📁<span>${h(x.name)}</span></button>`:
  `<div class="gdc"><a href="${h(x.webViewLink||'#')}" target="_blank" rel="noopener" class="gdth2">${x.thumbnailLink?`<img src="${h(x.thumbnailLink)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<span class="gdk">${GDI[k]}</span>${k==='video'?'<span class="gdplay">▶</span>':''}</a><div class="gdcb"><b title="${h(x.name)}">${h(x.name)}</b><small>${gdSize(+x.size)}${x.modifiedTime?' · '+fmt(x.modifiedTime.slice(0,10)):''}</small><div class="row" style="gap:10px"><a class="lnk xs" href="${h(x.webViewLink||'#')}" target="_blank" rel="noopener">Open</a><button class="lnk xs" data-a="gdCopy" data-u="${h(x.webViewLink||'')}">Copy link</button></div></div></div>`};
 const body=GD.items===null?'<div class="note">Loading…</div>':!L.length?`<div class="note">${GD.q?'No file matches “'+h(GD.q)+'”.':'This folder is empty. Use “Upload here” to add files.'}</div>`:
  `${F.length?`<div class="gdsec">Folders · ${F.length}</div><div class="gdfs">${F.map(card).join('')}</div>`:''}${Fi.length?`<div class="gdsec">Files · ${Fi.length}</div><div class="gdgrid">${Fi.map(card).join('')}</div>`:''}`;
 return head+bar+glView(true)+`<h3 style="margin:6px 0 0">Browse folders</h3><div class="gdwrap ${GD.tree?'':'one'}">${gdTreeHtml()}<div class="gdmain" data-gddrop="1">${crumbs}${srch}${body}</div></div>`};

A.gdConn=()=>gdConnect();A.gdSet=()=>gdSetup();A.gdSync=()=>gdSync();A.gdUpClr=()=>{GD.up=GD.up.filter(u=>u.st==='up');render()};
A.gdSaveCid=()=>{const v=val('gdcid').trim();if(!/\.apps\.googleusercontent\.com$/.test(v))return toast('That does not look like a Client ID (should end with .apps.googleusercontent.com)');try{localStorage.setItem(GDK,v)}catch(e){}GD.tc=null;closeM();gdConnect()};
A.gdIn=e=>{GD.path.push({id:e.dataset.id,n:e.dataset.n});GD.q='';gdOpen(e.dataset.id)};
A.gdCr=e=>{GD.path=GD.path.slice(0,+e.dataset.i+1);gdOpen(GD.path[GD.path.length-1].id)};
A.gdGo=e=>{const id=e.dataset.id;GD.path=id==='root'?[{id:'root',n:'My Drive'}]:gdPathTo(id);S.gdOpen=S.gdOpen||{};S.gdOpen[id]=true;if(gdOn())gdOpen(id);else render()};
A.gdTg=e=>{S.gdOpen=S.gdOpen||{};S.gdOpen[e.dataset.id]=!S.gdOpen[e.dataset.id];render()};
A.gdFind=()=>{const i=document.querySelector('.gdq');GD.q=i?i.value:'';gdSearch()};A.gdClr=()=>{GD.q='';gdOpen(GD.path[GD.path.length-1].id)};
A.gdCopy=async e=>{try{await navigator.clipboard.writeText(e.dataset.u);toast('Link copied')}catch(x){sheet(`<h2>Link</h2><textarea rows="3" style="width:100%">${h(e.dataset.u)}</textarea>`)}};
document.addEventListener('change',ev=>{const t=ev.target;if(!t||!t.dataset)return;if(t.dataset.ch==='gdUp'&&t.files&&t.files.length){if(!gdOn())return gdConnect();gdUpload(t.files);t.value=''}});
document.addEventListener('keydown',ev=>{const t=ev.target;if(ev.key==='Enter'&&t&&t.classList&&t.classList.contains('gdq')){ev.preventDefault();A.gdFind()}});
['dragover','drop'].forEach(n=>document.addEventListener(n,ev=>{const m=ev.target&&ev.target.closest&&ev.target.closest('[data-gddrop]');if(!m||S.v!=='crlt')return;ev.preventDefault();if(n==='drop'&&ev.dataTransfer&&ev.dataTransfer.files.length){if(!gdOn())return gdConnect();gdUpload(ev.dataTransfer.files)}}));
document.head.insertAdjacentHTML('beforeend',`<style>
.gdbar{border:1.5px dashed #DC2626;background:#FFF9F9}.gdok{color:#1F9D55;font-size:12px;font-weight:700;margin-left:6px}.gdno{color:#98A2B3;font-size:12px;font-weight:700;margin-left:6px}
.gderr{margin-top:10px;background:#FDECEC;color:#9B1C1C;border-radius:8px;padding:8px 12px;font-size:13px}.gdbusy{margin-top:10px;font-size:13px;color:#1E3A6E;display:flex;gap:8px;align-items:center}.gdbusy i{width:14px;height:14px;border:2px solid #C7D2FE;border-top-color:#2F6BE0;border-radius:50%;animation:gdsp .8s linear infinite}@keyframes gdsp{to{transform:rotate(360deg)}}
.gdups{margin-top:10px;display:grid;gap:6px}.gdu{display:grid;grid-template-columns:minmax(0,1fr) 160px 90px;gap:10px;align-items:center;font-size:12.5px}.gdu span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gdpb{height:6px;background:#E5E7EB;border-radius:99px;overflow:hidden}.gdpb i{display:block;height:100%;background:#2F6BE0;transition:width .2s}
.gdwrap{display:grid;grid-template-columns:260px 1fr;gap:14px;margin-top:14px;align-items:start}.gdwrap.one{grid-template-columns:1fr}
.gdtree{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px;max-height:calc(100vh - 260px);overflow:auto;position:sticky;top:10px}.gdth{display:flex;flex-direction:column;margin-bottom:6px}
.gdtn{display:flex;align-items:center}.gdtg{width:18px;border:0;background:none;color:#64748B;cursor:pointer;font-size:12px;flex:none}.gdtl{flex:1;min-width:0;text-align:left;border:0;background:none;padding:5px 6px;border-radius:6px;font:500 13px Inter;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;width:100%}.gdtl:hover{background:#F1F5F9}.gdtl.on{background:#E0E7FF;color:#1E3A8A;font-weight:700}.gdtl small{color:#94A3B8}
.gdmain{background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px;min-height:300px}.gdcr{font-size:14px}.gdq{flex:1;margin:0!important}
.gdsec{font:700 12px Inter;color:#64748B;text-transform:uppercase;letter-spacing:.04em;margin:12px 0 8px}.gdfs{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}
.gdf{display:flex;gap:8px;align-items:center;border:1px solid var(--line);background:#F8FAFC;border-radius:10px;padding:10px 12px;font:600 13px Inter;cursor:pointer;text-align:left;min-width:0}.gdf span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gdf:hover{border-color:#2F6BE0;background:#EEF4FF}
.gdgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px}.gdc{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:#fff}.gdth2{position:relative;display:block;aspect-ratio:4/3;background:#F1F5F9}.gdth2 img{width:100%;height:100%;object-fit:cover;position:relative;z-index:1}.gdk{position:absolute;inset:0;display:grid;place-items:center;font-size:34px}.gdplay{position:absolute;z-index:2;right:8px;top:8px;background:rgba(0,0,0,.55);color:#fff;border-radius:50%;width:26px;height:26px;display:grid;place-items:center;font-size:11px}
.gdcb{padding:8px 10px}.gdcb b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gdcb small{color:#64748B;font-size:11.5px}
/* gallery cards */
.gli{background:#F1F5F9!important;padding:0!important;overflow:hidden}.gli img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1}.gli .glk{position:absolute;inset:0;display:grid;place-items:center;font-size:34px}.gli em{z-index:2}
@media(max-width:820px){.gdwrap{grid-template-columns:1fr}.gdtree{position:static;max-height:260px}.gdu{grid-template-columns:1fr 90px}.gdu small{display:none}}
</style>`);
