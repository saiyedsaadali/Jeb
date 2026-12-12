/* ---------- swipe left/right on Wallets & Reports = next/previous month ---------- */
function monthSwipe(dir){if(TAB!=='money'&&TAB!=='insights')return false;
  const first=S.txs.reduce((m,t)=>t.date<m?t.date:m,today()).slice(0,7);let lo=shiftMonth(curMonth(),-3);if(first<lo)lo=first;const hi=shiftMonth(curMonth(),1);
  const n=shiftMonth(M,dir);if(n<lo||n>hi){const v=$('#view');v.classList.remove('swl','swr','swb');void v.offsetWidth;v.classList.add('swb');return false}
  M=n;LIM.money=60;render();const v=$('#view');v.classList.remove('swl','swr','swb');void v.offsetWidth;v.classList.add(dir>0?'swl':'swr');return true}
/* one swipe rule for the whole app: a screen with months → next/previous month; a screen with tabs → next/previous tab */
const SWMON='#mstrip,#istrip,[data-swipe=month]';
const SWTAB='.tabs2,.tabs4,.seg3:has(> [data-act=isub]),.iseg';
function swCtx(){if(document.querySelector('.dlgw,.langpick,.lock,.rmw'))return null;if(SH.length){const sh=SH[SH.length-1];return{el:sh.el,view:sh.el.querySelector('.sbody'),nav:null,sheet:true}}
  for(const id of ['invapp','goldapp','plotapp','trvapp','cmtapp','rentapp']){const e=document.getElementById(id);if(e&&!e.hidden)return{el:e,view:e.querySelector('main'),nav:e.querySelector('.nav'),app:id}}
  return{el:document.getElementById('app'),view:$('#view'),nav:$('#app .nav'),app:'jeb'}}
const swVis=e=>e&&e.offsetParent!==null&&!e.closest('[hidden]');
function swBounce(v){if(!v)return;v.classList.remove('swl','swr','swb');void v.offsetWidth;v.classList.add('swb')}
function swStep(group,dir){if(group.dataset.swipeRev)dir=-dir;const bs=[...group.querySelectorAll(':scope > button[data-act]')].filter(swVis);const i=bs.findIndex(b=>b.classList.contains('on'));if(i<0)return false;const n=bs[i+dir];if(!n)return false;n.click();return true}
function appSwipe(dir,y){const c=swCtx();if(!c)return false;
  if(c.app==='jeb'&&(TAB==='money'||TAB==='insights'))return monthSwipe(dir);
  const groups=sel=>[...c.el.querySelectorAll(sel)].filter(swVis);let done=false,tried=false;
  const mon=groups(SWMON).find(g=>g.querySelector(':scope > button.on[data-act]'));
  if(mon){tried=true;done=swStep(mon,dir)}
  else{const L=swSeqs(c);
    if(L.length){tried=true;const q=SWKEY?L.find(x=>x.key===SWKEY):L.find(x=>swSeqCan(x,dir));done=!!q&&swSeqStep(q,dir)}
    else if(c.nav){const bs=[...c.nav.querySelectorAll('button[data-t]')];const i=bs.findIndex(b=>b.classList.contains('on'));if(i>=0){tried=true;const n=bs[i+dir];if(n){n.click();done=true}}}}
  /* a sheet (Menu, Settings, lists, forms…) with no months or tabs: right swipe = its back / X button */
  if(!tried&&c.sheet){if(dir<0){const x=c.el.querySelector('.shead [data-act=close]');if(x){x.click();return true}}swBounce(c.view);return false}
  const v=swCtx()?.view||c.view;if(!tried)return false;
  if(!done){swBounce(v);return false}if(v){v.classList.remove('swl','swr','swb');void v.offsetWidth;v.classList.add(dir>0?'swl':'swr')}return true}
/* swipe follows the finger (iOS-like, 2026-12-08): the screen slides with the finger; on release the next month/tab slides in,
   or the content springs back. On a sheet with no months/tabs a right swipe drags the whole sheet away (back). */
