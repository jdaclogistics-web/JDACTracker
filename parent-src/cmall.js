/* ===== 28 Dec (Darshan): CRM lead — ONE history of every conversation, every channel.
   Everything = WhatsApp, email, AI sales agent calls, AI receptionist calls, telecaller / CSE calls, notes and history, in time order,
   each with its channel badge; filter chips show one channel at a time. Phone: the Timeline tab becomes the same "Everything".
   ✨ AI reads this full history (not only WhatsApp): "Analyse everything", "Write email", and Send by email goes from your own ID
   and is saved on the lead. ===== */
const LWF=[['all','All'],['wa','💬 WhatsApp'],['mail','✉️ Email'],['call','📞 Calls'],['ai','🤖 AI agents'],['note','📝 Notes'],['ev','History']];
const lwT2=(d,at)=>{d=String(d||'').slice(0,10);if(!d)return 0;return Date.parse(d+'T'+(String(at||'00:00').slice(0,5).padStart(5,'0'))+':00+05:30')||0};
const lwTL=s=>{s=String(s||'');if(!s)return 0;if(s.length>16&&!isNaN(Date.parse(s)))return Date.parse(s);return lwT2(s.slice(0,10),s.slice(11,16))};
function lwItems(c){const X=[];
 (c.ms||[]).forEach(m=>{const note=m.f==='note';X.push({ts:lwTs(m),ch:note?'note':'wa',dir:m.f==='c'?'in':'out',who:lwWho(m),t:m.t||(m.kind?'📎 '+m.kind:'')})});
 (typeof lwMails==='function'?lwMails(c):[]).forEach(m=>X.push({ts:Date.parse(m.at)||0,ch:'mail',dir:m.dir==='in'?'in':'out',who:m.dir==='in'?'Customer':nmF(m.by||''),su:m.su||'',t:m.t||''}));
 (typeof lwCalls==='function'?lwCalls(c):[]).forEach(k=>{const ai=!!k.ai,rec=ai&&(k.dir==='in'||/recept/i.test(k.agent||k.type||''));
  X.push({ts:Date.parse(k.at)||0,ch:ai?'ai':'call',k,who:ai?(k.agent||(rec?'AI receptionist':'AI sales agent')):nmF(k.by||''),kind:ai?(rec?'AI receptionist':'AI sales agent'):'Call',t:[k.summary,k.next?'Next: '+k.next:''].filter(Boolean).join(' · ')})});
 (typeof cmCallsOf==='function'?cmCallsOf(c):[]).forEach(x=>X.push({ts:lwT2(x.d,x.at),ch:'call',x,who:P[x.k]?nmF(x.k):'Team',kind:'Telecaller call',t:[x.st,x.dur&&x.dur!=='—'?x.dur:'',x.note||x.n||x.out||''].filter(Boolean).join(' · ')}));
 (c.aiQ||[]).forEach(q=>X.push({ts:Date.parse(q.at)||0,ch:'ai',q,who:q.ch==='wa'?'WhatsApp agent':'AI sales agent',t:`asked to ${q.ch==='wa'?'message':'call'} about ${q.topic}${q.brief?' — '+q.brief:''} (${q.st==='done'?'done':'waiting'})`}));
 (c.log||[]).forEach(l=>X.push({ts:lwTL(l.at),ch:'ev',who:'',t:l.t||''}));
 return X.sort((a,b)=>a.ts-b.ts)}
