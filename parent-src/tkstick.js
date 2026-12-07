/* ===================== Tasks board: stage headers stay on top =====================
   The board scrolls inside its own box, so To do / Planning / Working / Stuck / Review / Done
   headers stay visible while scrolling a long column. Dragging a card near the top or bottom edge scrolls the board. */
document.head.insertAdjacentHTML('beforeend',`<style>
@media (min-width:761px){
.tkb{display:grid!important;grid-auto-flow:column;grid-auto-columns:minmax(264px,1fr);max-height:calc(100vh - 190px);overflow:auto!important;align-items:stretch!important;overscroll-behavior:contain}.tkb .kcol{max-width:none!important}.tkb>.tkaddst{align-self:start;width:150px}
.tkb .kcol{display:flex;flex-direction:column;padding-top:0!important}
.tkb .kh{position:sticky!important;top:0;z-index:5;margin-top:0!important;box-shadow:0 6px 10px -6px rgba(16,24,40,.35)}
.tkb .kcol .kl{flex:1;padding-top:8px}
}</style>`);
{let tkSc=null,tkY=0,tkRaf=0;
 const step=()=>{tkRaf=0;if(!tkSc||typeof KD==='undefined'||!KD||!KD.g){tkSc=null;return}const r=tkSc.getBoundingClientRect(),m=70;
  if(tkY<r.top+m)tkSc.scrollTop-=Math.ceil((r.top+m-tkY)/4);else if(tkY>r.bottom-m)tkSc.scrollTop+=Math.ceil((tkY-(r.bottom-m))/4);else return;tkRaf=requestAnimationFrame(step)};
 document.addEventListener('pointermove',e=>{if(typeof KD==='undefined'||!KD||!KD.g)return;const b=document.querySelector('.tkb');if(!b)return;tkY=e.clientY;tkSc=b;if(!tkRaf)tkRaf=requestAnimationFrame(step)},{passive:true})}
/* smoother scrolling: cards off screen are not drawn; each card paints on its own */
document.head.insertAdjacentHTML('beforeend',`<style>.tkb{-webkit-overflow-scrolling:touch}.tkb .kc{content-visibility:auto;contain-intrinsic-size:auto 130px;contain:layout paint style}</style>`);
/* the board keeps its place: after a drag-and-drop, opening/closing a task or any refresh, the board and page stay
   scrolled where they were instead of jumping back to the top */
{const _rK=render;render=function(){const b=document.querySelector('.tkb'),m=document.getElementById('main');
 const st=b?{t:b.scrollTop,l:b.scrollLeft,y:window.scrollY,m:m?m.scrollTop:0,v:S.v}:null;
 const o=_rK.apply(this,arguments);
 if(st&&S.v===st.v){const put=()=>{const nb=document.querySelector('.tkb');if(nb){if(Math.abs(nb.scrollTop-st.t)>2)nb.scrollTop=st.t;nb.scrollLeft=st.l;const nm=document.getElementById('main');if(nm&&st.m)nm.scrollTop=st.m;if(st.y&&Math.abs(window.scrollY-st.y)>2)window.scrollTo(0,st.y)}};put();requestAnimationFrame(put);setTimeout(put,60)}
 return o}}
/* while the board is scrolling, cards don't react to the mouse (no hover lift/shadow repaint on every card passed) */
{let tkT=0;document.addEventListener('scroll',e=>{const b=e.target;if(!b||!b.classList||!b.classList.contains('tkb'))return;b.classList.add('tkscr');clearTimeout(tkT);tkT=setTimeout(()=>b.classList.remove('tkscr'),160)},{capture:true,passive:true})}
document.head.insertAdjacentHTML('beforeend',`<style>.tkb.tkscr .kc{pointer-events:none}.tkb .kc{transition:none!important}.tkb .kc:hover{transform:none!important}.tkb .kcol{background-attachment:local}</style>`);