function swMonRange(){const first=S.txs.reduce((m,t)=>t.date<m?t.date:m,today()).slice(0,7);let lo=shiftMonth(curMonth(),-3);if(first<lo)lo=first;return[lo,shiftMonth(curMonth(),1)]}
function swSeqs(c){const gs=[...c.el.querySelectorAll(SWTAB)].filter(g=>swVis(g)&&!g.closest('.swst'));const m=new Map();
  for(const g of gs){const b=g.querySelector(':scope > button[data-act]');if(!b)continue;const k=b.dataset.act+'|'+(b.dataset.k||'')+'|'+(g.closest('.swghost')?'g':'v');let q=m.get(k);if(!q){q={key:b.dataset.act+'|'+(b.dataset.k||''),els:[],rev:!!g.dataset.swipeRev};m.set(k,q)}q.els.push(g)}
  const out=[...m.values()].map(q=>{q.btns=q.els.flatMap(g=>[...g.querySelectorAll(':scope > button[data-act]')].filter(swVis));q.bottom=Math.max(...q.els.map(g=>g.getBoundingClientRect().bottom));return q}).filter(q=>q.btns.some(b=>b.classList.contains('on')));
  const live=out.filter(q=>!q.els[0].closest('.swghost'));const res=live.length?live:out;res.sort((a,b)=>b.bottom-a.bottom);return res}
function swSeqCan(q,dir){if(q.rev)dir=-dir;const i=q.btns.findIndex(b=>b.classList.contains('on'));return i>=0&&!!q.btns[i+dir]}
function swSeqStep(q,dir){if(q.rev)dir=-dir;const i=q.btns.findIndex(b=>b.classList.contains('on'));const n=i>=0&&q.btns[i+dir];if(!n)return false;n.click();return true}
function swCan(group,dir){if(group.dataset.swipeRev)dir=-dir;const bs=[...group.querySelectorAll(':scope > button[data-act]')].filter(swVis);const i=bs.findIndex(b=>b.classList.contains('on'));return i>=0&&!!bs[i+dir]}
function swPlan(dir){const c=swCtx();if(!c)return null;
  if(c.app==='jeb'&&(TAB==='money'||TAB==='insights')){const [lo,hi]=swMonRange();const n=shiftMonth(M,dir);return{c,kind:'month',can:!(n<lo||n>hi)}}
  const groups=sel=>[...c.el.querySelectorAll(sel)].filter(swVis);
  const mon=groups(SWMON).find(g=>g.querySelector(':scope > button.on[data-act]'));if(mon)return{c,kind:'month',can:swCan(mon,dir)};
  const L=swSeqs(c);if(L.length){const q=L.find(x=>swSeqCan(x,dir));return{c,kind:'tab',can:!!q,seq:q||null,key:q?q.key:null}}
  if(c.nav){const bs=[...c.nav.querySelectorAll('button[data-t]')];const i=bs.findIndex(b=>b.classList.contains('on'));if(i>=0)return{c,kind:'nav',can:!!bs[i+dir]}}
  if(c.sheet)return{c,kind:'back',can:dir<0&&!!c.el.querySelector('.shead [data-act=close]')};
  return{c,kind:'none',can:false}}