const LWB={wa:['WhatsApp','#1F9D55'],mail:['Email','#2563EB'],call:['Call','#B54708'],ai:['AI agent','#7C3AED'],note:['Note','#667085'],ev:['','#98A2B3']};
const lwTm=ts=>ts?new Date(ts).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}):'';
function lwItem(c,e){const b=LWB[e.ch]||['',''],badge=b[0]?`<em class="lwbg" style="--c:${b[1]}">${h(e.kind||b[0])}</em>`:'';
 if(e.ch==='ev')return `<div class="lwev">• ${h(e.t)}${e.ts?` <span>${lwTm(e.ts)}</span>`:''}</div>`;
 if(e.ch==='ai'&&e.k)return `<div class="lwit">${badge}${lwCallCard(c,e.k,1)}</div>`;
 if(e.ch==='ai'&&e.q)return `<div class="lwev">🤖 ${badge} <b>${h(e.who)}</b> ${h(e.t)} <span>${lwTm(e.ts)}</span></div>`;
 if(e.ch==='call'&&e.k)return `<div class="lwit">${badge}${lwCallCard(c,e.k,1)}</div>`;
 if(e.ch==='call'&&e.x){const x=e.x;return `<div class="lwm lwcl ${x.dir==='in'?'in':'out'}"><div class="lwmh"><b>${badge} 📞 ${h(e.who)} · ${x.dir==='in'?'Incoming':'Outgoing'}</b><span>${h(x.at||lwTm(e.ts))}</span></div><div class="lwmt">${h([x.st,x.dur&&x.dur!=='—'?x.dur:''].filter(Boolean).join(' · '))}${x.note||x.n||x.out?'<br>'+h(x.note||x.n||x.out):''}</div>${x.rec?`<audio controls preload="none" src="${h(x.rec)}"></audio>`:''}</div>`}
 if(e.ch==='mail')return `<div class="lwm lwml ${e.dir}"><div class="lwmh"><b>${badge} ✉️ ${e.dir==='in'?'From customer':h(e.who)}</b><span>${lwTm(e.ts)}</span></div><div class="lwmt">${e.su?`<b>${h(e.su)}</b><br>`:''}${h(String(e.t||'').slice(0,400))}${String(e.t||'').length>400?'…':''}</div></div>`;
 return `<div class="lwm ${e.ch==='note'?'note':e.dir}"><div class="lwmh"><b>${badge} ${h(e.who)}</b><span>${lwTm(e.ts)}</span></div><div class="lwmt">${h(e.t)}</div></div>`}
function lwAll(c){const f=S.lwf||'all',X=lwItems(c),n=k=>X.filter(e=>e.ch===k).length,L=f==='all'?X:X.filter(e=>e.ch===f);let last='';
 const chips=`<div class="lwfl">${LWF.map(([k,l])=>{const m=k==='all'?X.length:n(k);return (k==='all'||m)?`<button class="${f===k?'on':''}" data-a="lwF" data-k="${k}">${l} <i>${m}</i></button>`:''}).join('')}</div>`;
 const body=L.map(e=>{const d=e.ts?new Date(e.ts+5.5*36e5).toISOString().slice(0,10):'';const day=d&&d!==last?`<div class="lwday">${d===TODAY?'Today':d===addD(TODAY,-1)?'Yesterday':h(fmt(d))}</div>`:'';if(d)last=d;return day+lwItem(c,e)}).join('');
 return chips+(body||`<div class="lwe">${f==='all'?'Nothing yet — WhatsApp, emails, calls (team and AI agents) and notes with this customer all show here.':'Nothing on this channel yet.'}</div>`)}
lwFeed=function(c){return lwAll(c)};
A.lwF=e=>{S.lwf=e.dataset.k;render();if(typeof lwBottom==='function')lwBottom()};

/* phone: Timeline tab → Everything (same feed) */
{const _d=cmDrawer;cmDrawer=function(c){const o=_d.apply(this,arguments);if(!c||typeof o!=='string'||(typeof LW2==='function'&&LW2()))return o;
 try{const tp=document.createElement('template');tp.innerHTML=o;const a=tp.content.querySelector('aside.cmd');if(!a)return o;const tb=a.querySelector('.lpt [data-t="time"]');if(!tb)return o;
  tb.textContent='Everything';if(S.cmtab==='time'){const bd=a.querySelector('.lpbody');if(bd)bd.innerHTML=`<div class="lwfeed lwmob">${lwAll(c)}</div>`}return tp.innerHTML}catch(x){return o}}}

