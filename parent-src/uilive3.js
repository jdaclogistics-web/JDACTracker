/* ===================== Premium look, round 4 (8 Dec 2026, Darshan) =====================
   • Accounts: company menu closes when you click anywhere else; left menu (Home, Parties, Items…) lifts with shadow, open item lively
   • Side menu: the open item carries its own theme — Accounts ₹ coins, Communication chat/mail, HR people, Tasks ticks, CRM targets
   • Communication bar: chat bubbles + envelopes gliding (no round bubbles) · HR Desk heading: faint HR theme on the right
   • HR Desk → Today: one set of counts (the tile row is hidden; the expandable rows below keep the counts + names)
   • Tasks list: Company column filter shows logos and looks like the other premium lists */
document.addEventListener('click',e=>{if(S.v==='money'&&S.axcm&&!e.target.closest('.axcm,.axcob')){S.axcm=false;render()}},true);
const SBTH={money:['₹','🪙','₹'],chat:['💬','✉️','💬'],people:['👤','🪪','👥'],tasks:['✓','✓','★'],crm:['🎯','📞','🎯'],dash:['✦','✦','✦'],wallet:['💳','₹','💳']};
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{
 const on=document.querySelector('.sb button[data-a="go"].on');if(on&&!on.querySelector('.sbfx')){const G=SBTH[S.v]||['✦','✦','✦'];on.insertAdjacentHTML('beforeend',`<span class="sbfx" aria-hidden="true">${G.map(g=>`<i>${g}</i>`).join('')}</span>`)}
 /* HR Desk heading decoration */
 if(S.v==='people'){const h1=[...document.querySelectorAll('#main h1')].find(x=>/HR Desk/.test(x.textContent));const box=h1&&h1.closest('.row');if(box&&!box.querySelector('.hrfx')){box.style.position='relative';box.insertAdjacentHTML('beforeend','<span class="hrfx" aria-hidden="true"><i>👤</i><i>🪪</i><i>📅</i><i>🤝</i><i>👥</i><svg viewBox="0 0 140 40"><g fill="#0F766E"><circle cx="20" cy="14" r="6"/><rect x="12" y="22" width="16" height="12" rx="6"/><circle cx="70" cy="12" r="7"/><rect x="60" y="21" width="20" height="14" rx="7"/><circle cx="120" cy="14" r="6"/><rect x="112" y="22" width="16" height="12" rx="6"/></g><path d="M26 18 L64 16 M76 16 L114 18" stroke="#0F766E" stroke-width="1.5" stroke-dasharray="3 3"/></svg></span>')}
  /* one set of counts on Today */
  const st=document.querySelector('#main .stats');if(st&&document.querySelector('#main .tdacc')){st.classList.add('hrhide');const act=[...st.children].find(d=>/active staff/i.test(d.textContent));const first=document.querySelector('#main .tdacc');if(act&&first&&!document.querySelector('.hract'))first.insertAdjacentHTML('beforebegin',`<div class="hract">👥 <b>${act.querySelector('b')?.textContent||''}</b> active staff today · tap a row to see names</div>`)}}
 /* Communication: chat/mail glide instead of bubbles */
 document.querySelectorAll('.uilv.v-chat').forEach(l=>{if(!l.querySelector('.chfx'))l.insertAdjacentHTML('beforeend','<span class="chfx"><i>💬</i><i>✉️</i><i>💬</i><i>📨</i><i>💬</i></span>')});
}catch(x){}return o}}
/* Company filter in the list: logos */
{const _p=A.tkcfOpen||null}
new MutationObserver(()=>{document.querySelectorAll('.tkcfp:not([data-lg])').forEach(b=>{b.dataset.lg=1;if(!/Company/.test(b.querySelector('.tkcfp-h b')?.textContent||''))return;b.classList.add('tkcfp-co');b.querySelectorAll('label').forEach(l=>{const v=l.querySelector('span')?.textContent||'';const k=Object.keys(CO).find(x=>CO[x].n===v);l.style.setProperty('--cc',k?CO[k].c:'#98A2B3');l.insertAdjacentHTML('afterbegin',k&&typeof coBadge==='function'?coBadge(k,24):'<span class="cobd t" style="--cc:#98A2B3;width:24px;height:24px">?</span>')})})}).observe(document.body,{childList:true});
document.head.insertAdjacentHTML('beforeend',`<style>
/* side menu themed effect */
.sbfx{position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:inherit}
.sbfx i{position:absolute;bottom:-14px;font-style:normal;font-size:12px;opacity:0;animation:sbup 3.6s ease-in infinite;filter:saturate(1.2)}
.sbfx i:nth-child(1){right:44px}.sbfx i:nth-child(2){right:26px;animation-delay:1.2s;font-size:10px}.sbfx i:nth-child(3){right:10px;animation-delay:2.4s}
@keyframes sbup{0%{transform:translateY(0);opacity:0}20%{opacity:.85}100%{transform:translateY(-44px);opacity:0}}
/* Communication bar: chat + mail gliding across */
.uilv.v-chat:before,.uilv.v-chat:after{display:none!important}
.chfx{position:absolute;inset:0}.chfx i{position:absolute;font-style:normal;font-size:15px;opacity:0;left:-30px;animation:chgl 9s linear infinite}
.chfx i:nth-child(1){top:18%}.chfx i:nth-child(2){top:55%;animation-delay:1.8s;font-size:13px}.chfx i:nth-child(3){top:30%;animation-delay:3.6s;font-size:12px}.chfx i:nth-child(4){top:62%;animation-delay:5.4s}.chfx i:nth-child(5){top:12%;animation-delay:7.2s;font-size:11px}
@keyframes chgl{0%{transform:translateX(0) translateY(0);opacity:0}10%{opacity:.75}50%{transform:translateX(55vw) translateY(-6px)}90%{opacity:.6}100%{transform:translateX(110vw) translateY(4px);opacity:0}}
/* HR heading theme */
.hrfx{position:absolute;right:230px;top:0;width:260px;height:56px;pointer-events:none;opacity:.28}
.hrfx svg{position:absolute;right:0;bottom:2px;width:140px;height:40px}
.hrfx i{position:absolute;bottom:-6px;font-style:normal;font-size:15px;opacity:0;animation:axup 7s linear infinite}
.hrfx i:nth-child(1){left:4%}.hrfx i:nth-child(2){left:22%;animation-delay:1.4s}.hrfx i:nth-child(3){left:40%;animation-delay:2.8s}.hrfx i:nth-child(4){left:12%;animation-delay:4.2s}.hrfx i:nth-child(5){left:32%;animation-delay:5.6s}
.stats.hrhide{display:none!important}
.hract{margin:4px 0 8px;padding:9px 14px;border-radius:14px;background:linear-gradient(90deg,#ECFDF5,#F0F9FF);color:#0F766E;font-size:13.5px;box-shadow:0 8px 18px -14px #0F766E}
/* Accounts left menu */
.axnav button,.axnav a{border-radius:12px!important;transition:transform .15s,box-shadow .15s,background .15s!important;position:relative;overflow:hidden}
.axnav button:hover,.axnav a:hover{transform:translateX(3px);background:linear-gradient(90deg,#ECFDF5,#FEFCE8)!important;box-shadow:0 10px 20px -14px #0F766E}
.axnav .on{background:linear-gradient(120deg,#0F766E,#10B981,#0EA5E9,#0F766E)!important;background-size:300% 300%!important;animation:uiflow2 10s ease infinite;color:#fff!important;box-shadow:0 12px 22px -12px #0F766E!important}
.axnav .on svg,.axnav .on .ico{color:#fff!important;stroke:#fff}
.axnav .on:after{content:'';position:absolute;inset:0 auto 0 0;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.3),transparent);animation:uisw2 5s ease-in-out infinite}
/* Company filter + any column filter in the list: premium */
.tkcfp{border-radius:18px!important;border:1px solid #EEE9FB!important;box-shadow:0 26px 54px -18px rgba(67,56,202,.45),0 6px 14px -8px rgba(16,24,40,.25)!important;padding:8px!important;background:#fff!important}
.tkcfp-h{background:linear-gradient(120deg,#4338CA,#7C3AED,#DB2777);background-size:200% 200%;animation:uiflow2 10s ease infinite;color:#fff!important;border-radius:12px;padding:9px 12px!important;margin-bottom:6px}.tkcfp-h b,.tkcfp-h span{color:#fff!important}
.tkcfp-l label{display:flex!important;align-items:center;gap:9px;border-radius:11px;padding:8px 10px!important;margin-bottom:4px;background:#F7F5FF;transition:transform .15s,box-shadow .15s}
.tkcfp-l label:hover{transform:translateY(-1px);box-shadow:0 8px 16px -10px #7C3AED}
.tkcfp-co .tkcfp-l label{background:linear-gradient(90deg,color-mix(in srgb,var(--cc) 15%,#fff),#fff);box-shadow:inset 3px 0 0 var(--cc)}
.tkcfp-co .tkcfp-l label:hover{box-shadow:inset 3px 0 0 var(--cc),0 10px 18px -10px var(--cc)}
.tkcfp-l .cobd{flex:none!important;width:24px!important;max-width:24px}.tkcfp-co .tkcfp-l label>span:not(.cobd){flex:1;font-weight:700;color:color-mix(in srgb,var(--cc) 75%,#101828)}
.tkcfp-f .ok{background:linear-gradient(90deg,#7C3AED,#DB2777)!important;color:#fff!important;border:0!important}
@media (prefers-reduced-motion:reduce){.sbfx i,.chfx i,.hrfx i,.axnav .on,.axnav .on:after,.tkcfp-h{animation:none!important}}
</style>`);
