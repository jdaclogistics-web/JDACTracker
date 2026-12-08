/* ===================== Same lively look for every pop-up and drop-down list (8 Dec 2026, Darshan) =====================
   Every sheet / pop-up (Teams, Whose tasks, Notifications, Activity, Projects, pickers…) and every drop-down list:
   rounded card with a deep soft shadow, a moving colour strip on top (like the My work banner),
   list rows that lift with a soft shadow on hover. Phone and web. */
document.head.insertAdjacentHTML('beforeend',`<style>
@keyframes uiflow{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
@keyframes uiin{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}
.ov .sheet{border-radius:22px!important;box-shadow:0 30px 70px -20px rgba(67,56,202,.45),0 8px 24px -10px rgba(16,24,40,.25)!important;animation:uiin .18s ease-out;overflow:auto;position:relative}
/* strip removed (Darshan) */.ov .sheet:before{display:none!important;content:none;position:sticky;top:0;display:block;height:5px;margin:-1px -1px 10px;border-radius:22px 22px 0 0;background:linear-gradient(90deg,#4338CA,#7C3AED,#DB2777,#F97316,#0EA5E9,#4338CA);background-size:300% 100%;animation:uiflow 8s linear infinite;z-index:3;width:auto;align-self:stretch;flex:none}
.ov .sheet>h2:first-of-type,.ov .sheet .tkpjp-h h2,.ov .sheet .tawrap h2{background:linear-gradient(90deg,#312E81,#7C3AED,#DB2777);-webkit-background-clip:text;background-clip:text;color:transparent!important}
/* list rows inside pop-ups: Teams list, Whose tasks, project lists, generic .list rows */
.ov .tkpl button,.ov .list>button,.ov .list>a,.ov .tkpl>a,.ov .tawrap .tarow,.ov .tkbl>*,.ov .tkpjp-g>*{border-radius:14px!important;transition:transform .15s,box-shadow .15s,background .15s!important}
.ov .tkpl button:hover,.ov .list>button:hover,.ov .list>a:hover,.ov .tkbl>*:hover,.ov .tkpjp-g>*:hover,.ov .tawrap .tarow:hover{transform:translateY(-2px);box-shadow:0 12px 24px -14px var(--pc,#7C3AED)!important;background:color-mix(in srgb,var(--pc,#7C3AED) 7%,#fff)!important}
.ov .tkpl button.on{background:linear-gradient(90deg,color-mix(in srgb,var(--pc,#7C3AED) 14%,#fff),#fff)!important;box-shadow:inset 4px 0 0 var(--pc,#7C3AED),0 10px 22px -16px var(--pc,#7C3AED)!important}
.ov .tkpl button em{background:var(--pc,#7C3AED)!important;color:#fff!important;border-radius:999px;padding:1px 9px;font-style:normal;font-weight:800}
/* small drop-down menus anywhere on the page */
.tkhubm,.tkcom,.mwpkm,.m2vm,.tkcfp,.tkgdp,#tkgdp,.cmenu,.ctxm,.dropm{border-radius:18px!important;box-shadow:0 24px 50px -16px rgba(67,56,202,.45),0 4px 12px -6px rgba(16,24,40,.2)!important;animation:uiin .16s ease-out}
.tkhubm:before,.tkcom:before,.mwpkm:before,.m2vm:before,.tkcfp:before{display:none!important;content:none;display:block;height:4px;margin:-8px -8px 6px;border-radius:18px 18px 0 0;background:linear-gradient(90deg,#4338CA,#7C3AED,#DB2777,#F97316,#0EA5E9,#4338CA);background-size:300% 100%;animation:uiflow 8s linear infinite}
.mwpkm:before{margin:0}
.m2vm button,.tkcfp label{transition:transform .15s,box-shadow .15s!important;border-radius:11px}.m2vm button:hover,.tkcfp label:hover{transform:translateY(-1px);box-shadow:0 8px 18px -12px #7C3AED}
@media (prefers-reduced-motion:reduce){.ov .sheet,.ov .sheet:before,.tkhubm:before,.tkcom:before,.mwpkm:before,.m2vm:before,.tkcfp:before{animation:none!important}}
</style>`);