const SWEASE='cubic-bezier(.22,.8,.24,1)';
const swReduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
function swClear(el){if(!el)return;el.style.transition='';el.style.transform='';el.style.willChange=''}
function swSpring(el){if(!el)return;if(swReduced()){swClear(el);return}el.style.transition='transform .28s '+SWEASE;el.style.transform='translateX(0)';setTimeout(()=>{if(el.style.transform==='translateX(0px)'||el.style.transform==='translateX(0)')swClear(el)},300)}
/* run the swipe action, then slide the old screen out and the new one in from the side */
function swGo(dir,off,vel){const before=swCtx();const v0=before&&before.view;let ghost=null,geo=null;const plan0=before&&!before.sheet?swPlan(dir):null;const pinY=swPinY(v0,plan0);
  if(v0&&!swReduced()){geo={l:v0.offsetLeft,t:v0.offsetTop,w:v0.offsetWidth};ghost=v0.cloneNode(true);ghost.classList.add('swghost');ghost.setAttribute('aria-hidden','true');ghost.inert=true;
    for(const e of [ghost,...ghost.querySelectorAll('[id],[data-act],[data-swipe],[data-t],[name]')]){e.removeAttribute('id');e.removeAttribute('data-act');e.removeAttribute('data-swipe');e.removeAttribute('data-t');e.removeAttribute('name')}
    ghost.classList.remove('swl','swr','swb');ghost.style.transform=''}
  swClear(v0);const ok=swQuiet(dir,plan0&&plan0.key);const v=swCtx()?.view;
  if(!ok||!ghost||!v){if(v)v.classList.remove('swl','swr');if(!ok&&off&&v0)swSpring(v0);return ok}
  v.classList.remove('swl','swr','swb');const par=v.parentNode;if(!par)return ok;if(getComputedStyle(par).position==='static')par.style.position='relative';
  ghost.style.cssText+=`;position:absolute;left:${geo.l}px;top:${geo.t}px;width:${geo.w}px;margin:0;pointer-events:none;z-index:1;background:transparent`;par.appendChild(ghost);const pst=swPinSet(ghost,v,pinY);
  const W=geo.w+24,d=dir>0?1:-1,o=off||0;const DUR=Math.round(Math.max(240,Math.min(340,(W-Math.abs(o))/Math.max(.9,Math.abs(vel||0)))));
  const a1=ghost.animate([{transform:`translateX(${o}px)`},{transform:`translateX(${-d*W}px)`}],{duration:DUR,easing:SWEASE,fill:'forwards'});const gone=()=>{ghost.remove();swPinClear(pst,v)};a1.onfinish=a1.oncancel=gone;setTimeout(gone,600);
  v.animate([{transform:`translateX(${o+d*W}px)`},{transform:'translateX(0)'}],{duration:DUR,easing:SWEASE});return ok}
/* live pager (saad 2026-12-08): while the finger drags, the next month/tab is already beside the old one, both move together to the edge */
let SWKEY=null;
function swQuiet(dir,key){SWKEY=key||null;let ok;try{ok=appSwipe(dir)}finally{SWKEY=null}const v=swCtx()?.view;if(v)v.classList.remove('swl','swr','swb');return ok}
/* left-edge swipe opens the Menu like most apps (saad 2026-12-08) */
function swMenu(){const app=[...document.querySelectorAll('.invapp')].find(e=>!e.hidden)||document.getElementById('app');const b=app&&app.querySelector('header [data-act=settings]')||document.querySelector('#app [data-act=settings]');if(!b)return false;b.click();const sh=document.querySelector('.sheet:last-child');if(sh&&!swReduced())sh.classList.add('fromleft');return true}
window.__jebEdgeMenu=swMenu;window.__jebSwSeqs=()=>{const c=swCtx();return c?swSeqs(c).map(q=>({key:q.key,on:(q.btns.find(b=>b.classList.contains('on'))||{}).textContent,n:q.btns.length})):[]};
function swPinY(v0,plan){const q=plan&&plan.seq;if(!q||!v0)return 0;const els=q.els.filter(e=>v0.contains(e));if(!els.length)return 0;const z=v0.closest('.zin')?(ZOOM||1):1;
  const y=(Math.max(...els.map(e=>e.getBoundingClientRect().bottom))-v0.getBoundingClientRect().top)/z;return y>0?Math.round(y+4):0}
function swPinSet(g,v,y){if(!y)return null;const st=g.cloneNode(true);st.classList.add('swst');st.inert=true;for(const e of [st,...st.querySelectorAll('[id],[data-act],[data-swipe],[data-t],[name]')]){e.removeAttribute('id');e.removeAttribute('data-act');e.removeAttribute('data-swipe');e.removeAttribute('data-t');e.removeAttribute('name')}
  st.style.transform='';st.style.clipPath=`inset(0 0 calc(100% - ${y}px) 0)`;st.style.zIndex='2';g.parentNode.appendChild(st);g.style.clipPath=`inset(${y}px -40px 0 -40px)`;v.style.clipPath=`inset(${y}px -40px 0 -40px)`;return st}
