/* ===================== Premium look, round 5 (8 Dec 2026, Darshan) =====================
   • Tasks 🏢 Company list: names on the left (no counts), company logo as a soft watermark on the right,
     a light sweeping top → bottom through the list (like the board headers)
   • Dashboard: greeting banner with a living gradient; search box cycles what you can search
     (tasks, orders, shops, people, entries, leads, invoices, employees…) with a line always moving under it
   • JD Wallet: Wallet holders / All transactions tabs and every button zoom with a shadow on hover;
     Add money has a ₹ coin; Invoice settings opens as a premium card */
{const _p=A.tkCoPick;A.tkCoPick=function(e){_p.apply(this,arguments);const m=document.querySelector('.tkcom');if(!m)return;m.classList.add('tkcom2');
 m.querySelectorAll('button[data-k]').forEach(b=>{const k=b.dataset.k;b.querySelector('em')?.remove();const bd=b.querySelector('.cobd');const L=CO[k]&&typeof coLogo==='function'?coLogo(k):'';if(bd)bd.remove();
  const nm=k===''?'All companies':k==='_'?'No company set':(CO[k]||{}).n||k;b.innerHTML=`<span class="tkc2n">${h(nm)}</span>${L?`<img class="tkc2w" src="${L}" alt="">`:`<span class="tkc2w t">${k===''?'★':k==='_'?'?':h(nm.replace(/^JDAC /,'').slice(0,2).toUpperCase())}</span>`}`})}}
