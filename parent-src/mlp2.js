/* ===================== Phone: simple, compact lead window + task window (23 Dec 2026, Darshan) =====================
   Lead (CRM) on the phone:
   • Small header; Call · WhatsApp · Email · ✨ AI in one slim bar at the bottom.
   • Stage / owner / source / campaign / value / "where it came from" fold into ONE line ("Open · Imran · Facebook lead ad  Edit ▾").
   • Note box is one line; the long last-note preview is gone (it is in Notes already).
   • New ✨ AI tab — the same AI as the web window: quotations (WhatsApp / mail), replies, follow-ups, summary.
   Task window on the phone: smaller type, one-line action buttons, tighter details grid, subtasks that use the full width. */
function mlpFix(){if(!(typeof isMob==='function'&&isMob()))return;const a=document.querySelector('.cmd.lp');if(!a||a.classList.contains('lpw2'))return;const c=(D.wa||[]).find(x=>x.id===a.dataset.lid);if(!c)return;
 const parts=[...a.querySelectorAll(':scope>.cmdg,:scope>.cmsegbtn,:scope>.lpad')];let d=a.querySelector(':scope>details.mlpx');
 if(parts.length){if(!d){d=document.createElement('details');d.className='mlpx';parts[0].before(d);d.addEventListener('toggle',()=>{S.mlpOpen=d.open})}if(S.mlpOpen)d.open=true;parts.forEach(p=>d.appendChild(p))}
 if(d){const sm=`<summary><span class="mlpl">Stage · owner · source · campaign · value</span><em>Edit</em></summary>`;
  const s0=d.querySelector(':scope>summary');if(!s0)d.insertAdjacentHTML('afterbegin',sm);else if(s0.outerHTML!==sm)s0.outerHTML=sm}
 const t=a.querySelector('.lpt');if(t&&!t.querySelector('[data-t="ai"]'))t.insertAdjacentHTML('beforeend',`<button data-a="cmTab" data-t="ai" class="${S.cmtab==='ai'?'on':''}">✨ AI</button>`);
 const bar=a.querySelector('.lpa');if(bar&&!bar.querySelector('.mlpaib'))bar.insertAdjacentHTML('beforeend',`<button class="mlpaib" data-a="cmTab" data-t="ai">✨ AI</button>`);
 if(S.cmtab==='ai'){if(t)t.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t==='ai'));const body=a.querySelector('.lpbody');
  if(body&&typeof lwAI==='function'){const html=`<div class="mlpai"><div class="lwfeed" id="lwfeed">${lwAI(c)}</div>${lwBar(c)}</div>`;if(body.dataset.ai!==html.length+':'+(LPAI[c.id]||[]).length){body.innerHTML=html;body.dataset.ai=html.length+':'+(LPAI[c.id]||[]).length;const f=body.querySelector('.lwfeed');if(f)f.scrollTop=f.scrollHeight}}}}
