/* Fix: a lead pop-up opened by itself when coming to the CRM / board.
   Cause: the WhatsApp & Calls views auto-select the first chat on web (so the right pane isn't empty); that
   selection stayed in memory and the Board/List/Dashboard then showed it as a pop-up.
   Now the pop-up opens only when you click a lead. Switching view, CRM, company or page clears it. */
const CM_PANE=['wa','inbox','calls'];
{const _o=A.cmOpen;A.cmOpen=function(e){S.cmdClick=1;return _o.apply(this,arguments)}}
{const _p=A.waPick;if(_p)A.waPick=function(e){S.cmdClick=1;return _p.apply(this,arguments)}}
{const _k=A.kcPick;if(_k)A.kcPick=function(e){S.cmdClick=1;return _k.apply(this,arguments)}}
{const _x=A.cmX;A.cmX=function(){S.cmdClick=0;return _x.apply(this,arguments)}}
{const _v=A.cmV;A.cmV=function(e){if(!CM_PANE.includes(e.dataset.t)){S.cmd=null;S.cmdClick=0}return _v.apply(this,arguments)}}
{const _g=A.go;A.go=function(e){if(e&&e.dataset&&e.dataset.v!==S.v){S.cmd=null;S.cmdClick=0}return _g.apply(this,arguments)}}
{const _c=A.cmCo;A.cmCo=function(e){S.cmdClick=0;return _c.apply(this,arguments)}}
/* last guard: on Board / List / Dashboard, never show a lead nobody clicked */
{const _r=render;render=function(){try{if(S.v==='crm'&&S.cmd&&!S.cmdClick&&!CM_PANE.includes(S.cmv||'board'))S.cmd=null}catch(x){}return _r.apply(this,arguments)}}
/* fresh page load: start clean */
S.cmd=null;S.cmdClick=0;
