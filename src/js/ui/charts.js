/* ---------- Charts: clean drawing, Bar / Line / Donut switch, pinch zoom ---------- */
const JPAL=['var(--brand2)','#7c6fd6','#2bb3a3','#e0a030','#d6557a','#4a90d9','#8d8496','#58ad6a'];
const jcCol=k=>JPAL[k%JPAL.length];
const JCZ={};let JCN=0;var JPZ=null;
function jcT(x,y,t,fs,st,o){return `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" style="--fs:${fs}px;${st||'fill:var(--mut)'}" ${o||''}>${esc(String(t))}</text>`}
function jcAxis(vals){let mn=Math.min(0,...vals),mx=Math.max(0,...vals);if(mx===mn)mx=mn+1;const tk=jNice(mn,mx,4);mn=Math.min(mn,tk[0]);mx=Math.max(mx,tk[tk.length-1]);return{mn,mx,tk}}
function jcWin(d){const L=d.l.slice(d.a,d.b+1),S=d.s.map(s=>({n:s.n,v:s.v.slice(d.a,d.b+1)}));return{L,S}}
function jcGrid(A,Y,x0,x1){return A.tk.map(v=>`<line x1="${x0}" x2="${x1}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="jg${v===0?' z':''}"/>`+jcT(x1+5,Y(v)+3,chK(v),9)).join('')}
function jcXL(L,X,H){const n=L.length,st=Math.max(1,Math.ceil(n/10));return L.map((l,i)=>((i%st===0&&(i===n-1||n-1-i>=st*.6))||i===n-1)?jcT(X(i),H-8,String(l).slice(0,8),n>8?8.5:10,'fill:var(--ink)','text-anchor="middle"'):'').join('')}
function jcBarP(x,yv,yb,w,r){const h=Math.abs(yb-yv);r=Math.min(r,w/2,h);const f=n=>n.toFixed(1);if(yv<=yb)return `M${f(x)} ${f(yb)}V${f(yv+r)}Q${f(x)} ${f(yv)} ${f(x+r)} ${f(yv)}H${f(x+w-r)}Q${f(x+w)} ${f(yv)} ${f(x+w)} ${f(yv+r)}V${f(yb)}Z`;return `M${f(x)} ${f(yb)}V${f(yv-r)}Q${f(x)} ${f(yv)} ${f(x+r)} ${f(yv)}H${f(x+w-r)}Q${f(x+w)} ${f(yv)} ${f(x+w)} ${f(yv-r)}V${f(yb)}Z`}
function jcFrame(d){const {L,S}=jcWin(d),n=L.length,W=340,H=200,T=16,B=26,x0=2,x1=W-42;const A=jcAxis(S.flatMap(s=>s.v));const Y=v=>T+(H-B-T)*(1-(v-A.mn)/(A.mx-A.mn));const gw=(x1-x0)/Math.max(1,n),X=i=>x0+gw*(i+.5);return{L,S,n,W,H,T,B,x0,x1,A,Y,gw,X}}
function jcBarSvg(d,gid){const F=jcFrame(d),{L,S,n,W,H,Y,gw,X}=F,ns=S.length,y0=Y(0);const bw=Math.max(2,Math.min(26,gw*.74/ns)),tw=bw*ns;
  const defs=S.map((s,k)=>`<linearGradient id="${gid}${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${jcCol(k)}"/><stop offset="1" style="stop-color:${jcCol(k)};stop-opacity:.7"/></linearGradient>`).join('');
  let g='';L.forEach((l,i)=>{const xs=X(i)-tw/2;S.forEach((s,k)=>{const v=+s.v[i]||0,x=xs+k*bw+(ns>1?.8:0),w=bw-(ns>1?1.6:0),yv=v?(Math.abs(Y(v)-y0)<2?y0+(v>0?-2:2):Y(v)):y0;
    g+=`<path d="${jcBarP(x,yv,y0,w,Math.min(5,w*.35))}" style="fill:url(#${gid}${k})" data-tip="${esc(jTipRow(jcCol(k),String(l)+(ns>1?' · '+s.n:''),fm(v)))}"/>`;
    if(ns<=2&&n<=12&&bw>=9&&v)g+=jcT(x+w/2,v>=0?yv-4:yv+11,chK(v),n>8?8:9,'fill:var(--mut)','text-anchor="middle"')})});
  return `<svg class="jchart jfit" viewBox="0 0 ${W} ${H}" role="img"><defs>${defs}</defs>${jcGrid(F.A,Y,F.x0,F.x1)}${g}${jcXL(L,X,H)}</svg>`}
