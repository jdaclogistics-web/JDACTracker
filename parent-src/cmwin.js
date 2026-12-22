/* ===================== CRM lead window = like the task window (22 Dec 2026, Darshan) =====================
   Web (CRM page, wide screens): the lead opens as one big two-pane window.
   Left  — the customer: header, Call / WhatsApp / Email, stage · owner · source, note bar, Overview / Calls / Timeline / Details.
   Right — Everything (one feed: chat, notes, calls, history) · WhatsApp (chat + reply) · Notes · ✨ AI.
   AI chat: "make a quotation", "quotation for mail", "follow-up message", "summary"… The AI writes it from this lead's own chat and
   notes (it never invents a price — missing numbers become [placeholders]); then Send on WhatsApp / Send by Gmail / Copy in one tap.
   Phone and narrow screens keep the one-column panel. */
const LW2=()=>typeof isMob==='function'&&!isMob()&&window.innerWidth>=1000&&S.v==='crm';
S.lpR=S.lpR||'all';
const LPAI={};
const lwWho=m=>m.f==='c'?'Customer':m.f==='note'?'Note · '+nmF(m.by||S.me):(m.f&&P[m.f]?nmF(m.f):'Us');
function lwFeed(c){const E=[];(c.ms||[]).forEach((m,i)=>E.push({d:String(m.d||c.at||'').slice(0,10),tm:m.at||'',k:m.f==='c'?'in':m.f==='note'?'note':'out',who:lwWho(m),t:m.t||(m.kind?'📎 '+m.kind:''),i}));
 (c.log||[]).forEach(l=>{const s=String(l.at||'');E.push({d:s.slice(0,10),tm:s.length>10?s.slice(11,16):'',k:'ev',who:'',t:l.t||''})});
 E.sort((a,b)=>(a.d+a.tm).localeCompare(b.d+b.tm));let last='';
 return E.length?E.map(e=>{const day=e.d!==last?`<div class="lwday">${e.d===TODAY?'Today':h(fmt(e.d))}</div>`:'';last=e.d;
  return day+(e.k==='ev'?`<div class="lwev">• ${h(e.t)}${e.tm?` <span>${h(e.tm)}</span>`:''}</div>`:`<div class="lwm ${e.k}"><div class="lwmh"><b>${h(e.who)}</b><span>${h(e.tm)}</span></div><div class="lwmt">${h(e.t)}</div></div>`)}).join(''):'<div class="lwe">Nothing yet — chat, notes and calls with this customer show here.</div>'}