/* lively panel bars: the top bar of every panel (Tasks, CRM, Communication, Accounts, Dashboard…) gets a slow moving glow + light sweep */
document.head.insertAdjacentHTML('beforeend',`<style>
@keyframes uiglow{0%{transform:translate(-10%,0)}50%{transform:translate(60%,10%)}100%{transform:translate(-10%,0)}}
@keyframes uisweep{0%{transform:translateX(-140%)}55%,100%{transform:translateX(320%)}}
.tkxh,.c5h,.axhd,.dh6,.m2hd .m2h1,.hrhd,.pghd{position:relative;isolation:isolate}
.tkxh>*,.c5h>*,.axhd>*,.dh6>*{position:relative;z-index:1}
.uilv{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:0}
.uilv:before{content:'';position:absolute;top:-60%;left:0;width:45%;height:220%;background:radial-gradient(closest-side,rgba(219,39,119,.35),rgba(124,58,237,.18),transparent);animation:uiglow 16s ease-in-out infinite;filter:blur(6px)}
.uilv:after{content:'';position:absolute;top:0;bottom:0;left:0;width:30%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.16),transparent);animation:uisweep 7s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.uilv:before,.uilv:after{animation:none}}
</style>`);
{const _rL=render;render=function(){const o=_rL.apply(this,arguments);try{const v='v-'+(S.v||'x');document.querySelectorAll('.tkxh,.c5h,.axhd,.dh6,.m2hd .m2h1').forEach(b=>{let l=b.querySelector(':scope>.uilv');if(!l){b.insertAdjacentHTML('afterbegin','<span class="uilv" aria-hidden="true"></span>');l=b.querySelector(':scope>.uilv')}l.className='uilv '+v})}catch(x){}return o}}

/* ===== a different live effect for each panel's bar (8 Dec) =====
   Tasks: violet-pink glow drifting · CRM: teal light waves · Communication: rising light bubbles ·
   Accounts: gold shimmer · Dashboard: slow turning aurora · others: soft blue glow */
document.head.insertAdjacentHTML('beforeend',`<style>
.tkxh,.c5h,.axhd,.dh6{z-index:50!important}
@keyframes uiwave{0%{background-position:0 0}100%{background-position:400px 0}}
@keyframes uibub{0%{transform:translateY(40px);opacity:0}20%{opacity:.9}100%{transform:translateY(-90px);opacity:0}}
@keyframes uigold{0%{transform:translateX(-150%) skewX(-20deg)}60%,100%{transform:translateX(350%) skewX(-20deg)}}
@keyframes uiaur{0%{transform:rotate(0deg) scale(1.4)}100%{transform:rotate(360deg) scale(1.4)}}
/* CRM — teal waves */
.uilv.v-crm:before{width:200%;left:-50%;top:0;height:100%;filter:none;background:repeating-linear-gradient(100deg,rgba(45,212,191,0) 0 60px,rgba(45,212,191,.16) 60px 90px,rgba(56,189,248,0) 90px 160px);animation:uiwave 9s linear infinite}
.uilv.v-crm:after{background:linear-gradient(100deg,transparent,rgba(165,243,252,.22),transparent)}
/* Communication — rising bubbles */
.uilv.v-chat:before{width:100%;height:100%;top:0;left:0;filter:none;background:radial-gradient(circle at 10% 90%,rgba(147,197,253,.55) 0 3px,transparent 4px),radial-gradient(circle at 30% 80%,rgba(196,181,253,.5) 0 2px,transparent 3px),radial-gradient(circle at 55% 95%,rgba(147,197,253,.5) 0 4px,transparent 5px),radial-gradient(circle at 75% 85%,rgba(244,114,182,.45) 0 2px,transparent 3px),radial-gradient(circle at 90% 92%,rgba(147,197,253,.5) 0 3px,transparent 4px);animation:uibub 5s ease-in infinite}
.uilv.v-chat:after{display:none}
/* Accounts — gold shimmer */
.uilv.v-money:before{width:100%;left:0;top:0;height:100%;filter:none;background:radial-gradient(ellipse at 85% 50%,rgba(250,204,21,.22),transparent 60%);animation:none}
.uilv.v-money:after{width:22%;background:linear-gradient(100deg,transparent,rgba(253,230,138,.35),transparent);animation:uigold 5s ease-in-out infinite}
/* Dashboard — turning aurora */
.uilv.v-dash:before{width:120%;height:400%;top:-150%;left:-10%;filter:blur(18px);background:conic-gradient(from 0deg,rgba(124,58,237,.35),rgba(14,165,233,.3),rgba(16,185,129,.3),rgba(219,39,119,.35),rgba(124,58,237,.35));animation:uiaur 24s linear infinite;opacity:.8}
/* everything else — soft blue glow */
.uilv:not(.v-tasks):not(.v-crm):not(.v-chat):not(.v-money):not(.v-dash):before{background:radial-gradient(closest-side,rgba(56,189,248,.35),rgba(99,102,241,.18),transparent)}
@media (prefers-reduced-motion:reduce){.uilv:before,.uilv:after{animation:none!important}}
</style>`);

