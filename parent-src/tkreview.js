/* ===== 18 Dec (Darshan / Nameera): "Send for review" — pick who reviews =====
   When a task is moved to Review, a searchable list of employees opens. Nobody is added automatically.
   The person picked is added to the task (working with), shown as reviewer, noted in the task history,
   and gets a phone + bell alert: "<name> sent you a task to review". Skip = no reviewer. */
const TKR={t:null,q:'',back:false};
function tkrPeople(){let L=(typeof tkAllPeople==='function'?tkAllPeople():STAFF)||[];L=L.filter(k=>P[k]&&k!==S.me);return L}
function tkrSuggest(t){try{const p=(D.projects||[]).find(x=>x.id===t.proj);if(p&&p.lead&&p.lead!==S.me&&P[p.lead])return p.lead}catch(x){}return ''}
function tkrDraw(){const t=TKR.t;if(!t)return;const q=TKR.q.trim().toLowerCase(),sug=tkrSuggest(t);
 let L=tkrPeople().filter(k=>!q||nmF(k).toLowerCase().includes(q)||String((P[k]||{}).n||'').toLowerCase().includes(q)||String((P[k]||{}).team||'').toLowerCase().includes(q));
 L.sort((a,b)=>(b===sug)-(a===sug)||nmF(a).localeCompare(nmF(b)));
 sheet(`<div class="tkrv"><h2>Who should review this?</h2><p class="mut sm">"${h(t.t||'')}" is now in Review. Pick the person who checks it — they get an alert and are added to the task.</p>
 <input id="tkrq" class="tkrq" placeholder="Type a name…" value="${h(TKR.q)}" autocomplete="off" aria-label="Search people">
 <div class="tkrl">${L.map(k=>`<button class="tkrp" data-a="tkrPick" data-k="${k}">${av(nm(k))}<span><b>${h(nmF(k))}</b><small>${h((P[k]||{}).team||(P[k]||{}).role||'')}${k===sug?' · team owner':''}</small></span>${t.rev===k?'<i>✓</i>':''}</button>`).join('')||'<p class="mut">No one matches.</p>'}</div>
 <button class="btn sec" style="width:100%;margin-top:10px" data-a="tkrSkip">Skip — no reviewer</button></div>`);
 const i=document.getElementById('tkrq');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);i.addEventListener('input',()=>{TKR.q=i.value;clearTimeout(TKR.tm);TKR.tm=setTimeout(tkrDraw,120)})}}
A.tkrPick=e=>{const t=TKR.t,k=e.dataset.k;if(!t||!k)return;const old=t.rev;t.rev=k;
 if(t.o!==k){t.with=(t.with||[]).filter(x=>x!==old||x===t.o);if(!(t.with||[]).includes(k))t.with=[...(t.with||[]),k]}
 try{tkLog(t,{k:'ev',e:'own',t:`Sent for review to ${nmF(k)}`,to:[k]})}catch(x){}
 save();closeM();toast(`Sent to ${nmF(k)} for review`);
 try{if(typeof LIVE!=='undefined'&&LIVE&&typeof lapi==='function')lapi('POST','/api/tasks/mention',{kind:'review',taskId:t.id,title:t.t,text:'Please review: '+(t.t||''),keys:[k],names:[nmF(k)],ids:[typeof TS!=='undefined'&&TS.emp&&TS.emp[k]?TS.emp[k].id:null].filter(Boolean)}).catch(()=>{})}catch(x){}
 const id=t.id,back=TKR.back;TKR.t=null;render();if(back&&A.tOpen)try{A.tOpen({dataset:{id}})}catch(x){}};
A.tkrSkip=()=>{const id=TKR.t&&TKR.t.id,back=TKR.back;TKR.t=null;closeM();render();if(back&&id&&A.tOpen)try{A.tOpen({dataset:{id}})}catch(x){}};
{const _ss=setSt;setSt=function(t,n){const was=t&&t.st,o=_ss.apply(this,arguments);
 try{if(t&&n==='Review'&&was!=='Review'&&S.me){TKR.t=t;TKR.q='';TKR.back=!!document.querySelector('.sheet');setTimeout(tkrDraw,60)}}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
.tkrv .tkrq{width:100%;padding:12px 14px;border:1.5px solid var(--line,#D0D5DD);border-radius:12px;font:inherit;font-size:15px;margin:6px 0 10px}
.tkrl{max-height:46vh;overflow:auto;display:flex;flex-direction:column;gap:2px}
.tkrp{display:flex;align-items:center;gap:10px;border:0;background:none;padding:8px 6px;border-radius:10px;text-align:left;cursor:pointer;font:inherit}
.tkrp:hover{background:#F2F4F7}.tkrp .av{width:34px!important;height:34px!important;font-size:12px!important;flex:none}
.tkrp span{flex:1;display:flex;flex-direction:column;min-width:0}.tkrp b{font-size:14px}.tkrp small{font-size:12px;color:#667085}.tkrp i{font-style:normal;color:#1F9D55;font-weight:700}
</style>`);
