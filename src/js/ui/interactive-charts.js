/* ===== p8 (saad 2026-12-08): interactive charts everywhere, share Chart with ranges, dark-safe colours ===== */
const jD=d=>{const x=String(d||'').split('-');return x.length<3?String(d||''):(+x[2])+' '+MON[+x[1]-1].slice(0,3)+' '+x[0]};
function jDk(c){return `light-dark(${c},color-mix(in srgb,${c} 62%,#fff))`}
function jTipRow(col,name,val){return '\u0001'+col+'\u0002'+name+'\u0002'+val}
window.jDk=jDk;window.jTipRow=jTipRow;
const LCD={};let CTIP=null;
function ctipHide(){if(CTIP){CTIP.remove();CTIP=null}document.querySelectorAll('.jchart.hashot').forEach(e=>{e.classList.remove('hashot');e.querySelectorAll('.hot').forEach(x=>x.classList.remove('hot'))});document.querySelectorAll('.lcx').forEach(g=>g.setAttribute('visibility','hidden'))}
function ctipShow(x,y,html){if(!CTIP){CTIP=document.createElement('div');CTIP.className='ctip';CTIP.setAttribute('data-noi18n','');document.body.appendChild(CTIP)}CTIP.innerHTML=html;
  const w=CTIP.offsetWidth,h=CTIP.offsetHeight;let L=Math.min(innerWidth-w-6,Math.max(6,x-w/2)),T=y-h-14;if(T<6)T=y+18;CTIP.style.left=L+'px';CTIP.style.top=T+'px'}
