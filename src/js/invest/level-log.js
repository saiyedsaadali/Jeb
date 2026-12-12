/* ---------- Levels record (saad 2026-12-12) ----------
   Jeb saves, by itself and every trading day, the entry / target / stop levels that Stock Analysis gives for
   each stock (short, medium and long term), even when they did not change. Later prices then show whether each
   level was reached: target hit, stop hit, bought and running, waiting for entry, no entry, or time over.
   Stored in S.lvl so it goes to Drive with the rest of the data. Nothing here is advice. */
const LVK=['short','med','long'];
const LVWIN={short:20,med:65,long:250};
const LVMAXREC=260,LVMAXSYM=30;
const LV={busy:false,prog:null,k:'all',dk:'short',sym:'',err:'',R:{}};
function lvS(){if(!S.lvl||typeof S.lvl!=='object')S.lvl={};const o=S.lvl;if(!Array.isArray(o.syms))o.syms=[];if(!o.log||typeof o.log!=='object')o.log={};if(!Array.isArray(o.off))o.off=[];return o}
const lvR2=v=>Math.round((+v||0)*100)/100;
/* the stocks Jeb follows: the ones you hold + the ones you opened in Stock Analysis or added here; removed ones stay out */
function lvSyms(){const o=lvS(),s=new Set();heldSyms().forEach(x=>s.add(x));o.syms.forEach(x=>s.add(x));o.off.forEach(x=>s.delete(x));return [...s].filter(Boolean).slice(0,LVMAXSYM)}
function lvLevels(rec,a){if(!rec)return null;if(rec.L)return rec.L;a=a||[];for(let i=a.indexOf(rec)-1;i>=0;i--)if(a[i].L)return a[i].L;return null}
/* save today's levels for one analysed stock (one record per stock per trading day; a later run the same day replaces it) */
function lvRecord(a){if(!a||!a.R||a.n<15||!a.last)return false;let L;try{L=anaL(a)}catch(e){return false}if(!L||L.length<3)return false;
  const o=lvS(),sym=a.sym,d=String(a.last.d).slice(0,10);const lst=o.log[sym]=o.log[sym]||[];
  const lv=L.map(x=>[lvR2(x.entryLo),lvR2(x.entryHi),lvR2(x.target),lvR2(x.stop)]),stt=L.map(x=>x.status),cf=L.map(x=>x.conf);
  let i=lst.findIndex(r=>r.d===d);const prev=(i>=0?lst.slice(0,i):lst).filter(r=>r.d<d);let pL=null;for(let j=prev.length-1;j>=0;j--)if(prev[j].L){pL=prev[j].L;break}
  const same=pL&&JSON.stringify(pL)===JSON.stringify(lv);const rec={d,p:lvR2(a.price),st:stt,cf};if(!same)rec.L=lv;
  if(i>=0){const old=lst[i];if(JSON.stringify(old.L||null)===JSON.stringify(rec.L||null)&&old.p===rec.p)return false;lst[i]=rec}else{lst.push(rec);lst.sort((x,y)=>x.d.localeCompare(y.d))}
  /* keep the newest records; the oldest kept one must carry its own levels */
  if(lst.length>LVMAXREC){const cut=lst.length-LVMAXREC;let keepL=null;for(let j=0;j<=cut;j++)if(lst[j].L)keepL=lst[j].L;lst.splice(0,cut);if(!lst[0].L)lst[0].L=keepL}
  return true}
/* check one level set against the prices after the day it was saved */
function lvCheck(rec,k,R,lst){const ki=LVK.indexOf(k),L=lvLevels(rec,lst);if(!L||ki<0)return null;const [lo,hi,t,s]=L[ki],st0=(rec.st||[])[ki]||'';
  const B=(R||[]).filter(r=>r.d>rec.d),W=LVWIN[k];let ent=st0==='in',ed=ent?rec.d:'',ep=ent?rec.p:0,n=0;
  const out=(code,date,extra)=>Object.assign({code,date:date||'',ed,ep,days:n},extra||{});
  for(const b of B){if(n>=W)break;n++;const h=b.h||b.c,l=b.l||b.c;
    if(!ent){if(l<=hi&&h>=lo){ent=true;ed=b.d;ep=Math.min(hi,Math.max(lo,b.o||b.c))}
      else if(h>=t)return out('miss',b.d);
      else if(l<=s)return out('brk',b.d)}
    if(ent){if(l<=s)return out('stop',b.d,{pct:(s/ep-1)*100});if(h>=t)return out('tgt',b.d,{pct:(t/ep-1)*100})}}
  const last=B.length?B[Math.min(B.length,W)-1]:null;
  if(n>=W)return out('exp',last&&last.d,ent&&last?{pct:(last.c/ep-1)*100}:null);
  return ent?out('open','',last?{pct:(last.c/ep-1)*100}:null):out('wait','')}