/* ✨ AI reads every channel: add the full history to the request */
{const _l=lapi;lapi=async function(m,p,b){try{if(m==='POST'&&p==='/api/ai/crm'&&b&&b.lead){const ph=String(b.lead.phone||'').replace(/\D/g,'').slice(-10);
 const c=(D.wa||[]).find(x=>String(x.ph||'').replace(/\D/g,'').slice(-10)===ph&&(!b.lead.name||x.n===b.lead.name))||(D.wa||[]).find(x=>String(x.ph||'').replace(/\D/g,'').slice(-10)===ph);
 if(c){const chn={wa:'WhatsApp',mail:'Email',call:'Telecaller call',ai:'AI agent',note:'Our note',ev:'History'};
  b.lead.history=lwItems(c).filter(e=>e.t||e.su).slice(-80).map(e=>({at:e.ts?new Date(e.ts+5.5*36e5).toISOString().slice(0,16).replace('T',' '):'',ch:e.kind||chn[e.ch],who:e.ch==='wa'||e.ch==='mail'?(e.dir==='in'?'Customer':'Us · '+e.who):e.who,t:(e.su?e.su+' — ':'')+String(e.t||'').slice(0,600)}))}}}catch(x){}return _l.apply(this,arguments)}}

/* AI chips: Analyse everything + Write email */
{const _b=lwBar;lwBar=function(c){return _b(c).replace('<div class="lwchips">',`<div class="lwchips"><button data-a="lwAsk" data-id="${c.id}" data-q="${h('ANALYSE this customer from the full history on every channel (WhatsApp, email, AI agent calls, receptionist, telecaller calls, notes).')}">🔍 Analyse everything</button><button data-a="lwAsk" data-id="${c.id}" data-q="${h('Write the best next EMAIL to this customer based on the full history. First line: Subject: ...')}">✉️ Write email</button>`)}}

/* Send by email: from your own @jdac.in ID when connected (saved on the lead), else Gmail — and it is recorded on the lead either way */
{const _s=A.lwSend;A.lwSend=async e=>{if(e.dataset.k!=='mail')return _s(e);const c=(D.wa||[]).find(x=>x.id===(document.querySelector('.cmd.lp')||{dataset:{}}).dataset.lid);const m=c&&(LPAI[c.id]||[])[+e.dataset.i];if(!m)return;
 let t=m.t,su='';const sm=t.match(/^\s*subject\s*:\s*(.+)$/im);if(sm){su=sm[1].trim();t=t.replace(sm[0],'').replace(/^\s+/,'')}
 const to=(typeof ctEm==='function'?ctEm(c):c.email||'')||'';
 if(typeof window.pmComposeFrom==='function'&&window.jdMail){try{LWM.c=c.id}catch(x){}window.pmComposeFrom('draft',{to,subject:su||('JDAC — '+(c.n||'')),text:t});return}
 await _s(e);c.mails=(c.mails||[]).concat({at:new Date().toISOString(),by:S.me,dir:'out',su:(su||'Email')+' (opened in Gmail)',t:t.slice(0,4000),to});save();render()}}

document.head.insertAdjacentHTML('beforeend',`<style>
.lwfl{display:flex;gap:5px;flex-wrap:wrap;position:sticky;top:0;z-index:2;background:inherit;padding:2px 0 8px;margin-bottom:2px}
.lwfeed .lwfl{background:var(--bg,#F8FAFC)}.lwfl button{border:1px solid #D0D5DD;background:#fff;border-radius:999px;padding:4px 10px;font:600 12px Inter,sans-serif;color:#475467;cursor:pointer;white-space:nowrap}
.lwfl button.on{background:#24408E;border-color:#24408E;color:#fff}.lwfl i{font-style:normal;opacity:.7;margin-left:2px}
.lwbg{display:inline-block;font-style:normal;font-size:10px;font-weight:800;letter-spacing:.03em;text-transform:uppercase;color:var(--c);background:color-mix(in srgb,var(--c) 12%,#fff);border-radius:6px;padding:1px 6px;margin-right:4px;vertical-align:1px}
.lwit{display:grid;gap:2px;align-self:stretch}.lwit>.lwbg{justify-self:start;margin-bottom:-2px}
.lwm.lwcl{background:#FFFAEB;border:1px solid #FEDF89;align-self:flex-start;max-width:88%}.lwm.lwcl audio,.lwit audio{height:30px;max-width:240px;margin-top:4px}
.lwm.lwml.out{align-self:flex-end}.lwmob{display:flex;flex-direction:column;gap:6px;padding:4px 0}
</style>`);
