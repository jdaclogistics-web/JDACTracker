/* ===================== Team chat · standard layout =====================
   Web: two panes like WhatsApp Web — chat list on the left (search, Unread / Announcements / Teams filters,
   unread counts, last message), the open chat on the right. The old chip bar of teams is gone (it repeated the list).
   Phone: same list, grouped into Pinned and Your teams, unread chats highlighted.
   Everyone only ever sees the groups they are a member of (admins see all). Announcement is for every employee. */
if(!D.annAll){const a=(D.groups||[]).find(g=>g.id==='ann');if(a){a.m=[...new Set([...(a.m||[]),...STAFF.filter(k=>P[k]&&!['sameer','nayan'].includes(k)&&!(P[k].kind==='partner'))])]}D.annAll=1;save()}
const wclLast=g=>{const M=D.msgs.filter(m=>m.g===g.id);return M[M.length-1]};
const wclKey=m=>m?String(m.d||TODAY)+' '+String(m.at||''):'';
/* ---------- direct messages: only with people from your own teams; admins can read every one ---------- */
const dmId=(a,b)=>'dm_'+[a,b].sort().join('_');
const dmOther=g=>(g.m||[]).find(k=>k!==S.me)||(g.m||[])[0];
const dmMine=g=>(g.m||[]).includes(S.me);
const dmName=g=>dmMine(g)?nm(dmOther(g)):(g.m||[]).map(nmF).join(' ↔ ');
function dmAllowed(){const ex=['sameer','nayan'];if(isAdm())return STAFF.filter(k=>P[k]&&k!==S.me&&!ex.includes(k)&&P[k].kind!=='partner');
 const s=new Set();(D.groups||[]).filter(g=>!g.dm&&g.id!=='ann'&&(g.m||[]).includes(S.me)).forEach(g=>(g.m||[]).forEach(k=>s.add(k)));s.delete(S.me);return [...s].filter(k=>P[k]&&!ex.includes(k))}
A.dmNew=()=>{const L=dmAllowed().sort((a,b)=>String(nm(a)).localeCompare(nm(b)));sheet(`<h2>New chat</h2><p class="xs mut">${isAdm()?'Message anyone in the company.':'You can message people from your own teams.'} Direct chats are visible to Darshan and Nameera.</p>
 <div class="dmpick">${L.map(k=>`<button data-a="dmGo" data-k="${k}">${av(nm(k))}<span><b>${h(nm(k))}</b><small>${h((P[k]&&P[k].r)||'')}</small></span></button>`).join('')||'<div class="xs mut">No team-mates yet</div>'}</div>`)};
A.dmGo=e=>{const k=e.dataset.k;if(!dmAllowed().includes(k))return toast('You can only message your own team');const id=dmId(S.me,k);let g=D.groups.find(x=>x.id===id);
 if(!g){g={id,n:nm(S.me)+' & '+nm(k),m:[S.me,k],dm:1};D.groups.push(g);save()}closeM();S.chm='team';S.chat=id;render();setTimeout(()=>{const t=document.getElementById('thr');if(t)t.scrollTop=t.scrollHeight;const i=document.getElementById('msg');if(i)i.focus()},40)};
/* ---------- the list: Task updates · Pinned · Direct messages · Teams ---------- */
const wclMentU=g=>{const first=String(nmF(S.me)).split(' ')[0].toLowerCase(),M=D.msgs.filter(m=>m.g===g.id),seen=(g.seen||{})[S.me]||0;return M.slice(seen).filter(m=>m.f!==S.me&&String(m.t||'').toLowerCase().includes('@'+first)).length};
function wclRows(){const {ann,teams,other}=teamGroups(),dms=myGroups().filter(g=>g.dm);
 const R=[...ann.map(g=>({g,n:g.n,col:'#F28C28',pin:1})),...teams.map(t=>({g:t.g,n:t.p.n,col:projCol(t.p.id)})),...other.filter(g=>!g.dm).map(g=>({g,n:g.n,col:'#8A93A3'})),...dms.map(g=>({g,n:dmName(g),col:colr(dmName(g)),dm:1,mine:dmMine(g)}))];
 R.forEach(r=>{r.l=wclLast(r.g);r.u=r.dm&&!r.mine?0:unreadG(r.g);r.at=r.u?wclMentU(r.g):0});
 return R.sort((a,b)=>(b.pin||0)-(a.pin||0)||(b.u>0)-(a.u>0)||wclKey(b.l).localeCompare(wclKey(a.l)))}
