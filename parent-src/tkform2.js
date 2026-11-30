/* ===================== Tasks · project-first, company lives on the project (Darshan, 29 Nov) =====================
   • Teams have no company (SMM, Warehouse work for several companies). Each PROJECT says which company it is for.
   • Every team has a "General" project for everyday tasks (made automatically, also for new teams).
   • New task: pick the Project first → its team and company fill in, "Who?" shows that team's people.
     Company is no longer asked on the task. */
const tkGuessCo=(L,fb)=>{const c={};L.forEach(t=>{if(t.co)c[t.co]=(c[t.co]||0)+1});return Object.keys(c).sort((a,b)=>c[b]-c[a])[0]||fb||'log'};
function tkGenFor(team){D.tkProj=D.tkProj||[];let g=D.tkProj.find(p=>p.team===team&&p.gen);if(!g){g={id:'gen_'+team,team,n:'General',gen:1,co:tkGuessCo((D.tasks||[]).filter(t=>t.proj===team)),by:'darshan',at:TODAY};D.tkProj.unshift(g)}return g}
if(!D.tkGenV1){D.tkGenV1=1;(D.projects||[]).forEach(p=>tkGenFor(p.id));(D.tkProj||[]).forEach(p=>{if(!p.co)p.co=tkGuessCo((D.tasks||[]).filter(t=>t.pj===p.id),tkGuessCo((D.tasks||[]).filter(t=>t.proj===p.team)))});
 (D.tasks||[]).forEach(t=>{if(t.proj&&!t.pj)t.pj=tkGenFor(t.proj).id});try{save()}catch(x){}}
const tkCoN=k=>(CO[k]||{}).n||'';
/* new team → General project */
{const _s=A.projSave;A.projSave=function(){const n=(D.projects||[]).length;const r=_s.apply(this,arguments);if(D.projects.length>n){tkGenFor(D.projects[D.projects.length-1].id);save()}return r}}

/* ---- the form ---- */
function tkPjOptions(team,cur){const PR=myProjects(),teams=team?PR.filter(p=>p.id===team):PR;
 return teams.map(tm=>{const L=(D.tkProj||[]).filter(p=>tkPjIn(p,tm.id)).sort((a,b)=>(b.gen||0)-(a.gen||0));if(!L.length)L.push(tkGenFor(tm.id));
  return `<optgroup label="${h(tm.n)}">${L.map(p=>`<option value="${p.id}" ${p.id===cur?'selected':''}>${p.gen?'General · '+h(tm.n):h(p.n)}${p.co?' · '+h(tkCoN(p.co)):''}</option>`).join('')}</optgroup>`}).join('')}
function tkPjInfo(p){if(!p)return '<span class="xs mut">Pick a project — team and company fill in by themselves</span>';return `<span class="tkpi" style="--pc:${projCol(p.team)}"><i></i>${h(tkPjTeamsN(p))} ${tkPjTeams(p).length>1?'teams':'team'}</span>${p.co?`<span class="tkpi co">🏢 ${h(tkCoN(p.co))}</span>`:''}`}
{const _tf=taskForm;taskForm=function(d){d=d||{};let o=_tf.apply(this,arguments);
 const team=d.proj||(S.kp&&S.kp!=='all'?S.kp:''),cur=d.pj||(S.tkpj&&tkPj(S.tkpj)&&(!team||tkPjIn(tkPj(S.tkpj),team))?S.tkpj:(team?tkGenFor(team).id:'')),p=tkPj(cur);
 // remove the team block + old project select from the earlier version
 o=o.replace(/<div class="tkft">[\s\S]*?<\/select><\/div>/,'').replace(/<label for="npj">Team<\/label><select id="npj"[\s\S]*?<\/select>/,'').replace(/<div id="tkfpj">[\s\S]*?<\/div>(?=<label>Who\?)/,'');
 // company comes from the project
 o=o.replace(/<div><label for="nc">Company<\/label><select id="nc">([\s\S]*?)<\/select><\/div>/,(m,opts)=>`<select id="nc" hidden>${opts.replace(/ selected/g,'')}</select>`);
 const [who,o1]=tkWhoPj(p,d.o);
 const block=`<label for="npp">Project</label><select id="npp" data-ch="tkfpj2">${cur?'':'<option value="" selected disabled>Pick a project</option>'}${tkPjOptions(team&&!d.pickTeam?team:'',cur)}</select>
 <div class="tkpib" id="tkpib">${tkPjInfo(p)}${team?`<button type="button" class="lnk" data-a="tkfAllPj">Other team</button>`:''}</div><select id="npj" hidden>${(D.projects||[]).map(x=>`<option value="${x.id}" ${p&&x.id===p.team?'selected':''}>${h(x.n)}</option>`).join('')}</select>`;
 o=o.replace(/<label>Who\?<\/label><div id="tkfwho">[\s\S]*?<\/div><input type="hidden" id="no" value="[^"]*">/,`${block}<label>Who?</label><div id="tkfwho">${p?who:'<div class="xs mut">Pick a project first</div>'}</div><input type="hidden" id="no" value="${p?o1:''}">`);
 if(p)o=o.replace(new RegExp(`(<select id="nc" hidden>[\\s\\S]*?<option value="${p.co}")`),'$1 selected');
 return o}}
