/* ===================== Same lively look for every pop-up and drop-down list (8 Dec 2026, Darshan) =====================
   Every sheet / pop-up (Teams, Whose tasks, Notifications, Activity, Projects, pickers…) and every drop-down list:
   rounded card with a deep soft shadow, a moving colour strip on top (like the My work banner),
   list rows that lift with a soft shadow on hover. Phone and web. */
document.head.insertAdjacentHTML('beforeend',`<style>
@keyframes uiflow{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
@keyframes uiin{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}
.ov .sheet{border-radius:22px!important;box-shadow:0 30px 70px -20px rgba(67,56,202,.45),0 8px 24px -10px rgba(16,24,40,.25)!important;animation:uiin .18s ease-out;overflow:auto;position:relative}
.ov .sheet:before{content:'';position:sticky;top:0;display:block;height:5px;margin:-1px -1px 10px;border-radius:22px 22px 0 0;background:linear-gradient(90deg,#4338CA,#7C3AED,#DB2777,#F97316,#0EA5E9,#4338CA);background-size:300% 100%;animation:uiflow 8s linear infinite;z-index:3;width:auto;align-self:stretch;flex:none}
.ov .sheet>h2:first-of-type,.ov .sheet .tkpjp-h h2,.ov .sheet .tawrap h2{background:linear-gradient(90deg,#312E81,#7C3AED,#DB2777);-webkit-background-clip:text;background-clip:text;color:transparent!important}
/* list rows inside pop-ups: Teams list, Whose tasks, project lists, generic .list rows */
.ov .tkpl button,.ov .list>button,.ov .list>a,.ov .tkpl>a,.ov .tawrap .tarow,.ov .tkbl>*,.ov .tkpjp-g>*{border-radius:14px!important;transition:transform .15s,box-shadow .15s,background .15s!important}
.ov .tkpl button:hover,.ov .list>button:hover,.ov .list>a:hover,.ov .tkbl>*:hover,.ov .tkpjp-g>*:hover,.ov .tawrap .tarow:hover{transform:translateY(-2px);box-shadow:0 12px 24px -14px var(--pc,#7C3AED)!important;background:color-mix(in srgb,var(--pc,#7C3AED) 7%,#fff)!important}
.ov .tkpl button.on{background:linear-gradient(90deg,color-mix(in srgb,var(--pc,#7C3AED) 14%,#fff),#fff)!important;box-shadow:inset 4px 0 0 var(--pc,#7C3AED),0 10px 22px -16px var(--pc,#7C3AED)!important}
.ov .tkpl button em{background:var(--pc,#7C3AED)!important;color:#fff!important;border-radius:999px;padding:1px 9px;font-style:normal;font-weight:800}
/* small drop-down menus anywhere on the page */
.tkhubm,.tkcom,.mwpkm,.m2vm,.tkcfp,.tkgdp,#tkgdp,.cmenu,.ctxm,.dropm{border-radius:18px!important;box-shadow:0 24px 50px -16px rgba(67,56,202,.45),0 4px 12px -6px rgba(16,24,40,.2)!important;animation:uiin .16s ease-out}
.tkhubm:before,.tkcom:before,.mwpkm:before,.m2vm:before,.tkcfp:before{content:'';display:block;height:4px;margin:-8px -8px 6px;border-radius:18px 18px 0 0;background:linear-gradient(90deg,#4338CA,#7C3AED,#DB2777,#F97316,#0EA5E9,#4338CA);background-size:300% 100%;animation:uiflow 8s linear infinite}
.mwpkm:before{margin:0}
.m2vm button,.tkcfp label{transition:transform .15s,box-shadow .15s!important;border-radius:11px}.m2vm button:hover,.tkcfp label:hover{transform:translateY(-1px);box-shadow:0 8px 18px -12px #7C3AED}
@media (prefers-reduced-motion:reduce){.ov .sheet,.ov .sheet:before,.tkhubm:before,.tkcom:before,.mwpkm:before,.m2vm:before,.tkcfp:before{animation:none!important}}
</style>`);
