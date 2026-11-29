/* ===================== Team chat · standard layout =====================
   Web: two panes like WhatsApp Web — chat list on the left (search, Unread / Announcements / Teams filters,
   unread counts, last message), the open chat on the right. The old chip bar of teams is gone (it repeated the list).
   Phone: same list, grouped into Pinned and Your teams, unread chats highlighted.
   Everyone only ever sees the groups they are a member of (admins see all). Announcement is for every employee. */
if(!D.annAll){const a=(D.groups||[]).find(g=>g.id==='ann');if(a){a.m=[...new Set([...(a.m||[]),...STAFF.filter(k=>P[k]&&!['sameer','nayan'].includes(k)&&!(P[k].kind==='partner'))])]}D.annAll=1;save()}
const wclLast=g=>{const M=D.msgs.filter(m=>m.g===g.id);return M[M.length-1]};
const wclKey=m=>m?String(m.d||TODAY)+' '+String(m.at||''):'';
function wclRows(){const {ann,teams,other}=teamGroups();
 const R=[...ann.map(g=>({g,n:g.n,col:'#F28C28',pin:1})),...teams.map(t=>({g:t.g,n:t.p.n,col:projCol(t.p.id)})),...other.map(g=>({g,n:g.n,col:'#8A93A3'}))];
 R.forEach(r=>{r.l=wclLast(r.g);r.u=unreadG(r.g)});
 return R.sort((a,b)=>(b.pin||0)-(a.pin||0)||(b.u>0)-(a.u>0)||wclKey(b.l).localeCompare(wclKey(a.l)))}
const wclMent=G=>{const first=String(nmF(S.me)).split(' ')[0].toLowerCase();return D.msgs.filter(m=>G.some(g=>g.id===m.g)&&m.f!==S.me&&String(m.t||'').toLowerCase().includes('@'+first)).length};
const wclTime=m=>!m?'':String(m.d||TODAY)===TODAY?(m.at||''):String(m.d)===addD(TODAY,-1)?'Yesterday':fmt(m.d);
function wclRow(r){const l=r.l,txt=l?(l.t||(l.kind==='voice'?'🎤 Voice note':l.kind==='poll'?'📊 Poll':'📎 File')):'';
 return `<button class="wclr ${S.chat===r.g.id?'on':''} ${r.u?'un':''}" data-a="chatGo" data-id="${r.g.id}" style="--pc:${r.col}"><span class="wclav ${r.pin?'pin':''}">${r.pin?'📣':h(r.n.slice(0,2).toUpperCase())}</span>
 <span class="wclb"><span class="wclt"><b>${h(r.n)}</b><small>${h(wclTime(l))}</small></span><span class="wclm">${l?`${l.f===S.me?'You':h(nmF(l.f))}: ${h(String(txt).slice(0,80))}`:'<i>No messages yet</i>'}</span>
 <span class="wcls">${(r.g.m||[]).length} members${r.pin?' · admins post':''}</span></span>${r.u?`<span class="wclu">${r.u}</span>`:''}</button>`}
function wclList(tk){const R=wclRows(),f=S.wcf||'all',q=(S.wcq||'').trim().toLowerCase(),G=R.map(r=>r.g),un=R.reduce((a,r)=>a+r.u,0),unC=R.filter(r=>r.u).length;
 let L=R.filter(r=>f==='all'||(f==='un'&&r.u)||(f==='ann'&&r.pin)||(f==='teams'&&!r.pin));
 if(q)L=L.filter(r=>[r.n,...D.msgs.filter(m=>m.g===r.g.id).map(m=>m.t||'')].join(' ').toLowerCase().includes(q));
 const pins=L.filter(r=>r.pin),rest=L.filter(r=>!r.pin);
 return `<aside class="wcll"><div class="wclh"><b>Chats</b>${isAdm()?`<button class="wclnew" data-a="grpNew">${ic('plus')}New group</button>`:''}</div>
 <div class="wclq">${ic('search')}<input id="wcq" placeholder="Search chats and messages" value="${h(S.wcq||'')}" autocomplete="off"></div>
 <div class="wclp"><span><b>${un}</b> unread</span><span><b>${wclMent(G)}</b> mentions</span><span><b>${G.length}</b> ${G.length===1?'group':'groups'}</span></div>
 <div class="wclf">${[['all','All',0],['un','Unread',unC],['ann','📣 Announcements',0],['teams','My teams',0]].map(([k,l,n])=>`<button class="${f===k?'on':''}" data-a="wcF" data-t="${k}">${l}${n?` <em>${n}</em>`:''}</button>`).join('')}</div>
 <div class="wcllist">${tk&&f!=='teams'&&f!=='ann'?`<div class="wclsec">Pinned</div>${tk}`:''}${pins.length?`${tk&&f!=='teams'&&f!=='ann'?'':'<div class="wclsec">Pinned</div>'}${pins.map(wclRow).join('')}`:''}
 ${rest.length?`<div class="wclsec">${isAdm()?'Teams':'Your teams'} · ${rest.length}</div>${rest.map(wclRow).join('')}`:''}
 ${!L.length?`<div class="wclempty"><b>${q?'No chats match':f==='un'?'All caught up':'No groups yet'}</b><small>${q?'Try another word':f==='un'?'You have read everything':'Nameera adds you to your team groups'}</small></div>`:''}</div></aside>`}