function ctipHtml(t){if(t.charAt(0)!=='\u0001')return esc(t);const[c,n,v]=t.slice(1).split('\u0002');return `<i style="background:${c}"></i>${esc(n)}<br><b>${esc(v)}</b>`}
function ctipFor(el,ev){const ch=el.closest('.jchart');ctipHide();if(ch){ch.classList.add('hashot');el.classList.add('hot')}const r=el.getBoundingClientRect();
  const x=ev&&ev.clientX!=null&&ev.type!=='click'?ev.clientX:r.left+r.width/2,y=ev&&ev.clientY!=null?Math.min(ev.clientY,r.top+Math.min(r.height,40)):r.top;ctipShow(x,y,ctipHtml(el.getAttribute('data-tip')))}
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('.jchart [data-tip]');if(el){e.stopPropagation();ctipFor(el,e);return}if(!e.target.closest||!e.target.closest('.lchart'))ctipHide()},true);
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const el=e.target.closest&&e.target.closest('.jchart [data-tip]');if(el)ctipFor(el,e)});
document.addEventListener('pointerout',e=>{if(e.pointerType!=='mouse')return;const el=e.target.closest&&e.target.closest('.jchart [data-tip]');if(el&&!el.contains(e.relatedTarget))ctipHide()});
document.addEventListener('scroll',()=>ctipHide(),true);
/* line chart with crosshair */
function jNice(mn,mx,k){const sp=(mx-mn)||1,raw=sp/k,p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p,st=(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p,t=[];for(let v=Math.ceil(mn/st)*st;v<=mx+st*1e-6;v+=st)t.push(+v.toFixed(6));return t}
const jAx=v=>Math.abs(v)>=1000?Math.round(v).toLocaleString('en-US'):Math.abs(v)>=100?v.toFixed(1):v.toFixed(2);
const jVol=v=>{v=+v||0;return v>=1e9?(v/1e9).toFixed(1)+'B':v>=1e6?(v/1e6).toFixed(1)+'M':v>=1e3?Math.round(v/1e3)+'K':String(Math.round(v))};
function jLine(o){const W=340,vh=o.vol?38:0,H=(o.vol?232:190),T=14,B=16,RR=46,L=4,n=o.dates.length;LCD[o.id]=o;if(n<2)return `<div class="card mut sm" style="margin-top:10px">${tr('Not enough data for this period.','Is muddat ka data kaafi nahi.')}</div>`;
  const ys=[];o.series.forEach(s=>s.vals.forEach(v=>v!=null&&ys.push(v)));(o.hl||[]).forEach(h=>h.v!=null&&isFinite(h.v)&&ys.push(h.v));if(o.zone)ys.push(o.zone[0],o.zone[1]);
  let mn=Math.min(...ys),mx=Math.max(...ys);const pd_=((mx-mn)||mx*0.02||1)*0.04;mn-=pd_;mx+=pd_;const sp=(mx-mn)||1;const pb=H-B-vh-(o.vol?8:0);const x0=L,x1=W-RR;
  const X=i=>x0+(x1-x0)*i/(n-1),Y=v=>T+(pb-T)*(1-(v-mn)/sp);o.X=X;o.Y=Y;o.W=W;o.H=H;o.x0=x0;o.x1=x1;
  const line=s=>{let d='',pen=false;s.vals.forEach((v,i)=>{if(v==null){pen=false;return}d+=(pen?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1);pen=true});return d?`<path d="${d}" fill="none" style="stroke:${s.col}" class="jl" stroke-width="${s.w||2}" ${s.dash?`stroke-dasharray="${s.dash}"`:''} stroke-linejoin="round"/>`:''};
  const grid=jNice(mn,mx,6).filter(v=>!(o.hl||[]).some(h=>h.v!=null&&isFinite(h.v)&&Math.abs(Y(h.v)-Y(v))<9)).map(v=>`<line x1="${x0}" x2="${x1}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="jg"/><text x="${x1+4}" y="${(Y(v)+3).toFixed(1)}" font-size="9" style="fill:var(--mut)">${jAx(v)}</text>`).join('');
  const hl=h=>{if(h.v==null||!isFinite(h.v))return '';const y=Y(h.v);const ty=y-3<T-2?y+10:y-3;return `<line x1="${x0}" x2="${x1}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" style="stroke:${h.col}" stroke-dasharray="4 3" stroke-width="1.3"/><text x="${x0+2}" y="${ty.toFixed(1)}" font-size="9" font-weight="700" style="fill:${h.col}">${esc(h.t)} ${pxF(h.v)}</text><text x="${x1+4}" y="${(y+3).toFixed(1)}" font-size="9" font-weight="700" style="fill:${h.col}">${jAx(h.v)}</text>`};
  const zone=o.zone?`<rect x="${x0}" y="${Y(o.zone[1]).toFixed(1)}" width="${x1-x0}" height="${Math.max(1.5,Y(o.zone[0])-Y(o.zone[1])).toFixed(1)}" style="fill:var(--grn)" opacity=".16"/>`:'';
  let vb='';if(o.vol){const mv=Math.max(...o.vol,1),bw=Math.max(1,(x1-x0)/n*0.7),base=H-B,pv=o.series[0].vals;vb=o.vol.map((v,i)=>{if(!(v>0))return '';const h=Math.max(1,v/mv*vh);const up=i===0||pv[i]==null||pv[i-1]==null||pv[i]>=pv[i-1];return `<rect x="${(X(i)-bw/2).toFixed(1)}" y="${(base-h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" style="fill:${up?'var(--grn)':'var(--red)'}" opacity=".5"/>`}).join('')+`<text x="${x1+4}" y="${base-vh+8}" font-size="8.5" style="fill:var(--mut)">${jVol(mv)}</text><text x="${x0+2}" y="${base-vh+8}" font-size="8.5" style="fill:var(--mut)">${tr('Volume','Volume')}</text>`}
  const lab=[0,Math.floor((n-1)/2),n-1].map((i,k)=>`<text x="${X(i).toFixed(1)}" y="${H-3}" font-size="9" text-anchor="${k===0?'start':k===2?'end':'middle'}" style="fill:var(--mut)">${esc(jD(o.dates[i]))}</text>`).join('');
  const dots=o.series.map((s,k)=>`<circle class="lcd${k}" r="3.5" style="fill:${s.col};stroke:var(--card)" stroke-width="1.5"/>`).join('');
  return `<div class="lchart jz" data-jk="l" data-lc="${esc(o.id)}"><button type="button" class="jzr" data-act="jzreset">⟲ ${tr('Reset zoom','Zoom wapas')}</button><svg class="jfit" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label||'')} chart">${zone}${grid}${vb}<line x1="${x0}" x2="${x1}" y1="${H-B}" y2="${H-B}" style="stroke:var(--line)"/>${lab}${jLArea(o,X,Y,pb)}${o.series.slice().reverse().map(line).join('')}${(o.hl||[]).map(hl).join('')}<g class="lcx" visibility="hidden"><line class="lcv" y1="${T}" y2="${H-B}" style="stroke:var(--mut)" stroke-width="1" stroke-dasharray="2 2"/>${dots}</g></svg></div>`}
function lcAt(box,cx){const o=LCD[box.dataset.lc];if(!o||!o.X)return;const svg=box.querySelector('svg');const r=svg.getBoundingClientRect();const vx=(cx-r.left)/r.width*o.W;const n=o.dates.length;
  let i=Math.round((vx-(o.x0||6))/((o.x1||o.W-6)-(o.x0||6))*(n-1));i=Math.max(0,Math.min(n-1,i));const g=svg.querySelector('.lcx');g.setAttribute('visibility','visible');const x=o.X(i);
  const v=g.querySelector('.lcv');v.setAttribute('x1',x);v.setAttribute('x2',x);
  o.series.forEach((s,k)=>{const d=g.querySelector('.lcd'+k);const val=s.vals[i];if(val==null){d.setAttribute('visibility','hidden');return}d.setAttribute('visibility','visible');d.setAttribute('cx',x);d.setAttribute('cy',o.Y(val))});
  const prev=i>0?o.series[0].vals[i-1]:null,cur=o.series[0].vals[i];const ch=prev?(cur/prev-1)*100:null;
  const html=`<b>${esc(jD(o.dates[i]))}</b>`+o.series.map(s=>s.vals[i]==null?'':`<br><i style="background:${s.col}"></i>${esc(s.name)}: <b>${pxF(s.vals[i])}</b>`).join('')+(ch!=null?`<br>${tr('Day change','Din ka farq')}: <b>${ch>=0?'+':''}${ch.toFixed(2)}%</b>`:'')+(o.vol&&o.vol[i]>0?`<br>${tr('Volume','Volume')}: <b>${Math.round(o.vol[i]).toLocaleString('en-US')}</b>`:'')+(o.extra?o.extra(i):'');
  ctipShow(r.left+x/o.W*r.width,r.top+8,html);box.dataset.i=i}
let LCDRAG=null;
document.addEventListener('pointerdown',e=>{if(JPZ||e.isPrimary===false)return;const box=e.target.closest&&e.target.closest('.lchart');if(!box)return;LCDRAG=box;lcAt(box,e.clientX)});
document.addEventListener('pointermove',e=>{if(JPZ)return;const box=e.target.closest&&e.target.closest('.lchart');if(LCDRAG&&(e.buttons||e.pointerType==='touch'))lcAt(LCDRAG,e.clientX);else if(box&&e.pointerType==='mouse')lcAt(box,e.clientX)});
document.addEventListener('pointerup',()=>{LCDRAG=null});document.addEventListener('pointercancel',()=>{LCDRAG=null});
document.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&e.target.closest&&e.target.closest('.lchart')&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('.lchart')))ctipHide()});
/* ranges: 1D, date, range, 1M, this month, 3M, 6M, YTD, 1Y, 2Y, 3Y, 5Y */
const RG={rg:'6M',day:'',from:'',to:''};
const RGL=()=>[['1D','1D'],['DAY',tr('Date','Tareekh')],['RANGE',tr('From–to','Se–tak')],['1M','1M'],['MTD',tr('This month','Is mahine')],['3M','3M'],['6M','6M'],['YTD','YTD'],['1Y','1Y'],['2Y','2Y'],['3Y','3Y'],['5Y','5Y'],['ALL',tr('All','Sab')]];
function jRange(R){if(!R||!R.length)return R||[];const last=R[R.length-1].d;const back=(m,y)=>{const d=new Date(last+'T12:00:00');if(y)d.setFullYear(d.getFullYear()-y);if(m)d.setMonth(d.getMonth()-m);return d.toISOString().slice(0,10)};
  let f='';switch(RG.rg){case '1D':return R.slice(-2);case 'DAY':{const d=RG.day||last;const k=R.findIndex(r=>r.d>d);const i=(k<0?R.length:k)-1;return R.slice(Math.max(0,i-10),Math.max(i+11,2))}
   case 'RANGE':{const a=RG.from||R[0].d,b=RG.to||last;return R.filter(r=>r.d>=a&&r.d<=b)}
   case '1M':f=back(1);break;case 'MTD':f=last.slice(0,8)+'01';break;case '3M':f=back(3);break;case '6M':f=back(6);break;case 'YTD':f=last.slice(0,5)+'01-01';break;
   case '1Y':f=back(0,1);break;case '2Y':f=back(0,2);break;case '3Y':f=back(0,3);break;case '5Y':f=back(0,5);break;default:return R}
  const out=R.filter(r=>r.d>=f);return out.length>=2?out:R.slice(-2)}