const tkfApply=pid=>{const p=tkPj(pid);if(!p)return;const s=document.getElementById('npj'),c=document.getElementById('nc'),w=document.getElementById('tkfwho'),no=document.getElementById('no'),i=document.getElementById('tkpib');
 if(s)s.value=p.team;if(c&&p.co)c.value=p.co;if(w){const [ch,o]=tkWhoPj(p,no&&no.value);w.innerHTML=ch;if(no)no.value=o}if(i){const btn=i.querySelector('[data-a=tkfAllPj]');i.innerHTML=tkPjInfo(p)+(btn?btn.outerHTML:'')}};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='npp'&&e.target.dataset.ch==='tkfpj2')tkfApply(e.target.value)});
A.tkfAllPj=()=>{const s=document.getElementById('npp');if(!s)return;const cur=s.value;s.innerHTML=tkPjOptions('',cur);s.value=cur;const b=document.querySelector('[data-a=tkfAllPj]');if(b)b.remove();s.focus()};
{const _c=A.tCreate;A.tCreate=function(e){const s=document.getElementById('npp');if(s&&!s.value)return toast('Pick a project');const n=D.tasks.length;const r=_c.apply(this,arguments);if(D.tasks.length>n){const t=D.tasks[D.tasks.length-1],p=tkPj(t.pj);if(p&&p.co){t.co=p.co;save()}}return r}}

