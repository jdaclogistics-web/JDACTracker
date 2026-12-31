/* ===== Creative Library (TEST) — Google Drive of design.jdac@gmail.com =====
   Test branch only. Only the people in CRL_WHO: Darshan sir, Himanshu, Swapnil, Om Parvate (Performance Marketing).
   Browser-only: Google sign-in gives a 1-hour access token; files go straight between the browser and Google Drive.
   Nothing is sent to the JDAC server. The Client ID (not secret) is kept in this browser. */
const CRL_WHO=['darshan','himanshu']/* 31 Dec: only Darshan sir + Himanshu for now; add 'swapnil','omparvate' back later */;const crlOk=()=>CRL_WHO.includes(S.me);
/* (26 Dec) separate "Google Drive" section (connection, sync, folder browser, uploads) only for Darshan Soni */
const gdrOk=()=>S.me==='darshan';
const _tabsCT=tabsFor;tabsFor=function(who){let T=_tabsCT(who);if(crlOk()&&!T.some(x=>x[0]==='crlt')){const i=T.findIndex(x=>x[0]==='crl');T.splice(i>=0?i+1:T.length,0,['crlt','Creative Library (TEST)','pic'])}if(gdrOk()&&!T.some(x=>x[0]==='gdrv')){const i=T.findIndex(x=>x[0]==='crlt');T.splice(i>=0?i+1:T.length,0,['gdrv','Google Drive','folder'])}return T};
const _allowedCT=allowed;allowed=function(v){if(v==='crlt')return crlOk();if(v==='gdrv')return gdrOk();return _allowedCT(v)};

const GD={acct:'design.jdac@gmail.com',tok:null,exp:0,tc:null,busy:'',err:'',path:[{id:'root',n:'My Drive'}],items:null,tree:null,q:'',up:[],gis:false};
const GDK='jdac-gd-cid',GDT='jdac-gd-tree';
try{const t=JSON.parse(localStorage.getItem(GDT)||'null');if(t&&t.f)GD.tree=t}catch(e){}
const gdOn=()=>!!GD.tok&&Date.now()<GD.exp-60000;
const FOLDER='application/vnd.google-apps.folder';
const gdSize=n=>!n?'':n>1e9?(n/1e9).toFixed(1)+' GB':n>1e6?(n/1e6).toFixed(1)+' MB':Math.max(1,Math.round(n/1e3))+' KB';
const gdKind=m=>m===FOLDER?'folder':/^image\//.test(m)?'image':/^video\//.test(m)?'video':/pdf/.test(m)?'pdf':/spreadsheet|excel|csv/.test(m)?'sheet':/document|word/.test(m)?'doc':/presentation|powerpoint/.test(m)?'slides':'file';
const GDI={folder:'📁',image:'🖼️',video:'🎬',pdf:'📄',sheet:'📊',doc:'📝',slides:'📽️',file:'📎'};

/* Sign-in (21 Dec): no Google sign-in in the browser any more. Darshan sir connects design.jdac@gmail.com ONCE on the
   tracker server; after that the server hands each allowed login (sir, Himanshu, Swapnil, Om) a fresh 1-hour Drive
   access token. The long-lived permission (refresh token) stays on the server and never reaches a browser. */
GD.srv=null;
async function gdStatus(force){if(GD.srv&&!force)return GD.srv;try{GD.srv=await lapi('GET','/api/gdrive/status')}catch(e){GD.srv={err:e.message}}return GD.srv}
let gdTokP=null;
function gdEnsure(){if(gdOn())return Promise.resolve(true);if(gdTokP)return gdTokP;
 gdTokP=(async()=>{const st=await gdStatus();if(!st.connected)return false;
  try{const t=await lapi('GET','/api/gdrive/token');GD.tok=t.access_token;GD.exp=Date.now()+(+t.expires_in||3600)*1000;GD.err='';return true}
  catch(e){GD.err=e.message;await gdStatus(true);return false}})().finally(()=>{gdTokP=null});return gdTokP}
async function gdAuto(){if(gdOn())return;const ok=await gdEnsure();if(ok){GD.items=null;render()}}
async function gdConnect(){GD.err='';GD.busy='Checking the Drive connection…';render();
 const st=await gdStatus(true);GD.busy='';
 if(st.err){GD.err=st.err;return render()}
 if(st.connected){await gdAuto();return render()}
 if(!st.can_connect){GD.err='Google Drive is not connected yet — Darshan sir connects it once, then it works here without any Google sign-in.';return render()}
 if(!st.client_id)return gdSetup();
 if(!st.secret_ready){GD.err='The tracker server does not have the Google Client Secret yet (GitHub secret GOOGLE_CLIENT_SECRET). Add it, wait 2 minutes, then press Connect.';return render()}
 try{GD.busy='Opening Google…';render();const r=await lapi('POST','/api/gdrive/connect');
  const w=window.open(r.url,'gdconnect','width=520,height=680');if(!w){location.href=r.url;return}
  GD.busy='Finish in the Google window: pick '+GD.acct+' and press Allow…';render();
  let n=0;const t=setInterval(async()=>{n++;const s2=await gdStatus(true);if(s2.connected||n>90){clearInterval(t);GD.busy='';if(s2.connected){toast('Google Drive connected');await gdAuto()}render()}},2000)}
 catch(e){GD.busy='';GD.err=e.message;render()}}
window.addEventListener('message',e=>{if(e.data==='gdrive-connected')gdStatus(true).then(()=>gdAuto())});
async function gdApi(path,opt={},again){if(!gdOn()&&!(await gdEnsure()))throw new Error('Google Drive is not connected — press Connect.');
 const r=await fetch('https://www.googleapis.com/drive/v3/'+path,{...opt,headers:{Authorization:'Bearer '+GD.tok,...(opt.headers||{})}});
 if(r.status===401){GD.tok=null;if(!again)return gdApi(path,opt,true);throw new Error('Google Drive access was refused — Darshan sir may need to connect again.')}
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error((j.error&&j.error.message)||('Google Drive error '+r.status));return j}
/* (31 Dec) video quality from Google Drive: 4K = short side 2160 or more */
const gdRes=x=>{const v=x&&x.videoMediaMetadata;if(!v||!v.width||!v.height)return '';const m=Math.min(v.width,v.height);return ' · '+v.width+'×'+v.height+' '+(m>=2160?'4K ✓':m>=1440?'2K':m>=1080?'Full HD (not 4K)':m>=720?'HD (not 4K)':'low (not 4K)')};
const GDF='nextPageToken,files(id,name,mimeType,size,modifiedTime,createdTime,videoMediaMetadata(width,height),thumbnailLink,iconLink,webViewLink,webContentLink,parents)';
async function gdList(q){let out=[],pt='';do{const j=await gdApi('files?'+new URLSearchParams({q,fields:GDF,pageSize:'1000',orderBy:'folder,name',supportsAllDrives:'true',includeItemsFromAllDrives:'true',...(pt?{pageToken:pt}:{})}));out=out.concat(j.files||[]);pt=j.nextPageToken||''}while(pt);return out}
async function gdOpen(id,keep){S.gdMax=0;GD.busy='Loading files…';GD.err='';if(!keep)GD.q='';render();
 try{GD.items=await gdList(`'${id}' in parents and trashed=false`)}catch(e){GD.err=e.message;GD.items=GD.items||[]}GD.busy='';render()}