function jcLineSvg(d,gid){const F=jcFrame(d),{L,S,n,W,H,Y,X}=F,ns=S.length,yb=Y(F.A.mn);
  const path=s=>s.v.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(+v||0).toFixed(1)).join('');
  const defs=`<linearGradient id="${gid}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${jcCol(0)};stop-opacity:.26"/><stop offset="1" style="stop-color:${jcCol(0)};stop-opacity:0"/></linearGradient>`;
  const area=ns<=2&&n>1?`<path d="${path(S[0])}L${X(n-1).toFixed(1)} ${yb.toFixed(1)}L${X(0).toFixed(1)} ${yb.toFixed(1)}Z" style="fill:url(#${gid}a)"/>`:'';
  const lines=S.map((s,k)=>`<path d="${path(s)}" fill="none" class="jl" style="stroke:${jcCol(k)}"/>`).reverse().join('');
  const dots=S.map((s,k)=>s.v.map((v,i)=>`${n<=24?`<circle class="jdot" cx="${X(i).toFixed(1)}" cy="${Y(+v||0).toFixed(1)}" r="${n>14?2.4:3.2}" style="fill:${jcCol(k)};stroke:var(--card)"/>`:''}<circle cx="${X(i).toFixed(1)}" cy="${Y(+v||0).toFixed(1)}" r="9" fill="transparent" data-tip="${esc(jTipRow(jcCol(k),String(L[i])+(ns>1?' · '+s.n:''),fm(+v||0)))}"/>`).join('')).join('');
  return `<svg class="jchart jfit" viewBox="0 0 ${W} ${H}" role="img"><defs>${defs}</defs>${jcGrid(F.A,Y,F.x0,F.x1)}${area}${lines}${dots}${jcXL(L,X,H)}</svg>`}
function jcRing(rows,total,cap,sub){const C=2*Math.PI*44,gap=rows.filter(r=>r.v>0).length>1?1.4:0;let off=0;
  const segs=rows.map((r,i)=>{if(!(r.v>0)||!total)return '';const len=r.v/total*C;const s=`<circle r="44" cx="60" cy="60" fill="none" style="stroke:${jDk(r.color)}" stroke-width="15" stroke-dasharray="${Math.max(.3,len-gap).toFixed(2)} ${(C-Math.max(.3,len-gap)).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 60 60)" data-tip="${esc(jTipRow(r.color,r.name,fm(r.v)+' · '+Math.round(r.v/total*100)+'%'))}"/>`;off+=len;return s}).join('');
  return `<circle r="44" cx="60" cy="60" fill="none" style="stroke:var(--chip)" stroke-width="15"/>${segs}${cap!=null?jcT(60,sub?61:65,cap,14,'fill:var(--ink);font-weight:700;font-family:Sora,sans-serif','text-anchor="middle"'):''}${sub?jcT(60,75,String(sub).slice(0,14),8,'fill:var(--mut)','text-anchor="middle"'):''}`}