const LVST=()=>({tgt:[tr('Target hit','Target lag gaya'),'g'],stop:[tr('Stop hit','Stop lag gaya'),'r'],open:[tr('Bought, running','Entry ho gayi, jari'),''],
  wait:[tr('Waiting for entry','Entry ka intezar'),''],miss:[tr('Went up, no entry','Entry ke baghair upar gaya'),''],brk:[tr('Fell, no entry','Entry ke baghair gir gaya'),'r'],exp:[tr('Time over','Waqt khatam'),'']});
const lvKL=k=>({short:tr('Short','Short'),med:tr('Medium','Medium'),long:tr('Long','Long')}[k]);
/* results for every saved record of a stock; uses the prices loaded this session, else the last saved result */
function lvRes(sym){const o=lvS(),lst=o.log[sym]||[],R=LV.R[sym];const res=lst.map(rec=>LVK.map((k,ki)=>{if(R){const x=lvCheck(rec,k,R,lst);if(x&&x.code!=='wait'&&x.code!=='open'){(rec.r=rec.r||[])[ki]=[x.code,x.date,x.ed,lvR2(x.ep),x.pct!=null?lvR2(x.pct):null,x.days]}return x}
    const c=rec.r&&rec.r[ki];return c?{code:c[0],date:c[1],ed:c[2],ep:c[3],pct:c[4],days:c[5]}:{code:(rec.st||[])[ki]==='in'?'open':'wait',date:'',ed:'',ep:0,days:0}}));return{lst,res}}
function lvStats(keys,ks){const c={tgt:0,stop:0,open:0,wait:0,miss:0,brk:0,exp:0,n:0,days:0},seen=new Set();let gain=0,loss=0,dsum=0;const uniq={tgt:0,stop:0};
  for(const sym of keys){const {lst,res}=lvRes(sym);lst.forEach((rec,i)=>{c.days++;const L=lvLevels(rec,lst);ks.forEach(k=>{const ki=LVK.indexOf(k),x=res[i][ki];if(!x)return;c.n++;c[x.code]++;
      const key=sym+'|'+k+'|'+JSON.stringify(L&&L[ki]);if(seen.has(key))return;seen.add(key);
      if(x.code==='tgt'){uniq.tgt++;gain+=x.pct||0;dsum+=x.days||0}else if(x.code==='stop'){uniq.stop++;loss+=x.pct||0}})})}
  const closed=uniq.tgt+uniq.stop;return{...c,uniq,rate:closed?uniq.tgt/closed*100:null,avgGain:uniq.tgt?gain/uniq.tgt:null,avgLoss:uniq.stop?loss/uniq.stop:null,avgDays:uniq.tgt?dsum/uniq.tgt:null}}
/* the daily run: once per trading day, and once more after the market closes */
const lvPk=()=>new Date(Date.now()+5*3600000);
function lvDue(){const o=lvS(),pk=lvPk(),d=pk.toISOString().slice(0,10),m=pk.getUTCHours()*60+pk.getUTCMinutes(),wd=pk.getUTCDay();
  if(o.ran!==d)return true;return wd>0&&wd<6&&m>=945&&(o.ranM||0)<945}
async function lvRun(force){if(LV.busy)return;if(!force&&!lvDue())return;const syms=lvSyms();if(!syms.length)return;LV.busy=true;LV.err='';LV.prog=[0,syms.length];lvRedraw();let n=0,ch=false,okAny=false;
  for(const sym of syms){n++;LV.prog=[n,syms.length];if(n%3===0)lvRedraw();
    try{const R=await skHist(sym);if(!R||!R.length)continue;okAny=true;LV.R[sym]=R;const a=analyse(sym,R);if(lvRecord(a))ch=true;lvRes(sym)}
    catch(e){if(e&&(e.code==='g_login'||e.code==='no_gm')){LV.err=phErr(e);break}}}
  const o=lvS();if(okAny){const pk=lvPk();o.ran=pk.toISOString().slice(0,10);o.ranM=pk.getUTCHours()*60+pk.getUTCMinutes();o.at=Date.now();ch=true}
  LV.busy=false;LV.prog=null;if(ch)lvSave();lvRedraw()}
