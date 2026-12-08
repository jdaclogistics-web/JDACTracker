/* ===================== Premium look, round 3 (8 Dec 2026, Darshan) =====================
   • Company lists (Tasks 🏢 Company, Accounts company menu): real company logos + rich colours
   • Projects pop-up: lively banner header, project rows as lifted cards
   • Every pop-up list (CRM "Show leads of", Teams, Whose tasks…): same lifted rows with coloured shadow
   • Panel bars: CRM twinkling stars (no more sideways waves), Communication bigger glowing bubbles,
     Accounts soft emerald-gold orbs on a gradient header (no shimmer)
   • Accounts: "Filter by" period is a premium drop-down; Business at a glance tiles look like the board's stage headers */
function coLogo(k){try{if(k==='log'&&typeof JDAC_ARROW!=='undefined')return JDAC_ARROW;if(k==='hr'&&typeof HRLOGO!=='undefined')return HRLOGO;if(typeof CO_LOGO!=='undefined'&&CO_LOGO[k])return CO_LOGO[k][0]}catch(e){}return ''}
const coBadge=(k,sz)=>{const L=coLogo(k),c=(CO[k]||{}).c||'#24408E';return L?`<span class="cobd" style="--cc:${c};width:${sz||26}px;height:${sz||26}px"><img src="${L}" alt=""></span>`:`<span class="cobd t" style="--cc:${c};width:${sz||26}px;height:${sz||26}px">${h(((CO[k]||{}).n||k).replace(/^JDAC /,'').slice(0,2).toUpperCase())}</span>`};
/* Tasks company menu: logos */
{const _p=A.tkCoPick;A.tkCoPick=function(e){_p.apply(this,arguments);document.querySelectorAll('.tkcom button[data-k]').forEach(b=>{const k=b.dataset.k,i=b.querySelector('i');if(!i)return;if(CO[k]){i.outerHTML=coBadge(k);b.style.setProperty('--cc',CO[k].c);b.classList.add('coit')}else{b.style.setProperty('--cc',k==='_'?'#98A2B3':'#1E2B6B');i.outerHTML=`<span class="cobd t" style="--cc:${k==='_'?'#98A2B3':'#1E2B6B'};width:26px;height:26px">${k==='_'?'?':'★'}</span>`;b.classList.add('coit')}})}}
/* Accounts company menu + button: logos */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{
 document.querySelectorAll('.axcm button[data-k]').forEach(b=>{const k=b.dataset.k,i=b.querySelector(':scope>i');if(k&&i&&coLogo(k))i.outerHTML=coBadge(k,34)});
 const cb=document.querySelector('.axcob');if(cb&&S.axc&&coLogo(S.axc)){const i=cb.querySelector(':scope>i');if(i)i.outerHTML=coBadge(S.axc,34)}
 /* Filter by: premium drop-down instead of the plain browser list */
 document.querySelectorAll('select[data-axc="p"]').forEach(s=>uiSelect(s));
}catch(x){}return o}}
function uiSelect(s){if(s.dataset.ui)return;s.dataset.ui=1;s.style.display='none';const btn=document.createElement('button');btn.type='button';btn.className='uisel';const lab=()=>`${h(s.options[s.selectedIndex]?.text||'')} <i>▾</i>`;btn.innerHTML=lab();s.insertAdjacentElement('afterend',btn);
 btn.addEventListener('click',ev=>{ev.stopPropagation();const old=document.querySelector('.uidd');if(old){old.remove();if(old._for===s)return}
  const m=document.createElement('div');m.className='uidd';m._for=s;m.innerHTML=[...s.options].map((o,i)=>`<button type="button" data-i="${i}" class="${i===s.selectedIndex?'on':''}">${h(o.text)}${i===s.selectedIndex?'<b>✓</b>':''}</button>`).join('');
  const r=btn.getBoundingClientRect();Object.assign(m.style,{left:r.left+'px',top:(r.bottom+6)+'px',minWidth:Math.max(r.width,210)+'px'});document.body.appendChild(m);
  m.addEventListener('click',e2=>{const b=e2.target.closest('button[data-i]');if(!b)return;s.selectedIndex=+b.dataset.i;m.remove();s.dispatchEvent(new Event('change',{bubbles:true}));btn.innerHTML=lab()})})}
