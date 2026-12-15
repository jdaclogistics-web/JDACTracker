/* ===================== JDAC HR Consultancy — Hiring partnership proposal emailer (14 Dec, Darshan) =====================
   One rich emailer for every client company, in the HR Consultancy logo colours (teal · navy · purple).
   • CRM → HR Consultancy lead → Email  and  Companies → HR Consultancy → Templates → "Open emailer".
   • Pick the company → To, Name and Subject fill in by themselves. From is always hr.jdac@gmail.com.
   • 1 Copy email (copies the designed email) → 2 Open in Gmail (To + Subject filled, paste with Ctrl+V) → 3 Mark as sent.
   • The email itself is editable: bold / italic / underline / link / font / size / colour / alignment, Undo, Reset,
     Save as default for all (server), Download (.html).
   • Terms: placement fee = one month's salary + GST, 100% on the joining day · free replacement till day 45 ·
     ₹999 one-time onboarding deposit, 100% back to the client's JDAC wallet · 45-day follow-up. */
const HRP={from:'hr.jdac@gmail.com',me:'Snehal B.',site:'jdacstudios.com/hr',
 logo:'https://jdaclogistics-web.github.io/JDACTracker/hr-logo.png',
 teal:'#0796A6',navy:'#0B4A6B',purple:'#6E1E83',ink:'#1D2939',soft:'#EAF6F8'};
