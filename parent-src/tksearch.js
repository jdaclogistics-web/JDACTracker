/* ===================== Global task search (14 Dec 2026, Darshan) =====================
   • Typing no longer redraws the whole board on every letter — a results box opens under the search bar instead.
   • Searches everything: task name, details, tags, people, team, project · subtasks · history / comments · files & links.
   • Results in columns with counts: Tasks · Subtasks · History & comments · Files & links. Click → opens that task.
   • "ai" finds "AI sales agent"; several words match in any order; "asa" also finds "AI Sales Agent" (first letters).
   • Built for very large lists: a lowercase index is made once and reused; the search itself runs over plain strings.
   • Enter (or "Show N on the board") filters the board to every task that matched anywhere. */
const TQ={ix:null,at:0,n:-1,tm:0,q:'',dirty:true,mine:null};
const tqRx=/[^a-z0-9\u00c0-\u024f\u0900-\u097f@#]+/g;
const tqNorm=s=>s?String(s).toLowerCase().replace(tqRx,' ').trim():'';
const tqStrip=s=>String(s||'').replace(/<[^>]+>/g,' ');
function tqBuild(){const T=D.tasks||[],P0={};(D.projects||[]).forEach(p=>P0[p.id]=p.n);
 const NC={},pn=k=>NC[k]!=null?NC[k]:(NC[k]=(()=>{try{return tqNorm(nmF(k)+' '+nm(k))}catch(e){return k}})());const PJ={};
 const pjN=id=>{if(PJ[id]!=null)return PJ[id];try{const p=typeof tkPj==='function'&&tkPj(id);return PJ[id]=p&&(p.n||p.t)||''}catch(e){return PJ[id]=''}};
 TQ.ix=T.filter(t=>t&&!t.deleted).map(t=>{const ppl=[t.o,t.by,...(t.with||[])].filter(Boolean).map(pn).join(' ');
  return {t,m:tqNorm([t.t,t.desc,(t.tags||[]).join(' '),ppl,P0[t.proj]||'',t.pj?pjN(t.pj):'',t.st,t.pri==='High'?'high priority':''].join(' ')),ti:tqNorm(t.t),
   c:(t.check||[]).map((c,i)=>({i,s:String(c.t||''),n:tqNorm(c.t)})).filter(x=>x.n),
   l:(t.log||[]).map((x,i)=>({i,s:tqStrip(x.t||x.txt||''),by:x.by,d:x.d,k:x.k,n:tqNorm(tqStrip(x.t||x.txt||''))})).filter(x=>x.n),
   f:(t.att||[]).map((a,i)=>({i,s:String(a.n||a.u||''),u:a.u||'',n:tqNorm((a.n||'')+' '+(a.u||''))})).filter(x=>x.n)}});
 TQ.n=T.length;TQ.at=Date.now();TQ.dirty=false;TQ.mine=new Set(tqMine().map(t=>t.id))}
/* the index is rebuilt only after something changed (a save or a server update), never per letter */
const tqIx=()=>{if(!TQ.ix||TQ.dirty||TQ.who!==S.me||TQ.n!==(D.tasks||[]).length){tqBuild();TQ.who=S.me}return TQ.ix};
{const _s=save;save=function(){TQ.dirty=true;return _s.apply(this,arguments)}}
if(typeof tsPull==='function'){const _p=tsPull;tsPull=async function(){const r=await _p.apply(this,arguments);TQ.dirty=true;return r}}
/* a word matches when the text has a word starting with it (or contains it, for 3+ letters); "asa" also matches word initials */
function tqMatcher(q){const W=tqNorm(q).split(' ').filter(Boolean);if(!W.length)return null;
 const one=W.length===1&&W[0].length>=2&&W[0].length<=6&&/^[a-z]+$/.test(W[0])?W[0]:'';
 return s=>{if(!s)return false;const sp=' '+s;let ok=true;for(const w of W){if(w.length<3?sp.indexOf(' '+w)<0:s.indexOf(w)<0){ok=false;break}}
  if(ok)return true;if(one.length>=3){const ini=s.split(' ').map(x=>x[0]).join('');return ini.indexOf(one)>=0}return false}}
function tqRun(q){const M=tqMatcher(q);if(!M)return null;const ix=tqIx(),R={t:[],c:[],l:[],f:[]},mine=TQ.mine;
 for(const x of ix){if(!mine.has(x.t.id))continue;if(M(x.m))R.t.push(x);for(const c of x.c)if(M(c.n))R.c.push({x,c});for(const l of x.l)if(M(l.n))R.l.push({x,l});for(const f of x.f)if(M(f.n))R.f.push({x,f})}
 const open=a=>a.t.st!=='Done'?0:1,tit=a=>M(a.ti)?0:1;R.t.sort((a,b)=>tit(a)-tit(b)||open(a)-open(b)||String(b.t.due||'').localeCompare(String(a.t.due||'')));
 R.ids=new Set([...R.t.map(a=>a.t.id),...R.c.map(a=>a.x.t.id),...R.l.map(a=>a.x.t.id),...R.f.map(a=>a.x.t.id)]);return R}
/* tasks this person may see, without any search filter */
function tqMine(){const a=S.tkq,b=S.tkqX;S.tkq='';S.tkqX='';try{return myTasks()}finally{S.tkq=a;S.tkqX=b}}
const tqHi=(s,q)=>{let o=h(String(s).slice(0,160));tqNorm(q).split(' ').filter(Boolean).sort((a,b)=>b.length-a.length).forEach(w=>{o=o.replace(new RegExp((w.length<3?'(^|[^a-z0-9])(':'()(')+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'$1<mark>$2</mark>')});return o};
function tqBox(inp){let b=document.getElementById('tqbox');const q=inp.value.trim();if(!q){if(b)b.remove();return}
 const R=tqRun(q);if(!R)return;if(!b){b=document.createElement('div');b.id='tqbox';document.body.appendChild(b)}
 const r=inp.closest('.tkhs,.mtkq,.m2q')||inp,rc=r.getBoundingClientRect(),W=Math.min(Math.max(rc.width,window.innerWidth>900?880:0),window.innerWidth-16);
 b.style.top=(rc.bottom+6)+'px';b.style.left=Math.max(8,Math.min(rc.left,window.innerWidth-W-8))+'px';b.style.width=W+'px';
 const meta=t=>`${h(((D.projects||[]).find(p=>p.id===t.proj)||{}).n||'')}${t.o?' · '+h(nmF(t.o)):''}${t.due?' · '+fmt(t.due):''}${t.st==='Done'?' · ✓ done':''}`;
 const col=(ttl,n,rows)=>`<div class="tqc"><div class="tqh">${ttl}<em>${n}</em></div>${rows.slice(0,8).join('')||'<div class="tqe">No match</div>'}${n>8?`<div class="tqm">+${n-8} more — press Enter to see all on the board</div>`:''}</div>`;
 b.innerHTML=`<div class="tqg">
  ${col('Tasks',R.t.length,R.t.map(a=>`<button class="tqr" data-tq="${h(a.t.id)}"><b>${tqHi(a.t.t,q)}</b><small>${meta(a.t)}</small></button>`))}
  ${col('Subtasks',R.c.length,R.c.map(a=>`<button class="tqr" data-tq="${h(a.x.t.id)}"><b>${a.x.t.check&&a.x.t.check[a.c.i]&&a.x.t.check[a.c.i].d?'☑ ':'☐ '}${tqHi(a.c.s,q)}</b><small>in “${h(String(a.x.t.t).slice(0,60))}”</small></button>`))}
  ${col('History & comments',R.l.length,R.l.map(a=>`<button class="tqr" data-tq="${h(a.x.t.id)}" data-tab="all"><b>${tqHi(a.l.s,q)}</b><small>${a.l.by?h(nmF(a.l.by))+' · ':''}${a.l.d?fmt(a.l.d)+' · ':''}in “${h(String(a.x.t.t).slice(0,50))}”</small></button>`))}
  ${col('Files & links',R.f.length,R.f.map(a=>`<button class="tqr" data-tq="${h(a.x.t.id)}" data-tab="files"><b>${tqHi(a.f.s,q)}</b><small>in “${h(String(a.x.t.t).slice(0,60))}”</small></button>`))}
 </div><div class="tqf"><span>${R.ids.size} task${R.ids.size===1?'':'s'} match “${h(q)}”</span>${R.ids.size?`<button class="btn sm" data-tqall>Show ${R.ids.size} on the board</button>`:''}</div>`}
function tqApply(q){q=(q||'').trim();TQ.typed=q;TQ.q=q;const R=q?tqRun(q):null;S.tkqX=q;S.tkqIds=R?[...R.ids]:null;S.tkq='';const b=document.getElementById('tqbox');if(b)b.remove();render()}
/* the board filter: every task that matched anywhere (name, subtask, history, files) */
{const _m=myTasks;myTasks=function(){const L=_m.apply(this,arguments);if(S.v==='tasks'&&S.tkqX&&Array.isArray(S.tkqIds)){const I=new Set(S.tkqIds);return L.filter(t=>I.has(t.id))}return L}}
/* take over the search box: no full redraw per letter */
document.addEventListener('input',e=>{if(e.target.id!=='tkq')return;e.stopImmediatePropagation();const inp=e.target;TQ.typed=inp.value;clearTimeout(TQ.tm);
 if(!inp.value.trim()&&S.tkqX){tqApply('');return}
 TQ.tm=setTimeout(()=>{try{tqBox(inp)}catch(x){console.warn(x)}},(D.tasks||[]).length>3000?160:60)},true);
document.addEventListener('focusin',e=>{if(e.target.id==='tkq'){tqIx();if(e.target.value.trim())tqBox(e.target)}});
document.addEventListener('keydown',e=>{if(e.target.id!=='tkq')return;if(e.key==='Enter'){e.preventDefault();tqApply(e.target.value)}else if(e.key==='Escape'){const b=document.getElementById('tqbox');if(b)b.remove()}
 else if(e.key==='ArrowDown'){const f=document.querySelector('#tqbox .tqr');if(f){e.preventDefault();f.focus()}}},true);
document.addEventListener('mousedown',e=>{const b=document.getElementById('tqbox');if(!b)return;if(e.target.closest('#tqbox')||e.target.id==='tkq')return;b.remove()},true);
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#tqbox [data-tqall]');if(a){e.preventDefault();const i=document.getElementById('tkq');tqApply(i?i.value:TQ.q);return}
 const r=e.target.closest&&e.target.closest('#tqbox .tqr');if(!r)return;e.preventDefault();const id=r.dataset.tq;document.getElementById('tqbox').remove();if(r.dataset.tab)S.w4tab=r.dataset.tab;A.tOpen({dataset:{id}})},true);
