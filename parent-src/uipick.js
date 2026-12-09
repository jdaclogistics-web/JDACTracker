/* ===== 9 Dec (Darshan): good-looking pickers + calendar =====
   • niceSel(select, kind): a styled drop-down in place of a plain <select> — person avatars, company logos, search when long,
     each row lifts with a soft shadow on hover. The real <select> stays (hidden) and gets the value + a change event.
   • Calendar: every date box on desktop opens a JDAC calendar (month grid, Today / Clear, keeps min / max) instead of the
     browser's plain one. Phones keep their own native picker, which is better for touch.
   • New project / Edit project window: header band, cleaner sections, owner + company use niceSel. */
function niceSel(s,kind){if(!s||s.dataset.nice)return;s.dataset.nice=1;s.style.display='none';
 const ico=v=>kind==='person'?(v?av(nm(v),'s'):'<span class="nsx">👤</span>'):kind==='co'?(v&&typeof coBadge==='function'?coBadge(v,24):''):'';
 const txt=o=>String(o?o.text:'').replace(/^—\s*|\s*—$/g,'');
 const b=document.createElement('button');b.type='button';b.className='nsb';
 const paint=()=>{const o=s.options[s.selectedIndex];b.innerHTML=`${ico(o&&o.value)}<span class="nst">${h(txt(o)||'Pick…')}</span><i>▾</i>`;b.classList.toggle('empty',!(o&&o.value))};paint();
 s.insertAdjacentElement('afterend',b);s.addEventListener('change',paint);
 b.addEventListener('click',ev=>{ev.stopPropagation();const old=document.querySelector('.nsm');if(old){old.remove();if(old._for===s)return}
  const m=document.createElement('div');m.className='nsm';m._for=s;const many=s.options.length>8;
  const rows=q=>[...s.options].map((o,i)=>({o,i})).filter(({o})=>o.value&&(!q||o.text.toLowerCase().includes(q))).map(({o,i})=>`<button type="button" class="nsi ${i===s.selectedIndex?'on':''}" data-i="${i}">${ico(o.value)}<span>${(()=>{const [a,...r]=txt(o).split(' · ');return h(a)+(r.length?`<small>${h(r.join(' · '))}</small>`:'')})()}</span>${i===s.selectedIndex?'<b>✓</b>':''}</button>`).join('')||'<div class="nse">No match</div>';
  m.innerHTML=`${many?'<input class="nsq" placeholder="Search…" aria-label="Search">':''}<div class="nsl">${rows('')}</div>`;
  document.body.appendChild(m);const r=b.getBoundingClientRect(),H=Math.min(360,innerHeight-24);
  const below=innerHeight-r.bottom-12>=Math.min(H,260);Object.assign(m.style,{left:Math.min(r.left,innerWidth-Math.max(r.width,260)-12)+'px',width:Math.max(r.width,260)+'px',maxHeight:H+'px',...(below?{top:(r.bottom+8)+'px'}:{bottom:(innerHeight-r.top+8)+'px'})});
  const q=m.querySelector('.nsq');if(q){q.focus();q.addEventListener('input',()=>{m.querySelector('.nsl').innerHTML=rows(q.value.trim().toLowerCase())})}
  m.addEventListener('click',e2=>{e2.stopPropagation();const x=e2.target.closest('.nsi');if(!x)return;s.selectedIndex=+x.dataset.i;s.dispatchEvent(new Event('change',{bubbles:true}));m.remove()})})}
document.addEventListener('click',e=>{const m=document.querySelector('.nsm');if(m&&!e.target.closest('.nsm,.nsb'))m.remove()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelector('.nsm')?.remove();document.querySelector('.ncal')?.remove()}});