const hrNum=t=>!hrPhSet()?String(t):String(t).replace(/(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g,m=>m.replace(/\D/g,'').slice(-10)===HRP.ph.replace(/\D/g,'')?m:'+91 '+HRP.ph);/* HR messages carry only Snehal B's number */
/* HR contact number: kept in the panel's saved settings (server), not in the code — set it once in Connect Hub */
Object.defineProperty(HRP,'ph',{get(){return String(((D.cmTpl||{}).hr||{}).ph||'').trim()||'{HR number}'}});
const hrPhSet=()=>/\d{10}/.test(HRP.ph.replace(/\D/g,''));
A.hrPhSave=()=>{const v=((document.getElementById('hrPh')||{}).value||'').replace(/[^\d ]/g,'').trim();if(!/^\d{5} ?\d{5}$/.test(v))return toast('Enter a 10-digit number');D.cmTpl=D.cmTpl||{};D.cmTpl.hr=D.cmTpl.hr||{};D.cmTpl.hr.ph=v.replace(/^(\d{5})(\d{5})$/,'$1 $2');save();try{ctPush()}catch(x){}toast('HR contact number saved for everyone');render()};
const HRP_KYC='https://jdacstudios.com/hr/kyc/',HRP_HIRE='https://ultimate-darkgoldenrod-elk-26.hostingersite.com/f/?n=jdac-company-onboarding',HRP_PAY='https://rzp.io/rzp/jdachr',HRP_PAYPG='https://ultimate-darkgoldenrod-elk-26.hostingersite.com/pay/',HRP_QR='https://jdaclogistics-web.github.io/JDACTracker/hr-pay-qr.png';
const hrpWaText=(n,co)=>`Hello ${n||'there'},\nGreetings from *JDAC HR Consultancy*, Pune.\n🌐 https://jdacstudios.com/hr/\n\nAs discussed, here is our hiring proposal for *${co||'your company'}*:\n\n✅ We understand your requirement, then call, skill-screen and verify candidates\n✅ Online or walk-in interviews, as you prefer\n✅ Feedback from you and the employee on *day 7 and day 30* after joining\n✅ *Pay only when someone joins*: one month's salary + GST, 100% on the joining day\n✅ *60-day free replacement* if the hire leaves\n✅ ₹999 onboarding deposit comes back *100%* to your JDAC wallet\n\n🎁 *Wallet offer (first JDAC wallet recharge only): Recharge up to ₹10,000, get 100% cashback*\n_Valid for 14 days from your first candidate's joining date._\n_Example: wallet ₹20,000 → hire at ₹25,000 salary → you pay just ₹5,000 + GST_\n\n📄 KYC documents: ${HRP_KYC}\n📝 Start onboarding: ${HRP_HIRE}\n\n${HRP.me.replace(/\.$/,'')}\nJDAC HR Consultancy, Pune\n📞 +91 ${HRP.ph}`;
const hrpWa=(t)=>'https://wa.me/'+(hrPhSet()?'91'+HRP.ph.replace(/\D/g,''):'')+'?text='+encodeURIComponent(t);
function hrpBase(){const T=HRP.teal,N=HRP.navy,P=HRP.purple,I=HRP.ink,F="font-family:Segoe UI,Arial,Helvetica,sans-serif;";
 const btn=(href,txt,bg,fg='#ffffff',bd)=>`<a href="${href}" style="display:block;${F}background:${bg};color:${fg};text-decoration:none;font-weight:700;font-size:15px;padding:15px 22px;border-radius:10px;${bd?'border:1.5px solid '+bd+';':''}">${txt}</a>`;
 const step=(n,t,s,c)=>`<tr><td style="padding:12px 0;border-bottom:1px solid #EEF2F6" valign="top" width="46"><div style="width:32px;height:32px;border-radius:50%;background:${c};color:#fff;${F}font-weight:800;font-size:14px;text-align:center;line-height:32px">${n}</div></td><td style="padding:12px 0;border-bottom:1px solid #EEF2F6;${F}"><div style="font-weight:700;color:${N};font-size:15px">${t}</div><div style="color:#475467;font-size:14px;margin-top:2px">${s}</div></td></tr>`;
 const trust=(ic,t,s,c=T)=>`<tr><td style="padding:6px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #EEF2F6;border-left:4px solid ${P};border-radius:8px"><tr><td width="58" align="center" style="padding:12px 0 12px 6px"><div style="width:36px;height:36px;border-radius:10px;background:${c};color:#ffffff;${F}font-weight:800;font-size:17px;line-height:36px;text-align:center">${ic}</div></td><td style="padding:12px 12px 12px 0;${F}"><div style="font-weight:700;color:${N};font-size:15px">${t}</div><div style="color:#475467;font-size:14px;margin-top:2px">${s}</div></td></tr></table></td></tr>`;
 const kyc=(t)=>`<tr><td width="30" valign="top" style="padding:8px 0;color:${T};font-weight:800;font-size:16px">✓</td><td style="padding:8px 0;border-bottom:1px solid #EEF2F6;${F}font-size:14px;color:${I}">${t}</td></tr>`;
 const dot=(d,x)=>`<td align="center" style="${F}"><div style="color:${x?P:T};font-weight:800;font-size:13px">${d}</div><div style="width:22px;height:22px;border-radius:50%;background:#fff;border:3px solid ${x?P:'#9FD8DF'};margin:6px auto 0"></div></td>`;
 const SC=[T,'#1785A3','#2C6E9E','#4B4F93',P];
 const hs=(n,t)=>`<td align="center" style="${F}"><div class="hrpS hrpS${n}" style="width:40px;height:40px;border-radius:50%;background:${SC[n-1]};border:2px solid #ffffff;box-shadow:0 0 0 4px rgba(255,255,255,.12);color:#fff;font-weight:800;font-size:15px;line-height:40px;margin:0 auto">${n}</div><div style="color:#ffffff;font-size:12px;font-weight:700;margin-top:7px">${t}</div></td>`;
 return `<style>@keyframes hrpGlow{0%,12%{transform:scale(1);box-shadow:0 0 0 4px rgba(255,255,255,.12)}5%{transform:scale(1.22);box-shadow:0 0 0 8px rgba(143,227,236,.55),0 0 22px 6px rgba(143,227,236,.6)}}.hrpS{animation:hrpGlow 5s ease-in-out infinite}.hrpS2{animation-delay:1s}.hrpS3{animation-delay:2s}.hrpS4{animation-delay:3s}.hrpS5{animation-delay:4s}@media (prefers-reduced-motion:reduce){.hrpS{animation:none}}@media (max-width:520px){.hrpStack td{display:block!important;width:100%!important}h1{font-size:21px!important}}</style><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEF4F7;${F}"><tr><td align="center" style="padding:18px 8px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;border-top:6px solid ${T}">
<tr><td style="padding:22px 28px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td valign="middle"><img src="${HRP.logo}" alt="JDAC HR Consultancy" width="150" style="display:block;width:150px;height:auto;border:0"></td><td align="right" valign="middle" style="${F}"><div style="display:inline-block;text-align:left;border-left:4px solid ${P};padding:6px 0 6px 14px"><div style="color:${T};font-size:11px;font-weight:800;letter-spacing:2.5px">JDAC HR CONSULTANCY</div><div style="color:${N};font-size:19px;font-weight:800;line-height:1.2;margin-top:3px">Hiring Partnership<br>Proposal</div></div></td></tr></table></td></tr>
<tr><td style="background:${N};padding:26px 28px 22px">
 <h1 style="${F}color:#ffffff;font-size:25px;line-height:1.3;margin:10px 0 12px;font-weight:800">The right people for {company}: screened, verified and followed up for 60 days.</h1>
 <p style="${F}color:#D7E9F0;font-size:15px;line-height:1.6;margin:0 0 18px">You tell us who you need. We find, call, screen and verify candidates, set up interviews, and stay with you until day 60. <b style="color:#fff">You pay only when someone joins.</b></p>
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding-bottom:10px">${btn(HRP_HIRE,'Start onboarding →',P)}</td></tr><tr><td>${btn(hrpWa('Hi JDAC HR Consultancy, this is {name} from {company}. I would like to start hiring with you.'),'WhatsApp us','transparent','#ffffff','#7FC4D2')}</td></tr></table>
</td></tr>
<tr><td style="background:${N};padding:6px 20px 26px;border-top:1px solid #2A6A86"><div style="${F}color:#BFE3EA;font-size:12px;font-weight:800;letter-spacing:1.5px;text-align:center;margin:14px 0 14px">HOW WE HIRE FOR YOU</div>
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${hs(1,'Your need')}${hs(2,'Screening')}${hs(3,'Verification')}${hs(4,'Interview')}${hs(5,'Joining')}</tr></table></td></tr>
<tr><td style="padding:24px 28px 8px;${F}font-size:15px;line-height:1.65;color:${I}">
 <p style="margin:0 0 12px">Dear {name},</p>
 <p style="margin:0 0 12px">Thank you for your interest in <b>JDAC HR Consultancy</b>. Here is how we work and what we need from {company} to start.</p>
 <p style="margin:0">We are the HR and recruitment arm of <b style="color:${N}">JDAC Sales Private Limited</b>, Pune, helping SMEs and MSMEs hire skilled staff at an affordable cost.</p>
</td></tr>
<tr><td style="padding:20px 28px 4px"><div style="${F}color:${T};font-size:11px;font-weight:800;letter-spacing:2px">HOW WE WORK</div><h2 style="${F}color:${N};font-size:20px;margin:4px 0 12px">Five simple steps</h2>
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${[['Need','Role, skills, salary'],['Screen','Only fit candidates'],['Verify','KYC, last salary'],['Interview','Online or walk-in'],['Join','60-day care · day 7 &amp; 30']].map((x,i)=>`<td width="20%" valign="top" style="padding:0 3px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${i===4?P:i%2?'#F1F7F9':'#E6F4F6'};border-radius:12px"><tr><td height="112" valign="top" style="height:112px;padding:12px 6px;${F}text-align:center"><div style="font-size:22px;font-weight:800;color:${i===4?'#ffffff':i%2?N:T};line-height:1">0${i+1}</div><div style="width:18px;height:3px;border-radius:2px;background:${i===4?'#E7C6EF':P};margin:7px auto"></div><div style="font-size:13px;font-weight:800;color:${i===4?'#ffffff':N};line-height:1.25">${x[0]}</div><div style="font-size:11.5px;color:${i===4?'#F1E4F5':'#475467'};margin-top:4px;line-height:1.35">${x[1]}</div></td></tr></table></td>`).join('')}</tr></table></td></tr>
<tr><td style="padding:22px 28px 4px"><div style="${F}color:${T};font-size:11px;font-weight:800;letter-spacing:2px">WHY COMPANIES TRUST US</div><h2 style="${F}color:${N};font-size:20px;margin:4px 0 12px">Built on trust, backed by results</h2>
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${[[['₹0','upfront','Pay only when someone joins',T],['60','days','Free replacement if a hire leaves',P]],[['Top','profiles','Skill-filtered shortlists only',N],['1','contact','Neutral, transparent, written terms',T]]].map(r=>`<tr>${r.map(x=>`<td width="50%" valign="top" style="padding:5px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E4EEF2;border-radius:12px;background:#ffffff"><tr><td width="78" align="center" style="padding:12px 0 12px 12px"><div style="background:${x[3]};border-radius:12px;padding:8px 4px;${F}text-align:center;color:#ffffff"><div style="font-size:20px;font-weight:800;line-height:1">${x[0]}</div><div style="font-size:9.5px;font-weight:700;letter-spacing:1px;text-transform:uppercase;margin-top:3px;opacity:.9">${x[1]}</div></div></td><td style="padding:12px;${F}font-size:13.5px;font-weight:700;color:${N};line-height:1.35">${x[2]}</td></tr></table></td>`).join('')}</tr>`).join('')}</table></td></tr>
<tr><td style="padding:22px 28px 4px"><div style="${F}color:${T};font-size:11px;font-weight:800;letter-spacing:2px">COMMERCIALS</div><h2 style="${F}color:${N};font-size:20px;margin:4px 0 10px">Simple and clear</h2>
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-radius:12px;overflow:hidden"><tr>
  <td width="34%" align="center" style="background:${N};padding:14px 6px;${F}color:#fff"><div style="font-size:11px;letter-spacing:1px;color:#8FD3DD;font-weight:800">PLACEMENT FEE</div><div style="font-size:17px;font-weight:800;margin-top:4px">1 month's salary</div><div style="font-size:12px;color:#D7E9F0">+ GST, 100% on joining day</div></td>
  <td width="33%" align="center" style="background:${T};padding:14px 6px;${F}color:#fff"><div style="font-size:11px;letter-spacing:1px;color:#D9F6F9;font-weight:800">REPLACEMENT</div><div style="font-size:17px;font-weight:800;margin-top:4px">60 days free</div><div style="font-size:12px;color:#E6FAFC">same role, no extra cost</div></td>
  <td width="33%" align="center" style="background:${P};padding:14px 6px;${F}color:#fff"><div style="font-size:11px;letter-spacing:1px;color:#E7C6EF;font-weight:800">ONBOARDING</div><div style="font-size:17px;font-weight:800;margin-top:4px">₹999 once</div><div style="font-size:12px;color:#F1E4F5">100% back to wallet</div></td></tr></table>
 <p style="${F}font-size:13px;color:#475467;line-height:1.55;margin:8px 0 0">No one joins, no fee. {company} issues its own offer letter and runs payroll.</p></td></tr>
<tr><td style="padding:16px 28px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-radius:16px;background:${P};background-image:linear-gradient(120deg,${P},${N})"><tr><td style="padding:20px 22px;${F}">
 <div style="display:inline-block;background:#FFD27A;color:${N};border-radius:999px;padding:4px 12px;font-size:11px;font-weight:800;letter-spacing:1.5px">LIMITED WALLET OFFER · FIRST RECHARGE ONLY</div>
 <div style="color:#ffffff;font-size:24px;font-weight:800;line-height:1.2;margin-top:10px">Recharge up to ₹10,000.<br><span style="color:#FFD27A">Get the same amount free.</span></div>
 <div style="color:#E9E3F5;font-size:14px;line-height:1.55;margin-top:8px">100% cashback, up to ₹10,000, on your <b>first JDAC wallet recharge only</b>. Your wallet pays your placement fees first. Hire more, pay less.<br><span style="color:#FFD27A;font-weight:700">Valid for 14 days from your first candidate's joining date.</span></div>
 <div style="border-left:3px solid #FFD27A;padding:4px 0 4px 12px;margin-top:12px;color:#ffffff;font-size:13.5px;line-height:1.55;font-style:italic">Recharge ₹10,000 → wallet ₹20,000. Hire at ₹25,000 salary → you pay just ₹5,000 + GST.</div>
 <div style="padding-top:14px"><a href="${HRP_PAYPG}" style="display:inline-block;background:#ffffff;color:${P};text-decoration:none;border-radius:10px;padding:11px 18px;${F}font-weight:800;font-size:14px">Claim the offer · pay ₹999 →</a></div>
</td></tr></table></td></tr>
<tr><td style="padding:8px 28px 4px"><h2 style="${F}color:${N};font-size:20px;margin:0 0 10px">Get started in 3 steps</h2>
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-radius:12px;overflow:hidden"><tr>
  <td width="33%" style="background:${N};padding:12px 10px;${F}color:#fff;font-size:13.5px;font-weight:700;line-height:1.3;white-space:nowrap;text-align:center"><span style="color:#8FD3DD;font-weight:800">01</span>&nbsp; Share KYC</td>
  <td width="34%" style="background:${T};padding:12px 10px;${F}color:#fff;font-size:13.5px;font-weight:700;line-height:1.3;white-space:nowrap;text-align:center"><a href="${HRP_PAY}" style="color:#fff;text-decoration:none"><span style="color:#D9F6F9;font-weight:800">02</span>&nbsp; Onboarding ₹999</a></td>
  <td width="33%" style="background:${P};padding:12px 10px;${F}color:#fff;font-size:13.5px;font-weight:700;line-height:1.3;white-space:nowrap;text-align:center"><span style="color:#E7C6EF;font-weight:800">03</span>&nbsp; Meet candidates</td></tr></table></td></tr>
<tr><td style="padding:14px 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1.5px dashed #7FC4D2;border-radius:12px"><tr><td style="padding:16px 18px 6px;${F}"><div style="color:${N};font-size:18px;font-weight:800">KYC documents we need from {company}</div><div style="color:#667085;font-size:13px;margin-top:3px">Scans or phone photos are fine. Reply to this email or send them on WhatsApp.</div></td></tr>
 <tr><td style="padding:4px 18px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${kyc('<b>Business registration</b> (any one): GST, Udyam (MSME), Shop and Establishment or Incorporation certificate')}${kyc('<b>Company PAN</b>')}${kyc('<b>Authorised person</b>: name, designation, mobile, email + photo ID')}${kyc('<b>Work location</b> address')}${kyc('<b>Hiring requirement</b>: role, openings, salary, timings, skills')}</table></td></tr></table></td></tr>
<tr><td style="padding:12px 28px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #D5EDF1;border-radius:12px;background:#ffffff"><tr>
  <td width="130" align="center" style="padding:10px"><a href="${HRP_PAYPG}" title="Open the QR larger"><img class="hrp-qr" src="${HRP_QR}" width="110" alt="Scan to pay JDAC Sales Pvt Ltd" style="display:block;width:110px;height:auto;border:0;border-radius:8px"></a><a href="${HRP_QR}" download="JDAC-HR-pay-QR.png" style="display:inline-block;margin-top:6px;${F}font-size:12px;font-weight:700;color:${N};text-decoration:none">⬇ Download QR</a></td>
  <td style="padding:10px 14px 10px 4px;${F}"><div style="color:${N};font-size:15px;font-weight:800">Pay the ₹999 deposit</div><div style="color:#475467;font-size:13px;line-height:1.5;margin:3px 0 10px">Scan with any UPI app, or pay online. Paid to JDAC Sales Pvt Ltd · JDAC HR Consultancy.</div><a href="${HRP_PAY}" style="display:inline-block;background:${T};color:#ffffff;text-decoration:none;border-radius:8px;padding:9px 16px;${F}font-weight:800;font-size:13.5px">Pay ₹999 now →</a></td></tr></table></td></tr>
<tr><td style="padding:18px 28px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1.5px solid #D5EDF1;border-radius:16px;background:#F4FAFB"><tr>
 <td style="padding:18px 20px;${F}"><div style="color:${N};font-size:18px;font-weight:800">Ready to hire for {company}?</div><div style="color:#475467;font-size:13.5px;margin-top:3px">Onboarding takes 2 minutes. We start sourcing the same day.</div></td>
 <td align="right" style="padding:18px 20px 18px 0"><a href="${HRP_HIRE}" style="display:inline-block;background:${P};background-image:linear-gradient(120deg,${P},${T});color:#ffffff;text-decoration:none;border-radius:999px;padding:13px 22px;${F}font-weight:800;font-size:15px;white-space:nowrap;box-shadow:0 8px 18px -8px rgba(110,30,131,.6)">Onboard now &nbsp;→</a></td></tr></table></td></tr>
<tr><td style="padding:20px 28px 6px;${F}font-size:15px;line-height:1.65;color:${I}"><p style="margin:0 0 12px">We look forward to building a strong team with {company}. Call or WhatsApp us anytime.</p><p style="margin:0">Warm regards,</p></td></tr>
<tr><td style="padding:10px 28px 26px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4FAFB;border:1px solid #D5EDF1;border-radius:14px"><tr><td style="padding:18px 20px;${F}">
 <div style="font-size:20px;font-weight:800;color:${N}">{me}</div><div style="color:${P};font-weight:700;font-size:15px;margin-top:2px">JDAC HR Consultancy · Pune</div>
 <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:14px"><tr>
  <td style="padding:0 8px 8px 0"><a href="tel:+91${HRP.ph.replace(/\D/g,'')}" style="display:inline-block;background:${N};color:#ffffff;text-decoration:none;border-radius:10px;padding:11px 16px;${F}font-size:16px;font-weight:800">Call +91 ${HRP.ph}</a></td>
  <td style="padding:0 0 8px 0"><a href="${hrpWa('Hi JDAC HR Consultancy')}" style="display:inline-block;background:#1FA855;color:#ffffff;text-decoration:none;border-radius:10px;padding:11px 16px;${F}font-size:16px;font-weight:800">WhatsApp +91 ${HRP.ph}</a></td></tr></table>
 <div style="font-size:15px;line-height:1.8;margin-top:4px;color:${I}"><span style="color:#667085">Email:</span> <a href="mailto:${HRP.from}" style="color:${N};font-weight:700;text-decoration:none">${HRP.from}</a><br><span style="color:#667085">Web:</span> <a href="https://${HRP.site}" style="color:${N};font-weight:700;text-decoration:none">${HRP.site}</a></div>
</td></tr></table></td></tr>
<tr><td style="background:${N};padding:22px 26px 20px;${F}text-align:center"><div style="font-size:15px;font-weight:800;color:#ffffff;letter-spacing:.3px">JDAC HR Consultancy</div><div style="font-size:11px;font-weight:800;letter-spacing:2.5px;color:#8FD3DD;margin-top:3px">JUST DEDICATED AND COMMITTED</div><div style="height:1px;background:#2A6A86;margin:14px auto;width:70%"></div><div style="font-size:12px;line-height:1.8"><a href="https://${HRP.site}" style="color:#BFE6EC;text-decoration:none;font-weight:600">Terms</a><span style="color:#4F8BA3"> &nbsp;•&nbsp; </span><a href="https://${HRP.site}" style="color:#BFE6EC;text-decoration:none;font-weight:600">KYC documents</a><span style="color:#4F8BA3"> &nbsp;•&nbsp; </span><a href="https://${HRP.site}" style="color:#BFE6EC;text-decoration:none;font-weight:600">Refund Policy</a><span style="color:#4F8BA3"> &nbsp;•&nbsp; </span><a href="https://${HRP.site}" style="color:#BFE6EC;text-decoration:none;font-weight:600">Privacy Policy</a></div><div style="font-size:11.5px;line-height:1.7;color:#9CC3D3;margin-top:8px">JDAC Sales Private Limited · 3rd Floor, KPCT Mall, A Wing 321-322,<br>Vitthal Rao Shivarkar Road, Fatima Nagar, Wanworie, Pune, Maharashtra 411013</div></td></tr>
</table></td></tr></table>`}
const hrpTpl=()=>{let s=((D.cmTpl||{}).hr||{}).propHtml;if(!(typeof s==='string'&&s.length>500))return hrpBase();s=s.split('https://jdacstudios.com/hr/hire/').join(HRP_HIRE);s=s.replace(/href="https:\/\/wa\.me\/[^"]*?(wallet%20offer|wallet offer)[^"]*"/g,'href="'+HRP_PAYPG+'"');if(!s.includes('Download QR')||!s.includes('first JDAC wallet recharge'))return hrpBase();s=s.split('Low risk for you, by design').join('Built on trust, backed by results');return s};
const hrpFill=(s,v)=>s.split('{COMPANY_UP}').join(h(String(v.company||'your company').toUpperCase())).split('{company}').join(h(v.company||'your company')).split('{name}').join(h(v.name||'Sir / Madam')).split('{me}').join(h(v.me||HRP.me));
const hrpSubj=co=>`Hiring partnership proposal for ${co||'your company'} | JDAC HR Consultancy`;
/* companies to pick: HR clients + HR Consultancy CRM leads */
function hrpCos(){const L=[];try{(HR.C||[]).filter(c=>!c.internal).forEach(c=>L.push({k:'cl:'+c.id,company:c.n,name:c.contact&&!/desk/i.test(c.contact)?c.contact:'',to:c.email||'',kind:'Client',id:c.id}))}catch(x){}
 try{(D.wa||[]).filter(c=>typeof ctCo==='function'&&ctCo(c)==='hr'&&c.seg!=='js').forEach(c=>L.push({k:'ld:'+c.id,company:c.firm||c.company||c.org||c.n||'',name:c.cp||c.contact||(c.firm||c.company?c.n:'')||'',to:(typeof ctEm==='function'?ctEm(c):c.email)||'',kind:'CRM lead',id:c.id}))}catch(x){}
 return L}
const hrpSent=k=>(D.hrpSent||{})[k];
A.hrpOpen=e=>{const ds=(e&&e.dataset)||{},L=hrpCos();S.hrpK=ds.k||S.hrpK||(L[0]||{}).k||'';hrpDraw()};
function hrpCur(){const L=hrpCos();return L.find(x=>x.k===S.hrpK)||{k:'',company:'',name:'',to:''}}
function hrpDraw(){const L=hrpCos(),c=hrpCur(),sent=hrpSent(c.k),v={company:c.company,name:c.name};
 sheet(`<div class="hrp"><div class="hrp-h"><h2>${h(hrpSubj(c.company))}</h2><div class="hrp-sub">· ${h(c.company||'Pick a company')} <span class="hrp-st ${sent?'ok':''}">${sent?'Sent '+h(fmt(sent.d))+(sent.by?' by '+h(nm(sent.by)):''):'Not sent yet'}</span></div>
 <button class="btn sec sm" data-a="hrpCoOpen" ${c.k?'':'disabled'}>Open company</button></div>
 <div class="hrp-f"><label for="hrpCo">Company</label><div class="hrp-co"><select id="hrpCo" onchange="S.hrpK=this.value;hrpDraw()">${L.length?'':'<option value="">No clients yet — add one in Clients or the Client CRM</option>'}${L.map(x=>`<option value="${h(x.k)}" ${x.k===c.k?'selected':''}>${h(x.company||'(no name)')} · ${x.kind}${hrpSent(x.k)?' · sent':''}</option>`).join('')}</select><button class="btn sm sec" data-a="hrpAddCo" title="Add a new company">＋ Add</button></div>
 <label for="hrpFr">From</label><select id="hrpFr"><option>${HRP.from}</option></select>
 <label for="hrpTo">To</label><input id="hrpTo" type="email" value="${h(c.to)}" placeholder="client@company.com">
 <label for="hrpNm">Name</label><input id="hrpNm" value="${h(c.name)}" placeholder="Contact person" oninput="hrpLive()">
 <label for="hrpSu">Subject</label><input id="hrpSu" value="${h(hrpSubj(c.company))}"></div>
 <div class="hrp-act"><button class="hrp-b p" data-a="hrpCopy"><i>1</i>Copy email</button><button class="hrp-b p" data-a="hrpGmail"><i>2</i>Open in Gmail</button><button class="hrp-b w" data-a="hrpSent"><i>3</i>Mark as sent</button><button class="hrp-b g" data-a="hrpWa">WhatsApp</button></div>
 <p class="hrp-tip">Step 2 opens Gmail (${HRP.from}) with To and Subject filled. Click in the message, press <b>Ctrl+V</b> (phone: long-press → Paste), send, then come back and tap <b>Mark as sent</b>.</p>
 <div class="hrp-lab">EMAIL (EDITABLE)</div>
 <div class="hrp-tb" role="toolbar" aria-label="Edit the email"><span class="hrp-tbt">✏️ Click anywhere in the email to edit it.</span>
  <button data-x="bold" title="Bold"><b>B</b></button><button data-x="italic" title="Italic"><i>I</i></button><button data-x="underline" title="Underline"><u>U</u></button><button data-x="link" title="Link">🔗 Link</button>
  <select data-x="fontName" title="Font"><option value="">Font</option><option>Segoe UI</option><option>Arial</option><option>Georgia</option><option>Verdana</option><option>Tahoma</option><option>Times New Roman</option></select>
  <select data-x="fontSize" title="Size"><option value="">Size</option><option value="2">Small</option><option value="3">Normal</option><option value="4">Large</option><option value="5">Larger</option><option value="6">Huge</option></select>
  <label class="hrp-col" title="Text colour">A<input type="color" data-x="foreColor" value="#0B4A6B"></label>
  <button data-x="justifyLeft" title="Align left">⯇</button><button data-x="justifyCenter" title="Centre">≡</button><button data-x="justifyRight" title="Align right">⯈</button>
  <span class="hrp-sp"></span><button data-x="undo">↶ Undo</button><button data-a="hrpReset">Reset</button>${ctCanP()?'<button data-a="hrpSave">★ Save as default for all</button>':''}<button data-a="hrpDl">⬇ Download</button></div>
 <div class="hrp-mail"><div id="hrpEd" contenteditable="true" spellcheck="true">${hrpFill(hrpTpl(),v)}</div></div></div>`);
 const tb=document.querySelector('.hrp-tb');if(tb){tb.addEventListener('mousedown',ev=>{if(ev.target.closest('button[data-x]'))ev.preventDefault()});
  tb.addEventListener('click',ev=>{const b=ev.target.closest('button[data-x]');if(!b)return;const x=b.dataset.x;if(x==='link'){const u=prompt('Link address (https://…)','https://');if(u)document.execCommand('createLink',false,u)}else document.execCommand(x,false,null)});
  tb.querySelectorAll('select[data-x],input[data-x]').forEach(s=>s.addEventListener('change',()=>{if(s.value)document.execCommand(s.dataset.x,false,s.value);if(s.tagName==='SELECT')s.value=''}))}}
const ctCanP=()=>typeof ctCan==='function'?ctCan():isAdm();
function hrpLive(){/* keep the "Dear …" line in step with the Name box */const ed=document.getElementById('hrpEd'),n=(document.getElementById('hrpNm')||{}).value||'Sir / Madam';if(!ed)return;const p=[...ed.querySelectorAll('p')].find(x=>/^\s*Dear /.test(x.textContent));if(p)p.textContent='Dear '+n+','}
const hrpHtmlNow=()=>{const ed=document.getElementById('hrpEd');return ed?ed.innerHTML:''};
A.hrpCopy=async()=>{const html=hrpHtmlNow(),txt=(document.getElementById('hrpEd')||{}).innerText||'';
 try{if(window.ClipboardItem){await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([txt],{type:'text/plain'})})])}else throw 0;toast('Email copied ✓ — now step 2: Open in Gmail, then Ctrl+V')}
 catch(x){const ed=document.getElementById('hrpEd'),r=document.createRange();r.selectNodeContents(ed);const s=getSelection();s.removeAllRanges();s.addRange(r);try{document.execCommand('copy');toast('Email copied ✓ — now Open in Gmail and paste')}catch(y){toast('Select the email and copy it (Ctrl+C)')}s.removeAllRanges()}};
