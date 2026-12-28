/* ===== 28 Dec (Darshan): AI agents work like a Claude Project.
   Every CRM is one project: 📚 Project knowledge (shared by its 3 agents) + 📞 AI sales agent + ☎️ AI receptionist + 💬 WhatsApp AI.
   Each agent has its own training sections, saved practice chats (like chats in a project) with "Fix this" → training,
   and ⚡ Actions that connect them: the call agents send WhatsApp quick messages while talking, the WhatsApp AI asks the sales agent
   to call, the receptionist passes calls to the sales agent. 🔗 How they connect shows the whole process. ===== */
const aigProj=co=>{const A0=aigAll();A0[co]=A0[co]||{};A0[co]._proj=A0[co]._proj||{knowledge:'',facts:''};return A0[co]._proj};
const aigQM=()=>{try{return qmAll().map(qmK).filter(x=>x&&x.n)}catch(e){return []}};
AIG.tab=AIG.tab||'sales';AIG.cid=AIG.cid||'';
const AIG_TAB=[['proj','📚','Project knowledge','Shared by all 3 agents'],['sales','📞','AI sales agent','Outbound calls'],['recep','☎️','AI receptionist','Incoming calls'],['wa','💬','WhatsApp AI','Chats on WhatsApp'],['flow','🔗','How they connect','The full process']];
const aigChats=a=>{a.chats=Array.isArray(a.chats)?a.chats:[];return a.chats};
function aigCurChat(a){const L=aigChats(a);let c=L.find(x=>x.id===AIG.cid);if(!c){c={id:'ch'+Date.now(),title:'',at:new Date().toISOString(),by:S.me,msgs:[]};L.unshift(c);AIG.cid=c.id}return c}
const aigActs=a=>{a.acts=a.acts||{wa:[]};a.acts.wa=Array.isArray(a.acts.wa)?a.acts.wa:[];return a.acts};
/* [[WA: name]] / [[CALL: topic]] / [[TRANSFER: x]] / [[WACHAT: topic]] lines in a reply → action chips */
function aigParse(t){const acts=[];const txt=String(t||'').replace(/\[\[\s*(WA|CALL|TRANSFER|WACHAT)\s*:\s*([^\]]+)\]\]/gi,(m,k,v)=>{acts.push({k:k.toUpperCase(),v:v.trim()});return ''}).replace(/\n{3,}/g,'\n\n').trim();return {txt,acts}}
function aigActHtml(x){const q=aigQM().find(m=>m.n.toLowerCase()===x.v.toLowerCase());
 if(x.k==='WA')return `<div class="aig-act wa">📲 <b>WhatsApp sent · ${h(x.v)}</b>${q?`<small>${h(q.t.slice(0,160))}${q.t.length>160?'…':''}</small>`:'<small class="bad">No quick message with this name — add it in WhatsApp quick messages</small>'}</div>`;
 if(x.k==='CALL')return `<div class="aig-act call">📞 <b>Asked the AI sales agent to call</b><small>${h(x.v)}</small></div>`;
 if(x.k==='TRANSFER')return `<div class="aig-act tr">🔀 <b>Passed the call to the ${/sales/i.test(x.v)?'AI sales agent':h(x.v)}</b></div>`;
 return `<div class="aig-act wa">💬 <b>Handed over to the WhatsApp AI</b><small>${h(x.v)}</small></div>`}

