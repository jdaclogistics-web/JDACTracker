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
/* ===== Board: lively, luxurious touches (8 Dec, Darshan) =====
   soft moving aurora behind the board, a light sweep across stage headers, empty columns glow and breathe */
document.head.insertAdjacentHTML('beforeend',`<style>
@keyframes tkaur{0%{background-position:0% 0%}50%{background-position:100% 100%}100%{background-position:0% 0%}}
@keyframes tksw{0%{transform:translateX(-130%)}55%,100%{transform:translateX(260%)}}
@keyframes tkbr{0%,100%{box-shadow:0 0 0 0 rgba(124,58,237,.0);border-color:#D8CCF7}50%{box-shadow:0 0 22px 2px rgba(124,58,237,.18);border-color:#B79CF2}}
@keyframes tkfl{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@media (min-width:761px){
.tkb{background:linear-gradient(120deg,#F5F3FF,#FDF2F8,#ECFEFF,#FFF7ED,#F5F3FF)!important;background-size:300% 300%!important;animation:tkaur 22s ease infinite;border-radius:18px;padding:0 10px 10px!important}
.tkb .kcol{background:rgba(255,255,255,.72)!important;backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.9)!important;box-shadow:0 10px 28px -18px rgba(67,56,202,.35)!important;border-radius:16px!important}
.tkb .kh{overflow:hidden}.tkb .kh:after{content:'';position:absolute;inset:0 auto 0 0;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.45),transparent);animation:tksw 6s ease-in-out infinite;pointer-events:none}
.tkb .kempty{border:2px dashed #D8CCF7!important;border-radius:14px!important;background:linear-gradient(135deg,rgba(245,243,255,.9),rgba(253,242,248,.9))!important;color:#7C3AED!important;font-weight:700!important;padding:26px 10px!important;text-align:center;animation:tkbr 3.2s ease-in-out infinite}
.tkb .kempty:before{content:'✦';display:block;font-size:20px;margin-bottom:4px;animation:tkfl 2.6s ease-in-out infinite;color:#C084FC}
.tkb .kc{box-shadow:0 4px 14px -10px rgba(67,56,202,.45)!important;transition:box-shadow .2s!important}.tkb .kc:hover{box-shadow:0 12px 24px -12px rgba(124,58,237,.55)!important}
}
@media (prefers-reduced-motion:reduce){.tkb,.tkb .kh:after,.tkb .kempty,.tkb .kempty:before{animation:none!important}}
</style>`);
