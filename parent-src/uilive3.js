/* ===================== Premium look, round 4 (8 Dec 2026, Darshan) =====================
   • Accounts: company menu closes when you click anywhere else; left menu (Home, Parties, Items…) lifts with shadow, open item lively
   • Side menu: the open item carries its own theme — Accounts ₹ coins, Communication chat/mail, HR people, Tasks ticks, CRM targets
   • Communication bar: chat bubbles + envelopes gliding (no round bubbles) · HR Desk heading: faint HR theme on the right
   • HR Desk → Today: one set of counts (the tile row is hidden; the expandable rows below keep the counts + names)
   • Tasks list: Company column filter shows logos and looks like the other premium lists */
document.addEventListener('click',e=>{if(S.v==='money'&&S.axcm&&!e.target.closest('.axcm,.axcob')){S.axcm=false;render()}},true);
const SBCH=['<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>','<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>','<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#86EFAC" stroke-width="2"><path d="M3 21l1.6-4.6A9 9 0 1 1 8 20z"/></svg>'];
const SBTH={money:['₹','🪙','₹'],chat:['💬','✉️','💬'],people:['👤','🪪','👥'],tasks:['✓','✓','★'],crm:['🎯','📞','🎯'],dash:['✦','✦','✦'],wallet:['💳','₹','💳']};
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{
 const on=document.querySelector('.sb button[data-a="go"].on');if(on&&!on.querySelector('.sbfx')){const G=S.v==='chat'?SBCH:(SBTH[S.v]||['✦','✦','✦']);on.insertAdjacentHTML('beforeend',`<span class="sbfx" aria-hidden="true">${G.map(g=>`<i>${g}</i>`).join('')}</span>`)}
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
const LGI={train:'<rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16"/><path d="M12 3v8"/><path d="m8 19-2 3"/><path d="m18 22-2-3"/><path d="M8 15h.01"/><path d="M16 15h.01"/>',bus:'<path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>',truck:'<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',box:'<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',plane:'<path d="M2 22h20"/><path d="M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.41 2.41 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z"/>'};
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
/* CRM bar: premium corner (thin funnel + growth line drawing itself + soft target pulse), no dots/stars */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{document.querySelectorAll('.uilv.v-crm').forEach(l=>{if(!l.querySelector('.crfx'))l.insertAdjacentHTML('beforeend',`<span class="crfx crpipe"><span class="crline"></span>${['#3B82F6','#14B8A6','#D4A017','#9333EA','#F97316','#22C55E'].map((c,i)=>`<i style="--c:${c};--i:${i}"></i>`).join('')}<b class="crlead"></b><svg class="crph" viewBox="0 0 24 24" fill="none" stroke="#BBF7D0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg></span>`)})
 /* JDAC Wallet: the big card looks like a credit card */
 const c=document.querySelector('.jwhero1 .jwcard');if(c&&!c.querySelector('.jwcc')){const tot=(c.querySelector('.jwbig')||{}).textContent||'';c.classList.add('jwccard');c.insertAdjacentHTML('beforeend',`<div class="jwcc" aria-hidden="true"><span class="jwchipg"><i></i><i></i><i></i></span><svg class="jwnfc" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M8.5 7.5a6 6 0 0 1 0 9"/><path d="M12 5a10 10 0 0 1 0 14"/><path d="M15.5 2.5a14 14 0 0 1 0 19"/></svg><div class="jwnum">•••• •••• •••• ${(tot.replace(/[^0-9]/g,'')||'0000').slice(-4)}</div><div class="jwholder">JDAC WALLET · ALL COMPANIES</div><span class="jwnet jwarr"><img src="${typeof JDAC_ARROW!=='undefined'?JDAC_ARROW:''}" alt=""><em></em><em></em></span></div>`)}
}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
.uilv.v-crm:before,.uilv.v-crm:after{display:none!important}
.crfx{position:absolute;right:46%;top:50%;transform:translateY(-50%);display:flex;align-items:center;gap:16px;opacity:.6}
.crfx .cf1{width:40px}.crfx .cf2{width:90px}.crfx .cf3{width:28px;animation:crp 3s ease-in-out infinite}
.crfx .cf2 path{stroke-dasharray:180;stroke-dashoffset:180;animation:crdraw 5s ease-in-out infinite}
.crfx .fl1{animation:crfl 2s linear infinite}
@keyframes crdraw{0%{stroke-dashoffset:180}55%,100%{stroke-dashoffset:0}}
@keyframes crfl{to{stroke-dashoffset:-12}}
@keyframes crp{0%,100%{transform:scale(.9);opacity:.6}50%{transform:scale(1.08);opacity:1}}
@media (max-width:1200px){.crfx{display:none}}
/* wallet credit card */
.jwccard{aspect-ratio:auto;min-height:250px;border-radius:24px!important;background:linear-gradient(135deg,#0B1F3A 0%,#16335E 35%,#3B2F7A 70%,#6D28D9 100%)!important;box-shadow:0 30px 60px -24px rgba(59,47,122,.8),inset 0 1px 0 rgba(255,255,255,.18)!important;padding-bottom:70px!important}
.jwccard:before{content:'';position:absolute;inset:0;background:radial-gradient(60% 80% at 85% 10%,rgba(255,255,255,.18),transparent 60%),repeating-linear-gradient(115deg,rgba(255,255,255,.03) 0 2px,transparent 2px 9px);pointer-events:none}
.jwccard:after{content:'';position:absolute;top:0;bottom:0;left:0;width:35%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.16),transparent);animation:uisw2 6s ease-in-out infinite;pointer-events:none}
.jwcc{position:absolute;inset:0;pointer-events:none}
.jwchipg{position:absolute;left:22px;top:70px;width:46px;height:34px;border-radius:7px;background:linear-gradient(135deg,#F7E7A9,#D4A64A 45%,#F3D98B 70%,#B98A2E);box-shadow:inset 0 0 0 1px rgba(0,0,0,.15);display:flex;flex-direction:column;justify-content:space-evenly;padding:0 6px;box-sizing:border-box}
.jwchipg i{display:block;height:1px;background:rgba(80,55,10,.45)}
.jwnfc{position:absolute;left:78px;top:74px;width:26px;height:26px;opacity:.85}
.jwnum{position:absolute;left:22px;bottom:34px;font:600 18px 'Courier New',monospace;letter-spacing:3px;color:rgba(255,255,255,.9);text-shadow:0 1px 2px rgba(0,0,0,.4)}
.jwholder{position:absolute;left:22px;bottom:14px;font-size:10.5px;letter-spacing:2px;color:rgba(255,255,255,.65);font-weight:700}
.jwnet{position:absolute;right:22px;bottom:16px;display:flex}.jwnet i{width:30px;height:30px;border-radius:50%;background:#EB001B;opacity:.9}.jwnet i+i{background:#F79E1B;margin-left:-12px;opacity:.85}
.jwccard .jwlbl,.jwccard .jwbig,.jwccard .jwrow{position:relative;z-index:1}
.jwccard .jwlbl{margin-left:120px}.jwccard .jwbig{margin-left:120px}
@media (prefers-reduced-motion:reduce){.crfx *,.jwccard:after{animation:none!important}}
</style>`);

/* Tasks + CRM bars: search box narrower and pinned right; Tasks gets a new effect — a mini board in the free space
   (three little columns with cards gliding from To do → Working → Done, and a progress ring filling) */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{document.querySelectorAll('.uilv.v-tasks').forEach(l=>{if(!l.querySelector('.tkbfx'))l.insertAdjacentHTML('beforeend',`<span class="tkbfx"><span class="tkbmb"><i></i><i></i><i></i><b class="c1"></b><b class="c2"></b><b class="c3"></b></span><svg class="tkring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="3"/><circle class="rg" cx="18" cy="18" r="14" fill="none" stroke="#A7F3D0" stroke-width="3" stroke-linecap="round" transform="rotate(-90 18 18)"/><path class="tk" d="M12 18.5l4 4 8-9" fill="none" stroke="#A7F3D0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`)})}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
@media (min-width:761px){
.tkxh .tkhs{flex:0 1 420px!important;max-width:420px!important;margin-left:auto!important}
.c5h .c5l{flex-wrap:nowrap}.c5h .usq{flex:0 1 420px!important;max-width:420px!important;margin-left:auto!important}
}
.uilv.v-tasks:before,.uilv.v-tasks:after{display:none!important}
.tkbfx{position:absolute;left:52%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:18px;opacity:.75}
.tkbmb{position:relative;display:flex;gap:6px}
.tkbmb i{display:block;width:30px;height:40px;border-radius:7px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18)}
.tkbmb b{position:absolute;top:8px;left:4px;width:22px;height:8px;border-radius:3px;background:linear-gradient(90deg,#C4B5FD,#F9A8D4);animation:tkglide 6s ease-in-out infinite;box-shadow:0 3px 8px -3px #C4B5FD}
.tkbmb b.c2{top:20px;animation-delay:2s;background:linear-gradient(90deg,#93C5FD,#A7F3D0)}
.tkbmb b.c3{top:30px;width:16px;animation-delay:4s;background:linear-gradient(90deg,#FDE68A,#FCA5A5)}
@keyframes tkglide{0%,12%{transform:translateX(0)}38%,50%{transform:translateX(36px)}76%,90%{transform:translateX(72px)}100%{transform:translateX(72px);opacity:0}}
.tkring{width:34px;height:34px}
.tkring .rg{stroke-dasharray:88;stroke-dashoffset:88;animation:tkrg 6s ease-in-out infinite}
.tkring .tk{stroke-dasharray:20;stroke-dashoffset:20;animation:tkck 6s ease-in-out infinite}
@keyframes tkrg{0%{stroke-dashoffset:88}70%,100%{stroke-dashoffset:0}}
@keyframes tkck{0%,70%{stroke-dashoffset:20}85%,100%{stroke-dashoffset:0}}
.crfx{right:auto!important;left:52%!important;transform:translate(-50%,-50%)!important}
@media (max-width:1100px){.tkbfx{display:none}}
@media (prefers-reduced-motion:reduce){.tkbmb b,.tkring *{animation:none!important}}
</style>`);
/* CRM gets its own icon (target) so it no longer looks like HR Desk (people) — side menu and phone bottom bar */
{const CRMI='<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>';const _r=render;render=function(){const o=_r.apply(this,arguments);try{document.querySelectorAll('.sb button[data-a="go"],.mnav button,.mbar button,.bnav button').forEach(b=>{if(b.dataset.crmi==='2')return;if((b.dataset.v||b.dataset.t)==='crm'||b.textContent.trim()==='CRM'){const s=b.querySelector('svg');if(s){s.innerHTML=CRMI;s.setAttribute('fill','none');b.dataset.crmi='2'}}})}catch(x){}return o}}
/* Dashboard: lively goal card; Needs-you tiles and This-month profit tiles zoom with a soft shadow on hover */
document.head.insertAdjacentHTML('beforeend',`<style>
.tkbfx,.crfx{left:44%!important}
@keyframes dgflow{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
@keyframes dgorb{0%,100%{transform:translate(0,0)}50%{transform:translate(-120px,40px)}}
.goal{position:relative;overflow:hidden;background:linear-gradient(120deg,#0B4F6C,#0E6B7A,#1E3A8A,#4338CA,#0B4F6C)!important;background-size:300% 300%!important;animation:dgflow 16s ease infinite;box-shadow:0 22px 44px -22px rgba(30,58,138,.8)!important}
.goal:before{content:'';position:absolute;right:-60px;top:-80px;width:280px;height:280px;border-radius:50%;background:radial-gradient(circle,rgba(56,189,248,.35),transparent 65%);animation:dgorb 14s ease-in-out infinite;pointer-events:none}
.goal:after{content:'';position:absolute;top:0;bottom:0;left:0;width:30%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.12),transparent);animation:uisw2 7s ease-in-out infinite;pointer-events:none}
.goal>*{position:relative;z-index:1}
.goal [class*="gk"],.goal .gs>div,.goal .gstat,.goal .dgk{transition:transform .18s,box-shadow .18s}
.car .need{transition:transform .18s ease,box-shadow .18s ease!important;will-change:transform}
.car .need:hover{transform:translateY(-4px) scale(1.04);box-shadow:0 22px 36px -18px rgba(67,56,202,.55)!important;z-index:2}
main.wrap>.stats>div{position:relative;overflow:hidden;border-radius:16px!important;transition:transform .18s,box-shadow .18s!important;background:linear-gradient(135deg,#fff,#F5F3FF)!important;box-shadow:0 8px 20px -16px rgba(67,56,202,.6)!important}
main.wrap>.stats>div:hover{transform:translateY(-4px) scale(1.04);box-shadow:0 22px 36px -18px rgba(67,56,202,.6)!important;z-index:2}
main.wrap>.stats>div:nth-child(5n+1){background:linear-gradient(135deg,#EFF6FF,#fff)!important;box-shadow:inset 4px 0 0 #2563EB,0 8px 20px -16px #2563EB!important}
main.wrap>.stats>div:nth-child(5n+2){background:linear-gradient(135deg,#FAF5FF,#fff)!important;box-shadow:inset 4px 0 0 #7C3AED,0 8px 20px -16px #7C3AED!important}
main.wrap>.stats>div:nth-child(5n+3){background:linear-gradient(135deg,#FFF7ED,#fff)!important;box-shadow:inset 4px 0 0 #C2410C,0 8px 20px -16px #C2410C!important}
main.wrap>.stats>div:nth-child(5n+4){background:linear-gradient(135deg,#ECFDF5,#fff)!important;box-shadow:inset 4px 0 0 #059669,0 8px 20px -16px #059669!important}
main.wrap>.stats>div:nth-child(5n+5){background:linear-gradient(135deg,#ECFEFF,#fff)!important;box-shadow:inset 4px 0 0 #0891B2,0 8px 20px -16px #0891B2!important}
@media (prefers-reduced-motion:reduce){.goal,.goal:before,.goal:after{animation:none!important}}
</style>`);

/* CRM bar v3: the lead pipeline — six stage dots in the board's colours, a glowing lead travelling New lead → Delivered, phone gently ringing */
document.head.insertAdjacentHTML('beforeend',`<style>
.crfx.crpipe{display:flex;align-items:center;gap:22px;opacity:.85}
.crfx.crpipe>svg:not(.crph){display:none}
.crpipe .crline{position:absolute;left:4px;right:44px;top:50%;height:2px;background:linear-gradient(90deg,#3B82F6,#14B8A6,#D4A017,#9333EA,#F97316,#22C55E);opacity:.35;border-radius:2px}
.crpipe i{position:relative;width:10px;height:10px;border-radius:50%;background:var(--c);box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 25%,transparent);animation:crstg 6s ease-in-out infinite;animation-delay:calc(var(--i) * 1s)}
@keyframes crstg{0%,100%{transform:scale(1);box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 25%,transparent)}8%{transform:scale(1.5);box-shadow:0 0 14px 4px var(--c)}16%{transform:scale(1)}}
.crpipe .crlead{position:absolute;left:0;top:50%;width:14px;height:14px;margin-top:-7px;border-radius:50%;background:radial-gradient(circle,#fff 0 30%,rgba(255,255,255,.2) 70%);box-shadow:0 0 12px 4px rgba(255,255,255,.45);animation:crmove 6s linear infinite}
@keyframes crmove{0%{left:-2px;opacity:0}5%{opacity:1}90%{opacity:1}100%{left:calc(100% - 52px);opacity:0}}
.crpipe .crph{width:20px;height:20px;margin-left:6px;animation:crring 3s ease-in-out infinite;transform-origin:50% 50%}
@keyframes crring{0%,70%,100%{transform:rotate(0)}74%{transform:rotate(-14deg)}78%{transform:rotate(14deg)}82%{transform:rotate(-10deg)}86%{transform:rotate(8deg)}90%{transform:rotate(0)}}
@media (prefers-reduced-motion:reduce){.crpipe *{animation:none!important}}
</style>`);
document.head.insertAdjacentHTML('beforeend','<style>.crfx.crpipe{left:48%!important}</style>');

/* JD Wallet card: JDAC arrow (like the loading screen) instead of the two circles — it glides in, glows and leaves soft trails */
document.head.insertAdjacentHTML('beforeend',`<style>
.jwnet.jwarr{right:20px;bottom:12px;width:70px;height:42px;display:block}
.jwarr img{position:absolute;right:0;bottom:0;width:62px;filter:drop-shadow(0 0 8px rgba(249,115,22,.65));animation:jwfly 4.5s cubic-bezier(.3,.7,.3,1) infinite}
.jwarr em{position:absolute;right:30px;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,rgba(251,146,60,.85));animation:jwtrail 4.5s cubic-bezier(.3,.7,.3,1) infinite}
.jwarr em:nth-of-type(1){bottom:20px;width:36px}.jwarr em:nth-of-type(2){bottom:12px;width:24px;animation-delay:.12s}
@keyframes jwfly{0%{transform:translate(-40px,14px) scale(.7);opacity:0}18%{opacity:1}35%,80%{transform:translate(0,0) scale(1);opacity:1}88%{transform:translate(0,-2px) scale(1.06)}100%{transform:translate(0,0) scale(1);opacity:1}}
@keyframes jwtrail{0%{transform:translateX(-40px);opacity:0}20%{opacity:1}38%{transform:translateX(0);opacity:0}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.jwarr img,.jwarr em{animation:none!important}}
</style>`);