/* ---------- calendar ---------- */
const NCAL_FINE=matchMedia('(pointer:fine)').matches;
function ncalOpen(inp){document.querySelector('.ncal')?.remove();const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 const today=TODAY,v=inp.value||'',mn=inp.min||'',mx=inp.max||'';let cur=new Date((v||today)+'T12:00:00');cur.setDate(1);
 const c=document.createElement('div');c.className='ncal';c._for=inp;document.body.appendChild(c);
 const draw=()=>{const y=cur.getFullYear(),mo=cur.getMonth(),first=(new Date(y,mo,1).getDay()+6)%7,days=new Date(y,mo+1,0).getDate();
  let cells='';for(let i=0;i<first;i++)cells+='<span></span>';
  for(let d=1;d<=days;d++){const k=iso(new Date(y,mo,d)),off=(mn&&k<mn)||(mx&&k>mx),we=new Date(y,mo,d).getDay()===0;
   cells+=`<button type="button" data-d="${k}" class="${k===v?'sel':''} ${k===today?'tod':''} ${we?'sun':''}" ${off?'disabled':''}>${d}</button>`}
  c.innerHTML=`<div class="nch"><button type="button" data-m="-1" aria-label="Previous month">‹</button><b>${cur.toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</b><button type="button" data-m="1" aria-label="Next month">›</button></div>
  <div class="ncw">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>`<span>${x}</span>`).join('')}</div><div class="ncg">${cells}</div>
  <div class="ncf"><button type="button" data-q="clear">Clear</button><span>${v?fmt(v):'No date'}</span><button type="button" data-q="today" ${(mn&&today<mn)||(mx&&today>mx)?'disabled':''}>Today</button></div>`};
 draw();const r=inp.getBoundingClientRect(),W=300,Hh=360,below=innerHeight-r.bottom>Hh+12;
 Object.assign(c.style,{left:Math.max(8,Math.min(r.left,innerWidth-W-12))+'px',...(below?{top:(r.bottom+8)+'px'}:{bottom:Math.max(8,innerHeight-r.top+8)+'px'})});
 const set=k=>{inp.value=k;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));c.remove()};
 c.addEventListener('mousedown',e=>e.preventDefault());
 c.addEventListener('click',e=>{e.stopPropagation();const m=e.target.closest('[data-m]'),d=e.target.closest('[data-d]'),q=e.target.closest('[data-q]');
  if(m){cur.setMonth(cur.getMonth()+(+m.dataset.m));draw()}else if(d&&!d.disabled)set(d.dataset.d);else if(q&&!q.disabled)set(q.dataset.q==='today'?today:'')})}
if(NCAL_FINE){
 document.addEventListener('click',e=>{const i=e.target.closest&&e.target.closest('input[type="date"]');if(i&&!i.disabled&&!i.readOnly){e.preventDefault();ncalOpen(i);return}
  const c=document.querySelector('.ncal');if(c&&!e.target.closest('.ncal'))c.remove()},true);
 document.addEventListener('keydown',e=>{const i=e.target;if(i&&i.matches&&i.matches('input[type="date"]')&&(e.key===' '||e.key==='Enter')){e.preventDefault();ncalOpen(i)}});
 addEventListener('scroll',e=>{const c=document.querySelector('.ncal');if(c&&!(e.target.closest&&e.target.closest('.ncal')))c.remove()},true)}

/* ---------- New / Edit project window ---------- */
function pjNice(title){const sh=document.querySelector('#ov .sheet');if(!sh||sh.dataset.pjn)return;const n=sh.querySelector('#tpj-n');if(!n)return;sh.dataset.pjn=1;sh.classList.add('pjnice');
 const h2=sh.querySelector('h2');if(h2)h2.outerHTML=`<div class="pjhd"><span class="pjic">📁</span><div><h2>${h(title)}</h2><p>Name it, say what “done” means, pick an owner and the teams that work on it.</p></div></div>`;
 niceSel(sh.querySelector('#tpj-o'),'person');niceSel(sh.querySelector('#tpj-c'),'co')}
{const _n=A.tkPjNew;A.tkPjNew=function(){const r=_n.apply(this,arguments);pjNice('New project');return r}}
{const _e=A.tkPjEdit;A.tkPjEdit=function(){const r=_e.apply(this,arguments);pjNice('Edit project');return r}}

