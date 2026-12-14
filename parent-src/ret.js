/* ===================== Retainers (14 Dec 2026, Darshan) =====================
   Retainers are outside people JDAC works with on a retainer — not payroll, not attendance.
   • IT Team: Nayan + Krisam (XENMAG), Abhishek (Shipians POC). Accounts: Rachit, Meet.
   • They show in a separate "Retainers" group in every assignee picker and in "Whose tasks?".
   • Each has a login ID (ZEN-… / RET-…); an admin sets the password in "Retainer logins".
     After login they see only Tasks — the tasks given to them — and can update those. */
const RET=[
 {k:'nayan',n:'Nayan',lb:'XENMAG retainer',r:'POC (daily 12 pm call)',tm:'it'},
 {k:'krishna',n:'Krisam',lb:'XENMAG retainer',r:'Founder',tm:'it'},
 {k:'rt_abhishek',n:'Abhishek',lb:'Shipians retainer',r:'IT · POC',tm:'it'},
 {k:'rt_rachit',n:'Rachit',lb:'Accounts retainer',r:'Accounts',tm:'acc'},
 {k:'rt_meet',n:'Meet',lb:'Accounts retainer',r:'Accounts',tm:'acc'}];
const retX=k=>!!P[k]&&(k.startsWith('rt_')||P[k].kind==='partner'&&['Zenmeg','Retainer'].includes(P[k].team));
const retKeys=()=>RET.map(x=>x.k).concat(Object.keys(P).filter(k=>retX(k)&&!RET.some(x=>x.k===k)));
const isRet=k=>!!k&&(RET.some(x=>x.k===k)||retX(k));
const retAcc=id=>{const p=(D.projects||[]).find(x=>x.id===id);return id==='acc'||/^accounts?\b/i.test(String(p&&p.n||''))};
function retTeamOf(id){if(!id||id==='all')return '';if(typeof w3IsIT==='function'?w3IsIT(id):id==='xenmag')return 'it';return retAcc(id)?'acc':''}
/* a logged-in retainer who is not XENMAG: only their own tasks */
const retSolo=()=>typeof LV!=='undefined'&&LV.me&&LV.me.role==='partner'&&(P[S.me]||{}).team==='Retainer';
function retBack(){RET.forEach(x=>{const o=P[x.k]||(P[x.k]={});if(!o.n||x.k.startsWith('rt_'))o.n=x.n;o.r=x.lb+' · '+x.r;o.kind='partner';o.ret=x.tm;o.team=x.tm==='it'&&x.lb.startsWith('XENMAG')?'Zenmeg':(o.team==='Zenmeg'?'Zenmeg':'Retainer');o.work=[x.tm]});
 try{(D.projects||[]).forEach(p=>{const tm=retTeamOf(p.id);if(!tm)return;p.m=p.m||[];RET.filter(x=>x.tm===tm).forEach(x=>{if(!p.m.includes(x.k))p.m.push(x.k)})})}catch(e){}}
retBack();
/* older code put every partner into the IT Team — keep each retainer only in their own team(s) */
if(typeof w3ZenTeam==='function'){const _z=w3ZenTeam;w3ZenTeam=function(){const r=_z.apply(this,arguments);try{(D.projects||[]).forEach(p=>{const tm=retTeamOf(p.id);if(p.m)p.m=p.m.filter(k=>{const x=RET.find(r=>r.k===k);return !x||x.tm===tm})})}catch(x){}return r}}
{const _r=render;render=function(){try{retBack();if(retSolo()&&S.v!=='tasks')S.v='tasks'}catch(x){}return _r.apply(this,arguments)}}
{const _g=isGone;isGone=function(k){if(isRet(k))return false;return _g.apply(this,arguments)}}
{const _s=tkStaffKeys;tkStaffKeys=function(){const L=_s.apply(this,arguments);try{if(retSolo())return L;retKeys().forEach(k=>{if(P[k]&&!L.includes(k))L.push(k)})}catch(x){}return L}}
{const _ap=tkAllPeople;tkAllPeople=function(){const L=_ap.apply(this,arguments);try{retKeys().forEach(k=>{if(P[k]&&!L.includes(k))L.push(k)})}catch(x){}return L}}
{const _tp=tkTeamPPL;tkTeamPPL=function(t){let L=_tp.apply(this,arguments);try{const p=t.pj&&tkPj(t.pj),ts=[t.proj,...(p?tkPjTeams(p):[])].map(retTeamOf);L=L.filter(k=>{const x=RET.find(r=>r.k===k);return !x||ts.includes(x.tm)||k===t.o||(t.with||[]).includes(k)});RET.filter(x=>ts.includes(x.tm)).forEach(x=>{if(!L.includes(x.k))L.push(x.k)})}catch(x){}return L}}

/* logged-in retainer (Shipians / Accounts): only Tasks, only their own */
{const _t=tabsFor;tabsFor=function(who){if(retSolo())return [['tasks','Tasks','task']];return _t.apply(this,arguments)}}
{const _a=allowed;allowed=function(v){if(retSolo())return v==='tasks';return _a.apply(this,arguments)}}
{const _m=myTasks;myTasks=function(){if(retSolo())return (D.tasks||[]).filter(t=>t.o===S.me||(t.with||[]).includes(S.me));return _m.apply(this,arguments)}}
{const _m=myProjects;myProjects=function(){if(retSolo()){const ids=new Set(myTasks().map(t=>t.proj));return (D.projects||[]).filter(p=>ids.has(p.id))}return _m.apply(this,arguments)}}
{const _v=V.tasks;V.tasks=function(){if(retSolo()){if(S.kp&&S.kp!=='all'&&!myProjects().some(p=>p.id===S.kp))S.kp='all';if(S.ttab==='meet')S.ttab='proj'}return _v.apply(this,arguments)}}
{const _w=A.whoSheet;A.whoSheet=function(){if(retSolo())return sheet(`<h2>${h(LV.me.name)}</h2><p class="mut sm">${h(LV.me.partner_name||'Retainer')} · ${h(LV.me.username||'')}</p><button class="btn w" style="background:var(--r)" data-a="lvOut">Log out</button>`);return _w.apply(this,arguments)}}

