/* ===================== CRM · phone view pass =====================
   Same features as the web, compacted for one-hand use:
   • Tabs: short labels that always fit (Insights · Leads · Chats · Calls) with live counts
   • Customer pop-up: full screen over the bottom bar, compact quick-edit grid, sticky Call / WhatsApp bar at the bottom
   • Calls desk: compact header, room for the bottom bar
   • Dashboard: the 5 cards that matter first, the rest folded under "More insights"; team table becomes cards */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{const m=isMob()&&S.v==='crm',open=m&&!!document.querySelector('.cmd');document.documentElement.classList.toggle('mcrmopen',open);
 if(m){const t=document.querySelector('.mtabs');if(t){const lab={dash:'Insights',board:'Leads',wa:'Chats',calls:'Calls'};t.querySelectorAll('button[data-t]').forEach(b=>{const k=b.dataset.t;if(!lab[k])return;const spans=b.querySelectorAll('span');const txt=[...spans].find(s=>/^[A-Za-z]/.test(s.textContent.trim()));if(txt)txt.textContent=lab[k]});
  const n=typeof kcWhy==='function'?cmList().filter(c=>!!kcWhy(c)).length:0,cb=t.querySelector('[data-t="calls"]');if(cb&&n&&!cb.querySelector('em'))cb.insertAdjacentHTML('beforeend',`<em class="mkc">${n}</em>`)}
  /* dashboard: fold secondary cards */
  const g=document.querySelector('.cdgrid');if(g&&!g.dataset.m){g.dataset.m=1;const keep=['kpi','ins','attn','target','funnel'],more=[...g.children].filter(c=>!keep.some(k=>c.classList.contains(k)));
   if(more.length){const d=document.createElement('details');d.className='mcdmore';d.open=!!S.mcdMore;d.innerHTML=`<summary>More insights · ${more.length}</summary>`;more.forEach(c=>d.appendChild(c));g.appendChild(d);d.addEventListener('toggle',()=>{S.mcdMore=d.open})}
   const ins=g.querySelector('.cdins');if(ins&&ins.children.length>3&&!S.mcdIns){[...ins.children].slice(3).forEach(x=>x.style.display='none');ins.insertAdjacentHTML('afterend',`<button class="lnk mcdall" data-a="mcdIns">Show all ${ins.children.length} findings</button>`)}
   /* team table → cards */
   const tt=g.querySelector('.cdc.team table');if(tt){const H=[...tt.querySelectorAll('thead th')].map(x=>x.textContent);const cards=[...tt.querySelectorAll('tbody tr')].map(tr=>{const td=[...tr.children];if(td.length<5)return `<div class="mtm un">${td.map(x=>x.innerHTML).filter(Boolean).join(' · ')}</div>`;
    return `<div class="mtm"><div class="mtmh">${td[0].innerHTML}<span class="sp"></span>${td[1].innerHTML}</div><div class="mtmg">${td.slice(2).map((x,i)=>`<div class="${x.className}"><b>${x.innerHTML}</b><span>${h(H[i+2]||'')}</span></div>`).join('')}</div></div>`}).join('');tt.closest('.cdtw').outerHTML=`<div class="mtms">${cards}</div>`}}
 }}catch(x){}return o}}
