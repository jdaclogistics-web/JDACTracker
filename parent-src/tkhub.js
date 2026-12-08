/* ===================== Tasks header (8 Dec 2026, Darshan) =====================
   • One ☰ Menu button holds Settings · Activity · Notifications · My work · Today (badges add up on it).
   • 🏢 Company ▾ before 📁 Projects: show one company's tasks (JDAC Logistics, HR Consultancy, GovaaBazaar, Jupiter, Studios)
     in every Tasks view; remembered on this device. */
S.tkco=S.tkco??(()=>{try{return localStorage.getItem('tkco')||''}catch(e){return ''}})();
const TKHUB=[['tkMenu','⚙️','Settings'],['taOpenPanel','📈','Activity'],['tkBell','🔔','Notifications'],['mwOpenPanel','✅','My work'],['wdtPanel','👥','Today — who’s doing what']];
{const _h=tkHeadHTML;tkHeadHTML=function(){let o=_h.apply(this,arguments);if(isMob())return o;
 const tp=document.createElement('template');tp.innerHTML=o;const c=tp.content;let first=null,tot=0;const items=[];
 TKHUB.forEach(([a,ic,l])=>{const b=c.querySelector(`button[data-a="${a}"]`);if(!b)return;const em=b.querySelector('em');const n=em?parseInt(em.textContent)||0:0;tot+=n;
  items.push(`<button class="tkmi" data-a="${a}"><span class="tkmi-i">${ic}</span><span class="tkmi-l">${l}</span>${n?`<em>${em.textContent}</em>`:''}</button>`);if(!first)first=b;else b.remove()});
 if(first){const w=document.createElement('div');w.className='tkhub';w.innerHTML=`<button class="tkbell tkhubb" data-a="tkHub" aria-haspopup="true" title="Settings, Activity, Notifications, My work, Today">☰<span>Menu</span>${tot?`<em>${tot>99?'99+':tot}</em>`:''}</button><div class="tkhubm" hidden>${items.join('')}</div>`;first.replaceWith(w)}
 const pj=c.querySelector('button[data-a="tkPj"]');if(pj){const k=S.tkco,co=CO[k];pj.insertAdjacentHTML('beforebegin',`<span class="tkcow"><button class="btn sm sec cmdb tkcob ${co?'on':''}" data-a="tkCoPick" style="${co?'--cc:'+co.c:''}">🏢 ${co?h(co.n):'Company'} ▾</button></span>`)}
 return tp.innerHTML}}
A.tkHub=e=>{const m=e.closest('.tkhub').querySelector('.tkhubm');m.hidden=!m.hidden};
document.addEventListener('click',e=>{const m=document.querySelector('.tkhubm:not([hidden])');if(m&&!e.target.closest('.tkhubb'))m.hidden=true;const c=document.querySelector('.tkcom');if(c&&!e.target.closest('.tkcom,.tkcob'))c.remove()},true);
A.tkCoPick=e=>{const old=document.querySelector('.tkcom');if(old){old.remove();return}const all=D.tasks.filter(t=>!t.del&&t.st!=='Done');const n=k=>all.filter(t=>tkCoOf(t)===k).length;
 e.closest('.tkcow').insertAdjacentHTML('beforeend',`<div class="tkcom"><button data-a="tkCoSet" data-k="" class="${S.tkco?'':'on'}"><i style="background:#1E2B6B"></i>All companies<em>${all.length}</em></button>${COK.map(k=>`<button data-a="tkCoSet" data-k="${k}" class="${S.tkco===k?'on':''}"><i style="background:${CO[k].c}"></i>${h(CO[k].n)}<em>${n(k)}</em></button>`).join('')}<button data-a="tkCoSet" data-k="_" class="${S.tkco==='_'?'on':''}"><i style="background:#98A2B3"></i>No company set<em>${n('')}</em></button></div>`)};
A.tkCoSet=e=>{S.tkco=e.dataset.k;try{localStorage.setItem('tkco',S.tkco)}catch(x){}render();toast(S.tkco?'Company: '+(CO[S.tkco]?CO[S.tkco].n:'No company set'):'All companies')};
/* filter every web Tasks view by the picked company */
{const _v=V.tasks;V.tasks=function(){if(isMob()||!S.tkco)return _v.apply(this,arguments);const all=D.tasks,k=S.tkco==='_'?'':S.tkco;D.tasks=all.filter(t=>tkCoOf(t)===k);try{return _v.apply(this,arguments)}finally{D.tasks=all}}}
document.head.insertAdjacentHTML('beforeend',`<style>
.tkhub{position:relative;display:inline-flex}
.tkhubb{width:auto!important;padding:0 14px!important;gap:7px;display:inline-flex!important;align-items:center;font-size:18px;color:#fff}.tkhubb span{font-size:13.5px;font-weight:700}
.tkhubm{position:absolute;top:calc(100% + 8px);left:0;z-index:60;min-width:250px;background:#fff;border-radius:14px;box-shadow:0 18px 40px -12px rgba(16,24,40,.35);padding:6px;border:1px solid #E6E9F0}
.tkmi{display:flex!important;align-items:center;gap:10px;width:100%;padding:10px 12px!important;border:0;background:none;border-radius:10px;cursor:pointer;font-size:14px;color:#101828;text-align:left}.tkmi:hover{background:#F2F5FF}
.tkmi-i{font-size:17px;width:24px;text-align:center}.tkmi-l{flex:1;font-weight:600}.tkmi em{font-style:normal;background:#D92D20;color:#fff;border-radius:999px;padding:1px 8px;font-size:11.5px;font-weight:800}
.tkcow{position:relative;display:inline-flex}.tkcob.on{background:var(--cc)!important;color:#fff!important;border-color:var(--cc)!important}
.tkcom{position:absolute;top:calc(100% + 6px);left:0;z-index:60;min-width:240px;background:#fff;border-radius:14px;box-shadow:0 18px 40px -12px rgba(16,24,40,.35);padding:6px;border:1px solid #E6E9F0}
.tkcom button{display:flex;align-items:center;gap:9px;width:100%;padding:9px 11px;border:0;background:none;border-radius:9px;cursor:pointer;font-size:13.5px;font-weight:600;color:#101828;text-align:left}.tkcom button:hover,.tkcom button.on{background:#F2F5FF}
.tkcom i{width:10px;height:10px;border-radius:50%}.tkcom em{margin-left:auto;font-style:normal;color:#667085;font-size:12px}
</style>`);
