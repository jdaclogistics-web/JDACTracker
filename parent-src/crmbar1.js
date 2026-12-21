
/* 21 Dec (Darshan): CRM top bar (Dashboard · Board · List · WhatsApp · Calls · Everyone · All sources · All time · Recovery · Select · Dialer · New …)
   always stays on ONE row on desktop — "New company" must never drop to a second row. Tighter spacing on smaller screens;
   if a screen is still too narrow, the row scrolls sideways instead of wrapping. Phone view (html.mob) is unchanged. */
document.head.insertAdjacentHTML('beforeend',`<style>
html:not(.mob) .cmbar{flex-wrap:nowrap!important;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;gap:8px!important}
html:not(.mob) .cmbar>*{flex:0 0 auto}
html:not(.mob) .cmbar>.sp{flex:1 1 0;min-width:4px}
html:not(.mob) .cmbar button,html:not(.mob) .cmbar .btn,html:not(.mob) .cmbar select{white-space:nowrap}
html:not(.mob) .cmbar::-webkit-scrollbar{height:4px}html:not(.mob) .cmbar::-webkit-scrollbar-thumb{background:#CBD2E0;border-radius:4px}
@media (max-width:1919px){html:not(.mob) .cmbar .hide-m{display:none!important}}
@media (max-width:1600px){html:not(.mob) .cmbar{gap:6px!important}html:not(.mob) .cmbar .cseg button{padding-left:10px;padding-right:10px}html:not(.mob) .cmbar>.btn,html:not(.mob) .cmbar>button{padding-left:11px;padding-right:11px}}
@media (max-width:1400px){html:not(.mob) .cmbar .cseg button{padding-left:7px;padding-right:7px;font-size:13px}html:not(.mob) .cmbar>.btn,html:not(.mob) .cmbar>button{padding-left:9px;padding-right:9px;font-size:13px}}
</style>`);
