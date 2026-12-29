/* 29 Dec (Darshan): "the tracker scrolls slowly". While you scroll, background redraws (CRM sync every 8 s, new leads,
   task refresh) used to rebuild the whole page mid-scroll (~130 ms each) — that is the stutter. Now any redraw that was not
   caused by your own tap / key waits until 0.8 s after you stop scrolling. Blur effects on sticky bars (repainted on every
   scroll frame, heavy on phones) are switched off; the pop-up backdrop keeps its blur. */
{let lastScroll=0,lastAct=0,t=0,pending=0;
 addEventListener('scroll',()=>{lastScroll=Date.now()},{capture:true,passive:true});
 addEventListener('wheel',()=>{lastScroll=Date.now()},{capture:true,passive:true});
 addEventListener('touchmove',()=>{lastScroll=Date.now()},{capture:true,passive:true});
 ['pointerdown','keydown','click','input','change'].forEach(ev=>addEventListener(ev,()=>{lastAct=Date.now()},{capture:true,passive:true}));
 const _r=render;
 const flush=()=>{t=0;if(!pending)return;if(Date.now()-lastScroll<800){t=setTimeout(flush,400);return}pending=0;_r()};
 render=function(){const busy=Date.now()-lastScroll<800,mine=lastAct>lastScroll-50&&Date.now()-lastAct<1500;
  if(busy&&!mine){pending=1;if(!t)t=setTimeout(flush,500);return}pending=0;return _r.apply(this,arguments)};
 document.head.insertAdjacentHTML('beforeend',`<style>body *:not(#ov):not(.ov):not(.sheet-bg){-webkit-backdrop-filter:none!important;backdrop-filter:none!important}</style>`)}