A.hrpGmail=()=>{const to=((document.getElementById('hrpTo')||{}).value||'').trim(),su=(document.getElementById('hrpSu')||{}).value||'';
 if(to&&!/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(to))return toast('Check the email address');const c=hrpCur();if(c.k.startsWith('ld:')&&to){const l=(D.wa||[]).find(x=>x.id===c.id);if(l&&!l.email){l.email=to;save()}}
 const u='https://mail.google.com/mail/?authuser='+encodeURIComponent(HRP.from)+'&view=cm&fs=1&to='+encodeURIComponent(to)+'&su='+encodeURIComponent(su);
 if(typeof ctOpenTab==='function')ctOpenTab(u);else window.open(u,'_blank','noopener');toast('Gmail opened — click in the message and press Ctrl+V')};
A.hrpSent=()=>{const c=hrpCur();if(!c.k)return toast('Pick a company first');D.hrpSent=D.hrpSent||{};D.hrpSent[c.k]={d:TODAY,by:S.me,to:((document.getElementById('hrpTo')||{}).value||'').trim()};
 if(c.k.startsWith('ld:')){const l=(D.wa||[]).find(x=>x.id===c.id);if(l)try{waLog(l,'📧 Partnership proposal emailed to '+(D.hrpSent[c.k].to||'client'))}catch(x){}}
 try{logA('HR proposal sent · '+c.company)}catch(x){}save();toast('Marked as sent ✓');hrpDraw()};
A.hrpWa=()=>{const c=hrpCur(),n=((document.getElementById('hrpNm')||{}).value||'').trim();const l=c.k.startsWith('ld:')?(D.wa||[]).find(x=>x.id===c.id):null,ph=l&&typeof ctPh==='function'?ctPh(l):'';
 S.hrtCtx={name:n,company:c.company||'',ph:String(ph||'').replace(/\D/g,'')};closeM();S.v='co';S.co='hr';S.tab='tpl';S.hrtK='wa';render();window.scrollTo&&window.scrollTo(0,0)};
A.hrpReset=()=>{const ed=document.getElementById('hrpEd'),c=hrpCur();if(ed&&confirmReset())ed.innerHTML=hrpFill(hrpTpl(),{company:c.company,name:(document.getElementById('hrpNm')||{}).value||c.name})};
const confirmReset=()=>true;
A.hrpSave=()=>{const c=hrpCur(),n=(document.getElementById('hrpNm')||{}).value||c.name||'Sir / Madam';let s=hrpHtmlNow();if(!s)return;
 /* turn this company's names back into fill-ins, so the saved design works for every company */
 const esc=x=>h(String(x));if(c.company){s=s.split(esc(String(c.company).toUpperCase())).join('{COMPANY_UP}').split(esc(c.company)).join('{company}')}s=s.split(esc(n)).join('{name}').split(esc(HRP.me)).join('{me}');
 D.cmTpl=D.cmTpl||{};D.cmTpl.hr=D.cmTpl.hr||{};D.cmTpl.hr.propHtml=s;save();try{ctPush()}catch(x){}toast('Saved as the default emailer for everyone ★')};
A.hrpDl=()=>{const c=hrpCur(),doc=`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${h(hrpSubj(c.company))}</title></head><body style="margin:0">${hrpHtmlNow()}</body></html>`;
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([doc],{type:'text/html'}));a.download='JDAC-HR-Proposal-'+String(c.company||'company').replace(/[^\w]+/g,'-')+'.html';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast('Downloaded')};
A.hrpCoOpen=()=>{const c=hrpCur();if(!c.k)return;closeM();if(c.k.startsWith('cl:')){S.v='co';S.co='hr';S.tab='emp';render();setTimeout(()=>{try{A.hrCo({dataset:{id:c.id}})}catch(x){}},120)}
 else{try{S.v='comms';render();setTimeout(()=>{const b=document.querySelector(`[data-id="${c.id}"][data-a="waOpen"],[data-a="waOpen"][data-id="${c.id}"]`);if(b)b.click();else if(typeof A.waOpen==='function')A.waOpen({dataset:{id:c.id}})},150)}catch(x){}}};
/* CRM → HR Consultancy lead → Email: the emailer opens (the plain templates stay one tap away) */
{const _m=A.ctMail;A.ctMail=function(e){const c=(D.wa||[]).find(x=>x.id===(e&&e.dataset||{}).id);if(c&&!e.dataset.plain&&typeof ctCo==='function'&&ctCo(c)==='hr'&&c.seg!=='js'){S.ctId=c.id;S.hrpK='ld:'+c.id;hrpDraw();
  const hh=document.querySelector('.hrp-h');if(hh)hh.insertAdjacentHTML('beforeend',`<button class="btn sec sm" data-a="ctMail" data-id="${h(c.id)}" data-plain="1">Other email templates</button>`);return}return _m.apply(this,arguments)}}
/* 14 Dec: Client CRM and Job seekers are in CRM already — not shown again under Companies → HR Consultancy */
{const _v=V.co;V.co=()=>{if(S.co==='hr'&&['ecrm','seek','scrm'].includes(S.tab))S.tab='emp';let o=_v();if(S.co!=='hr')return o;return o.replace(/<button[^>]*data-t="(ecrm|seek|scrm)"[\s\S]*?<\/button>/g,'')}}
/* Companies → HR Consultancy → Templates tab: the emailer + WhatsApp and email templates to view / copy */
if(!CTABS.hr.some(x=>x[0]==='tpl'))CTABS.hr.push(['tpl','Templates']);
{const _v=V.co;V.co=()=>{let o=_v();if(S.co!=='hr'||o.includes('hrtplg'))return o;const on=S.tab==='tpl';
 const g=`<div class="hrg hrtplg"><span>OUTREACH</span><div class="chips"><button role="tab" aria-selected="${on}" class="${on?'on':''}" data-a="tab" data-t="tpl">💬 Connect Hub</button></div></div>`;
 return o.includes('<div class="hrg hrforms">')?o.replace('<div class="hrg hrforms">',g+'<div class="hrg hrforms">'):o.includes('<div class="hrg hrmis">')?o.replace('<div class="hrg hrmis">',g+'<div class="hrg hrmis">'):o}}
CP['hr:tpl']=()=>{const k=S.hrtK||'';const wa=typeof ctList==='function'?ctList('hr','wa'):[],ml=typeof ctList==='function'?ctList('hr','mail'):[],fill=s=>String(s||'').split('{me}').join(HRP.me).split('{company}').join('JDAC HR Consultancy');
 const pick=`<div class="hrt-pick"><button class="hrt-opt ${k==='mail'?'on':''}" data-a="hrtK" data-k="mail" aria-pressed="${k==='mail'}"><i>✉</i><b>Email</b><small>The designed partnership proposal and plain email templates</small></button><button class="hrt-opt wa ${k==='wa'?'on':''}" data-a="hrtK" data-k="wa" aria-pressed="${k==='wa'}"><i>✆</i><b>WhatsApp</b><small>Ready messages to copy and send</small></button></div>`;
 const phb=ctCanP()?`<div class="hrt-ph ${hrPhSet()?'':'need'}"><label for="hrPh" title="HR contact number used in every email and WhatsApp message">📞 HR no.</label><div><span>+91</span><input id="hrPh" inputmode="numeric" maxlength="11" value="${hrPhSet()?h(HRP.ph):''}" placeholder="10-digit number"><button class="btn sm" data-a="hrPhSave">Save</button></div>${hrPhSet()?'<small style="color:#1F7A45">✓ Used in every email and WhatsApp message</small>':'<small>Not set yet — messages show {HR number}</small>'}</div>`:'';
 const addC=`<button class="hrt-opt hrt-addco" data-a="hrQuickCo" title="Quick add a company"><i>＋</i><b>Add company</b></button>`;
 const pickP=pick.replace('<div class="hrt-pick">','<div class="hrt-pick">'+phb).replace(/<\/div>$/,addC+'</div>');
 if(!k)return `<div class="hrt"><h3 class="hrt-q">How do you want to reach the client?</h3>${pickP}</div>`;
 if(k==='wa')return `<div class="hrt">${pickP}<h4 class="hrt-h">WhatsApp templates <span>${wa.length}</span></h4><div class="hrt-grid">${wa.map((t,i)=>`<div class="hrt-c wa"><b>${h(t.n)}</b><pre>${h(fill(t.t))}</pre><button class="btn sm sec" data-a="hrtCp" data-k="wa" data-i="${i}">Copy</button></div>`).join('')||'<p class="mut sm">None yet</p>'}</div>${ctCanP()?'<p style="margin-top:12px"></p>':''}</div>`;
 return `<div class="hrt">${pickP}<div class="hrt-hero"><div class="hrt-prev"><div class="hrt-frame">${hrpFill(hrpTpl(),{company:'Your Client',name:'Client Name'})}</div></div>
 <div class="hrt-info"><span class="hrt-k">EMAILER</span><h3>Hiring partnership proposal</h3><p>The designed email for client companies — 60-day follow-up, 100% fee on the joining day, ₹999 deposit back to the wallet, KYC list and 3 steps. Pick a company and the name, email and subject fill in.</p>
  <div class="hrt-btns"><button class="btn" data-a="hrpOpen">📧 Open emailer</button>${ctCanP()?'<button class="btn sec" data-a="ctEdit" data-k="mail" data-co="hr">✎ Edit plain email templates</button>':''}</div>
  <p class="xs mut">${Object.keys(D.hrpSent||{}).length} proposal${Object.keys(D.hrpSent||{}).length===1?'':'s'} marked as sent.</p></div></div>
 <h4 class="hrt-h">Plain email templates <span>${ml.length}</span></h4><div class="hrt-grid">${ml.map((t,i)=>`<div class="hrt-c ml"><b>${h(t.n)}</b><small>${h(fill(t.s))}</small><pre>${h(fill(t.b))}</pre><button class="btn sm sec" data-a="hrtCp" data-k="mail" data-i="${i}">Copy</button></div>`).join('')||'<p class="mut sm">None yet</p>'}</div></div>`};
