/* ===================== Meta lead ads → CRM (11 Dec 2026) =====================
   • New CRM under JDAC Logistics: "Franchisee leads" (next to Customers and Transport partners), with its own funnel.
   • Every Facebook / Instagram lead form lead is read from the tracker server (which gets them from Meta by webhook and
     a 5-minute check) and lands on the board as a New lead: name, number, and every form question with its answer
     shown as the lead's description (first note on the customer). Franchise campaigns/forms → Franchisee leads;
     other JDAC lead forms → Customers CRM.
   • Checked on load and every minute while the panel is open; a lead is never added twice. */
CM_SEGS.log=[...(CM_SEGS.log||[]).filter(x=>x[0]!=='fr'),['fr','Franchisee']];
if(typeof SEG_NM!=='undefined'&&SEG_NM.log)SEG_NM.log.fr=['JDAC Logistics · Franchisee','LF'];
CM_FUN['log:fr']={n:'Franchisee CRM',cols:cmMk([['new','New lead','#2F6BE0'],['con','Contacted','#0B6E8A'],['int','Interested','#B8860B'],['meet','Meeting / office visit','#7A2E8E'],['docs','Agreement · documents','#0796A6'],['done','Franchisee onboarded','#1F9D55'],['lost','Not interested','#C0392B']])};
if(!D.crmCfg['log:fr'])D.crmCfg['log:fr']={assign:'manual',pool:[],route:'owner',cols:{},team:['darshan','nameera'].filter(k=>P[k])};
const ML={busy:false};
const mlQA=x=>{const L=(x.qa||[]).filter(([q])=>!/^(full name|first name|last name|phone number)$/i.test(q));
 return `📋 Facebook lead form${x.formName?' · '+x.formName:''}\n`+
  [x.camp&&'Campaign: '+x.camp,x.adset&&'Ad set: '+x.adset,x.ad&&'Ad: '+x.ad,x.platform&&'Came from: '+({ig:'Instagram',fb:'Facebook'}[x.platform]||x.platform)].filter(Boolean).join('\n')+
  `\n\nName: ${x.n}\nPhone: ${x.ph?'+91 '+x.ph:'—'}${x.email?'\nEmail: '+x.email:''}`+
  (L.length?'\n\nQuestions asked on the form:\n'+L.map(([q,a],i)=>`${i+1}. ${q}\n   → ${a||'—'}`).join('\n'):'')};
