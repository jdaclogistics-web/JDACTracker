/* ===================== Fresh start for Tasks (Darshan, 29 Nov 2026, before staff start using the app) =====================
   Runs ONCE for the whole company (a flag is saved on the server, so a second device does not run it again):
   • every task in every team is moved to the Recovery bin, EXCEPT the Accounts team
   • test projects removed (Accounts projects and each team's "General" stay)
   • first real SMM (marketing) tasks added: Swapnil's 10-video shoot, Om's 2 paid ad sets. */
const TKW_FLAG='tk_fresh_20261129';
function tkwNewTasks(){const pj={id:'pj_vid10',team:'smm',n:'Team video ad campaign',co:'log',due:'2026-12-03',by:'darshan',at:'2026-11-29'};
 if(!(D.tkProj||[]).some(p=>p.id===pj.id))(D.tkProj=D.tkProj||[]).push(pj);
 const base={proj:'smm',pj:pj.id,co:'log',by:'darshan',gv:'2026-11-29',start:'2026-11-30',type:'One-time',log:[]};
 const T=[
 {...base,id:'dk_vid10',t:'Shoot 10 short videos with the team',o:'swapnil',due:'2026-11-30',st:'To do',pri:'High',tags:['Shoot','Reels'],
  desc:`What: shoot 10 short videos (reels) tomorrow, using people from across the team — CSEs, warehouse, accounts, management — not only the marketing team.

Why: these 10 videos are the creatives for our paid campaign (2 ad sets × ₹500). Om will run the ads from them.

How:
• Each video 15–40 seconds, vertical 9:16, good light, clear sound
• One clear message per video (what we do, a customer problem we solve, behind the scenes, team intro)
• Hook in the first 3 seconds
• Keep raw files named 01–10

Done when: all 10 videos are shot and the raw files are shared in the task chat / drive link here.`,
  check:[{t:'List 10 video ideas + who will be in each',d:false},{t:'Tell the people and fix a time slot',d:false},{t:'Shoot videos 1–5',d:false},{t:'Shoot videos 6–10',d:false},{t:'Share raw files (link in task chat)',d:false}]},
 {...base,id:'dk_ads2',t:'Run paid campaign: 2 ad sets × ₹500',o:'omparvate',due:'2026-12-02',st:'To do',pri:'High',tags:['Meta ads','Paid'],
  desc:`What: put a paid campaign live with 2 ad sets, ₹500 each (₹1,000 total), using the 10 videos Swapnil shoots.

How:
• Pick the best videos for each ad set
• Each ad set: ₹500 budget, its own audience
• WhatsApp click-to-chat ads with the pre-filled campaign code, so every lead is tagged to its ad set in the CRM

Done when: both ad sets are live, and the campaign + ad set names, budget and start date are posted in the task chat. After it ends, post leads, cost per lead and bookings for each ad set.`,
  check:[{t:'Choose videos for ad set 1 and ad set 2',d:false},{t:'Set audiences and ₹500 budget for each',d:false},{t:'Add WhatsApp campaign codes (CRM ⚙ → WhatsApp campaign codes)',d:false},{t:'Both ad sets live — post details in task chat',d:false},{t:'Share results: leads, cost per lead, bookings',d:false}]}];
 T.forEach(t=>{if(!D.tasks.some(x=>x.id===t.id))D.tasks.push(t)})}
function tkwRun(){const keep=t=>t.proj==='acc';const gone=D.tasks.filter(t=>!keep(t));D.trash=D.trash||[];
 gone.forEach(t=>D.trash.push({t,at:new Date().toISOString(),delBy:'darshan',why:'Fresh start 29 Nov'}));D.tasks=D.tasks.filter(keep);
 D.tkProj=(D.tkProj||[]).filter(p=>p.gen||p.team==='acc'||(p.teams&&p.teams.length&&p.teams.every(x=>x==='acc')));
 tkwNewTasks();D[TKW_FLAG]=1;save()}
async function tkwCheck(){if(D[TKW_FLAG])return true;
 if(typeof tsOn==='function'&&tsOn()){if(!isAdm()||(typeof isZen==='function'&&isZen())||!TS.ready)return false;
  try{const r=await lapi('GET','/api/legacy/rows?tbl=app_flags&q='+TKW_FLAG+'&limit=5');if((r.rows||[]).some(x=>x.k===TKW_FLAG)){D[TKW_FLAG]=1;save();return true}
   tkwRun();await tsPush();await lapi('POST','/api/legacy/rows',{tbl:'app_flags',data:{k:TKW_FLAG,by:S.me,note:'Tasks fresh start: all teams cleared except Accounts'}});render();toast('Tasks cleared for a fresh start (Accounts kept) · new SMM tasks added');return true}catch(x){return false}}
 tkwRun();render();return true}
{let n=0;const iv=setInterval(async()=>{n++;if(await tkwCheck()||n>120)clearInterval(iv)},2000)}
/* every browser (staff too) knows the campaign project's name */
if(!(D.tkProj||[]).some(p=>p.id==='pj_vid10'))(D.tkProj=D.tkProj||[]).push({id:'pj_vid10',team:'smm',n:'Team video ad campaign',co:'log',due:'2026-12-03',by:'darshan',at:'2026-11-29'});
