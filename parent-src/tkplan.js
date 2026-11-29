/* SMM campaign plan (Darshan's map, 29 Nov): JDAC Logistics – one campaign, 5 ad sets = 5 customer angles, 2 ads each = 10 videos.
   Updates the two SMM tasks once (marker planV=2 travels with the task, so it never overwrites later edits). */
const TK_ANG=[['House shifting (need-based)','Send your household goods easily.'],['Manufacturers (solution / benefit)','Compare 100+ transporters.'],['Full truck vs PTL (pain point)','Why book a full truck? Send PTL.'],['Pickup delays (frustration point)','Booked a transporter, pickup not on time?'],['Business growth pain','Out-of-city orders? Ship anywhere.']];
function tkPlanApply(){let ch=0;const v=D.tasks.find(t=>t.id==='dk_vid10'),a=D.tasks.find(t=>t.id==='dk_ads2');
 if(v&&v.planV!==2){v.planV=2;v.t='Shoot 10 ad videos — 5 angles × 2 ads';
  v.desc=`What: shoot 10 short videos (reels) tomorrow for the JDAC Logistics campaign — 5 customer angles, 2 videos (Ad 1 + Ad 2) for each. Use people from across the team, not only marketing.

The 10 videos:
${TK_ANG.map((x,i)=>`${i+1}. ${x[0]} — “${x[1]}” → Ad 1, Ad 2`).join('\n')}

How:
• Each video 15–40 seconds, vertical 9:16, good light, clear sound
• The line above is the hook — say it in the first 3 seconds
• Ad 1 and Ad 2 of the same angle should look different (different person / place / style) so we can see which works
• Name files: AS1-Ad1, AS1-Ad2 … AS5-Ad2

Done when: all 10 videos are shot and the raw files are shared in the task chat.`;
  v.check=TK_ANG.flatMap((x,i)=>[{t:`AS${i+1} ${x[0].split(' (')[0]} — Ad 1`,d:false},{t:`AS${i+1} ${x[0].split(' (')[0]} — Ad 2`,d:false}]).concat([{t:'Share all 10 raw files in task chat',d:false}]);ch=1}
 if(a&&a.planV!==2){a.planV=2;a.t='Run campaign: 5 ad sets × 2 ads (₹500 per ad set)';
  a.desc=`What: put the JDAC Logistics campaign live — one campaign, 5 ad sets (5 customer angles), 2 ads in each, using Swapnil's 10 videos.

Ad sets:
${TK_ANG.map((x,i)=>`${i+1}. ${x[0]} — “${x[1]}”`).join('\n')}

How:
• Budget ₹500 per ad set
• Audience of each ad set matches its angle (house shifting → individuals; manufacturers, full truck vs PTL, business growth → business owners)
• WhatsApp click-to-chat ads with a pre-filled code per ad set (CRM ⚙ → WhatsApp campaign codes), so every lead shows its ad set in the CRM

Done when: all 5 ad sets are live and the names, budgets and start date are posted in the task chat. After it runs: leads, cost per lead and bookings for each ad set, and which ad (1 or 2) won.`;
  a.check=[...TK_ANG.map((x,i)=>({t:`Ad set ${i+1} live — ${x[0].split(' (')[0]}`,d:false})),{t:'WhatsApp codes added for all 5 ad sets',d:false},{t:'Results posted: leads, cost per lead, bookings per ad set',d:false}];ch=1}
 const p=(D.tkProj||[]).find(x=>x.id==='pj_vid10');if(p&&p.n!=='JDAC Logistics – One Campaign'){p.n='JDAC Logistics – One Campaign';ch=1}
 if(ch){save();try{if(typeof tsPush==='function')tsPush()}catch(x){}}return ch}
{let n=0;const iv=setInterval(()=>{n++;if(D.tasks.some(t=>t.id==='dk_vid10')){if(tkPlanApply())render();clearInterval(iv)}else if(n>150)clearInterval(iv)},2000)}
