/* =====================================================================
   PHONE POLISH (audit 29 Nov) — applies to every login on screens ≤820px
   · profile button moved into More (no floating bubble over content)
   · tab rows fit the screen, shorter HR labels
   · KPI rows wrap into a grid instead of being cut
   · wide tables turn into readable cards with labels
   · scroll rows fade at the edge so it's clear there is more
   ===================================================================== */
const MP_SHORT={'Attendance & Leave':'Attendance','Employee Master':'Employees','Payroll & Rewards':'Payroll','Attendance sheet':'Sheet','Leave requests':'Leaves','Hikes & appraisals':'Hikes','Login credentials':'Logins','Performance marketing':'Ads','Purchases & expenses':'Purchases'};
function mpCardTables(){document.querySelectorAll('#main .xsheet table, #ov .xsheet table').forEach(t=>{if(t.dataset.mp)return;t.dataset.mp=1;
 const box=t.closest('.xsheet');if(!box||box.classList.contains('master')||t.closest('.wawrap'))return;
 const H=[...t.querySelectorAll('thead th')].map(x=>x.innerText.trim().replace(/\s+/g,' '));if(H.length<3)return;
 if(H.some(x=>/^(MON|TUE|WED|THU|FRI|SAT|SUN)\b/i.test(x)))return;const r0=t.querySelector('tbody tr');if(!r0||getComputedStyle(r0).display!=='table-row'||getComputedStyle(t.querySelector('thead')||t).display==='none')return;
 t.classList.add('mpc');box.classList.add('mpcbox');
 t.querySelectorAll('tbody tr, tfoot tr').forEach(tr=>{let i=0;[...tr.children].forEach(td=>{const span=+td.getAttribute('colspan')||1;const l=H[i]||'';if(l&&!td.dataset.l)td.dataset.l=l;if(!l||!td.innerText.trim())td.classList.add('mpn');if(td.querySelectorAll('button').length>1)td.classList.add('mpb');i+=span})})})}
function mpShorten(){if(!isMob())return;document.querySelectorAll('#main .hrg button, #main .hrsub button, #main .chips[role=tablist] button, #main .hrcard b').forEach(b=>{const n=[...b.childNodes].find(x=>x.nodeType===3&&MP_SHORT[x.textContent.trim()]);if(n)n.textContent=MP_SHORT[n.textContent.trim()]});
 const q=document.querySelector('#main .dsearch input#q');if(q)q.placeholder='Search anything…'}
const _renderMP=render;render=function(){const r=_renderMP.apply(this,arguments);try{if(isMob()){mpShorten();mpCardTables()}}catch(e){console.warn(e)}return r};
/* profile + switch / log out lives at the top of More instead of a floating bubble */
const _mobMoreMP=A.mobMore;A.mobMore=e=>{_mobMoreMP(e);const sh=document.querySelector('#ov .sheet');if(!sh||sh.querySelector('.mpme'))return;const me=P[S.me]||{};
 const row=document.createElement('button');row.className='mpme';row.dataset.a='whoSheet';row.innerHTML=`${av(nm(S.me))}<span><b>${h(nm(S.me))}</b><small>${h(me.r||me.team||'')}</small></span><em>Profile · switch · log out ›</em>`;
 const x=sh.querySelector('.x');sh.insertBefore(row,x?x.nextSibling:sh.firstChild)};