/* the hub: header with CRM (project) switcher + tabs, then the chosen tab */
const _aigDraw0=aigDraw;
aigDraw=function(){const co=cmCo(),tab=AIG.tab;if(['sales','recep','wa'].includes(tab))AIG.t=tab;
 const secNow=AIG.sec;if(secNow==='act')AIG.sec='log';_aigDraw0();AIG.sec=secNow;
 const ov=document.getElementById('ov');if(!ov)return;const root=ov.querySelector('.aig');if(!root)return;
 const cos=(typeof cmCos==='function'?cmCos():[co]);
 root.querySelector('.aig-h').innerHTML=`<h2>🤖 AI agents</h2><label class="aig-co"><span>CRM</span><select onchange="A.aigCo(this)">${cos.map(k=>`<option value="${h(k)}" ${k===co?'selected':''}>${h(aigCoName(k))}</option>`).join('')}</select></label><small>Each CRM is one project: shared knowledge + its own sales agent, receptionist and WhatsApp AI, trained and tested here.</small>`;
 root.querySelector('.aig-ts').innerHTML=AIG_TAB.map(([k,i,n,d])=>{const on=['sales','recep','wa'].includes(k)?aigGet(co,k).on:null;return `<button class="${tab===k?'on':''}" data-a="aigTab" data-t="${k}"><span>${i}</span><b>${n}</b><small>${h(d)}</small>${on===null?'':`<em class="${on?'on':''}">${on?'ON':'OFF'}</em>`}</button>`}).join('');
 const g=root.querySelector('.aig-g');
 if(tab==='proj'){g.innerHTML=aigProjBody(co);return}
 if(tab==='flow'){g.innerHTML=aigFlowBody(co);return}
 const ss=root.querySelector('.aig-ss');if(ss&&!ss.querySelector('[data-t="act"]')){ss.querySelector('[data-t="log"]').insertAdjacentHTML('beforebegin',`<button class="${secNow==='act'?'on':''}" data-a="aigS" data-t="act">7 · ⚡ Actions</button>`)}
 if(secNow==='act'){ss.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t==='act'));root.querySelector('.aig-b').innerHTML=aigActBody(co)}
 if(secNow==='know'){const b=root.querySelector('.aig-b');b.insertAdjacentHTML('afterbegin',`<div class="aig-note">📚 This agent also uses the CRM's <button class="lnk" data-a="aigTab" data-t="proj">Project knowledge</button> (${String(aigProj(co).knowledge||'').length.toLocaleString()} characters). Put here only what is special for this agent.</div>`)}
 const pc=root.querySelector('.aig-pc');if(pc)pc.outerHTML=aigChatPanel(co)};

function aigProjBody(co){const p=aigProj(co);return `<div class="aig-proj"><div class="aig-pjh"><b>📚 Project knowledge · ${h(aigCoName(co))}</b><small>Like a Claude Project: everything here is known by the AI sales agent, the receptionist and the WhatsApp AI of this CRM. Add services, rate cards, policies, FAQs, timings, addresses, scripts.</small></div>
 <label class="aig-f"><span>Company in one line (used in every greeting)</span><input data-pj="facts" value="${h(p.facts||'')}" placeholder="e.g. JDAC Logistics — courier & cargo across India, no login, no advance, pay after pickup"></label>
 <label class="aig-f"><span>Knowledge for all agents</span><textarea data-pj="knowledge" rows="16" placeholder="Paste documents, rate cards, FAQs…">${h(p.knowledge||'')}</textarea></label>
 <div class="row" style="gap:8px;flex-wrap:wrap"><label class="btn sm sec" style="cursor:pointer">📎 Add a file (.txt .md .csv)<input type="file" accept=".txt,.md,.csv" data-pjfile hidden></label><span class="xs mut">${String(p.knowledge||'').length.toLocaleString()} characters${p.at?' · saved '+h(fmt(String(p.at).slice(0,10)))+' by '+h(nmF(p.by)):''}</span><span class="sp"></span><button class="btn" data-a="aigPjSave">Save project knowledge</button></div>
 <div class="aig-pjs">${['sales','recep','wa'].map(k=>{const a=aigGet(co,k),T=AIG_TAB.find(x=>x[0]===k);return `<button data-a="aigTab" data-t="${k}"><span>${T[1]}</span><b>${h(a.name||T[2])}</b><small>${T[2]} · ${a.on?'ON':'OFF'} · ${aigChats(a).length} practice chat${aigChats(a).length===1?'':'s'} · ${(a.log||[]).length} training notes</small></button>`}).join('')}</div></div>`}
A.aigPjSave=()=>{aigPjGrab();const p=aigProj(cmCo());p.at=new Date().toISOString();p.by=S.me;save();toast('Project knowledge saved — all 3 agents use it');aigDraw()};
function aigPjGrab(){const ov=document.getElementById('ov');if(!ov)return;const p=aigProj(cmCo());ov.querySelectorAll('[data-pj]').forEach(x=>p[x.dataset.pj]=x.value)}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.hasAttribute||!t.hasAttribute('data-pjfile'))return;const f=t.files&&t.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{aigPjGrab();const p=aigProj(cmCo());p.knowledge=((p.knowledge||'')+'\n\n--- '+f.name+' ---\n'+String(r.result).slice(0,80000)).trim();aigDraw();toast('Added '+f.name+' — press Save')};r.readAsText(f)});

