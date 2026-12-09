/* ===================== New task — dropdown pills (Darshan, 9 Dec) =====================
   Task name (+🎙) · description · one row of pills:  👤 Assignee ▾  📅 Due ▾  👥 Team ▾  📁 Project ▾  ⚑ Priority ▾  ＋ More
   Each pill opens a small dropdown (people list has search, team first, tick several for a shared task).
   Same on phone and web. The original fields stay underneath (hidden), so saving works exactly as before. */
const t3Q=(f,s)=>f.querySelector(s);
function t3Rel(d){if(!d)return 'No date';if(d===TODAY)return 'Today';if(d===addD(TODAY,1))return 'Tomorrow';const n=Math.round((new Date(d+'T12:00:00')-new Date(TODAY+'T12:00:00'))/864e5);if(n>1&&n<7)return new Date(d+'T12:00:00').toLocaleDateString('en-IN',{weekday:'long'});return fmt(d)}
function t3Who(f){return [...f.querySelectorAll('#nwho button.on')].map(b=>b.dataset.k)}
function t3Sync(f){const bar=t3Q(f,'.t3bar');if(!bar)return;const W=t3Who(f),due=(t3Q(f,'#ndu')||{}).value||'',tm=t3Q(f,'#npj'),pj=t3Q(f,'#npp3'),hi=t3Q(f,'#np');
 const set=(k,html,empty)=>{const b=bar.querySelector(`[data-t3="${k}"]`);if(!b)return;const v=b.querySelector('.t3v');if(v.dataset.h!==html){v.dataset.h=html;v.innerHTML=html}if(b.classList.contains('empty')!==!!empty)b.classList.toggle('empty',!!empty)};
 set('who',W.length?`${W.slice(0,2).map(k=>`<span class="t3av">${av(nm(k))}</span>`).join('')}${h(nmF(W[0]))}${W.length>1?` <em>+${W.length-1}</em>`:''}`:'Assignee',!W.length);
 set('due',h(t3Rel(due)),!due);bar.querySelector('[data-t3="due"]').classList.toggle('late',!!due&&due<TODAY);
 const tt=tm&&tm.selectedOptions[0];set('team',tt&&tm.value?h(tt.textContent.trim()):'Team',!(tm&&tm.value));
 const pt=pj&&pj.selectedOptions[0];set('pj',pj&&pj.value?h(pt.textContent.trim()):'No project',!(pj&&pj.value));bar.querySelector('[data-t3="pj"]').hidden=!pj||pj.options.length<2;
 set('pri',hi&&hi.checked?'High':'Normal',!(hi&&hi.checked));bar.querySelector('[data-t3="pri"]').classList.toggle('hi',!!(hi&&hi.checked));
 const m=t3Q(f,'details.tknf-m');bar.querySelector('[data-t3="more"]').classList.toggle('on',!!(m&&m.open))}
function t3Form(f){if(!f||f.dataset.t3||!f.classList.contains('t2'))return;f.dataset.t3=1;f.classList.add('t3');
 const P=t3Q(f,'.t2p');if(!P)return;
 const pill=(k,ic,lab)=>`<button type="button" class="t3pill" data-t3="${k}" aria-haspopup="listbox" aria-label="${lab}"><span class="t3i">${ic}</span><span class="t3v"></span><span class="t3c">▾</span></button>`;
 P.insertAdjacentHTML('beforebegin',`<div class="t3wrap"><div class="t3bar">${pill('who','👤','Assignee')}${pill('due','📅','Due date')}${pill('team','👥','Team')}${pill('pj','📁','Project')}${pill('pri','⚑','Priority')}<button type="button" class="t3pill t3more" data-t3="more"><span class="t3v">＋ More</span></button></div></div>`);
 /* "More" details moves under the bar; the old rows stay hidden (they hold the values) */
 const m=t3Q(f,'details.tknf-m');if(m){P.after(m);m.classList.add('t3m');const s=m.querySelector('summary');if(s)s.style.display='none'}
 P.hidden=true;t3Sync(f);
 new MutationObserver(R=>{if(R.every(r=>r.target.closest&&r.target.closest('.t3wrap')))return;clearTimeout(f._t3);f._t3=setTimeout(()=>t3Sync(f),15)}).observe(f,{subtree:true,attributes:true,attributeFilter:['class','value'],childList:true});
 f.addEventListener('change',()=>setTimeout(()=>t3Sync(f),20));f.addEventListener('input',e=>{if(e.target.id==='ndu')t3Sync(f)})}