const wclTime=m=>!m?'':String(m.d||TODAY)===TODAY?(m.at||''):String(m.d)===addD(TODAY,-1)?'Yesterday':fmt(m.d);
function wclRow(r){const l=r.l,txt=l?(l.t||(l.kind==='voice'?'🎤 Voice note':l.kind==='poll'?'📊 Poll':'📎 File')):'';
 return `<button class="wclr ${S.chat===r.g.id?'on':''} ${r.u?'un':''}" data-a="chatGo" data-id="${r.g.id}" style="--pc:${r.col}"><span class="wclav ${r.pin?'pin':''} ${r.dm?'dm':''}">${r.pin?'📣':h(r.dm?ini(r.n):r.n.slice(0,2).toUpperCase())}</span>
 <span class="wclb"><span class="wclt"><b>${h(r.n)}</b><small>${h(wclTime(l))}</small></span><span class="wclm">${r.at?'<span class="wclat">@ you</span>':''}${l?`${l.f===S.me?'You':h(nmF(l.f))}: ${h(String(txt).slice(0,80))}`:'<i>No messages yet</i>'}</span>
 <span class="wcls">${r.dm?(r.mine?'Direct message':'Private chat · view only'):(r.g.m||[]).length+' members'}${r.pin?' · admins post':''}</span></span>${r.u?`<span class="wclu">${r.u}</span>`:''}</button>`}
function wclTaskRows(){const L=typeof tkInbox==='function'?tkInbox():[];return L.map(t=>{const m=[...t.log].reverse().find(l=>l.k==='msg'&&l.by!==S.me)||{},n=tkUnread(t);
 return `<button class="wclr un wcltask" data-a="tOpen" data-id="${t.id}" style="--pc:#C2410C"><span class="wclav">✓</span><span class="wclb"><span class="wclt"><b>${h(t.t)}</b><small>${h(m.at||'')}</small></span><span class="wclm">${h(nmF(m.by||''))}: ${h(String(m.t||'').slice(0,80))}</span><span class="wcls">Task chat · ${h(nmF(t.o))}${t.due?' · due '+fmt(t.due):''}</span></span><span class="wclu">${n}</span></button>`})}
const WCLF=()=>[['all','All'],['un','Unread'],['ment','@ Mentions'],['task','Task updates'],['dm','Direct'],['teams','Teams'],['ann','📣 Announcements']];
function wclCounts(){const R=wclRows(),T=wclTaskRows();return {R,T,un:R.reduce((a,r)=>a+r.u,0),unC:R.filter(r=>r.u).length,ment:R.reduce((a,r)=>a+r.at,0),task:T.length,dm:R.filter(r=>r.dm&&r.u).length}}
function wclChips(c){c=c||wclCounts();const f=S.wcf||'all',n={un:c.unC,ment:c.ment,task:c.task,dm:c.dm};return `<div class="wclf">${WCLF().map(([k,l])=>`<button class="${f===k?'on':''}" data-a="wcF" data-t="${k}">${l}${n[k]?` <em>${n[k]}</em>`:''}</button>`).join('')}</div>`}
function wclSections(c){c=c||wclCounts();const f=S.wcf||'all',q=(S.wcq||'').trim().toLowerCase();
 let L=c.R.filter(r=>f==='all'||(f==='un'&&r.u)||(f==='ann'&&r.pin)||(f==='teams'&&!r.pin&&!r.dm)||(f==='dm'&&r.dm)||(f==='ment'&&r.at));
 if(q)L=L.filter(r=>[r.n,...D.msgs.filter(m=>m.g===r.g.id).map(m=>m.t||'')].join(' ').toLowerCase().includes(q));
 const T=(f==='all'||f==='un'||f==='task')&&!q?c.T:[];
 const pins=L.filter(r=>r.pin),mydm=L.filter(r=>r.dm&&r.mine),obs=L.filter(r=>r.dm&&!r.mine),teams=L.filter(r=>!r.pin&&!r.dm),sec=(t,a)=>a.length?`<div class="wclsec">${t}</div>${a.join('')}`:'';
 const out=sec('Task updates · '+T.length,T)+sec('Pinned',pins.map(wclRow))+sec('Direct messages',mydm.map(wclRow))+sec((isAdm()?'Teams':'Your teams')+' · '+teams.length,teams.map(wclRow))+sec('Staff direct chats · view only',obs.map(wclRow));
 return out||`<div class="wclempty"><b>${q?'No chats match':f==='un'||f==='ment'||f==='task'?'All caught up':'Nothing here yet'}</b><small>${q?'Try another word':f==='dm'?'Tap New chat to message someone from your team':'You have read everything'}</small></div>`}