/* ---- project company: new / edit project, task window, cards, lists ---- */
const tkCoSel=(cur)=>`<label for="tpj-c">Company this project is for</label><select id="tpj-c">${COK.map(k=>`<option value="${k}" ${k===cur?'selected':''}>${h(CO[k].n)}</option>`).join('')}</select>`;
{const _n=A.tkPjNew;A.tkPjNew=function(){_n.apply(this,arguments);const d=document.getElementById('tpj-d');if(d&&!document.getElementById('tpj-c')){const team=S.kp&&S.kp!=='all'?S.kp:'';d.previousElementSibling.insertAdjacentHTML('beforebegin',tkCoSel(team?tkGenFor(team).co:'log'))}}}
{const _n=A.tkPjEdit;A.tkPjEdit=function(e){_n.apply(this,arguments);const p=tkPj(e.dataset.id),d=document.getElementById('tpj-d');if(p&&d&&!document.getElementById('tpj-c'))d.previousElementSibling.insertAdjacentHTML('beforebegin',tkCoSel(p.co))}}
{const _s=A.tkPjSave;A.tkPjSave=function(e){const c=val('tpj-c'),id=e.dataset.id,n=(D.tkProj||[]).length;const r=_s.apply(this,arguments);const p=id?tkPj(id):(D.tkProj.length>n?D.tkProj[D.tkProj.length-1]:null);if(p&&c){p.co=c;(D.tasks||[]).forEach(t=>{if(t.pj===p.id)t.co=c});save();render()}return r}}
{const _d=A.tkPjDel;A.tkPjDel=function(e){const p=tkPj(e.dataset.id);if(p&&p.gen)return toast('General project stays — every team needs one');const r=_d.apply(this,arguments);(D.tasks||[]).forEach(t=>{if(t.proj&&!t.pj)t.pj=tkGenFor(t.proj).id});save();return r}}
document.addEventListener('change',e=>{const d=e.target&&e.target.dataset;if(!d)return;if(d.ch==='tkwP'||d.ch==='tkwT'){const t=D.tasks.find(y=>y.id===d.id);if(!t)return;setTimeout(()=>{if(!t.pj&&t.proj)t.pj=tkGenFor(t.proj).id;const p=tkPj(t.pj);if(p&&p.co)t.co=p.co;save();try{tkRe(t)}catch(_){}},0)}});
/* task window: no "— None —" (General instead), company shown on the project */
{const _w=tkWin;tkWin=function(t){let o=_w.apply(this,arguments);return o.replace(/<option value="">— None —<\/option>/,'').replace(/(<select data-ch="tkwP"[^>]*>)([\s\S]*?)(<\/select>)/,(m,a,b,c)=>a+(D.tkProj||[]).filter(p=>tkPjIn(p,t.proj)).sort((x,y)=>(y.gen||0)-(x.gen||0)).map(p=>`<option value="${p.id}" ${p.id===t.pj?'selected':''}>${h(p.n)}${p.co?' · '+h(tkCoN(p.co)):''}</option>`).join('')+c)}}
/* cards: hide "General", show company on others */
{const _kc=kCard;kCard=function(t){let o=_kc.apply(this,arguments);const p=tkPj(t.pj);if(p&&p.gen)o=o.replace(/<div class="kpj">[\s\S]*?<\/div>/,'');else if(p&&p.co)o=o.replace(/(<div class="kpj">📁 [^<]*)/,`$1 · ${h(tkCoN(p.co))}`);return o}}
/* projects picker + dashboard: company; General only when it has tasks */
{const _d=tkDash;tkDash=function(){let o=_d.apply(this,arguments);return o.replace(/<tr><td><button class="lnk" data-a="tkPjGo" data-t="(gen_[^"]+)">[\s\S]*?<\/tr>/g,(m,id)=>((D.tasks||[]).some(t=>t.pj===id)?m:'')).replace(/(<button class="lnk" data-a="tkPjGo" data-t="([^"]+)">[\s\S]*?<\/button>)/g,(m,a,id)=>{const p=tkPj(id);return p&&p.co?a.replace('</button>',`<small class="tkpco">${h(tkCoN(p.co))}</small></button>`):a})}}
{const _p=A.tkPj;A.tkPj=function(){_p.apply(this,arguments);document.querySelectorAll('.tkpl [data-a=tkPjGo][data-t]').forEach(b=>{const p=tkPj(b.dataset.t);if(p&&p.co){const bb=b.querySelector('b');if(bb&&!bb.querySelector('.tkpco'))bb.insertAdjacentHTML('beforeend',`<small class="tkpco">🏢 ${h(tkCoN(p.co))}</small>`)}})}}

document.head.insertAdjacentHTML('beforeend',`<style>
.tkpib{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0 2px}.tkpi{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;color:#1B2A6B;background:#F5F8FF;border:1px solid #DCE5FB;border-radius:999px;padding:3px 10px}.tkpi i{width:8px;height:8px;border-radius:50%;background:var(--pc)}.tkpi.co{color:#475467;background:#F8FAFC;border-color:var(--line)}.tkpib .lnk{margin-left:auto;font-size:12.5px}
.tkpco{display:block;font-size:11px;font-weight:600;color:var(--mut);margin-top:1px;padding-left:14px;text-align:left}.tkpl b .tkpco{display:inline;margin-left:6px}
</style>`);
