/* ===================== CRMs & connections (admin) =====================
   One place to see every company CRM and set it up properly:
   • Overview of all CRMs: numbers, departments (e.g. JDAC Logistics · Sellers / Transport partners), team, leads, which connections are on
   • Edit a CRM: Profile (name, colour, calling + WhatsApp numbers) · Team (who works in each department CRM)
     · Connections (WhatsApp Business API, calling line / IVR, Facebook & Instagram lead ads, Instagram/Messenger DMs,
       Google Ads lead forms, website forms, JustDial, IndiaMART, email inbox) · Automation (the CRM settings rules)
   • API keys and tokens go to the tracker server only (never stored in the app data, never shown again in full). */
const CMH_CONN=[
 {k:'wa',n:'WhatsApp Business API',i:'💬',d:'Customer chats come into this CRM and the team replies from the tracker.',hook:1,
  f:[['provider','Provider','sel',['Meta WhatsApp Cloud API','BotBees','Interakt','AiSensy','Wati','Gupshup']],['number','WhatsApp number','txt','+91 9xxxx xxxxx'],['pnid','Phone number ID','txt','From Meta → WhatsApp → API setup'],['waba','WhatsApp Business Account ID','txt','15–16 digits']],
  s:[['token','Permanent access token (or provider API key)']],help:'Meta Business → WhatsApp → API setup. Paste the webhook URL and verify token below into “Configuration → Webhook”, and tick “messages”.'},
 {k:'call',n:'Calling line (IVR / virtual number)',i:'📞',d:'Incoming calls ring the right person (see Automation) and every call is logged on the customer, missed calls become leads.',hook:1,
  f:[['provider','Provider','sel',['Superfone','Exotel','Knowlarity','MyOperator','Ozonetel','Tata Tele Business','Twilio']],['number','Virtual / business number','txt','+91 …'],['ext','Agent extensions (optional)','txt','e.g. Neetu 101, Balaji 102']],
  s:[['sid','Account SID / API key'],['token','API token / secret']],help:'In the provider panel set the “call event / status callback” URL to the webhook URL below.'},
 {k:'meta',n:'Facebook & Instagram lead ads',i:'📣',d:'Every lead form filled on your Meta ads lands here as a New lead with its campaign name.',hook:1,
  f:[['page','Facebook page name','txt','e.g. JDAC Logistics'],['pageid','Page ID','txt','Page → About → Page transparency'],['acct','Ad account ID','txt','act_…'],['forms','Lead form IDs (comma separated, optional)','txt','Blank = all forms on this page']],
  s:[['token','Page access token']],help:'Meta app → Webhooks → Page → subscribe “leadgen”, using the webhook URL and verify token below.'},
 {k:'igdm',n:'Instagram & Messenger messages',i:'📷',d:'DMs on Instagram and Facebook Messenger open as chats in this CRM.',hook:1,
  f:[['ig','Instagram handle','txt','@…'],['pageid','Facebook page ID','txt','']],s:[['token','Page access token (with messaging permission)']],help:'Meta app → Webhooks → Instagram + Page → subscribe “messages”.'},
 {k:'gads',n:'Google Ads lead forms',i:'🔎',d:'Leads from Google lead form assets come straight in.',hook:1,
  f:[['cust','Google Ads customer ID','txt','123-456-7890'],['camp','Campaigns (optional)','txt','']],s:[['key','Webhook key (you choose it)']],help:'Google Ads → Assets → Lead form → “Export leads” → Webhook: paste the URL below and the same key.'},
 {k:'web',n:'Website / landing page form',i:'🌐',d:'Any form on your website or landing page (WordPress, Elementor, custom) creates a lead.',hook:1,
  f:[['site','Website / page URL','txt','https://…']],s:[],help:'Send the form to the webhook URL below (WordPress: WPForms/Elementor “Webhook” action). Fields: name, phone, email, message.'},
 {k:'jd',n:'JustDial',i:'📒',d:'JustDial enquiries arrive as new leads.',hook:1,f:[['listing','Listing name / ID','txt','']],s:[['key','JustDial API key']],help:'Ask your JustDial account manager to push leads to the webhook URL below.'},
 {k:'im',n:'IndiaMART',i:'🏭',d:'IndiaMART buy-leads and enquiries are pulled in every few minutes.',hook:0,f:[['gl','IndiaMART account / GLID','txt','']],s:[['key','IndiaMART CRM key']],help:'IndiaMART Lead Manager → Settings → CRM integration → generate the CRM key.'},
 {k:'mail',n:'Email inbox',i:'✉️',d:'Emails sent to this address show on the customer and as leads if new.',hook:0,f:[['addr','Email address','txt','e.g. sales@jdac.in']],s:[],help:'Uses the company mail server (Email in Communication).'}];
