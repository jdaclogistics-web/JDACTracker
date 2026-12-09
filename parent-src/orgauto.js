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
