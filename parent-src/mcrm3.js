/* ===================== CRM · phone layout, round 3 (all screen sizes 320–480px) =====================
   Problems found on real phones and fixed here:
   1. Card-inside-card: lists and the calls desk sat in a bordered box with 12–14px padding → wasted width. Now edge-to-edge.
   2. Bottom bar + "+" button covered the last rows / Save button → content gets real bottom space; "+" only where it adds a lead
      (Leads, Chats lists) and sits above the bottom bar.
   3. Calls desk header: name cut to 8 letters by a big Call button → icon buttons, name gets the room.
   4. Call result buttons wrapped unevenly → even 2-column grid; minutes + stage side by side; follow-up chips in one scroll row.
   5. Dashboard numbers: tall tiles → compact tiles; long labels never overflow; card headers wrap safely.
   6. Small phones (≤360px): smaller type and paddings, header search keeps its width. */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(isMob()&&S.v==='crm'){const v=S.cmv||'board',sel=!!S.cmd;document.documentElement.dataset.cmv=v+(sel?'-sel':'');
 const k=document.querySelector('.kch');if(k&&!k.dataset.m3){k.dataset.m3=1;const call=k.querySelector('.kccall');if(call)call.innerHTML=ic('phone')}
 const nq=document.getElementById('lpq2');if(nq)nq.placeholder='📝 Add a note…';
 const lh=document.querySelector('.kclh');if(lh&&!lh.dataset.m3){lh.dataset.m3=1;const sp=lh.querySelector('.xs');if(sp)sp.remove()}
 }else delete document.documentElement.dataset.cmv}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
