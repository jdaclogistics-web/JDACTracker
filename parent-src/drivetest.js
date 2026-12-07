/* ===== Creative Library (TEST) — Google Drive section, built on the Test branch only ===== */
const _tabsCT=tabsFor;tabsFor=function(who){let T=_tabsCT(who);if(isAdm()&&!T.some(x=>x[0]==='crlt')){const i=T.findIndex(x=>x[0]==='crl');T.splice(i>=0?i+1:T.length,0,['crlt','Creative Library (TEST)','pic'])}return T};
const _allowedCT=allowed;allowed=function(v){if(v==='crlt')return isAdm();return _allowedCT(v)};
V.crlt=()=>page('Creative Library (TEST)','Test area for the Google Drive connection · only Darshan and Nameera see this')+
 `<div class="card" style="border:1.5px dashed #DC2626;background:#FFF7F7"><div class="row" style="gap:10px;align-items:center"><span style="font-size:26px">🧪</span><div style="flex:1"><b>Google Drive (Beta)</b><div class="xs mut">Connect Google Drive, see files from the JDAC Creative Library folder and upload new ones. Being built here first — staff can't see this section.</div></div><button class="btn" disabled title="Waiting for Google setup">Connect Google Drive</button></div></div>
 <div style="margin-top:14px">${typeof crlView==='function'?crlView(false):''}</div>`;