/* ---------- the dropdowns ---------- */
function t3Close(){document.querySelectorAll('.t3pop').forEach(x=>x.remove());document.querySelectorAll('.t3pill.open').forEach(b=>b.classList.remove('open'))}
function t3Open(btn){const f=btn.closest('.tknf'),k=btn.dataset.t3;const was=btn.classList.contains('open');t3Close();if(was)return;
 if(k==='more'){const m=t3Q(f,'details.tknf-m');if(m){m.open=!m.open;t3Sync(f);if(m.open)m.scrollIntoView({block:'nearest',behavior:'smooth'})}return}
 if(k==='pri'){const c=t3Q(f,'#np');if(c){c.checked=!c.checked;c.dispatchEvent(new Event('change',{bubbles:true}))}t3Sync(f);return}
 btn.classList.add('open');const pop=document.createElement('div');pop.className='t3pop';pop.dataset.k=k;pop.setAttribute('role','listbox');
 const wrap=btn.closest('.t3wrap');wrap.appendChild(pop);
 t3Fill(f,pop,k);t3Place(btn,pop);const s=pop.querySelector('input.t3s');if(s&&window.innerWidth>600)setTimeout(()=>s.focus(),20)}
function t3Place(btn,pop){const r=btn.getBoundingClientRect(),vw=window.innerWidth,vh=window.innerHeight,w=Math.min(340,vw-24);
 const below=vh-r.bottom-12,above=r.top-12,up=below<260&&above>below,mh=Math.max(180,Math.min(440,(up?above:below)-6));
 pop.style.position='fixed';pop.style.maxHeight=mh+'px';pop.style.width=(vw<=600?vw-24:w)+'px';pop.style.left=(vw<=600?12:Math.min(r.left,vw-w-12))+'px';pop.style.right='auto';
 if(up){pop.style.top='auto';pop.style.bottom=(vh-r.top+6)+'px'}else{pop.style.bottom='auto';pop.style.top=(r.bottom+6)+'px'}}
window.addEventListener('resize',()=>document.querySelectorAll('.t3pop').forEach(p=>p.remove()));
document.addEventListener('scroll',e=>{const p=document.querySelector('.t3pop');if(p&&!(e.target.closest&&e.target.closest('.t3pop'))){const b=document.querySelector('.t3pill.open');b?t3Place(b,p):p.remove()}},true);
function t3Fill(f,pop,k){const opt=(v,lab,on,extra='')=>`<button type="button" class="t3o ${on?'on':''}" data-v="${h(v)}" ${extra}>${lab}${on?'<span class="t3ck">✓</span>':''}</button>`;
 if(k==='who'){const W=t3Who(f),team=[...f.querySelectorAll('#nwho button')].map(b=>b.dataset.k),ox=t3Q(f,'#tkox');
  let others=ox?[...ox.options].map(o=>o.value).filter(Boolean):[];if(!others.length&&typeof tkAllPeople==='function')others=tkAllPeople().filter(p=>!team.includes(p));
  const row=p=>opt(p,`${av(nm(p))}<span class="t3on"><b>${h(nmF(p))}</b><small>${h(String((P[p]||{}).r||'').split('·')[0].trim())}</small></span>`,W.includes(p),`data-q="${h((nmF(p)+' '+((P[p]||{}).r||'')).toLowerCase())}"`);
  pop.innerHTML=`<input class="t3s" placeholder="Search people…" autocomplete="off"><div class="t3l">${team.length?`<div class="t3h">This team</div>${team.map(row).join('')}`:''}${others.length?`<div class="t3h">Other people</div>${others.filter(p=>!team.includes(p)).map(row).join('')}`:''}</div><div class="t3tip">Tick more than one for a shared task · first ticked is the main person</div>`}
 else if(k==='due'){const cur=(t3Q(f,'#ndu')||{}).value||'',L=[[TODAY,'Today'],[addD(TODAY,1),'Tomorrow'],[addD(TODAY,3),'In 3 days'],[addD(TODAY,7),'Next week']];
  pop.innerHTML=`<div class="t3l">${L.map(([d,l])=>opt(d,`<b>${l}</b><small>${fmt(d)}</small>`,cur===d)).join('')}</div><label class="t3cal">Pick a date<input type="date" class="t3d" value="${cur}"></label>`}
 else{const sel=t3Q(f,k==='team'?'#npj':'#npp3');if(!sel)return t3Close();
  pop.innerHTML=`${sel.options.length>8?'<input class="t3s" placeholder="Search…" autocomplete="off">':''}<div class="t3l">${[...sel.options].map(o=>opt(o.value,`<b>${h(o.textContent.trim())}</b>`,o.selected&&!!o.value||(o.selected&&!o.value&&k==='pj'),`data-q="${h(o.textContent.toLowerCase())}"`)).join('')}</div>`}}
