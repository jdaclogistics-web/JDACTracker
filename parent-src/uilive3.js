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
 document.querySelectorAll('.uilv.v-chat').forEach(l=>{if(!l.querySelector('.chfx'))l.insertAdjacentHTML('beforeend',`<span class="chfx"><svg class="ch1" viewBox="0 0 48 40"><path d="M6 4h36a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H18l-9 7v-7H6a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="none" stroke="#C7D2FE" stroke-width="2"/><circle class="d1" cx="16" cy="17" r="2.6" fill="#C7D2FE"/><circle class="d2" cx="24" cy="17" r="2.6" fill="#C7D2FE"/><circle class="d3" cx="32" cy="17" r="2.6" fill="#C7D2FE"/></svg><svg class="ch2" viewBox="0 0 48 36"><rect x="2" y="4" width="44" height="28" rx="4" fill="none" stroke="#BAE6FD" stroke-width="2"/><path class="fl" d="M3 6l21 15L45 6" fill="none" stroke="#BAE6FD" stroke-width="2"/><circle class="nt" cx="43" cy="5" r="5" fill="#F472B6"/></svg><svg class="ch3" viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="#86EFAC" stroke-width="2"/><path d="M8 34l2.5-7" stroke="#86EFAC" stroke-width="2"/><path d="M15 13c0 7 5 12 12 12l2-3-4-2-2 2c-2-1-4-3-5-5l2-2-2-4z" fill="#86EFAC"/></svg></span>`)});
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
/* Communication bar: small faint chat / mail / WhatsApp clip-art in one corner (like the Accounts money corner) */
.uilv.v-chat:before,.uilv.v-chat:after{display:none!important}
.chfx{position:absolute;right:380px;top:50%;transform:translateY(-50%);display:flex;gap:14px;align-items:center;opacity:.55}
.chfx svg{display:block}.chfx .ch1{width:34px;animation:chbob 3s ease-in-out infinite}.chfx .ch2{width:30px;animation:chbob 3s ease-in-out 1s infinite}.chfx .ch3{width:26px;animation:chbob 3s ease-in-out 2s infinite}
.chfx .d1,.chfx .d2,.chfx .d3{animation:chdot 1.4s ease-in-out infinite}.chfx .d2{animation-delay:.2s}.chfx .d3{animation-delay:.4s}
.chfx .nt{animation:chnt 2s ease-in-out infinite;transform-origin:43px 5px}
@keyframes chbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes chdot{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes chnt{0%,100%{transform:scale(.7);opacity:.5}50%{transform:scale(1.1);opacity:1}}
@media (max-width:1100px){.chfx{display:none}}
/* HR heading theme */
.hrfx{position:absolute;right:230px;top:0;width:260px;height:56px;pointer-events:none;opacity:.28}
.hrfx svg{position:absolute;right:0;bottom:2px;width:140px;height:40px}
.hrfx i{position:absolute;bottom:-6px;font-style:normal;font-size:15px;opacity:0;animation:axup 7s linear infinite}
.hrfx i:nth-child(1){left:4%}.hrfx i:nth-child(2){left:22%;animation-delay:1.4s}.hrfx i:nth-child(3){left:40%;animation-delay:2.8s}.hrfx i:nth-child(4){left:12%;animation-delay:4.2s}.hrfx i:nth-child(5){left:32%;animation-delay:5.6s}
.stats.hrhide{display:none!important}
.hract{margin:4px 0 8px;padding:9px 14px;border-radius:14px;background:linear-gradient(90deg,#ECFDF5,#F0F9FF);color:#0F766E;font-size:13.5px;box-shadow:0 8px 18px -14px #0F766E}
/* Accounts left menu */
.axnav button,.axnav a{border-radius:12px!important;transition:transform .15s,box-shadow .15s,background .15s!important;position:relative;overflow:hidden}
.axnav button:hover,.axnav a:hover{transform:translateX(3px) scale(1.04);background:linear-gradient(90deg,#ECFDF5,#FEFCE8)!important;box-shadow:0 10px 20px -14px #0F766E}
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
/* JDAC Logistics header: live transport icons (train · bus · truck · box · plane) in coloured tiles, bobbing along a moving route */
const LGI={train:'<path d="M7 3h10a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z"/><path d="M4 10h16M12 3v7"/><circle cx="8.5" cy="13.5" r=".6"/><circle cx="15.5" cy="13.5" r=".6"/><path d="M8 17l-2 4M16 17l2 4"/>',bus:'<rect x="3" y="5" width="18" height="12" rx="3"/><path d="M3 11h18M8 5v6M16 5v6"/><circle cx="7.5" cy="18.5" r="1.5"/><circle cx="16.5" cy="18.5" r="1.5"/>',truck:'<path d="M2 6h11v10H2z"/><path d="M13 9h4l4 4v3h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',box:'<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>',plane:'<path d="M2 16l20-8-3-2-7 3-6-4-2 1 4 5-4 2-2-1-1 1 3 3z"/>'};
const _coHeadLG=coHead;coHead=function(k){const o=_coHeadLG(k);if(k!=='log')return o;const T=[['train','#10B981','#059669'],['bus','#A855F7','#7C3AED'],['truck','#FB923C','#EA580C'],['box','#60A5FA','#2563EB'],['plane','#38BDF8','#0284C7']];
 const fx=`<div class="lgfx" aria-hidden="true"><div class="lgrt"></div>${T.map(([n,a,b],i)=>`<span class="lgt" style="--a:${a};--b:${b};--d:${i*.35}s"><svg viewBox="0 0 24 24" fill="none" stroke="${b}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${LGI[n]}</svg></span>`).join('')}</div>`;
 const i=o.lastIndexOf('</div>');return o.slice(0,i)+fx+o.slice(i)};
document.head.insertAdjacentHTML('beforeend',`<style>
.cohead{position:relative;overflow:hidden}
.lgfx{position:absolute;left:57%;top:50%;transform:translate(-50%,-50%);display:flex;gap:14px;align-items:center;pointer-events:none}
.lgrt{position:absolute;left:-30px;right:-30px;top:50%;height:2px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.55) 0 10px,transparent 10px 20px);animation:lgrun 1.2s linear infinite;opacity:.6}
@keyframes lgrun{from{background-position:0 0}to{background-position:-20px 0}}
.lgt{position:relative;overflow:hidden;width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(135deg,var(--a),var(--b));box-shadow:0 10px 22px -10px var(--b),inset 0 1px 0 rgba(255,255,255,.4);animation:lgbob 2.6s ease-in-out var(--d) infinite}
.lgt svg{width:26px;height:26px;background:#fff;border-radius:10px;padding:5px;box-sizing:content-box;box-shadow:0 4px 10px -4px rgba(0,0,0,.35)}
.lgt:after{content:'';position:absolute;right:-8px;top:-8px;width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.22)}
@keyframes lgbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@media (max-width:900px){.lgfx{display:none}}
@media (prefers-reduced-motion:reduce){.lgt,.lgrt{animation:none!important}}
</style>`);