document.head.insertAdjacentHTML('beforeend',`<style>
html.mob .mwho{display:none!important}
.mpme{display:flex;align-items:center;gap:12px;width:100%;border:0;background:linear-gradient(135deg,#EEF2FF,#F8FAFF);border-radius:16px;padding:12px;margin:0 0 12px;text-align:left;font:inherit;cursor:pointer}
.mpme .av{width:44px;height:44px;font-size:15px;flex:none}.mpme span{flex:1;min-width:0}.mpme b{display:block;font-size:15.5px}.mpme small{font-size:12px;color:var(--mut)}.mpme em{font-style:normal;font-size:11.5px;font-weight:700;color:#1E3A8A;text-align:right;max-width:110px}
/* tab rows that should fit */
html.mob .mtt{display:flex;justify-content:space-between;gap:0!important;overflow:hidden!important}
html.mob .mtt>*{flex:1 1 auto;min-width:0;padding-left:4px!important;padding-right:4px!important;font-size:13.5px!important;white-space:nowrap;text-align:center}
html.mob #main .hrg:not(:has(.chips)){display:grid!important;grid-template-columns:repeat(3,1fr);gap:6px!important;overflow:visible!important}
html.mob #main .hrg:not(:has(.chips)) button{min-width:0;padding:9px 4px!important;font-size:13px!important;justify-content:center;white-space:nowrap}
html.mob #main .hrsub{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(70px,1fr));gap:6px!important;overflow:visible!important}
html.mob #main .hrsub button{min-width:0;padding:7px 4px!important;font-size:12.5px!important;justify-content:center;white-space:nowrap}
/* KPI rows wrap instead of being cut */
html.mob #main .stats{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(98px,1fr));gap:8px!important;overflow:visible!important;margin-left:0!important;margin-right:0!important;padding:0!important}
html.mob #main .stats>*{min-width:0!important;width:auto!important;padding:10px 10px!important}
html.mob #main .stats>* b{font-size:20px!important}html.mob #main .stats>* span{font-size:11.5px!important;white-space:normal!important}
html.mob #main .ckpi{display:grid!important;grid-template-columns:repeat(3,1fr);gap:6px!important;overflow:visible!important}html.mob #main .ckpi>*{min-width:0!important}
/* scroll rows: soft fade at the right edge shows there is more */
html.mob #main .car,html.mob #main .kchips,html.mob #main .chips[role=tablist],html.mob #main .cmppl,html.mob .wa4f,html.mob #main .axmchips{-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent);padding-right:24px}
/* wide tables → cards */
html.mob .mpcbox{overflow:visible!important;height:auto!important;max-height:none!important;border:0!important;background:none!important;box-shadow:none!important;padding:0!important}
html.mob table.mpc,html.mob table.mpc tbody,html.mob table.mpc tfoot{display:block;width:100%!important;min-width:0!important}
html.mob table.mpc thead{display:none}
html.mob table.mpc tr{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;background:#fff;border:1px solid #E6EAF2;border-radius:14px;padding:12px;margin-bottom:8px;box-shadow:0 2px 6px rgba(15,23,42,.04)}
html.mob table.mpc tfoot tr{background:#F1F5F9}
html.mob table.mpc td{display:block;border:0!important;padding:0!important;min-width:0!important;width:auto!important;text-align:left!important;white-space:normal!important;font-size:13.5px;background:none!important;position:static!important}
html.mob table.mpc td::before{content:attr(data-l);display:block;font:700 10.5px Inter,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#94A3B8;margin-bottom:2px}
html.mob table.mpc td:first-child{grid-column:1/-1;font-size:15px;font-weight:700;padding-bottom:6px!important;border-bottom:1px solid #F1F4F8!important}
html.mob table.mpc td:first-child::before{display:none}
html.mob table.mpc td.mpn::before{display:none}html.mob table.mpc td.mpn:empty{display:none}
html.mob table.mpc td:last-child.mpn{grid-column:1/-1;text-align:right!important}
html.mob table.mpc td .av{display:inline-grid}
html.mob table.mpc td.mpb{grid-column:1/-1;display:flex!important;flex-wrap:wrap;gap:6px;align-items:center}html.mob table.mpc td.mpb::before{width:100%}html.mob table.mpc td.mpb button{flex:1 1 auto;min-width:0;white-space:nowrap}
/* HR Consultancy section groups: label on top, chips wrap */
html.mob #main .hrtabs .hrg{display:block!important;margin-bottom:8px}
html.mob #main .hrtabs .hrg>*:not(.chips){display:block;margin:0 0 4px!important;width:auto!important;text-align:left!important;padding:0!important;position:static!important;transform:none!important}
html.mob #main .hrtabs .chips{flex-wrap:wrap!important;overflow:visible!important;-webkit-mask-image:none!important;mask-image:none!important;padding-right:0!important;gap:6px!important}
/* company money header: title on its own line, buttons small underneath */
html.mob .ldsec{flex-wrap:wrap;gap:6px!important}html.mob .ldsec>b{flex:1 1 100%}html.mob .ldsec>.sp{display:none}html.mob .ldsec .btn.sm{height:32px;padding:0 12px!important;font-size:12.5px!important}
/* small things */
html.mob body.jdwm #main::before{opacity:.03!important}
html.mob #main .car{scroll-snap-type:x mandatory}html.mob #main .car>*{scroll-snap-align:start}
</style>`);
/* Work access on phone: each person is one card with a short per-company summary; tap opens their access editor */
function mpWacc(){const w=document.querySelector('#main .wawrap');if(!w||w.dataset.mp)return;w.dataset.mp=1;const t=w.querySelector('table');if(!t)return;
 const H=[...t.querySelectorAll('thead th')].map(x=>x.innerText.trim());const box=document.createElement('div');box.className='mpwa';
 t.querySelectorAll('tbody tr').forEach(tr=>{const td=[...tr.children],chips=[];td.slice(1,H.length-1).forEach((c,i)=>{const e=c.querySelectorAll('.wk.edit').length,v=c.querySelectorAll('.wk.view').length,names=[...c.querySelectorAll('.wk')].map(x=>x.textContent.trim()).filter(Boolean),txt=c.innerText.trim();
   if(txt&&txt!=='—')chips.push(`<span><b>${h(coShort(['log','hr','gb','jup','studios'][i]||'')||H[i+1])}</b>${h(names.length?names.slice(0,3).join(', ')+(names.length>3?' +'+(names.length-3):''):txt.replace(/\s+/g,' '))}</span>`)});
  const b=document.createElement('button');b.className='mpwr';b.dataset.a=tr.dataset.a;b.dataset.k=tr.dataset.k;b.innerHTML=`${td[0].innerHTML}<div class="mpwc">${chips.join('')||'<em>Only the basics · Dashboard, Tasks, CRM, Chat, Tools</em>'}</div><i>›</i>`;box.appendChild(b)});
 w.replaceWith(box)}
