/* ===================== Tasks board: stage headers stay on top =====================
   The board scrolls inside its own box, so To do / Planning / Working / Stuck / Review / Done
   headers stay visible while scrolling a long column. Dragging a card near the top or bottom edge scrolls the board. */
document.head.insertAdjacentHTML('beforeend',`<style>
@media (min-width:761px){
.tkb{display:grid!important;grid-auto-flow:column;grid-auto-columns:minmax(264px,1fr);max-height:calc(100vh - 190px);overflow:auto!important;align-items:stretch!important}.tkb .kcol{max-width:none!important}.tkb>.tkaddst{align-self:start;width:150px}
.tkb .kcol{display:flex;flex-direction:column;padding-top:0!important}
.tkb .kh{position:sticky!important;top:0;z-index:5;margin-top:0!important;box-shadow:0 6px 10px -6px rgba(16,24,40,.35)}
.tkb .kcol .kl{flex:1;padding-top:8px}
}</style>`);
{let tkSc=null,tkX=0,tkY=0,tkRaf=0;
 const step=()=>{tkRaf=0;if(!tkSc||typeof KD==='undefined'||!KD||!KD.g){tkSc=null;return}const r=tkSc.getBoundingClientRect(),m=70,sp=d=>Math.min(24,Math.ceil(d/3));let mv=false;
  if(tkY<r.top+m){tkSc.scrollTop-=sp(r.top+m-tkY);mv=true}else if(tkY>r.bottom-m){tkSc.scrollTop+=sp(tkY-(r.bottom-m));mv=true}
  if(tkX<r.left+m){tkSc.scrollLeft-=sp(r.left+m-tkX);mv=true}else if(tkX>r.right-m){tkSc.scrollLeft+=sp(tkX-(r.right-m));mv=true}
  if(mv){if(typeof kFrame==='function')kFrame();tkRaf=requestAnimationFrame(step)}};
 document.addEventListener('pointermove',e=>{if(typeof KD==='undefined'||!KD||!KD.g)return;const b=document.querySelector('.tkb');if(!b)return;tkX=e.clientX;tkY=e.clientY;tkSc=b;if(!tkRaf)tkRaf=requestAnimationFrame(step)},{passive:true})}
/* the board box fills exactly the rest of the screen, so the page itself does not scroll as well (one scroll, not two fighting) */
function tkFit(){if(innerWidth<761)return;document.querySelectorAll('.tkb,.tkl.tkg-t').forEach(b=>{const top=b.getBoundingClientRect().top+scrollY;b.style.maxHeight=Math.max(320,innerHeight-top-14)+'px'})}
{const _rF=render;render=function(){const o=_rF.apply(this,arguments);try{tkFit()}catch(x){}return o};addEventListener('resize',()=>{try{tkFit()}catch(x){}},{passive:true})}
/* smoother scrolling: cards off screen are not drawn; each card paints on its own */
document.head.insertAdjacentHTML('beforeend',`<style>.tkb{-webkit-overflow-scrolling:touch}.tkb .kc{contain:layout style}body.kdragging,body.kdragging *{cursor:grabbing!important;user-select:none!important}body.kdragging .tkb .kc{pointer-events:none}</style>`);
/* the board keeps its place: after a drag-and-drop, opening/closing a task or any refresh, the board and page stay
   scrolled where they were instead of jumping back to the top */
{const _rK=render;render=function(){const b=document.querySelector('.tkb')||document.querySelector('.tkl.tkg-t'),m=document.getElementById('main');
 const st=b?{t:b.scrollTop,l:b.scrollLeft,y:window.scrollY,m:m?m.scrollTop:0,v:S.v}:null;
 const o=_rK.apply(this,arguments);
 if(st&&S.v===st.v){const put=()=>{const nb=document.querySelector('.tkb')||document.querySelector('.tkl.tkg-t');if(nb){if(Math.abs(nb.scrollTop-st.t)>2)nb.scrollTop=st.t;nb.scrollLeft=st.l;const nm=document.getElementById('main');if(nm&&st.m)nm.scrollTop=st.m;if(st.y&&Math.abs(window.scrollY-st.y)>2)window.scrollTo(0,st.y)}};put();requestAnimationFrame(put);setTimeout(put,60)}
 return o}}
/* while the board is scrolling, cards don't react to the mouse (no hover lift/shadow repaint on every card passed) */
{let tkT=0;document.addEventListener('scroll',e=>{const b=e.target;if(!b||!b.classList||!b.classList.contains('tkb'))return;b.classList.add('tkscr');clearTimeout(tkT);tkT=setTimeout(()=>b.classList.remove('tkscr'),160)},{capture:true,passive:true})}
document.head.insertAdjacentHTML('beforeend',`<style>.tkb.tkscr .kc{pointer-events:none}.tkb .kc{transition:none!important}.tkb .kc:hover{transform:none!important}</style>`);

/* List view: the column heading row (Task · Project · Team · Assigned to · Due · Priority · Stage) stays on top while scrolling */
document.head.insertAdjacentHTML('beforeend',`<style>@media (min-width:761px){.tkl.tkg-t{overflow:auto!important}.tkl.tkg-t thead th{position:sticky!important;top:0;z-index:6}}</style>`);