function jRangeBar(){return `<div class="rng" data-noswipe="1">${RGL().map(([k,l])=>`<button class="${RG.rg===k?'on':''}" data-act="pchrg" data-v="${k}">${esc(l)}</button>`).join('')}</div>
  ${RG.rg==='DAY'?`<div class="rngd"><input class="inp" type="date" id="pchday" value="${esc(RG.day)}" aria-label="${esc(tr('Date','Tareekh'))}"></div>`:''}
  ${RG.rg==='RANGE'?`<div class="rngd"><input class="inp" type="date" id="pchfrom" value="${esc(RG.from)}" aria-label="${esc(tr('From','Se'))}"><span class="mut">–</span><input class="inp" type="date" id="pchto" value="${esc(RG.to)}" aria-label="${esc(tr('To','Tak'))}"></div>`:''}`}
function jRangeStats(R){if(!R||R.length<2)return '';const a=R[0],z=R[R.length-1];const ch=z.c-a.c,p=a.c?ch/a.c*100:0;const hi=Math.max(...R.map(r=>r.h||r.c)),lo=Math.min(...R.map(r=>r.l||r.c));
  let day='';if(RG.rg==='1D'||RG.rg==='DAY'){const d=RG.rg==='DAY'&&RG.day?R.filter(r=>r.d<=RG.day).pop()||z:z;const pv=R[R.indexOf(d)-1];
    day=`<div class="mut sm" style="margin-top:10px"><b style="color:var(--ink)">${esc(jD(d.d))}</b>${RG.rg==='1D'?' · '+tr('PSX gives one price per day here, so 1D shows the last day’s open, high, low and close.','Yahan PSX ki har din ki ek qeemat hai, is liye 1D mein aakhri din ka open, high, low aur close hai.'):''}</div>
     <div class="pstat"><div><span>${tr('Open','Open')}</span><b>${pxF(d.o||d.c)}</b></div><div><span>${tr('High','High')}</span><b>${pxF(d.h||d.c)}</b></div><div><span>${tr('Low','Low')}</span><b>${pxF(d.l||d.c)}</b></div><div><span>${tr('Close','Closing')}</span><b>${pxF(d.c)}</b></div><div><span>${tr('Change','Farq')}</span><b class="${pv&&d.c<pv.c?'red':'grn'}">${pv?((d.c-pv.c>=0?'+':'')+pxF(d.c-pv.c)+' ('+((d.c/pv.c-1)*100).toFixed(2)+'%)'):'–'}</b></div><div><span>${tr('Volume','Volume')}</span><b>${d.v?Number(d.v).toLocaleString('en-US'):'–'}</b></div></div>`}
  return day+`<div class="pstat"><div><span>${esc(jD(a.d))}</span><b>${pxF(a.c)}</b></div><div><span>${esc(jD(z.d))}</span><b>${pxF(z.c)}</b></div><div><span>${tr('Change','Farq')}</span><b class="${ch<0?'red':'grn'}">${ch>=0?'+':''}${p.toFixed(2)}%</b></div><div><span>${tr('Highest','Sab se ooncha')}</span><b>${pxF(hi)}</b></div><div><span>${tr('Lowest','Sab se neecha')}</span><b>${pxF(lo)}</b></div><div><span>${tr('Days','Din')}</span><b>${R.length}</b></div></div>`}
