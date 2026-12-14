/* ===================== Task window v3 — clean details panel (Darshan, 9 Dec) =====================
   • One tidy details list: Assignee · Due date · Given by · Team · Company · Project · Stage.
     The old "Given by → Doing" box and the separate "Assigned to" box are merged into it.
   • Assignee can be anyone active: the task's team first, then "Other people" (e.g. Snehal for an Admin task).
   • Order below: Description, Subtasks, Waits for, Videos & files, Attachments, Updates.
   • Any change made in the window (rename, date, person, stage…) shows in the list behind at once. */
const w3Can=t=>!!t&&(isAdm()||t.by===S.me||t.o===S.me);
function w3Fix(w){if(!w||w.dataset.w3)return;const id=(w.querySelector('[data-id]')||{}).dataset;const t=id&&(D.tasks||[]).find(x=>x.id===id.id);if(!t)return;w.dataset.w3=1;
 const can=w3Can(t),hd=w.querySelector('.tkh');if(!hd)return;
 const row=(l,v,c='')=>`<div class="w3r ${c}"><span class="w3l">${l}</span><div class="w3v">${v}</div></div>`;
 const box=document.createElement('div');box.className='w3p';
 /* assignee */
 let sel=w.querySelector('#tkreasS');
 if(!sel&&can){const L=[...new Set([...(t.o?[t.o]:[]),...tkAllPeople()])];sel=document.createElement('select');sel.id='tkreasS';sel.dataset.id=t.id;sel.innerHTML=L.map(k=>`<option value="${k}" ${k===t.o?'selected':''}>${h(nmF(k))}</option>`).join('')}
 box.insertAdjacentHTML('beforeend',row('Assignee',`${t.o?av(nm(t.o)):'<span class="w3none">?</span>'}<span class="w3txt" title="${h(tkWhoTip(t))}">${t.o?h(tkWhoLbl(t)):'Nobody yet'}</span>`,'w3who'+(sel?' w3ed':'')));
 if(sel){sel.setAttribute('aria-label','Change who is doing this task');box.querySelector('.w3who .w3v').appendChild(sel)}
 /* given by */
 box.insertAdjacentHTML('beforeend',row('Given by',`${av(nm(t.by||'darshan'))}<span class="w3txt">${h(nmF(t.by||'darshan'))}</span>`));
 /* start date (Start task / timeline) */
 const sg=t.start?'':(typeof tStart==='function'&&t.due?tStart(t):'');
 box.insertAdjacentHTML('beforeend',row('Start date',`<span class="w3txt ${t.start?'':'w3mut'}">${t.start?fmt(t.start):'Not set'}</span>`,'w3st'+(can?' w3ed':'')));
 if(can){const lab=document.createElement('label');lab.className='w3dl';lab.innerHTML=`<input type="date" data-w3start="${t.id}" value="${t.start||''}" ${t.due?`max="${t.due}"`:''} aria-label="Change start date">`;box.querySelector('.w3st .w3v').appendChild(lab)}
 if(sg)box.querySelector('.w3st').title='No start date yet. The timeline draws it from '+fmt(sg)+' until a start date is set or the task is started.';
 /* due */
 const late=t.st!=='Done'&&t.due&&t.due<TODAY,dl=w.querySelector('.tkdue-ed input');
 box.insertAdjacentHTML('beforeend',row('Due date',`<span class="w3txt ${late?'w3late':''}">${t.due?fmt(t.due):'No date'}${late?' · late':''}</span>`,'w3due'+(dl?' w3ed':'')));
 if(dl){const lab=document.createElement('label');lab.className='tkdue-ed w3dl';lab.appendChild(dl);box.querySelector('.w3due .w3v').appendChild(lab)}
 /* team · company · project · stage — move the live selects in */
 w.querySelectorAll('.tkwhere label').forEach(l=>{const s=l.querySelector('select');if(!s)return;const n=(l.querySelector('span')||{}).textContent||'';
  box.insertAdjacentHTML('beforeend',row(h(n),'','w3sel'));box.lastElementChild.querySelector('.w3v').appendChild(s)});
 ['.tkwho','.tkwhere','#tkreas'].forEach(q=>w.querySelectorAll(q).forEach(x=>x.remove()));
 const act=hd.querySelector('.tkact');(act||hd.lastElementChild).insertAdjacentElement('afterend',box);
 /* order of the sections */
 const sec=b=>[...w.querySelectorAll(':scope > .tksec')].find(s=>{const x=s.querySelector('.tksh b');return x&&b.test(x.textContent)});
 const seq=[sec(/^description/i),w.querySelector(':scope > .tksub'),w.querySelector(':scope > #tdep'),w.querySelector(':scope > .tkmed'),sec(/^attachments/i)].filter(Boolean);
 let at=hd;seq.forEach(s=>{at.insertAdjacentElement('afterend',s);at=s})}
