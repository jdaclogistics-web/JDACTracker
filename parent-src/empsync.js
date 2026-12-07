/* ===================== Employee Master ↔ server =====================
   • Department: pick from the list or "＋ Other…" to type any department. Designation is free text (suggestions only).
   • Date of birth field.
   • In the live panel, Add / Edit employee is saved on the server too (new employee gets a login: User ID = Employee ID, password = mobile). */
const EF_DEPTS_X=['Alliances','IT / Tech','Business Development','Franchise Development','Vendor Development'];
function efEnhance(){const sh=document.querySelector('#ov .sheet')||document.querySelector('.sheet');if(!sh)return;const u=sh.querySelector('#ef-u');if(!u||u.dataset.x)return;u.dataset.x=1;
 const have=new Set([...u.options].map(o=>o.value));EF_DEPTS_X.forEach(d=>{if(!have.has(d))u.insertAdjacentHTML('beforeend',`<option>${h(d)}</option>`)});
 const id=(sh.querySelector('[data-a="empSave"]')||{dataset:{}}).dataset.id,x=id&&D.emp.find(y=>y.id===id);
 if(x&&x.unit&&![...u.options].some(o=>o.value===x.unit))u.insertAdjacentHTML('beforeend',`<option selected>${h(x.unit)}</option>`);
 u.insertAdjacentHTML('beforeend','<option value="__other">＋ Other… (type it)</option>');
 u.insertAdjacentHTML('afterend','<input id="ef-u2" placeholder="Type the department" style="display:none;margin-top:6px">');
 u.addEventListener('change',()=>{const o=document.getElementById('ef-u2');o.style.display=u.value==='__other'?'':'none';if(u.value==='__other')o.focus()});
 const j=sh.querySelector('#ef-j');if(j&&!sh.querySelector('#ef-dob')){const box=j.closest('div');box.insertAdjacentHTML('afterend',`<div><label for="ef-dob">Date of birth</label><input id="ef-dob" type="date" value="${x&&x.dob||''}"></div>`)}
 const d=sh.querySelector('#ef-d');if(d)d.placeholder='Type any designation';}
{const _n=A.empNew,_e=A.empEdit;A.empNew=function(){const o=_n.apply(this,arguments);efEnhance();return o};A.empEdit=function(){const o=_e.apply(this,arguments);efEnhance();return o}}
{const _s=A.empSave;A.empSave=function(el){const g=i=>{const z=document.getElementById(i);return z?String(z.value||'').trim():''};
 let dept=g('ef-u');if(dept==='__other'){dept=g('ef-u2');if(!dept)return toast('Type the department');const u=document.getElementById('ef-u');u.insertAdjacentHTML('beforeend',`<option selected>${h(dept)}</option>`);u.value=dept}
 const v={name:g('ef-n'),designation:g('ef-d'),department:dept,joining_date:g('ef-j'),exit_date:g('ef-x'),phone:g('ef-p').replace(/\D/g,'').slice(-10),salary_inhand:g('ef-s'),dob:g('ef-dob'),work_location:g('ef-c2')},id=el&&el.dataset&&el.dataset.id,n0=D.emp.length;
 const r=_s.apply(this,arguments);const x=(id?D.emp.find(y=>y.id===id):null)||(D.emp.length>n0?D.emp[D.emp.length-1]:D.emp.find(y=>y.n===v.name));if(x&&v.dob){x.dob=v.dob;save()}
 if(typeof LIVE!=='undefined'&&LIVE&&LV.ok&&v.name)efServer(x,v);return r}}
async function efServer(x,v){const body={name:v.name,designation:v.designation||'',department:v.department||'',joining_date:v.joining_date||'',exit_date:v.exit_date||'',salary_inhand:v.salary_inhand,dob:v.dob||'',work_location:v.work_location||''};
 try{if(x&&x.rid){if(v.phone.length===10)body.phone=v.phone;await lapi('PATCH','/api/admin/employees/'+x.rid,body);toast('Saved on the server ✓')}
  else{if(v.phone.length!==10)return toast('Saved here only — add a 10-digit mobile to create the login');const r=await lapi('POST','/api/admin/employees',{...body,phone:v.phone,team:/warehouse/i.test(v.department)?'Warehouse':'Office'});
   toast('Employee added · User ID '+r.emp_code+' · password = mobile');}
  if(typeof lvLoad==='function')setTimeout(()=>lvLoad().then(()=>render()).catch(()=>{}),300)}
 catch(e){toast('Not saved on the server: '+e.message)}}