function wclList(){const c=wclCounts(),G=c.R.map(r=>r.g).filter(g=>!g.dm);
 return `<aside class="wcll"><div class="wclh"><b>Chats</b><button class="wclnew" data-a="dmNew">${ic('plus')}New chat</button>${isAdm()?`<button class="wclnew" data-a="grpNew">${ic('users')}Group</button>`:''}</div>
 <div class="wclq">${ic('search')}<input id="wcq" placeholder="Search chats and messages" value="${h(S.wcq||'')}" autocomplete="off"></div>
 <div class="wclp"><span><b>${c.un}</b> unread</span><span><b>${c.ment}</b> mentions</span><span><b>${c.task}</b> task updates</span><span><b>${G.length}</b> groups</span></div>
 ${wclChips(c)}<div class="wcllist">${wclSections(c)}</div></aside>`}
const wclWelcome=()=>`<div class="wclw"><div class="wclwi">${ic('chat')}</div><b>Team chat</b><p>Pick a chat on the left, or start a <b>New chat</b> with someone from your team. You see the groups you are a member of${isAdm()?' — as admin you see every group and every direct chat':''}.</p></div>`;
/* open chat: direct-message header + view-only for admins reading someone else's chat */
function wclConv(o){const g=D.groups.find(x=>x.id===S.chat);if(!g||!g.dm)return o;const t=document.createElement('template');t.innerHTML=o;
 const b=t.content.querySelector('.wahd b');if(b)b.textContent=dmName(g);const sub=t.content.querySelector('.wahd .xs');if(sub)sub.textContent=dmMine(g)?'Direct message · visible to Darshan & Nameera':'Private chat · you can read it, not reply';
 if(!dmMine(g)){t.content.querySelectorAll('.compose,#emo,#mentS,#recbar,.note').forEach(x=>x.remove());const n=document.createElement('div');n.className='note wclro';n.textContent='View only · private chat between '+(g.m||[]).map(nm).join(' and ');t.content.appendChild(n)}
 return t.innerHTML}
const _vChatWCL=V.chat;V.chat=()=>{if(S.v!=='chat'||S.chm!=='team')return _vChatWCL();
 const ids=new Set(myGroups().map(g=>g.id)),open=S.chat&&ids.has(S.chat);
 if(isMob()){const o=_vChatWCL();if(/class="wahd"/.test(o))return wclConv(o);return wclMobList(o)}
 if(!open)S.chat='__all';const o=_vChatWCL();
 const t=document.createElement('template');t.innerHTML=o;
 t.content.querySelectorAll('.c5h,.tteam,.tkpin,.chov').forEach(x=>x.remove());
 const right=open?wclConv(t.innerHTML):wclWelcome();
 const hd=document.createElement('template');hd.innerHTML=chatHead();hd.content.querySelectorAll('.tteam').forEach(x=>x.remove());
 return hd.innerHTML+`<div class="wcl">${wclList()}<section class="wclc ${open?'':'empty'}">${right}</section></div>`};
/* phone list: same sections and filters as the web */
function wclMobList(o){const t=document.createElement('template');t.innerHTML=o;const box=t.content.querySelector('.chov');if(!box)return o;
 const c=wclCounts();box.innerHTML=wclSections(c);box.classList.add('wclmob');
 const ch=t.content.querySelector('.mmchips');if(ch){const d=document.createElement('template');d.innerHTML=`<div class="mmchips wclmchips"><button class="mdm" data-a="dmNew">＋ New chat</button>${isAdm()?'<button data-a="grpNew">＋ Group</button>':''}${wclChips(c).replace(/^<div class="wclf">|<\/div>$/g,'')}</div>`;ch.replaceWith(d.content)}
 const pu=t.content.querySelector('.mpulse');if(pu){const bs=pu.querySelectorAll('button');if(bs[2]){bs[2].dataset.a='wcF';bs[2].dataset.t='teams';bs[2].innerHTML=`<b>${c.R.filter(r=>!r.pin&&!r.dm).length}</b><span>teams</span>`}if(bs[0]){bs[0].dataset.a='wcF';bs[0].dataset.t='un'}if(bs[1]){bs[1].dataset.a='wcF';bs[1].dataset.t='ment'}}
 return t.innerHTML}
