/* ===================== Loading screen: the JDAC arrow (Darshan, 8 Dec) =====================
   While live data loads (and while an update installs), the orange JDAC arrow flies on a navy card:
   it draws itself, launches forward with speed trails, lands and pulses — loops until data is ready.
   Pure SVG + CSS, no images, ~3 KB. Error state (Try again / Log out) is unchanged. */
const LDR_MSGS=['Syncing your tasks','Loading teams & projects','Fetching chats','Getting today ready'];
function ldrHTML(msg){return `<div class="ldr"><div class="ldr-stage">
 <svg class="ldr-svg" viewBox="0 0 200 140" aria-hidden="true"><defs><linearGradient id="ldrg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#F26A1B"/><stop offset="1" stop-color="#FFA15C"/></linearGradient></defs>
 <g class="ldr-trail"><rect x="6" y="86" width="44" height="4" rx="2"/><rect x="18" y="98" width="30" height="3.5" rx="1.75"/><rect x="0" y="110" width="38" height="3" rx="1.5"/></g>
 <g class="ldr-ar" transform="translate(22 20)"><path class="ldr-p" d="M 9 95 C 9 92 11 91 14 89 L 100 36 L 87 8 C 110 22 130 28 155 29 C 140 52 135 76 137 100 L 121 70 L 16 97 C 12 98 9 97 9 95 Z"/></g></svg>
 <div class="ldr-glow"></div></div>
 <div class="ldr-brand">JDAC <span>Tracker</span></div>
 <div class="ldr-msg"><span id="ldrMsg">${h(msg||LDR_MSGS[0])}</span><i></i><i></i><i></i></div>
 <div class="ldr-bar"><b></b></div></div>`}
let ldrT=null;
function ldrCycle(){clearInterval(ldrT);let i=0;ldrT=setInterval(()=>{const el=document.getElementById('ldrMsg');if(!el){clearInterval(ldrT);return}i=(i+1)%LDR_MSGS.length;el.textContent=LDR_MSGS[i]},1600)}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{const w=document.querySelector('#app .lvwrap');if(w&&!w.querySelector('.lverr')&&!w.querySelector('.ldr')&&!w.querySelector('#lvu,#lvp,input')&&(typeof LV==='undefined'||(LV.tok&&LV.me)||LV.busy)){/* 16 Dec: never cover the LOGIN screen with the loader (logged-out people were stuck on it) */w.className='lvwrap ldr-wrap';w.innerHTML=ldrHTML();const g=document.querySelector('.gabar');if(g)g.remove();ldrCycle()}}catch(x){}return o}}
/* app updates: show the arrow too */
window.ldrShow=msg=>{let o=document.getElementById('ldrOv');if(!o){o=document.createElement('div');o.id='ldrOv';o.className='ldr-wrap ldr-ov';document.body.appendChild(o)}o.innerHTML=ldrHTML(msg);clearTimeout(window.__ldrT);window.__ldrT=setTimeout(()=>{try{o.remove()}catch(x){}},60000)};
document.head.insertAdjacentHTML('beforeend',`<style>
.ldr-wrap{position:fixed;inset:0;display:grid;place-items:center;background:radial-gradient(120% 90% at 30% 15%,#2E4FA8 0%,#1F3780 50%,#121F52 100%);z-index:9999;padding:0!important;margin:0!important;max-width:none!important}
.ldr{display:flex;flex-direction:column;align-items:center;gap:14px;color:#fff;font-family:Inter,system-ui,sans-serif}
.ldr-stage{position:relative;width:200px;height:140px}
.ldr-svg{width:200px;height:140px;overflow:visible;position:relative;z-index:1}
.ldr-p{fill:url(#ldrg);stroke:#FFB37A;stroke-width:2.5;stroke-linejoin:round;stroke-dasharray:620;stroke-dashoffset:620;fill-opacity:0;animation:ldrDraw 2.6s cubic-bezier(.6,0,.2,1) infinite}
.ldr-ar{animation:ldrFly 2.6s cubic-bezier(.6,0,.2,1) infinite;transform-box:fill-box}
.ldr-trail rect{fill:#FF8A3D;opacity:0;animation:ldrTrail 2.6s ease-out infinite}.ldr-trail rect:nth-child(2){animation-delay:.08s}.ldr-trail rect:nth-child(3){animation-delay:.16s}
.ldr-glow{position:absolute;left:50%;top:58%;width:150px;height:44px;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgba(255,138,61,.45),transparent);filter:blur(6px);animation:ldrGlow 2.6s ease-in-out infinite}
.ldr-brand{font-size:22px;font-weight:800;letter-spacing:.02em}.ldr-brand span{font-weight:500;opacity:.75}
.ldr-msg{font-size:13.5px;opacity:.85;display:flex;align-items:baseline;gap:2px;min-height:18px}.ldr-msg i{width:4px;height:4px;border-radius:50%;background:#FFB37A;display:inline-block;margin-left:2px;animation:ldrDot 1.2s infinite}.ldr-msg i:nth-child(3){animation-delay:.2s}.ldr-msg i:nth-child(4){animation-delay:.4s}
.ldr-bar{width:180px;height:4px;border-radius:9px;background:rgba(255,255,255,.14);overflow:hidden}.ldr-bar b{display:block;width:40%;height:100%;border-radius:9px;background:linear-gradient(90deg,#F26A1B,#FFB37A);animation:ldrBar 1.4s ease-in-out infinite}
@keyframes ldrDraw{0%{stroke-dashoffset:620;fill-opacity:0}35%{stroke-dashoffset:0;fill-opacity:0}50%{fill-opacity:1;stroke-dashoffset:0}100%{fill-opacity:1;stroke-dashoffset:0}}
@keyframes ldrFly{0%,45%{transform:translate(22px,20px) scale(1)}55%{transform:translate(10px,26px) scale(.96)}72%{transform:translate(58px,0px) scale(1.04)}82%,92%{transform:translate(22px,20px) scale(1)}96%{transform:translate(24px,18px) scale(1.06)}100%{transform:translate(22px,20px) scale(1)}}
@keyframes ldrTrail{0%,55%{opacity:0;transform:translateX(20px)}65%{opacity:.9;transform:translateX(0)}80%{opacity:0;transform:translateX(-30px)}100%{opacity:0}}
@keyframes ldrGlow{0%,50%{opacity:.4}72%{opacity:1}100%{opacity:.4}}
@keyframes ldrDot{0%,80%,100%{opacity:.25}40%{opacity:1}}
@keyframes ldrBar{0%{transform:translateX(-110%)}100%{transform:translateX(280%)}}
@media (prefers-reduced-motion:reduce){.ldr-p,.ldr-ar,.ldr-trail rect,.ldr-glow,.ldr-bar b{animation:none}.ldr-p{stroke-dashoffset:0;fill-opacity:1}}
</style>`);