new MutationObserver(()=>{try{mlpFix()}catch(x){}}).observe(document.body,{childList:true,subtree:true});
document.head.insertAdjacentHTML('beforeend',`<style>
/* ---- phone: lead window ---- */
html.mob .cmd.lp{font-size:14px}
html.mob .cmd.lp .cmdh{padding:10px 12px!important;gap:10px!important;min-height:0!important}
html.mob .cmd.lp .cmdh .sfav.big{width:38px!important;height:38px!important;font-size:15px!important;flex:none}
html.mob .cmd.lp .cmdh b{font-size:17px!important;line-height:1.2}
html.mob .cmd.lp .cmdh .xs{font-size:12px!important}
html.mob .cmd.lp .lphs{gap:4px!important;margin-top:4px!important;flex-wrap:wrap}
html.mob .cmd.lp .lphs>span{font-size:11px!important;padding:1px 7px!important}
html.mob .cmd.lp .cmdh .ib{width:34px!important;height:34px!important}
html.mob details.mlpx{margin:8px 12px 0;border:1px solid #E4E7EC;border-radius:12px;background:#fff}
html.mob details.mlpx>summary{list-style:none;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:9px 12px;font-size:13px;font-weight:600;color:#344054;cursor:pointer}
html.mob details.mlpx>summary::-webkit-details-marker{display:none}
html.mob details.mlpx>summary>.mlpl{color:#667085;font-weight:600;font-size:12.5px}
html.mob details.mlpx>summary>em{margin-left:auto;font-style:normal;color:#24408E;font-size:12.5px}
html.mob details.mlpx>summary>em:after{content:' ▾'}html.mob details.mlpx[open]>summary>em:after{content:' ▴'}
html.mob details.mlpx[open]{padding-bottom:8px}html.mob details.mlpx .cmdg{margin:0 8px!important;gap:6px!important}
html.mob details.mlpx .cmdg label,html.mob details.mlpx .cmdg>div{padding:6px 10px!important;font-size:10.5px!important}
html.mob details.mlpx .cmdg select,html.mob details.mlpx .cmdg input{font-size:14px!important;min-height:30px!important;padding-top:0!important;padding-bottom:0!important}
html.mob details.mlpx .cmsegbtn{margin:8px 8px 0!important;font-size:12.5px!important;padding:6px 10px!important}
html.mob details.mlpx .lpad{margin:8px 8px 0!important;padding:8px 10px!important;font-size:12.5px!important}
html.mob .cmd.lp .lpnb2{margin:8px 12px 0!important;padding:6px 8px!important;border-radius:12px!important}
html.mob .cmd.lp .lpnb2{display:none!important}
html.mob .cmd.lp .lpnb2 textarea{font-size:14px!important;min-height:34px!important;padding:6px 8px!important}
html.mob .cmd.lp .lpnb2 .btn,html.mob .cmd.lp .lpnb2 button{min-height:34px!important;padding:4px 12px!important;font-size:13px!important}
html.mob .cmd.lp .lpt{margin:8px 12px 0!important;padding:3px!important;overflow-x:auto;flex-wrap:nowrap!important;scrollbar-width:none}
html.mob .cmd.lp .lpt::-webkit-scrollbar{display:none}
html.mob .cmd.lp .lpt button{font-size:13px!important;padding:6px 11px!important;white-space:nowrap;flex:none}
html.mob .cmd.lp .lpbody{padding:8px 12px 80px!important}
html.mob .cmd.lp .lpg{grid-template-columns:repeat(4,1fr)!important;gap:6px!important}
html.mob .cmd.lp .lpg>div{padding:7px 8px!important;border-radius:10px!important}
html.mob .cmd.lp .lpg b{font-size:13px!important;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html.mob .cmd.lp .lpg span{font-size:10.5px!important;line-height:1.2;display:block}
html.mob .cmd.lp .lpnext{padding:8px 12px!important;margin-top:8px!important;border-radius:12px!important}
html.mob .cmd.lp .lpnext b{font-size:15px!important}html.mob .cmd.lp .lpnext small{font-size:10px!important}
html.mob .cmd.lp .lpfu{padding:6px 2px!important;font-size:13px!important}
html.mob .cmd.lp .lpbox{padding:10px 12px!important;margin-top:8px!important;border-radius:12px!important}
html.mob .cmd.lp .lph{font-size:11px!important;margin-bottom:6px!important}
html.mob .cmd.lp .lpq{font-size:14px!important;margin:0!important}
html.mob .cmd.lp .lpadd input{min-height:36px!important;font-size:14px!important}html.mob .cmd.lp .lpadd .btn{min-height:36px!important}
html.mob .cmd.lp .lptop button{font-size:12.5px!important;padding:4px 10px!important}
html.mob .cmd.lp .lpn{font-size:13px!important;padding:8px 10px!important}
html.mob .cmd.lp .lpa{gap:6px!important;padding:6px 8px calc(6px + env(safe-area-inset-bottom))!important}
html.mob .cmd.lp .lpa>a,html.mob .cmd.lp .lpa>button{min-height:42px!important;height:42px!important;font-size:13px!important;gap:4px!important;white-space:nowrap;overflow:hidden;border-radius:12px!important;padding:0 6px!important}
html.mob .cmd.lp .lpa svg{width:17px!important;height:17px!important}
html.mob .cmd.lp .cmda.lpa[data-ct]{grid-template-columns:1fr 1fr 1fr 1fr!important}
.mlpaib{background:linear-gradient(135deg,#EEF2FF,#F5EEFF)!important;color:#5B3CC4!important;border:1px solid #D9D0F7!important;font-weight:700}
html.mob .mlpai{display:flex;flex-direction:column;min-height:calc(100vh - 330px)}html.mob .mlpai .lwfeed{flex:1;padding:4px 0}
html.mob .mlpai .lwbar{position:sticky;bottom:60px;border:1px solid #E4E7EC;border-radius:12px;padding:8px}
html.mob .mlpai .lwchips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}html.mob .mlpai .lwchips button{flex:none}
html.mob .mlpai .lwa{max-width:100%}html.mob .mlpai .lwaa .btn{flex:1 1 30%;min-height:36px;font-size:12px!important;padding:0 6px!important;white-space:nowrap}
html.mob .mlpai .lwin textarea{font-size:14px!important;min-height:40px!important}html.mob .mlpai .lwin .btn{min-height:40px!important;font-size:14px!important}html.mob .mlpai .lwchips button{font-size:12px!important}
/* ---- phone: task window ---- */
html.mob #ov .tkw .tkh{gap:8px!important}
html.mob #ov .tkw .tkp span,html.mob #ov .tkw .tkp>*{font-size:11px!important;padding:2px 8px!important}
html.mob #ov .tkw h2.tkwt{font-size:19px!important;line-height:1.25!important;margin:6px 0 2px!important}
html.mob #ov .tkw .tkst{font-size:12px!important;gap:6px!important}
html.mob #ov .tkw .tkact{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto;gap:6px!important;scrollbar-width:none;padding-bottom:2px}
html.mob #ov .tkw .tkact::-webkit-scrollbar{display:none}
html.mob #ov .tkw .tkact>*{flex:none!important;min-height:36px!important;height:36px!important;font-size:13px!important;padding:0 12px!important;border-radius:10px!important;white-space:nowrap}
html.mob #ov .tkw .w3p{border-radius:12px!important}
html.mob #ov .tkw .w3p .w3r{padding:7px 10px!important;min-height:0!important}
html.mob #ov .tkw .w3p .w3l{font-size:10px!important;letter-spacing:.04em}
html.mob #ov .tkw .w3p .w3v,html.mob #ov .tkw .w3p .w3txt,html.mob #ov .tkw .w3p select{font-size:13.5px!important}
html.mob #ov .tkw .w3p .av{width:22px!important;height:22px!important;font-size:9px!important}
html.mob #ov .tkw .w3p select[data-gby]{display:none!important}
html.mob #ov .tkw .tksec{padding:10px 12px!important;margin-top:8px!important;border-radius:12px!important}
html.mob #ov .tkw .tksh{font-size:13px!important}
html.mob #ov .tkw .tkdesc{font-size:13.5px!important;line-height:1.45!important}
html.mob #ov .tkw .sbr{display:grid!important;grid-template-columns:22px 1fr auto auto!important;gap:4px 8px!important;align-items:center;padding:6px 0!important}
html.mob #ov .tkw .sbr .sbgrip,html.mob #ov .tkw .sbr .sbx{display:none!important}
html.mob #ov .tkw .sbr .sbt{font-size:14px!important;line-height:1.3;min-width:0;word-break:break-word}
html.mob #ov .tkw .sbr .sbic{height:28px!important;min-width:28px!important;font-size:11px!important;padding:0 7px!important}
html.mob #ov .tkw .sbr .sbic b{font-size:11px!important;white-space:nowrap}
html.mob #ov .tkw .sbcb{width:20px!important;height:20px!important}
html.mob #ov .tkw .tdep,html.mob #ov .tkw .w4files{padding:10px 12px!important;margin-top:8px!important;font-size:13px!important}
html.mob #ov .tkw .tbdelw{min-height:38px!important;font-size:13px!important;margin-top:8px!important}
html.mob #ov .tkw .w4tabs button{font-size:13px!important;padding:8px 10px!important}
</style>`);
