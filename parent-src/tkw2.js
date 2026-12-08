/* ===================== Task window tidy (Darshan, 8 Dec 11:12) =====================
   • Task name is editable: click the title (✎) → type → Enter / click outside saves (logged in history).
   • "Assigned to" is one slim line.
   • Person dropdowns: the task's team first, then "Other people" (all active staff) — anyone can still be picked. */
const tkwId=()=>{const x=document.querySelector('#ov .tkw [data-id]');return x&&x.dataset.id};
document.addEventListener('click',e=>{const h2=e.target.closest&&e.target.closest('#ov .tkw .tkh h2, #ov .tkw > h2, #ov .tkw h2.tkwt');if(!h2||h2.querySelector('input'))return;
 const t=(D.tasks||[]).find(x=>x.id===tkwId());if(!t||!(isAdm()||t.o===S.me||t.by===S.me))return;
 const old=t.t;h2.innerHTML=`<input class="tkwti" value="${h(old)}" maxlength="200" aria-label="Task name">`;const i=h2.querySelector('input');i.focus();i.select();
 let done=false;const fin=ok=>{if(done)return;done=true;const v=i.value.trim();if(ok&&v&&v!==old){t.t=v;t.updatedAt=new Date().toISOString();try{tkLog(t,{k:'ev',e:'own',t:'Renamed: “'+old+'” → “'+v+'”'})}catch(_){}save();toast('Task name updated');try{tkRe(t)}catch(_){render()}}else h2.textContent=old};
 i.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();fin(true)}if(ev.key==='Escape')fin(false)});i.addEventListener('blur',()=>fin(true))});
/* title hint */
new MutationObserver(()=>{const h2=document.querySelector('#ov .tkw .tkh h2, #ov .tkw > h2');if(!h2||h2.dataset.ed)return;const t=(D.tasks||[]).find(x=>x.id===tkwId());if(!t||!(isAdm()||t.o===S.me||t.by===S.me))return;h2.dataset.ed=1;h2.classList.add('tkwt');h2.title='Click to rename the task'}).observe(document.body,{childList:true,subtree:true});
/* person dropdowns: team first, then everyone else (active) */
tkTrimWho=function(root){(root||document).querySelectorAll('select[data-tkge="o"],#tkreasS').forEach(s=>{const t=(D.tasks||[]).find(x=>x.id===s.dataset.id);if(!t)return;const sig=String(t.proj)+(t.pj||'')+t.o;if(s.dataset.trim===sig)return;s.dataset.trim=sig;
 const team=new Set(tkTeamPPL(t)),act=typeof tkStaffKeys==='function'?tkStaffKeys():[],cur=t.o;const blank=[...s.options].some(o=>o.value==='');
 const A1=[...team].filter(k=>P[k]).sort((a,b)=>nmF(a).localeCompare(nmF(b))),B=[];  /* team members only (Darshan, 8 Dec 11:22) */
 if(cur&&!A1.includes(cur)&&!B.includes(cur))A1.unshift(cur);
 const tn=(t.pj&&tkPj(t.pj))?'This task’s teams':(projN(t.proj)||'Team');
 s.innerHTML=(blank?'<option value="">—</option>':'')+`<optgroup label="${h(tn)}">${A1.map(k=>`<option value="${k}" ${k===cur?'selected':''}>${h(nmF(k))}</option>`).join('')}</optgroup>`+(B.length?`<optgroup label="Other people">${B.map(k=>`<option value="${k}" ${k===cur?'selected':''}>${h(nmF(k))}</option>`).join('')}</optgroup>`:'')})};
document.head.insertAdjacentHTML('beforeend',`<style>
#ov .tkw h2.tkwt{cursor:text;border-radius:8px;padding:2px 4px;margin-left:-4px}#ov .tkw h2.tkwt:hover{background:#F5F8FF;box-shadow:inset 0 0 0 1px #D9E3FF}#ov .tkw h2.tkwt:hover:after{content:' ✎';font-size:.7em;color:#98A2B3}
.tkwti{width:100%;font:inherit;font-size:inherit;font-weight:inherit;border:1.5px solid #24408E;border-radius:8px;padding:4px 8px;outline:0;background:#fff}
#ov .tkreas{display:flex!important;align-items:center;gap:10px;background:#fff!important;border:1px solid var(--line,#E4E7EC)!important;border-radius:10px!important;padding:6px 6px 6px 12px!important;margin:8px 0!important}
#ov .tkreas label{margin:0!important;font-size:11.5px!important;font-weight:700;color:#667085;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap}
#ov .tkreas select{flex:1;min-width:0;height:36px!important;min-height:0!important;font-size:14px!important;border-radius:8px!important;padding:0 10px!important}
#ov .tkreas small{display:none!important}
</style>`);
/* XENMAG team is shown as "IT Team" (Darshan, 8 Dec 11:40) — display name only; the stored name stays XENMAG so
   XENMAG staff access keeps working. Team list, chips, chat and dropdowns all read p.n. */
const tkItName=()=>{let ch=0;(D.projects||[]).forEach(p=>{if((p.id==='xenmag'||/^xenmag$/i.test(String(p.n||'')))&&p.n!=='IT Team'){p.n='IT Team';ch=1}});(D.groups||[]).forEach(g=>{if(/^xenmag$/i.test(String(g.n||''))){g.n='IT Team';ch=1}});return ch};
{const _r=render;render=function(){try{tkItName()}catch(x){}return _r.apply(this,arguments)}}
