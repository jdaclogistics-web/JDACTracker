/* ===================== Calm & fast mode (8 Dec 2026, Darshan) =====================
   Darshan: "remove all the animations… I want the system smooth, easy to work and fast".
   • every moving decoration added on 8 Dec is switched off (bars, banners, board aurora, card glows, side-menu floaters,
     wallet arrow, logistics icons, money/HR/chat corners, search line, light sweeps)
   • nothing keeps repainting while you work; colours and layouts stay, still and readable
   • List view: task names plain again (only the thin coloured line on the left stays); "Filtered:" strip removed —
     column filters stay on the column headings
   • kept: hover lift on buttons/tiles (instant, costs nothing when idle), menus, logos, the drop-down fixes */
document.head.insertAdjacentHTML('beforeend',`<style id="calm">
/* switch off every continuous animation and decorative pseudo-element in the app shell */
#main *,#main *::before,#main *::after,.sb *,.sb *::before,.sb *::after,.ov *,.ov *::before,.ov *::after,.tkcom,.tkcom *,.tkcom::after,.tkhubm,.tkhubm *,.mwpkm,.mwpkm *,.uidd,.uidd *,.m2vm,.m2vm *,.tkcfp,.tkcfp *{animation:none!important}
/* moving decorations: gone */
.uilv,.axfx,.hrfx,.lgfx,.tkbfx,.crfx,.chfx,.sbfx,.jwarr,.dh6 .dsearch:after,.tkb .kc:after,.tkb .kh:after,.tkb .kempty:before,.goal:before,.goal:after,.axk:after,.jwccard:after,.mwhero:before,.mwhero:after,.m2mine .m2hero:before,.m2mine .m2hero:after,.ov .tkpjp-h:after,.sb button[data-a="go"].on:after,.axnav .on:after,.tkcom.tkcom2:after{display:none!important}
/* still backgrounds instead of moving ones */
.tkb{background:#F4F6FB!important}
.tkb .kcol{backdrop-filter:none!important;background:#fff!important}
.dh6{background:transparent!important;box-shadow:none!important;padding:0!important}
.dh6 h1,.dh6 h2{background:none!important;-webkit-background-clip:initial!important;background-clip:initial!important;color:#101828!important}
.goal{background:linear-gradient(120deg,#0B4F6C,#1E3A8A)!important}
.mwhero,.m2mine .m2hero{background:linear-gradient(120deg,#4338CA,#7C3AED)!important}
.sb button[data-a="go"].on{background:#24408E!important}
.axhd{background:#F0FDF4!important}
.tkg-t thead th{background:#1E2B6B!important;background-attachment:scroll!important}
.wrcoin{animation:none!important}
.mwglow{animation:none!important;outline:2px solid #E8590C}
/* List view: plain task names (thin coloured line on the row stays) */
.tkg-t .tkg-r .tkg-open{background:none!important;box-shadow:none!important;padding:0!important;color:#101828!important;font-weight:600!important;transform:none!important}
/* "Filtered:" strip removed — filters live on the column headings */
.tkcf-bar{display:none!important}
</style>`);
