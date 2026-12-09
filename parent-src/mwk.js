/* ===================== My work — calm redesign (8 Dec, Darshan) =====================
   One simple, friendly list people actually want to open every day.
   • Three tabs: Today (overdue + today) · Next 7 days · Everything.
   • Work is grouped by day: Overdue, Today, Tomorrow, then each weekday, Later, No date.
   • A task row shows its company, progress and people; its open subtasks sit right under it with tick boxes.
   • Subtasks given to you inside other people's tasks show as their own rows, with "in <task>".
   • Tasks shared with you ("working with") count as yours. Admins can switch person. Phone + desktop. */
const MWK_TABS=[['today','Today'],['week','Next 7 days'],['all','Everything']];
const mwkTab=()=>{const f=(S.mw&&S.mw.f)||'today';return f==='open'?'all':f==='week'?'week':f==='all'?'all':'today'};
function mwkData(who){const src=isAdm()?D.tasks:myTasks();
 const mine=src.filter(t=>!t.del&&t.st!=='Done'&&(t.o===who||(t.with||[]).includes(who)));const ids=new Set(mine.map(t=>t.id));
 const subOf=t=>(t.check||[]).map((c,i)=>({t,c,i,due:c.due||''})).filter(x=>!x.c.d&&(x.c.o===who||(!x.c.o&&t.o===who)||(!x.c.o&&ids.has(t.id))));
 const other=[];src.forEach(t=>{if(t.del||t.st==='Done'||ids.has(t.id))return;(t.check||[]).forEach((c,i)=>{if(!c.d&&c.o===who)other.push({t,c,i,due:c.due||''})})});
 return {mine,subOf,other}}
function mwkBucket(d){if(!d)return 'nod';if(d<TODAY)return 'late';if(d===TODAY)return 'tod';if(d<=addD(TODAY,7))return d;return 'later'}
function mwkIn(b,tab){if(tab==='all')return true;if(tab==='today')return b==='late'||b==='tod';return b!=='late'&&b!=='tod'&&b!=='later'&&b!=='nod'}
function mwkLabel(b){if(b==='late')return ['Overdue','late'];if(b==='tod')return ['Today · '+fmt(TODAY),'tod'];if(b==='later')return ['Later',''];if(b==='nod')return ['No date',''];
 return [(b===addD(TODAY,1)?'Tomorrow · ':'')+new Date(b+'T12:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short'}),'']}
function mwkBuild(who,tab){const {mine,subOf,other}=mwkData(who);const B={};const put=(b,it)=>{(B[b]=B[b]||[]).push(it)};
 mine.forEach(t=>{const b=mwkBucket(t.due),subs=subOf(t);
  if(mwkIn(b,tab))put(b,{k:'t',t,subs});
  else subs.forEach(x=>{const sb=mwkBucket(x.due);if(x.due&&mwkIn(sb,tab))put(sb,{k:'s',...x,own:1})})});
 other.forEach(x=>{const b=mwkBucket(x.due);if(mwkIn(b,tab))put(b,{k:'s',...x})});
 const order=k=>k==='late'?'0':k==='tod'?'1':k==='later'?'8':k==='nod'?'9':'2'+k;
 return Object.keys(B).sort((a,b)=>order(a).localeCompare(order(b))).map(b=>({b,items:B[b].sort((x,y)=>String(x.k==='t'?x.t.due:x.due||'9').localeCompare(String(y.k==='t'?y.t.due:y.due||'9'))||(x.k==='t'?-1:1))}))}