function mlAdd(x){if(!Array.isArray(D.wa))D.wa=[];if(x.hidden){const n0=D.wa.length;D.wa=D.wa.filter(c=>c.metaId!==x.id);if(D.wa.length!==n0)save();return false} /* 16 Dec: removed test lead *//* 18 Dec: a lead deleted to Recovery must not come back on the next sync */if((D.waTrash||[]).some(r=>r&&r.c&&r.c.metaId===x.id))return false;{const ex=D.wa.find(c=>c.metaId===x.id);if(ex){/* 18 Dec: fill in ad details on older leads */let ch=0;[['campName',x.camp],['metaForm',x.form],['adset',x.adset],['ad',x.ad],['plat',x.platform],['ctm',x.created&&new Date(x.created).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Kolkata'})]].forEach(([k,v])=>{if(v&&!ex[k]){ex[k]=v;ch=1}});if(ch)save();return false}}
 const ph=String(x.ph||''),dup=ph&&D.wa.find(c=>telOf(c.ph||'').slice(-10)===ph&&(c.seg||'')===x.seg);
 const d=String(x.created||'').slice(0,10)||TODAY,tm=new Date(x.created||Date.now()).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Kolkata'}),desc=mlQA(x);
 if(dup){dup.metaId=x.id;dup.ms=[...(dup.ms||[]),{f:'note',by:'darshan',t:'Filled the lead form again\n\n'+desc,at:tm,d}];dup.unread=(dup.unread||0)+1;waLog(dup,'New lead form entry');return true}
 const team=x.co==='log'?'cse':((CM_CO.find(k=>k[0]===x.co)||[,,[x.co]])[2][0]||x.co);
 D.wa.unshift({id:nid('w'),metaId:x.id,co:x.co||'',n:x.n,ph:ph?ph.replace(/(\d{5})(\d{5})/,'$1 $2'):'',email:x.email||'',city:x.city||'',team,seg:x.seg||'',to:x.to&&P[x.to]?x.to:null,stg:'New lead',tags:[x.platform==='web'?'Website lead':'Meta lead'],lab:[],unread:1,
  at:d,created:d,ctm:tm,src:x.platform==='web'?'Website · '+(x.formName||'form'):x.platform==='ig'?'Instagram lead ad':'Facebook lead ad',campName:x.camp||'',adset:x.adset||'',ad:x.ad||'',plat:x.platform||'',metaForm:x.form||'',organic:!!x.organic,page:x.page||'',form:x.formName||'',qa:x.qa||[],desc,
  log:[{at:d,t:(x.platform==='web'?'Lead from website form':'Lead from Meta form')+(x.camp?' · '+x.camp:'')}],ms:[{f:'note',by:'darshan',t:desc,at:tm,d}]});return true}
async function mlPull(){if(ML.busy||!(typeof cmLive==='function'&&cmLive())||(typeof WAI!=='undefined'&&!WAI.ok))return;ML.busy=true;try{
 let r,n=0,fr=0,last,pg=0;do{r=await lapi('GET','/api/crm/leads?since='+encodeURIComponent(D.mlSince||''));
 (r.leads||[]).forEach(x=>{if(mlAdd(x)){n++;if(x.seg==='fr')fr++}});
 last=(r.leads||[]).map(x=>x.srv).sort().pop();if(last)D.mlSince=last;D.mlPoll=r.poll||{}}while((r.leads||[]).length>=500&&++pg<30);/* 29 Dec: catch up in one go, not 500 a minute */
 if(n){save();if(!document.querySelector('.sheet'))render();toast(`${n} new lead${n>1?'s':''}${fr?` · ${fr} franchisee`:''}`)}else if(last)save()}catch(x){}ML.busy=false}
A.mlPullNow=async()=>{if(!cmLive())return toast('Log in to the server first');toast('Checking Meta for new leads…');try{const r=await lapi('POST','/api/crm/leads/pull');await mlPull();toast(r.added?`${r.added} new lead${r.added>1?'s':''} from Meta`:'No new leads from Meta');const e=(D.mlPoll.log||{}).err;if(e)toast('Meta said: '+e)}catch(x){toast('Could not check: '+x.message)}};
/* "Fetch leads now" + last-check status on the Franchisee leads board (admins) */
{const _r=render;render=function(){const out=_r.apply(this,arguments);try{if(isAdm()&&(S.v==='crm'||S.v==='chat')&&typeof cmFk==='function'&&cmFk()==='log:fr'){const bar=document.querySelector('.cmbar');if(bar&&!bar.querySelector('.mlbar')){const p=(D.mlPoll||{}).log;
 bar.insertAdjacentHTML('beforeend',`<div class="mlbar" style="display:flex;gap:8px;align-items:center;margin-left:auto;font-size:12px"><span class="mut">${!p?'Meta not connected yet':p.err?'⚠ Meta: '+h(p.err.slice(0,80)):'Meta checked '+new Date(p.at).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</span><button class="btn sm sec" data-a="mlPullNow">Fetch leads now</button></div>`)}}}catch(x){}return out}}
setTimeout(mlPull,3000);setInterval(()=>{if(document.visibilityState==='visible')mlPull()},60000);

/* Phone / bell alert "New lead · <company> · <CRM>" → tap opens that lead (12 Dec 2026). Alert carries taskId "lead:<id>". */
{const _o=tkOpenFromAlert;tkOpenFromAlert=function(id){const k=String(id||'');if(!k.startsWith('lead:'))return _o.apply(this,arguments);
 const mid=k.slice(5),c=(D.wa||[]).find(x=>x.metaId===mid);if(!c){mlPull();return false}
 S.v='crm';S.chm='crm';S.cmco=c.co||(mid.startsWith('web-')?mid.split('-')[1]:'log');S.cmseg=c.seg||'';try{closeM()}catch(x){}render();
 setTimeout(()=>{try{A.cmOpen({dataset:{id:c.id,tab:'chat'}})}catch(x){}},120);return true}}
/* pull as soon as the panel comes back to the screen (after tapping an alert) */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')mlPull()});

/* 16 Dec (Darshan): the server gives each new lead to ONE person of the CRM team (taking turns) and only that person is alerted.
   The CRM teams set here (admins) are copied to the server so it knows who is in each CRM. */
{let crmSent='';const crmSlim=()=>{const o={};Object.entries(D.crmCfg||{}).forEach(([fk,c])=>{if(c&&Array.isArray(c.team))o[fk]={team:c.team,assign:c.assign||'rr',fixed:c.fixed||''}});return JSON.stringify(o)};
 const crmCfgSync=async()=>{try{if(!isAdm()||!(typeof cmLive==='function'&&cmLive()))return;const j=crmSlim();if(j===crmSent||j==='{}')return;await lapi('POST','/api/team/settings',{settings:{crmCfg:JSON.parse(j)}});crmSent=j}catch(x){}};
 setTimeout(crmCfgSync,6000);setInterval(crmCfgSync,15000)}

/* 16 Dec (Darshan): "🧹 Clean test leads" — Darshan / Nameera tick the test leads made while building the panel and remove them.
   Leads that look like tests are ticked already (test / dummy names, staff names, fake numbers, Meta test-tool data). Real leads stay. */
const mlIsLead=c=>!!(c&&(c.metaId||(c.tags||[]).some(t=>/meta lead|website lead/i.test(t))||/lead ad|website/i.test(c.src||'')));
function mlLooksTest(c){const n=String(c.n||'').trim(),nl=n.toLowerCase(),ph=String(c.ph||'').replace(/\D/g,'').slice(-10),all=JSON.stringify(c.qa||[])+' '+(c.desc||'');
 if(/test lead|dummy data|<test/i.test(all))return 'Meta test data';
 if(/\b(test|testing|dummy|demo|sample|asdf|qwerty|xyz|abc)\b/i.test(nl)||n.length<=2)return 'test name';
 if(STAFF.some(k=>P[k]&&String(P[k].n||'').trim().toLowerCase()===nl)||/^(darshan|nameera)\b/.test(nl))return 'our staff';
 if(ph&&(!/^[6-9]\d{9}$/.test(ph)||/^(\d)\1{9}$/.test(ph)||/^(1234567890|9876543210|9999999999)$/.test(ph)))return 'fake number';
 if(!mlIsLead(c))return '';return ''}
A.mlClean=()=>{if(!(typeof isTop==='function'?isTop():isAdm()))return toast('Only Darshan and Nameera');const L=(D.wa||[]).filter(c=>mlIsLead(c)||mlLooksTest(c));S.mlSel=new Set(L.filter(c=>mlLooksTest(c)).map(c=>c.id));mlCleanDraw()};
function mlCleanDraw(){const L=(D.wa||[]).filter(c=>mlIsLead(c)||mlLooksTest(c)).sort((a,b)=>(mlLooksTest(b)?1:0)-(mlLooksTest(a)?1:0)||String(b.created||'').localeCompare(String(a.created||'')));
 sheet(`<div class="ctsh"><h2>🧹 Clean test leads</h2><p class="ctnote">Ticked = will be removed from every CRM and every panel. Leads that look like tests are ticked for you — untick any real lead, tick any other test. ${S.mlSel.size} of ${L.length} ticked.</p>
 <div style="display:flex;gap:8px;margin:8px 0"><button class="btn sm sec" data-a="mlCAll">Tick all</button><button class="btn sm sec" data-a="mlCNone">Untick all</button></div>
 <div class="mlcl" style="max-height:52vh;overflow:auto;border:1px solid var(--line);border-radius:10px">${L.map(c=>{const w=mlLooksTest(c);return `<label style="display:flex;gap:10px;align-items:center;padding:8px 10px;border-bottom:1px solid var(--line);cursor:pointer"><input type="checkbox" class="mlck" data-a="mlCTog" data-id="${h(c.id)}" ${S.mlSel.has(c.id)?'checked':''}><span style="flex:1;min-width:0"><b>${h(c.n||'—')}</b> <span class="xs mut">${h(c.ph||'')}</span><br><span class="xs mut">${h(c.src||'')} · ${h(String(c.created||c.at||'').slice(0,10))}${c.campName?' · '+h(c.campName):''}</span></span>${w?`<span class="xs" style="color:#C0392B;font-weight:600">${h(w)}</span>`:''}</label>`}).join('')}</div>
 <button class="btn" style="width:100%;margin-top:12px;background:#C0392B" data-a="mlCGo">Remove ${S.mlSel.size} ticked lead${S.mlSel.size===1?'':'s'}</button></div>`)}
A.mlCTog=e=>{const id=e.dataset.id;if(S.mlSel.has(id))S.mlSel.delete(id);else S.mlSel.add(id);const b=document.querySelector('.sheet div[style*="overflow:auto"]'),t=b?b.scrollTop:0;mlCleanDraw();const s2=document.querySelector('.sheet div[style*="overflow:auto"]');if(s2)s2.scrollTop=t};
A.mlCAll=()=>{(D.wa||[]).filter(c=>mlIsLead(c)||mlLooksTest(c)).forEach(c=>S.mlSel.add(c.id));mlCleanDraw()};
A.mlCNone=()=>{S.mlSel=new Set();mlCleanDraw()};
A.mlCGo=async()=>{const sel=(D.wa||[]).filter(c=>S.mlSel.has(c.id));if(!sel.length)return toast('Nothing ticked');
 const ids=sel.map(c=>c.metaId).filter(Boolean);if(ids.length){if(!cmLive())return toast('Log in to the server first');try{for(let i=0;i<ids.length;i+=200)await lapi('POST','/api/crm/leads/remove',{ids:ids.slice(i,i+200)})}catch(x){return toast('Could not remove: '+x.message)}}
 const kill=new Set(sel.map(c=>c.id));D.waTrash=D.waTrash||[];sel.forEach(c=>D.waTrash.push({c,at:new Date().toISOString(),by:S.me}));D.wa=D.wa.filter(c=>!kill.has(c.id));save();closeM();render();toast(sel.length+' test lead'+(sel.length===1?'':'s')+' removed')};
{const _r=render;render=function(){const out=_r.apply(this,arguments);try{if((typeof isTop==='function'?isTop():isAdm())&&(S.v==='crm'||S.v==='chat')){const bar=document.querySelector('.cmbar');if(false&&bar&&!bar.querySelector('.mlclean'))bar.insertAdjacentHTML('beforeend','<button class="btn sm sec mlclean" data-a="mlClean" style="margin-left:8px">🧹 Clean test leads</button>')}}catch(x){}return out}}
document.head.insertAdjacentHTML('beforeend','<style>.mlcl label{display:flex!important;flex-direction:row!important;align-items:center!important;gap:10px}.mlcl input.mlck{width:20px!important;height:20px!important;min-width:20px!important;max-width:20px!important;flex:0 0 20px!important;margin:0!important;padding:0!important;appearance:auto!important;-webkit-appearance:checkbox!important}.mlcl label>span{flex:1 1 auto!important;min-width:0;text-align:left;word-break:normal;white-space:normal}</style>'); /* 16 Dec: checkbox was stretched by the sheet's input style */
/* 16 Dec (Darshan): wipe every lead card outside the Franchisee CRM in this browser — they were all tests. Once per browser. */
{const wipe=()=>{try{if(D.crmWipe16||!Array.isArray(D.wa)||typeof crmFkOf!=='function')return;const n0=D.wa.length;D.wa=D.wa.filter(c=>crmFkOf(c)==='log:fr'||c.seg==='fr');D.crmWipe16=1;save();if(D.wa.length!==n0){try{render()}catch(x){}}}catch(x){}};setTimeout(wipe,1500)}