window.addEventListener('resize',()=>{const b=document.getElementById('tqbox');if(b)b.remove()});
/* after a redraw, keep the typed words in the box and offer a clear button */
{const _r=render;render=function(){const f=document.activeElement&&document.activeElement.id==='tkq',c=f?document.activeElement.selectionStart:0;const r=_r.apply(this,arguments);try{const i=document.getElementById('tkq');if(i&&S.v==='tasks'){const v=TQ.typed!=null?TQ.typed:(S.tkqX||'');if(i.value!==v)i.value=v;if(f&&document.activeElement!==i){i.focus();try{i.setSelectionRange(c,c)}catch(e){}}const w=i.parentElement;if(w&&S.tkqX&&!w.querySelector('.tqx'))w.insertAdjacentHTML('beforeend','<button class="tqx" data-tqx aria-label="Clear search">✕</button>')}}catch(x){}return r}}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-tqx]')){e.preventDefault();tqApply('');const i=document.getElementById('tkq');if(i)i.value=''}},true);
document.head.insertAdjacentHTML('beforeend',`<style>
#tqbox{position:fixed;z-index:9000;background:#fff;border:1px solid #E4E7EC;border-radius:14px;box-shadow:0 18px 50px rgba(16,24,40,.18);max-height:min(70vh,560px);display:flex;flex-direction:column;overflow:hidden}
.tqg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;overflow:auto;flex:1}
.tqc{padding:10px 8px;border-right:1px solid #F2F4F7;min-width:0}.tqc:last-child{border-right:0}
.tqh{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:#667085;padding:0 6px 6px}
.tqh em{font-style:normal;background:#EEF2FF;color:#24408E;border-radius:999px;padding:1px 8px;font-size:11px}
.tqr{display:block;width:100%;text-align:left;border:0;background:none;border-radius:9px;padding:7px 8px;cursor:pointer;font:inherit}
.tqr:hover,.tqr:focus{background:#F5F7FF;outline:none}.tqr b{display:block;font-size:13px;font-weight:600;color:#101828;line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.tqr small{display:block;font-size:11px;color:#667085;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tqr mark{background:#FEF0C7;color:inherit;border-radius:3px;padding:0 1px}
.tqe{font-size:12px;color:#98A2B3;padding:6px 8px}.tqm{font-size:11px;color:#24408E;padding:6px 8px;font-weight:600}
.tqf{display:flex;align-items:center;gap:10px;justify-content:space-between;border-top:1px solid #F2F4F7;padding:8px 12px;font-size:12px;color:#475467}
.tqx{border:0;background:#F2F4F7;border-radius:999px;width:22px;height:22px;flex:none;cursor:pointer;font-size:11px;color:#475467}
@media(max-width:900px){.tqg{grid-template-columns:1fr}.tqc{border-right:0;border-bottom:1px solid #F2F4F7}}
</style>`);
