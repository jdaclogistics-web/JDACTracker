/* 9 Dec (Darshan): anyone active in the Employee Master shows on the org chart automatically. A department that is not one of
   the fixed seven gets its own branch under Darshan sir. Aman = Alliances, reporting straight to Darshan sir. */
if(!DEPTS.some(d=>d[0]==='Alliances'))DEPTS.push(['Alliances','#B54708']);
function orgAman(){if(!D.emp)return;const a=D.emp.find(e=>e.k==='aman'||/^aman\b/i.test(e.n||''));if(a&&(a.unit!=='Alliances'||a.lead!=='darshan')){a.unit='Alliances';a.lead='darshan';save()}}
orgAman();
{const _o=pOrg;pOrg=function(){orgAman();let html=_o.apply(this,arguments);
 const FIX=['HR','Operations','Customer Success','Marketing','Warehouse · Pune','Goa Team','Accounts'];
 const A0=(D.emp||[]).filter(e=>e.st==='Active');const units=[...new Set(A0.map(e=>e.unit||'Other').filter(u=>!FIX.includes(u)))];
 if(!units.length)return html;const DC=Object.fromEntries(DEPTS),col=u=>DC[u]||'#475467';
 const card=e=>`<button class="ocard" data-a="empView" data-id="${e.id}" style="--oc:${col(e.unit||'Other')}">${av(e.n)}<div><b>${h(e.n)}</b><span>${h(e.desig||'')}</span>${e.id?`<em>${e.id}</em>`:''}</div></button>`;
 if(!isMob()){const extra=units.map(u=>{const M=A0.filter(e=>(e.unit||'Other')===u);return `<li><div class="odept" style="--oc:${col(u)}">${h(u)}<small>${M.length}</small></div><div class="oladder" style="--oc:${col(u)}">${M.map(card).join('')}</div></li>`}).join('');
  const i=html.indexOf('</ul></li></ul></div>');return i<0?html:html.slice(0,i)+extra+html.slice(i)}
 const extra=units.map(u=>{const M=A0.filter(e=>(e.unit||'Other')===u),op=!!(S.orgO||{})[u];
  return `<div class="omd" style="--oc:${col(u)}"><button class="omdh" data-a="orgTg" data-k="${h(u)}" aria-expanded="${op}"><i></i><b>${h(u)}</b><span>${M.length}</span><em>${M.map(e=>h(e.n.split(' ')[0])).join(', ')}</em><u>${op?'▴':'▾'}</u></button>${op?`<div class="omdl">${M.map(e=>`<button class="omdp" data-a="empView" data-id="${e.id}">${av(e.n)}<span><b>${h(e.n)}</b><small>${h(e.desig||'')}</small></span></button>`).join('')}</div>`:''}</div>`}).join('');
 return html.replace(/<\/div>\s*$/,extra+'</div>')}}
/* 9 Dec (Darshan): Om Adsul has exited — off login credentials, org chart, payroll and every active list */
function omAdsulExit(){if(!D.emp)return;const e=D.emp.find(x=>x.k==='omadsul'||/^om\s+adsul/i.test(x.n||''));if(e&&(e.st!=='Exited'||e.login!=='Closed')){e.st='Exited';e.login='Closed';e.dox=e.dox||'2026-12-09';save()}}
omAdsulExit();
/* 9 Dec (Darshan): Employee Master — Status is a drop-down (Active / Exited) right in the list; saved on the server too.
   Long designations wrap instead of running over the Joining column. */
document.addEventListener('change',async ev=>{const t=ev.target;if(!t.dataset||t.dataset.ch!=='empSt')return;const e=(D.emp||[]).find(x=>x.id===t.dataset.id);if(!e)return;const v=t.value;if(e.st===v)return;
 e.st=v;if(v==='Exited'){e.dox=e.dox||TODAY;e.login='Closed'}else{e.dox='';if(e.login==='Closed')e.login='Logged in'}
 if(typeof logA==='function')logA((v==='Exited'?'Marked exited: ':'Marked active: ')+e.id);save();render();toast(e.n+' is now '+v);
 try{if(typeof LIVE!=='undefined'&&LIVE&&LV.ok&&e.rid){await lapi('PATCH','/api/admin/employees/'+e.rid,{active:v==='Active'?1:0,exit_date:v==='Exited'?e.dox:''});toast('Saved on the server ✓')}}catch(x){toast('Not saved on the server: '+x.message)}});
document.head.insertAdjacentHTML('beforeend',`<style>
.xsheet.master td.desg{white-space:normal!important;min-width:170px;max-width:240px;line-height:1.3}
.stsel{min-height:32px!important;min-width:96px!important;width:auto!important;border-radius:20px!important;padding:3px 8px 3px 12px!important;font-weight:700!important;font-size:12.5px!important;font-family:inherit!important;border:1px solid transparent;cursor:pointer;text-indent:0!important}
.stsel.on{background:#E7F6EE!important;color:#0B7A4B!important;border-color:#BFE6D1!important}.stsel.off{background:#FDECEC!important;color:#B42318!important;border-color:#F6C7C3!important}
</style>`);