function jDonut(rows,total){return `<svg class="jchart jfit jz" data-jk="s" viewBox="0 0 120 120" style="width:100%;max-width:calc(150px*var(--jz,1));display:block;margin-inline:auto">${jcRing(rows.map(r=>({...r,color:esc(r.color)})),total,total?chK(total):null,null)}</svg>`}
function jcDonut(d){const {L,S}=jcWin(d);let idx=L.map((l,i)=>i);const tot=i=>S.reduce((a,s)=>a+Math.max(0,+s.v[i]||0),0);idx.sort((a,b)=>tot(b)-tot(a));const top=idx.slice(0,7),rest=idx.slice(7);
  const rowsFor=s=>{const r=top.map((i,j)=>({name:String(L[i]),color:jcCol(j),v:Math.max(0,+s.v[i]||0)}));if(rest.length)r.push({name:tr('Others','Baqi'),color:'#a59cb0',v:rest.reduce((a,i)=>a+Math.max(0,+s.v[i]||0),0)});return r};
  const SS=S.slice(0,3);const rings=SS.map(s=>{const r=rowsFor(s),t=r.reduce((a,x)=>a+x.v,0);return `<div class="jcr"><svg class="jchart jfit" viewBox="0 0 120 120">${jcRing(r,t,t?chK(t):'0',SS.length>1?s.n:null)}</svg></div>`}).join('');
  const r0=rowsFor(SS[0]),t0=r0.reduce((a,x)=>a+x.v,0);
  const lg=`<div class="jcl">${r0.map(r=>`<div><i style="background:${r.color}"></i><span>${esc(r.name)}</span><b class="num">${SS.length>1?'':esc(chK(r.v))+' · '+(t0?Math.round(r.v/t0*100):0)+'%'}</b></div>`).join('')}</div>`;
  return `<div class="jcd n${SS.length}">${rings}${lg}</div>`}
function jcInner(id){const d=JCZ[id];if(!d)return '';const gid=id+'g'+(++JCN);const n=d.l.length;
  const body=d.t==='line'?jcLineSvg(d,gid):d.t==='donut'?jcDonut(d):jcBarSvg(d,gid);
  const lg=d.t!=='donut'&&d.s.length>1?`<div class="lg">${d.s.map((s,k)=>`<span><i style="background:${jcCol(k)}"></i>${esc(s.n)}</span>`).join('')}</div>`:'';
  const sw=`<div class="jct">${[['bar',tr('Bar','Bar')],['line',tr('Line','Line')],['donut',tr('Donut','Donut')]].map(([t,nm])=>`<button type="button" data-act="jctype" data-k="${id}" data-t="${t}"${d.t===t?' class="on"':''}>${nm}</button>`).join('')}${n>=4&&d.t!=='donut'?`<span class="mut">${tr('Pinch to zoom','Do ungliyon se zoom')}</span>`:''}</div>`;
  return `<button type="button" class="jzr" data-act="jzreset">⟲ ${tr('Reset zoom','Zoom wapas')}</button>${body}${lg}${sw}`}
function chChart(labels,series){CHLASTC={labels,series};const id='jc'+Date.now().toString(36)+(++JCN);
  JCZ[id]={l:labels.map(String),s:series.map(s=>({n:String(s.name==null?'':s.name),v:(s.vals||[]).map(v=>+v||0)})),t:'bar',a:0,b:Math.max(0,labels.length-1)};
  return `<!--jc:${id}--><div class="chx jz" data-jk="c" data-jz="${id}">${jcInner(id)}</div><!--/jc:${id}-->`}
function jcRedraw(id,keep){const d=JCZ[id];if(!d)return;const el=document.querySelector(`.jz[data-jz="${id}"]`);const inner=jcInner(id);if(el){el.innerHTML=inner;el.classList.toggle('zoomed',d.a>0||d.b<d.l.length-1)}
  if(keep)return;try{const re=new RegExp(`<!--jc:${id}-->[\\s\\S]*?<!--/jc:${id}-->`);(typeof CH!=='undefined'&&CH.msgs||[]).forEach(m=>{if(m&&typeof m.html==='string'&&m.html.includes(`<!--jc:${id}-->`))m.html=m.html.replace(re,`<!--jc:${id}--><div class="chx jz" data-jk="c" data-jz="${id}">${inner}</div><!--/jc:${id}-->`)})}catch(e){}}
/* line charts (stocks): soft area and zoom by re-drawing a slice */
function jLArea(o,X,Y,pb){if(o.series.length>2||o.vol)return '';const s=o.series[0];let d='',pen=false,fi=-1,la=-1;s.vals.forEach((v,i)=>{if(v==null)return;if(fi<0)fi=i;la=i;d+=(pen?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1);pen=true});if(fi<0||la===fi)return '';
  const gid='la'+String(o.id).replace(/[^\w]/g,'')+(++JCN);return `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${s.col};stop-opacity:.22"/><stop offset="1" style="stop-color:${s.col};stop-opacity:0"/></linearGradient></defs><path d="${d}L${X(la).toFixed(1)} ${pb.toFixed(1)}L${X(fi).toFixed(1)} ${pb.toFixed(1)}Z" style="fill:url(#${gid})"/>`}
