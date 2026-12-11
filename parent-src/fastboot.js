/* ===================== Fast start (12 Dec 2026) =====================
   Before: every open waited for the full server download (staff, attendance, 3 months of reports, tasks)
   behind the loading arrow. Now: if this login synced on this phone/PC in the last 7 days, the panel opens
   instantly with that saved copy and refreshes from the server in the background. */
(function(){if(typeof LIVE==='undefined'||!LIVE)return;
 const K='jdac_lvat';let last=null;try{last=JSON.parse(localStorage.getItem(K)||'null')}catch(x){}
 const fresh=last&&LV.tok&&LV.me&&last.id===LV.me.id&&Date.now()-last.t<7*864e5&&D&&Array.isArray(D.emp)&&D.emp.length;
 let pre=false;if(fresh){LV.ok=true;LV.at=new Date(last.t);pre=true;window.__fastBoot=1}
 const _l=lvLoad;lvLoad=async function(){const r=await _l.apply(this,arguments);
  if(LV.ok&&!LV.err){try{localStorage.setItem(K,JSON.stringify({id:LV.me&&LV.me.id,t:Date.now()}))}catch(x){}pre=false}
  else if(pre&&LV.err){try{toast('No internet — showing your last saved data')}catch(x){}LV.err=''}
  return r};
})();
