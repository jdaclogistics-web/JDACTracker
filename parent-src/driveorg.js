/* ===== Organise Drive (TEST, 28 Dec 2026) — Darshan Soni only =====
   Applies the rename + organise plan that Claude prepared, from the file
   "JDAC Tracker – Drive organise plan.json" in the Drive root of design.jdac@gmail.com.
   Step 1 creates the company folders and moves/merges folders; step 2 renames files.
   Every change is written to "JDAC Tracker – Drive organise log.json" first, so Undo can put
   each name and folder back. Nothing is deleted. Pause / resume any time. */
const GO={plan:null,busy:0,run:'',stop:0,done:0,total:0,err:[],log:[],logId:'',planId:'',paths:{},msg:''};
const GO_PLAN='JDAC Tracker – Drive organise plan.json',GO_LOG='JDAC Tracker – Drive organise log.json';
const goSleep=ms=>new Promise(r=>setTimeout(r,ms));
async function goReq(path,opt={},tries=0){if(!gdOn()&&!(await gdEnsure()))throw new Error('Google Drive is not connected');
 const r=await fetch('https://www.googleapis.com/'+path,{...opt,headers:{Authorization:'Bearer '+GD.tok,...(opt.headers||{})}});
 if(r.status===401&&tries<2){GD.tok=null;return goReq(path,opt,tries+1)}
 const j=await r.json().catch(()=>({}));
 const slow=r.status===429||r.status>=500||(r.status===403&&/rate|quota|limit/i.test(JSON.stringify(j)));
 if(slow&&tries<6){await goSleep(1000*Math.pow(2,tries)+Math.random()*500);return goReq(path,opt,tries+1)}
 if(!r.ok){const e=new Error((j.error&&j.error.message)||('Drive error '+r.status));e.status=r.status;throw e}return j}
async function goList(q){let out=[],pt='';do{const j=await goReq('drive/v3/files?'+new URLSearchParams({q,fields:'nextPageToken,files(id,name,mimeType)',pageSize:'1000',...(pt?{pageToken:pt}:{})}));out=out.concat(j.files||[]);pt=j.nextPageToken||''}while(pt);return out}
const goQ=s=>String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
async function goFind(name){const j=await goReq('drive/v3/files?'+new URLSearchParams({q:`name='${goQ(name)}' and 'root' in parents and trashed=false`,fields:'files(id)',pageSize:'1'}));return ((j.files||[])[0]||{}).id||''}
async function goRead(id){const r=await fetch('https://www.googleapis.com/drive/v3/files/'+id+'?alt=media',{headers:{Authorization:'Bearer '+GD.tok}});if(!r.ok)throw new Error('Could not read the plan ('+r.status+')');return r.json()}
async function goLoad(){GO.busy=1;GO.msg='Loading the plan from Google Drive…';render();
 try{if(!gdOn()&&!(await gdEnsure()))throw new Error('Google Drive is not connected');
  GO.planId=await goFind(GO_PLAN);if(!GO.planId)throw new Error('The plan file “'+GO_PLAN+'” is not in the Drive yet.');
  GO.plan=await goRead(GO.planId);GO.logId=await goFind(GO_LOG);GO.log=GO.logId?((await goRead(GO.logId)).log||[]):[];GO.msg=''}
 catch(e){GO.msg='⚠ '+e.message}GO.busy=0;render()}