function jLineZ(box,a,b){const o=LCD[box.dataset.lc];if(!o)return;const F=o.full||{dates:o.dates,series:o.series,vol:o.vol,extra:o.extra};const n=F.dates.length;a=Math.max(0,a);b=Math.min(n-1,b);if(b-a<1)return;
  const v=Object.assign({},o,{dates:F.dates.slice(a,b+1),series:F.series.map(s=>Object.assign({},s,{vals:s.vals.slice(a,b+1)})),vol:F.vol?F.vol.slice(a,b+1):null,full:F,za:a,zb:b,extra:F.extra?(i=>F.extra(i+a)):undefined});
  const t=document.createElement('div');t.innerHTML=jLine(v);const nb=t.firstElementChild;if(!nb||!nb.querySelector('svg')){LCD[o.id]=o;return}box.innerHTML=nb.innerHTML;box.classList.toggle('zoomed',a>0||b<n-1)}
/* zoom engine: pinch (two fingers), ctrl + wheel / trackpad pinch, double tap to reset */
function jzGet(el){if(!el)return null;const k=el.dataset.jk;
  if(k==='c'){const d=JCZ[el.dataset.jz];if(!d)return null;const n=d.l.length;if(d.t==='donut')return null;if(n<4)return null;return{n,a:d.a,b:d.b,min:Math.min(n-1,d.t==='line'?2:1),set:(a,b)=>{d.a=a;d.b=b;jcRedraw(el.dataset.jz,true)}}}
  if(k==='l'){const o=LCD[el.dataset.lc];if(!o)return null;const F=o.full||o,n=F.dates.length;if(n<6)return null;return{n,a:o.za||0,b:o.zb!=null?o.zb:n-1,min:Math.min(n-1,4),set:(a,b)=>jLineZ(el,a,b)}}
  if(k==='s'){const z=+(el.style.getPropertyValue('--jz')||1);return{scale:true,z,set:z=>{z=Math.max(1,Math.min(2.4,z));el.style.setProperty('--jz',z.toFixed(3));el.classList.toggle('zoomed',z>1.04)}}}
  return null}
function jzApply(h,a0,b0,f0,f1,s){if(h.scale){h.set(h.z*s);return}const n=h.n,span0=b0-a0;let span=Math.max(h.min,Math.min(n-1,span0/s));const anc=a0+f0*span0;let a=anc-f1*span;a=Math.max(0,Math.min(n-1-span,a));let A=Math.round(a),Bv=Math.round(a+span);if(Bv>n-1){Bv=n-1;A=Math.max(0,Bv-Math.round(span))}if(Bv-A<h.min)Bv=Math.min(n-1,A+h.min);if(A!==h.a||Bv!==h.b){h.a=A;h.b=Bv;h.set(A,Bv)}}
function jzReset(el){const h=jzGet(el);if(!h)return;if(h.scale)h.set(1);else{h.a=0;h.b=h.n-1;h.set(0,h.n-1)}}
function jzFrac(el,x){const r=el.getBoundingClientRect();return r.width?Math.max(0,Math.min(1,(x-r.left)/r.width)):.5}
let JZRAF=0,JZTAP=null;
document.addEventListener('touchstart',e=>{if(e.touches.length!==2){if(JPZ&&e.touches.length<2)JPZ=null;return}const el=e.target.closest&&e.target.closest('.jz');if(!el)return;const h=jzGet(el);if(!h)return;const[p,q]=e.touches;const cx=(p.clientX+q.clientX)/2;
  JPZ={el,h,d0:Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY)||1,a0:h.a,b0:h.b,z0:h.z,f0:jzFrac(el,cx)};if(typeof LCDRAG!=='undefined')LCDRAG=null;ctipHide()},{passive:true});