async function gdSearch(){const q=(GD.q||'').trim().replace(/['\\]/g,'');if(!q)return gdOpen(GD.path[GD.path.length-1].id);GD.busy='Searching the whole Drive…';render();
 try{GD.items=await gdList(`name contains '${q}' and trashed=false`)}catch(e){GD.err=e.message}GD.busy='';render()}
/* Sync: walk every folder once and keep the folder tree (names + counts) in this browser */
async function gdSync(){if(!gdOn()&&!(await gdEnsure()))return gdConnect();GD.busy='Syncing all folders… 0';GD.err='';render();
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
/* Upload: resumable upload with a progress bar (works for big videos). Queue: 3 files at a time.
   Drag & drop or pick FILES or whole FOLDERS; dropped folders are re-created in Drive with the same names inside the target folder. */
const GDQ=[];let gdRun=0;
function gdPump(){while(gdRun<3&&GDQ.length){const t=GDQ.shift();gdRun++;gdPut(t.file,t.pid,t.u).finally(()=>{gdRun--;if(!GDQ.length&&!gdRun)gdUpDone();gdPump()})}}
function gdUpDone(){Object.keys(GL.c).forEach(k=>delete GL.c[k]);Object.keys(GL.sub).forEach(k=>delete GL.sub[k]);gdOpen(GD.path[GD.path.length-1].id,true)}
function gdPut(file,pid,u){u.st='up';return gdEnsure().then(()=>fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true',{method:'POST',headers:{Authorization:'Bearer '+GD.tok,'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':file.type||'application/octet-stream','X-Upload-Content-Length':String(file.size)},body:JSON.stringify({name:file.name,parents:[pid]})}))
 .then(r=>{if(!r.ok)throw new Error('Upload could not start ('+r.status+')');const loc=r.headers.get('Location');if(!loc)throw new Error('Upload could not start');
  return new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open('PUT',loc);x.setRequestHeader('Content-Type',file.type||'application/octet-stream');x.upload.onprogress=e=>{if(e.lengthComputable){u.p=Math.round(e.loaded/e.total*100);const el=document.querySelector(`[data-gdu="${GD.up.indexOf(u)}"]`);if(el)el.style.width=u.p+'%'}};x.onload=()=>x.status<300?ok():no(new Error('Upload failed ('+x.status+')'));x.onerror=()=>no(new Error('Upload failed — network'));x.send(file)})})
 .then(()=>{u.st='ok';u.p=100;render()}).catch(e=>{u.st='err';u.e=e.message;render()})}
/* items: [{file, dirs:['Folder','Sub']}] → upload under toId, creating the folders first */
async function gdUploadTree(items,toId){if(!gdOn()&&!(await gdEnsure()))return gdConnect();if(!items.length)return toast('Nothing to upload');
 const made={},folderOf=async dirs=>{let pid=toId,key='';for(const d of dirs){key+='/'+d;if(!made[key]){const r=await fetch('https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&fields=id',{method:'POST',headers:{Authorization:'Bearer '+GD.tok,'Content-Type':'application/json'},body:JSON.stringify({name:d,mimeType:FOLDER,parents:[pid]})});const j=await r.json().catch(()=>({}));if(!r.ok||!j.id)throw new Error('Could not create folder “'+d+'”');made[key]=j.id}pid=made[key]}return pid};
 const nf=new Set(items.filter(x=>x.dirs.length).map(x=>x.dirs[0])).size;toast('Uploading '+items.length+' file'+(items.length===1?'':'s')+(nf?' in '+nf+' folder'+(nf===1?'':'s'):''));
 for(const it of items){const u={n:(it.dirs.length?it.dirs.join('/')+'/':'')+it.file.name,p:0,st:'wait'};GD.up.push(u);
  try{const pid=await folderOf(it.dirs);GDQ.push({file:it.file,pid,u});gdPump()}catch(e){u.st='err';u.e=e.message}}render()}
function gdUpload(files,toId){gdUploadTree([...files].map(f=>({file:f,dirs:[]})),toId||GD.path[GD.path.length-1].id)}
/* read dropped files AND folders (Chrome/Edge/Safari/Firefox: webkitGetAsEntry) */
function gdReadDrop(dt){const ents=[...(dt.items||[])].map(i=>i.webkitGetAsEntry&&i.webkitGetAsEntry()).filter(Boolean);
 if(!ents.length)return Promise.resolve([...(dt.files||[])].map(f=>({file:f,dirs:[]})));
 const out=[];const walk=(e,dirs)=>new Promise(ok=>{if(e.isFile)e.file(f=>{out.push({file:f,dirs});ok()},()=>ok());else if(e.isDirectory){const rd=e.createReader(),all=[];const more=()=>rd.readEntries(b=>{if(b.length){all.push(...b);more()}else Promise.all(all.map(c=>walk(c,[...dirs,e.name]))).then(ok)},()=>ok());more()}else ok()});
 return Promise.all(ents.map(e=>walk(e,[]))).then(()=>out)}
const gdFromPicker=fl=>[...fl].map(f=>{const parts=(f.webkitRelativePath||'').split('/').filter(Boolean);return {file:f,dirs:parts.slice(0,-1)}});
function gdSetup(){const st=GD.srv||{};if(!st.can_connect)return toast('Only Darshan sir can change the Drive connection');sheet(`<h2>Google Drive connection</h2><p class="sm">Account <b>${GD.acct}</b> · ${st.connected?'<b style="color:#1F9D55">Connected</b>'+(st.email?' as '+h(st.email):''):'not connected'}. Connect once here; Himanshu, Swapnil and Om then use it with their tracker login only.</p>
 <label class="fl" for="gdcid">OAuth Client ID (Google Cloud → Clients → JDAC Tracker Drive)</label><input id="gdcid" value="${h(st.client_id||'')}" placeholder="1234567890-abc...apps.googleusercontent.com">
 <button class="btn w" data-a="gdSaveCid" style="margin-top:10px">Save &amp; connect</button>
 ${st.connected?'<button class="btn sec w" data-a="gdDisc" style="margin-top:8px">Disconnect Google Drive</button>':''}
 <p class="xs mut" style="margin-top:10px">The Client ID is not a password. The Client Secret goes only into GitHub → Settings → Secrets → Actions as <code>GOOGLE_CLIENT_SECRET</code> (never here).${st.secret_ready?' ✓ The server has it.':' The server does not have it yet.'}</p>`)}

/* ===== Library gallery built from the Drive itself — LAZY: one folder at a time, one page at a time =====
   Chips = Drive folder names (main folders, then the folders inside the one you open). Cards = the Drive files of
   the open folder, only linked (Google thumbnail, Open / Download / Copy link). Nothing is copied anywhere.
   Each folder loads only when opened (60 files per page, more as you scroll). Loaded pages stay in memory. */
const GL={c:{},sub:{}};const GL_PG=60;
const glPath=()=>S.glP||(S.glP=[{id:'',n:'All'}]);
const glCur=()=>glPath()[glPath().length-1];
const GLK=[['','All files'],['image','Photos'],['video','Videos'],['pdf','PDF'],['other','Other']];
const glQs=v=>String(v||'').replace(/['\\]/g,'');
function glQuery(){if(glCur().id==='★'&&!(S.glQ||'').trim())return 'shortcuts|'+(S.glK||'')+'|'+glSc().map(f=>f.id).join(',');const cur=glCur(),q=glQs((S.glQ||'').trim()),k=S.glK||'';
 const Q=[`mimeType!='${FOLDER}'`,'trashed=false'];
 if(q)Q.push(`name contains '${q}'`);else Q.push(`'${cur.id||'none'}' in parents`);
 if(k==='image')Q.push(`mimeType contains 'image/'`);else if(k==='video')Q.push(`mimeType contains 'video/'`);else if(k==='pdf')Q.push(`mimeType='application/pdf'`);
 else if(k==='other')Q.push(`not mimeType contains 'image/'`,`not mimeType contains 'video/'`,`mimeType!='application/pdf'`);
 return Q.join(' and ')}
const glKey=()=>glQuery();
async function glPage(){const key=glKey(),e=GL.c[key]||(GL.c[key]={files:[],tok:'',done:false,busy:false,err:''});if(e.busy||e.done||!gdOn())return;
 e.busy=true;e.err='';render();
 if(glCur().id==='★'&&!(S.glQ||'').trim()){const k=S.glK||'';try{const L=(await Promise.all(glSc().map(f=>gdApi('files/'+f.id+'?fields=id,name,mimeType,size,modifiedTime,thumbnailLink,iconLink,webViewLink,webContentLink,parents,trashed').catch(()=>null)))).filter(x=>x&&!x.trashed).map(x=>({...x,kind:gdKind(x.mimeType)}));
  e.files=L.filter(x=>!k||(k==='pdf'?x.kind==='pdf':k==='other'?!['image','video','pdf'].includes(x.kind):x.kind===k))}catch(x){e.err=x.message}e.done=true;e.busy=false;render();return}
 try{const j=await gdApi('files?'+new URLSearchParams({q:key,fields:GDF,pageSize:String(GL_PG),orderBy:'modifiedTime desc',supportsAllDrives:'true',includeItemsFromAllDrives:'true',...(e.tok?{pageToken:e.tok}:{})}));
  let got=(j.files||[]).map(x=>({...x,kind:gdKind(x.mimeType)}));
  if((S.glQ||'').trim()){const set=new Set(glCo().map(f=>f.id)),sc=new Set(glSc().map(f=>f.id));const ok=await Promise.all(got.map(x=>sc.has(x.id)||glUnder((x.parents||[])[0],set)));got=got.filter((x,i)=>ok[i])}
  e.files=e.files.concat(got);e.tok=j.nextPageToken||'';e.done=!e.tok}catch(x){e.err=x.message}
 e.busy=false;render()}
/* (31 Dec) folders added in the last 24 hours come first (newest first) and carry a NEW tag */
const glNew=f=>f&&f.c&&Date.now()-new Date(f.c).getTime()<864e5?1:0;
async function glSubs(id){const k=id||'root';if(GL.sub[k]||!gdOn())return;GL.sub[k]={busy:true,list:[]};
 try{const L=await gdList(`'${k}' in parents and mimeType='${FOLDER}' and trashed=false`);GL.sub[k]={list:L.map(x=>({id:x.id,n:x.name,c:x.createdTime||'',m:x.modifiedTime||x.createdTime||''})).sort((a,b)=>b.m.localeCompare(a.m)||a.n.localeCompare(b.n))/* 31 Dec: last changed folder first */}}
 catch(x){GL.sub[k]={list:[],err:x.message}}render()}
/* (26 Dec) Creative Library (TEST) shows ONLY company folders. Darshan picks them in the Google Drive section;
   the list is kept in one small file in the Drive (“JDAC Tracker – company folders.json”), so every allowed login sees the
   same list. Nothing outside those folders is ever shown: no whole-Drive "All", and search results are checked to sit
   inside a company folder. Until folders are picked, the library shows nothing. */
const GCF='JDAC Tracker – company folders.json';GL.cfg=null;GL.cfgId='';GL.par={};
async function gdCfgLoad(force){if((GL.cfg&&!force)||GL.cfgBusy)return GL.cfg;GL.cfgBusy=1;
 try{if(!gdOn()&&!(await gdEnsure()))return GL.cfg;}catch(e){return GL.cfg}finally{if(!gdOn())GL.cfgBusy=0}
 try{const j=await gdApi('files?'+new URLSearchParams({q:`name='${GCF}' and trashed=false and 'me' in owners`,fields:'files(id)',pageSize:'1'}));const f=(j.files||[])[0];
  if(!f){GL.cfg={folders:[]};GL.cfgId='';GL.cfgBusy=0;render();return GL.cfg}GL.cfgId=f.id;
  const r=await fetch('https://www.googleapis.com/drive/v3/files/'+f.id+'?alt=media',{headers:{Authorization:'Bearer '+GD.tok}});const d=await r.json().catch(()=>({}));
  GL.cfg={saved:1,folders:Array.isArray(d.folders)?d.folders.filter(x=>x&&x.id):[],files:Array.isArray(d.files)?d.files.filter(x=>x&&x.id):[]}}catch(e){GL.cfg={folders:[],err:e.message}}GL.cfgBusy=0;render();return GL.cfg}
async function gdCfgSave(folders,files){files=files||glSc();if(!gdOn()&&!(await gdEnsure()))throw new Error('Google Drive is not connected');
 const body=JSON.stringify({folders,files,by:'Darshan Soni',at:new Date().toISOString(),note:'Folders shown in the JDAC Tracker Creative Library. Edit only from the tracker.'});
 let r;if(GL.cfgId)r=await fetch('https://www.googleapis.com/upload/drive/v3/files/'+GL.cfgId+'?uploadType=media',{method:'PATCH',headers:{Authorization:'Bearer '+GD.tok,'Content-Type':'application/json'},body});
 else{const b='jdacb'+Date.now();r=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',headers:{Authorization:'Bearer '+GD.tok,'Content-Type':'multipart/related; boundary='+b},body:`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name:GCF,mimeType:'application/json',parents:['root']})}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${b}--`});const j=await r.clone().json().catch(()=>({}));if(j.id)GL.cfgId=j.id}
 if(!r.ok)throw new Error('Could not save the company folders ('+r.status+')');GL.cfg={saved:1,folders,files};Object.keys(GL.c).forEach(k=>delete GL.c[k]);S.glP=null}
/* the 4 companies: JDAC (HR, Logistics, Studios…), Govaa / Retailer Bazaar, Bahiram. Until sir saves his own list,
   main folders whose name matches these are picked automatically; personal folders (trips, photos…) never match. */
const GL_CO=/\b(jdac|govaa|retailer\s*bazaar|bahiram)/i;
const glAuto=()=>(((GL.sub.root||{}).list)||[]).filter(f=>GL_CO.test(f.n)&&!/jupiter|personal|reunion|trip/i.test(f.n)).map(f=>({id:f.id,n:f.n}));
const glSc=()=>((GL.cfg||{}).files||[]);
const GL_PKF={id:'1G3AQRj8ZRooufAcf1otBUNuhfbi5rEww',n:'Packaging Portfolio'};
const glCo0=()=>{const s=((GL.cfg||{}).folders||[]);return s.length||(GL.cfg&&GL.cfg.saved)?s:glAuto()};
/* (31 Dec) pinned folders: always shown as a company chip, even when sir's saved list does not have them */
const GL_PINS=[GL_PKF,{id:'1PPXqpad6m3BLS2KWdBPoU_vOcsqEboHd',n:'Jupiter Mumbai Shoot'}];
const glCo=()=>{const L=glCo0();return [...L,...GL_PINS.filter(p=>!L.some(f=>f.id===p.id))]};
const GL_TAGS=['Packaging','Govaa','Five Seasons','Madgaonkar','Nutty Treat','Snack Ups','Silky','Bhavnagari','Box','Pouch','Jar','Label','Dieline'];
/* is this file/folder inside one of the company folders? (walks parents, cached) */
async function glUnder(id,set,g){if(set.has(id))return true;if(id==='root'||!id||(g=g||0)>40)return false;
 let p=GL.par[id];if(p===undefined){try{const j=await gdApi('files/'+id+'?fields=parents');p=(j.parents||[])[0]||'';}catch(e){p=''}GL.par[id]=p}
 return p?glUnder(p,set,g+1):false}
const glUpTo=()=>{const c=glCur();return c.id&&c.id!=='★'?c.id:''};
let glIO=null;
function glWatch(){if(glIO){glIO.disconnect();glIO=null}const el=document.getElementById('glmore');if(!el||!('IntersectionObserver' in window))return;
 glIO=new IntersectionObserver(en=>{if(en.some(x=>x.isIntersecting))glPage()},{rootMargin:'600px'});glIO.observe(el)}
const _renderGL=render;render=function(){const r=_renderGL.apply(this,arguments);try{if(S.v==='crlt')setTimeout(glWatch,0);else if(glIO){glIO.disconnect();glIO=null}}catch(x){}return r};
function glView(on){
 if(!on)return `<div class="card note" style="margin:4px 0 18px">The library shows here once Google Drive is connected. The filters are your Drive folder names, and every card is a link to the file in Drive (nothing is copied).</div>`;
 if(!GL.cfg){setTimeout(()=>gdCfgLoad(),0);return `<div class="card note" style="margin:4px 0 18px">Loading the company folders…</div>`}
 if(!GL.cfg.saved&&!GL.sub.root){setTimeout(()=>glSubs(''),0);return `<div class="card note" style="margin:4px 0 18px">Loading the company folders…</div>`}
 if(GL.sub.root&&GL.sub.root.busy)return `<div class="card note" style="margin:4px 0 18px">Loading the company folders…</div>`;
 const CO=glCo();
 if(!CO.length&&!glSc().length)return `<div class="card note" style="margin:4px 0 18px"><b>No company folders found.</b> Only folders of JDAC HR, JDAC Logistics, Govaa Bazaar and Bahiram are shown here — personal files and photos never are. ${gdrOk()?'<button class="btn" style="margin-left:8px" data-a="gdGoDrv">Pick company folders</button>':'Darshan sir picks them in the Google Drive section.'}</div>`;
 const SC=glSc();if(glPath().length<2||!(CO.some(f=>f.id===glPath()[1].id)||(glPath()[1].id==='★'&&SC.length)))S.glP=CO.length?[{id:'',n:'Company'},{id:CO[0].id,n:CO[0].n}]:[{id:'',n:'Company'},{id:'★',n:'Shortcuts'}];
 const P=glPath(),cur=glCur(),q=(S.glQ||'').trim(),key=glKey(),e=GL.c[key];
 if(!e)setTimeout(glPage,0);
 if(cur.id&&cur.id!=='★'&&!GL.sub[cur.id])setTimeout(()=>glSubs(cur.id),0);
 const kids=cur.id&&cur.id!=='★'?((GL.sub[cur.id]||{}).list||[]):[];
 const r1=chips([...(SC.length?[['★','⭐ Shortcuts ('+SC.length+')']]:[]),...CO.map(f=>[f.id,f.n])],P[1]?P[1].id:'','glT');
 const crumbs=P.length>2?`<div class="glcr">${P.map((p,i)=>i===P.length-1?`<b>${h(p.n)}</b>`:`<button class="lnk" data-a="glCr" data-i="${i}">${h(p.n)}</button><span class="mut"> › </span>`).join('')}</div>`:'';
 const r2=q&&typeof glFolderHits==='function'?glFolderHits(q):cur.id&&cur.id!=='★'?(GL.sub[cur.id]&&GL.sub[cur.id].busy?`<div class="xs mut" style="margin-top:8px">Loading folders in ${h(cur.n)}…</div>`:kids.length?glFolders(cur,kids):''):'';
 const r3=chips(GLK.map(([k,n])=>[k,n]),S.glK||'','glK');
 const L=e?e.files:[];
 const tile=x=>`<button class="crt" data-a="glPv" data-id="${x.id}" aria-label="${h(x.name)}"><div class="im gli">${x.thumbnailLink?`<img src="${h(x.thumbnailLink)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<span class="glk">${GDI[x.kind]||GDI.file}</span>${x.kind==='video'?`<em>${ic('play')}</em>`:''}</div><div class="bd"><b>${h(x.name)}</b><small>${x.modifiedTime?new Date(x.modifiedTime).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):''}${x.size?' · '+gdSize(+x.size):''}${gdRes(x)}</small></div></button>`;
 const where=q?'Search results for “'+h(q)+'” in the company folders':cur.id==='★'?'Shortcuts added from Google Drive':cur.id?'Files in '+h(cur.n)+(kids.length?' (open a folder above to see its files)':''):'Files';
 const foot=!e||e.busy?`<div id="glmore" class="glld"><i></i>Loading files…</div>`:e.err?`<div class="gderr" style="margin-top:10px">⚠ ${h(e.err)} <button class="lnk" data-a="glRe">Try again</button></div>`:e.done?(L.length?`<div class="xs mut" style="text-align:center;margin-top:12px">All ${L.length} file${L.length===1?'':'s'} shown</div>`:''):`<div id="glmore" class="glld"><button class="btn sec" data-a="glMore">Load more</button></div>`;
 const none=e&&e.done&&!L.length?`<div style="grid-column:1/-1">${empty('No files here',q?'Nothing matches “'+h(q)+'”':kids.length?'This folder only has folders. Open one above.':'This folder is empty. Use “Add creatives”.')}</div>`:'';
 return `<div class="gldz" data-gldrop="1"><div class="gldh">${cur.id==='★'?'Open a company folder to upload files':'Drop files or folders to upload into <b>'+h(cur.n)+'</b>'}</div><div class="row" style="gap:8px;margin:0 0 10px"><div class="search" style="flex:1;min-width:220px;margin:0"><span aria-hidden="true">${ic('search')}</span><label class="sr" for="glq">Search the Drive library</label><input id="glq" value="${h(S.glQ||'')}" placeholder="Search file name in the company folders, press Enter…"></div><label class="btn" style="cursor:pointer">${ic('up')}Add creatives<input type="file" multiple data-ch="glUp" hidden></label><label class="btn sec" style="cursor:pointer" title="Upload a whole folder from this computer">📁 Import folder<input type="file" webkitdirectory multiple data-ch="glUpD" hidden></label>${cur.id&&cur.id!=='★'?`<button class="btn sec" data-a="glNf" title="Create a new empty folder here">＋ New folder</button>`:''}<button class="btn sec" data-a="glRe" title="Reload this folder">⟳</button></div>
 <div class="glw">${r1}</div>${crumbs}<div class="glw">${r2}</div>
 <div class="row" style="margin:10px 0 12px;gap:8px">${r3}<span class="sp"></span>${glBar()}<span class="xs mut">${where}${L.length?' · '+L.length+(e&&!e.done?'+':''):''}</span></div>
 ${glFiles(L,tile,none)}${foot}</div>`}
const glGo=P=>{S.glP=P;S.glQ='';const i=document.getElementById('glq');if(i)i.value='';render()};
A.glT=e=>{const id=e.dataset.t;if(id==='★'&&glSc().length)return glGo([{id:'',n:'Company'},{id:'★',n:'Shortcuts'}]);const f=glCo().find(x=>x.id===id);if(!f)return;glGo([{id:'',n:'Company'},{id,n:f.n}])};
A.glIn=e=>{const id=e.dataset.t,cur=glCur(),f=((GL.sub[cur.id]||{}).list||[]).find(x=>x.id===id);glGo([...glPath(),{id,n:f?f.n:'Folder'}])};
A.glCr=e=>glGo(glPath().slice(0,Math.max(2,+e.dataset.i+1)));
A.glK=e=>{S.glK=e.dataset.t;render()};
A.glTag=e=>{const t=e.dataset.t;S.glQ=(S.glQ||'').trim().toLowerCase()===t.toLowerCase()?'':t;const i=document.getElementById('glq');if(i)i.value=S.glQ;render()};
A.glMore=()=>glPage();
A.glRe=()=>{const cur=glCur();delete GL.c[glKey()];delete GL.sub[cur.id||'root'];render()};
A.glPv=e=>{const id=e.dataset.id;let x=null;Object.values(GL.c).some(c=>(x=c.files.find(r=>r.id===id)));if(!x)return;const big=x.thumbnailLink?x.thumbnailLink.replace(/=s\d+$/,'=s1600'):'';
 const dl=x.webContentLink||('https://drive.google.com/uc?export=download&id='+x.id);
 sheet(`<h2 style="word-break:break-word">${h(x.name)}</h2><p class="xs mut">${x.size?gdSize(+x.size):''}${x.modifiedTime?' · '+fmt(x.modifiedTime.slice(0,10)):''}${gdRes(x)}</p>
 ${big?`<img src="${h(big)}" alt="" referrerpolicy="no-referrer" style="width:100%;max-height:60vh;object-fit:contain;border-radius:12px;background:#F1F5F9;margin:8px 0">`:`<div class="note" style="text-align:center;font-size:40px;margin:8px 0">${GDI[x.kind]||GDI.file}</div>`}
 <div class="row glpvb"><a class="btn" href="${h(x.webViewLink||'#')}" target="_blank" rel="noopener">Open in Drive</a><a class="btn sec" href="${h(dl)}" target="_blank" rel="noopener">Download</a><button class="btn sec" data-a="gdCopy" data-u="${h(x.webViewLink||'')}">Copy link</button></div>
 <p class="xs mut" style="margin-top:10px">This opens the file in Google Drive. Nothing is copied to the tracker.</p>`)};
let glT0=null;
document.addEventListener('input',e=>{if(e.target.id!=='glq')return;clearTimeout(glT0);const v=e.target.value;glT0=setTimeout(()=>{S.glQ=v;const p=(document.getElementById('glq')||{}).selectionStart;render();const i=document.getElementById('glq');if(i){i.focus();try{i.setSelectionRange(p,p)}catch(x){}}},600)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='glq'){e.preventDefault();clearTimeout(glT0);S.glQ=e.target.value;render();const i=document.getElementById('glq');if(i)i.focus()}});
document.addEventListener('change',ev=>{const t=ev.target;if(!t||!['glUp','glUpD','gdUpD'].includes(t.dataset.ch)||!t.files||!t.files.length)return;
 const to=t.dataset.ch==='gdUpD'?GD.path[GD.path.length-1].id:glUpTo();if(!to){t.value='';return toast('Open a company folder first, then upload')}gdUploadTree(gdFromPicker(t.files),to);t.value=''});
V.gdrv=()=>{S._gdM='drive';const r=gdPageV();S._gdM='';return r};A.gdGoDrv=()=>{if(typeof go==='function')go('gdrv');else{S.v='gdrv';render()}};
V.crlt=()=>{S._gdM='';return gdPageV()};
function gdPageV(){if(!GD.srv){gdStatus().then(()=>{gdAuto();render()})}else if(GD.srv.connected&&!gdOn()&&!gdTokP)setTimeout(gdAuto,0);
 const st=GD.srv||{},cid=st.client_id,on=gdOn(),cur=GD.path[GD.path.length-1];
 if(on&&S._gdM==='drive'&&GD.items===null&&!GD.busy)setTimeout(()=>gdOpen(cur.id,true),0);
 const lib=S._gdM!=='drive';
 const head=lib?page(typeof glSwap==='function'&&glSwap()?'Creative Library':'Creative Library (TEST)',typeof glSwap==='function'&&glSwap()?'Files from the company Google Drive':'Files from the company Google Drive · only Darshan sir, Himanshu, Swapnil and Om see this test section'):page('Google Drive','Google Drive of '+GD.acct+' · connection, sync, folders and uploads · only Darshan Soni sees this section');
 const mini=`<div class="xs mut" style="margin:-4px 0 12px">${on?'<span class="gdok" style="margin:0">● Google Drive connected</span>':st.connected?'Opening Google Drive…':'<span class="gdno" style="margin:0">● Google Drive not connected</span> · '+(gdrOk()?'<button class="lnk xs" data-a="gdGoDrv">connect it once in the Google Drive section</button>':'Darshan sir connects it once, then it works here with your tracker login')}${GD.err&&!on?' · <span style="color:#B42318">'+h(GD.err)+'</span>':''}${GD.up.length?' · uploads below':''}</div>`;
 const bar=`<div class="card gdbar"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><span style="font-size:24px">🧪</span><div style="flex:1;min-width:220px"><b>Google Drive (Beta)</b> ${on?'<span class="gdok">● Connected</span>':'<span class="gdno">● Not connected</span>'}<div class="xs mut">${GD.acct}${!GD.srv?' · checking…':st.connected?' · connected once for the team, no Google sign-in needed':st.can_connect?(cid?' · press Connect once':' · Client ID not set yet'):' · waiting for Darshan sir to connect'}</div></div>
 ${on?`<button class="btn sec" data-a="gdSync">⟳ Sync all folders</button><label class="btn" style="cursor:pointer">⬆ Upload here<input type="file" multiple data-ch="gdUp" hidden></label><label class="btn sec" style="cursor:pointer">📁 Upload folder<input type="file" webkitdirectory multiple data-ch="gdUpD" hidden></label>`:(st.connected?`<button class="btn" data-a="gdConn">Open Google Drive</button>`:st.can_connect?`<button class="btn" data-a="gdConn">${cid?'Connect Google Drive (one time)':'Set up Google Drive'}</button>`:'')}${st.can_connect?'<button class="lnk xs" data-a="gdSet">Settings</button>':''}</div>
 ${GD.err?`<div class="gderr">⚠ ${h(GD.err)}</div>`:''}${GD.busy?`<div class="gdbusy"><i></i>${h(GD.busy)}</div>`:''}
 ${GD.up.length?`<div class="gdups">${GD.up.map((u,i)=>`<div class="gdu"><span>${h(u.n)}</span><div class="gdpb"><i data-gdu="${i}" style="width:${u.p}%;${u.st==='err'?'background:#DC2626':u.st==='ok'?'background:#1F9D55':''}"></i></div><small>${u.st==='ok'?'Done':u.st==='err'?h(u.e||'Failed'):u.p+'%'}</small></div>`).join('')}<button class="lnk xs" data-a="gdUpClr">Clear</button></div>`:''}</div>`;
 if(!on)return lib?head+mini+glView(false):head+bar+(GD.tree?`<div class="gdwrap">${gdTreeHtml()}<div class="gdmain"><div class="note">Connect to open files. The folder list above was synced earlier.</div></div></div>`:'')+`<div class="note" style="margin-top:12px">Everything here talks straight to Google Drive from your browser. Nothing is copied to the JDAC server, and other staff can't see this section.</div>`;
 const L=GD.items||[],F=L.filter(x=>x.mimeType===FOLDER),Fi=L.filter(x=>x.mimeType!==FOLDER);
 const crumbs=`<div class="gdcr">${GD.path.map((p,i)=>i===GD.path.length-1?`<b>${h(p.n)}</b>`:`<button class="lnk" data-a="gdCr" data-i="${i}">${h(p.n)}</button> <span class="mut">/</span> `).join('')}</div>`;
 const srch=`<div class="row" style="gap:8px;margin:10px 0"><input class="gdq" placeholder="Search the whole Drive by file name" value="${h(GD.q)}" data-ch="gdQ" aria-label="Search Drive"><button class="btn sec" data-a="gdFind">Search</button><button class="btn sec" data-a="gdRf" title="Read this folder again from Google Drive">⟳ Refresh</button>${GD.q?`<button class="lnk" data-a="gdClr">Clear</button>`:''}</div>`;
 const inLib=new Set([...glCo(),...glSc()].map(f=>f.id));
 const ck=x=>`<label class="gdck" title="Select"><input type="checkbox" data-gdsel="${h(x.id)}" ${GD.sel.has(x.id)?'checked':''}></label>${inLib.has(x.id)?'<span class="gdstar" title="In Creative Library (TEST)">⭐</span>':''}`;
 const card=x=>{const k=gdKind(x.mimeType);return k==='folder'?`<div class="gdfw ${GD.sel.has(x.id)?'on':''}">${ck(x)}<button class="gdf" data-a="gdIn" data-id="${x.id}" data-n="${h(x.name)}">📁<span>${h(x.name)}</span></button></div>`:
  `<div class="gdc ${GD.sel.has(x.id)?'on':''}">${ck(x)}<a href="${h(x.webViewLink||'#')}" target="_blank" rel="noopener" class="gdth2">${x.thumbnailLink?`<img src="${h(x.thumbnailLink)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<span class="gdk">${GDI[k]}</span>${k==='video'?'<span class="gdplay">▶</span>':''}</a><div class="gdcb"><b title="${h(x.name)}">${h(x.name)}</b><small>${gdSize(+x.size)}${x.modifiedTime?' · '+fmt(x.modifiedTime.slice(0,10)):''}</small><div class="row" style="gap:10px"><a class="lnk xs" href="${h(x.webViewLink||'#')}" target="_blank" rel="noopener">Open</a><button class="lnk xs" data-a="gdCopy" data-u="${h(x.webViewLink||'')}">Copy link</button></div></div></div>`};
 const body=GD.items===null?'<div class="note">Loading…</div>':!L.length?`<div class="note">${GD.q?'No file matches “'+h(GD.q)+'”.':'This folder is empty. Use “Upload here” to add files.'}</div>`:
  `${F.length?`<div class="gdsec">Folders · ${F.length}</div><div class="gdfs">${F.map(card).join('')}</div>`:''}${Fi.length?`<div class="gdsec">Files · ${Fi.length}</div><div class="gdgrid">${Fi.slice(0,S.gdMax||120).map(card).join('')}</div>${Fi.length>(S.gdMax||120)?`<button class="btn sec w" style="margin-top:10px" data-a="gdMore">Show more (${Fi.length-(S.gdMax||120)} left)</button>`:''}`:''}`;
 if(lib)return head+mini+(GD.up.length?bar:'')+(gdrOk()?(S.gdCoOpen||S.gdPickOpen?gdCoCard(1):`<button class="gdacc" data-a="gdCoT" aria-expanded="false"><span>☑ Folders kept in this library · ${glCo().length+glSc().length}</span><span class="gdacv">▸</span></button>`):'')+glView(true);
 const selN=GD.sel.size,selIn=[...GD.sel.keys()].filter(id=>inLib.has(id)).length;
 const selBar=L.length?`<div class="gdselb ${selN?'on':''}"><label class="xs" style="display:flex;gap:6px;align-items:center;cursor:pointer"><input type="checkbox" data-gdall="1" ${selN&&L.every(x=>GD.sel.has(x.id))?'checked':''}> Select all</label>${selN?`<b class="xs">${selN} selected</b><button class="btn" data-a="gdScAdd">⭐ Add shortcut to Creative Library (TEST)</button>${selIn?`<button class="btn sec" data-a="gdScRm">Remove from Creative Library (${selIn})</button>`:''}<button class="lnk" data-a="gdSelX">Clear</button>`:`<span class="xs mut">Tick files or folders, then add them as a shortcut to Creative Library (TEST). Nothing is copied.</span>`}</div>`:'';
 return head+bar+gdCoCard()+(typeof gd4kCard==='function'?gd4kCard():'')+(typeof goCard==='function'?goCard():'')+`<div class="gdwrap ${GD.tree?'':'one'}">${gdTreeHtml()}<div class="gdmain" data-gddrop="1">${crumbs}${srch}${selBar}${body}</div></div>`};


/* Google Drive section: Darshan picks which main folders are company folders */
function gdCoCard(inLib){if(!gdOn())return '';if(!GL.sub.root)setTimeout(()=>glSubs(''),0);if(!GL.cfg)setTimeout(()=>gdCfgLoad(),0);
 const roots=(GL.sub.root||{}).list||[],sel=new Set(glCo().map(f=>f.id)),pick=S.gdPick||sel;
 return `<div class="card" style="margin:12px 0"><div class="row" style="gap:8px;align-items:center">${inLib?`<button class="gdacc in" data-a="gdCoT" aria-expanded="true"><span>☑ Folders kept in this library</span><span class="gdacv">▾</span></button>`:'<b>Company folders shown in Creative Library (TEST)</b>'}<span class="sp"></span><span class="xs mut">${sel.size} picked</span>${S.gdPickOpen?'':`<button class="btn sec" data-a="gdPick">☑ Choose folders</button>`}</div>
 <div class="xs mut" style="margin-top:4px">${inLib?'Only you (Darshan Soni) see this box. Tick the folders to keep, untick unwanted ones, then Save. ':''}Only these folders (and the folders inside them) are shown in Creative Library (TEST)${GL.cfg&&GL.cfg.saved?'':' · picked automatically by name (JDAC, Govaa / Retailer Bazaar, Bahiram)'}. Everything else — personal files and photos — stays hidden.</div>
 ${S.gdPickOpen?`<div class="gdpick">${!GL.sub.root||GL.sub.root.busy?'<div class="xs mut">Loading folders…</div>':roots.map(f=>`<label><input type="checkbox" data-gdpk="${h(f.id)}" ${pick.has(f.id)?'checked':''}> 📁 ${h(f.n)}</label>`).join('')}</div><div class="row" style="gap:8px;margin-top:10px"><button class="btn" data-a="gdPickSave">Save</button><button class="lnk" data-a="gdPickAll">Tick all</button><button class="lnk" data-a="gdPickNone">Untick all</button><span class="xs mut">${pick.size} ticked</span><button class="btn sec" data-a="gdPickX">Cancel</button></div>`:
 (sel.size?`<div class="xs" style="margin-top:8px">${glCo().map(f=>'📁 '+h(f.n)).join(' · ')}</div>`:'<div class="xs" style="margin-top:8px;color:#B42318">None picked yet — Creative Library (TEST) shows nothing until you choose.</div>')}</div>`}
A.gdCoT=()=>{S.gdCoOpen=!(S.gdCoOpen||S.gdPickOpen);if(!S.gdCoOpen){S.gdPickOpen=0;S.gdPick=null}render()};
A.gdPickAll=()=>{S.gdPick=new Set(((GL.sub.root||{}).list||[]).map(f=>f.id));render()};A.gdPickNone=()=>{S.gdPick=new Set();render()};
A.gdPick=()=>{S.gdPickOpen=1;S.gdPick=new Set(glCo().map(f=>f.id));render()};A.gdPickX=()=>{S.gdPickOpen=0;S.gdPick=null;render()};
document.addEventListener('change',e=>{const id=e.target&&e.target.dataset&&e.target.dataset.gdpk;if(!id||!S.gdPick)return;e.target.checked?S.gdPick.add(id):S.gdPick.delete(id);render()});
A.gdPickSave=async()=>{const roots=(GL.sub.root||{}).list||[];const f=roots.filter(r=>S.gdPick&&S.gdPick.has(r.id)).map(r=>({id:r.id,n:r.n}));try{await gdCfgSave(f);S.gdPickOpen=0;S.gdCoOpen=0;S.gdPick=null;toast('Saved — '+f.length+' company folder'+(f.length===1?'':'s')+' shown in Creative Library');render()}catch(e){toast(e.message)}};
/* checkboxes + "Add shortcut to Creative Library (TEST)" (26 Dec). A folder shortcut becomes a filter chip in the
   library (with everything inside it); a file shortcut shows under "⭐ Shortcuts". Only links are saved, nothing is copied. */
GD.sel=new Map();
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset)return;
 if(t.dataset.gdsel){const x=(GD.items||[]).find(i=>i.id===t.dataset.gdsel);if(t.checked&&x)GD.sel.set(x.id,{id:x.id,n:x.name,m:x.mimeType});else GD.sel.delete(t.dataset.gdsel);render()}
 else if(t.dataset.gdall){if(t.checked)(GD.items||[]).forEach(x=>GD.sel.set(x.id,{id:x.id,n:x.name,m:x.mimeType}));else GD.sel.clear();render()}});
A.gdSelX=()=>{GD.sel.clear();render()};
async function gdScSave(fo,fi,msg){try{if(!GL.cfg)await gdCfgLoad();if(!GL.sub.root||GL.sub.root.busy){delete GL.sub.root;await glSubs('')}await gdCfgSave(fo,fi);GD.sel.clear();toast(msg);render()}catch(e){toast(e.message)}}
A.gdScAdd=async()=>{if(!GL.cfg)await gdCfgLoad();if(!GL.cfg.saved&&!GL.sub.root)await glSubs('');
 const S2=[...GD.sel.values()],fo=glCo().slice(),fi=glSc().slice();let n=0;
 S2.forEach(x=>{const isF=x.m===FOLDER,L=isF?fo:fi;if(!L.some(y=>y.id===x.id)){L.push(isF?{id:x.id,n:x.n}:{id:x.id,n:x.n,m:x.m});n++}});
 if(!n){GD.sel.clear();render();return toast('Already in Creative Library (TEST)')}
 gdScSave(fo,fi,'⭐ '+n+' shortcut'+(n===1?'':'s')+' added to Creative Library (TEST)')};
A.gdScRm=()=>{const ids=new Set(GD.sel.keys());const fo=glCo().filter(f=>!ids.has(f.id)),fi=glSc().filter(f=>!ids.has(f.id));
 gdScSave(fo,fi,'Removed from Creative Library (TEST)')};
A.gdMore=()=>{S.gdMax=(S.gdMax||120)+120;render()};A.gdConn=()=>gdConnect();A.gdSet=()=>gdSetup();A.gdSync=()=>gdSync();A.gdUpClr=()=>{GD.up=GD.up.filter(u=>u.st==='up');render()};
A.gdSaveCid=async()=>{const v=val('gdcid').trim();if(!/\.apps\.googleusercontent\.com$/.test(v))return toast('That does not look like a Client ID (should end with .apps.googleusercontent.com)');try{await lapi('POST','/api/gdrive/client',{client_id:v});closeM();await gdStatus(true);gdConnect()}catch(e){toast(e.message)}};
A.gdRf=async()=>{if((GD.q||'').trim())await gdSearch();else await gdOpen(GD.path[GD.path.length-1].id,true);toast('Updated from Google Drive ✓')};
A.gdDisc=async()=>{try{await lapi('POST','/api/gdrive/disconnect');GD.tok=null;GD.items=null;closeM();await gdStatus(true);render();toast('Google Drive disconnected')}catch(e){toast(e.message)}};
A.gdIn=e=>{GD.path.push({id:e.dataset.id,n:e.dataset.n});GD.q='';gdOpen(e.dataset.id)};
A.gdCr=e=>{GD.path=GD.path.slice(0,+e.dataset.i+1);gdOpen(GD.path[GD.path.length-1].id)};
A.gdGo=e=>{const id=e.dataset.id;GD.path=id==='root'?[{id:'root',n:'My Drive'}]:gdPathTo(id);S.gdOpen=S.gdOpen||{};S.gdOpen[id]=true;if(gdOn())gdOpen(id);else render()};
A.gdTg=e=>{S.gdOpen=S.gdOpen||{};S.gdOpen[e.dataset.id]=!S.gdOpen[e.dataset.id];render()};
A.gdFind=()=>{const i=document.querySelector('.gdq');GD.q=i?i.value:'';gdSearch()};A.gdClr=()=>{GD.q='';gdOpen(GD.path[GD.path.length-1].id)};
A.gdCopy=async e=>{try{await navigator.clipboard.writeText(e.dataset.u);toast('Link copied')}catch(x){sheet(`<h2>Link</h2><textarea rows="3" style="width:100%">${h(e.dataset.u)}</textarea>`)}};
document.addEventListener('change',ev=>{const t=ev.target;if(!t||!t.dataset)return;if(t.dataset.ch==='gdUp'&&t.files&&t.files.length){gdUpload(t.files);t.value=''}});
document.addEventListener('keydown',ev=>{const t=ev.target;if(ev.key==='Enter'&&t&&t.classList&&t.classList.contains('gdq')){ev.preventDefault();A.gdFind()}});
['dragenter','dragover','dragleave','drop'].forEach(n=>document.addEventListener(n,ev=>{if(S.v!=='crlt'&&S.v!=='gdrv')return;const z=ev.target&&ev.target.closest&&ev.target.closest('[data-gldrop],[data-gddrop]');document.querySelectorAll('.gdon').forEach(x=>{if(x!==z||n==='drop'||n==='dragleave')x.classList.remove('gdon')});if(!z)return;ev.preventDefault();
 if(n!=='drop'){if(n!=='dragleave')z.classList.add('gdon');return}
 const to=z.dataset.gldrop?glUpTo():GD.path[GD.path.length-1].id;if(!to)return toast('Open a company folder first, then drop files');gdReadDrop(ev.dataTransfer).then(L=>gdUploadTree(L,to))}));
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
.gli{background:#F1F5F9!important;padding:0!important;overflow:hidden}.gli img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1}.gli .glk{position:absolute;inset:0;display:grid;place-items:center;font-size:34px}.gli em{z-index:2}.gldz{position:relative;margin:4px 0 22px;border:2px dashed transparent;border-radius:14px;transition:border-color .15s,background .15s}.gldz.gdon,.gdmain.gdon{border:2px dashed #2F6BE0;background:#EEF4FF}.gldh{display:none;position:absolute;inset:0;z-index:5;align-items:center;justify-content:center;font:600 16px Inter;color:#1E3A8A;background:rgba(238,244,255,.92);border-radius:12px;pointer-events:none}.gldz.gdon .gldh{display:flex}.glw .chips{flex-wrap:wrap;overflow:visible}.gdfw,.gdc{position:relative}.gdck{position:absolute;z-index:3;left:6px;top:6px;background:#fff;border-radius:6px;padding:2px 4px;box-shadow:0 1px 3px rgba(0,0,0,.2);display:flex;cursor:pointer}.gdck input{width:16px;height:16px;cursor:pointer;margin:0}.gdfw .gdck{top:50%;transform:translateY(-50%);box-shadow:none}.gdfw .gdf{padding-left:34px;width:100%}.gdstar{position:absolute;z-index:3;right:6px;top:6px;font-size:13px}.gdfw .gdstar{top:50%;transform:translateY(-50%)}.gdfw.on .gdf,.gdc.on{outline:2px solid #2F6BE0;outline-offset:-2px}.gdselb input[type=checkbox],.gdpick input{width:16px;height:16px;min-height:0;padding:0;margin:0;flex:none}.gdselb label{white-space:nowrap}.gdselb{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 12px;padding:8px 12px;border:1px solid var(--line);border-radius:10px;background:#F8FAFC}.gdselb.on{background:#EEF4FF;border-color:#BFD3FB}.gdacc{display:flex;width:100%;justify-content:space-between;align-items:center;gap:8px;margin:12px 0;padding:10px 14px;border:1px solid var(--line);border-radius:12px;background:#fff;font:600 14px Inter;color:#0F172A;cursor:pointer;text-align:left}.gdacc:hover{background:#F8FAFC}.gdacc.in{margin:0;padding:0;border:0;background:none;width:auto;flex:1}.gdacv{color:#64748B;font-size:13px}.gdpick{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px 14px;margin-top:10px;max-height:320px;overflow:auto;padding:4px}.gdpick label{display:flex;gap:8px;align-items:center;font-size:14px;cursor:pointer}.glcr{margin-top:10px;font-size:14px}.gltg{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.gltg button{border:1px solid #D6DEEA;background:#F8FAFC;color:#24408E;border-radius:999px;padding:5px 11px;font:600 12.5px Inter;cursor:pointer}.gltg button:hover{background:#EEF4FF}.gltg button.on{background:#24408E;border-color:#24408E;color:#fff}.glld{display:flex;justify-content:center;align-items:center;gap:8px;margin-top:14px;font-size:13px;color:#1E3A6E;min-height:40px}.glld i{width:14px;height:14px;border:2px solid #C7D2FE;border-top-color:#2F6BE0;border-radius:50%;animation:gdsp .8s linear infinite}
@media(max-width:820px){.gdwrap{grid-template-columns:1fr}.gdtree{position:static;max-height:260px}.gdu{grid-template-columns:1fr 90px}.gdu small{display:none}}
</style>`);