A.hrtK=e=>{S.hrtK=S.hrtK===e.dataset.k?'':e.dataset.k;render()};
A.hrtCpP=async()=>{try{await navigator.clipboard.writeText(hrpWaText('{name}','{company}'));toast('Copied — change {name} and {company} before sending')}catch(x){toast('Could not copy')}};
A.hrtCp=async e=>{const t=ctList('hr',e.dataset.k)[+e.dataset.i];if(!t)return;const s=e.dataset.k==='wa'?t.t:('Subject: '+t.s+'\n\n'+t.b);try{await navigator.clipboard.writeText(String(s).split('{me}').join(HRP.me));toast('Copied')}catch(x){toast('Could not copy')}};
document.head.insertAdjacentHTML('beforeend',`<style>
.sheet:has(.hrp){max-width:860px!important;width:min(860px,96vw)!important}.hrp{max-width:820px}.hrp-tb select{width:auto!important;min-width:0!important;margin:0!important}.hrp-col{width:auto!important;height:auto!important}.hrp-col input[type=color]{width:22px!important;height:18px!important;min-height:0!important}.hrp-h{display:flex;flex-direction:column;gap:6px;align-items:flex-start;margin-bottom:14px}.hrp-h h2{margin:0;color:#0B4A6B;font-size:22px;line-height:1.25}
.hrp-sub{color:#667085;font-size:14px}.hrp-st{display:inline-block;margin-left:6px;background:#E6F4F6;color:#0B4A6B;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:700}.hrp-st.ok{background:#E8F7EE;color:#1F7A45}
.hrp-f{display:grid;grid-template-columns:90px 1fr;gap:8px 12px;align-items:center;margin-bottom:14px}.hrp-f label{font-weight:700;color:#475467;font-size:14px}.hrp-f input,.hrp-f select{border:1.5px solid #E4E7EC;border-radius:10px;padding:10px 12px;font:inherit;font-size:14.5px;background:#fff}
.hrp-act{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}.hrp-b{display:inline-flex;align-items:center;gap:9px;border:0;border-radius:10px;padding:11px 18px;font:inherit;font-weight:800;font-size:14.5px;cursor:pointer;transition:transform .15s,box-shadow .15s}
.hrp-b i{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,.22);font-style:normal;font-size:12px}.hrp-b.p{background:#6E1E83;color:#fff}.hrp-b.w{background:#fff;color:#0B4A6B;border:1.5px solid #D0D5DD}.hrp-b.w i{background:#E6F4F6}.hrp-b.g{background:#1FA855;color:#fff}
.hrp-b:hover{transform:translateY(-2px) scale(1.03);box-shadow:0 10px 22px -12px rgba(0,0,0,.45)}
.hrp-tip{color:#475467;font-size:13.5px;line-height:1.5;margin:4px 0 14px}.hrp-lab{color:#6E1E83;font-weight:800;font-size:12px;letter-spacing:1px;margin-bottom:6px}
.hrp-tb{display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#FFF8E6;border:1px solid #F5DFA6;border-radius:12px;padding:10px;position:sticky;top:0;z-index:3}
.hrp-tbt{font-weight:800;color:#7A4B00;font-size:13.5px;margin-right:4px}.hrp-tb button,.hrp-tb select,.hrp-col{border:1px solid #E4D3A2;background:#fff;border-radius:8px;padding:6px 10px;font:inherit;font-size:13px;cursor:pointer;color:#344054}
.hrp-tb button:hover,.hrp-tb select:hover,.hrp-col:hover{box-shadow:0 6px 14px -8px rgba(0,0,0,.35);transform:scale(1.05)}.hrp-col{display:inline-flex;align-items:center;gap:4px;font-weight:800}.hrp-col input{width:22px;height:18px;border:0;padding:0;background:none}.hrp-sp{flex:1}
.hrp-mail{margin-top:10px;border:1px solid #E4E7EC;border-radius:12px;overflow:hidden}#hrpEd{outline:none}#hrpEd:focus-within{box-shadow:inset 0 0 0 2px #9FD8DF}
.hrt-ph{width:100%;box-sizing:border-box;justify-self:stretch;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:6px;background:#fff;border:1.5px solid #E4E7EC;border-top:5px solid #0796A6;border-radius:16px;padding:14px 16px}.hrt-ph>div{display:flex;align-items:center;gap:6px;width:100%}.hrt-ph>div span{font-weight:700;color:#475467}.hrt-ph.need{border-color:#F59E0B;background:#FFF8E6}.hrt-ph label{font-weight:700;color:#0B4A6B}.hrt-ph input{flex:1;min-width:0;width:auto!important;margin:0!important}.hrt-ph small{color:#B54708}
.hrt-q{color:#0B4A6B;margin:4px 0 12px}.hrt-pick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:18px;max-width:900px;align-items:stretch}@media(max-width:760px){.hrt-pick{grid-template-columns:1fr}}
.hrt-opt{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;background:#fff;border:1.5px solid #E4E7EC;border-top:5px solid #6E1E83;border-radius:16px;padding:16px 18px;font:inherit;cursor:pointer;transition:transform .16s,box-shadow .16s}.hrt-opt.wa{border-top-color:#1FA855}
.hrt-opt i{font-style:normal;font-size:22px;width:42px;height:42px;display:grid;place-items:center;border-radius:12px;background:#F3E8F7;color:#6E1E83;margin-bottom:4px}.hrt-opt.wa i{background:#E8F7EE;color:#1F7A45}.hrt-opt b{font-size:17px;color:#0B4A6B}.hrt-opt small{color:#667085;font-size:13px}
.hrt-opt:hover{transform:translateY(-3px) scale(1.03);box-shadow:0 16px 30px -16px rgba(11,74,107,.5)}.hrt-opt.on{border-color:#0B4A6B;box-shadow:0 0 0 3px #CDE7EE}
.hrt-hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:18px;align-items:start;margin-bottom:18px}@media(max-width:900px){.hrt-hero{grid-template-columns:1fr}}
.hrt-prev{height:420px;overflow:hidden;border-radius:14px;border:1px solid #E4E7EC;position:relative;box-shadow:0 18px 36px -22px rgba(11,74,107,.5);transition:transform .2s,box-shadow .2s;cursor:pointer}.hrt-prev:hover{transform:translateY(-3px) scale(1.01);box-shadow:0 26px 44px -22px rgba(11,74,107,.6)}
.hrt-frame{transform:scale(.7);transform-origin:top left;width:142.8%;pointer-events:none}.hrt-prev:after{content:'';position:absolute;inset:auto 0 0 0;height:70px;background:linear-gradient(transparent,#fff)}
.hrt-k{color:#0796A6;font-weight:800;font-size:11px;letter-spacing:2px}.hrt-info h3{margin:4px 0 8px;color:#0B4A6B;font-size:22px}.hrt-info p{color:#475467;line-height:1.55}.hrt-btns{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.hrt-h{margin:18px 0 10px;color:#0B4A6B}.hrt-h span{background:#E6F4F6;border-radius:999px;padding:2px 9px;font-size:12px;margin-left:6px}
.hrt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}.hrt-c{background:#fff;border:1px solid #E4E7EC;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:6px;transition:transform .16s,box-shadow .16s}
.hrt-c:hover{transform:translateY(-3px) scale(1.02);box-shadow:0 16px 30px -16px rgba(11,74,107,.45)}.hrt-c.wa{border-top:4px solid #1FA855}.hrt-c.ml{border-top:4px solid #6E1E83}.hrt-c b{color:#0B4A6B}.hrt-c small{color:#667085}
.hrt-c pre{white-space:pre-wrap;font:inherit;font-size:13px;color:#344054;max-height:160px;overflow:auto;margin:0;background:#F9FAFB;border-radius:8px;padding:8px}.hrt-c .btn{align-self:flex-start}
</style>`);
document.addEventListener('click',e=>{if(e.target.closest('.hrt-prev'))A.hrpOpen({dataset:{}})});
/* 14 Dec (Darshan): header has two parts only — COMPANY (Clients · Jobs, joined together) and Employees (no extra "Employee" label) */
{const _v=V.co;V.co=()=>{let o=_v();if(S.co!=='hr')return o;
 return o.replace('<div class="hrg"><span>EMPLOYER</span><div class="chips">','<div class="hrg hrcoj"><span>COMPANY</span><div class="chips">').replace(/<div class="hrg"><span>EMPLOYEE<\/span><div class="chips">/,'<div class="hrg hrempj"><span>&nbsp;</span><div class="chips">')}}
document.head.insertAdjacentHTML('beforeend',`<style>
.hrcoj .chips,.hrempj .chips{background:#fff;border:1.5px solid #CDE7EE;border-radius:14px;padding:4px;gap:4px!important;box-shadow:0 6px 16px -12px rgba(11,74,107,.45)}
.hrcoj .chips>button+button{position:relative}.hrcoj .chips>button+button:before{content:'';position:absolute;left:-4px;top:22%;bottom:22%;width:1.5px;background:#CDE7EE}
.hrcoj>span,.hrempj>span{color:#0B4A6B!important}
</style>`);
/* 14 Dec (Darshan): Purchases tab removed from HR Consultancy (no vendors there) */
CTABS.hr=CTABS.hr.filter(x=>x[0]!=='pur');
{const _v=V.co;V.co=()=>{if(S.co==='hr'&&S.tab==='pur')S.tab='emp';let o=_v();if(S.co!=='hr')return o;return o.replace(/<button[^>]*data-t="pur"[\s\S]*?<\/button>/g,'')}}
/* Snehal B handles HR Consultancy clients and employees: she sees Team view, Clients, Jobs, Employees, Email · WhatsApp,
   Forms and MIS Billing — not the money Dashboard */
const HR_SB={'hr:hire':'edit','hr:emp':'edit','hr:jobs':'edit','hr:placed':'edit','hr:tpl':'edit','hr:forms':'edit','hr:mis':'edit'};
if(typeof WK_DEF!=='undefined')WK_DEF.snehalb=Object.assign({},WK_DEF.snehalb||{},HR_SB);
(function sbAcc(){let n=0;const t=setInterval(()=>{n++;try{const r=(D.st.wacc||[]).find(x=>x.id==='snehalb'&&!x.deleted);if(r){r.a=r.a||{};let ch=0;Object.keys(HR_SB).forEach(k=>{if(!r.a[k]){r.a[k]=HR_SB[k];ch=1}});if(r.a['hr:dash']){delete r.a['hr:dash'];ch=1}if(ch&&S.me==='snehalb')render()}}catch(x){}if(n>40)clearInterval(t)},1500)})();
/* 14 Dec (Darshan): HR Consultancy tabs in ONE aligned row:
   Dashboard · Team view · Company ▾ (Clients / Jobs) · Employees · Connect Hub · Forms · MIS Billing */
{const _v=V.co;V.co=()=>{let o=_v();if(S.co!=='hr')return o;const m=o.match(/<div class="hrtabs">[\s\S]*?(?=<div style="margin-top:12px">)/);if(!m)return o;
 const has=t=>new RegExp('data-t="'+t+'"').test(m[0]),on=t=>S.tab===t,b=(t,l)=>has(t)?`<button role="tab" aria-selected="${on(t)}" class="hrb ${on(t)?'on':''}" data-a="tab" data-t="${t}">${l}</button>`:'';
 const coOn=on('emp')||on('jobs'),co=has('emp')||has('jobs')?`<div class="hrb-co"><button class="hrb ${coOn?'on':''}" data-a="hrCoMenu" aria-haspopup="true" aria-expanded="${!!S.hrCoM}">🏢 Company${coOn?` · ${on('jobs')?'Jobs':'Clients'}`:''} <i>▾</i></button>${S.hrCoM?`<div class="hrb-m" role="menu">${has('emp')?`<button role="menuitem" class="${on('emp')?'on':''}" data-a="hrCoPick" data-t="emp"><b>Clients</b><small>Companies we hire for</small></button>`:''}${has('jobs')?`<button role="menuitem" class="${on('jobs')?'on':''}" data-a="hrCoPick" data-t="jobs"><b>Jobs</b><small>Open positions</small></button>`:''}</div>`:''}</div>`:'';
 const bar=`<div class="hrbar" role="tablist">${b('dash','📊 Dashboard')}${b('hire','👥 Team view')}${co}${b('placed','🧑‍💼 Employees')}${b('tpl','💬 Connect Hub')}${b('forms','📝 Forms')}${b('mis','₹ MIS Billing')}</div>`;
 return o.replace(m[0],bar)}}
A.hrCoMenu=()=>{S.hrCoM=!S.hrCoM;render()};A.hrCoPick=e=>{S.hrCoM=false;S.tab=e.dataset.t;render()};
document.addEventListener('click',e=>{if(S.hrCoM&&!e.target.closest('.hrb-co')){S.hrCoM=false;render()}});
document.head.insertAdjacentHTML('beforeend',`<style>
.hrbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:#fff;border:1px solid #E4EEF2;border-radius:16px;padding:8px;box-shadow:0 8px 20px -16px rgba(11,74,107,.45);margin:4px 0 2px}
.hrb{display:inline-flex;align-items:center;gap:6px;border:1.5px solid #D5EDF1;background:#F4FAFB;color:#0B4A6B;border-radius:12px;padding:9px 14px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;transition:transform .15s,box-shadow .15s,background .15s;white-space:nowrap}
.hrb:hover{transform:translateY(-2px) scale(1.04);box-shadow:0 10px 20px -12px rgba(11,74,107,.55);background:#fff}
.hrb.on{background:linear-gradient(135deg,#0796A6,#0B4A6B);color:#fff;border-color:transparent;box-shadow:0 10px 20px -12px rgba(7,150,166,.8)}
.hrb i{font-style:normal;font-size:11px;opacity:.8}.hrb-co{position:relative}
.hrb-m{position:absolute;left:0;top:calc(100% + 8px);z-index:40;min-width:220px;background:#fff;border:1px solid #E4E7EC;border-radius:14px;padding:6px;box-shadow:0 22px 44px -18px rgba(16,40,80,.45);animation:tkgin .15s ease-out}
.hrb-m button{display:flex;flex-direction:column;align-items:flex-start;width:100%;border:0;background:none;border-radius:10px;padding:9px 12px;font:inherit;cursor:pointer;text-align:left;transition:transform .14s,background .14s,box-shadow .14s}
.hrb-m button b{color:#0B4A6B;font-size:14px}.hrb-m button small{color:#667085;font-size:12px}.hrb-m button:hover{background:#F0F8FA;transform:scale(1.03);box-shadow:0 8px 16px -10px rgba(11,74,107,.45)}.hrb-m button.on{background:#E6F4F6}
@keyframes tkgin{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
</style>`);
/* 14 Dec (Darshan): form builder questions open in the middle of the page (not the browser's pop-up at the top) */
function hfAsk(msg,yes,go,danger){document.querySelector('.hfask')?.remove();document.body.insertAdjacentHTML('beforeend',`<div class="hfask" role="dialog" aria-modal="true"><div class="hfask-c"><b>${h(msg)}</b><div class="hfask-b"><button class="btn sec" data-k="no">Keep editing</button><button class="btn ${danger?'red':''}" data-k="yes">${h(yes)}</button></div></div></div>`);
 const el=document.querySelector('.hfask');el.querySelector('[data-k=yes]').focus();el.addEventListener('click',ev=>{const k=ev.target.closest('[data-k]');if(ev.target===el||k){el.remove();if(k&&k.dataset.k==='yes')go()}});
 el.addEventListener('keydown',ev=>{if(ev.key==='Escape')el.remove()})}
A.hfX=()=>hfAsk('Close the form builder? Changes that are not saved will be lost.','Close builder',()=>{document.getElementById('hfb')?.remove();HFB=null});
{const _rm=A.hfRm;A.hfRm=e=>{const x=HFB&&HFB.fields[+e.dataset.i];if(!x)return;hfAsk('Delete the field "'+(x.label||'Untitled')+'"?','Delete field',()=>{HFB.fields.splice(+e.dataset.i,1);hfDraw()},1)}}
{const _d=A.hfDel;A.hfDel=e=>{if(!HFB||!HFB.id)return _d(e);hfAsk('Delete "'+HFB.title+'"? Its link stops working.','Delete form',async()=>{const f=fmOf(HFB.id);document.getElementById('hfb').remove();HFB=null;await fmPatch(f,{status:'closed'});toast('Form deleted')},1)}}
document.head.insertAdjacentHTML('beforeend',`<style>.hfask{position:fixed;inset:0;z-index:10050;background:rgba(16,24,40,.45);display:grid;place-items:center;animation:tkgin .15s}
.hfask-c{background:#fff;border-radius:18px;padding:22px 24px;width:min(420px,92vw);box-shadow:0 30px 60px -20px rgba(16,24,40,.55);display:flex;flex-direction:column;gap:16px}.hfask-c b{font-size:16px;color:#1D2939;line-height:1.4}
.hfask-b{display:flex;justify-content:flex-end;gap:8px}.hfask .btn.red{background:#D92D20;color:#fff}</style>`);