function lvSave(){S.rev=Date.now();persist();try{queueSync()}catch(e){}try{drvQueue()}catch(e){}}
function lvRedraw(){try{if(typeof ITAB!=='undefined'&&ITAB==='ana'&&ASUB==='lvl')renderInv()}catch(e){}try{if(SH.length&&SH[SH.length-1].lv)refreshSheet()}catch(e){}}
/* an analysis opened by the user is saved too, and the stock joins the list */
function lvSeen(a){if(!a||!a.sym)return;const o=lvS();o.off=o.off.filter(x=>x!==a.sym);if(!o.syms.includes(a.sym)&&!heldSyms().includes(a.sym)&&lvSyms().length<LVMAXSYM)o.syms.push(a.sym);LV.R[a.sym]=a.R;if(lvRecord(a)){lvRes(a.sym);lvSave()}}
/* ---- screens ---- */
const lvPill=x=>{const m=LVST()[x.code]||['',''];return `<span class="lvp ${m[1]}">${esc(m[0])}</span>`};
function lvKSeg(cur,act){return `<div class="seg3" style="margin-top:10px" data-noswipe="1">${[['all',tr('All','Sab')],...LVK.map(k=>[k,lvKL(k)])].filter(x=>act==='lvdk'?x[0]!=='all':true).map(([v,l])=>`<button data-act="${act}" data-v="${v}" class="${cur===v?'on':''}">${esc(l)}</button>`).join('')}</div>`}
function lvSumCards(st){const C=(lab,v,cls)=>`<div class="card kp"><span>${lab}</span><b class="${cls||''}">${v}</b></div>`;
  return `<div class="g3 lvsum" style="margin-top:10px">${C(tr('Target hit','Target lag gaya'),st.tgt,'grn')}${C(tr('Stop hit','Stop lag gaya'),st.stop,'red')}${C(tr('Bought, running','Entry ho gayi, jari'),st.open)}${C(tr('Waiting for entry','Entry ka intezar'),st.wait)}${C(tr('No entry','Entry nahi mili'),st.miss+st.brk)}${C(tr('Time over','Waqt khatam'),st.exp)}</div>
   <div class="card" style="margin-top:10px"><div class="sl"><span class="grow">${tr('Success rate (target before stop)','Kamyabi (stop se pehle target)')}</span><b class="num">${st.rate==null?'–':st.rate.toFixed(0)+'%'}</b></div>
    <div class="sl"><span class="grow">${tr('Average gain when the target hit','Target lagne par average faida')}</span><b class="num grn">${st.avgGain==null?'–':'+'+st.avgGain.toFixed(1)+'%'}</b></div>
    <div class="sl"><span class="grow">${tr('Average loss when the stop hit','Stop lagne par average nuqsan')}</span><b class="num red">${st.avgLoss==null?'–':st.avgLoss.toFixed(1)+'%'}</b></div>
    <div class="sl"><span class="grow">${tr('Average trading days to the target','Target tak average karobari din')}</span><b class="num">${st.avgDays==null?'–':st.avgDays.toFixed(0)}</b></div>
    <p class="mut sm" style="margin:6px 0 0">${tr('The same levels saved on many days count once in these numbers.','Kai din ke ek jaise levels in numbers mein ek dafa gine gaye.')}</p></div>`}
