/* 8 Dec (Darshan): every task's history starts with "Task created by X" — when and by whom — even for tasks made on the server
   (plans added for the team), whose log had no "created" line. Shown as the first (oldest) entry; nothing is saved. */
function tkCreatedEv(t){if((t.log||[]).some(l=>l&&l.e==='new'))return null;
 let d='',at='';if(t.ca){const x=new Date(t.ca);if(!isNaN(x)){d=x.toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});at=x.toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'})}}
 if(!d)d=t.gv||t.start||t.due||TODAY;
 const by=t.by&&P[t.by]?t.by:'darshan';
 return {k:'ev',e:'new',d,at,by,t:'created this task'+(t.o?' and gave it to '+nmF(t.o):'')}}
{const _w=tkWin;tkWin=function(t){if(!t)return _w.apply(this,arguments);const ev=tkCreatedEv(t);if(!ev)return _w.apply(this,arguments);
 const keep=t.log;t.log=[ev,...(keep||[])];try{return _w.apply(this,arguments)}finally{t.log=keep}}}