document.head.insertAdjacentHTML('beforeend',`<style>
.nsb{display:flex;align-items:center;gap:10px;width:100%;min-height:50px;padding:8px 14px;border:1px solid #E4E7EC;border-radius:14px;background:#fff;font:inherit;font-size:15px;font-weight:600;color:#101828;cursor:pointer;text-align:left;box-shadow:0 1px 2px rgba(16,24,40,.05);transition:transform .15s,box-shadow .15s,border-color .15s}
.nsb:hover{transform:translateY(-1px) scale(1.01);box-shadow:0 10px 24px -12px rgba(36,64,142,.45);border-color:#C7D2EE}
.nsb:focus-visible{outline:2px solid #24408E;outline-offset:2px}
.nsb.empty .nst{color:#667085;font-weight:500}.nsb .nst{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nsb>i{font-style:normal;color:#667085;font-size:12px}
.nsb .av,.nsi .av{flex:none}.nsx{width:28px;height:28px;border-radius:50%;background:#F2F4F7;display:grid;place-items:center;font-size:14px;flex:none}
.nsm{position:fixed;z-index:10050;background:#fff;border:1px solid #EAECF0;border-radius:16px;padding:8px;box-shadow:0 26px 54px -18px rgba(36,64,142,.45),0 6px 14px -8px rgba(16,24,40,.22);display:flex;flex-direction:column;gap:6px;overflow:hidden}
.nsq{width:100%;min-height:40px;border:1px solid #E4E7EC;border-radius:10px;padding:8px 12px;font:inherit;font-size:14.5px}
.nsl{overflow:auto;display:flex;flex-direction:column;gap:4px;padding:2px}
.nsi{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:7px 10px;border:1px solid transparent;border-radius:12px;background:#fff;font:inherit;font-size:14.5px;font-weight:600;color:#1D2939;cursor:pointer;text-align:left;transition:transform .12s,box-shadow .12s,background .12s}
.nsi:hover{transform:scale(1.02);background:#F5F7FF;box-shadow:0 8px 18px -10px rgba(36,64,142,.5);border-color:#E0E6F6}
.nsi small{display:block;font-size:12px;font-weight:500;color:#667085}.nsi.on{background:#EEF2FB;color:#24408E}.nsi span{flex:1;min-width:0}.nsi b{color:#24408E}.nse{padding:14px;color:#667085;font-size:14px}
.ncal{position:fixed;z-index:10060;width:300px;background:#fff;border:1px solid #EAECF0;border-radius:18px;overflow:hidden;box-shadow:0 26px 54px -18px rgba(36,64,142,.45),0 6px 14px -8px rgba(16,24,40,.22);font-family:inherit}
.nch{display:flex;align-items:center;justify-content:space-between;padding:12px 10px;background:linear-gradient(135deg,#24408E,#3B5BCC);color:#fff}
.nch b{font-size:15px}.nch button{width:36px;height:36px;border:0;border-radius:10px;background:rgba(255,255,255,.14);color:#fff;font-size:20px;cursor:pointer}.nch button:hover{background:rgba(255,255,255,.26)}
.ncw,.ncg{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;padding:0 10px}
.ncw{padding-top:8px}.ncw span{text-align:center;font-size:11.5px;font-weight:700;color:#98A2B3;padding:4px 0}
.ncg{padding-bottom:8px}.ncg button{height:36px;border:0;border-radius:10px;background:none;font:inherit;font-size:14px;font-weight:600;color:#1D2939;cursor:pointer;transition:transform .1s,background .1s}
.ncg button:hover:not(:disabled){background:#EEF2FB;transform:scale(1.08)}.ncg button.sun{color:#B42318}
.ncg button.tod{box-shadow:inset 0 0 0 1.5px #24408E}.ncg button.sel{background:#24408E;color:#fff}.ncg button:disabled{color:#D0D5DD;cursor:not-allowed}
.ncf{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px 10px;border-top:1px solid #F2F4F7;font-size:12.5px;color:#667085}
.ncf button{min-height:34px;padding:4px 12px;border:1px solid #E4E7EC;border-radius:10px;background:#fff;font:inherit;font-weight:700;font-size:13px;color:#24408E;cursor:pointer}.ncf button:hover{background:#F5F7FF}
@media(pointer:fine){input[type="date"]::-webkit-calendar-picker-indicator{opacity:.55;cursor:pointer}input[type="date"]{cursor:pointer}}
.pjnice{padding-top:0!important}
.pjhd{display:flex;gap:14px;align-items:center;margin:-2px -2px 14px;padding:16px 18px;border-radius:16px;background:linear-gradient(135deg,#24408E,#4F6FD8);color:#fff}
.pjhd h2{margin:0!important;color:#fff!important;font-size:21px}.pjhd p{margin:3px 0 0;font-size:13px;opacity:.85}.pjic{width:44px;height:44px;border-radius:12px;background:rgba(255,255,255,.18);display:grid;place-items:center;font-size:22px;flex:none}
.pjnice label{font-size:13.5px!important;font-weight:700!important;color:#344054!important;margin-top:14px!important}
.pjnice input:not([type=checkbox]){border-radius:14px!important;min-height:50px;border:1px solid #E4E7EC!important;transition:box-shadow .15s,border-color .15s}
.pjnice input:not([type=checkbox]):focus{border-color:#24408E!important;box-shadow:0 0 0 3px rgba(36,64,142,.15)!important}
.pjnice [data-a="tkPjSave"]{min-height:52px;border-radius:14px!important;font-size:16px!important;margin-top:18px!important;box-shadow:0 12px 24px -12px rgba(36,64,142,.6)}
</style>`);
