/* ===================== CRM · date filter =====================
   All time by default. Today · Yesterday · Last 7 days · Last 30 days · This month · Last month · Custom dates.
   Filters by the date the lead came in, everywhere in the CRM (board, WhatsApp inbox, calls, counts). */
const CMD_P=[['all','All time'],['today','Today'],['yest','Yesterday'],['7','Last 7 days'],['30','Last 30 days'],['month','This month'],['lmonth','Last month'],['custom','Custom dates']];
const cmdMonth=(off)=>{const d=new Date(TODAY+'T12:00:00');d.setDate(1);d.setMonth(d.getMonth()+off);const f=d.toISOString().slice(0,10);d.setMonth(d.getMonth()+1);d.setDate(0);return [f,d.toISOString().slice(0,10)]};
function cmdRange(){const x=S.cmDt||{k:'all'};switch(x.k){case 'today':return [TODAY,TODAY];case 'yest':{const y=addD(TODAY,-1);return [y,y]}case '7':return [addD(TODAY,-6),TODAY];case '30':return [addD(TODAY,-29),TODAY];
 case 'month':return [cmdMonth(0)[0],TODAY];case 'lmonth':return cmdMonth(-1);case 'custom':return x.f||x.t?[x.f||'0000-00-00',x.t||'9999-12-31']:null;default:return null}}
const cmdLabel=()=>{const x=S.cmDt||{k:'all'};if(x.k==='custom'){const r=cmdRange();return r?`${r[0]>'0000'?fmt(r[0]):'…'} – ${r[1]<'9999'?fmt(r[1]):'…'}`:'All time'}return (CMD_P.find(p=>p[0]===x.k)||CMD_P[0])[1]};
const cmdDate=c=>String(c.created||c.at||'').slice(0,10);
{const _cl=cmList;cmList=function(){const L=_cl.apply(this,arguments),r=cmdRange();if(!r)return L;return L.filter(c=>{const d=cmdDate(c);return d&&d>=r[0]&&d<=r[1]})}}
A.cmDt=()=>{const x=S.cmDt||{k:'all'};sheet(`<div class="cmdtf"><h2>Show leads from</h2><div class="cmdp">${CMD_P.filter(p=>p[0]!=='custom').map(([k,l])=>`<button class="${x.k===k?'on':''}" data-a="cmDtSet" data-k="${k}">${l}</button>`).join('')}</div>
 <div class="cmdc"><b>Custom dates</b><div class="row" style="gap:8px"><div style="flex:1"><label for="cmdF">From</label><input id="cmdF" type="date" value="${x.k==='custom'&&x.f||''}" max="${TODAY}"></div><div style="flex:1"><label for="cmdT">To</label><input id="cmdT" type="date" value="${x.k==='custom'&&x.t||''}" max="${TODAY}"></div></div><button class="btn w" style="margin-top:10px" data-a="cmDtCustom">Apply dates</button></div></div>`)};
A.cmDtSet=e=>{S.cmDt={k:e.dataset.k};try{saveS()}catch(x){}closeM();render()};
A.cmDtCustom=()=>{const f=val('cmdF'),t=val('cmdT');if(!f&&!t)return toast('Pick a from or to date');if(f&&t&&f>t)return toast('From date is after the To date');S.cmDt={k:'custom',f,t};try{saveS()}catch(x){}closeM();render()};
A.cmDtClear=()=>{S.cmDt={k:'all'};try{saveS()}catch(x){}render()};
/* the button in the CRM toolbar (web) and the phone bar */
{const _vc=V.crm;V.crm=()=>{const o=_vc(),on=!!cmdRange(),n=on?cmList().length:0;
 const b=`<button class="btn sm sec cmdb ${on?'on':''}" data-a="cmDt">📅 ${h(cmdLabel())}${on?` <em>${n}</em>`:''} ▾</button>${on?'<button class="cmdx" data-a="cmDtClear" aria-label="Show all time">✕</button>':''}`;
 const m=`<button class="cmdm ${on?'on':''}" data-a="cmDt" aria-label="Date filter">📅${on?'<i></i>':''}</button>`;
 let r=o;if(r.includes('<button class="btn sm sec" data-a="crmSet">'))r=r.replace('<button class="btn sm sec" data-a="crmSet">',b+'<button class="btn sm sec" data-a="crmSet">');else r=r.replace('<button class="btn sm sec" data-a="cmPad">',b+'<button class="btn sm sec" data-a="cmPad">');
 r=r.replace('<button data-a="crmSet" aria-label="CRM settings">',m+'<button data-a="crmSet" aria-label="CRM settings">');if(!r.includes('class="cmdm')&&!r.includes('class="btn sm sec cmdb'))r=r.replace('<button data-a="cmPad" aria-label="Dialer">',m+'<button data-a="cmPad" aria-label="Dialer">');
 if(on&&isMob())r=r.replace(/(data-t="board">[\s\S]*?<span>Leads<\/span>)(<em>\d+<\/em>)?/,'$1<em>'+n+'</em>');
 if(on&&isMob())r=r.replace(/(<div class="mcrh">[\s\S]*?<\/div><\/div>)/,`$1<div class="cmdbar">📅 ${h(cmdLabel())} · ${n} leads <button data-a="cmDtClear">Show all</button></div>`);
 return r}}
document.head.insertAdjacentHTML('beforeend',`<style>
.cmdb{white-space:nowrap}.cmdb.on{background:#EEF3FF!important;border-color:#24408E!important;color:#24408E!important;font-weight:700}.cmdb em{font-style:normal;background:#24408E;color:#fff;border-radius:999px;padding:0 7px;font-size:11px;margin-left:4px}
.cmdx{border:0;background:#F2F4F7;border-radius:50%;width:28px;height:28px;cursor:pointer;color:#475467;margin-left:-4px}
.cmdm{position:relative}.cmdm i{position:absolute;top:4px;right:4px;width:8px;height:8px;border-radius:50%;background:#24408E}
.cmdbar{display:flex;align-items:center;gap:8px;background:#EEF3FF;color:#24408E;border-radius:12px;padding:8px 12px;font-size:13px;font-weight:700;margin:0 0 10px}.cmdbar button{margin-left:auto;border:0;background:#fff;color:#24408E;border-radius:999px;padding:4px 10px;font:inherit;font-size:12px;font-weight:700}
.cmdp{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin:12px 0}.cmdp button{border:1px solid var(--line);background:#fff;border-radius:12px;padding:11px;font:inherit;font-weight:600;cursor:pointer}.cmdp button.on{background:#24408E;border-color:#24408E;color:#fff}
.cmdc{border-top:1px solid var(--line);padding-top:12px}.cmdc label{margin-top:6px}
</style>`);