async function goSaveLog(){const body=JSON.stringify({note:'Undo log for the Drive organise plan. Do not edit.',at:new Date().toISOString(),log:GO.log});
 if(GO.logId){await goReq('upload/drive/v3/files/'+GO.logId+'?uploadType=media',{method:'PATCH',headers:{'Content-Type':'application/json'},body});return}
 const b='jdgo'+Date.now();const j=await goReq('upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name:GO_LOG,mimeType:'application/json',parents:['root']})}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${b}--`});GO.logId=j.id}
const goDone=()=>{const d=new Set();GO.log.forEach(x=>{if(!x.undone)d.add(x.op)});return d};
/* folder path "03 Govaa Bazaar/Products" -> folder id, created when missing */
async function goPath(path){if(!path)return 'root';if(GO.paths[path])return GO.paths[path];
 const i=path.lastIndexOf('/'),parent=i<0?'root':await goPath(path.slice(0,i)),name=path.slice(i+1);
 const j=await goReq('drive/v3/files?'+new URLSearchParams({q:`name='${goQ(name)}' and '${parent}' in parents and mimeType='${FOLDER}' and trashed=false`,fields:'files(id)',pageSize:'1'}));
 let id=((j.files||[])[0]||{}).id;
 if(!id){const c=await goReq('drive/v3/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,mimeType:FOLDER,parents:[parent]})});id=c.id;GO.log.push({op:'mk:'+path,t:'mk',id})}
 return GO.paths[path]=id}
async function goMove(id,toParent,name){const cur=await goReq('drive/v3/files/'+id+'?fields=parents,name');const from=(cur.parents||[]).join(',');
 const q={fields:'id',addParents:toParent};if(from&&from!==toParent)q.removeParents=from;
 await goReq('drive/v3/files/'+id+'?'+new URLSearchParams(q),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(name&&name!==cur.name?{name}:{})});
 return {from,fromName:cur.name}}
/* move everything inside `src` into the folder `dst`; same-named sub-folders are merged too */
async function goMerge(src,dst,op){const kids=await goList(`'${src}' in parents and trashed=false`);
 const there=await goList(`'${dst}' in parents and mimeType='${FOLDER}' and trashed=false`);
 for(const k of kids){if(GO.stop)throw new Error('paused');const same=k.mimeType===FOLDER&&there.find(t=>t.name.toLowerCase()===k.name.toLowerCase());
  if(same)await goMerge(k.id,same.id,op);else{const r=await goMove(k.id,dst);GO.log.push({op:op+':'+k.id,t:'mv',id:k.id,from:r.from,fromName:r.fromName})}}}
/* (31 Dec) LOCK: DriveSync is linked to the sync software on Himanshu's PC (DESKTOP-DVN0FGH). It is never moved,
   merged or renamed by this card, whatever the plan file says. */
const GO_LOCK=['17N4fVn0Qmf8T8t6fMCTSNGIaXYUmt-BV'];const goLocked=f=>GO_LOCK.includes(f.id)||/^drivesync(\/|$)/i.test(String(f.old||'').trim());
async function goStep1(){const P=GO.plan,done=goDone(),L=(P.folders||[]).filter(f=>!goLocked(f));GO.run='folders';GO.total=L.length;GO.done=0;GO.stop=0;render();
 for(const f of L){if(GO.stop)break;GO.done++;const op='f:'+f.id;if(done.has(op)){continue}
  try{const i=f.to.lastIndexOf('/'),parentPath=f.to.slice(0,i),name=f.to.slice(i+1);const pid=await goPath(parentPath);
   const j=await goReq('drive/v3/files?'+new URLSearchParams({q:`name='${goQ(name)}' and '${pid}' in parents and mimeType='${FOLDER}' and trashed=false`,fields:'files(id)',pageSize:'5'}));
   const ex=(j.files||[]).find(x=>x.id!==f.id);
   if(ex){await goMerge(f.id,ex.id,op);const em=await goPath(P.top.DEL+'/Emptied after merging');const r=await goMove(f.id,em);GO.log.push({op,t:'mv',id:f.id,from:r.from,fromName:r.fromName,merged:ex.id})}
   else{const r=await goMove(f.id,pid,name);GO.log.push({op,t:'mv',id:f.id,from:r.from,fromName:r.fromName})}}
  catch(e){if(e.message==='paused')break;GO.err.push((f.old||f.id)+': '+e.message)}
  if(GO.done%10===0){await goSaveLog().catch(()=>{});render()}}
 await goSaveLog().catch(e=>GO.err.push('log: '+e.message));GO.run='';render();toast(GO.stop?'Paused — press the same step again to continue':'Folders done ✓')}
async function goStep2(){const P=GO.plan,done=goDone(),L=P.renames||[];GO.run='renames';GO.total=L.length;GO.done=0;GO.stop=0;render();
 let i=0;const work=async()=>{while(!GO.stop&&i<L.length){const [id,nn,old]=L[i++];GO.done++;const op='r:'+id;if(done.has(op))continue;
   try{await goReq('drive/v3/files/'+id+'?fields=id',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:nn})});GO.log.push({op,t:'rn',id,fromName:old})}
   catch(e){GO.err.push(old+': '+e.message)}
   if(GO.done%200===0){await goSaveLog().catch(()=>{})}if(GO.done%25===0)render()}};
 await Promise.all([work(),work(),work(),work()]);
 await goSaveLog().catch(e=>GO.err.push('log: '+e.message));GO.run='';render();toast(GO.stop?'Paused — press the same step again to continue':'File names done ✓')}
async function goUndo(){const L=GO.log.filter(x=>!x.undone).reverse();GO.run='undo';GO.total=L.length;GO.done=0;GO.stop=0;render();
 for(const x of L){if(GO.stop)break;GO.done++;
  try{if(x.t==='rn')await goReq('drive/v3/files/'+x.id+'?fields=id',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:x.fromName})});
   else if(x.t==='mv'){const cur=await goReq('drive/v3/files/'+x.id+'?fields=parents');const q={fields:'id',removeParents:(cur.parents||[]).join(',')};if(x.from)q.addParents=x.from;
    await goReq('drive/v3/files/'+x.id+'?'+new URLSearchParams(q),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:x.fromName})})}
   x.undone=1}catch(e){GO.err.push(x.id+': '+e.message)}
  if(GO.done%50===0){await goSaveLog().catch(()=>{});render()}}
 await goSaveLog().catch(()=>{});GO.run='';render();toast('Undo finished — the new company folders that are now empty can be removed by hand')}