@media(max-width:820px){
 /* 1 · edge-to-edge lists and desks */
 html.mob .wa3,html.mob .wa3.kc{border:0!important;box-shadow:none!important;background:transparent!important;padding:0!important;margin-top:10px!important;border-radius:0!important;height:auto!important;min-height:0!important}
 html.mob .wa3 .wa3l,html.mob .wa3 .kcl{border:0!important;background:#fff;border-radius:16px;overflow:hidden}
 html.mob .wa3 .wa3c,html.mob .wa3 .kcd{border-radius:16px;overflow:hidden;background:#fff}
 html.mob .kclist,html.mob .wa3 .wa3l>div:last-child{max-height:none!important;overflow:visible!important}
 /* 2 · bottom space; "+" only on lists */
 html.mob[data-cmv] #main{padding-bottom:calc(150px + env(safe-area-inset-bottom))!important}
 html.mob[data-cmv] .mcrfab{bottom:calc(96px + env(safe-area-inset-bottom))!important;right:14px!important;width:52px!important;height:52px!important;border-radius:16px!important}
 html.mob[data-cmv="dash"] .mcrfab,html.mob[data-cmv="calls"] .mcrfab,html.mob[data-cmv$="-sel"] .mcrfab{display:none!important}
 /* 3 · calls desk header */
 html.mob .kch{display:grid!important;grid-template-columns:auto auto minmax(0,1fr) auto auto;gap:8px!important;padding:10px 12px!important;align-items:center}
 html.mob .kch .wa3bk{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;border:1px solid var(--line);background:#fff}
 html.mob .kch .sfav{width:38px;height:38px;font-size:13px}
 html.mob .kch>div[style]{min-width:0}html.mob .kch b{font-size:15px!important}
 html.mob .kch a.ib{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#EFFBF4;color:#128C7E}
 html.mob .kch .kccall{width:44px;height:44px;padding:0!important;border-radius:14px!important;justify-content:center}html.mob .kch .kccall svg{width:20px;height:20px}
 /* 4 · call log form */
 html.mob .kcbody{padding:12px!important;background:#F8FAFC}
 html.mob .kcban,html.mob .kcask{font-size:13px}html.mob .kcask p{font-size:13.5px}
 html.mob .kclog{padding:12px!important;border-radius:14px}
 html.mob .kclh b{font-size:15px}
 html.mob .kcouts{display:grid!important;grid-template-columns:1fr 1fr;gap:6px!important}
 html.mob .kcouts button{width:100%;padding:10px 6px!important;font-size:13px!important;border-radius:12px!important;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 html.mob .kcouts button:last-child:nth-child(odd){grid-column:1/-1}
 html.mob .kcf{display:grid!important;grid-template-columns:96px minmax(0,1fr);gap:8px!important;flex-direction:row!important;margin-top:8px}
 html.mob .kclog label{font-size:12px;font-weight:700;color:#475467;margin:10px 0 4px;display:block}
 html.mob .kclog input,html.mob .kclog select,html.mob .kclog textarea{font-size:14px!important;min-height:42px;width:100%;margin:0}
 html.mob .kcfu{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;gap:6px;padding-bottom:2px}
 html.mob .kcfu button{flex:none;padding:8px 12px!important;font-size:13px!important}html.mob .kcfu input{flex:none;width:104px!important;min-height:36px!important}
 html.mob .kclog [data-a="kcSave"]{min-height:48px;font-size:15px}
 html.mob .kchi{padding:10px!important}
 /* calls queue */
 html.mob .kcstats{grid-template-columns:repeat(4,minmax(0,1fr))!important;padding:10px 10px 4px!important}html.mob .kcstats b{font-size:16px}
 html.mob .kcr{padding:10px 12px!important}html.mob .kcr .sfav{width:40px;height:40px;flex:none}
 html.mob .kcrc{gap:4px}
 /* chats list */
 html.mob .wa3l .sfrow,html.mob .wa3l [data-a="waOpen"]{padding-left:12px!important;padding-right:12px!important}
 /* 5 · dashboard */
 html.mob .cdw{margin-top:10px}html.mob .cdtop small{line-height:1.35}
 html.mob .cdgrid{gap:10px}html.mob .cdc{padding:12px!important}
 html.mob .cdh{flex-wrap:wrap;row-gap:4px}html.mob .cdh b{font-size:14.5px}
 html.mob .cdk{gap:6px!important}html.mob .cdk>div{padding:8px 10px!important;border-left-width:3px;min-width:0}
 html.mob .cdk b{font-size:19px!important;line-height:1.15}html.mob .cdk span{font-size:12px}html.mob .cdk small{font-size:10.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 html.mob .cdins>div{gap:8px}html.mob .cdins span{font-size:16px;line-height:1.2}
 html.mob .cdt{margin-bottom:8px}html.mob .cdtr{font-size:13px}
 html.mob .cda b{font-size:20px}html.mob .cda span{font-size:11px}
 html.mob .cdfs{grid-template-columns:72px minmax(0,1fr) 30px 34px!important;font-size:12.5px;gap:6px}
 html.mob .cdnow{height:96px;gap:3px}html.mob .cdnow span{font-size:9.5px}
 html.mob .cdsrr{grid-template-columns:72px minmax(0,1fr) 26px 84px!important;font-size:12.5px;gap:6px}
 /* lead pop-up details */
 html.mob .cmd.lp .lpg b{font-size:13px}html.mob .cmd.lp .lpbox{padding:10px}
 html.mob .cmd.lp .cmdh .lphs{flex-wrap:wrap}
 html.mob .cmd.lp .cmdh .xs{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}html.mob .cmd.lp .cmdh>div{min-width:0}
 html.mob .cmd.lp .cmdg>label:last-child:nth-child(odd){grid-column:1/-1;text-align:left!important}html.mob .cmd.lp .cmdg>label:last-child:nth-child(odd) input{flex:1}
 html.mob .cdnow span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:100%;height:auto!important}
 /* header search row */
 html.mob .mcrh input{min-width:0}
}
@media(max-width:360px){
 html.mob .mtabs button{font-size:12px!important}html.mob .mtabs button>span:first-child{display:none}
 html.mob .cdk b{font-size:17px!important}html.mob .kcouts button{font-size:12.5px!important}
 html.mob .kch{grid-template-columns:auto minmax(0,1fr) auto auto!important}html.mob .kch .sfav{display:none}
 html.mob .kcstats span{font-size:9px!important}html.mob .cmd.lp .cmdg{grid-template-columns:1fr 1fr}
}
</style>`);
