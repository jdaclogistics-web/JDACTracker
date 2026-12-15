/* 15 Dec (Darshan): sidebar taps needed 3–4 tries. Background refreshes (chat, tasks, alerts) were redrawing the page
   between press and release, so the browser dropped the click. Now: (1) no redraw while a finger/mouse is pressed — it waits
   until release; (2) sidebar menu items open on press for a mouse, so they react instantly. */
{let down=0,pend=0,fast=0;window.RTIME=[];
 document.addEventListener('pointerdown',e=>{down=1;
  const g=e.pointerType==='mouse'&&e.button===0&&e.target.closest&&e.target.closest('.sb [data-a=go],.sb [data-a=sbCo],.sb [data-a=sbM]');
  if(g&&A[g.dataset.a]){fast=Date.now();down=0;try{A[g.dataset.a](g)}catch(x){console.warn(x)}}},true);
 const up=()=>{if(!down)return;down=0;if(pend)setTimeout(()=>{if(pend&&!down){pend=0;render()}},60)};
 document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
 document.addEventListener('click',e=>{if(fast&&Date.now()-fast<800&&e.target.closest&&e.target.closest('.sb [data-a=go],.sb [data-a=sbCo],.sb [data-a=sbM]')){fast=0;e.preventDefault();e.stopImmediatePropagation()}},true);
 const _r=render;render=function(){if(down){pend=1;return}const t=performance.now(),o=_r.apply(this,arguments);const d=performance.now()-t;RTIME.push([S.v,Math.round(d)]);if(RTIME.length>60)RTIME.shift();return o}}