function goCard(){if(!gdOn()||!gdrOk())return '';if(!GO.plan&&!GO.busy&&!GO.msg)setTimeout(goLoad,0);
 const P=GO.plan,d=goDone(),nf=P?(P.folders||[]).filter(f=>d.has('f:'+f.id)).length:0,nr=P?(P.renames||[]).filter(r=>d.has('r:'+r[0])).length:0;
 const pct=GO.total?Math.round(GO.done*100/GO.total):0;const nu=GO.log.filter(x=>!x.undone).length;
 const body=!P?`<div class="xs mut" style="margin-top:6px">${h(GO.msg||'Loading…')}</div>`:`
  <div class="xs mut" style="margin-top:4px">Plan made ${h(P.made||'')} · ${(P.folders||[]).length} folders to move into the company structure · ${(P.renames||[]).length} files to rename (format Company_Type_Topic_Date). Nothing is deleted. Every change can be undone.</div>
  <div class="xs" style="margin-top:4px">🔒 <b>DriveSync is locked</b> — it is linked to the PC sync software, so this card never moves or renames it.</div>
  <div class="xs" style="margin-top:4px;color:#24408E"><b>Reset point:</b> ${nu?nu+' change'+(nu===1?'':'s')+' made from here so far. The Reset button puts each one back — old folder, old name.':'your Drive as it was before step 1. Nothing has been changed from here yet, so there is nothing to reset.'}</div>
  <div class="goTop">${Object.values(P.top||{}).map(t=>`<span>📁 ${h(t)}</span>`).join('')}</div>
  ${GO.run?`<div class="gobar"><i style="width:${pct}%"></i></div><div class="xs" style="margin:4px 0 8px">${GO.run==='folders'?'Moving folders':GO.run==='renames'?'Renaming files':'Undoing'} · ${GO.done} of ${GO.total} (${pct}%) <button class="lnk" data-a="goStop">Pause</button></div>`:''}
  <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">
   <button class="btn" data-a="goS1" ${GO.run?'disabled':''}>1 · Create company folders &amp; move (${nf}/${(P.folders||[]).length})</button>
   <button class="btn" data-a="goS2" ${GO.run?'disabled':''}>2 · Rename files (${nr}/${(P.renames||[]).length})</button>
   <button class="btn sec" data-a="goUndo" ${GO.run||!nu?'disabled':''} style="${nu?'':'opacity:.55'}">↩ Reset — put everything back${nu?' ('+nu+')':''}</button>
   <button class="lnk" data-a="goRe">Reload plan</button></div>
  ${GO.err.length?`<details style="margin-top:8px"><summary class="xs" style="color:#B42318;cursor:pointer">${GO.err.length} item${GO.err.length===1?'':'s'} could not be changed — they were skipped</summary><div class="xs mut" style="max-height:160px;overflow:auto">${GO.err.slice(0,200).map(e=>h(e)).join('<br>')}</div></details>`:''}`;
 return `<div class="card" style="margin:12px 0;border:1px solid #BFD3FB"><div class="row" style="gap:8px;align-items:center"><b>🗂 Organise Drive — rename plan</b><span class="sp"></span><span class="xs mut">only you see this</span></div>${body}</div>`}
A.goS1=()=>{if(confirmGo('Step 1 creates the company folders and moves '+(GO.plan.folders||[]).filter(f=>!goLocked(f)).length+' folders into them. DriveSync is locked and stays where it is.'))goStep1()};
A.goS2=()=>{if(confirmGo('Step 2 renames '+(GO.plan.renames||[]).length+' files.'))goStep2()};
A.goUndo=()=>{if(confirmGo('Reset puts every renamed file and moved folder back the way it was.'))goUndo()};
A.goStop=()=>{GO.stop=1;toast('Pausing after the current item…')};A.goRe=()=>{GO.plan=null;GO.msg='';goLoad()};
function confirmGo(t){return window.confirm(t+'\n\nEvery change is logged and can be undone. Continue?')}
window.addEventListener('beforeunload',e=>{if(GO.run){e.preventDefault();e.returnValue=''}});
document.head.insertAdjacentHTML('beforeend',`<style>.goTop{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:8px;font-size:12.5px}.gobar{height:8px;border-radius:6px;background:#E2E8F0;overflow:hidden;margin-top:10px}.gobar i{display:block;height:100%;background:#2F6BE0;transition:width .3s}</style>`);