const wclWelcome=()=>`<div class="wclw"><div class="wclwi">${ic('chat')}</div><b>Team chat</b><p>Pick a chat on the left. You see the groups you are a member of${isAdm()?' — as admin you see every group':''}.</p></div>`;
const _vChatWCL=V.chat;V.chat=()=>{if(S.v!=='chat'||S.chm!=='team')return _vChatWCL();
 const ids=new Set(myGroups().map(g=>g.id)),open=S.chat&&ids.has(S.chat);
 if(isMob()){const o=_vChatWCL();if(/class="wahd"/.test(o))return o;return wclMobList(o)}
 if(!open)S.chat='__all';const o=_vChatWCL();
 const t=document.createElement('template');t.innerHTML=o;const tkEl=t.content.querySelector('.tkpin'),tk=tkEl?tkEl.outerHTML.replace('chor tkpin','wclr wcltk un'):'';
 t.content.querySelectorAll('.c5h,.tteam,.tkpin,.chov').forEach(x=>x.remove());
 const right=open?t.innerHTML:wclWelcome();
 const hd=document.createElement('template');hd.innerHTML=chatHead();hd.content.querySelectorAll('.tteam').forEach(x=>x.remove());
 return hd.innerHTML+`<div class="wcl">${wclList(tk)}<section class="wclc ${open?'':'empty'}">${right}</section></div>`};
/* phone list: Pinned + Your teams, unread highlighted */
function wclMobList(o){const t=document.createElement('template');t.innerHTML=o;const box=t.content.querySelector('.chov');if(!box)return o;
 const rows=[...box.querySelectorAll('.chor')];rows.forEach(r=>{if(r.querySelector('.chu'))r.classList.add('un');if(r.dataset.id==='ann')r.classList.add('pin')});
 const pin=rows.filter(r=>r.classList.contains('tkpin')||r.dataset.id==='ann'),rest=rows.filter(r=>!pin.includes(r));
 rest.sort((a,b)=>(b.classList.contains('un'))-(a.classList.contains('un')));
 box.innerHTML='';const sec=s=>{const d=document.createElement('div');d.className='wclsec';d.textContent=s;box.appendChild(d)};
 if(pin.length){sec('Pinned');pin.forEach(r=>box.appendChild(r))}if(rest.length){sec((isAdm()?'Teams':'Your teams')+' · '+rest.length);rest.forEach(r=>box.appendChild(r))}
 if(!rows.length){box.innerHTML='<div class="wclempty"><b>Nothing here</b><small>Try another filter</small></div>'}
 return t.innerHTML}
/* Chats badge on the phone counts only the user's own groups */
{const _mt=mTabs;mTabs=function(){const all=(D.groups||[]).reduce((a,g)=>a+unreadG(g),0),mine=myGroups().reduce((a,g)=>a+unreadG(g),0),o=_mt.apply(this,arguments);return all===mine?o:o.replace(new RegExp('(<span>Chats</span>)<em>'+all+'</em>'),mine?'$1<em>'+mine+'</em>':'$1')}}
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
html.wclmode #main{padding-bottom:16px}
@media(max-width:820px){
 .chov .wclsec{background:transparent;padding:14px 4px 6px}
 .chov .chor.un{background:#F3FAF6}.chov .chor.un .cht b,.chov .chor.un .chm{font-weight:800;color:var(--ink)}.chov .chor.un .cht small{color:#1F9D55;font-weight:700}
 .chov .chor.pin .chav{background:#F28C28}
 .chov .chor .chav{border-radius:14px;width:46px;height:46px}
}
</style>`);