/* ===== Board cards come alive (8 Dec) =====
   • first time the board opens: cards float in one after another
   • a task added or moved in shows up with a pop and a soft glow
   • every card's colour edge has a slow light running along it; hover lifts with a coloured glow */
const KLIVE={seen:new Set(),first:true};
{const _rK=render;render=function(){const o=_rK.apply(this,arguments);try{const C=[...document.querySelectorAll('.tkb .kc[data-kid]')];if(!C.length)return o;
 C.forEach((c,i)=>{const id=c.dataset.kid+'|'+(c.closest('[data-kcol]')||{dataset:{}}).dataset.kcol;
  if(KLIVE.first){c.classList.add('kcin');c.style.animationDelay=Math.min(i*35,700)+'ms'}else if(!KLIVE.seen.has(id))c.classList.add('kcnew');KLIVE.seen.add(id)});KLIVE.first=false}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
@keyframes kcin{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}
@keyframes kcnew{0%{transform:scale(.92);box-shadow:0 0 0 0 rgba(124,58,237,.6)}40%{transform:scale(1.02)}100%{transform:none;box-shadow:0 0 0 14px rgba(124,58,237,0)}}
@keyframes kcglow{0%,100%{box-shadow:0 0 0 0 rgba(124,58,237,0)}50%{box-shadow:0 0 18px 2px rgba(219,39,119,.28)}}
@keyframes kcrun{0%{background-position:0 -120%}100%{background-position:0 220%}}
@media (min-width:761px){
.tkb .kc.kcin{animation:kcin .45s cubic-bezier(.2,.8,.2,1) both}
.tkb .kc.kcnew{animation:kcnew .6s cubic-bezier(.2,.8,.2,1),kcglow 1.6s ease-in-out .6s 3}
.tkb .kc{position:relative}
.tkb .kc:after{content:'';position:absolute;left:0;top:0;bottom:0;width:4px;border-radius:4px 0 0 4px;background:linear-gradient(180deg,transparent 0%,rgba(255,255,255,.95) 50%,transparent 100%);background-size:100% 40%;background-repeat:no-repeat;animation:kcrun 3.8s linear infinite;pointer-events:none;opacity:.8}
.tkb .kc:hover{transform:translateY(-3px)!important;box-shadow:0 16px 28px -14px var(--kc,#7C3AED)!important}
.tkb .kcol[data-kcol$="done"] .kc:after{display:none}
.tkb .kc{transition:transform .15s,box-shadow .15s!important}
.ghost,.ghost.kcin,.ghost.kcnew{animation:none!important}.ghost:after{display:none!important}
}
@media (prefers-reduced-motion:reduce){.tkb .kc,.tkb .kc:after{animation:none!important}}
</style>`);
