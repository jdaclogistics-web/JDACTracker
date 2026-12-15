/* ===================== Tasks · project members + one ⚙ settings menu =====================
   Team = department. A project can be limited to some people of the team:
   • New / edit project → tick who is in it (default: the whole team). "General" is always the whole team.
   • People outside a project don't see the project or its tasks (unless the task is given to them or by them).
     Darshan sir & Nameera see everything.
   • New task: "Who?" shows only the project's people.
   ⚙ next to the team picker opens one Settings menu: Stages & automation · Projects · Team members · Task forms · New team. */
const tkPjMem=p=>{if(!p)return null;if(p.gen||!Array.isArray(p.m)||!p.m.length)return null;return p.m};
const tkPjSees=(p,k)=>{k=k||S.me;const m=tkPjMem(p);if(!m)return true;return ['darshan','nameera'].includes(k)||m.includes(k)};
function tkWhoPj(p,cur){const base=tkWhoChips(p?p.team:'',cur);const m=tkPjMem(p);if(!m)return base;const L=tkTeamPeople(p.team).filter(k=>m.includes(k)||['darshan','nameera'].includes(k)),o=L.includes(cur)?cur:(L.find(k=>!['darshan','nameera'].includes(k))||L[0]);
 return [`<div class="chips wrap2" id="nwho" data-multi="1">${L.map(k=>`<button type="button" data-a="pick" data-k="${k}" class="${k===o?'on':''}" aria-pressed="${k===o}">${h(nmF(k))}</button>`).join('')}</div>`,o]}