function lvV(){const o=lvS(),syms=lvSyms(),ks=LV.k==='all'?LVK:[LV.k];if(!LV.busy&&lvDue())setTimeout(()=>lvRun(),0);
  const keys=[...new Set([...syms,...Object.keys(o.log)])].filter(s=>(o.log[s]||[]).length);
  let h=`<div class="card lvhead" style="margin-top:12px"><b class="mont">${tr('Levels record','Levels ka record')}</b><div class="mut sm" style="margin-top:4px">${tr('Every trading day Jeb saves the entry, target and stop levels it gives for your stocks (short, medium, long), even if they did not change. Then it checks the later prices: was the target or the stop reached, and when.','Jeb har karobari din aap ke stocks ke entry, target aur stop levels (short, medium, long) khud save karta he, chahe woh na badle hon. Phir baad ki qeematon se check karta he: target ya stop laga ya nahi, aur kab.')}</div>
   <div class="mut sm" style="margin-top:6px">${o.ran?tr(`Last saved: ${dLabel(o.ran)}`,`Aakhri dafa save: ${dLabel(o.ran)}`):tr('Nothing saved yet.','Abhi kuch save nahi hua.')} · ${tr(`Stocks followed: ${syms.length}`,`Zer-e-nazar stocks: ${syms.length}`)}</div>
   ${LV.busy?`<div class="mut sm" style="margin-top:6px">${esc(tr(`Saving levels… ${LV.prog?LV.prog[0]+' / '+LV.prog[1]:''}`,`Levels save ho rahe hain… ${LV.prog?LV.prog[0]+' / '+LV.prog[1]:''}`))}</div>`:`<button class="btn o s" style="width:auto;margin-top:8px" data-act="lvrun">${ic('refresh')} ${tr('Save and check now','Abhi save aur check karein')}</button>`}
   ${LV.err?`<div class="sm" style="margin-top:6px">${esc(LV.err)}</div>`:''}</div>`;
  h+=lvKSeg(LV.k,'lvk');
  if(!keys.length)h+=`<div class="card mut sm" style="margin-top:10px">${tr('No levels saved yet. Open a stock in Stock Analysis, or add one below; Jeb saves its levels every day from now on.','Abhi koi level save nahi. Stock ka jaiza mein koi stock kholein ya neeche add karein; ab se Jeb roz uske levels save karega.')}</div>`;
  else{h+=`<div class="sec" style="margin-top:14px"><h2>${tr('Status report','Status report')}</h2></div>`+lvSumCards(lvStats(keys,ks));
    h+=`<div class="sec" style="margin-top:14px"><h2>${tr('By stock','Har stock')}</h2></div><div class="lvgrid">`+keys.map(sym=>{const st=lvStats([sym],ks),{lst,res}=lvRes(sym),li=lst.length-1;
      return `<button class="card lvrow" data-act="lvopen" data-s="${esc(sym)}" style="display:block;width:100%;text-align:start;margin-top:8px"><div class="row">${symBadge(sym)}<span class="grow"><b class="mont">${esc(sym)}</b><div class="mut sm">${tr(`Days saved: ${lst.length} · last ${dLabel(lst[li].d)}`,`Save shuda din: ${lst.length} · aakhri ${dLabel(lst[li].d)}`)}</div></span><span class="sm"><b class="grn">✓ ${st.tgt}</b> · <b class="red">✗ ${st.stop}</b></span>${ic('next')}</div>
       <div class="lvnow">${ks.map(k=>`<span class="mut sm">${esc(lvKL(k))}:</span> ${lvPill(res[li][LVK.indexOf(k)])}`).join(' ')}</div></button>`}).join('')+`</div>`}
  h+=`<div class="card" style="margin-top:14px"><b class="mont">${tr('Stocks Jeb follows','Jin stocks par Jeb nazar rakhta he')}</b><div class="mut sm" style="margin-top:4px">${tr('Your holdings are always included. Stocks you open in Stock Analysis are added by themselves.','Aap ke paas wale shares hamesha shamil hain. Stock ka jaiza mein khole gaye stocks khud shamil ho jate hain.')}</div>
   <div class="lvchips" style="margin-top:8px">${syms.map(s=>`<span class="chip">${esc(s)} <button class="lvx" data-act="lvdel" data-s="${esc(s)}" aria-label="${esc(tr('Remove '+s,s+' hatayein'))}">×</button></span>`).join('')||`<span class="mut sm">${tr('None yet.','Abhi koi nahi.')}</span>`}</div>
   <div class="chf" style="margin-top:8px"><input class="inp" id="lvadd" list="lvaddl" placeholder="${tr('Symbol, e.g. FFC','Symbol, jaise FFC')}" autocapitalize="characters"><datalist id="lvaddl">${symList().map(x=>`<option value="${esc(x)}">`).join('')}</datalist><button class="btn" data-act="lvaddgo">${ic('plus')} ${tr('Add','Add karein')}</button></div></div>`;
  return h+`<p class="mut sm" style="margin:10px 2px 0">⚠️ ${tr('A check of past machine levels, not advice. Prices are daily high and low; a level touched during the day counts as reached.','Purane mashini levels ki jaanch, mashwara nahi. Qeematein roz ki high aur low hain; din mein level choo jaye to laga hua gina jata he.')}</p>`}