new MutationObserver(()=>{try{document.querySelectorAll('#ov .tkw:not([data-w3])').forEach(w3Fix)}catch(x){console.warn(x)}}).observe(document.body,{childList:true,subtree:true});
/* "Assigned to" list: team first, then everyone else who is active */
{const _tw=tkTrimWho;tkTrimWho=function(root){_tw.apply(this,arguments);(root||document).querySelectorAll('#tkreasS').forEach(s=>{const t=(D.tasks||[]).find(x=>x.id===s.dataset.id);if(!t||s.dataset.w3o===(s.dataset.trim||'x'))return;s.dataset.w3o=s.dataset.trim||'x';
  const inTeam=new Set([...s.options].map(o=>o.value).filter(Boolean)),act=typeof tkStaffKeys==='function'?tkStaffKeys():[];
  const B=tkAllPeople().filter(k=>P[k]&&!inTeam.has(k)&&(!act.length||act.includes(k))).sort((a,b)=>nmF(a).localeCompare(nmF(b)));
  if(B.length)s.insertAdjacentHTML('beforeend',`<optgroup label="Other people">${B.map(k=>`<option value="${k}">${h(nmF(k))}</option>`).join('')}</optgroup>`)})}}
/* list behind updates at once after any change in the window */
{let tm=0;const _sv=save;save=function(){const o=_sv.apply(this,arguments);try{if(document.querySelector('#ov .tkw')&&S.v==='tasks'){clearTimeout(tm);tm=setTimeout(()=>{const a=document.activeElement;if(a&&a.closest&&a.closest('#main'))return;try{render()}catch(x){}},60)}}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
#ov .w3p{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin:12px 0 4px;border:1px solid #E4E7EC;border-radius:12px;background:#fff;overflow:hidden}
#ov .w3r{display:flex;flex-direction:column;justify-content:center;gap:2px;min-width:0;padding:7px 10px 8px;position:relative;border-right:1px solid #F0F2F5;border-bottom:1px solid #F0F2F5}
#ov .w3r:nth-child(4n){border-right:0}#ov .w3r:nth-last-child(-n+4){border-bottom:0}
#ov .w3l{font-size:10.5px;color:#98A2B3;font-weight:700;text-transform:uppercase;letter-spacing:.04em;line-height:1.2}
#ov .w3v{display:flex;align-items:center;gap:6px;min-width:0;font-size:13.5px;color:#101828;position:relative;height:24px}
#ov .w3v .av{width:20px;height:20px;font-size:8.5px;flex:none}
#ov .w3txt{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.w3late{color:#C0392B!important}.w3mut{color:#98A2B3!important;font-weight:500!important}
#ov .w3none{width:20px;height:20px;border-radius:50%;border:1.5px dashed #98A2B3;display:inline-grid;place-items:center;color:#98A2B3;font-size:11px;flex:none}
#ov .w3ed,#ov .w3sel{cursor:pointer}#ov .w3ed:hover,#ov .w3sel:hover{background:#F5F8FF}
#ov .w3ed .w3v:after,#ov .w3sel .w3v:after{content:'';flex:none;width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;border-top:5px solid #98A2B3;margin-left:2px}
#ov .w3sel .w3v:after{position:absolute;right:0;pointer-events:none}
#ov .w3who select,#ov .w3dl{position:absolute;inset:-28px -10px -8px -10px;width:auto;height:auto;opacity:0;cursor:pointer;margin:0;border:0;padding:0;font-size:16px}
#ov .w3dl input{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;cursor:pointer;border:0;margin:0;padding:0}
#ov .w3sel select{-webkit-appearance:none;appearance:none;width:100%;height:24px!important;min-height:0!important;margin:0!important;border:0!important;background:transparent!important;box-shadow:none!important;font-size:13.5px!important;font-weight:600;color:#101828;padding:0 14px 0 0!important;border-radius:0!important;cursor:pointer;text-overflow:ellipsis}
#ov .w3sel select:focus{outline:none}#ov .w3sel:focus-within{background:#F5F8FF}
#ov .w3sel select[data-ch=tkwS]{box-shadow:none!important}
#ov .w3sel select:disabled{opacity:1;cursor:default}
#ov .tkw .tkst{margin-top:10px}
@media(max-width:700px){#ov .w3p{grid-template-columns:repeat(2,minmax(0,1fr))}#ov .w3r:nth-child(4n){border-right:1px solid #F0F2F5}#ov .w3r:nth-child(2n){border-right:0}#ov .w3r:nth-last-child(-n+4){border-bottom:1px solid #F0F2F5}#ov .w3r:nth-last-child(-n+2){border-bottom:0}#ov .w3r{padding:7px 12px 8px}}
</style>`);
/* start date edit */
document.addEventListener('change',e=>{const x=e.target;if(!x||!x.dataset||!x.dataset.w3start)return;const t=(D.tasks||[]).find(y=>y.id===x.dataset.w3start);if(!t)return;const v=x.value||'';if(v===(t.start||''))return;
 if(v&&t.due&&v>t.due){toast('Start date can’t be after the due date');x.value=t.start||'';return}
 if(v)t.start=v;else delete t.start;try{tkLog(t,{k:'ev',e:'due',t:'Start date → '+(v?fmt(v):'none')})}catch(_){}save();toast(v?'Start date set':'Start date removed');setTimeout(()=>{try{tkRe(t)}catch(_){}},30)});
/* Zenmeg (IT partner) people — Nayan, Krishna — can be given IT Team tasks again */
const w3Zen=()=>Object.keys(P).filter(k=>P[k]&&P[k].kind==='partner');
const w3IsIT=id=>id===(typeof ZEN!=='undefined'?ZEN.proj:'xenmag')||id==='xenmag'||/xenmag|^it\b/i.test(String(((D.projects||[]).find(p=>p.id===id)||{}).n||''));
{const _tp=tkTeamPPL;tkTeamPPL=function(t){const L=_tp.apply(this,arguments);try{const p=t.pj&&tkPj(t.pj),ts=[t.proj,...(p?tkPjTeams(p):[])];if(ts.some(w3IsIT))w3Zen().forEach(k=>{if(!L.includes(k))L.push(k)})}catch(x){}return L}}
function w3ZenTeam(){try{const x=(D.projects||[]).find(p=>w3IsIT(p.id));if(x){x.m=x.m||[];w3Zen().forEach(k=>{if(!x.m.includes(k))x.m.push(k)})}}catch(e){}}
{const _r=render;render=function(){try{w3ZenTeam()}catch(x){}return _r.apply(this,arguments)}}
/* 14 Dec: Nayan + Krisam are XENMAG retainers in the IT Team — never hidden as "left" (an old exited employee with the same name used to hide them) */
{const _g=isGone;isGone=function(k){if(['nayan','krishna'].includes(k)||(P[k]&&P[k].kind==='partner'))return false;return _g.apply(this,arguments)}}
function w3ZenBack(){if(!P.nayan||P.nayan.kind!=='partner')P.nayan=Object.assign(P.nayan||{},{n:'Nayan',team:'Zenmeg',kind:'partner',work:['it']});if(!P.krishna)P.krishna={n:'Krisam',team:'Zenmeg',kind:'partner',work:['it']};
 P.nayan.r='XENMAG retainer · IT Team';P.krishna.r='XENMAG retainer · IT Team';['nayan','krishna'].forEach(k=>{if(typeof STAFF!=='undefined'&&!STAFF.includes(k))STAFF.push(k)})}
w3ZenBack();{const _z=w3ZenTeam;w3ZenTeam=function(){try{w3ZenBack()}catch(x){}return _z.apply(this,arguments)}}
{const _ap=tkAllPeople;tkAllPeople=function(){const L=_ap.apply(this,arguments);try{w3ZenBack();['nayan','krishna'].forEach(k=>{if(P[k]&&!L.includes(k))L.push(k)})}catch(x){}return L}}