window.jRange=jRange;window.jRangeBar=jRangeBar;window.jRangeStats=jRangeStats;window.jLine=jLine;
/* share Chart sheet */
const PCH={sym:'',R:null,busy:false,err:''};
function pchSheet(){return{title:tr('Chart','Chart')+' · '+PCH.sym,live:true,html:()=>{if(PCH.busy)return `<div class="card mut" style="margin-top:12px">${tr(`Loading ${esc(PCH.sym)} prices…`,`${esc(PCH.sym)} ki qeematein aa rahi hain…`)}</div>`;
  if(PCH.err)return `<div class="card" style="margin-top:12px"><b class="mont">${esc(PCH.sym)}</b><div class="mut sm" style="margin-top:4px">${esc(PCH.err)}</div></div>`;
  const R=jRange(PCH.R);const all=PCH.R.map(r=>r.c),off=PCH.R.indexOf(R[0]);const z=PCH.R[PCH.R.length-1];
  const nm=PXH&&PXH.idx&&PXH.idx.symbols&&PXH.idx.symbols[PCH.sym]?PXH.idx.symbols[PCH.sym][0]:'';
  return `<div class="card" style="margin-top:12px"><div class="row">${symBadge(PCH.sym)}<span class="grow"><b class="mont">${esc(PCH.sym)}</b> <span class="mut sm">${esc(nm)}</span><div class="mut sm">${tr('Last','Aakhri')} ${esc(jD(z.d))}${z.live?' (live)':''}</div></span><b class="num" style="font:700 20px Sora,sans-serif">${pxF(z.c)}</b></div>
   ${jRangeBar()}${jLine({id:'pch_'+PCH.sym,dates:R.map(r=>r.d),label:PCH.sym,vol:R.some(r=>r.v>0)?R.map(r=>r.v||0):null,series:[{name:tr('Price','Qeemat'),col:'var(--ch1)',w:2,vals:R.map(r=>r.c)},{name:tr('20-day avg','20-din avg'),col:'var(--ch2)',w:1.3,vals:R.map((_,i)=>sma(all,20,off+i))},{name:tr('50-day avg','50-din avg'),col:'var(--ch3)',w:1,dash:'3 3',vals:R.map((_,i)=>sma(all,50,off+i))}]})}
   ${jRangeStats(R)}
   <div class="lgd2"><div><i class="k" style="border-color:var(--ch1)"></i><div><b>${tr('Price','Qeemat')}</b> <span>· ${tr('closing price each day','har din ki closing qeemat')}</span></div></div><div><i class="k" style="border-color:var(--ch2)"></i><div><b>${tr('20-day avg','20-din avg')}</b> <span>· ${tr('short-term trend','chhote waqt ka trend')}</span></div></div><div><i class="k dash" style="border-color:var(--ch3)"></i><div><b>${tr('50-day avg','50-din avg')}</b> <span>· ${tr('longer trend','lamba trend')}</span></div></div>
   <div class="mut" style="font-size:11px">${tr('Tap or drag on the chart to see the date and values.','Chart par tap karein ya ungli chalayen, tareekh aur qeemat nazar aayegi.')}</div></div></div>
   <div class="row" style="gap:8px;margin-top:12px"><button class="btn o s" style="width:auto" data-act="syman" data-v="stk" data-s="${esc(PCH.sym)}">${tr('Stock analysis','Share ka analysis')}</button><button class="btn o s" style="width:auto" data-act="invsym" data-s="${esc(PCH.sym)}">${tr('Open stock ledger','Share ka ledger kholein')}</button></div>`}}}