document.addEventListener('touchmove',e=>{if(!JPZ||e.touches.length<2)return;e.preventDefault();const[p,q]=e.touches;const d=Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY)||1,s=d/JPZ.d0,f1=jzFrac(JPZ.el,(p.clientX+q.clientX)/2);const P=JPZ;
  cancelAnimationFrame(JZRAF);JZRAF=requestAnimationFrame(()=>{if(P.h.scale){P.h.z=P.z0;P.h.set(P.z0*s)}else jzApply(P.h,P.a0,P.b0,P.f0,f1,s)})},{passive:false});
document.addEventListener('touchend',e=>{if(JPZ&&e.touches.length<2){JPZ=null;return}if(e.touches.length||e.changedTouches.length!==1)return;const el=e.target.closest&&e.target.closest('.jz');if(!el)return;const t=Date.now();if(JZTAP&&JZTAP.el===el&&t-JZTAP.t<320){JZTAP=null;jzReset(el);return}JZTAP={el,t}},{passive:true});
document.addEventListener('gesturestart',e=>{if(e.target.closest&&e.target.closest('.jz'))e.preventDefault()});
document.addEventListener('wheel',e=>{if(!e.ctrlKey)return;const el=e.target.closest&&e.target.closest('.jz');if(!el)return;const h=jzGet(el);if(!h)return;e.preventDefault();const f=jzFrac(el,e.clientX);jzApply(h,h.a,h.b,f,f,Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*0.012))},{passive:false});
document.addEventListener('dblclick',e=>{const el=e.target.closest&&e.target.closest('.jz');if(el)jzReset(el)});
/* keep chart text and lines thin and sharp at any size */
function jfitOne(s){try{const vb=s.viewBox&&s.viewBox.baseVal;if(!vb||!vb.width)return;const w=s.getBoundingClientRect().width;if(!w)return;const k=w/vb.width;s.style.setProperty('--t',(Math.min(1.25,Math.max(.95,k))/k).toFixed(3))}catch(e){}}
const JFRO=typeof ResizeObserver!=='undefined'?new ResizeObserver(es=>es.forEach(x=>jfitOne(x.target))):null;
function jfitScan(){if(!JFRO)return;document.querySelectorAll('svg.jfit:not([data-jf])').forEach(s=>{s.setAttribute('data-jf','1');JFRO.observe(s)})}
try{if(typeof MutationObserver!=='undefined'){const go=()=>{new MutationObserver(jfitScan).observe(document.body,{childList:true,subtree:true});jfitScan()};if(document.body)go();else document.addEventListener('DOMContentLoaded',go)}}catch(e){}
/* PDF and Excel: chart picture in the PDF, numbers as real numbers in Excel */
const JRGB=[[232,97,60],[124,111,214],[43,179,163],[224,160,48],[214,85,122],[74,144,217],[141,132,150],[88,173,106]];
const jaClean=v=>String(v??'').replace(/[·–—]/g,'-').replace(/[^\x20-\x7E]/g,'').trim()||(String(v||'').trim()?'(Urdu)':'');
const jaNum=v=>/^\s*[+-]?[\d,]+(\.\d+)?\s*$/.test(String(v??''))&&/\d/.test(String(v))?+String(v).replace(/[,\s+]/g,''):null;
const jaDocWrap=(d,C)=>()=>{const x=typeof d==='function'?d():d;if(x&&!x.chart&&C&&C.labels&&C.labels.length)return Object.assign({},x,{chart:C});return x};
function jaPdfChart(doc,C,x,y,w,h){const L=(C.labels||[]).map(String),S=(C.series||[]).slice(0,8),n=L.length;if(!n||!S.length)return y;
  const vals=S.flatMap(s=>s.vals.map(v=>+v||0));let mn=Math.min(0,...vals),mx=Math.max(0,...vals);if(mx===mn)mx=mn+1;const tk=jNice(mn,mx,4);mn=Math.min(mn,tk[0]);mx=Math.max(mx,tk[tk.length-1]);
  let ly=y;if(S.length>1){let lx=x+40;doc.setFontSize(8);S.forEach((s,k)=>{doc.setFillColor(...JRGB[k]);doc.rect(lx,ly-6.5,8,8,'F');doc.setTextColor(60,60,60);const t=jaClean(s.name).slice(0,24);doc.text(t,lx+11,ly);lx+=(doc.getTextWidth?doc.getTextWidth(t):t.length*4)+24});ly+=10}
  const top=ly+6,bot=y+h-14,pl=x+40,pr=x+w;const Y=v=>top+(bot-top)*(1-(v-mn)/(mx-mn));const dash=p=>{try{doc.setLineDashPattern(p,0)}catch(e){}};
  doc.setFontSize(7.5);doc.setLineWidth(.5);tk.forEach(v=>{doc.setDrawColor(...(v===0?[150,150,150]:[222,218,230]));if(v!==0)dash([2,2]);doc.line(pl,Y(v),pr,Y(v));dash([]);doc.setTextColor(120,120,120);doc.text(chK(v),pl-5,Y(v)+2.5,{align:'right'})});
  const gw=(pr-pl)/n;if(n<=24){const bw=Math.min(24,gw*.72/S.length);L.forEach((l,i)=>{const xs=pl+gw*(i+.5)-bw*S.length/2;S.forEach((s,k)=>{const v=+s.vals[i]||0,y1=Y(Math.max(v,0)),y2=Y(Math.min(v,0));if(y2-y1>.3){doc.setFillColor(...JRGB[k]);doc.rect(xs+k*bw+.5,y1,Math.max(.8,bw-1),y2-y1,'F')}})})}
  else S.forEach((s,k)=>{doc.setDrawColor(...JRGB[k]);doc.setLineWidth(1.3);for(let i=1;i<n;i++)doc.line(pl+gw*(i-.5),Y(+s.vals[i-1]||0),pl+gw*(i+.5),Y(+s.vals[i]||0))});
  doc.setLineWidth(.5);doc.setDrawColor(0,0,0);doc.setTextColor(80,80,80);doc.setFontSize(n>12?6.5:7.5);const st=Math.max(1,Math.ceil(n/14));L.forEach((l,i)=>{if(i%st===0||i===n-1)doc.text(jaClean(l).slice(0,10),pl+gw*(i+.5),bot+10,{align:'center'})});doc.setTextColor(20,20,20);return y+h}