/* "Retainers" group in pickers */
const retHdr=()=>`<div class="tkpp-h rthd">Retainers <span>not payroll · own login</span>${isAdm()&&typeof A.zenLogins==='function'?'<button type="button" class="rtlg" data-a="zenLogins">Logins</button>':''}</div>`;
{const _p=A.tkPpl;A.tkPpl=function(e){const r=_p.apply(this,arguments);try{const box=document.querySelector('.tkpp');if(box&&!box.querySelector('.rthd')){const first=box.querySelector('.tkpp-l');
 const R0=[...first.querySelectorAll('.tkpp-r')].filter(l=>{const i=l.querySelector('input');return i&&isRet(i.value)&&!i.checked});
 if(R0.length){R0.forEach(l=>{const s=l.querySelector('small');if(s)s.textContent=s.textContent.replace(' · other team','')});first.insertAdjacentHTML('afterend',retHdr()+'<div class="tkpp-l rtl"></div>');const L=box.querySelector('.rtl');R0.forEach(l=>L.appendChild(l))}}}catch(x){}return r}}
{const _f=t3Fill;t3Fill=function(f,pop,k){const r=_f.apply(this,arguments);try{if(k==='who'){const l=pop.querySelector('.t3l');if(l){const W=new Set(t3Who(f));
 const have=new Set([...l.querySelectorAll('.t3o')].map(b=>b.dataset.v));
 retKeys().filter(x=>P[x]&&!have.has(x)).forEach(x=>l.insertAdjacentHTML('beforeend',`<button type="button" class="t3o" data-v="${h(x)}" data-q="${h((nmF(x)+' '+(P[x].r||'')).toLowerCase())}">${av(nm(x))}<span class="t3on"><b>${h(nmF(x))}</b><small>${h(String(P[x].r||'').split('·')[0].trim())}</small></span></button>`));
 const R0=[...l.querySelectorAll('.t3o')].filter(b=>isRet(b.dataset.v)&&!W.has(b.dataset.v));
 if(R0.length){l.insertAdjacentHTML('beforeend','<div class="t3h rth">Retainers</div>');R0.forEach(b=>l.appendChild(b))}
 l.querySelectorAll('.t3h').forEach(hd=>{let n=hd.nextElementSibling;if(!n||n.classList.contains('t3h'))hd.remove()})}}}catch(x){}return r}}
{const _k=t3Pick;t3Pick=function(o){try{const pop=o.closest('.t3pop'),f=pop&&pop.closest('.tknf'),v=o.dataset.v;if(pop&&pop.dataset.k==='who'&&isRet(v)&&!f.querySelector(`#nwho button[data-k="${CSS.escape(v)}"]`)){const ox=t3Q(f,'#tkox');if(ox&&![...ox.options].some(x=>x.value===v))ox.insertAdjacentHTML('beforeend',`<option value="${h(v)}">${h(nmF(v))}</option>`)}}catch(x){}return _k.apply(this,arguments)}}
{const _w=A.mtkWho;A.mtkWho=function(){const r=_w.apply(this,arguments);try{const l=document.querySelector('#ov .tkpl');if(l&&!l.querySelector('.rthd')){const R0=[...l.querySelectorAll('button[data-k]')].filter(b=>isRet(b.dataset.k));
 if(R0.length){l.insertAdjacentHTML('beforeend',retHdr());R0.forEach(b=>l.appendChild(b))}}}catch(x){}return r}}
/* plain <select> assignee lists (old forms): put retainers in their own group */
function retSel(root){(root||document).querySelectorAll('select:not([data-rt])').forEach(s=>{const O=[...s.options].filter(o=>isRet(o.value));if(!O.length||O.length===s.options.length)return;s.dataset.rt=1;
 const g=document.createElement('optgroup');g.label='Retainers';O.forEach(o=>{if(o.parentElement&&o.parentElement.tagName==='OPTGROUP'&&o.parentElement.children.length===1)o.parentElement.remove();g.appendChild(o)});s.appendChild(g)})}
new MutationObserver(()=>{try{retSel(document.getElementById('ov'))}catch(x){}}).observe(document.body,{childList:true,subtree:true});
document.head.insertAdjacentHTML('beforeend',`<style>.rthd{display:flex;align-items:center;gap:8px;margin-top:14px;padding-top:10px;border-top:1px dashed #D0D5DD;width:100%}.rthd span{font-weight:500;text-transform:none;letter-spacing:0;color:#98A2B3}.rtlg{margin-left:auto;border:1px solid #D0D5DD;background:#fff;border-radius:8px;padding:3px 10px;font-size:11px;font-weight:700;color:#24408E;cursor:pointer;text-transform:none;letter-spacing:0}.tkpl .rthd{grid-column:1/-1}.t3h.rth{border-top:1px dashed #D0D5DD;padding-top:8px;margin-top:4px}</style>`);
