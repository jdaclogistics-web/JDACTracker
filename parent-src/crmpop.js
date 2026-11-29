/* ===================== CRM · lead opens as a pop-up (web) =====================
   Clicking a lead on the board opens its details in the middle of the screen over the board (like the phone),
   instead of a side panel that squeezes the board. Click outside, ✕ or Esc to close. */
{const _r=render;render=function(){const o=_r.apply(this,arguments);try{const on=!isMob()&&(S.v==='crm'||S.v==='chat')&&!!document.querySelector('.cmlay.board.open .cmd');
 document.documentElement.classList.toggle('cmpop',on);let bk=document.getElementById('cmbk');if(on&&!bk){bk=document.createElement('div');bk.id='cmbk';bk.className='cmbk';bk.dataset.a='cmX';document.body.appendChild(bk)}if(!on&&bk)bk.remove()}catch(x){}return o}}
document.head.insertAdjacentHTML('beforeend',`<style>
html.cmpop .cmlay.board.open{display:block}html.cmpop .cmlay.board.open .cmboard{display:flex!important;width:100%}
html.cmpop .cmover{position:static!important}
html.cmpop .cmlay.board.open .cmd{position:fixed!important;left:50%;top:50%;transform:translate(-50%,-50%);width:min(600px,94vw)!important;max-width:none!important;max-height:90vh!important;height:auto!important;overflow-y:auto;z-index:81;border-radius:20px;box-shadow:0 24px 60px rgba(16,24,40,.35);animation:cmpopin .16s ease-out}
.cmbk{position:fixed;inset:0;background:rgba(16,24,40,.45);z-index:80;cursor:pointer;animation:cmbkin .16s ease-out}
@keyframes cmpopin{from{opacity:0;transform:translate(-50%,-46%)}to{opacity:1;transform:translate(-50%,-50%)}}@keyframes cmbkin{from{opacity:0}to{opacity:1}}
</style>`);