async function pchOpen(sym){sym=String(sym||'').toUpperCase();if(!sym)return;Object.assign(PCH,{sym,R:null,busy:true,err:''});openSheet(pchSheet());
  try{const o=typeof SYMI!=='undefined'&&SYMI[sym];let R=o&&o.a&&o.a.R;if(!R){try{phIndex().catch(()=>{})}catch(_){}R=await phHist(sym);R=await phLive(sym,R)}if(!R||!R.length)throw{code:'nosym'};PCH.R=R}
  catch(e){PCH.err=e&&e.code==='nosym'?tr(`No price history for ${sym}.`,`${sym} ki qeemat ki history nahi mili.`):phErr(e)}
  PCH.busy=false;if(SH.length&&SH[SH.length-1].title.indexOf(sym)>=0)refreshSheet()}
function pchRedraw(){ctipHide();if(SH.length)refreshSheet();try{const ia=document.getElementById('invapp');if(ia&&!ia.hidden)renderInv()}catch(e){}rngCenter()}
function rngCenter(){document.querySelectorAll('.rng').forEach(r=>{const b=r.querySelector('button.on');if(b)r.scrollLeft=Math.max(0,b.offsetLeft-r.clientWidth/2+b.offsetWidth/2)})}
Object.assign(ACT,{pchart:b=>pchOpen(b.dataset.s),pchrg:b=>{RG.rg=b.dataset.v;const today_=today();if(RG.rg==='DAY'&&!RG.day)RG.day=today_;if(RG.rg==='RANGE'&&!RG.from){RG.from=addDays(today_,-90);RG.to=today_}pchRedraw()}});
document.addEventListener('change',e=>{const id=e.target&&e.target.id;if(id==='pchday'){RG.day=e.target.value;pchRedraw()}else if(id==='pchfrom'){RG.from=e.target.value;pchRedraw()}else if(id==='pchto'){RG.to=e.target.value;pchRedraw()}});
window.__jebChart={open:pchOpen,RG,jRange,LCD,get PCH(){return PCH}};