document.head.insertAdjacentHTML('beforeend',`<style>
@keyframes tkcdown{0%{transform:translateY(-120%)}100%{transform:translateY(520%)}}
.tkcom.tkcom2{min-width:300px!important;position:absolute;overflow:hidden}
.tkcom.tkcom2:after{content:'';position:absolute;left:0;right:0;top:0;height:22%;background:linear-gradient(180deg,transparent,rgba(255,255,255,.55),transparent);animation:tkcdown 3.2s ease-in-out infinite;pointer-events:none;z-index:3}
.tkcom2 button{position:relative;overflow:hidden;justify-content:flex-start!important;min-height:44px;padding:11px 16px!important}
.tkcom2 .tkc2n{position:relative;z-index:1;font-weight:800;font-size:14px;letter-spacing:.1px}
.tkcom2 .tkc2w{position:absolute;right:-6px;top:50%;transform:translateY(-50%) rotate(-8deg);height:150%;max-width:46%;object-fit:contain;opacity:.16;filter:saturate(1.2);pointer-events:none}
.tkcom2 span.tkc2w.t{display:grid;place-items:center;height:auto;font-size:34px;font-weight:900;color:var(--cc,#1E2B6B);opacity:.14;right:10px}
.tkcom2 button:hover .tkc2w,.tkcom2 button.on .tkc2w{opacity:.3}
/* dashboard */
@keyframes dhflow{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
@keyframes dhline{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}
.dh6{position:relative;border-radius:20px;padding:10px 14px 10px 18px;background:linear-gradient(120deg,#EEF2FF,#FDF2F8,#ECFEFF,#FFF7ED,#EEF2FF);background-size:300% 300%;animation:dhflow 18s ease infinite;box-shadow:0 14px 30px -22px rgba(67,56,202,.6)}
.dh6 h1,.dh6 h2{background:linear-gradient(90deg,#1E2B6B,#7C3AED,#DB2777);-webkit-background-clip:text;background-clip:text;color:transparent!important}
.dh6 .dsearch{position:relative;overflow:hidden;box-shadow:0 10px 24px -16px rgba(67,56,202,.7)!important;border:1px solid #E0E7FF!important}
.dh6 .dsearch:after{content:'';position:absolute;left:0;bottom:0;height:3px;width:40%;border-radius:3px;background:linear-gradient(90deg,transparent,#7C3AED,#DB2777,#F97316,transparent);animation:dhline 2.6s linear infinite}
/* wallet */
.chips button[data-a="jwTab"]{transition:transform .16s,box-shadow .16s!important}
.chips button[data-a="jwTab"]:hover{transform:translateY(-2px) scale(1.05);box-shadow:0 12px 22px -12px rgba(124,58,237,.6)}
.chips button[data-a="jwTab"].on{background:linear-gradient(120deg,#16335E,#3B2F7A,#6D28D9)!important;color:#fff!important;border-color:transparent!important;box-shadow:0 12px 24px -12px rgba(109,40,217,.8)}
.chips button[data-a="jwTab"].on *{color:#fff!important}
button[data-a="wRc"],button[data-a="jwNew"],button[data-a="invCfg"]{transition:transform .16s,box-shadow .16s!important}
button[data-a="wRc"]:hover,button[data-a="jwNew"]:hover,button[data-a="invCfg"]:hover{transform:translateY(-2px) scale(1.05);box-shadow:0 14px 26px -14px rgba(67,56,202,.7)}
button[data-a="wRc"]{background:linear-gradient(120deg,#16335E,#3B2F7A,#6D28D9)!important;border:0!important}
.wrcoin{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFF6C8,#F4C542 55%,#C9921B);color:#7A4E05;font-weight:900;font-size:13px;box-shadow:0 2px 6px -2px rgba(0,0,0,.4);margin-right:6px;animation:wrspin 3.5s ease-in-out infinite}
@keyframes wrspin{0%,70%,100%{transform:rotateY(0)}85%{transform:rotateY(180deg)}}
.ov .sheet.invsh{max-width:640px!important;background:linear-gradient(180deg,#F8F7FF,#fff 220px)!important}
.ov .sheet.invsh>h2{font-size:24px!important}
.ov .sheet.invsh label{font-weight:700;color:#3B2F7A;margin-top:10px}
.ov .sheet.invsh input,.ov .sheet.invsh textarea,.ov .sheet.invsh select{border-radius:12px!important;border:1px solid #E4E0F5!important;background:#fff!important;box-shadow:0 4px 12px -10px rgba(67,56,202,.6);transition:box-shadow .15s,border-color .15s}
.ov .sheet.invsh input:focus,.ov .sheet.invsh textarea:focus{border-color:#7C3AED!important;box-shadow:0 0 0 3px rgba(124,58,237,.15)!important}
.ov .sheet.invsh img{box-shadow:0 8px 18px -12px rgba(67,56,202,.6)}
.ov .sheet.invsh .btn:not(.sec){background:linear-gradient(90deg,#4338CA,#7C3AED,#DB2777)!important;border:0!important}
@media (prefers-reduced-motion:reduce){.tkcom.tkcom2:after,.dh6,.dh6 .dsearch:after,.wrcoin{animation:none!important}}
</style>`);
{const _ic=A.invCfg;A.invCfg=function(){_ic.apply(this,arguments);document.querySelector('#ov .sheet')?.classList.add('invsh')}}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{
 const b=document.querySelector('button[data-a="wRc"]');if(b&&!b.querySelector('.wrcoin')){const s=b.querySelector('svg');if(s)s.outerHTML='<span class="wrcoin">₹</span>';else b.insertAdjacentHTML('afterbegin','<span class="wrcoin">₹</span>')}
 const q=document.querySelector('.dh6 .dsearch input#q');if(q&&!q.dataset.cyc){q.dataset.cyc=1;const W=['tasks','orders','shops','people','entries','leads','invoices','employees','shipments','wallets'];let i=0;
  const tick=()=>{if(!document.body.contains(q))return;if(document.activeElement!==q&&!q.value){i=(i+1)%W.length;q.placeholder='Search '+W[i]+'…'}setTimeout(tick,1800)};q.placeholder='Search '+W[0]+'…';setTimeout(tick,1800)}
}catch(x){}return o}}