function t3Pick(o){const pop=o.closest('.t3pop'),f=pop.closest('.tknf'),k=pop.dataset.k,v=o.dataset.v;
 if(k==='who'){const chip=f.querySelector(`#nwho button[data-k="${CSS.escape(v)}"]`);
  if(chip)chip.click();else{const ox=t3Q(f,'#tkox');if(ox){ox.value=v;ox.dispatchEvent(new Event('change',{bubbles:true}))}}
  setTimeout(()=>{t3Sync(f);const q=(pop.querySelector('.t3s')||{}).value||'';t3Fill(f,pop,'who');const s=pop.querySelector('.t3s');if(s){s.value=q;t3Filter(s)}},30);return}
 if(k==='due'){t3SetDue(f,v);t3Close();return}
 const keep=k==='team'?t3Who(f):null;const sel=t3Q(f,k==='team'?'#npj':'#npp3');if(sel){sel.value=v;sel.dispatchEvent(new Event('change',{bubbles:true}))}t3Close();
 /* changing the team keeps the people already picked */
 if(keep&&keep.length)setTimeout(()=>{const now=t3Who(f);if(now.join()===keep.join())return;f.querySelectorAll('#nwho button.on').forEach(b=>{if(!keep.includes(b.dataset.k))b.click()});keep.forEach(p=>{if(t3Who(f).includes(p))return;const c=f.querySelector(`#nwho button[data-k="${CSS.escape(p)}"]`);if(c)c.click();else{const ox=t3Q(f,'#tkox');if(ox){ox.value=p;ox.dispatchEvent(new Event('change',{bubbles:true}))}}});t3Sync(f)},120);
 setTimeout(()=>t3Sync(f),40)}
function t3SetDue(f,v){const chip=f.querySelector(`#ndue button[data-k="${v}"]`);if(chip&&!chip.classList.contains('on'))chip.click();
 const i=t3Q(f,'#ndu');if(i){i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}
 if(!chip)f.querySelectorAll('#ndue button.on').forEach(b=>{b.classList.remove('on');b.setAttribute('aria-pressed','false')});setTimeout(()=>t3Sync(f),30)}
function t3Filter(s){const q=s.value.trim().toLowerCase(),pop=s.closest('.t3pop');pop.querySelectorAll('.t3o').forEach(b=>b.style.display=!q||(b.dataset.q||b.textContent.toLowerCase()).includes(q)?'':'none');pop.querySelectorAll('.t3h').forEach(x=>x.style.display=q?'none':'')}
document.addEventListener('click',e=>{if(!e.isTrusted)return;const p=e.target.closest&&e.target.closest('.t3pill');if(p){e.preventDefault();t3Open(p);return}
 const o=e.target.closest&&e.target.closest('.t3pop .t3o');if(o){e.preventDefault();t3Pick(o);return}
 if(!(e.target.closest&&e.target.closest('.t3pop')))t3Close()},true);
document.addEventListener('input',e=>{if(e.target.classList&&e.target.classList.contains('t3s'))t3Filter(e.target)});
document.addEventListener('change',e=>{if(e.target.classList&&e.target.classList.contains('t3d')&&e.target.value){const f=e.target.closest('.tknf');t3SetDue(f,e.target.value);t3Close()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.t3pop')){e.stopPropagation();t3Close()}
 if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('t3s')){e.preventDefault();const o=[...e.target.closest('.t3pop').querySelectorAll('.t3o')].find(b=>b.style.display!=='none');o&&t3Pick(o)}},true);