/* visibility */
{const _m=myTasks;myTasks=function(){const L=_m.apply(this,arguments);if(isAdm())return L;return L.filter(t=>{const p=t.pj&&tkPj(t.pj);return !p||tkPjSees(p)||t.o===S.me||t.by===S.me||(t.with||[]).includes(S.me)||(t.cc||[]).includes(S.me)||(t.check||[]).some(c=>c.o===S.me)})}}
{const _p=A.tkPj;A.tkPj=function(){_p.apply(this,arguments);if(isAdm())return;document.querySelectorAll('.tkpl [data-a=tkPjGo][data-t]').forEach(b=>{const p=tkPj(b.dataset.t);if(p&&!tkPjSees(p))b.remove()})}}
{const _tf=taskForm;taskForm=function(){let o=_tf.apply(this,arguments);if(isAdm())return o;return o.replace(/<option value="([^"]+)"([^>]*)>[^<]*<\/option>/g,(m,id)=>{const p=tkPj(id);return p&&!tkPjSees(p)?'':m})}}
/* members on new / edit project */
const tkPjMemUI=(team,sel)=>{const L=tkTeamPeople(team).filter(k=>!['darshan','nameera'].includes(k));if(!L.length)return '';const all=!sel||!sel.length;
 return `<label>Who is in this project? <span class="xs mut" style="font-weight:500">people not ticked won't see it</span></label><div class="pickl tkpm" id="tpj-m">${L.map(k=>`<label><input type="checkbox" value="${k}" ${all||sel.includes(k)?'checked':''}> ${av(nm(k),'s')} ${h(nmF(k))} <span class="xs mut">${h(((P[k]||{}).r||'').split('·')[0].trim())}</span></label>`).join('')}</div>`};
{const _n=A.tkPjNew;A.tkPjNew=function(){_n.apply(this,arguments);const t=document.getElementById('tpj-t');if(!t)return;const put=()=>{const old=document.getElementById('tkpmw');const html=`<div id="tkpmw">${tkPjMemUI(t.value)}</div>`;if(old)old.outerHTML=html;else t.insertAdjacentHTML('afterend',html)};put();t.addEventListener('change',put)}}
{const _n=A.tkPjEdit;A.tkPjEdit=function(e){_n.apply(this,arguments);const p=tkPj(e.dataset.id),n=document.getElementById('tpj-n');if(!p||!n)return;if(p.gen){n.insertAdjacentHTML('afterend','<p class="xs mut" style="margin-top:6px">General is for the whole team — everyone in it sees these tasks.</p>');return}n.insertAdjacentHTML('afterend',`<div id="tkpmw">${tkPjMemUI(p.team,p.m)}</div>`)}}
{const _s=A.tkPjSave;A.tkPjSave=function(e){const box=document.getElementById('tpj-m'),ch=box?[...box.querySelectorAll('input')]:null,sel=ch?ch.filter(x=>x.checked).map(x=>x.value):null,all=ch&&sel.length===ch.length,id=e.dataset.id,n=(D.tkProj||[]).length;
 if(ch&&!sel.length)return toast('Tick at least one person');const r=_s.apply(this,arguments);const p=id?tkPj(id):(D.tkProj.length>n?D.tkProj[D.tkProj.length-1]:null);if(p&&!p.gen&&ch){if(all)delete p.m;else p.m=sel;save();render()}return r}}
/* show members count in the projects picker */
{const _p=A.tkPj;A.tkPj=function(){_p.apply(this,arguments);document.querySelectorAll('.tkpl [data-a=tkPjGo][data-t]').forEach(b=>{const p=tkPj(b.dataset.t),m=tkPjMem(p);if(m){const bb=b.querySelector('b');if(bb&&!bb.querySelector('.tkpmn'))bb.insertAdjacentHTML('beforeend',`<small class="tkpmn">👥 ${m.length}</small>`)}})}}

/* one ⚙ settings menu */
A.tkMenu=()=>{const team=S.kp&&S.kp!=='all'?S.kp:'',tn=team?projN(team):'';const it=(a,i,t,s,extra='')=>`<button class="tkmi" data-a="${a}" ${extra}><span class="tkmic">${i}</span><span><b>${t}</b><small>${s}</small></span></button>`;
 sheet(`<h2>⚙ Task settings${tn?' · '+h(tn):''}</h2><div class="tkml">
 ${isAdm()?it('tkMGo','🧩','Automation',team?'Stages of '+h(tn)+' and what happens when a task moves':'Default stages for all teams','data-t="tkSet"'):''}
 ${it('tkMGo','📁','Projects',team?'Projects in '+h(tn)+', who is in each, company':'All projects','data-t="tkPj"')}
 ${isAdm()&&team?it('tkMGo','👥','Team members','Who is in the '+h(tn)+' team','data-t="projMem" data-id="'+team+'"'):''}
 ${it('tkMGo','📝','Task forms','Form that turns into a task','data-t="tkForms"')}
 ${isAdm()?it('tkMGo','➕','New team','Add a department, e.g. Sales','data-t="projNew"'):''}
 ${isAdm()?it('tkApprT','✅','Approval before Completed',D.tkAppr?'On — giver approves finished tasks':'Off — tasks finish when marked done'):''}
 </div>`)};
A.tkMGo=e=>{const f=A[e.dataset.t],id=e.dataset.id;closeM();setTimeout(()=>f&&f({dataset:{id,t:''}}),60)};
{const _a=A.tkApprT;A.tkApprT=function(){_a.apply(this,arguments);if(document.querySelector('.tkml'))A.tkMenu()}}
/* the 📝 button is now inside ⚙ */
{const _h=tkHeadHTML;tkHeadHTML=function(){return _h.apply(this,arguments).replace(/<button class="btn sm sec tkfb"[^>]*>📝<\/button>/,'')}}
document.head.insertAdjacentHTML('beforeend',`<style>
.tkpm{max-height:240px}.tkpmn{display:inline;margin-left:6px;font-size:11px;color:var(--mut);font-weight:600}
.tkml{display:flex;flex-direction:column;gap:6px;margin-top:10px}.tkmi{display:flex;align-items:center;gap:12px;width:100%;border:1px solid var(--line);background:#fff;border-radius:14px;padding:12px;font:inherit;text-align:left;cursor:pointer}.tkmi:hover{border-color:#24408E;background:#F5F8FF}
.tkmic{width:38px;height:38px;border-radius:11px;background:#F2F4F7;display:grid;place-items:center;font-size:18px;flex:none}.tkmi b{display:block;font-size:14.5px}.tkmi small{color:var(--mut);font-size:12.5px}
</style>`);