function lvSheet(sym){LV.sym=sym;return{lv:true,live:true,lang:true,wide:true,title:tr('Levels record','Levels ka record')+' · '+sym,html:()=>{const {lst,res}=lvRes(sym),k=LV.dk,ki=LVK.indexOf(k);
  if(!lst.length)return `<div class="card mut" style="margin-top:12px">${tr('No levels saved for this stock yet.','Is stock ke levels abhi save nahi hue.')}</div>`;
  const st=lvStats([sym],[k]);let h=lvKSeg(k,'lvdk')+lvSumCards(st);
  h+=`<div class="sec" style="margin-top:14px"><h2>${tr('Day by day','Din ba din')}</h2></div><p class="mut sm" style="margin:4px 2px 0">${tr('Each day: the price then, the entry zone, target and stop Jeb gave, and what happened after.','Har din: us waqt ki qeemat, Jeb ka diya entry zone, target aur stop, aur baad mein kya hua.')}</p>`;
  h+=lst.map((rec,i)=>({rec,i})).reverse().map(({rec,i})=>{const L=(lvLevels(rec,lst)||[])[ki]||[0,0,0,0],x=res[i][ki];
    const what=x.code==='tgt'?tr(`Target ${pxF(L[2])} reached on ${dLabel(x.date)} (${x.days} trading days), ${x.pct>=0?'+':''}${(x.pct||0).toFixed(1)}% from entry ${pxF(x.ep)}.`,`Target ${pxF(L[2])} ${dLabel(x.date)} ko laga (${x.days} karobari din), entry ${pxF(x.ep)} se ${x.pct>=0?'+':''}${(x.pct||0).toFixed(1)}%.`)
      :x.code==='stop'?tr(`Stop ${pxF(L[3])} hit on ${dLabel(x.date)}, ${(x.pct||0).toFixed(1)}% from entry ${pxF(x.ep)}.`,`Stop ${pxF(L[3])} ${dLabel(x.date)} ko laga, entry ${pxF(x.ep)} se ${(x.pct||0).toFixed(1)}%.`)
      :x.code==='open'?tr(`Entry at about ${pxF(x.ep)}${x.ed?' on '+dLabel(x.ed):''}; target and stop not reached yet${x.pct!=null?' ('+(x.pct>=0?'+':'')+x.pct.toFixed(1)+'% now)':''}.`,`Entry takreeban ${pxF(x.ep)}${x.ed?' par, '+dLabel(x.ed)+' ko':''}; target aur stop abhi nahi lage${x.pct!=null?' (abhi '+(x.pct>=0?'+':'')+x.pct.toFixed(1)+'%)':''}.`)
      :x.code==='wait'?tr('The price has not come into the entry zone yet.','Qeemat abhi entry zone mein nahi aayi.')
      :x.code==='miss'?tr(`The price reached the target on ${dLabel(x.date)} without coming down to the entry zone.`,`Qeemat entry zone tak aaye baghair ${dLabel(x.date)} ko target tak pohanch gayi.`)
      :x.code==='brk'?tr(`The price fell under the stop on ${dLabel(x.date)} without touching the entry zone.`,`Qeemat entry zone choo'e baghair ${dLabel(x.date)} ko stop se neeche gir gayi.`)
      :tr(`No target or stop within ${LVWIN[k]} trading days${x.pct!=null?'; result '+(x.pct>=0?'+':'')+x.pct.toFixed(1)+'%':''}.`,`${LVWIN[k]} karobari din mein na target laga na stop${x.pct!=null?'; nateeja '+(x.pct>=0?'+':'')+x.pct.toFixed(1)+'%':''}.`);
    return `<div class="card lvday" style="margin-top:8px"><div class="row"><b class="grow">${esc(dLabel(rec.d))}${rec.d.slice(0,4)!==today().slice(0,4)?' '+rec.d.slice(0,4):''}</b>${lvPill(x)}</div>
     <div class="lvlv sm"><span>${tr('Price','Qeemat')} <b class="num">${pxF(rec.p)}</b></span><span>${tr('Entry','Entry')} <b class="num">${pxF(L[0])} – ${pxF(L[1])}</b></span><span>${tr('Target','Target')} <b class="num grn">${pxF(L[2])}</b></span><span>${tr('Stop','Stop')} <b class="num red">${pxF(L[3])}</b></span>${rec.L?'':`<span class="mut">${tr('same as day before','pichle din jaise')}</span>`}</div>
     <div class="mut sm" style="margin-top:4px">${what}</div></div>`}).join('');
  if(!LV.R[sym])h+=`<p class="mut sm" style="margin:8px 2px 0">${tr('Showing the last saved results. Prices load with "Save and check now".','Aakhri save shuda nateeje. "Abhi save aur check karein" se qeematein aayengi.')}</p>`;
  return h+`<button class="btn o s" style="width:auto;margin-top:12px" data-act="syman" data-v="stk" data-s="${esc(sym)}">${tr('Open stock analysis','Stock ka jaiza kholein')}</button>`}}}