const _renderMPW=render;render=function(){const r=_renderMPW.apply(this,arguments);try{if(isMob())mpWacc()}catch(e){console.warn(e)}return r};
document.head.insertAdjacentHTML('beforeend',`<style>
.mpwa{display:flex;flex-direction:column;gap:8px}
.mpwr{display:grid;grid-template-columns:auto 1fr auto;grid-template-rows:auto auto;align-items:center;column-gap:10px;row-gap:6px;width:100%;background:#fff;border:1px solid #E6EAF2;border-radius:14px;padding:11px 12px;text-align:left;font:inherit;cursor:pointer}
.mpwr>.av{grid-row:1;width:34px;height:34px}.mpwr>b{grid-row:1;font-size:14.5px}.mpwr>i{grid-row:1;grid-column:3;font-style:normal;color:#94A3B8;font-size:20px}
.mpwc{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:5px}.mpwc span{background:#EEF8F6;border-radius:8px;padding:3px 8px;font-size:12px;color:#0B5E58}.mpwc span b{margin-right:4px}.mpwc em{font-style:normal;font-size:12px;color:#94A3B8}
html.mob #main .hrtabs .hrg.hrmis{margin-left:0!important}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>html.mob #main .hrtabs .hrg>span{margin-left:0!important;padding-left:1px!important;clip-path:none!important;overflow:visible!important;text-indent:0!important}</style>`);