/* ⚡ Actions — how this agent reaches the others */
function aigActBody(co){const a=aigCur(),ac=aigActs(a),Q=aigQM(),t=AIG.t,row=q=>{const x=ac.wa.find(w=>w.n===q.n);return `<div class="aig-qa ${x?'on':''}"><label><input type="checkbox" data-aqa="${h(q.n)}" ${x?'checked':''}><span><b>${h(q.n)}</b><small>${h(q.t.slice(0,110))}${q.t.length>110?'…':''}</small></span></label><input data-aqw="${h(q.n)}" value="${h(x&&x.when||'')}" placeholder="Send when… e.g. customer asks for rates"></div>`};
 const wa=`<div class="aig-f"><span>${t==='wa'?'💬 Quick messages the WhatsApp AI can send':'📲 WhatsApp messages '+h(a.name||'the agent')+' can send while talking'}</span><div class="aig-qal">${Q.map(row).join('')||'<div class="empty">No quick messages yet</div>'}</div><button class="lnk" data-a="aigQm">＋ Create / edit quick messages</button></div>`;
 const ck=(k,l,wk,ph)=>`<label class="aig-ck"><input type="checkbox" data-aqk="${k}" ${ac[k]?'checked':''}> ${l}</label>${wk?`<input class="aig-qw" data-aqk="${wk}" value="${h(ac[wk]||'')}" placeholder="${h(ph)}">`:''}`;
 const other=t==='sales'?`<div class="aig-f"><span>Connect to the other agents</span>${ck('waAsk','Hand over to the WhatsApp AI when the customer prefers chat')}</div>`
  :t==='recep'?`<div class="aig-f"><span>Connect to the other agents</span>${ck('xfer','Pass the call to the AI sales agent when…','xferWhen','e.g. a new customer asks about rates or booking')}</div>`
  :`<div class="aig-f"><span>Connect to the other agents</span>${ck('callAsk','Ask the AI sales agent to call the customer when…','callWhen','e.g. customer wants to talk, or order above ₹10,000')}</div>`;
 return `<div class="aig-note">⚡ Actions connect the three agents of this CRM. Everything they send or do is saved in the lead's <b>Everything</b> history. Try it in the practice chat on the right.</div>${wa}${other}`}
{const _g=aigGrab;aigGrab=function(){const a=_g.apply(this,arguments);const ov=document.getElementById('ov');if(!ov||!ov.querySelector('[data-aqa],[data-aqk]'))return a;const ac=aigActs(a);
 ac.wa=[...ov.querySelectorAll('[data-aqa]')].filter(x=>x.checked).map(x=>{const n=x.dataset.aqa,w=[...ov.querySelectorAll('[data-aqw]')].find(y=>y.dataset.aqw===n);return {n,when:w?w.value:''}});
 ov.querySelectorAll('[data-aqk]').forEach(x=>ac[x.dataset.aqk]=x.type==='checkbox'?x.checked:x.value);return a}}
A.aigQm=()=>{aigKeep();save();A.qmOpen()};

/* practice chats — saved like chats in a project */
function aigChatPanel(co){const a=aigCur(),L=aigChats(a),c=L.find(x=>x.id===AIG.cid)||null,msgs=c?c.msgs:[];
 return `<div class="aig-pc"><div class="aig-pch"><b>Practice with ${h(a.name||'the agent')}</b><small>You are the customer. Chats are saved so the team can review them.</small><button class="lnk" data-a="aigNew">＋ New chat</button></div>
 ${L.length?`<div class="aig-chl">${L.slice(0,12).map(x=>`<button class="${x.id===AIG.cid?'on':''}" data-a="aigPick" data-id="${x.id}" title="${h(x.title||'New chat')}">${h((x.title||'New chat').slice(0,28))}<small>${h(nmF(x.by))} · ${h(fmt(String(x.at).slice(0,10)))}</small></button>`).join('')}</div>`:''}
 <div class="aig-pcm" id="aig-pcm">${msgs.map((m,i)=>{if(m.r!=='ai')return `<div class="aig-m me">${h(m.t)}</div>`;const p=aigParse(m.t);return `${p.txt?`<div class="aig-m ai">${h(p.txt)}<button class="aig-fx" data-a="aigFix" data-i="${i}" title="Teach it the right way">👎 Fix this</button></div>`:''}${p.acts.map(aigActHtml).join('')}`}).join('')||`<div class="empty">Say hello as a customer, e.g. "${AIG.t==='recep'?'Hello, mera parcel kahan hai?':'Hi, rate for 25 kg Pune to Delhi?'}"</div>`}${AIG.busy?'<div class="aig-m ai">…</div>':''}</div>
 <div class="aig-pci"><input id="aig-q" placeholder="Type as the customer…"><button class="btn" data-a="aigSay">Send</button></div></div>`}
