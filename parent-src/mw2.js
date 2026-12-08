/* ===================== Web My work — full width (Darshan, 8 Dec) =====================
   Left: compact work list — my tasks (with their pending subtasks, foldable) grouped by team, then subtasks I own
   inside other people's tasks. Right (sticky): agenda for the next 7 days (overdue → today → each day), and how my
   open work splits by team / project. Same data and filters as before; phone uses its own My work tab. */
{const _mp=mwPage;mwPage=function(){if(typeof isMob==='function'&&isMob())return _mp.apply(this,arguments);
 const who=S.mw.who||S.me,f=S.mw.f||'open',{tasks,subs}=mwData(who),wk=addD(TODAY,6),pass=d=>mwPass(d,f);
 const cnt=k=>tasks.filter(t=>mwPass(t.due,k)).length+subs.filter(x=>mwPass(x.due,k)).length;
 const late=tasks.filter(t=>t.due&&t.due<TODAY).length+subs.filter(x=>x.due&&x.due<TODAY).length,tod=tasks.filter(t=>t.due===TODAY).length+subs.filter(x=>x.due===TODAY).length;
 const ppl=isAdm()&&typeof tkStaffKeys==='function'?tkStaffKeys().sort((a,b)=>nmF(a).localeCompare(nmF(b))):[];
 const dt=d=>{if(!d)return '<span class="w2d nd">No date</span>';const l=d<TODAY;return `<span class="w2d ${l?'late':d===TODAY?'tod':''}">${l?'⚠ ':''}${d===TODAY?'Today':d===addD(TODAY,1)?'Tomorrow':fmt(d)}</span>`};
 const T=tasks.filter(t=>pass(t.due)).sort((a,b)=>String(a.due||'9').localeCompare(String(b.due||'9')));
 const G={};T.forEach(t=>{(G[t.proj||'']=G[t.proj||'']||[]).push(t)});
 const subLine=(t,c,i,inOther)=>`<div class="w2s" data-a="tOpen" data-id="${t.id}"><input type="checkbox" data-ch="tck" data-id="${t.id}" data-i="${i}" ${c.d?'checked':''} onclick="event.stopPropagation()" aria-label="Done"><span class="w2st">${h(String(c.t||''))}</span>${inOther?`<span class="w2in">in ${h(String(t.t||'').slice(0,50))} · ${h(nmF(t.o))}</span>`:''}${c.o&&c.o!==who?`<span class="w2av">${av(nm(c.o),'s')}</span>`:''}${dt(c.due||'')}</div>`;
 const row=t=>{const C=t.check||[],n=C.length,dn=C.filter(c=>c.d).length,op=S.mw.open[t.id]!==false,pend=C.map((c,i)=>[c,i]).filter(([c])=>!c.d),p=t.pj&&tkPj(t.pj);
  return `<div class="w2t ${t.due&&t.due<TODAY?'late':''}"><div class="w2r">
  ${n-dn?`<button class="w2tog" data-a="mwTog" data-id="${t.id}" aria-label="Show subtasks">${op?'▾':'▸'}</button>`:'<span class="w2tog0"></span>'}
  <button class="w2tt" data-a="tOpen" data-id="${t.id}">${h(String(t.t||'Untitled'))}${p?`<small>📁 ${h(p.n)}</small>`:''}</button>
  <span class="w2stg">${h(t.st)}</span>
  <span class="w2pg">${n?`<span class="w2bar"><i style="width:${Math.round(dn/n*100)}%"></i></span><em>${dn}/${n}</em>`:'<em class="mut">—</em>'}</span>
  ${dt(t.due)}</div>${n-dn&&op?`<div class="w2subs">${pend.map(([c,i])=>subLine(t,c,i)).join('')}</div>`:''}</div>`};
 const others=subs.filter(x=>x.t.o!==who&&pass(x.due)).sort((a,b)=>String(a.due||'9').localeCompare(String(b.due||'9')));
 /* agenda: next 7 days incl. overdue */
 const items=[...tasks.map(t=>({d:t.due,t,lab:t.t,k:'Task'})),...subs.map(x=>({d:x.due,t:x.t,lab:x.c.t,k:'Subtask'}))].filter(x=>x.d&&x.d<=wk);
 const days=[['late','Overdue',x=>x.d<TODAY]];for(let i=0;i<7;i++){const d=addD(TODAY,i);days.push([d,i===0?'Today':i===1?'Tomorrow':new Date(d+'T00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short'}),x=>x.d===d])}
 const agenda=days.map(([k,l,fn])=>{const L=items.filter(fn);if(!L.length&&k!==TODAY)return '';return `<div class="w2ag ${k==='late'?'late':k===TODAY?'tod':''}"><div class="w2agh">${l}<span>${L.length}</span></div>${L.length?L.slice(0,8).map(x=>`<button class="w2agi" data-a="tOpen" data-id="${x.t.id}"><em>${x.k==='Task'?'●':'○'}</em>${h(String(x.lab||'').slice(0,70))}</button>`).join('')+(L.length>8?`<div class="w2more">+${L.length-8} more</div>`:''):'<div class="w2agi0">Nothing due today</div>'}</div>`}).join('');
 /* split by team / project */
 const by=new Map();tasks.forEach(t=>{const k=t.pj&&tkPj(t.pj)?'📁 '+tkPj(t.pj).n:projN(t.proj)||'No team';by.set(k,(by.get(k)||0)+1+(t.check||[]).filter(c=>!c.d&&(!c.o||c.o===who)).length)});
 subs.filter(x=>x.t.o!==who).forEach(x=>{const k=projN(x.t.proj)||'No team';by.set(k,(by.get(k)||0)+1)});
 const mx=Math.max(1,...by.values());
 const split=[...by.entries()].sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<div class="w2by"><span>${h(k)}</span><i><b style="width:${Math.round(n/mx*100)}%"></b></i><em>${n}</em></div>`).join('')||'<div class="w2agi0">No open work</div>';
 const tile=(k,l,n)=>`<button class="w2tile ${f===k?'on':''} ${k==='late'&&n?'bad':''}" data-a="mwF" data-k="${k}"><b>${n}</b><span>${l}</span></button>`;
 const hr=new Date().getHours(),hi=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
 return `<div class="w2"><div class="w2main">
 <div class="w2hd"><div><div class="w2hi">${who===S.me?hi+', '+h(String(nmF(S.me)).split(' ')[0]):h(nmF(who))+'’s work'}</div><h2>${late+tod?`${late+tod} thing${late+tod>1?'s':''} need attention today`:tasks.length+subs.length?'On track — nothing due today ✨':'All clear 🎉'}</h2></div>${ppl.length?`<select class="w2sel" data-ch="mwWho">${ppl.map(k=>`<option value="${k}" ${k===who?'selected':''}>${k===S.me?'My work':h(nmF(k))}</option>`).join('')}</select>`:''}</div>
 <div class="w2tiles">${tile('due','Due now',late+tod)}${tile('late','Overdue',late)}${tile('today','Today',tod)}${tile('week','Next 7 days',cnt('week'))}${tile('open','All open',tasks.length+subs.length)}</div>
 <div class="w2sec">My tasks <span>${T.length}</span><small>▸ shows the pending subtasks</small></div>
 <div class="w2list"><div class="w2lh"><span></span><span>Task</span><span>Stage</span><span>Subtasks</span><span>Due</span></div>
 ${T.length?Object.entries(G).sort((a,b)=>String(projN(a[0])||'~').localeCompare(String(projN(b[0])||'~'))).map(([k,xs])=>`<div class="w2g"><i style="background:${projCol(k)}"></i>${h(projN(k)||'No team')}<span>${xs.length}</span></div>${xs.map(row).join('')}`).join(''):'<div class="w2e">No tasks here 🎉</div>'}</div>
 <div class="w2sec">My subtasks in other people’s tasks <span>${others.length}</span></div>
 <div class="w2list">${others.length?others.map(x=>subLine(x.t,x.c,x.i,true)).join(''):'<div class="w2e">None</div>'}</div>
 </div><aside class="w2side"><div class="w2card"><div class="w2ct">📅 Next 7 days</div>${agenda||'<div class="w2agi0">Nothing due this week</div>'}</div>
 <div class="w2card"><div class="w2ct">Where my work is</div>${split}</div></aside></div>`}}
document.head.insertAdjacentHTML('beforeend',`<style>
.w2{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:18px;align-items:start}
@media (max-width:1100px){.w2{grid-template-columns:1fr}}
.w2hd{display:flex;align-items:center;justify-content:space-between;gap:12px;background:linear-gradient(120deg,#1F3780,#4B4FCF);color:#fff;border-radius:16px;padding:16px 18px;margin-bottom:12px}
.w2hi{font-size:12.5px;opacity:.85;font-weight:600}.w2hd h2{margin:2px 0 0;font-size:20px;color:#fff}
.w2sel{height:36px;border-radius:10px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.14);color:#fff;font:inherit;font-weight:600;padding:0 10px}.w2sel option{color:#101828}
.w2tiles{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:14px}
.w2tile{display:flex;align-items:baseline;gap:8px;border:1px solid var(--line);background:#fff;border-radius:12px;padding:10px 12px;font:inherit;cursor:pointer;text-align:left}
.w2tile b{font-size:22px;color:#101828}.w2tile span{font-size:12.5px;color:#667085;font-weight:600}.w2tile.on{border-color:#24408E;background:#EEF3FF;box-shadow:inset 0 0 0 1px #24408E}.w2tile.bad b{color:#D92D20}
.w2sec{display:flex;align-items:baseline;gap:8px;font-size:15px;font-weight:800;color:#101828;margin:6px 0 8px}.w2sec span{font-size:12px;background:#E0E7FF;color:#24408E;border-radius:9px;padding:1px 8px}.w2sec small{margin-left:auto;font-size:11.5px;color:#98A2B3;font-weight:500}
.w2list{background:#fff;border:1px solid var(--line);border-radius:14px;overflow:hidden;margin-bottom:16px}
.w2lh,.w2r{display:grid;grid-template-columns:28px minmax(0,1fr) 110px 130px 96px;align-items:center;gap:10px;padding:0 14px}
.w2lh{height:34px;background:#F8FAFC;border-bottom:1px solid var(--line);font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:#98A2B3}
.w2g{display:flex;align-items:center;gap:8px;padding:7px 14px;background:#FAFBFC;border-bottom:1px solid #F2F4F7;font-size:12px;font-weight:800;color:#475467;text-transform:uppercase;letter-spacing:.03em}.w2g i{width:8px;height:8px;border-radius:50%}.w2g span{color:#98A2B3}
.w2t{border-bottom:1px solid #F2F4F7}.w2t:last-child{border-bottom:0}.w2r{min-height:48px}.w2t.late{box-shadow:inset 3px 0 0 #D92D20}
.w2tog,.w2tog0{width:24px;height:24px;border:0;background:#F2F4F7;border-radius:7px;color:#475467;cursor:pointer;font-size:11px}.w2tog0{background:none}
.w2tt{border:0;background:none;text-align:left;font:inherit;font-size:14px;font-weight:600;color:#101828;cursor:pointer;padding:8px 0;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.w2tt:hover{color:#24408E}
.w2tt small{margin-left:8px;font-size:11.5px;color:#24408E;font-weight:600}
.w2stg{font-size:12px;font-weight:600;color:#475467;background:#F2F4F7;border-radius:999px;padding:3px 10px;justify-self:start;white-space:nowrap}
.w2pg{display:flex;align-items:center;gap:6px}.w2bar{flex:1;height:5px;border-radius:9px;background:#EAECF0;overflow:hidden}.w2bar i{display:block;height:100%;background:#1F9D55}.w2pg em{font-style:normal;font-size:12px;color:#667085;font-weight:600}
.w2d{font-size:12.5px;font-weight:600;color:#475467;white-space:nowrap}.w2d.late{color:#D92D20}.w2d.tod{color:#B54708}.w2d.nd{color:#98A2B3;font-weight:500}
.w2subs{padding:0 14px 6px 52px}.w2s{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:9px;cursor:pointer;font-size:13.5px;color:#344054}.w2s:hover{background:#F8FAFC}
.w2list>.w2s{padding:10px 14px;border-bottom:1px solid #F2F4F7;border-radius:0}
.w2s input{width:16px;height:16px;margin:0;accent-color:#1F9D55;flex:none}.w2st{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.w2in{font-size:11.5px;color:#98A2B3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:40%}.w2av .av{width:22px;height:22px;font-size:9.5px}
.w2e{padding:18px;text-align:center;color:#98A2B3;font-size:13px}
.w2side{position:sticky;top:12px;display:flex;flex-direction:column;gap:12px}
.w2card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px 14px}.w2ct{font-size:14px;font-weight:800;color:#101828;margin-bottom:8px}
.w2ag{margin-bottom:10px}.w2agh{display:flex;justify-content:space-between;font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:#667085;margin-bottom:4px}.w2agh span{color:#98A2B3}
.w2ag.late .w2agh{color:#D92D20}.w2ag.tod .w2agh{color:#B54708}
.w2agi{display:flex;gap:7px;width:100%;border:0;background:none;text-align:left;font:inherit;font-size:13px;color:#344054;padding:5px 6px;border-radius:7px;cursor:pointer;line-height:1.3}.w2agi:hover{background:#F5F8FF}.w2agi em{font-style:normal;color:#24408E;font-size:10px;padding-top:2px}
.w2agi0{font-size:12.5px;color:#98A2B3;padding:4px 6px}.w2more{font-size:12px;color:#667085;padding:2px 6px}
.w2by{display:grid;grid-template-columns:minmax(0,1fr) 90px 26px;align-items:center;gap:8px;padding:4px 0;font-size:13px;color:#344054}.w2by span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.w2by i{height:7px;border-radius:9px;background:#EEF2F7;overflow:hidden}.w2by b{display:block;height:100%;background:#24408E;border-radius:9px}.w2by em{font-style:normal;font-weight:700;text-align:right}
.mwpage:has(.w2){max-width:none}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>
.w2hd .w2sel{width:auto!important;flex:none;min-width:170px;max-width:240px;height:36px!important;min-height:0!important;margin:0!important}
.w2s{min-height:0!important;line-height:1.3}.w2s input[type=checkbox]{width:16px!important;height:16px!important;min-height:0!important;padding:0!important;margin:0!important;border-radius:4px}
.w2subs{padding:2px 14px 8px 52px}
</style>`);