function swPinClear(st,v){if(st)st.remove();if(v)v.style.clipPath=''}
function swPeek(dir){const c=swCtx();const v0=c&&c.view;if(!v0||c.sheet)return null;const par=v0.parentNode;if(!par)return null;const plan=swPlan(dir);const pinY=swPinY(v0,plan);
  /* the ORIGINAL nodes move into the ghost so the finger's touch target stays in the page (iPhone stops sending touch events to removed nodes) */
  const geo={l:v0.offsetLeft,t:v0.offsetTop,w:v0.offsetWidth};const cs=getComputedStyle(v0);const g=document.createElement(v0.tagName);
  for(const a of [...v0.attributes])if(a.name!=='id'&&a.name!=='style')g.setAttribute(a.name,a.value);g.classList.add('swghost');g.classList.remove('swl','swr','swb');g.setAttribute('aria-hidden','true');
  swClear(v0);g.style.cssText=`position:absolute;left:${geo.l}px;top:${geo.t}px;width:${geo.w}px;margin:0;pointer-events:none;z-index:1;background:transparent;box-sizing:border-box;padding:${cs.padding}`;
  while(v0.firstChild)g.appendChild(v0.firstChild);if(getComputedStyle(par).position==='static')par.style.position='relative';par.appendChild(g);
  if(!swQuiet(dir,plan&&plan.key)){while(g.firstChild)v0.appendChild(g.firstChild);g.remove();return null}
  const v=swCtx()?.view;if(!v||!v.isConnected){g.remove();return null}const st=swPinSet(g,v,pinY);
  v.style.transition='none';v.style.willChange='transform';g.style.willChange='transform';return{g,v,st,key:plan&&plan.key,dir,d:dir>0?1:-1,W:geo.w+24,o:0}}