async function lvOpen(sym){sym=String(sym||'').toUpperCase();if(!sym)return;openSheet(lvSheet(sym));if(!LV.R[sym]){try{const R=await skHist(sym);if(R&&R.length){LV.R[sym]=R;lvRes(sym);refreshSheet()}}catch(e){}}}
/* small card inside Stock Analysis */
function lvMini(sym){const o=lvS(),lst=o.log[sym]||[];if(!lst.length)return '';const st=lvStats([sym],LVK);
  return `<div class="card lvmini" style="margin-top:12px"><div class="row"><span class="grow"><b class="mont">${tr('Levels record','Levels ka record')}</b><div class="mut sm">${tr(`Days saved: ${lst.length} · target hit ${st.tgt} · stop hit ${st.stop} · running ${st.open}`,`Save shuda din: ${lst.length} · target laga ${st.tgt} · stop laga ${st.stop} · jari ${st.open}`)}</div></span><button class="btn o s" style="width:auto" data-act="lvopen" data-s="${esc(sym)}">${tr('Open','Kholein')}</button></div></div>`}
Object.assign(ACT,{lvrun:()=>lvRun(true),lvk:b=>{LV.k=b.dataset.v;renderInv()},lvdk:b=>{LV.dk=b.dataset.v;refreshSheet()},lvopen:b=>lvOpen(b.dataset.s),
  lvdel:b=>{const s=b.dataset.s,o=lvS();o.syms=o.syms.filter(x=>x!==s);if(!o.off.includes(s))o.off.push(s);lvSave();renderInv();toast(tr(`${s} removed. Its saved record stays.`,`${s} hata diya. Iska save shuda record rehta he.`))},
  lvaddgo:()=>{const v=String(($('#lvadd')||{}).value||'').toUpperCase().trim();if(!/^[A-Z0-9.\-]{1,15}$/.test(v))return toast(tr('Type a symbol','Symbol likhein'));const o=lvS();o.off=o.off.filter(x=>x!==v);if(!o.syms.includes(v)&&!heldSyms().includes(v))o.syms.push(v);lvSave();renderInv();lvRunOne(v)}});
async function lvRunOne(sym){try{const R=await skHist(sym);if(R&&R.length){LV.R[sym]=R;if(lvRecord(analyse(sym,R)))lvSave();lvRes(sym);lvRedraw()}}catch(e){toast(e&&e.code==='nosym'?tr(`No history for ${sym}.`,`${sym} ki history nahi mili.`):phErr(e))}}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='lvadd'){e.preventDefault();ACT.lvaddgo()}});
/* daily: a little after start, then every 30 minutes while Jeb is open */
setTimeout(()=>{lvRun().catch(()=>{});setInterval(()=>lvRun().catch(()=>{}),1800000)},12000);
window.__jebLvl={check:lvCheck,record:lvRecord,stats:lvStats,res:lvRes,run:lvRun,due:lvDue,syms:lvSyms,open:lvOpen,LV,get S(){return lvS()}};
window.__jebLvlDocs=()=>docsOf();
