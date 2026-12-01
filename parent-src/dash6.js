/* ===== Dashboard (web) re-layout, 1 Dec 2026 =====
   One clean header row: greeting · search · date + line. Goal banner full width (no overlap),
   shorter chart, "Needs you" cards fill the row, sections share one left/right edge. Phone untouched. */
{const _h6=V.home;V.home=function(){let o=_h6.apply(this,arguments);if(isMob()||S.q)return o;
 const sm=o.match(/<div class="search dsearch">[\s\S]*?<\/div>/);if(!sm)return o;
 const gm=o.match(/<div class="greet greetR g5">([\s\S]*?<div class="gline">[\s\S]*?<\/div>)<\/div>/);if(!gm)return o;
 const hr=+new Date().toLocaleString('en-US',{hour:'numeric',hour12:false,timeZone:'Asia/Kolkata'}),g=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
 const first=String(nm(S.me)||'').split(' ')[0];
 const head=`<div class="dh6"><div class="dh6l"><h1>${g}${first?', '+h(first):''}</h1><small>Everything that needs you today, across all companies</small></div><div class="dh6s">${sm[0]}</div><div class="dh6r">${gm[1]}</div></div>`;
 return o.replace(sm[0],'').replace(gm[0],head)}}
document.head.insertAdjacentHTML('beforeend',`<style>
html:not(.mob) .dh6{display:flex;align-items:center;gap:20px;margin:0 0 18px;flex-wrap:wrap}
html:not(.mob) .dh6l{flex:1 1 260px;min-width:0}
html:not(.mob) .dh6l h1{margin:0;font-size:26px;line-height:1.2;color:#101828;letter-spacing:-.01em}
html:not(.mob) .dh6l small{display:block;margin-top:4px;color:#667085;font-size:13.5px}
html:not(.mob) .dh6s{flex:1 1 340px;max-width:480px}
html:not(.mob) .dh6s .search.dsearch{max-width:none;margin:0}
html:not(.mob) .dh6r{display:flex;align-items:center;gap:12px;flex:none}
html:not(.mob) .dh6r .gline{margin:0;white-space:nowrap}
html:not(.mob) .dh6+.dgoal,html:not(.mob) .dh6~.dgoal{margin:0 0 22px!important;width:100%!important;position:static!important}
html:not(.mob) .dgoal .goal{border-radius:20px}
html:not(.mob) .dgoal .ggb{height:auto!important}html:not(.mob) .dgoal .ggbars{height:44px!important}
html:not(.mob) #main>.car{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:14px;overflow:visible;width:100%;margin-bottom:22px}
html:not(.mob) #main>.car>.need{width:auto!important;min-width:0!important;min-height:132px}
html:not(.mob) #main>.st{margin-top:6px}
@media (max-width:1440px){html:not(.mob) .dh6l h1{font-size:22px;white-space:nowrap}html:not(.mob) .dh6l small{display:none}html:not(.mob) .dh6r .gline{display:none}}
</style>`);