A.aigNew=()=>{aigKeep();AIG.cid='';const a=aigCur();aigChats(a).unshift({id:'ch'+Date.now(),title:'',at:new Date().toISOString(),by:S.me,msgs:[]});AIG.cid=aigChats(a)[0].id;aigDraw()};
A.aigPick=e=>{aigKeep();AIG.cid=e.dataset.id;aigDraw()};
A.aigReset=A.aigNew;
A.aigFix=e=>{const a=aigKeep(),c=aigChats(a).find(x=>x.id===AIG.cid);if(!c)return;const m=c.msgs[+e.dataset.i],before=[...c.msgs.slice(0,+e.dataset.i)].reverse().find(x=>x.r==='me');
 AIG.sec='log';aigDraw();setTimeout(()=>{const w=document.getElementById('aig-w'),x=document.getElementById('aig-x');if(w)w.value=`Customer: "${before?before.t:''}" → agent said: "${aigParse(m.t).txt.slice(0,200)}"`;if(x)x.focus()},40)};
A.aigTab=e=>{try{if(AIG.tab==='proj')aigPjGrab();else if(AIG.tab!=='flow')aigKeep()}catch(x){}AIG.tab=e.dataset.t;if(['sales','recep','wa'].includes(AIG.tab)){AIG.t=AIG.tab;AIG.cid=''}aigDraw()};
A.aigT=e=>A.aigTab(e);
A.aigCo=el=>{try{if(AIG.tab==='proj')aigPjGrab();else if(AIG.tab!=='flow')aigKeep()}catch(x){}S.cmco=el.value;AIG.cid='';aigDraw()};
const _aigCtx0=aigCtx;
const aigCtx2=(a,co,lead)=>{const x=_aigCtx0(a,co,lead),p=aigProj(co),ac=aigActs(a),Q=aigQM();
 x.agent.project=[p.facts,p.knowledge].filter(Boolean).join('\n\n');x.agent.fixes=(a.log||[]).map(l=>l.fix).filter(Boolean);
 x.agent.actions=ac.wa.map(w=>{const q=Q.find(m=>m.n===w.n);return q?{n:q.n,t:q.t,when:w.when}:null}).filter(Boolean);
 Object.assign(x.agent,{callAsk:!!ac.callAsk,callWhen:ac.callWhen||'',xfer:!!ac.xfer,xferWhen:ac.xferWhen||'',waAsk:!!ac.waAsk});delete x.agent.chats;delete x.agent.log;delete x.agent.ver;return x};
A.aigSay=async()=>{const q=val('aig-q');if(!q||AIG.busy)return;const a=aigKeep(),co=cmCo(),c=aigCurChat(a);c.msgs.push({r:'me',t:q});if(!c.title)c.title=q.slice(0,60);c.at=new Date().toISOString();AIG.busy=true;aigDraw();
 try{if(!(typeof LIVE!=='undefined'&&LIVE&&LV.tok)&&!window.__aiTest)throw new Error('The practice chat works on the live panel (log in)');
  const r=window.__aiTest?{text:window.__aiTest===2?'Ji, main abhi rate card WhatsApp par bhej rahi hoon.\n[[WA: '+((aigActs(a).wa[0]||{}).n||'Rate card')+']]':'(test) '+(a.opening||'Hello')}:await lapi('POST','/api/ai/ask',{kind:'agent',ctx:aigCtx2(a,co),ask:q,chat:c.msgs.slice(0,-1).slice(-20).map(m=>({r:m.r==='ai'?'ai':'me',t:m.t}))});c.msgs.push({r:'ai',t:r.text})}
 catch(x){c.msgs.push({r:'ai',t:'⚠ '+(x.message||'AI failed')})}AIG.busy=false;c.msgs=c.msgs.slice(-60);aigChats(a).splice(20);save();aigDraw();setTimeout(()=>{const m=document.getElementById('aig-pcm');if(m)m.scrollTop=m.scrollHeight;const i=document.getElementById('aig-q');if(i)i.focus()},30)};

