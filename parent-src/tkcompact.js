/* ===================== Tasks (web) · compact header like the CRM =====================
   The teams chip row and the "team members" row are replaced by one team picker in the toolbar:
   [● OPS LOGISTICS · 4 👥👥👥 ▾]  List · Kanban  Person  …  + Project  + Add task
   Tap it → list of all teams with task counts, and "Manage members" for the team you are in. */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{if(!isMob()&&S.v==='tasks')tkCompact()}catch(x){console.warn('tkCompact',x)}return o}}
function tkCompact(){const tt=document.querySelector('#main .tteam'),tool=document.querySelector('#main .ktool');if(!tt||!tool||tool.querySelector('.tkpick'))return;
 const chips=[...tt.querySelectorAll('[data-a="kp"]')].map(b=>{const cs=b.querySelector('span'),cnt=cs?cs.textContent.trim():'',i=b.querySelector('i');return {t:b.dataset.t,n:b.textContent.replace(cnt,'').trim()+' '+cnt,c:i?getComputedStyle(i).backgroundColor:'#24408E',on:b.classList.contains('on')}});
 window.TKCH=chips;const cur=chips.find(c=>c.on)||chips[0];if(!cur)return;
 const mem=document.querySelector('#main .pjmem'),av=mem?[...mem.querySelectorAll('.pjmp .av')].slice(0,4).map(a=>a.outerHTML).join(''):'',mn=mem?mem.querySelectorAll('.pjmp').length:0;
 const nm0=cur.n.replace(/\s*\d+\s*$/,'');
 tool.insertAdjacentHTML('afterbegin',`<button class="tkpick" data-a="tkPick" style="--pc:${cur.c}"><i></i><span><b>${h(nm0)}</b><small>${cur.t==='all'?'All teams':mn+' member'+(mn===1?'':'s')}</small></span>${av?`<span class="tkav">${av}</span>`:''}<em>▾</em></button>`);
 tt.style.display='none';if(mem)mem.style.display='none'}
A.tkPick=()=>{const L=window.TKCH||[],memBtn=document.querySelector('#main .pjmem [data-a="projMem"]');
 sheet(`<h2>Teams</h2><div class="tkpl">${L.map(c=>{const nm0=c.n.replace(/\s*\d+\s*$/,''),cnt=(c.n.match(/(\d+)\s*$/)||[])[1]||'';return `<button class="${c.on?'on':''}" data-a="tkPickGo" data-t="${h(c.t)}" style="--pc:${c.c}"><i></i><b>${h(nm0)}</b>${cnt?`<em>${cnt}</em>`:''}</button>`}).join('')}</div>
 ${memBtn?`<button class="btn sec w" style="margin-top:12px" data-a="projMem" data-id="${memBtn.dataset.id}">👥 Manage members of this team</button>`:''}`)};
A.tkPickGo=e=>{closeM();A.kp({dataset:{t:e.dataset.t}})};
document.head.insertAdjacentHTML('beforeend',`<style>
.tkpick{display:inline-flex;align-items:center;gap:10px;border:1px solid var(--line);background:#fff;border-radius:14px;padding:6px 12px 6px 10px;font:inherit;cursor:pointer;margin-right:8px;min-height:44px;max-width:340px}
.tkpick:hover{border-color:#B9C6E4}.tkpick>i{width:10px;height:10px;border-radius:50%;background:var(--pc);flex:none}
.tkpick span:first-of-type{display:flex;flex-direction:column;text-align:left;min-width:0}.tkpick b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tkpick small{font-size:11.5px;color:var(--mut)}
.tkav{display:flex;margin-left:2px}.tkav .av{width:24px!important;height:24px!important;font-size:9.5px!important;margin-left:-7px;border:2px solid #fff}.tkpick em{font-style:normal;color:#667085;font-size:12px}
.ktool{flex-wrap:nowrap!important}.ktool [data-a="tbOpen"]{font-size:0!important;gap:0!important;padding:0 10px!important}.ktool [data-a="tbOpen"] svg{width:16px;height:16px}
.tkpick{flex:none!important;min-width:180px}.ktool .vsw{flex:none}.ktool .vsw button{white-space:nowrap}.tkpick b{max-width:170px}
@media(max-width:1350px){.ktool .tlbl2,.ktool .thint{display:none!important}.ktool select{max-width:140px}.tkav{display:none!important}.tkpick{min-width:140px!important}}
@media(max-width:1100px){.ktool select{max-width:115px!important;min-width:100px!important}.tkpick{min-width:120px!important;max-width:150px}.ktool .vsw button{padding-left:10px!important;padding-right:10px!important}}
@media(max-width:1200px){.ktool [data-a="projNew"]{font-size:0!important;padding:0 10px!important}.ktool [data-a="projNew"] svg{width:16px;height:16px}}
.ktool .btn{flex:none!important;white-space:nowrap}.ktool select{flex:0 1 160px!important;min-width:110px}
.tkpl{display:flex;flex-direction:column;gap:2px;margin-top:8px;max-height:60vh;overflow-y:auto}.tkpl button{display:flex;align-items:center;gap:10px;border:0;background:none;border-radius:12px;padding:10px 12px;font:inherit;text-align:left;cursor:pointer}.tkpl button:hover{background:#F2F4F7}.tkpl button.on{background:#EEF3FF}
.tkpl i{width:10px;height:10px;border-radius:50%;background:var(--pc)}.tkpl b{flex:1;font-size:14.5px}.tkpl em{font-style:normal;font-weight:700;color:var(--mut);background:#F2F4F7;border-radius:999px;padding:1px 9px;font-size:12px}
</style>`);