/* 14 Dec (Darshan): client WhatsApp messages, same terms as the emailer, shown as WhatsApp previews */
const HR_WA=()=>[
 {n:'Hiring proposal',t:hrpWaText('{name}','{company}')},
 {n:'KYC documents request',t:`Hello {name},\n\nThis is ${HRP.me.replace(/\.$/,'')} from *JDAC HR Consultancy*. To start hiring for *{company}*, please share these documents (photos or PDF are fine):\n\n1. GST / Udyam / Shop Act certificate\n2. Company PAN\n3. Photo ID of the authorised person\n4. Work location address\n5. Job requirement: role, openings, salary, timings\n\nFull list: ${HRP_KYC}\n\nThank you!`},
 {n:'₹999 deposit reminder',t:`Hello {name},\n\nA quick reminder from *JDAC HR Consultancy*: the one-time *₹999 onboarding deposit* for *{company}* is pending. It comes back *100%* to your JDAC wallet.\n\n💳 Pay here: ${HRP_PAY}\n\n🎁 Recharge ₹10,000 and get *₹10,000 cashback* — your wallet pays your placement fees first.\n\nOnce it is done, we start sharing screened profiles right away.\n\n${HRP.me.replace(/\.$/,'')}\n📞 +91 ${HRP.ph}`}];
const HR_CW=()=>[
 {n:'Interview invite',t:`Hello {candidate} 👋\n\nThis is ${HRP.me.replace(/\.$/,'')} from *JDAC HR Consultancy*, Pune.\n🎉 *Congratulations! Your profile has been shortlisted for an interview.*\n\n🏢 *Company:* {company}\n💼 *Role:* {role}\n📅 *Date:* {date}\n⏰ *Time:* {time}\n📍 *Location / link:* {location}\n\n*Please carry:*\n• Updated resume (2 copies)\n• Aadhaar and PAN card\n• Last salary slip, if any\n\n✅ Please reply *YES* to confirm you will attend.\n_Reach 10 minutes early and dress formally._\n\n💚 Our service is always *FREE* for job seekers — we never charge candidates.\n\n${HRP.me.replace(/\.$/,'')}\nJDAC HR Consultancy, Pune\n📞 +91 ${HRP.ph}`},
 {n:'Joining documents',t:`Hello {candidate} 👋\n\n🎉 *Congratulations from JDAC HR Consultancy!*\nYou are joining *{company}* on *{date}*.\n\nFor your joining, please keep these ready:\n\n1. Aadhaar card\n2. PAN card\n3. Last salary slip\n4. Relieving letter (previous company)\n5. 2 passport-size photos\n\n📤 Send photos of the documents here, or bring them on your joining day.\n\nAll the best for your new role! 🌟\n\n${HRP.me.replace(/\.$/,'')}\nJDAC HR Consultancy, Pune\n📞 +91 ${HRP.ph}`}];
const waFill=t=>{const c=S.hrtCtx||{};let x=hrNum(String(t||'')).split('{me}').join(HRP.me);if(c.name)x=x.split('{name}').join(c.name);if(c.company)x=x.split('{company}').join(c.company);return x};
const waFmt=t=>h(waFill(t)).replace(/\*([^*\n]+)\*/g,'<b>$1</b>').replace(/_([^_\n]+)_/g,'<i>$1</i>').replace(/\{(name|company|candidate|role|date|time|location)\}/g,'<span class="wab-v">{$1}</span>').replace(/(https?:\/\/[^\s<]+)/g,'<u>$1</u>').replace(/\n/g,'<br>');
const waCard=(t,i,k)=>`<div class="hrt-w"><div class="hrt-wh"><b>${h(t.n)}</b><span class="hrt-wb"><button class="btn sm sec" data-a="hrtCpW" data-k="${k}" data-i="${i}">Copy</button><button class="hrt-waic" data-a="hrtOpW" data-k="${k}" data-i="${i}" title="Open in WhatsApp" aria-label="Open in WhatsApp"><svg viewBox="0 0 32 32" width="20" height="20" aria-hidden="true"><path fill="#fff" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.3.6 4.5 1.8 6.4L3.2 29l7.2-1.9c1.8 1 3.8 1.5 5.9 1.5h0c7 0 12.7-5.6 12.7-12.6C29 9.1 23.1 3 16 3zm0 23.1c-1.9 0-3.7-.5-5.3-1.4l-.4-.2-4.3 1.1 1.1-4.2-.3-.4a10.4 10.4 0 0 1-1.6-5.6C5.2 9.8 10 5.1 16 5.1c5.8 0 10.6 4.7 10.6 10.5S21.9 26.1 16 26.1zm5.8-7.8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.6-.9-.8-1.6-1.9-1.7-2.2-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.7 5.8 5.1.8.4 1.4.6 1.9.7.8.3 1.6.2 2.2.1.7-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.1-.3-.2-.6-.3z"/></svg></button></span></div><div class="wab-bg"><div class="wab">${waFmt(t.t)}<small>${new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})} ✓✓</small></div></div></div>`;
const hrtTxt=e=>{const L=e.dataset.k==='hr'?HR_WA():e.dataset.k==='cw'?HR_CW():ctList('hr','wa'),t=L[+e.dataset.i];return t?waFill(t.t):''};
A.hrtCpW=async e=>{const x=hrtTxt(e);if(!x)return;try{await navigator.clipboard.writeText(x);toast(/\{\w+\}/.test(x)?'Copied — fill the {…} parts before sending':'Copied ✓')}catch(y){toast('Could not copy')}};
A.hrtOpW=e=>{const x=hrtTxt(e);if(!x)return;const ph=(S.hrtCtx||{}).ph||'',u='https://wa.me/'+(ph?(ph.length===10?'91'+ph:ph):'')+'?text='+encodeURIComponent(x);if(typeof ctOpenTab==='function')ctOpenTab(u);else window.open(u,'_blank','noopener')};
A.hrtW=e=>{S.hrtW=e.dataset.w;render()};
A.hrtCtxX=()=>{S.hrtCtx=null;render()};
{const _cp=CP['hr:tpl'];CP['hr:tpl']=()=>{let o=_cp();if(S.hrtK!=='wa')return o;const old=(typeof ctList==='function'?ctList('hr','wa'):[]).filter(t=>!/proposal|kyc|deposit/i.test(t.n));
 const i=o.indexOf('<h4 class="hrt-h">WhatsApp templates');if(i<0)return o;const pick=o.slice(0,i);
 const cx=S.hrtCtx&&(S.hrtCtx.company||S.hrtCtx.name)?`<div class="hrt-ctx">💬 Messages filled for <b>${h(S.hrtCtx.company||'')}</b>${S.hrtCtx.name?' · '+h(S.hrtCtx.name):''}${S.hrtCtx.ph?' · +'+h(S.hrtCtx.ph.length===10?'91'+S.hrtCtx.ph:S.hrtCtx.ph):' · pick the chat in WhatsApp'}<button class="lnk" data-a="hrtCtxX">Clear</button></div>`:'';
 const W=S.hrtW||'client',oldL=old,tabs=[['client','🏢 Client messages',HR_WA().length],['cand','🧑‍💼 Candidate messages',HR_CW().length],['other','📋 Other templates',oldL.length]];
 const tb=`<div class="hrt-wt" role="tablist">${tabs.map(t=>`<button role="tab" aria-selected="${W===t[0]}" class="${W===t[0]?'on':''}" data-a="hrtW" data-w="${t[0]}">${t[1]} <i>${t[2]}</i></button>`).join('')}</div>`;
 const body=W==='cand'?`<p class="xs mut" style="margin:0 0 10px">For job seekers: interview invite and joining documents. Fill the highlighted parts before sending.</p><div class="hrt-wgrid">${HR_CW().map((t,i)=>waCard(t,i,'cw')).join('')}</div>`
  :W==='other'?(oldL.length?`<div class="hrt-wgrid">${oldL.map(t=>waCard(t,ctList('hr','wa').indexOf(t),'ct')).join('')}</div>`:'<p class="mut sm">No other templates yet</p>')+(ctCanP()?'<p style="margin-top:12px"><button class="btn sec" data-a="ctEdit" data-k="wa" data-co="hr">✎ Edit other WhatsApp templates</button></p>':'')
  :`<p class="xs mut" style="margin:0 0 10px">Same terms as the emailer: 60-day free replacement, feedback on day 7 and day 30, ₹999 back to the wallet, ₹10,000 wallet offer.</p><div class="hrt-wgrid">${HR_WA().map((t,i)=>waCard(t,i,'hr')).join('')}</div>`;
 return pick+cx+tb+body+'</div>';}}
document.head.insertAdjacentHTML('beforeend',`<style>.hrt-wt{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 14px}.hrt-wt button{display:inline-flex;align-items:center;gap:7px;border:1.5px solid #D5EDF1;background:#fff;color:#0B4A6B;border-radius:12px;padding:9px 14px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;transition:transform .15s,box-shadow .15s}.hrt-wt button i{font-style:normal;background:#E6F4F6;border-radius:999px;padding:1px 8px;font-size:12px}.hrt-wt button:hover{transform:translateY(-2px) scale(1.04);box-shadow:0 10px 20px -12px rgba(11,74,107,.5)}.hrt-wt button.on{background:#25D366;border-color:#25D366;color:#fff}.hrt-wt button.on i{background:rgba(255,255,255,.25)}
.hrt-wgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:14px;align-items:start}
.hrt-w{background:#fff;border:1px solid #E4E7EC;border-radius:16px;overflow:hidden;transition:transform .16s,box-shadow .16s}.hrt-w:hover{transform:translateY(-3px);box-shadow:0 16px 30px -16px rgba(11,74,107,.45)}
.hrt-wh{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid #EEF2F6}.hrt-wh b{color:#0B4A6B}.hrt-wb{display:flex;gap:6px;align-items:center}.hrt-waic{width:38px;height:34px;padding:0;border:0;cursor:pointer;background:#25D366;display:inline-grid;place-items:center;border-radius:10px;transition:transform .15s,box-shadow .15s}.hrt-waic:hover{transform:scale(1.1);box-shadow:0 8px 16px -8px rgba(37,211,102,.8)}.hrt-wb .btn.g{background:#1FA855;color:#fff;border-color:#1FA855}.hrt-ctx{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#E8F7EE;border:1px solid #B7E4C7;color:#1F5133;border-radius:12px;padding:10px 14px;margin:0 0 12px;font-size:14px}.hrt-ctx .lnk{margin-left:auto}
.wab-bg{background:#E9E2D9;padding:16px 14px 18px}.wab{background:#DCF8C6;border-radius:12px 4px 12px 12px;padding:10px 12px 18px;margin-left:24px;color:#1D2939;font-size:14px;line-height:1.55;position:relative;box-shadow:0 1px 1px rgba(0,0,0,.12)}
.wab small{position:absolute;right:10px;bottom:4px;font-size:10.5px;color:#667085}.wab u{color:#0B6B9A;text-decoration:none}.wab-v{background:#FFF3C4;border-radius:4px;padding:0 3px;font-weight:700;color:#7A4B00}</style>`);