new MutationObserver(()=>{document.querySelectorAll('.sheet .tknf.t2:not([data-t3])').forEach(t3Form)}).observe(document.body,{childList:true,subtree:true});
document.head.insertAdjacentHTML('beforeend',`<style>
.tknf.t3 .t3wrap{position:relative;margin:12px 0 6px}
.tknf.t3 .t2p[hidden],.tknf.t3 .t2p{display:none!important}
.t3pill:not(.empty) .t3i{display:none}.t3pill[data-t3=due]:not(.empty) .t3i,.t3pill[data-t3=team] .t3i,.t3pill[data-t3=pj] .t3i,.t3pill[data-t3=pri] .t3i{display:inline}
.t3bar{display:flex;flex-wrap:wrap;gap:8px}
.t3pill{display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 12px 0 10px;border:1px solid #D0D5DD;border-radius:10px;background:#fff;font:inherit;font-size:14px;font-weight:600;color:#101828;cursor:pointer;max-width:100%;transition:border-color .12s,background .12s}
.t3pill:hover{border-color:#9DB0DD;background:#F8FAFF}.t3pill.open{border-color:#24408E;box-shadow:0 0 0 3px rgba(36,64,142,.12)}
.t3pill.empty{color:#667085;font-weight:500;border-style:dashed}.t3pill .t3i{font-size:14px;line-height:1}.t3pill .t3c{font-size:10px;color:#98A2B3}
.t3pill .t3v{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px}
.t3pill .t3v em{font-style:normal;font-size:12px;background:#EEF2FF;color:#24408E;border-radius:10px;padding:0 6px}
.t3av{display:inline-flex}.t3av+.t3av{margin-left:-12px}.t3pill .av{width:22px;height:22px;font-size:9px;border:2px solid #fff}
.t3pill.late{color:#B42318;border-color:#FDA29B}.t3pill.hi{color:#B42318;border-color:#FDA29B;background:#FEF3F2}
.t3pill.t3more{border-style:dashed;color:#24408E}.t3pill.t3more.on{background:#EEF2FF;border-style:solid}
.t3pill[hidden]{display:none}
.t3pop{position:fixed;z-index:100000;width:min(340px,100%);background:#fff;border:1px solid #E4E7EC;border-radius:14px;box-shadow:0 18px 40px -12px rgba(16,24,40,.28);padding:6px;display:flex;flex-direction:column;max-height:min(60vh,420px)}
.t3pop .t3s{display:block!important;flex:none!important;box-sizing:border-box!important;line-height:normal!important;max-height:none!important;height:38px!important;min-height:0!important;margin:2px 2px 6px!important;border:1px solid #D0D5DD!important;border-radius:9px!important;padding:0 11px!important;font-size:14px!important;width:auto!important}
.t3l{overflow-y:auto;min-height:0;flex:1}
.t3h{font-size:11px;font-weight:700;color:#98A2B3;text-transform:uppercase;letter-spacing:.05em;padding:8px 8px 4px}
.t3o{display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;border-radius:9px;padding:8px;font:inherit;font-size:14px;text-align:left;cursor:pointer;color:#101828}
.t3o:hover{background:#F5F8FF}.t3o.on{background:#EEF4FF}.t3o b{font-weight:600}.t3o small{color:#667085;font-size:12px;margin-left:auto}
.t3o .av{width:28px;height:28px;font-size:10px;flex:none}.t3on{display:flex;flex-direction:column;min-width:0;flex:1}.t3on small{margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.t3ck{color:#24408E;font-weight:800;margin-left:auto;padding-left:8px}.t3o:has(small) .t3ck{margin-left:8px}
.t3tip{font-size:11.5px;color:#98A2B3;padding:6px 8px 2px;border-top:1px solid #F2F4F7;margin-top:4px}
.t3cal{display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid #F2F4F7;margin-top:4px;padding:8px 8px 4px;font-size:13px;font-weight:600;color:#475467}
.t3cal input{height:34px!important;min-height:0!important;margin:0!important;width:auto!important;font-size:14px!important;border-radius:8px!important;padding:0 8px!important}
.tknf.t3 details.t3m{margin:4px 0 0;border:0!important;background:#F9FAFB!important;border-radius:12px;padding:10px 12px!important}
.tknf.t3 details.t3m:not([open]){display:none}
@media(max-width:600px){.t3pill{height:40px;font-size:14px}.t3pill .t3v{max-width:150px}}
</style>`);