function lwAI(c){const L=LPAI[c.id]||[];return `<div class="lwai">${L.length?L.map((m,i)=>m.r==='me'?`<div class="lwq">${h(m.t)}</div>`:`<div class="lwa${m.err?' err':''}"><pre>${h(m.t)}</pre>${m.err||m.busy?'':`<div class="lwaa"><button class="btn sm" style="background:#1F9D55;border-color:#1F9D55" data-a="lwSend" data-k="wa" data-i="${i}">Send on WhatsApp</button><button class="btn sm sec" data-a="lwSend" data-k="mail" data-i="${i}">Send by Gmail</button><button class="btn sm sec" data-a="lwSend" data-k="copy" data-i="${i}">Copy</button></div>`}</div>`).join(''):`<div class="lwe"><b>Ask the AI about this customer.</b><br>It reads this lead's chat and notes and writes it for you — quotations, replies, follow-ups. It never invents a price: anything missing becomes a [placeholder] for you to fill.</div>`}</div>`}
function lwBar(c){return `<div class="lwbar"><div class="lwchips">${[['Quotation · WhatsApp','Make a quotation for WhatsApp for this customer'],['Quotation · Mail','Make a quotation email for this customer'],['Follow-up','Write a short follow-up WhatsApp message for this customer'],['Reply','Write the best reply to the customer\'s last message'],['Summary','Summarise this customer: what they want, where we stand, next step']].map(([l,q])=>`<button data-a="lwAsk" data-q="${h(q)}" data-id="${c.id}">${l}</button>`).join('')}</div>
  <div class="lwin"><textarea id="lwq" rows="1" placeholder="Ask AI — e.g. quotation 25 kg Pune to Delhi ₹1,850"></textarea><button class="btn" data-a="lwAsk" data-id="${c.id}">Ask AI</button></div></div>`}
function lwRight(c){const t=S.lpR||'all',nN=(typeof lpNotes==='function'?lpNotes(c).length:0),un=c.unread||0;
 const T=[['all','Everything'],['chat','WhatsApp'+(un?` <em>${un}</em>`:'')],['notes','Notes'+(nN?` <em>${nN}</em>`:'')],['ai','✨ AI']];
 let body='';if(t==='all')body=`<div class="lwfeed" id="lwfeed">${lwFeed(c)}</div>`;else if(t==='chat')body=lpChatTab(c);else if(t==='notes')body=`<div class="lwpad">${lpNotesTab(c)}</div>`;else body=`<div class="lwfeed" id="lwfeed">${lwAI(c)}</div>`;
 const bar=t==='chat'?'':lwBar(c);
 return `<div class="lwR"><div class="lwtabs" role="tablist">${T.map(([k,l])=>`<button role="tab" class="${t===k?'on':''}" aria-selected="${t===k}" data-a="lwTab" data-k="${k}">${l}</button>`).join('')}</div><div class="lwbody">${body}</div>${bar}</div>`}
{const _d=cmDrawer;cmDrawer=function(c){if(!LW2()||!c)return _d.apply(this,arguments);
 const keep=S.cmtab;if(S.cmtab==='chat')S.cmtab='sum';let o;try{o=_d.apply(this,arguments)}finally{S.cmtab=keep==='chat'?'sum':keep}
 try{const tp=document.createElement('template');tp.innerHTML=o;const a=tp.content.querySelector('aside.cmd');if(!a)return o;
  a.querySelectorAll('.lpt [data-t="chat"]').forEach(b=>b.remove());
  const L=document.createElement('div');L.className='lwL';while(a.firstChild)L.appendChild(a.firstChild);a.appendChild(L);a.classList.add('lpw2');
  a.insertAdjacentHTML('beforeend',lwRight(c));return a.outerHTML}catch(x){return o}}}
/* the WhatsApp button on the left opens the WhatsApp tab on the right */
{const _t=A.cmTab;A.cmTab=function(e){if(LW2()&&e&&e.dataset&&e.dataset.t==='chat'&&document.querySelector('.cmd.lpw2')){S.lpR='chat';render();return}return _t.apply(this,arguments)}}
A.lwTab=e=>{S.lpR=e.dataset.k;render()};
const lwLead=c=>{const co=typeof ctCo==='function'?ctCo(c):'log',ci=typeof cmInfo==='function'?cmInfo(co):['','JDAC'],n=typeof cmNum==='function'?cmNum(co):{};
 return {name:c.n||'',phone:c.ph||'',company:ci[1]||'JDAC Logistics',stage:c.stg==='Open'?'New lead':c.stg,city:c.city||'',biz:c.biz||c.ctype||'',notes:(typeof lpNotes==='function'?lpNotes(c):[]).map(m=>m.t).join(' | ')+(c.info?' | '+c.info:''),
  msgs:(c.ms||[]).filter(m=>m.t).slice(-30).map(m=>({who:m.f==='c'?'Customer':m.f==='note'?'Our note':'Us',t:m.t})),me:nmF(S.me),myphone:n.wa||n.vn||n.n||''}};
A.lwAsk=async e=>{const c=(D.wa||[]).find(x=>x.id===(e.dataset.id||(document.querySelector('.cmd.lp')||{dataset:{}}).dataset.lid));if(!c)return;const box=document.getElementById('lwq');
 const q=(e.dataset.q||(box&&box.value)||'').trim();if(!q)return toast('Type what you need');if(box)box.value='';
 const L=LPAI[c.id]=LPAI[c.id]||[];L.push({r:'me',t:q});const w={r:'ai',t:'✨ Writing…',busy:1};L.push(w);S.lpR='ai';if(typeof isMob==='function'&&isMob())S.cmtab='ai';render();lwBottom();
 try{if(!(typeof LIVE!=='undefined'&&LIVE&&LV.tok))throw new Error('AI works on the live panel (log in)');
  const r=await lapi('POST','/api/ai/crm',{lead:lwLead(c),ask:q,chat:L.filter(x=>x!==w&&!x.busy&&!x.err).slice(-8)});w.t=r.text;delete w.busy;try{waLog(c,'AI: '+q.slice(0,60))}catch(x){}}
 catch(x){w.t=x.message||'AI failed — try again';w.err=1;delete w.busy}
 if(document.querySelector(`.cmd.lp[data-lid="${c.id}"]`))render();lwBottom()};
function lwBottom(){setTimeout(()=>{const f=document.getElementById('lwfeed');if(f)f.scrollTop=f.scrollHeight},30)}
A.lwSend=async e=>{const c=(D.wa||[]).find(x=>x.id===(document.querySelector('.cmd.lp')||{dataset:{}}).dataset.lid);const m=c&&(LPAI[c.id]||[])[+e.dataset.i];if(!m)return;let t=m.t,k=e.dataset.k;
 if(k==='copy'){try{await navigator.clipboard.writeText(t);toast('Copied')}catch(x){toast('Could not copy')}return}
 if(k==='wa'){const ph=typeof ctPh==='function'?ctPh(c):String(c.ph||'').replace(/\D/g,'');window.open('https://wa.me/'+ph+'?text='+encodeURIComponent(t),'_blank','noopener');try{ctLog(c,'AI message sent on WhatsApp (by '+nmF(S.me)+')')}catch(x){}return}
 let su='';const sm=t.match(/^\s*subject\s*:\s*(.+)$/im);if(sm){su=sm[1].trim();t=t.replace(sm[0],'').replace(/^\s+/,'')}
 const to=(typeof ctEm==='function'?ctEm(c):c.email||'')||'';const url=`https://mail.google.com/mail/?view=cm&fs=1&tf=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(su||('Quotation — '+(c.n||'')))}&body=${encodeURIComponent(t.slice(0,5000))}`;
 if(typeof ctOpenTab==='function')ctOpenTab(url);else window.open(url,'_blank','noopener');if(!to)toast('Add the customer\'s email in Gmail (no email on this lead yet)');try{ctLog(c,'AI email opened in Gmail (by '+nmF(S.me)+')')}catch(x){}};
document.addEventListener('keydown',e=>{if(e.target&&e.target.id==='lwq'&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();const b=document.querySelector('.lwin [data-a="lwAsk"]');if(b)A.lwAsk({dataset:{id:b.dataset.id}})}});
/* keep the feed at the newest item when the window opens */
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(document.querySelector('.cmd.lpw2')&&S.lpR!=='notes'){const f=document.getElementById('lwfeed')||document.getElementById('cmthr');if(f&&!f.dataset.lw){f.dataset.lw=1;f.scrollTop=f.scrollHeight}}}catch(x){}return r}}
document.head.insertAdjacentHTML('beforeend',`<style>
.cmd.lpw2{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);padding:0!important;overflow:hidden!important}
html.cmpop .cmlay.board.open .cmd.lpw2,.cmover .cmd.lpw2{width:min(1200px,96vw)!important;height:88vh!important;max-height:88vh!important}
.cmover .cmd.lpw2{flex:0 0 min(1200px,calc(100vw - 24px))!important;height:100%!important}
.lwL{overflow-y:auto;padding:14px;min-width:0;border-right:1px solid #EAECF0}
.lwR{display:flex;flex-direction:column;min-height:0;min-width:0;background:#FBFCFE}
.lwtabs{display:flex;gap:2px;padding:10px 12px 0;border-bottom:1px solid #EAECF0;background:#fff}
.lwtabs button{border:0;background:none;padding:10px 12px;font:inherit;font-size:13.5px;font-weight:600;color:#667085;border-bottom:2px solid transparent;cursor:pointer}
.lwtabs button.on{color:#24408E;border-bottom-color:#24408E}.lwtabs em{font-style:normal;background:#EEF2FF;color:#24408E;border-radius:999px;padding:0 7px;font-size:11px;margin-left:3px}
.lwbody{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}.lwbody>.cmdm.big{flex:1;max-height:none!important;overflow-y:auto}.lwpad{overflow-y:auto;padding:12px}
.lwfeed{flex:1;overflow-y:auto;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
.lwday{align-self:center;font-size:11px;font-weight:700;color:#98A2B3;margin:8px 0 2px}
.lwev{font-size:12px;color:#667085;padding:2px 4px}.lwev span{color:#98A2B3}
.lwm{max-width:86%;border-radius:12px;padding:7px 10px;font-size:13px;background:#fff;border:1px solid #EAECF0}.lwm.in{align-self:flex-start}.lwm.out{align-self:flex-end;background:#EAF7EE;border-color:#CBEBD5}.lwm.note{align-self:stretch;max-width:none;background:#FFFAEB;border-color:#FEDF89}
.lwmh{display:flex;gap:8px;justify-content:space-between;font-size:11px;color:#667085}.lwmh b{color:#344054}.lwmt{white-space:pre-wrap;margin-top:2px;color:#101828}
.lwe{color:#667085;font-size:13px;padding:18px;text-align:center;line-height:1.5}
.lwai{display:flex;flex-direction:column;gap:8px}.lwq{align-self:flex-end;background:#24408E;color:#fff;border-radius:12px 12px 2px 12px;padding:8px 11px;font-size:13px;max-width:86%;white-space:pre-wrap}
.lwa{align-self:flex-start;background:#fff;border:1px solid #E4E7EC;border-radius:12px 12px 12px 2px;padding:10px 12px;max-width:94%}.lwa.err{border-color:#FDA29B;background:#FEF3F2}
.lwa pre{white-space:pre-wrap;font:inherit;font-size:13px;margin:0;color:#101828}.lwaa{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.lwbar{border-top:1px solid #EAECF0;background:#fff;padding:8px 12px 10px}.lwchips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px}
.lwchips button{border:1px solid #C9D3F0;background:#F5F7FF;color:#24408E;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:600;cursor:pointer}
.lwin{display:flex;gap:8px;align-items:flex-end}.lwin textarea{flex:1;margin:0!important;min-height:40px;max-height:120px;resize:vertical}
</style>`);