/* saved HR templates: any other phone number becomes Snehal B's (once, then saved for everyone) */
(function hrNumLoop(){let n=0;const t=setInterval(()=>{n++;try{const j=JSON.stringify((D.cmTpl||{}).hr||{}),k=hrNum(j);if(k!==j){D.cmTpl.hr=JSON.parse(k);save();if(typeof ctPush==='function')ctPush()}}catch(x){}if(n>30)clearInterval(t)},2000)})();
/* 14 Dec: the live panel redraws when data syncs — keep what is being typed in the HR number box (text + cursor) */
{const _r=render;render=function(){const a=document.activeElement,keep=a&&a.id==='hrPh'?{v:a.value,s:a.selectionStart,e:a.selectionEnd}:(S.hrPhDraft!=null?{v:S.hrPhDraft}:null);
 const o=_r.apply(this,arguments);try{const el=document.getElementById('hrPh');if(el&&keep){el.value=keep.v;if(keep.s!=null){el.focus();el.setSelectionRange(keep.s,keep.e)}}}catch(x){}return o}}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='hrPh')S.hrPhDraft=e.target.value});
{const _s=A.hrPhSave;A.hrPhSave=function(){const r=_s.apply(this,arguments);if(hrPhSet())S.hrPhDraft=null;return r}}
/* typed text always dark and readable in these boxes (some themes made it white) */
document.head.insertAdjacentHTML('beforeend',`<style>#hrPh,.hrt-ph input,.hrp-f input,.hrp-f select{color:#1D2939!important;-webkit-text-fill-color:#1D2939!important;background:#ffffff!important;caret-color:#0B4A6B;font-weight:700;font-size:15px}#hrPh::placeholder,.hrp-f input::placeholder{color:#98A2B3!important;-webkit-text-fill-color:#98A2B3!important;font-weight:400}</style>`);
/* 14 Dec (Darshan): Connect Hub top row compact (not half the page); active tabs in the logo colours like the main tabs */
document.head.insertAdjacentHTML('beforeend',`<style>
.hrt-pick{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr) minmax(0,1fr)!important;gap:10px!important;max-width:820px!important;margin-bottom:14px!important}
.hrt-opt{flex-direction:row!important;align-items:center!important;gap:10px!important;padding:10px 14px!important;border-top-width:3px!important;border-radius:12px!important}
.hrt-opt i{width:34px!important;height:34px!important;font-size:17px!important;margin:0!important;flex:none}.hrt-opt b{font-size:15px!important}.hrt-opt small{display:none!important}
.hrt-ph{padding:8px 12px!important;border-top-width:3px!important;border-radius:12px!important;gap:4px!important}.hrt-ph label{font-size:12.5px}.hrt-ph>div{gap:5px}.hrt-ph input{padding:6px 8px!important;font-size:14px!important;min-height:0!important;height:32px}.hrt-ph .btn{padding:6px 10px!important}.hrt-ph small{font-size:11px}
.hrt-q{font-size:15px;margin:2px 0 8px!important}
.hrt-wt button.on{background:linear-gradient(135deg,#0796A6,#0B4A6B)!important;border-color:transparent!important;color:#fff!important;box-shadow:0 10px 20px -12px rgba(7,150,166,.8)}
.hrt-opt.on{border-color:#0B4A6B!important;background:linear-gradient(135deg,#E6F4F6,#fff)!important}
@media(max-width:760px){.hrt-pick{grid-template-columns:1fr!important}}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>
.hrt-ph{flex-direction:row!important;align-items:center!important;flex-wrap:nowrap!important;gap:8px!important;height:58px;box-sizing:border-box}
.hrt-ph label{white-space:nowrap;font-size:13px!important}.hrt-ph small{display:none!important}.hrt-ph>div{flex:1;min-width:0}
.hrt-ph.need{box-shadow:inset 0 0 0 1px #F59E0B}
.hrt-opt{height:58px;box-sizing:border-box;min-height:0!important}
.hrt-pick{align-items:center!important}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>.hrt-pick .hrt-ph{height:58px!important;min-height:0!important;max-height:58px;align-self:center}</style>`);
/* 14 Dec (Darshan): HR Consultancy pages carry a soft JDAC HR Consultancy logo watermark, fixed while you scroll */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{document.body.classList.toggle('hrwm',S.v==='co'&&S.co==='hr')}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>body.hrwm #main{position:relative}body.hrwm #main:before{content:'';position:fixed;left:calc(50% + 120px);top:55%;width:440px;height:240px;transform:translate(-50%,-50%);background:url(${HRP.logo}) center/contain no-repeat;opacity:.1;pointer-events:none;z-index:60}@media(max-width:900px){body.hrwm #main:before{left:50%;width:300px}}</style>`);
/* 14 Dec (Darshan): JD Wallet card arrow is shown again (calm.js no longer hides .jwarr) */
/* 14 Dec (Darshan): Attendance sheet header — one "📅 Today ▾" dropdown (Today · This week · Month, pick any month),
   search + Excel kept; date bar with arrows, "Back to today", Refresh, Check everyone and Login problems removed */
{const _pa=pAtt;pAtt=function(){let o=_pa.apply(this,arguments);try{const t=document.createElement('template');t.innerHTML=o;const c=t.content;
 c.querySelectorAll('.alvbar').forEach(x=>x.remove());
 c.querySelectorAll('[data-a="attNav"],[data-a="attToday"],[data-a="alvNow"],[data-a="alvDiag"],[data-a="alvAuth"]').forEach(b=>{const p=b.previousElementSibling;if(b.dataset.a==='attNav'&&b.dataset.n==='-1'&&b.nextElementSibling&&b.nextElementSibling.tagName==='B')b.nextElementSibling.remove();b.remove()});
 c.querySelectorAll('[data-a="attLbl"],.attlbl').forEach(x=>x.remove());
 const avs=[...c.querySelectorAll('[data-a="av"]')];if(avs.length){const host=avs[0].closest('.chips')||avs[0].parentElement;const ad=S.ad||TODAY,mLbl=new Date(ad+'T12:00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'});
  const cur=S.av==='day'?(ad===TODAY?'Today':new Date(ad+'T12:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})):S.av==='week'?'This week':mLbl;
  const ms=Array.from({length:6},(_,i)=>{const d=new Date(TODAY+'T12:00:00');d.setDate(1);d.setMonth(d.getMonth()-i);return d});
  const dd=document.createElement('div');dd.className='atdd';dd.innerHTML=`<button class="atdd-b" data-a="atDD" aria-haspopup="true" aria-expanded="${!!S.atDD}">📅 ${h(cur)} <i>▾</i></button>${S.atDD?`<div class="atdd-m" role="menu"><button role="menuitem" class="${S.av==='day'&&ad===TODAY?'on':''}" data-a="atPick" data-v="day"><b>Today</b><small>${new Date(TODAY+'T12:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short'})}</small></button><button role="menuitem" class="${S.av==='week'?'on':''}" data-a="atPick" data-v="week"><b>This week</b><small>Mon – Sun</small></button><div class="atdd-h">Month</div><div class="atdd-ms">${ms.map(d=>{const v=iso(d);const on=S.av==='month'&&v.slice(0,7)===ad.slice(0,7);return `<button class="${on?'on':''}" data-a="atPick" data-v="month" data-d="${v}">${d.toLocaleDateString('en-IN',{month:'short',year:'2-digit'})}</button>`}).join('')}</div><label class="atdd-c">Other month <input type="month" id="atMon" value="${ad.slice(0,7)}" max="${TODAY.slice(0,7)}"></label></div>`:''}`;
  host.replaceWith(dd);avs.forEach(b=>b.isConnected&&b.remove())}
 o=t.innerHTML}catch(x){}return o}}
