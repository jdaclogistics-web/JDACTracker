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
function mlAdd(x){if(!Array.isArray(D.wa))D.wa=[];if(D.wa.some(c=>c.metaId===x.id))return false;
 const ph=String(x.ph||''),dup=ph&&D.wa.find(c=>telOf(c.ph||'').slice(-10)===ph&&(c.seg||'')===x.seg);
 const d=String(x.created||'').slice(0,10)||TODAY,tm=new Date(x.created||Date.now()).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Kolkata'}),desc=mlQA(x);
 if(dup){dup.metaId=x.id;dup.ms=[...(dup.ms||[]),{f:'note',by:'darshan',t:'Filled the lead form again\n\n'+desc,at:tm,d}];dup.unread=(dup.unread||0)+1;waLog(dup,'New lead form entry');return true}
 const team=x.co==='log'?'cse':((CM_CO.find(k=>k[0]===x.co)||[,,[x.co]])[2][0]||x.co);
 D.wa.unshift({id:nid('w'),metaId:x.id,co:x.co||'',n:x.n,ph:ph?ph.replace(/(\d{5})(\d{5})/,'$1 $2'):'',email:x.email||'',city:x.city||'',team,seg:x.seg||'',to:x.to&&P[x.to]?x.to:null,stg:'New lead',tags:[x.platform==='web'?'Website lead':'Meta lead'],lab:[],unread:1,
  at:d,created:d,src:x.platform==='web'?'Website · '+(x.formName||'form'):x.platform==='ig'?'Instagram lead ad':'Facebook lead ad',campName:x.camp||'',adset:x.adset||'',form:x.formName||'',qa:x.qa||[],desc,
  log:[{at:d,t:(x.platform==='web'?'Lead from website form':'Lead from Meta form')+(x.camp?' · '+x.camp:'')}],ms:[{f:'note',by:'darshan',t:desc,at:tm,d}]});return true}
async function mlPull(){if(ML.busy||!(typeof cmLive==='function'&&cmLive()))return;ML.busy=true;try{
 const r=await lapi('GET','/api/crm/leads?since='+encodeURIComponent(D.mlSince||''));let n=0,fr=0;
 (r.leads||[]).forEach(x=>{if(mlAdd(x)){n++;if(x.seg==='fr')fr++}});
 const last=(r.leads||[]).map(x=>x.srv).sort().pop();if(last)D.mlSince=last;D.mlPoll=r.poll||{};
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