/* 🔗 How they connect */
function aigFlowBody(co){const S2=aigGet(co,'sales'),R=aigGet(co,'recep'),W=aigGet(co,'wa'),Qn=a=>aigActs(a).wa.map(x=>x.n),pill=(a,lbl)=>`<em class="${a.on?'on':''}">${a.on?'ON':'OFF'}</em>`;
 const lst=a=>{const L=Qn(a);return L.length?L.map(n=>`<span class="aig-chip">📲 ${h(n)}</span>`).join(''):'<span class="xs mut">no WhatsApp messages chosen yet</span>'};
 return `<div class="aig-flow">
 <div class="aig-fk">📚 <b>Project knowledge</b> — ${h(aigCoName(co))}<small>${String(aigProj(co).knowledge||'').length.toLocaleString()} characters · used by all three</small></div>
 <div class="aig-fgrid">
  <div class="aig-fa"><div class="aig-fah">☎️ <b>${h(R.name||'Receptionist')}</b> ${pill(R)}</div><small>Answers incoming calls</small>${lst(R)}${aigActs(R).xfer?'<div class="aig-fl">🔀 passes new customers → sales agent</div>':''}</div>
  <div class="aig-fa main"><div class="aig-fah">📞 <b>${h(S2.name||'Sales agent')}</b> ${pill(S2)}</div><small>Calls new leads and follow-ups</small>${lst(S2)}${aigActs(S2).waAsk?'<div class="aig-fl">💬 hands over to WhatsApp AI</div>':''}</div>
  <div class="aig-fa"><div class="aig-fah">💬 <b>${h(W.name||'WhatsApp AI')}</b> ${pill(W)}</div><small>Replies on WhatsApp</small>${lst(W)}${aigActs(W).callAsk?'<div class="aig-fl">📞 asks sales agent to call</div>':''}</div>
 </div>
 <div class="aig-fk lead">👤 <b>The lead</b> — every call, WhatsApp, quick message and hand-over lands in the lead's <b>Everything</b> history; stage, tags and follow-up are updated (section 6)</div>
 <ol class="aig-steps">
  <li><b>A new lead comes in</b> (ad, website, call). The WhatsApp AI sends the opening message and the AI sales agent calls within the time you set (section 5).</li>
  <li><b>While talking</b>, the sales agent sends the WhatsApp quick messages you chose in ⚡ Actions — e.g. the rate card when the customer asks for rates — and says "I'm sending it on WhatsApp".</li>
  <li><b>The customer replies on WhatsApp</b>: the WhatsApp AI continues the same conversation, it knows what was said on the call.</li>
  <li><b>The customer wants to talk</b>: the WhatsApp AI asks the sales agent to call back (⚡ Actions).</li>
  <li><b>The customer calls in</b>: the receptionist answers, solves simple questions, and passes new business to the sales agent or to the person in Hand over.</li>
  <li><b>After each call or chat</b>: summary, transcript, stage, tags and follow-up are written into the lead. Anything wrong → 👎 Fix this in a practice chat or the Training log, and all agents learn the new rule.</li>
 </ol>
 <div class="aig-note">Live calls and WhatsApp messages start once the calling line (Superfone / telephony API) and the WhatsApp Business API are connected for this CRM. Until then, set up and train everything here and test it in the practice chats.</div></div>`}