(()=>{let x0=0,y0=0,x1=0,y1=0,t0=0,on=false,lock=null,plan=null,pdir=0,drag=null,off=0,vx=0,lx=0,lt=0,PK=null,RUN=null,EDGE=null;
  const edgeEnd=t=>{const E=EDGE;EDGE=null;if(!E||!t)return;const dx=t.clientX-E.x,dy=t.clientY-E.y;if(dx>50&&Math.abs(dx)>Math.abs(dy)*1.3&&Date.now()-E.t<1200)swMenu()};
  document.addEventListener('touchmove',e=>{if(EDGE&&e.touches[0]&&e.touches[0].clientX-EDGE.x>8&&e.cancelable)e.preventDefault()},{passive:false});
  document.addEventListener('touchend',e=>{if(EDGE)edgeEnd(e.changedTouches[0])},{passive:true});
  /* only elements that really scroll sideways (wallet cards, month strip, category pages…) keep their own swipe; charts and lists do not */
  const hScroll=(el,stop)=>{for(let e=el;e&&e!==stop&&e!==document.body;e=e.parentElement){if(e.id==='scroller'||(e.classList&&(e.classList.contains('scr')||e.classList.contains('sbody')||e.classList.contains('sheet')||e.classList.contains('zin'))))continue;if(e.matches&&e.matches('input,select,textarea,[contenteditable],input[type=range]'))return true;if(e.scrollWidth>e.clientWidth+2){const o=getComputedStyle(e).overflowX;if(o==='auto'||o==='scroll')return true}}return false};
  const reset=()=>{lock=null;plan=null;pdir=0;drag=null;off=0};
  const end=()=>{if(!on)return;on=false;const dx=x1-x0,dy=y1-y0,dir=dx<0?1:-1,el=drag,wasH=lock==='h',p=plan&&pdir===dir?plan:null;const o=off;reset();
    const v=vx;const flick=(Date.now()-t0<800&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4)||(wasH&&Math.abs(dx)>30&&Math.abs(v)>.45&&(v<0?1:-1)===dir);
    const far=wasH&&Math.abs(dx)>Math.min(innerWidth*.33,180)&&Math.abs(dx)>Math.abs(dy);
    if(PK){const P=PK;PK=null;const commit=(flick||far)&&dir===P.dir;const d=P.d,W=P.W,from=P.o;
      const dur=Math.round(commit?Math.max(280,Math.min(380,(W-Math.abs(from))/Math.max(.9,Math.abs(v)))):280);
      P.g.style.transform='';P.v.style.transform='';
      const ga=P.g.animate([{transform:`translateX(${from}px)`},{transform:`translateX(${commit?-d*W:0}px)`}],{duration:dur,easing:SWEASE,fill:'forwards'});
      const va=P.v.animate([{transform:`translateX(${from+d*W}px)`},{transform:`translateX(${commit?0:d*W}px)`}],{duration:dur,easing:SWEASE,fill:'forwards'});
      let done=false;const fin=()=>{if(done)return;done=true;if(RUN===fin)RUN=null;swPinClear(P.st,P.v);try{va.cancel();ga.cancel()}catch(e){}P.g.remove();if(!commit)swQuiet(-P.dir,P.key);swClear(P.v)};RUN=fin;ga.onfinish=fin;setTimeout(fin,dur+250);return}
    if(!(flick||far)){if(el)swSpring(el);return}
    if(p&&p.kind==='back'&&p.can&&el===p.c.el){/* finish dragging the sheet away, then go back */
      const x=p.c.el.querySelector('.shead [data-act=close]');if(swReduced()){swClear(el);x&&x.click();return}
      const ms=Math.round(Math.max(140,Math.min(260,(innerWidth-Math.abs(dx))/Math.max(.9,Math.abs(v)))));el.style.transition='transform '+ms+'ms '+SWEASE;el.style.transform='translateX(100%)';setTimeout(()=>{if(el.isConnected){swClear(el);x&&x.isConnected&&x.click()}},ms-20);return}
    if(el&&p&&!p.can){swSpring(el);if(p.kind==='back'||p.kind==='none')return}
    swGo(dir,el&&p&&p.can?o:0,v)};
  document.addEventListener('touchstart',e=>{on=false;EDGE=null;reset();if(RUN){const R=RUN;RUN=null;R();if(!e.target.isConnected)return}if(e.touches.length!==1)return;const t=e.touches[0];
    if(t.clientX<24&&!SH.length&&!document.querySelector('.dlgw,.langpick,.lock,.rmw')){EDGE={x:t.clientX,y:t.clientY,t:Date.now()};return}
    if(t.clientX<20||t.clientX>innerWidth-20)return;
    const c=swCtx();if(!c||!c.el.contains(e.target))return;if(e.target.closest('header.top,.shead .topbar,.nav,.lchart,.jz.zoomed,.rng'))return;if(hScroll(e.target,c.el))return;
    x0=x1=lx=t.clientX;y0=y1=t.clientY;t0=lt=Date.now();vx=0;on=true},{passive:true});
  document.addEventListener('touchmove',e=>{if(!on)return;if(e.touches.length>1&&lock===null){on=false;return}const t=e.touches[0];if(!t)return;x1=t.clientX;y1=t.clientY;const dx=x1-x0,dy=y1-y0;
    {const n=Date.now(),dt=n-lt;if(dt>0){vx=vx*.4+((x1-lx)/dt)*.6;lx=x1;lt=n}}
    if(lock===null){if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.1)lock='h';else if(Math.abs(dy)>10)lock='v'}
    if(lock!=='h')return;if(e.cancelable)e.preventDefault();
    if(PK){const o=(PK.d>0?Math.min(0,dx):Math.max(0,dx))/PK.z;PK.o=o;PK.g.style.transform=`translateX(${o}px)`;PK.v.style.transform=`translateX(${o+PK.d*PK.W}px)`;return}
    const dir=dx<0?1:-1;if(!plan||pdir!==dir){plan=swPlan(dir);pdir=dir}if(!plan)return;
    if(plan.can&&(plan.kind==='month'||plan.kind==='tab'||plan.kind==='nav')&&!swReduced()){if(drag){swClear(drag);drag=null}PK=swPeek(dir);if(PK){PK.z=PK.v.closest('.zin')?(ZOOM||1):1;const o=dx/PK.z;PK.o=o;PK.g.style.transform=`translateX(${o}px)`;PK.v.style.transform=`translateX(${o+PK.d*PK.W}px)`;return}}
    const sheetBack=plan.kind==='back'&&plan.can;const el=sheetBack?plan.c.el:plan.c.view;if(!el)return;
    if(drag&&drag!==el)swClear(drag);drag=el;
    off=sheetBack?Math.max(0,dx):plan.can?dx:dx*.28;
    el.style.transition='none';el.style.willChange='transform';el.style.transform=`translateX(${off}px)`},{passive:false});
  document.addEventListener('touchend',e=>{if(!on)return;const t=e.changedTouches[0];if(t){x1=t.clientX;y1=t.clientY}end()},{passive:true});
  document.addEventListener('touchcancel',()=>end(),{passive:true})})();