const cmhCos=()=>CM_CO.map(x=>x[0]);
const cmhFks=co=>{const L=typeof cmSegs==='function'&&cmSegs(co);return L?L.map(x=>[co+':'+x[0],x[1]]):[[co,(CM_FUN[co]||{}).n||'Customers']]};
const cmhConn=(co,k)=>((D.cmConn=D.cmConn||{})[co]=D.cmConn[co]||{})[k]=(D.cmConn[co][k]||{});
const cmhKeys=(co,k)=>((S.cmKeys||{})[co+':'+k]||{}).f||{};
const cmhState=(co,c)=>{const x=((D.cmConn||{})[co]||{})[c.k]||{};if(x.last)return ['live','Live · last lead '+fmt(x.last)];const has=c.f.some(f=>x[f[0]]&&f[2]!=='sel')||Object.keys(cmhKeys(co,c.k)).length;return has?['saved','Details saved · waiting for the first lead']:['off','Not connected']};
const cmhHook=(co,k)=>API+'/api/hook/'+k+'/'+co;
const cmhLeads=co=>(D.wa||[]).filter(c=>(cmInfo(co)[2]||[]).includes(c.team)).length;
async function cmhPullKeys(){if(!cmLive()||!isAdm())return;try{const r=await lapi('GET','/api/cm/keys');S.cmKeys=r.keys||{};if(document.querySelector('.cmhub'))A.cmHubRe()}catch(x){}}
/* ---------- all CRMs ---------- */
function cmhList(){return `<div class="cmhub"><h2>CRMs &amp; connections</h2><p class="xs mut">Every company CRM, its departments, team and connections. Tap Edit to set one up.</p>
 <div class="cmhsum"><div><b>${cmhCos().length}</b><small>Companies</small></div><div><b>${cmhCos().reduce((a,co)=>a+cmhFks(co).length,0)}</b><small>CRMs</small></div><div><b>${cmhCos().reduce((a,co)=>a+CMH_CONN.filter(c=>cmhState(co,c)[0]!=='off').length,0)}</b><small>Connections set</small></div><div><b>${(D.wa||[]).length}</b><small>Leads</small></div></div>
 <div class="cmhl">${cmhCos().map(co=>{const x=cmInfo(co),n=cmNum(co),fks=cmhFks(co),team=[...new Set(fks.flatMap(f=>crmTeamOf(f[0])))];
  return `<div class="cmhr" style="--cc:${x[4]}"><span class="cmhav">${h(x[3].slice(0,2).toUpperCase())}</span><div class="cmhb"><b>${h(x[1])}</b><small>${n.vn||n.wa?'📞 '+h(n.vn||'—')+' · 💬 '+h(n.wa||'—'):'No number yet'}</small>
   <div class="cmhd">${fks.map(f=>`<span>${h(f[1])}</span>`).join('')}<em>${cmhLeads(co)} leads</em></div>
   <div class="cmhc">${CMH_CONN.map(c=>{const s=cmhState(co,c);return `<i class="${s[0]}" title="${h(c.n)}: ${h(s[1])}">${c.i}</i>`}).join('')}</div></div>
   <div class="cmht">${team.slice(0,4).map(k=>`<span title="${h(nm(k))}">${av(nm(k),'xs')}</span>`).join('')}${team.length>4?`<em>+${team.length-4}</em>`:''}</div>
   <button class="btn sm" data-a="cmhEdit" data-k="${co}">Edit</button></div>`}).join('')}</div>
 <button class="btn sec w" style="margin-top:12px" data-a="cmAddCo">＋ Add company / CRM</button></div>`}