document.head.insertAdjacentHTML('beforeend',`<style>
.aig-h{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding-right:48px}.aig-h h2{margin:0}.aig-h small{flex-basis:100%}
.aig-co{display:flex!important;flex-direction:row!important;margin:0!important;align-items:center;gap:6px;font-size:12px;color:#667085}.aig-co select{border:1px solid #D0D5DD;border-radius:8px;padding:5px 8px;font:600 13px Inter,sans-serif;background:#fff}
.aig-ts{grid-template-columns:repeat(5,minmax(0,1fr))!important}@media(max-width:900px){.aig-ts{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
.aig-note{background:#EEF4FF;border:1px solid #C7D7FE;border-radius:10px;padding:8px 10px;font-size:12.5px;color:#344054;margin-bottom:10px}
.aig-proj{grid-column:1/-1;display:grid;gap:8px}.aig-pjh b{display:block;font-size:15px}.aig-pjh small{font-size:12.5px;color:#667085}
.aig-pjs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:6px}.aig-pjs button{border:1px solid #E4E7EC;background:#fff;border-radius:12px;padding:10px;text-align:left;cursor:pointer}.aig-pjs b{display:block}.aig-pjs small{font-size:11.5px;color:#667085}
.aig-qal{display:grid;gap:6px}.aig-qa{border:1px solid #E4E7EC;border-radius:10px;padding:8px;background:#fff;display:grid;gap:6px}.aig-qa.on{border-color:#1F9D55;background:#F6FEF9}
.aig-qa label{display:grid!important;grid-template-columns:18px 1fr;gap:8px;align-items:start;cursor:pointer;margin:0}.aig-qa label input[type=checkbox],.aig-ck input[type=checkbox]{width:18px!important;height:18px!important;min-height:0!important;padding:0!important;margin:2px 0 0!important;flex:0 0 18px}.aig-qa label b{display:block;font-size:13px}.aig-qa label small{display:block;font-size:11.5px;color:#667085}.aig-qa input[type=text],.aig-qa input:not([type]),.aig-qw{border:1px solid #D0D5DD;border-radius:8px;padding:6px 8px;font-size:12.5px;width:100%;box-sizing:border-box}
.aig-chl{display:flex;gap:5px;overflow-x:auto;padding:0 10px 6px;scrollbar-width:thin}.aig-chl button{flex:none;border:1px solid #E4E7EC;background:#fff;border-radius:9px;padding:4px 8px;font:600 11.5px Inter,sans-serif;text-align:left;cursor:pointer;max-width:170px}
.aig-chl button.on{border-color:#24408E;background:#EEF4FF}.aig-chl small{display:block;font-weight:500;color:#98A2B3;font-size:10.5px}
.aig-m.ai{position:relative}.aig-fx{display:block;margin-top:4px;border:0;background:none;color:#B42318;font:600 11px Inter,sans-serif;cursor:pointer;padding:0;opacity:.75}.aig-fx:hover{opacity:1}
.aig-act{align-self:flex-start;max-width:85%;border-radius:10px;padding:6px 9px;font-size:12.5px;border:1px dashed #1F9D55;background:#ECFDF3}.aig-act small{display:block;color:#475467;margin-top:2px}.aig-act small.bad{color:#B42318}
.aig-act.call{border-color:#7C3AED;background:#F4F3FF}.aig-act.tr{border-color:#B54708;background:#FFFAEB}
.aig-flow{grid-column:1/-1;display:grid;gap:10px}.aig-fk{border:1px solid #C7D7FE;background:#EEF4FF;border-radius:12px;padding:10px 12px;text-align:center}.aig-fk small{display:block;font-size:11.5px;color:#667085}.aig-fk.lead{background:#F6FEF9;border-color:#ABEFC6}
.aig-fgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;position:relative}.aig-fa{border:1px solid #E4E7EC;border-radius:12px;padding:10px;background:#fff;display:flex;flex-direction:column;gap:5px}.aig-fa.main{border-color:#24408E;box-shadow:0 0 0 2px #EEF4FF}
.aig-fah{display:flex;align-items:center;gap:6px}.aig-fah em{margin-left:auto;font-style:normal;font-size:10px;font-weight:800;border-radius:6px;padding:1px 6px;background:#F2F4F7;color:#667085}.aig-fah em.on{background:#DCFAE6;color:#067647}
.aig-fa small{font-size:11.5px;color:#667085}.aig-chip{display:inline-block;font-size:11.5px;background:#ECFDF3;color:#067647;border-radius:6px;padding:1px 6px;margin:0 4px 3px 0}.aig-fl{font-size:11.5px;font-weight:600;color:#7C3AED}
.aig-steps{margin:0;padding-left:20px;display:grid;gap:6px;font-size:13px;color:#344054}
@media(max-width:760px){.aig-fgrid,.aig-pjs{grid-template-columns:1fr}}
</style>`);