/* Chats badge on the phone counts only the user's own groups */
const wclMyUnread=()=>myGroups().filter(g=>!g.dm||dmMine(g)).reduce((a,g)=>a+unreadG(g),0);
{const _hdW=chatHead;chatHead=function(){const o=_hdW.apply(this,arguments),n=wclMyUnread();return o.replace(/(data-t="team"[^>]*>[\s\S]*?<span>[^<]*<\/span>)(<em>\d+<\/em>)?/,(m,a)=>a+(n?'<em>'+n+'</em>':''))}}
{const _mt=mTabs;mTabs=function(){const all=(D.groups||[]).reduce((a,g)=>a+unreadG(g),0),mine=wclMyUnread(),o=_mt.apply(this,arguments);return all===mine?o:o.replace(new RegExp('(<span>Chats</span>)<em>'+all+'</em>'),mine?'$1<em>'+mine+'</em>':'$1')}}
A.wcF=e=>{S.wcf=e.dataset.t;render()};
document.addEventListener('input',e=>{if(e.target.id==='wcq'){S.wcq=e.target.value;const p=e.target.selectionStart;render();const i=document.getElementById('wcq');if(i){i.focus();i.setSelectionRange(p,p)}}});
const _rWCL=render;render=function(){_rWCL.apply(this,arguments);try{const on=!isMob()&&S.v==='chat'&&S.chm==='team';document.documentElement.classList.toggle('wclmode',on);if(on){const t=document.getElementById('thr');if(t&&!t.dataset.wcl){t.dataset.wcl=1;t.scrollTop=t.scrollHeight}}}catch(x){}};
document.head.insertAdjacentHTML('beforeend',`<style>
.wcl{display:grid;grid-template-columns:340px 1fr;gap:0;background:#fff;border:1px solid var(--line);border-radius:18px;overflow:hidden;height:calc(100vh - 120px);min-height:520px;margin-top:12px}
.wcll{display:flex;flex-direction:column;border-right:1px solid var(--line);min-height:0;background:#fff}
.wclh{display:flex;align-items:center;gap:8px;padding:14px 14px 8px}.wclh b{flex:1;font-size:20px}
.wclnew{display:inline-flex;align-items:center;gap:5px;border:1px solid #C9D3E8;background:#F5F8FF;color:#24408E;border-radius:999px;padding:6px 12px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}.wclnew svg{width:14px;height:14px}
.wclq{display:flex;align-items:center;gap:8px;margin:0 14px;background:#F2F4F7;border-radius:12px;padding:0 12px}.wclq svg{width:16px;height:16px;color:#667085;flex:none}.wclq input{border:0;background:none;margin:0;min-height:40px;padding:0;box-shadow:none;flex:1}
.wclp{display:flex;gap:12px;padding:10px 16px 2px;font-size:12px;color:var(--mut)}.wclp b{color:var(--ink);font-size:13px}
.wclf{display:flex;flex-wrap:wrap;gap:6px;padding:8px 14px 10px;border-bottom:1px solid var(--line)}.wclf button{flex:none;border:1px solid var(--line);background:#fff;border-radius:999px;padding:5px 11px;font:inherit;font-size:12.5px;font-weight:600;color:#344054;cursor:pointer}.wclf button.on{background:#24408E;border-color:#24408E;color:#fff}.wclf em{font-style:normal;background:#1F9D55;color:#fff;border-radius:999px;padding:0 6px;font-size:11px;margin-left:2px}
.wcllist{flex:1;overflow-y:auto;min-height:0}
.wclsec,.chov .wclsec{font-size:11px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:var(--mut);padding:12px 16px 6px;background:#fff}
.wclr{display:flex;align-items:center;gap:12px;width:100%;border:0;border-left:3px solid transparent;background:#fff;padding:10px 14px 10px 13px;text-align:left;cursor:pointer;font:inherit;color:var(--ink)}.wclr:hover{background:#F7F8FB}.wclr.on{background:#EEF3FF;border-left-color:#24408E}
.wclav{width:44px;height:44px;border-radius:14px;background:var(--pc);color:#fff;display:grid;place-items:center;font:800 13px Inter,sans-serif;flex:none}.wclav.pin{font-size:20px}.wcltk .chav{width:44px;height:44px;border-radius:14px;background:var(--pc);color:#fff;display:grid;place-items:center;font-weight:800;flex:none}
.wclb,.wcltk .chb{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.wclt,.wcltk .cht{display:flex;gap:8px;align-items:baseline}.wclt b,.wcltk .cht b{flex:1;font-size:14.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wclt small,.wcltk .cht small{font-size:11.5px;color:var(--mut)}
.wclm,.wcltk .chm{font-size:13px;color:#667085;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wclm i{font-style:normal;color:#98A2B3}.wcltk .chm em{font-style:normal}.wcls,.wcltk .chs{font-size:11px;color:#98A2B3}
.wclr.un .wclt b,.wclr.un .wclm,.wcltk .cht b{font-weight:800;color:var(--ink)}.wclr.un .wclt small{color:#1F9D55;font-weight:700}
.wclu,.wcltk .chu{background:#1F9D55;color:#fff;border-radius:999px;font-size:11.5px;font-weight:800;min-width:22px;text-align:center;padding:2px 7px;flex:none}
.wclempty{text-align:center;padding:30px 16px}.wclempty small{display:block;color:var(--mut);margin-top:4px}
.wclc{display:flex;flex-direction:column;min-height:0;min-width:0;background:#EFEAE2}.wclc.empty{display:grid;place-items:center;background:#F8FAFC}
.wclc .wahd{margin:0!important;border-radius:0!important}.wclc .thread{flex:1;min-height:0;height:auto!important;max-height:none!important;overflow-y:auto;margin:0!important;border-radius:0!important}
.wclc .compose{position:static!important;margin:0!important;border-radius:0!important;background:#F0F2F5;padding:10px 12px!important;left:auto!important;right:auto!important;bottom:auto!important;width:auto!important}
.wclw{text-align:center;max-width:340px;color:var(--mut)}.wclw b{display:block;color:var(--ink);font-size:20px;margin:10px 0 4px}.wclw p{margin:0;font-size:14px}.wclwi{width:72px;height:72px;border-radius:22px;background:#E8EEFB;color:#24408E;display:grid;place-items:center;margin:0 auto}.wclwi svg{width:34px;height:34px}
.wclat{background:#FDECEC;color:#C0392B;font-weight:800;font-size:11px;border-radius:6px;padding:0 5px;margin-right:5px}
.wclav.dm{border-radius:50%}.wcltask .wclav{font-size:18px}
.wclh .wclnew+.wclnew{margin-left:-2px}
.dmpick{display:flex;flex-direction:column;gap:2px;max-height:60vh;overflow-y:auto;margin-top:8px}.dmpick button{display:flex;align-items:center;gap:10px;border:0;background:none;border-radius:12px;padding:8px;text-align:left;font:inherit;cursor:pointer}.dmpick button:hover{background:#F2F4F7}.dmpick small{display:block;color:var(--mut);font-size:12px}
.wclro{margin:0!important;border-radius:0!important;text-align:center;background:#F0F2F5!important}
.wclmob{background:transparent!important;border:0!important;display:flex;flex-direction:column;gap:6px}.wclmob .wclr{border-radius:16px;border-left:0;padding:10px 12px}.wclmob .wclr.un{background:#F3FAF6}.wclmob .wclsec{background:transparent;padding:10px 4px 2px}
.wclmchips{flex-wrap:nowrap!important;overflow-x:auto}.wclmchips button{flex:none}.wclmchips em{font-style:normal;background:#1F9D55;color:#fff;border-radius:999px;padding:0 6px;font-size:11px;margin-left:3px}
html.wclmode #main{padding-bottom:16px}
@media(max-width:820px){
 .chov .wclsec{background:transparent;padding:14px 4px 6px}
 .chov .chor.un{background:#F3FAF6}.chov .chor.un .cht b,.chov .chor.un .chm{font-weight:800;color:var(--ink)}.chov .chor.un .cht small{color:#1F9D55;font-weight:700}
 .chov .chor.pin .chav{background:#F28C28}
 .chov .chor .chav{border-radius:14px;width:46px;height:46px}
}
</style>`);