async function repMakeD(d,fmt){d=Object.assign({totals:[],sections:[]},d);
  if(fmt==='xlsx'){const X=await loadXLSX();const U=X.utils;const wb=U.book_new();const used=new Set();
    const nm=h=>{let b=String(h||'Sheet').replace(/[\\\/?*\[\]:]/g,' ').trim().slice(0,28)||'Sheet',x=b,i=2;while(used.has(x.toLowerCase()))x=b.slice(0,25)+' '+(i++);used.add(x.toLowerCase());return x};
    const nf=(ws,aoa,r0)=>{if(!U.encode_cell)return;aoa.forEach((r,ri)=>{if(ri<r0)return;r.forEach((v,ci)=>{const c=ws[U.encode_cell({r:ri,c:ci})];if(c&&c.t==='n')c.z=Number.isInteger(c.v)?'#,##0':'#,##0.00'})})};
    const s1=[[d.title],[d.sub],[tr('Made on','Bana')+': '+today()+(prof().name?' · '+prof().name:'')],[]];if(d.totals.length)s1.push([tr('Summary','Khulasa'),'PKR'],...d.totals.map(r=>[r[0],jaNum(r[1])??r[1]]));
    const w1=U.aoa_to_sheet(s1);nf(w1,s1,5);w1['!cols']=[{wch:Math.min(50,Math.max(26,...s1.map(r=>String(r[0]||'').length)))},{wch:18}];U.book_append_sheet(wb,w1,nm(tr('Summary','Khulasa')));
    for(const s of d.sections){const body=s.rows.map(r=>r.map(v=>{const n=jaNum(v);return n==null?v:n}));const aoa=[[s.h],[],s.head,...body];const ws=U.aoa_to_sheet(aoa);nf(ws,aoa,3);
      ws['!cols']=s.head.map((h,i)=>({wch:Math.min(42,Math.max(10,String(h).length+2,...s.rows.slice(0,300).map(r=>String(r[i]??'').length+2)))}));
      if(body.length&&U.encode_range)ws['!autofilter']={ref:U.encode_range({s:{r:2,c:0},e:{r:2+body.length,c:Math.max(0,s.head.length-1)}})};U.book_append_sheet(wb,ws,nm(s.h))}
    if(d.chart&&d.chart.labels&&d.chart.labels.length){const C=d.chart;const aoa=[[tr('Chart data','Chart ka data')],[],['',...C.series.map(s=>s.name)],...C.labels.map((l,i)=>[String(l),...C.series.map(s=>+s.vals[i]||0)])];const ws=U.aoa_to_sheet(aoa);nf(ws,aoa,3);ws['!cols']=[{wch:16},...C.series.map(s=>({wch:Math.max(12,String(s.name).length+2)}))];U.book_append_sheet(wb,ws,nm(tr('Chart data','Chart data')))}
    const buf=X.write(wb,{type:'array',bookType:'xlsx'});return giveFile(repName(d,'xlsx'),buf,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')}
  const J=await loadJsPDF();const wide=d.sections.some(s=>s.head.length>8);const doc=new J({unit:'pt',format:'a4',orientation:wide?'landscape':'portrait'});const W=doc.internal.pageSize.getWidth(),PH=doc.internal.pageSize.getHeight();const clean=jaClean;
  doc.setFillColor(44,36,80);doc.rect(0,0,W,70,'F');doc.setFillColor(232,97,60);doc.rect(0,70,W,3,'F');doc.setTextColor(255,255,255);doc.setFontSize(18);doc.text(clean(d.title),36,34);doc.setFontSize(10.5);doc.text((clean(d.sub)+'  -  '+tr('made','bana')+': '+today()+(prof().name?'  -  '+clean(prof().name):'')).slice(0,140),36,54);
  doc.setTextColor(20,20,20);let y=92;
  if(d.totals.length){doc.autoTable({startY:y,head:[[tr('Summary','Khulasa'),'PKR']],body:d.totals.map(r=>r.map(clean)),theme:'grid',styles:{fontSize:10,cellPadding:4},headStyles:{fillColor:[44,36,80]},columnStyles:{1:{halign:'right',fontStyle:'bold'}},margin:{left:36,right:36}});y=doc.lastAutoTable.finalY+18}
  if(d.chart&&d.chart.labels&&d.chart.labels.length){if(y+200>PH-40){doc.addPage();y=40}doc.setFontSize(12);doc.text(tr('Chart','Chart'),36,y);y=jaPdfChart(doc,d.chart,36,y+16,W-72,190)+14;doc.lastAutoTable=null}
  const TOT=/^(total|kul|saved|bachat)$/i;
  for(const s of d.sections){y=doc.lastAutoTable?doc.lastAutoTable.finalY+22:y;if(y>PH-80){doc.addPage();y=40}doc.setFontSize(12);doc.setTextColor(20,20,20);doc.text(clean(s.h),36,y);
    const nc=s.head.length;const numCol=s.head.map((h,i)=>i>0&&s.rows.slice(0,50).some(r=>jaNum(r[i])!=null));const cs={};numCol.forEach((b,i)=>{if(b)cs[i]={halign:'right'}});
    doc.autoTable({startY:y+6,head:[s.head.map(clean)],body:s.rows.map(r=>r.map(clean)),theme:'striped',styles:{fontSize:nc>10?7:nc>7?7.8:8.8,cellPadding:3.2,lineColor:[230,226,236],lineWidth:.3},headStyles:{fillColor:[90,80,160],halign:'center'},alternateRowStyles:{fillColor:[246,243,250]},columnStyles:cs,margin:{left:36,right:36},
      didParseCell:h=>{if(h.section==='body'&&TOT.test(String(h.row.raw&&h.row.raw[0]||'').trim())){h.cell.styles.fontStyle='bold';h.cell.styles.fillColor=[236,232,246]}if(h.section==='body'&&numCol[h.column.index]){const n=jaNum(h.cell.raw);if(n!=null&&n<0)h.cell.styles.textColor=[200,50,50]}}})}
  const pages=doc.getNumberOfPages();for(let i=1;i<=pages;i++){doc.setPage(i);doc.setFontSize(8);doc.setTextColor(140,140,140);doc.text('Jeb - Apna hisaab - page '+i+'/'+pages,36,PH-18)}
  return giveFile(repName(d,'pdf'),doc.output('arraybuffer'),'application/pdf')}