function mwkCount(who,tab){return mwkBuild(who,tab).reduce((a,g)=>a+g.items.reduce((s,it)=>s+(it.k==='t'?1:1),0),0)}
function mwkPage(){const who=(S.mw&&S.mw.who)||S.me,tab=mwkTab(),G=mwkBuild(who,tab);
 const nT=mwkCount(who,'today'),nW=mwkCount(who,'week'),nA=mwkCount(who,'all');
 const late=(mwkBuild(who,'today').find(g=>g.b==='late')||{items:[]}).items.length;
 const hr=new Date().getHours(),hi=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening',first=String(nmF(S.me)).split(' ')[0];
 const day=new Date(TODAY+'T12:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
 const sum=nT?`${nT} thing${nT>1?'s':''} for today${late?` · <b class="late">${late} overdue</b>`:''}`:nA?'Nothing due today — you’re on track':'No open work right now';
 const ppl=isAdm()&&typeof tkStaffKeys==='function'?tkStaffKeys():[];
 const coTag=t=>{const c=CO[t.co];return c?`<span class="mwkco" style="--cc:${c.c}">${h(c.n)}</span>`:''};
 const dchip=(d,cls='')=>d?`<span class="mwkdt ${d<TODAY?'late':d===TODAY?'tod':''} ${cls}">${d<TODAY?'Late · ':''}${fmt(d)}</span>`:'';
 const subLine=(x,showDate)=>`<label class="mwks" onclick="event.stopPropagation()"><input type="checkbox" data-ch="tck" data-id="${x.t.id}" data-i="${x.i}"><span class="mwkbox"></span><span class="mwkst">${h(String(x.c.t||''))}</span>${x.c.o&&x.c.o!==who?`<span class="mwkwho">${h(String(nmF(x.c.o)).split(' ')[0])}</span>`:''}${showDate?dchip(x.due,'sm'):''}</label>`;
 const row=it=>{if(it.k==='t'){const t=it.t,C=t.check||[],n=C.length,dn=C.filter(c=>c.d).length,col=(CO[t.co]||{}).c||'#94A3B8';
   const ppl2=[t.o,...(t.with||[])].filter((k,i,a)=>k&&k!==who&&a.indexOf(k)===i);
   return `<div class="mwkr" style="--cc:${col}"><button class="mwkmain" data-a="tOpen" data-id="${t.id}"><span class="mwkt">${h(String(t.t||'Untitled'))}</span>
    <span class="mwkm">${coTag(t)}${t.proj&&projN(t.proj)?`<span>${h(projN(t.proj))}</span>`:''}<span class="mwkstg">${h(t.st||'To do')}</span>${n?`<span class="mwkpg"><i style="width:${Math.round(dn/n*100)}%"></i></span><span>${dn}/${n} done</span>`:''}${ppl2.length?`<span class="mwkppl">with ${ppl2.map(k=>h(String(nmF(k)).split(' ')[0])).join(', ')}</span>`:''}</span></button>${dchip(t.due)}
    ${it.subs.length?(()=>{const ex=(S.mwkx||{})[t.id],cut=ex?it.subs:it.subs.slice(0,3),more=it.subs.length-cut.length;
     return `<div class="mwksl">${cut.map(x=>subLine(x,x.due&&x.due!==t.due)).join('')}${more?`<button class="mwkmore" data-a="mwkMore" data-id="${t.id}">+ ${more} more subtask${more>1?'s':''}</button>`:ex&&it.subs.length>3?`<button class="mwkmore" data-a="mwkMore" data-id="${t.id}">Show less</button>`:''}</div>`})():''}</div>`}
  return `<div class="mwkr sub" style="--cc:${(CO[it.t.co]||{}).c||'#94A3B8'}">${subLine(it,false)}<button class="mwkin" data-a="tOpen" data-id="${it.t.id}">in <b>${h(String(it.t.t||'').slice(0,70))}</b>${it.t.o&&it.t.o!==who?` · ${h(String(nmF(it.t.o)).split(' ')[0])}’s task`:''}</button>${dchip(it.due)}</div>`};
 const empty=tab==='today'?`<div class="mwke"><div class="mwkei">☀️</div><b>Nothing due today</b><p>${nW?`${nW} thing${nW>1?'s':''} coming up in the next 7 days.`:'Enjoy the clear day.'}</p>${nW?'<button class="mwkbtn" data-a="mwkTab" data-k="week">See next 7 days</button>':''}</div>`
  :`<div class="mwke"><div class="mwkei">✨</div><b>${tab==='week'?'Nothing in the next 7 days':'No open work'}</b><p>New tasks given to you will show up here.</p></div>`;
 return `<div class="mwk"><div class="mwkh"><div><p class="mwkd">${day}</p><h1>${who===S.me?`${hi}, ${h(first)}`:h(nmF(who))+'’s work'}</h1><p class="mwksum">${sum}</p></div>${ppl.length&&typeof mwPickBtn==='function'?mwPickBtn(who,ppl):''}</div>
 <div class="mwktabs" role="tablist">${MWK_TABS.map(([k,l])=>{const n=k==='today'?nT:k==='week'?nW:nA;return `<button role="tab" aria-selected="${tab===k}" class="${tab===k?'on':''}" data-a="mwkTab" data-k="${k}">${l}<em>${n}</em></button>`}).join('')}</div>
 ${G.length?G.map(g=>{const [l,c]=mwkLabel(g.b);return `<section class="mwkg"><h3 class="${c}">${h(l)}<span>${g.items.length}</span></h3>${g.items.map(row).join('')}</section>`}).join(''):empty}</div>`}
A.mwkTab=e=>{S.mw=S.mw||{who:'',f:'today',open:{}};S.mw.f=e.dataset.k==='all'?'open':e.dataset.k==='week'?'week':'today';render();const x=document.querySelector('.mwk');x&&x.scrollIntoView({block:'start'})};
A.mwkMore=e=>{S.mwkx=S.mwkx||{};S.mwkx[e.dataset.id]=!S.mwkx[e.dataset.id];render()};
mwPage=mwkPage;
if(typeof m2Mine==='function'){m2Mine=function(){return mwkPage()}}
/* ticking a subtask re-draws the list so it drops off */
document.addEventListener('change',e=>{const d=e.target.dataset||{};if(d.ch==='tck'&&e.target.closest('.mwk'))setTimeout(()=>render(),350)});
document.head.insertAdjacentHTML('beforeend',`<style>
.mwk,.mwk *{text-transform:none!important;letter-spacing:normal}
.mwkmore{all:unset;cursor:pointer;font-size:12.5px;font-weight:600;color:#24408E;padding:4px 2px 2px 28px}
.mwk{max-width:880px;margin:6px auto 40px;padding:0 4px;font-size:14px;color:#101828}
.mwkh{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;padding:18px 4px 16px;flex-wrap:wrap}
.mwkd{margin:0 0 4px;color:#667085;font-size:13px;font-weight:500}
.mwkh h1{margin:0;font-size:26px;line-height:1.2;font-weight:700;letter-spacing:-.01em;color:#101828}
.mwksum{margin:6px 0 0;color:#475467;font-size:15px}.mwksum .late{color:#D92D20;font-weight:600}
.mwktabs{display:flex;gap:4px;background:#F2F4F7;border-radius:12px;padding:4px;margin:0 0 18px;width:max-content;max-width:100%}
.mwktabs button{border:0;background:none;padding:8px 16px;border-radius:9px;font:600 14px inherit;font-family:inherit;color:#475467;cursor:pointer;display:flex;gap:8px;align-items:center;white-space:nowrap}
.mwktabs button em{font-style:normal;font-size:12px;background:#E4E7EC;color:#344054;border-radius:20px;padding:1px 8px;min-width:22px;text-align:center}
.mwktabs button.on{background:#fff;color:#101828;box-shadow:0 1px 3px rgba(16,24,40,.12)}
.mwktabs button.on em{background:#24408E;color:#fff}
.mwkg{margin:0 0 22px}
.mwkg h3{display:flex;align-items:center;gap:8px;margin:0 4px 8px;font-size:13px;font-weight:700;color:#344054;text-transform:none}
.mwkg h3 span{font-weight:600;color:#98A2B3;font-size:12px}
.mwkg h3.late{color:#D92D20}.mwkg h3.tod{color:#24408E}
.mwkr{position:relative;background:#fff;border:1px solid #EAECF0;border-radius:12px;padding:12px 14px 12px 16px;margin-bottom:8px;display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:start}
.mwkr:before{content:'';position:absolute;left:0;top:10px;bottom:10px;width:3px;border-radius:0 3px 3px 0;background:var(--cc)}
.mwkr:hover{border-color:#D0D5DD}
.mwkmain{all:unset;cursor:pointer;display:block;min-width:0}
.mwkt{display:block;font-size:15px;font-weight:600;color:#101828;line-height:1.35}
.mwkmain:hover .mwkt{color:#24408E}
.mwkm{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;margin-top:5px;font-size:12.5px;color:#667085}
.mwkco{color:var(--cc);font-weight:600}
.mwkstg{background:#F2F4F7;color:#344054;border-radius:6px;padding:1px 7px;font-weight:500}
.mwkpg{width:56px;height:5px;background:#EAECF0;border-radius:5px;overflow:hidden;display:inline-block}.mwkpg i{display:block;height:100%;background:#12B76A}
.mwkdt{font-size:12.5px;font-weight:600;color:#475467;white-space:nowrap;padding-top:2px}
.mwkdt.late{color:#D92D20}.mwkdt.tod{color:#24408E}.mwkdt.sm{font-weight:500;font-size:12px;margin-left:auto}
.mwksl{grid-column:1/-1;margin-top:8px;border-top:1px solid #F2F4F7;padding-top:6px}
.mwks{display:flex;align-items:center;gap:10px;padding:6px 2px;cursor:pointer;min-width:0}
.mwks input{position:absolute;opacity:0;pointer-events:none}
.mwkbox{flex:none;width:18px;height:18px;border-radius:50%;border:2px solid #98A2B3;transition:background .15s,border-color .15s}
.mwks:hover .mwkbox{border-color:#24408E}
.mwks input:checked+.mwkbox{background:#12B76A;border-color:#12B76A;box-shadow:inset 0 0 0 3px #fff}
.mwks input:checked~.mwkst{text-decoration:line-through;color:#98A2B3}
.mwkst{font-size:14px;color:#344054;line-height:1.35;min-width:0}
.mwkwho{font-size:12px;color:#667085;background:#F2F4F7;border-radius:6px;padding:1px 6px}
.mwkr.sub{grid-template-columns:1fr auto}.mwkr.sub .mwks{padding:0}.mwkr.sub .mwkst{font-weight:600;color:#101828;font-size:15px}
.mwkin{all:unset;cursor:pointer;grid-column:1/2;font-size:12.5px;color:#667085;margin-left:28px}.mwkin b{font-weight:600;color:#475467}.mwkin:hover b{color:#24408E}
.mwke{text-align:center;padding:48px 16px;background:#fff;border:1px dashed #D0D5DD;border-radius:14px;color:#475467}
.mwkei{font-size:34px;margin-bottom:8px}.mwke b{display:block;font-size:17px;color:#101828}.mwke p{margin:6px 0 14px}
.mwkbtn{border:1px solid #D0D5DD;background:#fff;border-radius:10px;padding:8px 14px;font:600 14px inherit;font-family:inherit;color:#24408E;cursor:pointer}
.mwk .mwpk{margin:0}
.mwk .mwpkb{background:#fff!important;border:1px solid #D0D5DD!important;color:#101828!important;box-shadow:0 1px 2px rgba(16,24,40,.06)!important;backdrop-filter:none!important}
.mwk .mwpkb:hover{background:#F5F8FF!important;border-color:#9DB0DD!important}
.mwk .mwpkb small{color:#667085!important;font-weight:600!important;text-transform:uppercase;font-size:10.5px!important;letter-spacing:.04em}
.mwk .mwpkb b{color:#101828!important}
.mwk .mwpkb i{color:#475467!important}
/* 8 Dec: big search bar — fills the free space in the Tasks header so anyone can search anything */
.tkxh .tkhs{flex:1 1 auto!important;max-width:none!important;min-width:320px;margin-left:12px!important}.tkxh .tkhs input{min-height:52px;font-size:15.5px}
@media(max-width:700px){.tkxh .tkhs{min-width:0;margin-left:0!important}.mwk{padding:0}.mwkh{padding:10px 2px 12px}.mwkh h1{font-size:21px}.mwktabs{width:100%;box-sizing:border-box}.mwktabs button{flex:1 1 0;min-width:0;justify-content:center;padding:8px 4px;font-size:12.5px;gap:5px}.mwktabs button em{padding:1px 6px;min-width:0}.mwkr{padding:11px 12px 11px 14px}}
</style>`);