A.atDD=()=>{S.atDD=!S.atDD;render()};
A.atPick=e=>{const v=e.dataset.v;S.atDD=false;S.av=v;S.ad=v==='month'?(e.dataset.d||TODAY):TODAY;render()};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='atMon'&&e.target.value){S.av='month';S.ad=e.target.value+'-01';S.atDD=false;render()}});
document.addEventListener('click',e=>{if(S.atDD&&!e.target.closest('.atdd')){S.atDD=false;render()}});
document.head.insertAdjacentHTML('beforeend',`<style>.atdd{position:relative;display:inline-block}
.atdd-b{display:inline-flex;align-items:center;gap:8px;border:1.5px solid #D5EDF1;background:#fff;color:#0B4A6B;border-radius:12px;padding:9px 14px;font:inherit;font-size:14.5px;font-weight:800;cursor:pointer;transition:transform .15s,box-shadow .15s}
.atdd-b:hover,.atdd-b[aria-expanded="true"]{transform:translateY(-2px) scale(1.04);box-shadow:0 10px 20px -12px rgba(11,74,107,.55)}.atdd-b i{font-style:normal;font-size:11px;opacity:.7}
.atdd-m{position:absolute;left:0;top:calc(100% + 8px);z-index:50;width:280px;background:#fff;border:1px solid #E4E7EC;border-radius:14px;padding:6px;box-shadow:0 22px 44px -18px rgba(16,40,80,.45);animation:tkgin .15s ease-out}
.atdd-m>button{display:flex;flex-direction:column;align-items:flex-start;width:100%;border:0;background:none;border-radius:10px;padding:9px 12px;font:inherit;cursor:pointer;text-align:left;transition:transform .14s,background .14s,box-shadow .14s}
.atdd-m>button b{color:#0B4A6B;font-size:14px}.atdd-m>button small{color:#667085;font-size:12px}
.atdd-m>button:hover,.atdd-ms button:hover{background:#F0F5FF;transform:scale(1.03);box-shadow:0 8px 16px -10px rgba(36,64,142,.45)}.atdd-m button.on{background:#E6F4F6}
.atdd-h{font-size:11px;font-weight:800;color:#98A2B3;text-transform:uppercase;letter-spacing:.5px;padding:8px 12px 4px}
.atdd-ms{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:0 8px 6px}.atdd-ms button{border:1px solid #E4E7EC;background:#fff;border-radius:9px;padding:7px 4px;font:inherit;font-size:13px;font-weight:700;color:#344054;cursor:pointer;transition:transform .14s,box-shadow .14s}.atdd-ms button.on{background:#0B4A6B;color:#fff;border-color:#0B4A6B}
.atdd-c{display:flex;align-items:center;gap:8px;padding:6px 12px 8px;font-size:13px;font-weight:700;color:#475467}.atdd-c input{flex:1;margin:0!important;padding:5px 8px!important;color:#1D2939!important}</style>`);
/* 14 Dec (Darshan): Leave requests — Attendance correction requests and Weekly-off swaps side by side in one line */
function lvPair(){if(S.v!=='people'||S.ptab!=='leave')return;const m=document.getElementById('main');if(!m||m.querySelector('.lvpair'))return;
 const find=t=>[...m.querySelectorAll('b')].find(b=>b.textContent.trim()===t);const a=find('Attendance correction requests'),w=find('Weekly-off swaps');if(!a||!w)return;
 const ca=a.closest('.card')||a.parentElement,cw=w.closest('.card')||w.parentElement;if(!ca||!cw||ca===cw)return;
 const row=document.createElement('div');row.className='lvpair';ca.parentNode.insertBefore(row,ca);row.appendChild(ca);row.appendChild(cw);
 const p=cw.querySelector('p,.mut');if(p&&p.textContent.length>80){p.title=p.textContent;p.textContent='Staff swap their weekly off with a colleague for one week; approving updates both attendances.'}}
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{lvPair()}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>.lvpair{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:stretch;margin-bottom:14px}.lvpair>*{margin:0!important;transition:transform .16s,box-shadow .16s}.lvpair>*:hover{transform:translateY(-2px);box-shadow:0 14px 28px -16px rgba(16,40,80,.4)}@media(max-width:900px){.lvpair{grid-template-columns:1fr}}</style>`);

/* 15 Dec (Darshan): add a company quickly from Connect Hub and from the emailer */
A.hrpAddCo=()=>{S.hrqBack=1;closeM();setTimeout(()=>A.hrQuickCo(),60)};
document.head.insertAdjacentHTML('beforeend',`<style>.hrt-pick{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)!important;max-width:1000px!important}
.hrt-opt.hrt-addco{border-top-color:#0B4A6B!important;background:#F4FAFB}.hrt-opt.hrt-addco i{background:#0B4A6B!important;color:#fff!important;font-weight:800}
.hrp-co{display:flex;gap:8px;align-items:center}.hrp-co select{flex:1;min-width:0}
@media(max-width:980px){.hrt-pick{grid-template-columns:1fr 1fr!important}}@media(max-width:560px){.hrt-pick{grid-template-columns:1fr!important}}</style>`);

/* 15 Dec (Darshan): Quick add company — company name, contact name, mobile, city, email. Full details (login, billing) can be added later from Clients. */
A.hrQuickCo=()=>sheet(`<div class="hqc"><h2>＋ Add company</h2><p class="mut sm">Quick add — you can complete billing and login later from Company → Clients.</p>
 <label for="qcn">Company name *</label><input id="qcn" placeholder="e.g. Kaarp Automation" autocomplete="off">
 <div class="grid g2"><div><label for="qcp">Contact name *</label><input id="qcp" placeholder="e.g. Kamlesh Tak"></div><div><label for="qcm">Mobile number *</label><input id="qcm" inputmode="numeric" maxlength="11" placeholder="10-digit mobile"></div></div>
 <div class="grid g2"><div><label for="qcc">City *</label><input id="qcc" placeholder="e.g. Pune"></div><div><label for="qce">Email</label><input id="qce" type="email" placeholder="hr@company.com"></div></div>
 <button class="btn w" data-a="hrQuickSave" style="margin-top:14px">Add company</button></div>`);
A.hrQuickSave=()=>{const g=id=>((document.getElementById(id)||{}).value||'').trim(),n=g('qcn'),cp=g('qcp'),m=g('qcm').replace(/\D/g,''),c=g('qcc'),e=g('qce').toLowerCase();
 if(!n||!cp||!c)return toast('Company name, contact name and city are needed');if(m.length!==10)return toast('Enter a 10-digit mobile number');if(e&&!/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(e))return toast('Check the email address');
 if(HR.C.some(x=>String(x.n).toLowerCase()===n.toLowerCase()))return toast('This company is already added');
 const id='c'+(HR.C.length+1)+Math.random().toString(36).slice(2,4);
 HR.C.push({id,n,city:c,ind:'—',type:'—',est:new Date().getFullYear(),size:'—',contact:cp,mob:m.replace(/^(\d{5})(\d{5})$/,'$1 $2'),email:e,since:TODAY,kyc:'Pending',gst:0,trust:0,rating:0,wallet:0,plan:{fee:100,a:1,b:60},login:'Not created',last:'',perks:[],quick:1});
 try{syncPersonas()}catch(x){}save();closeM();toast('✓ '+n+' added');if(S.hrqBack){S.hrqBack=0;S.hrpK='cl:'+id;hrpDraw()}else render()};
document.head.insertAdjacentHTML('beforeend',`<style>.hqc{max-width:520px}.hqc h2{color:#0B4A6B;margin:0 0 4px}.hqc label{display:block;font-weight:700;color:#475467;font-size:13.5px;margin:10px 0 4px}.hqc input{width:100%;color:#1D2939!important;background:#fff!important}</style>`);

/* 15 Dec (Darshan): Company onboarding form — one form for Connect Hub (quick add + full details) and Company → Clients (same form + login). */
const HCO_CITIES='Agra,Ahmedabad,Ahmednagar,Aizawl,Ajmer,Akola,Alappuzha,Aligarh,Allahabad (Prayagraj),Alwar,Ambala,Ambernath,Amravati,Amritsar,Anand,Anantapur,Ankleshwar,Asansol,Aurangabad (Chhatrapati Sambhajinagar),Badlapur,Bahadurgarh,Ballari,Baramati,Bardhaman,Bareilly,Barshi,Bathinda,Beed,Belagavi,Bengaluru,Bhagalpur,Bharuch,Bhandara,Bhavnagar,Bhilai,Bhilwara,Bhiwandi,Bhopal,Bhubaneswar,Bhuj,Bidar,Bijapur (Vijayapura),Bikaner,Bilaspur,Bokaro,Buldhana,Chakan,Chandigarh,Chandrapur,Chennai,Chhindwara,Chiplun,Coimbatore,Cuttack,Dahod,Daman,Darbhanga,Davanagere,Dehradun,Delhi,Dewas,Dhanbad,Dharwad,Dhule,Dombivli,Durg,Durgapur,Erode,Faridabad,Firozabad,Gandhinagar,Gangtok,Gaya,Ghaziabad,Goa (Panaji),Gondia,Gorakhpur,Greater Noida,Gulbarga (Kalaburagi),Guntur,Gurugram,Guwahati,Gwalior,Haldwani,Haridwar,Hinjewadi,Hingoli,Hisar,Hosur,Howrah,Hubballi,Hyderabad,Ichalkaranji,Imphal,Indore,Itanagar,Jabalpur,Jaipur,Jalandhar,Jalgaon,Jalna,Jammu,Jamnagar,Jamshedpur,Jhansi,Jodhpur,Junagadh,Kakinada,Kalyan,Kannur,Kanpur,Karad,Karimnagar,Karnal,Kochi,Kolhapur,Kolkata,Kollam,Kota,Kottayam,Kozhikode,Kurnool,Latur,Lonavala,Lucknow,Ludhiana,Madurai,Mahad,Malegaon,Mangaluru,Mapusa,Margao,Mathura,Meerut,Mira-Bhayandar,Moradabad,Mumbai,Mysuru,Nagpur,Nanded,Nandurbar,Nashik,Navi Mumbai,Nellore,Noida,Osmanabad (Dharashiv),Palghar,Panipat,Panvel,Parbhani,Pathankot,Patiala,Patna,Pen,Pimpri-Chinchwad,Pondicherry,Pune,Raigad,Raipur,Rajahmundry,Rajkot,Ranchi,Ratnagiri,Rohtak,Rourkela,Sagar,Saharanpur,Salem,Sangamner,Sangli,Satara,Shillong,Shimla,Shirdi,Shirur,Siliguri,Sindhudurg,Solapur,Sonipat,Srinagar,Surat,Talegaon,Thane,Thanjavur,Thiruvananthapuram,Thrissur,Tiruchirappalli,Tirunelveli,Tirupati,Tiruppur,Udaipur,Udupi,Ujjain,Ulhasnagar,Vadodara,Valsad,Vapi,Varanasi,Vasai-Virar,Vellore,Vijayawada,Visakhapatnam,Wardha,Warangal,Washim,Yavatmal'.split(',');
const HCO={ctype:['MNC','Family business','Proprietorship','Partnership','Private limited','Government','Hospital / clinic','Franchisee','Trading','To be discussed'],
 src:['Meta ads','Website','Job portals','Referral','Walk-in','Existing network'],
 desig:['Accountant','Back office','Customer support executive','Data entry operator','Delivery executive','Driver','Electrical engineer','Field sales executive','HR executive','HR intern','Housekeeping staff','Nurse','Medical representative','Pharmacist','Receptionist','Sales executive','Staff nurse','Technician','Telecaller','Warehouse in-charge'],
 mode:['Work from office','Work from home','Hybrid','Full time','Part time','Rotational shift','Field job'],
 exp:['Fresher','0–1 year','1–3 years','3–5 years','5–7 years','8+ years'],
 qual:['Any','Below 10th','10th pass','12th pass','ITI / Diploma','Graduate','B.Com','BBA','B.Sc','ANM','GNM','B.Sc Nursing','B.Pharm','D.Pharm','Engineering (BE / B.Tech)','MBA','Post-graduate'],
 join:['Immediate joiner','Can wait for notice period']};
const hcoSel=(id,L,v,cls,key)=>`<div class="hcb"><input ${id?`id="${id}"`:''} class="hcb-in ${cls||''}" data-k="${key||''}" value="${h(v||'')}" placeholder="Select or type" autocomplete="off"><i class="hcb-ar">▾</i><div class="hcb-l" hidden></div></div>`;
const hcoOpts=k=>{const ex=((D.hcoL||{})[k])||[];const base=k==='city'?HCO_CITIES:k==='yr'?(()=>{const a=[];for(let y=new Date().getFullYear();y>=1950;y--)a.push(String(y));return a})():k==='hdes'?['Proprietor','Owner / Director','HR Manager','HR Executive','Talent Acquisition','Operations Manager','Admin Manager','Accounts Manager']:(HCO[k]||[]);const r=[...base,...ex.filter(x=>!base.includes(x))];return k==='city'||k==='yr'?r:[...r.filter(x=>x!=='Other'),'Other']};
const hcbDraw=inp=>{const box=inp.parentElement.querySelector('.hcb-l'),k=inp.dataset.k,q=inp.value.trim().toLowerCase(),all=hcoOpts(k);
 let L=inp.dataset.typed?all.filter(x=>x.toLowerCase().includes(q)):all;L.sort((a,b)=>q&&inp.dataset.typed?(a.toLowerCase().startsWith(q)?0:1)-(b.toLowerCase().startsWith(q)?0:1):0);L=L.slice(0,80);
 const add=q&&!all.some(x=>x.toLowerCase()===q)&&['desig','hdes','ctype','src','mode','exp','qual','city'].includes(k);
 box.innerHTML=L.map((x,i)=>`<button type="button" class="hcb-o ${x===inp.value?'on':''}" data-v="${h(x)}">${h(x)}</button>`).join('')+(add?`<button type="button" class="hcb-o hcb-add" data-v="${h(inp.value.trim())}">＋ Add “${h(inp.value.trim())}”</button>`:'')+(!L.length&&!add?'<div class="hcb-no">No match</div>':'');box.hidden=false};
const hcbAdd=(k,v)=>{v=String(v||'').trim();if(!k||!v||hcoOpts(k).some(x=>x.toLowerCase()===v.toLowerCase()))return;D.hcoL=D.hcoL||{};(D.hcoL[k]=D.hcoL[k]||[]).push(v);try{save()}catch(x){}};
if(!window._hcbOn){window._hcbOn=1;
 document.addEventListener('focusin',e=>{const t=e.target;if(t.classList&&t.classList.contains('hcb-in')){delete t.dataset.typed;hcbDraw(t)}});
 document.addEventListener('input',e=>{const t=e.target;if(t.classList&&t.classList.contains('hcb-in')){t.dataset.typed=1;hcbDraw(t)}});
 document.addEventListener('mousedown',e=>{const o=e.target.closest&&e.target.closest('.hcb-o');if(o){e.preventDefault();const inp=o.closest('.hcb').querySelector('.hcb-in');if(o.dataset.v==='Other'&&!o.classList.contains('hcb-add')){inp.value='';inp.placeholder='Type it here';o.parentElement.hidden=true;inp.dataset.typed=1;setTimeout(()=>inp.focus(),0);return}inp.value=o.dataset.v;if(o.classList.contains('hcb-add'))hcbAdd(inp.dataset.k,o.dataset.v);o.parentElement.hidden=true;inp.blur();return}
  const a=e.target.closest&&e.target.closest('.hcb-ar');if(a){e.preventDefault();const inp=a.parentElement.querySelector('.hcb-in');const l=a.parentElement.querySelector('.hcb-l');if(l.hidden)inp.focus();else{l.hidden=true;inp.blur()}}});
 document.addEventListener('focusout',e=>{const t=e.target;if(t.classList&&t.classList.contains('hcb-in')){setTimeout(()=>{const l=t.parentElement&&t.parentElement.querySelector('.hcb-l');if(l)l.hidden=true},120)}});
 document.addEventListener('keydown',e=>{const t=e.target;if(!(t.classList&&t.classList.contains('hcb-in')))return;const l=t.parentElement.querySelector('.hcb-l');const O=[...l.querySelectorAll('.hcb-o')];let i=O.findIndex(x=>x.classList.contains('kb'));
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(l.hidden)hcbDraw(t);O.forEach(x=>x.classList.remove('kb'));i=e.key==='ArrowDown'?Math.min(O.length-1,i+1):Math.max(0,i-1);if(O[i]){O[i].classList.add('kb');O[i].scrollIntoView({block:'nearest'})}}
  else if(e.key==='Enter'&&!l.hidden&&O[i]){e.preventDefault();O[i].dispatchEvent(new MouseEvent('mousedown',{bubbles:true}))}else if(e.key==='Escape')l.hidden=true})}
const hcoPw=n=>{const s=String(n||'').replace(/[^A-Za-z]/g,'').slice(0,4);return s?s[0].toUpperCase()+s.slice(1).toLowerCase()+'12345':''};
const hcoPos=(p={},_n='pJ'+Math.random().toString(36).slice(2,8))=>`<div class="hcoP"><div class="hcoPh"><b>Position</b><button type="button" class="lnk" onclick="this.closest('.hcoP').remove()">Remove</button></div>
 <div class="grid g2"><div><label>Designation</label>${hcoSel('',HCO.desig,p.role,'pD','desig')}</div><div><label>No. of vacancies</label><input class="pV" type="number" min="1" value="${h(p.open||1)}"></div>
 <div><label>Job location</label>${hcoSel('',[],p.city,'pL','city').replace('Select or type','Start typing a city')}</div><div><label>Work mode</label>${hcoSel('',HCO.mode,p.mode,'pM','mode')}</div>
 <div><label>Experience</label>${hcoSel('',HCO.exp,p.exp,'pE','exp')}</div><div><label>Qualification</label>${hcoSel('',HCO.qual,p.qual,'pQ','qual')}</div></div>
 <label>Joining</label><div class="hco-seg">${HCO.join.map(x=>`<label><input type="radio" name="${_n}" class="pJ" value="${x}" ${p.join===x?'checked':''}> ${x}</label>`).join('')}</div></div>`;
A.hcoPosAdd=()=>{const b=document.getElementById('hcoPs');if(b){b.insertAdjacentHTML('beforeend',hcoPos());b.lastElementChild.scrollIntoView({block:'nearest',behavior:'smooth'})}};
function hcoForm(mode,c){c=c||{};const cl=mode==='client',ed=!!c.id,yrs=[];for(let y=new Date().getFullYear();y>=1950;y--)yrs.push(y);
 const pos=(HR.J||[]).filter(j=>ed&&j.co===c.id);
 const full=`<div class="pcfs"><div class="pcft"><span>2</span>About the company</div>
  <div class="grid g2"><div><label for="hcoI">Business type</label><input id="hcoI" value="${h(c.ind&&c.ind!=='—'?c.ind:'')}" placeholder="e.g. Medical equipment rental"></div>
  <div><label>Startup or established</label><div class="hco-seg">${['Startup','Established'].map(x=>`<label><input type="radio" name="hcoSt" value="${x}" ${c.stage===x?'checked':''}> ${x}</label>`).join('')}</div></div>
  <div><label for="hcoT">Company type</label>${hcoSel('hcoT',HCO.ctype,c.ctype,'','ctype')}</div>
  <div><label for="hcoY">Year of incorporation</label><input id="hcoY" inputmode="numeric" maxlength="4" value="${h(c.yr||'')}" placeholder="e.g. 2015"></div>
  <div><label for="hcoS">Source</label>${hcoSel('hcoS',HCO.src,c.src,'','src')}</div></div>
  <label for="hcoA">What the company does</label><textarea id="hcoA" rows="3" placeholder="Products / services, customers, size of team…">${h(c.about||'')}</textarea></div>
 <div class="pcfs"><div class="pcft"><span>3</span>Hiring details</div><div id="hcoPs">${(pos.length?pos:[{}]).map(hcoPos).join('')}</div>
  <button type="button" class="btn sm sec" data-a="hcoPosAdd" style="margin-top:8px">＋ Add another position</button></div>
 ${cl?`<div class="pcfs pcfl"><div class="pcft"><span>4</span>Company login</div><p class="xs mut" style="margin:2px 0 6px">They sign in to their own page with this email and password. Password = company's first 4 letters + 12345 (e.g. Kaar12345). You can edit it.</p>
  <div class="grid g2"><div><label for="hce">Login email *</label><input id="hce" type="email" value="${h(c.email||'')}" placeholder="hr@company.com" autocomplete="off"></div>
  <div><label for="hcw">Password *</label><div class="pcfpw"><input id="hcw" type="text" value="${h(c.pass||'')}" autocomplete="new-password" placeholder="e.g. Kaar12345"><button type="button" data-a="hcoPwSet" title="Use the company's first letters">Aa</button></div></div></div>
  <div class="pcfchk"><label><input type="checkbox" id="hcy" ${ed?'':'checked'}> Email the login details to them</label></div></div>`:''}
 <div class="pcfs"><div class="pcft"><span>${cl?5:4}</span>Notes & follow-up</div>
  <label for="hcoN">Notes</label><textarea id="hcoN" rows="3" placeholder="What was discussed, salary range, special needs…">${h(c.notes||'')}</textarea>
  <label for="hcoF">Next follow-up date</label><input id="hcoF" type="date" value="${h(c.fu||'')}"></div>`;
 sheet(`<div class="pcf hco" data-mode="${mode}" data-id="${h(c.id||'')}"><div class="pcfh"><i>${ic('users')}</i><div><h2>${ed?'Company details':'＋ Add company'}</h2><small>${cl?'Company onboarding form · creates their login':'Quick add needs the first 5 fields — the rest is optional'}</small></div></div>
 <div class="pcfs"><div class="pcft"><span>1</span>Company & contact</div>
  <label for="qcn">Company name *</label><input id="qcn" value="${h(c.n||'')}" placeholder="e.g. Kaarp Automation" autocomplete="off" oninput="const p=document.getElementById('hcw');if(p&&(!p.value||p.dataset.auto)){p.value=hcoPw(this.value);p.dataset.auto=1}">
  <div class="grid g2"><div><label for="qcp">Contact person *</label><input id="qcp" value="${h(c.contact&&c.contact!=='—'?c.contact:'')}" placeholder="e.g. Kamlesh Tak"></div>
  <div><label for="hcoD">Designation</label>${hcoSel('hcoD',[],c.desig&&c.desig!=='—'?c.desig:'','','hdes').replace('Select or type','HR Manager')}</div>
  <div><label for="qcm">Contact number *</label><input id="qcm" inputmode="numeric" maxlength="11" value="${h(String(c.mob||'').replace(/\D/g,''))}" placeholder="10-digit mobile"></div>
  <div><label for="qce">Email ID</label><input id="qce" type="email" value="${h(c.email||'')}" placeholder="hr@company.com" ${cl?`oninput="const l=document.getElementById('hce');if(l&&(!l.value||l.dataset.auto)){l.value=this.value;l.dataset.auto=1}"`:''}></div>
  <div><label for="qcc">City *</label>${hcoSel('qcc',[],c.city,'','city').replace('Select or type','Start typing, e.g. Bara → Baramati')}</div>
  <div><label for="hcoAr">Area</label><input id="hcoAr" value="${h(c.area||'')}" placeholder="e.g. Hinjewadi Phase 1"></div></div>
  <details class="hco-addr" ${c.addr?'open':''}><summary>＋ Full address</summary><textarea id="hcoAd" rows="2" placeholder="Building, street, landmark, PIN">${h(c.addr||'')}</textarea></details>
  <label for="hcoW">Website</label><input id="hcoW" value="${h(c.web||'')}" placeholder="e.g. www.company.com"></div>
 ${mode==='quick'&&!ed?`<details class="hco-more"><summary>Full onboarding details — about the company, hiring, notes & follow-up</summary>${full}</details>`:full}
 <button class="btn w pcfgo" data-a="hcoSave">${ic('check')}${ed?'Save changes':cl?'Add company & create login':'Add company'}</button></div>`)}
A.hcoPwSet=()=>{const p=document.getElementById('hcw'),n=document.getElementById('qcn');if(p&&n){p.value=hcoPw(n.value);p.dataset.auto=1}};
A.hrQuickCo=()=>hcoForm('quick');
A.hrCoNew=()=>hcoForm('client');
A.hcoEdit=e=>{const c=HR.C.find(x=>x.id===e.dataset.id);if(c)hcoForm(c.login&&c.login!=='Not created'?'client':'quick',c)};
A.hcoSave=()=>{const f=document.querySelector('.hco');if(!f)return;const mode=f.dataset.mode,eid=f.dataset.id,g=id=>((document.getElementById(id)||{}).value||'').trim();
 const so=(sel,root)=>{const x=(root||document).querySelector(sel);if(!x)return '';const v=x.value.trim();if(v)hcbAdd(x.dataset.k,v);return v};
 const n=g('qcn'),cp=g('qcp'),m=g('qcm').replace(/\D/g,'').replace(/^91(?=\d{10}$)/,''),city=g('qcc'),e=g('qce').toLowerCase();
 if(!n||!cp||!city)return toast('Company name, contact person and city are needed');if(m.length!==10)return toast('Enter a 10-digit contact number');
 const okE=x=>/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(x);if(e&&!okE(e))return toast('Check the email address');
 if(HR.C.some(x=>x.id!==eid&&String(x.n).toLowerCase()===n.toLowerCase()))return toast('This company is already added');
 let le='',pw='';if(document.getElementById('hcw')){le=g('hce').toLowerCase();pw=g('hcw');if(!okE(le))return toast('Enter the login email');if(pw.length<6)return toast('Password needs at least 6 characters');if(HR.C.some(x=>x.id!==eid&&x.email===le&&x.login&&x.login!=='Not created'))return toast('This email already has a login')}
 const P=[...document.querySelectorAll('#hcoPs .hcoP')].map(r=>({role:so('.pD',r),open:+(r.querySelector('.pV').value)||1,city:so('.pL',r),mode:so('.pM',r),exp:so('.pE',r),qual:so('.pQ',r),join:(r.querySelector('.pJ:checked')||{}).value||''})).filter(p=>p.role);
 const st=(document.querySelector('input[name=hcoSt]:checked')||{}).value||'';
 let c=eid&&HR.C.find(x=>x.id===eid);const isNew=!c;
 if(!c){c={id:'c'+(HR.C.length+1)+Math.random().toString(36).slice(2,4),est:new Date().getFullYear(),size:'—',since:TODAY,kyc:'Pending',gst:0,trust:0,rating:0,wallet:0,plan:{fee:100,a:1,b:60},login:'Not created',last:'',perks:[],type:'—'};HR.C.push(c)}
 Object.assign(c,{n,contact:cp,desig:so('#hcoD')||c.desig||'—',mob:m.replace(/^(\d{5})(\d{5})$/,'$1 $2'),email:le||e||c.email||'',city,area:g('hcoAr'),addr:g('hcoAd'),web:g('hcoW')});
 if(document.getElementById('hcoA')){const yr=g('hcoY').replace(/\D/g,'');Object.assign(c,{ind:g('hcoI')||c.ind||'—',stage:st,ctype:so('#hcoT'),yr,src:so('#hcoS'),about:g('hcoA'),notes:g('hcoN'),fu:g('hcoF')});if(yr.length===4)c.est=+yr;if(st)c.type=st;delete c.quick}
 else if(isNew){c.ind='—';c.quick=1}
 if(pw){const mail=document.getElementById('hcy')&&document.getElementById('hcy').checked;Object.assign(c,{pass:pw,login:mail?'Invite sent':'Active',mustChange:false,loginEmail:le})}
 if(document.getElementById('hcoPs')){HR.J=HR.J||[];const old=HR.J.filter(j=>j.co===c.id);HR.J=HR.J.filter(j=>j.co!==c.id||!j.form);
  P.forEach((p,i)=>{const o=old.find(j=>j.form&&j.role===p.role&&j.city===p.city);HR.J.push(Object.assign(o||{id:'j'+(HR.J.length+1)+Math.random().toString(36).slice(2,5),smin:0,smax:0},{co:c.id,form:1},p))})}
 try{syncPersonas()}catch(x){}save();closeM();toast('✓ '+n+(isNew?' added':' saved')+(pw?' · login '+le:''));
 if(S.hrqBack){S.hrqBack=0;S.hrpK='cl:'+c.id;hrpDraw()}else render()};
/* Edit button on each client row in Company → Clients; "Add client" is now "Add company" */
{const _e=CP['hr:emp'];CP['hr:emp']=()=>_e().replace(/<button class="btn sm sec" data-a="hrClient" data-id="([^"]+)">Open<\/button>/g,'<button class="btn sm sec" data-a="hcoEdit" data-id="$1" title="Company details">✎</button> $&').replace(/Add client · creates their login/g,'Add company · creates their login').replace(/Add employer · creates their login/g,'Add company · creates their login')}
document.head.insertAdjacentHTML('beforeend',`<style>.sheet:has(.hco){max-width:720px!important;width:min(720px,96vw)!important}
.hco textarea,.hco .hco-oth{width:100%;box-sizing:border-box;border-radius:11px;border:1px solid #D5DEE8;padding:9px 11px;font:inherit;color:#1D2939;background:#fff}.hco .hco-oth{margin-top:6px}
.hco input,.hco select,.hco textarea{color:#1D2939!important}
.hco-seg{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}.hco-seg label{display:inline-flex!important;align-items:center;gap:6px;border:1.5px solid #D5DEE8;border-radius:10px;padding:8px 12px;background:#fff;cursor:pointer;font-weight:600;margin:0!important}.hco-seg label:has(input:checked){border-color:#0796A6;background:#E6F4F6;color:#0B4A6B}
.hco details>summary{cursor:pointer;font-weight:700;color:#0B4A6B;padding:8px 0;list-style:none}.hco details>summary::-webkit-details-marker{display:none}
.hco-more{border:1.5px dashed #9FD8DF;border-radius:14px;padding:4px 12px 8px;margin-bottom:10px;background:#F4FAFB}.hco-more[open]>summary{margin-bottom:6px}.hco-more>summary:before{content:'▸ '}.hco-more[open]>summary:before{content:'▾ '}
.hcoP{border:1px solid #E2E8F0;border-radius:12px;padding:10px 12px;margin-top:8px;background:#fff}.hcoPh{display:flex;justify-content:space-between;align-items:center}.hcoPh b{color:#6E1E83;font-size:13px;letter-spacing:.04em;text-transform:uppercase}
#hcoPs .hcoP:only-child .hcoPh .lnk{display:none}</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>
.hco input:not([type=radio]):not([type=checkbox]),.hco textarea{transition:transform .16s ease,box-shadow .16s ease,border-color .16s!important}
.hco input:not([type=radio]):not([type=checkbox]):hover,.hco textarea:hover{transform:scale(1.015);box-shadow:0 10px 22px -12px rgba(11,74,107,.45)!important}
.hco input:not([type=radio]):not([type=checkbox]):focus,.hco textarea:focus{transform:scale(1.02);box-shadow:0 0 0 3px rgba(7,150,166,.18),0 12px 26px -12px rgba(11,74,107,.5)!important;border-color:#0796A6!important;position:relative;z-index:2}
.hco-seg label{transition:transform .16s,box-shadow .16s}.hco-seg label:hover{transform:scale(1.04);box-shadow:0 10px 20px -12px rgba(11,74,107,.5)}.hco-seg label{padding:8px 12px!important;min-height:0}
.hcb{position:relative}.hcb .hcb-in{padding-right:34px!important;cursor:pointer}.hcb-ar{position:absolute;right:12px;top:50%;transform:translateY(-50%);font-style:normal;color:#0B4A6B;cursor:pointer;z-index:3}
.hcb-l{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:50;max-height:260px;overflow:auto;background:#fff;border:1px solid #D5EDF1;border-radius:14px;padding:6px;box-shadow:0 18px 40px -14px rgba(11,74,107,.45);animation:hcbIn .14s ease}
@keyframes hcbIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
.hcb-o{display:block;width:100%;text-align:left;border:0;background:#fff;border-radius:10px;padding:9px 12px;font:inherit;font-size:14px;color:#1D2939;cursor:pointer;transition:transform .14s,box-shadow .14s,background .14s}
.hcb-o:hover,.hcb-o.kb{transform:scale(1.03);background:#E6F4F6;color:#0B4A6B;box-shadow:0 8px 18px -10px rgba(11,74,107,.5);font-weight:600}
.hcb-o.on{background:#0B4A6B;color:#fff;font-weight:700}.hcb-add{color:#6E1E83!important;font-weight:700;border-top:1px dashed #E4E7EC!important;border-radius:0 0 10px 10px}.hcb-no{padding:9px 12px;color:#98A2B3;font-size:13.5px}
.hco .pcfs{overflow:visible}</style>`);
/* Tap a selected option (Joining, Startup / Established) again to clear it */
if(!window._hcoRad){window._hcoRad=1;document.addEventListener('mousedown',e=>{const l=e.target.closest&&e.target.closest('.hco-seg label');if(!l)return;const r=l.querySelector('input[type=radio]');if(r)r.dataset.was=r.checked?'1':''},true);
 document.addEventListener('click',e=>{const r=e.target;if(!(r.type==='radio'&&r.closest&&r.closest('.hco-seg')))return;if(r.dataset.was==='1'){r.checked=false;r.dataset.was=''}},true)}
/* 15 Dec (Darshan): remove the sample companies Sai Trading Co. and Sunrise Multispeciality Hospital (and their sample jobs / placements) from HR Consultancy */
(function hrDropDemo(){let n=0;const run=()=>{try{const H=D.hr;if(!H||!H.C)return;const bad=H.C.filter(c=>/^sai trading/i.test(c.n||'')||/^sunrise multispeciality/i.test(c.n||'')).map(c=>c.id);if(!bad.length)return;
 H.C=H.C.filter(c=>!bad.includes(c.id));if(H.J)H.J=H.J.filter(j=>!bad.includes(j.co));if(H.L)H.L=H.L.filter(l=>!bad.includes(l.co)&&!(H.J&&l.j&&!H.J.some(j=>j.id===l.j)));
 if(S.jco&&bad.includes(S.jco))S.jco='all';if(S.hcid&&bad.includes(S.hcid))S.hcid=null;save();if(!document.querySelector('.sheet'))render()}catch(x){console.warn(x)}};
 setTimeout(run,500);const t=setInterval(()=>{n++;run();if(n>40)clearInterval(t)},3000)})();
/* 15 Dec (Darshan): also remove the sample "Sunrise Hospital" lead from CRM and the "Sunrise Multispeciality" party (and its sample entries) from Accounts */
(function sunDrop(){let n=0;const run=()=>{try{let ch=0;const isS=x=>/^sunrise (hospital|multispeciality)/i.test(String(x||''));
 if(Array.isArray(D.wa)){const k=D.wa.length;D.wa=D.wa.filter(w=>!(w.team==='hr'&&isS(w.n)));if(D.wa.length!==k)ch=1}
 const ax=D.ax;if(ax&&Array.isArray(ax.parties)){const ids=ax.parties.filter(p=>isS(p.n)).map(p=>p.id);if(ids.length){ax.parties=ax.parties.filter(p=>!ids.includes(p.id));if(Array.isArray(ax.txns))ax.txns=ax.txns.filter(t=>!ids.includes(t.party));ch=1}}
 if(Array.isArray(D.invoices)){const k=D.invoices.length;D.invoices=D.invoices.filter(v=>!(v.co==='hr'&&(isS(v.to)||/^sai trading/i.test(String(v.to||'')))));if(D.invoices.length!==k)ch=1}
 if(ch){save();if(!document.querySelector('.sheet'))render()}}catch(x){console.warn(x)}};
 setTimeout(run,600);const t=setInterval(()=>{n++;run();if(n>40)clearInterval(t)},3000)})();
/* Links in the emailer preview open on click (the editor otherwise swallows clicks) */
if(!window._hrpLk){window._hrpLk=1;document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#hrpEd a[href],.hrt-frame a[href]');if(!a)return;const u=a.getAttribute('href')||'';if(!/^(https?:|tel:|mailto:)/.test(u))return;e.preventDefault();e.stopPropagation();if(/\{HR number\}|tel:\+91$|wa\.me\/\?/.test(u)&&!hrPhSet()){toast('Save the HR number in Connect Hub first — Call and WhatsApp use it');return}if(/^(tel:|mailto:)/.test(u))location.href=u;else window.open(u,'_blank','noopener')},true)}
document.head.insertAdjacentHTML('beforeend',`<style>#hrpEd a[href],.hrt-frame a[href]{cursor:pointer}.hrt-frame{pointer-events:auto!important}</style>`);
/* 15 Dec (Darshan): in the emailer preview, pointing at the QR opens it large with a Download button */
if(!window._hrpQr){window._hrpQr=1;let tm=0;const close=()=>{const b=document.getElementById('hrpQrBig');if(b)b.remove()};
 const open=img=>{if(document.getElementById('hrpQrBig'))return;document.body.insertAdjacentHTML('beforeend',`<div id="hrpQrBig" role="dialog" aria-label="Payment QR"><div class="qb"><b>Scan to pay ₹999</b><small>JDAC SALES PVT LTD · JDAC HR Consultancy</small><img src="${HRP_QR}" alt="UPI QR code"><div class="qa"><a class="btn" href="${HRP_QR}" download="JDAC-HR-pay-QR.png" target="_blank" rel="noopener">⬇ Download QR</a><a class="btn sec" href="${HRP_PAY}" target="_blank" rel="noopener">Pay online →</a><button class="btn sec" type="button" data-qx="1">Close</button></div></div></div>`)};
 document.addEventListener('mouseover',e=>{const i=e.target.closest&&e.target.closest('#hrpEd img.hrp-qr,.hrt-frame img.hrp-qr');if(i){clearTimeout(tm);tm=setTimeout(()=>open(i),250)}else if(!(e.target.closest&&e.target.closest('#hrpQrBig')))clearTimeout(tm)});
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#hrpEd img.hrp-qr,.hrt-frame img.hrp-qr')){e.preventDefault();e.stopPropagation();open();return}const b=document.getElementById('hrpQrBig');if(b&&(e.target===b||(e.target.dataset&&e.target.dataset.qx)))close()},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})}
document.head.insertAdjacentHTML('beforeend',`<style>#hrpQrBig{position:fixed;inset:0;z-index:10050;background:rgba(15,23,42,.45);display:grid;place-items:center;animation:hcbIn .15s ease}#hrpQrBig .qb{background:#fff;border-radius:20px;padding:20px 22px;text-align:center;box-shadow:0 30px 60px -20px rgba(11,74,107,.6);max-width:92vw}#hrpQrBig b{display:block;color:#0B4A6B;font-size:18px}#hrpQrBig small{color:#667085}#hrpQrBig img{display:block;width:320px;max-width:80vw;margin:12px auto;border-radius:12px;border:1px solid #E4E7EC}#hrpQrBig .qa a{text-decoration:none!important}#hrpQrBig .qa{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
#hrpEd img.hrp-qr,.hrt-frame img.hrp-qr{cursor:zoom-in;transition:transform .18s,box-shadow .18s}#hrpEd img.hrp-qr:hover{transform:scale(1.08);box-shadow:0 12px 24px -12px rgba(11,74,107,.6)}</style>`);