/* ---------- one CRM ---------- */
function cmhEdit(co){const x=cmInfo(co),tab=S.cmhT||'conn',n=cmNum(co),fks=cmhFks(co);
 const tabs=[['prof','Profile'],['team','Team'],['conn','Connections'],['auto','Automation']];
 let body='';
 if(tab==='prof')body=`<label for="cmhN">Name</label><input id="cmhN" value="${h(x[1])}"><label>Departments / CRMs</label><div class="cmhd big">${fks.map(f=>`<span>${h(f[1])}</span>`).join('')}</div><p class="xs mut">Add another department (e.g. Vendors) with “Add company / CRM” on the same number.</p>
  <div class="grid g2"><div><label for="cmhV">Calling number</label><input id="cmhV" value="${h(n.vn||'')}" placeholder="+91 …"></div><div><label for="cmhW">WhatsApp number</label><input id="cmhW" value="${h(n.wa||'')}" placeholder="+91 …"></div></div>
  <label>Colour</label><div class="cmhcol">${['#02496A','#0B4F6C','#7A2E8E','#7a4a26','#139B5F','#0796A6','#C2410C','#24408E'].map(c=>`<button data-a="cmhCol" data-c="${c}" class="${x[4]===c?'on':''}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div>
  <button class="btn w" style="margin-top:14px" data-a="cmhProfSave" data-k="${co}">Save profile</button>`;
 if(tab==='team')body=fks.map(([fk,l])=>`<div class="cmhbox"><b>${h(l)}</b><p class="xs mut">Can own leads and reply in this CRM</p><div class="crs-pool">${STAFF.filter(k=>P[k]&&!['sameer','nayan'].includes(k)&&P[k].kind!=='partner'&&!(typeof isZen==='function'&&isZen(k))).map(k=>`<label><input type="checkbox" class="cmhTm" data-fk="${fk}" value="${k}" ${crmTeamOf(fk).includes(k)?'checked':''}> ${h(nmF(k))}</label>`).join('')}</div></div>`).join('')+`<button class="btn w" data-a="cmhTeamSave" data-k="${co}">Save team</button>`;
 if(tab==='conn')body=`${!cmLive()?'<div class="cmhwarn">Sign in with your tracker login to save API keys — keys are kept on the tracker server only.</div>':''}`+CMH_CONN.map(c=>{const s=cmhState(co,c),v=cmhConn(co,c.k),K=cmhKeys(co,c.k),open=S.cmhO===c.k;
  return `<div class="cmhcon ${open?'open':''}"><button class="cmhch" data-a="cmhO" data-t="${c.k}"><span class="cmhci">${c.i}</span><span class="cmhcb"><b>${h(c.n)}</b><small>${h(c.d)}</small></span><span class="cmhst ${s[0]}">${s[0]==='live'?'● Live':s[0]==='saved'?'● Set up':'Connect'}</span></button>
  ${open?`<div class="cmhcf"><p class="xs mut">${h(c.help)}</p>${c.f.map(f=>`<label for="cf_${f[0]}">${h(f[1])}</label>${f[2]==='sel'?`<select id="cf_${f[0]}">${f[3].map(o=>`<option ${v[f[0]]===o?'selected':''}>${h(o)}</option>`).join('')}</select>`:`<input id="cf_${f[0]}" value="${h(v[f[0]]||'')}" placeholder="${h(f[3]||'')}">`}`).join('')}
   ${c.s.map(f=>`<label for="cs_${f[0]}">${h(f[1])} ${K[f[0]]?`<span class="cmhok">saved ${h(K[f[0]])}</span>`:''}</label><input id="cs_${f[0]}" type="password" autocomplete="off" placeholder="${K[f[0]]?'Leave blank to keep the saved one':'Paste here'}">`).join('')}
   ${c.hook?`<div class="cmhhook"><small>Webhook URL (paste in ${h(c.n.split(' ')[0])})</small><code>${h(cmhHook(co,c.k))}</code><button class="btn sm sec" data-a="cmhCopy" data-l="${h(cmhHook(co,c.k))}">Copy</button>${['wa','meta','igdm'].includes(c.k)?`<small>Verify token</small><code>jdac-${h(co)}</code><button class="btn sm sec" data-a="cmhCopy" data-l="jdac-${h(co)}">Copy</button>`:''}</div>`:''}
   <div class="row" style="gap:8px;margin-top:10px"><button class="btn" style="flex:1" data-a="cmhConnSave" data-k="${co}" data-t="${c.k}">Save</button>${s[0]!=='off'?`<button class="btn sec" data-a="cmhConnOff" data-k="${co}" data-t="${c.k}">Disconnect</button>`:''}</div></div>`:''}</div>`}).join('')+`<p class="xs mut" style="margin-top:10px">Status turns <b style="color:#1F9D55">Live</b> when the first lead or message arrives through that connection.</p>`;
 if(tab==='auto')body=fks.map(([fk,l])=>{const c=D.crmCfg[fk]||{},as={pickup:'Whoever replies first',rr:'Take turns',fixed:'Always '+nmF(c.fixed||''),manual:'Unassigned'}[c.assign||'pickup'],rules=Object.entries(c.cols||{}).filter(([,r])=>r.to||r.days).length;
  return `<div class="cmhbox"><b>${h(l)}</b><p class="xs mut">New leads: ${h(as)} · Returning customers: ${c.route==='owner'?'lead owner':c.route==='all'?'whole team':'last to chat'} · ${rules} stage rule${rules===1?'':'s'}</p><button class="btn sm" data-a="cmhAuto" data-fk="${fk}">Open automation rules</button></div>`}).join('');
 return `<div class="cmhub"><button class="crmback" data-a="cmHub">${ic('back')}All CRMs</button><div class="cmhtop" style="--cc:${x[4]}"><span class="cmhav">${h(x[3].slice(0,2).toUpperCase())}</span><div><h2>${h(x[1])}</h2><small>${fks.map(f=>h(f[1])).join(' · ')} · ${cmhLeads(co)} leads</small></div></div>
 <div class="cmhtabs">${tabs.map(([k,l])=>`<button class="${tab===k?'on':''}" data-a="cmhT" data-t="${k}" data-k="${co}">${l}</button>`).join('')}</div>${body}</div>`}
A.cmHub=()=>{S.cmdd=false;S.cmhK=null;if(!isAdm())return toast('Only Darshan and Nameera manage CRMs');sheet(cmhList());cmhPullKeys()};
A.cmNums=A.cmHub;
A.cmHubRe=()=>{const sh=document.querySelector('.sheet');const top=sh?sh.scrollTop:0;sheet(S.cmhK?cmhEdit(S.cmhK):cmhList());const s2=document.querySelector('.sheet');if(s2)s2.scrollTop=top};
A.cmhEdit=e=>{S.cmhK=e.dataset.k;S.cmhT='conn';S.cmhO=null;sheet(cmhEdit(S.cmhK));cmhPullKeys()};
A.cmhT=e=>{S.cmhT=e.dataset.t;sheet(cmhEdit(e.dataset.k))};
A.cmhO=e=>{S.cmhO=S.cmhO===e.dataset.t?null:e.dataset.t;A.cmHubRe()};
A.cmhCopy=e=>{try{navigator.clipboard.writeText(e.dataset.l);toast('Copied')}catch(x){toast(e.dataset.l)}};
A.cmhCol=e=>{document.querySelectorAll('.cmhcol button').forEach(b=>b.classList.toggle('on',b===e))};
A.cmhProfSave=e=>{const co=e.dataset.k,i=CM_CO.findIndex(x=>x[0]===co),nn=val('cmhN').trim(),col=(document.querySelector('.cmhcol .on')||{}).dataset;if(!nn)return toast('Enter a name');
 D.comNums[co]=Object.assign(D.comNums[co]||{},{vn:val('cmhV').trim(),wa:val('cmhW').trim()});(D.cmProf=D.cmProf||{})[co]={n:nn,c:col&&col.c||CM_CO[i][4]};cmhApplyProf();save();render();A.cmHubRe();toast('Profile saved')};
A.cmhTeamSave=e=>{const by={};document.querySelectorAll('.cmhTm').forEach(x=>{(by[x.dataset.fk]=by[x.dataset.fk]||[]);if(x.checked)by[x.dataset.fk].push(x.value)});
 if(Object.values(by).some(L=>!L.length))return toast('Each CRM needs at least one person');Object.entries(by).forEach(([fk,L])=>{const c=crmCfgOf(fk);c.team=L;c.pool=(c.pool||[]).filter(k=>L.includes(k))});save();render();toast('Team saved')};
A.cmhAuto=e=>sheet(`<button class="crmback" data-a="cmhBackEdit">${ic('back')}Back to ${h(cmInfo(S.cmhK)[1])}</button>`+crmSetHTML(e.dataset.fk));
A.cmhBackEdit=()=>sheet(cmhEdit(S.cmhK));
A.cmhConnSave=async e=>{const co=e.dataset.k,c=CMH_CONN.find(x=>x.k===e.dataset.t),v=cmhConn(co,c.k);c.f.forEach(f=>{const el=document.getElementById('cf_'+f[0]);if(el)v[f[0]]=el.value.trim()});v.at=TODAY;v.by=S.me;
 if(c.k==='wa'&&v.number){D.comNums[co]=Object.assign(D.comNums[co]||{},{wa:v.number})}if(c.k==='call'&&v.number){D.comNums[co]=Object.assign(D.comNums[co]||{},{vn:v.number})}
 const sec={};c.s.forEach(f=>{const el=document.getElementById('cs_'+f[0]);if(el&&el.value.trim())sec[f[0]]=el.value.trim()});save();
 if(Object.keys(sec).length){if(!cmLive()){toast('Details saved · sign in to save the keys on the server');A.cmHubRe();return}try{await lapi('POST','/api/cm/keys',{co,type:c.k,secrets:sec});await cmhPullKeys();toast('Saved · keys stored on the server')}catch(x){toast('Keys not saved: '+x.message)}}else toast('Saved');render();A.cmHubRe()};
A.cmhConnOff=async e=>{const co=e.dataset.k,c=CMH_CONN.find(x=>x.k===e.dataset.t);delete (D.cmConn[co]||{})[c.k];save();if(cmLive()&&c.s.length){try{await lapi('POST','/api/cm/keys',{co,type:c.k,secrets:Object.fromEntries(c.s.map(f=>[f[0],'']))});await cmhPullKeys()}catch(x){}}toast(c.n+' disconnected');A.cmHubRe()};
function cmhApplyProf(){Object.entries(D.cmProf||{}).forEach(([co,p])=>{const r=CM_CO.find(x=>x[0]===co);if(r){if(p.n)r[1]=p.n;if(p.c)r[4]=p.c}})}
cmhApplyProf();
/* company picker: "Manage CRMs" instead of the bare number editor */
{const _ch=chatHead;chatHead=function(){const o=_ch.apply(this,arguments);return o.replace('data-a="cmNums">Edit numbers</button>','data-a="cmHub">⚙ Manage CRMs</button>')}}
/* CRM settings sheet: link to the full CRM profile */
{const _cs=crmSetHTML;crmSetHTML=function(fk){return _cs(fk).replace('<h2>CRM settings</h2>',`<h2>CRM settings</h2><button class="lnk cmhlink" data-a="cmhEdit" data-k="${fk.split(':')[0]}">Numbers, team &amp; connections ›</button>`)}}
document.head.insertAdjacentHTML('beforeend',`<style>
.sheet:has(.cmhub){max-width:780px!important;width:min(780px,96vw)!important}
.cmhub h2{margin:0 0 2px}.cmhub label{margin-top:10px}.cmhub .crs-pool label{margin:0!important}.crs-pool input{min-height:0!important;height:16px!important;width:16px!important;padding:0!important}
.cmhsum{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}.cmhsum>div{background:#F5F7FB;border-radius:12px;padding:10px}.cmhsum b{display:block;font-size:20px;color:#24408E}.cmhsum small{font-size:11.5px;color:var(--mut)}
.cmhl{display:flex;flex-direction:column;gap:8px}.cmhr{display:flex;align-items:center;gap:12px;border:1px solid var(--line);border-left:5px solid var(--cc);border-radius:14px;padding:12px}
.cmhav{width:44px;height:44px;border-radius:13px;background:var(--cc);color:#fff;display:grid;place-items:center;font-weight:800;flex:none}
.cmhb{flex:1;min-width:0}.cmhb>b{font-size:15px}.cmhb>small{display:block;font-size:12px;color:var(--mut)}
.cmhd{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;align-items:center}.cmhd span{background:#EEF3FF;color:#24408E;border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:700}.cmhd em{font-style:normal;font-size:11.5px;color:var(--mut)}.cmhd.big span{font-size:13px;padding:4px 12px}
.cmhc{display:flex;gap:4px;margin-top:6px}.cmhc i{font-style:normal;width:24px;height:24px;border-radius:7px;display:grid;place-items:center;font-size:13px;background:#F2F4F7;filter:grayscale(1);opacity:.45}.cmhc i.saved{background:#FFF4E5;filter:none;opacity:1}.cmhc i.live{background:#E8F7EE;filter:none;opacity:1;box-shadow:inset 0 0 0 1.5px #1F9D55}
.cmht{display:flex;align-items:center}.cmht>span{margin-left:-6px;border:2px solid #fff;border-radius:50%;display:flex}.cmht em{font-style:normal;font-size:11px;color:var(--mut);margin-left:4px}
.cmhtop{display:flex;gap:12px;align-items:center;margin:6px 0 10px}.cmhtop small{color:var(--mut);font-size:12.5px}
.cmhtabs{display:flex;gap:4px;background:#F2F4F7;border-radius:12px;padding:4px;margin-bottom:12px}.cmhtabs button{flex:1;border:0;background:none;border-radius:9px;padding:8px;font:inherit;font-weight:700;font-size:13px;color:#475467;cursor:pointer}.cmhtabs button.on{background:#fff;color:#24408E;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.cmhcon{border:1px solid var(--line);border-radius:14px;margin:8px 0;overflow:hidden}.cmhcon.open{border-color:#B9C6E4}
.cmhch{display:flex;gap:12px;align-items:center;width:100%;border:0;background:#fff;padding:12px;text-align:left;font:inherit;cursor:pointer}.cmhci{width:40px;height:40px;border-radius:12px;background:#F5F7FB;display:grid;place-items:center;font-size:19px;flex:none}
.cmhcb{flex:1;min-width:0}.cmhcb b{display:block;font-size:14px}.cmhcb small{display:block;font-size:12px;color:var(--mut);line-height:1.35}
.cmhst{flex:none;font-size:12px;font-weight:800;border-radius:999px;padding:4px 10px;background:#24408E;color:#fff}.cmhst.saved{background:#FFF4E5;color:#B45309}.cmhst.live{background:#E8F7EE;color:#157F43}
.cmhcf{padding:0 14px 14px;border-top:1px solid var(--line);background:#FAFBFD}.cmhcf p{margin:10px 0 0}
.cmhok{font-weight:600;color:#157F43;font-size:11.5px;margin-left:6px}
.cmhhook{display:grid;grid-template-columns:1fr auto;gap:4px 8px;align-items:center;margin-top:12px;background:#fff;border:1px dashed #C9D3E8;border-radius:12px;padding:10px}.cmhhook small{grid-column:1/-1;font-size:11px;font-weight:700;color:var(--mut);text-transform:uppercase;letter-spacing:.04em}.cmhhook code{font-size:12px;word-break:break-all;background:#F2F4F7;border-radius:8px;padding:6px 8px}
.cmhbox{border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:10px}.cmhbox>b{font-size:14px}
.cmhcol{display:flex;gap:8px}.cmhcol button{width:30px;height:30px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px var(--line);cursor:pointer}.cmhcol button.on{box-shadow:0 0 0 2px #101828}
.cmhwarn{background:#FFF4E5;color:#92400E;border-radius:12px;padding:10px 12px;font-size:12.5px;margin-bottom:8px}
.cmhlink{display:block;margin:2px 0 6px;color:#24408E;font-weight:700}
@media(max-width:640px){.crs-pool label{min-height:0!important;padding:5px 11px!important;font-size:13px!important}.cmhtabs{overflow-x:auto;scrollbar-width:none}.cmhtabs button{flex:none;padding:8px 12px}.cmhsum{grid-template-columns:repeat(2,1fr)}.cmhr{flex-wrap:wrap}.cmht{order:3}}
</style>`);