document.addEventListener('click',e=>{const m=document.querySelector('.uidd');if(m&&!e.target.closest('.uidd,.uisel'))m.remove()},true);
addEventListener('scroll',()=>{const m=document.querySelector('.uidd');if(m)m.remove()},{passive:true});
document.head.insertAdjacentHTML('beforeend',`<style>
@keyframes uiflow2{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
@keyframes uisw2{0%{transform:translateX(-140%)}55%,100%{transform:translateX(300%)}}
@keyframes uitw{0%,100%{opacity:.15;transform:scale(.6)}50%{opacity:1;transform:scale(1.15)}}
@keyframes uibub2{0%{transform:translateY(30px) scale(.7);opacity:0}15%{opacity:1}100%{transform:translateY(-110px) scale(1.15);opacity:0}}
@keyframes uiorb{0%{transform:translate(0,0)}25%{transform:translate(120px,10px)}50%{transform:translate(220px,-8px)}75%{transform:translate(90px,6px)}100%{transform:translate(0,0)}}
/* logos */
.cobd{display:inline-grid;place-items:center;flex:none;border-radius:9px;background:#fff;box-shadow:0 0 0 2px color-mix(in srgb,var(--cc) 35%,#fff),0 4px 10px -4px var(--cc);overflow:hidden}
.cobd img{width:86%;height:86%;object-fit:contain}.cobd.t{background:var(--cc);color:#fff;font-weight:800;font-size:11px}
/* Tasks company menu: rich colours */
.tkcom{min-width:280px!important}
.tkcom button.coit{background:linear-gradient(90deg,color-mix(in srgb,var(--cc) 16%,#fff),color-mix(in srgb,var(--cc) 5%,#fff))!important;color:color-mix(in srgb,var(--cc) 80%,#000)!important;padding:9px 12px 9px 14px!important}
.tkcom button.coit:before{background:var(--cc)!important}
.tkcom button.coit em{background:var(--cc);color:#fff!important;border-radius:999px;padding:1px 9px;font-weight:800;font-style:normal}
.tkcom button.coit.on,.tkcom button.coit:hover{background:linear-gradient(90deg,color-mix(in srgb,var(--cc) 28%,#fff),color-mix(in srgb,var(--cc) 10%,#fff))!important;box-shadow:0 12px 22px -12px var(--cc)!important}
/* Accounts company menu */
.axcm{border-radius:18px!important;padding:8px!important;background:#fff!important;box-shadow:0 26px 54px -18px rgba(67,56,202,.45),0 6px 14px -8px rgba(16,24,40,.25)!important;border:1px solid #EEE9FB!important;display:flex;flex-direction:column;gap:6px}
.axcm button{border-radius:14px!important;background:linear-gradient(90deg,color-mix(in srgb,var(--cc) 14%,#fff),#fff)!important;box-shadow:inset 4px 0 0 var(--cc);transition:transform .15s,box-shadow .15s!important}
.axcm button:hover,.axcm button.on{transform:translateY(-2px);box-shadow:inset 4px 0 0 var(--cc),0 12px 22px -12px var(--cc)!important}
/* premium select */
.uisel{display:inline-flex;align-items:center;gap:10px;border:1px solid #E4E0F5;background:linear-gradient(135deg,#F5F3FF,#FDF2F8);color:#312E81;font:inherit;font-weight:700;font-size:14px;border-radius:12px;padding:9px 14px;cursor:pointer;box-shadow:0 6px 16px -10px rgba(124,58,237,.6)}.uisel i{font-style:normal;color:#7C3AED}
.uidd{position:fixed;z-index:9999;background:#fff;border-radius:18px;border:1px solid #EEE9FB;padding:8px;display:flex;flex-direction:column;gap:5px;box-shadow:0 26px 54px -18px rgba(67,56,202,.45),0 6px 14px -8px rgba(16,24,40,.25);animation:uiin .16s ease-out}
.uidd button{display:flex;justify-content:space-between;align-items:center;gap:12px;border:0;background:#F7F5FF;border-radius:12px;padding:10px 13px;font:inherit;font-size:14px;font-weight:600;color:#1F2A4D;cursor:pointer;text-align:left;box-shadow:inset 3px 0 0 #C4B5FD;transition:transform .15s,box-shadow .15s}
.uidd button:hover,.uidd button.on{transform:translateY(-2px);background:linear-gradient(90deg,#EDE9FE,#FCE7F3);box-shadow:inset 3px 0 0 #7C3AED,0 10px 20px -12px #7C3AED}.uidd b{color:#7C3AED}
/* every pop-up list: lifted rows */
.ov .sheet .cfl button,.ov .sheet .list button,.ov .sheet [class$="l"]>button:not(.btn):not(.x){border-radius:14px!important;transition:transform .15s,box-shadow .15s,background .15s!important;margin-bottom:4px}
.ov .sheet .cfl button:hover,.ov .sheet .cfl button.on,.ov .sheet .list button:hover,.ov .sheet [class$="l"]>button:not(.btn):not(.x):hover{transform:translateY(-2px);background:linear-gradient(90deg,#F5F3FF,#FDF2F8)!important;box-shadow:inset 4px 0 0 #7C3AED,0 12px 24px -14px #7C3AED!important}
.ov .sheet .cfl em{background:linear-gradient(90deg,#7C3AED,#DB2777);color:#fff!important;border-radius:999px;padding:1px 9px;font-style:normal;font-weight:800}
.ov .sheet{margin-top:auto;margin-bottom:auto}
/* Projects pop-up */
.ov .tkpjp-h{position:relative;overflow:hidden;border-radius:18px;padding:16px 18px!important;margin:-4px 0 12px;background:linear-gradient(120deg,#4338CA,#7C3AED,#DB2777,#F97316,#0EA5E9,#4338CA);background-size:320% 320%;animation:uiflow2 14s ease infinite;box-shadow:0 18px 36px -18px rgba(124,58,237,.8)}
.ov .tkpjp-h h2{color:#fff!important;-webkit-text-fill-color:#fff!important;background:none!important}
.ov .tkpjp-h:after{content:'';position:absolute;inset:0 auto 0 0;width:35%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.25),transparent);animation:uisw2 6s ease-in-out infinite;pointer-events:none}
.ov .tkpjp-h .btn{position:relative;z-index:1;background:#fff!important;color:#4338CA!important;border:0!important;box-shadow:0 8px 18px -8px rgba(0,0,0,.4)}
.ov .tkpjp-s{font-weight:800!important;color:#4338CA!important;letter-spacing:.3px}
.ov .tkpjr{border-radius:16px!important;background:linear-gradient(90deg,#FAF8FF,#fff)!important;border:1px solid #EEE9FB!important;margin-bottom:8px;box-shadow:0 6px 16px -12px rgba(67,56,202,.45);transition:transform .15s,box-shadow .15s}
.ov .tkpjr:hover,.ov .tkpjr.on{transform:translateY(-2px);box-shadow:0 16px 30px -16px rgba(124,58,237,.7)!important;border-color:#C4B5FD!important}
.ov .tkpjr-bar{background:#EDE9FE!important}.ov .tkpjr-bar em{background:linear-gradient(90deg,#7C3AED,#DB2777)!important}
/* Business at a glance tiles = board stage-header look */
.axk{position:relative;overflow:hidden;border:0!important;border-radius:16px!important;background:linear-gradient(135deg,var(--kc),color-mix(in srgb,var(--kc) 62%,#fff))!important;color:#fff!important;box-shadow:0 14px 28px -16px var(--kc)!important;transition:transform .15s,box-shadow .15s;cursor:pointer}
.axk span,.axk b,.axk small{color:#fff!important;position:relative;z-index:1}.axk small{opacity:.9}
.axk:hover{transform:translateY(-3px);box-shadow:0 20px 34px -16px var(--kc)!important}
.axk:after{content:'';position:absolute;inset:0 auto 0 0;width:38%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.3),transparent);animation:uisw2 6.5s ease-in-out infinite;pointer-events:none}
.axk:nth-child(2):after{animation-delay:.8s}.axk:nth-child(3):after{animation-delay:1.6s}.axk:nth-child(4):after{animation-delay:2.4s}.axk:nth-child(5):after{animation-delay:3.2s}.axk:nth-child(6):after{animation-delay:4s}.axk:nth-child(7):after{animation-delay:4.8s}.axk:nth-child(8):after{animation-delay:5.6s}
/* panel bars v2 */
.uilv.v-crm:before{width:100%!important;left:0!important;top:0!important;height:100%!important;filter:none!important;background:radial-gradient(circle at 8% 30%,#fff 0 1.6px,transparent 2.5px),radial-gradient(circle at 22% 70%,#A5F3FC 0 2px,transparent 3px),radial-gradient(circle at 41% 25%,#fff 0 1.4px,transparent 2.4px),radial-gradient(circle at 63% 65%,#99F6E4 0 2px,transparent 3px),radial-gradient(circle at 78% 35%,#fff 0 1.6px,transparent 2.6px),radial-gradient(circle at 93% 75%,#A5F3FC 0 1.8px,transparent 2.8px)!important;animation:uitw 2.8s ease-in-out infinite!important}
.uilv.v-crm:after{width:100%!important;left:0!important;background:radial-gradient(circle at 15% 50%,#fff 0 1.4px,transparent 2.4px),radial-gradient(circle at 33% 40%,#99F6E4 0 1.6px,transparent 2.6px),radial-gradient(circle at 52% 80%,#fff 0 1.4px,transparent 2.4px),radial-gradient(circle at 70% 20%,#A5F3FC 0 1.6px,transparent 2.6px),radial-gradient(circle at 86% 55%,#fff 0 1.4px,transparent 2.4px)!important;animation:uitw 2.8s ease-in-out 1.4s infinite!important}
.uilv.v-chat:before{background:radial-gradient(circle at 8% 90%,rgba(191,219,254,.95) 0 5px,transparent 6px),radial-gradient(circle at 24% 85%,rgba(233,213,255,.9) 0 3px,transparent 4px),radial-gradient(circle at 40% 95%,rgba(191,219,254,.9) 0 7px,transparent 8px),radial-gradient(circle at 58% 88%,rgba(251,207,232,.9) 0 4px,transparent 5px),radial-gradient(circle at 74% 92%,rgba(191,219,254,.95) 0 6px,transparent 7px),radial-gradient(circle at 90% 86%,rgba(233,213,255,.9) 0 4px,transparent 5px)!important;animation:uibub2 4.2s ease-in infinite!important}
.uilv.v-chat:after{display:block!important;width:100%!important;left:0!important;background:radial-gradient(circle at 16% 92%,rgba(255,255,255,.85) 0 3px,transparent 4px),radial-gradient(circle at 48% 90%,rgba(196,181,253,.9) 0 5px,transparent 6px),radial-gradient(circle at 66% 95%,rgba(255,255,255,.85) 0 3px,transparent 4px),radial-gradient(circle at 84% 90%,rgba(147,197,253,.9) 0 5px,transparent 6px)!important;animation:uibub2 4.2s ease-in 2.1s infinite!important}
.axhd{position:relative;overflow:hidden;border-radius:18px;padding:16px 20px!important;margin-bottom:12px;background:linear-gradient(120deg,#ECFDF5,#F0F9FF,#FEFCE8,#ECFDF5);background-size:300% 300%;animation:uiflow2 16s ease infinite;box-shadow:0 12px 28px -20px rgba(15,118,110,.6)}
.uilv.v-money:before{width:120px!important;height:120px!important;top:-30px!important;left:-20px!important;border-radius:50%;filter:blur(14px)!important;background:radial-gradient(circle,rgba(16,185,129,.45),transparent 70%)!important;animation:uiorb 14s ease-in-out infinite!important}
.uilv.v-money:after{width:110px!important;height:110px!important;top:10px!important;left:55%!important;border-radius:50%;filter:blur(14px);background:radial-gradient(circle,rgba(234,179,8,.4),transparent 70%)!important;animation:uiorb 18s ease-in-out infinite reverse!important}
@media (prefers-reduced-motion:reduce){.uilv:before,.uilv:after,.axk:after,.ov .tkpjp-h,.ov .tkpjp-h:after,.axhd{animation:none!important}}
</style>`);
/* List view: the main task name stands out (coloured pill in its group's colour); the other columns stay plain */
document.head.insertAdjacentHTML('beforeend',`<style>
.tkg-t .tkg-r .tkg-open{display:inline-block;max-width:100%;padding:4px 12px!important;border-radius:9px;background:linear-gradient(90deg,color-mix(in srgb,var(--gc2) 18%,#fff),color-mix(in srgb,var(--gc2) 4%,#fff));color:color-mix(in srgb,var(--gc2) 70%,#101828)!important;font-weight:700!important;box-shadow:inset 3px 0 0 var(--gc2),0 4px 10px -8px var(--gc2);transition:box-shadow .15s,transform .15s}
.tkg-t .tkg-r .tkg-open:hover{transform:translateY(-1px);box-shadow:inset 3px 0 0 var(--gc2),0 10px 18px -10px var(--gc2)}
.tkg-t .tkg-r.tkldone .tkg-open{background:#F2F4F7;color:#98A2B3!important;box-shadow:none}
</style>`);
/* Side menu: JDAC logo centred; menu items get a live shaded effect (moving gradient + glow on the open one, soft shade on hover) */
document.head.insertAdjacentHTML('beforeend',`<style>
@media (min-width:761px){
.sb-top{display:flex!important;justify-content:center!important;align-items:center;position:relative}
.sb-top .sb-tg{position:absolute!important;right:6px;top:50%;transform:translateY(-50%)}
.sb-top img.sb-logo,.sb-top>img{margin:0 auto!important}
.sb button[data-a="go"],.sb a[data-a="go"]{position:relative;overflow:hidden;transition:transform .15s,box-shadow .2s,background .2s!important}
.sb button[data-a="go"]:not(.on):hover{transform:translateX(3px);background:linear-gradient(90deg,#EEF2FF,#FDF2F8)!important;box-shadow:0 8px 18px -12px rgba(124,58,237,.7)}
.sb button[data-a="go"].on{background:linear-gradient(120deg,#24408E,#4338CA,#7C3AED,#DB2777,#24408E)!important;background-size:300% 300%!important;animation:uiflow2 9s ease infinite;color:#fff!important;box-shadow:0 12px 24px -12px rgba(124,58,237,.85)!important}
.sb button[data-a="go"].on:after{content:'';position:absolute;inset:0 auto 0 0;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.3),transparent);animation:uisw2 4.5s ease-in-out infinite;pointer-events:none}
.sb button[data-a="go"].on svg,.sb button[data-a="go"].on .ico{color:#fff!important;stroke:#fff}
}
@media (prefers-reduced-motion:reduce){.sb button[data-a="go"].on,.sb button[data-a="go"].on:after{animation:none!important}}
</style>`);
/* Accounts header: money theme, very light, right corner — ₹ signs drifting up and a small bar chart rising (no orbs/bubbles) */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{const a=document.querySelector('.axhd');if(a&&!a.querySelector('.axfx'))a.insertAdjacentHTML('beforeend','<span class="axfx" aria-hidden="true"><i>₹</i><i>₹</i><i>₹</i><i>₹</i><span class="axbars"><b></b><b></b><b></b><b></b><b></b></span><svg viewBox="0 0 120 40"><polyline points="0,34 20,28 40,30 60,20 80,22 100,10 120,6" fill="none" stroke="#0F766E" stroke-width="2.5" stroke-linecap="round"/></svg></span>')}catch(x){}return o}}
/* List view heading row (Task · Company · Project · …): live moving colour with a light band */
document.head.insertAdjacentHTML('beforeend',`<style>
.uilv.v-money:before,.uilv.v-money:after{display:none!important}
.axhd{background:linear-gradient(120deg,#F0FDF4,#F0F9FF,#FEFCE8)!important;animation:none!important}
.axfx{position:absolute;right:24px;top:0;bottom:0;width:300px;pointer-events:none;opacity:.32}
.axfx i{position:absolute;bottom:-10px;font-style:normal;font-weight:800;color:#0F766E;font-size:18px;animation:axup 7s linear infinite;opacity:0}
.axfx i:nth-child(1){left:10%;animation-delay:0s}.axfx i:nth-child(2){left:32%;font-size:14px;animation-delay:1.8s;color:#B45309}.axfx i:nth-child(3){left:55%;font-size:22px;animation-delay:3.4s}.axfx i:nth-child(4){left:78%;font-size:15px;animation-delay:5s;color:#B45309}
@keyframes axup{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(-90px);opacity:0}}
.axbars{position:absolute;right:130px;bottom:14px;display:flex;gap:5px;align-items:flex-end;height:46px}
.axbars b{width:9px;border-radius:3px 3px 0 0;background:linear-gradient(180deg,#10B981,#0F766E);animation:axbar 3.2s ease-in-out infinite}
.axbars b:nth-child(1){height:30%}.axbars b:nth-child(2){height:55%;animation-delay:.3s}.axbars b:nth-child(3){height:40%;animation-delay:.6s}.axbars b:nth-child(4){height:75%;animation-delay:.9s}.axbars b:nth-child(5){height:95%;animation-delay:1.2s;background:linear-gradient(180deg,#F59E0B,#B45309)}
@keyframes axbar{0%,100%{transform:scaleY(.75);transform-origin:bottom}50%{transform:scaleY(1);transform-origin:bottom}}
.axfx svg{position:absolute;right:0;bottom:16px;width:120px;height:40px}
.axfx svg polyline{stroke-dasharray:200;stroke-dashoffset:200;animation:axline 4s ease-in-out infinite}
@keyframes axline{0%{stroke-dashoffset:200}60%,100%{stroke-dashoffset:0}}
@keyframes thflow{0%{background-position:0% 0}100%{background-position:-200% 0}}
.tkg-t thead th{background:linear-gradient(90deg,#1E2B6B 0%,#2B3A8C 30%,#4B3FA8 45%,#6D5BD0 50%,#4B3FA8 55%,#2B3A8C 70%,#1E2B6B 100%)!important;background-size:200% 100%!important;background-attachment:fixed!important;animation:thflow 9s linear infinite}
@media (prefers-reduced-motion:reduce){.axfx i,.axbars b,.axfx svg polyline,.tkg-t thead th{animation:none!important}}
</style>`);