A.mcdIns=()=>{S.mcdIns=1;render()};
document.head.insertAdjacentHTML('beforeend',`<style>
@media(max-width:820px){
 /* tabs fit */
 html.mob .mtabs{display:grid!important;grid-template-columns:repeat(4,1fr)!important;overflow:visible!important}
 html.mob .mtabs button{flex:none!important;min-width:0;padding:8px 2px!important;font-size:13px!important;gap:4px!important;justify-content:center;white-space:nowrap}
 html.mob .mtabs button>span:first-child{font-size:13px}html.mob .mtabs button svg{width:15px;height:15px}
 html.mob .mtabs em,html.mob .mtabs .kcbadge{font-size:10.5px!important;padding:0 5px!important;min-width:0!important}
 .mkc{font-style:normal;background:#C2410C;color:#fff;border-radius:999px;margin-left:2px}
 /* customer pop-up: full screen, compact */
 html.mcrmopen .mnav,html.mcrmopen .bnav,html.mcrmopen .fab,html.mcrmopen [data-a="waNew"].fab{display:none!important}
 html.mob .cmd.lp{z-index:90!important;inset:0!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:100%!important;max-width:none!important;height:100%!important;max-height:none!important;transform:none!important;border-radius:0!important;padding-bottom:84px!important;animation:none}
 html.mob .cmd.lp .cmdh{position:sticky;top:0;z-index:3;padding:12px 14px!important}html.mob .cmd.lp .cmdh b{font-size:17px}
 html.mob .cmd.lp .lpa{position:fixed;left:0;right:0;bottom:0;z-index:4;margin:0!important;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#fff;box-shadow:0 -6px 20px rgba(16,24,40,.12)}
 html.mob .cmd.lp .lpa a,html.mob .cmd.lp .lpa button{padding:13px!important;font-size:15px!important}
 html.mob .cmd.lp .cmdg{display:grid!important;grid-template-columns:1fr 1fr;gap:6px!important;margin-top:10px}
 html.mob .cmd.lp .cmdg label{padding:6px 10px!important;border-radius:12px!important;font-size:10.5px!important;min-height:0!important}
 html.mob .cmd.lp .cmdg select,html.mob .cmd.lp .cmdg input{min-height:30px!important;height:30px;padding:0 4px!important;font-size:14px!important;border:0!important;background:transparent!important;margin:2px 0 0!important}
 html.mob .cmd.lp .lpnin textarea::placeholder{font-size:13px}
 html.mob .cmd.lp .lpt{display:flex!important;overflow-x:auto;gap:2px}html.mob .cmd.lp .lpt button{font-size:13px!important;padding:7px 10px!important}
 html.mob .cmd.lp .lptop.bar button{font-size:12.5px!important}
 html.mob .cjstats{grid-template-columns:repeat(2,1fr)}
 html.mob .cmd.lp .cmdm.big{max-height:none}
 /* calls desk */
 html.mob .wa3.kc .kcbody{padding-bottom:20px!important}html.mob .wa3.kc .kcd{height:auto}html.mob .kch{gap:6px;padding:8px 10px}html.mob .kch b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}html.mob .kch .xs{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 html.mob .kccall{padding:9px 14px!important;font-size:14px!important}html.mob .kcbody{padding:10px!important}
 html.mob .kcouts button{padding:7px 9px;font-size:12.5px}html.mob .kcf{flex-direction:column;gap:0}
 html.mob .kcl .kcstats span{font-size:9.5px}
 /* dashboard */
 html.mob .cdtop{gap:6px}html.mob .cdtop b{font-size:15px}html.mob .cdbtn{padding:6px 10px;font-size:12px}
 html.mob .cdc{padding:12px;border-radius:14px}html.mob .cdk b{font-size:18px}html.mob .cdk>div{padding:8px}
 html.mob .cdins>div{padding:8px}html.mob .cdins b{font-size:13px}.mcdall{display:block;margin:8px auto 0}
 .mcdmore{grid-column:1/-1}.mcdmore>summary{list-style:none;cursor:pointer;text-align:center;font-weight:800;color:#24408E;background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px}.mcdmore>summary::-webkit-details-marker{display:none}.mcdmore[open]>summary{margin-bottom:12px}.mcdmore>.cdc{margin-bottom:12px}
 .mtms{display:flex;flex-direction:column;gap:8px}.mtm{border:1px solid #EEF1F6;border-radius:12px;padding:10px}.mtm.un{color:#B45309;font-size:13px;font-weight:700}.mtmh{display:flex;align-items:center;gap:6px;font-size:14px;margin-bottom:6px}
 .mtmg{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.mtmg>div{background:#FAFBFD;border-radius:8px;padding:5px 6px;min-width:0}.mtmg b{display:block;font-size:13px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mtmg b small{display:none}.mtmg span{font-size:9.5px;color:var(--mut);text-transform:uppercase}.mtmg .bad b{color:#C0392B}
 html.mob #main[data-v="crm"]{padding-bottom:110px}
}
</style>`);
