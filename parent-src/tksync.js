/* ===================== Tasks settings shared through the server =====================
   Projects inside teams, team stages + stage automation, goals and the approval switch used to live only in the
   browser where they were made. Now: everyone reads them from the server (on load + every 45 s); admins'
   changes are sent up automatically. So staff phones see the same projects, stages and hand-over rules. */
const TKS={last:'',busy:false,ok:false};
const tksPack=()=>({tkProj:D.tkProj||[],tkCfg:D.tkCfg||{},goals:D.goals||[],tkAppr:!!D.tkAppr});
async function tksPull(){if(!(typeof tsOn==='function'&&tsOn())||TKS.busy)return;TKS.busy=true;try{const r=await lapi('GET','/api/team/settings'),s=r.settings||{};
 if(!TKS.ok&&isAdm()&&!s.updatedAt){TKS.ok=true;TKS.busy=false;return tksPush(true)}       /* first admin seeds the server */
 const loc=tksPack();let ch=false;
 if(Array.isArray(s.tkProj)){const keep=(loc.tkProj||[]).filter(p=>!s.tkProj.some(x=>x.id===p.id)&&isAdm()&&!TKS.ok);D.tkProj=[...s.tkProj,...keep];ch=ch||JSON.stringify(D.tkProj)!==JSON.stringify(loc.tkProj)}
 if(s.tkCfg&&typeof s.tkCfg==='object'){D.tkCfg=s.tkCfg;ch=ch||JSON.stringify(s.tkCfg)!==JSON.stringify(loc.tkCfg)}
 if(Array.isArray(s.goals)&&s.goals.length){D.goals=s.goals;ch=ch||JSON.stringify(s.goals)!==JSON.stringify(loc.goals)}
 if('tkAppr' in s)D.tkAppr=!!s.tkAppr;
 TKS.ok=true;TKS.last=JSON.stringify(tksPack());if(ch){try{_saveRaw()}catch(x){save()}if(!document.querySelector('.sheet'))render()}
 if(isAdm()&&JSON.stringify(D.tkProj)!==JSON.stringify(s.tkProj||[]))tksPush()}catch(x){}TKS.busy=false}
async function tksPush(force){if(!(typeof tsOn==='function'&&tsOn())||!isAdm())return;const j=JSON.stringify(tksPack());if(!force&&j===TKS.last)return;TKS.last=j;try{await lapi('POST','/api/team/settings',{settings:tksPack()})}catch(x){TKS.last='';toast('Task settings not saved to server: '+x.message)}}
{let n=0;const iv=setInterval(()=>{n++;if(typeof TS!=='undefined'&&TS.ready){clearInterval(iv);tksPull();setInterval(()=>{if(document.visibilityState==='visible')tksPull()},45000)}else if(n>300)clearInterval(iv)},1000)}
setInterval(()=>{if(TKS.ok&&isAdm())tksPush()},3000);
