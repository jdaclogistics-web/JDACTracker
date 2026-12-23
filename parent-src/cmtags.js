/* ===================== CRM · tags you can create, colour, rename and delete (23 Dec 2026, Darshan) =====================
   ⚙ → Tags: every tag of the CRM with how many leads carry it · ＋ New tag · colour · rename · delete (removed from all leads).
   A lead's "Edit tags" shows every tag and lets you make a new one on the spot. Tap a tag in the manager to search leads by it. */
const tgList=()=>{D.waTagList=D.waTagList||[];return D.waTagList};
const tgCol=t=>'';
function tgAll(){const S0=new Set([...WATAGS,...tgList().map(x=>x.n)]);(D.wa||[]).forEach(c=>(c.tags||[]).forEach(t=>S0.add(t)));(D.tgDel||[]).forEach(t=>S0.delete(t));return [...S0]}
const tgCount=t=>(D.wa||[]).filter(c=>(c.tags||[]).includes(t)).length;
/* colours: the five tag colours of the CRM (red, blue, purple, amber, green) */
const TG_K=[['hot','#DC2626','Red'],['b2b','#2563EB','Blue'],['ind','#7C3AED','Purple'],['cmp','#B45309','Amber'],['rep','#15803D','Green']];
const tgApply=()=>{tgList().forEach(x=>{if(x.k)WATAG[x.n]=x.k});(D.tgDel||[]).forEach(t=>{const i=WATAGS.indexOf(t);if(i>=0)WATAGS.splice(i,1)});tgList().forEach(x=>{if(!WATAGS.includes(x.n))WATAGS.push(x.n)})};
{const _r=render;render=function(){try{if(D&&D.waTagList)tgApply()}catch(x){}return _r.apply(this,arguments)}}
/* the per-lead tag picker: all tags + new tag */
A.waTags=e=>{const c=waGet(e.dataset.id);if(!c)return;c.tags=c.tags||[];const T=tgAll();
 sheet(`<h2>🏷 Tags · ${h(c.n||'')}</h2><p class="mut sm">Tap to add or remove</p><div class="sftg" style="gap:8px">${T.map(t=>{const col=tgCol(t),on=c.tags.includes(t);return `<button class="sft ${col?'':(WATAG[t]||'b2b')} ${on?'':'off'}" ${col?`style="padding:7px 13px;background:${on?col+'22':'#fff'};color:${col};border-color:${col}66"`:'style="padding:7px 13px"'} data-a="waTg" data-id="${c.id}" data-l="${h(t)}">${t==='Hot lead'?'🔥 ':''}${on?'✓ ':''}${h(t)}</button>`}).join('')}</div>
 <div class="row" style="gap:8px;margin-top:14px"><input id="tg-new" placeholder="New tag, e.g. Franchise" style="flex:1"><button class="btn" data-a="tgNewOn" data-id="${c.id}">Add</button></div>
 <div class="row" style="gap:8px;margin-top:10px"><button class="btn sec" style="flex:1" data-a="tgMgr">Manage all tags</button><button class="btn" style="flex:1" data-a="closeM">Done</button></div>`)};
A.tgNewOn=e=>{const n=(val('tg-new')||'').trim().slice(0,30);if(!n)return toast('Type a tag');const c=waGet(e.dataset.id);if(!tgAll().includes(n))tgList().push({n,c:''});D.tgDel=(D.tgDel||[]).filter(x=>x!==n);if(c&&!c.tags.includes(n)){c.tags.push(n);try{waLog(c,'Tags: '+c.tags.join(', '))}catch(x){}}save();A.waTags(e);render()};
/* the manager */
A.tgMgr=()=>{const T=tgAll().map(t=>[t,tgCount(t)]).sort((a,b)=>b[1]-a[1]);
 sheet(`<h2>🏷 Tags</h2><p class="mut sm">Tags group leads across stages — e.g. Franchise, Hot lead, B2B. Tap a tag's name to see its leads.</p>
 <div class="tgl">${T.map(([t,n])=>{const k=WATAG[t]||'b2b';return `<div class="tgr"><select data-tgc="${h(t)}" aria-label="Colour of ${h(t)}" class="tgcs" style="color:${(TG_K.find(x=>x[0]===k)||TG_K[1])[1]}">${TG_K.map(([kk,c,l])=>`<option value="${kk}" ${k===kk?'selected':''}>● ${l}</option>`).join('')}</select><button class="tgn" data-a="tgFind" data-t="${h(t)}">${h(t)}</button><span class="tgk">${n} lead${n===1?'':'s'}</span><button class="ib" data-a="tgRen" data-t="${h(t)}" title="Rename">✎</button><button class="ib" data-a="tgDel" data-t="${h(t)}" title="Delete">✕</button></div>`}).join('')}</div>
 <div class="row" style="gap:8px;margin-top:12px"><input id="tg-add" placeholder="New tag" style="flex:1"><button class="btn" data-a="tgAdd">＋ Add tag</button></div>`)};
A.tgAdd=()=>{const n=(val('tg-add')||'').trim().slice(0,30);if(!n)return toast('Type a tag');if(tgAll().includes(n))return toast('That tag already exists');tgList().push({n,c:''});D.tgDel=(D.tgDel||[]).filter(x=>x!==n);save();A.tgMgr()};
A.tgRen=e=>{const o=e.dataset.t,n=(prompt('Rename tag "'+o+'" to',o)||'').trim().slice(0,30);if(!n||n===o)return;let k=0;(D.wa||[]).forEach(c=>{if((c.tags||[]).includes(o)){c.tags=[...new Set(c.tags.map(x=>x===o?n:x))];k++}});
 const L=tgList(),x=L.find(y=>y.n===o);if(x)x.n=n;else L.push({n,c:''});D.tgDel=[...new Set([...(D.tgDel||[]),o])].filter(t=>t!==n);save();toast(`Renamed · ${k} lead${k===1?'':'s'} updated`);A.tgMgr();render()};
A.tgDel=e=>{const t=e.dataset.t,n=tgCount(t);if(!confirm(`Delete the tag "${t}"?${n?` It is removed from ${n} lead${n===1?'':'s'}.`:''}`))return;(D.wa||[]).forEach(c=>{if((c.tags||[]).includes(t))c.tags=c.tags.filter(x=>x!==t)});
 D.waTagList=tgList().filter(x=>x.n!==t);D.tgDel=[...new Set([...(D.tgDel||[]),t])];save();A.tgMgr();render()};
A.tgFind=e=>{const t=e.dataset.t;closeM();S.v='crm';const keys=['cmq','waq','q'];let set=false;for(const k of keys){if(k in S){S[k]=t;set=true;break}}if(!set)S.cmq=t;render();setTimeout(()=>{const i=document.querySelector('#main .usq input, #main input[type="search"]');if(i&&i.value!==t){i.value=t;i.dispatchEvent(new Event('input',{bubbles:true}))}},60)};
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.tgc)return;const n=t.dataset.tgc,L=tgList(),x=L.find(y=>y.n===n);if(x)x.k=t.value;else L.push({n,k:t.value});WATAG[n]=t.value;save();render();A.tgMgr()});
/* CRM ⚙ menu: Tags next to Stages */
{const _m=A.cmMenu;A.cmMenu=function(){const o=_m.apply(this,arguments);try{const box=document.querySelector('#ov .tkml');if(box&&!box.querySelector('[data-t="tgMgr"]')){const st=box.querySelector('[data-t="cmStgEdit"]');const html=`<button class="tkmi" data-a="cmMGo" data-t="tgMgr"><span class="tkmic">🏷️</span><span><b>Tags</b><small>Create, colour, rename or delete tags</small></span></button>`;if(st)st.insertAdjacentHTML('afterend',html);else box.insertAdjacentHTML('afterbegin',html)}}catch(x){}return o}}
/* stages: a stage with leads can also be removed — its leads move to a stage you pick */
{const _d=A.cmSeDel;A.cmSeDel=e=>{cmSeRead();const i=+e.dataset.i,x=CMSE.cols[i];if(!x)return;const L=cmList().filter(c=>x[2].includes(c.stg));if(!L.length)return _d?_d(e):(CMSE.cols.splice(i,1),cmSeDraw());
 const O=CMSE.cols.filter((y,j)=>j!==i);sheet(`<h2>Remove "${h(x[1])}"?</h2><p class="mut">${L.length} lead${L.length>1?'s are':' is'} in this stage. Move ${L.length>1?'them':'it'} to:</p><div class="tkpl">${O.map(y=>`<button data-a="cmSeDelGo" data-i="${i}" data-to="${h(y[2][0])}" style="--pc:${y[3]}"><i></i><b>${h(y[1])}</b></button>`).join('')}</div><button class="btn sec w" style="margin-top:10px" data-a="cmSeBack">Back</button>`)}}
A.cmSeBack=()=>cmSeDraw();
A.cmSeDelGo=e=>{const i=+e.dataset.i,x=CMSE.cols[i],to=e.dataset.to;if(!x)return;cmList().filter(c=>x[2].includes(c.stg)).forEach(c=>{c.stg=to;try{waLog(c,'Stage → '+to+' (stage "'+x[1]+'" removed)')}catch(y){}});CMSE.cols.splice(i,1);save();cmSeDraw();toast('Leads moved — press Save stages')};
/* the stage editor's ✕ is no longer greyed out when a stage has leads */
{const _sd=cmSeDraw;cmSeDraw=function(){_sd.apply(this,arguments);document.querySelectorAll('#cmseL [data-a="cmSeDel"][disabled]').forEach(b=>{b.disabled=false;b.title='Remove (move its leads first)'});const p=[...document.querySelectorAll('#ov .xs.mut')].find(x=>/can't be removed/.test(x.textContent));if(p)p.textContent='Removing a stage that has leads asks where to move them.'}}
document.head.insertAdjacentHTML('beforeend',`<style>
.tgl{display:grid;gap:6px;max-height:56vh;overflow:auto}.tgr{display:grid;grid-template-columns:92px 1fr auto 34px 34px;gap:8px;align-items:center;border:1px solid var(--line,#E4E7EC);border-radius:10px;padding:6px 8px;background:#fff}
.tgl{background:none!important;padding:0!important}.tgr .ib{border:1px solid var(--line,#E4E7EC)!important;background:#fff!important;border-radius:8px;width:34px;height:34px;color:#475467;cursor:pointer}.tgcs{border:1px solid var(--line,#E4E7EC);border-radius:8px;padding:4px;font:700 12px Inter,sans-serif;background:#fff}.tgn{border:0;background:none;text-align:left;font:600 14px Inter,sans-serif;cursor:pointer;color:#101828}.tgk{font-size:12px;color:#667085}
</style>`);
