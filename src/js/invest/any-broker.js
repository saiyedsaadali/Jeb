/* ---------- Any broker: generic contract-note reader (finds rows where qty x rate = amount) ---------- */
const GSTOP=new Set('BUY SELL SALE SOLD BOUGHT PURCHASE TOTAL GRAND RATE PRICE QTY QUANTITY VOLUME AMOUNT VALUE NET GROSS CDC PSX KSE NCCPL READY REG FUTURE SST FED WHT CVT CGT COMM COMMISSION BRK BROKERAGE PKR RS DATE TRADE SETTLEMENT CLIENT ACCOUNT CODE PAGE NO SR SNO MARKET SYMBOL SCRIP SECURITY TYPE CHARGES TAX LTD LIMITED PVT CO THE AND OF TO FOR'.split(' '));
const MON3={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
function gDate(l){let m=l.match(/(\d{1,2})[\/.\- ]([A-Za-z]{3})[A-Za-z]*[\/.\-, ]+(\d{2,4})/);if(m&&MON3[m[2].toLowerCase()]){let y=+m[3];if(y<100)y+=2000;return y+'-'+pad(MON3[m[2].toLowerCase()])+'-'+pad(+m[1])}
  m=l.match(/(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4})/);if(m){const d=parseDT(m[1]);if(d&&d[0])return d[0]}return ''}
function parseGenericCN(lines,fdate){const out=[];let ctx='',date='';const known=new Set(psxSyms());
  for(const raw of lines){const l=String(raw).replace(/\s+/g,' ').trim();if(!l)continue;const U=l.toUpperCase();
    if(!date&&/DATE/.test(U)){const d=gDate(l);if(d)date=d}
    const nums=(l.match(/-?\d[\d,]*\.?\d*/g)||[]).map(x=>+x.replace(/,/g,'')).filter(x=>isFinite(x)&&x>0);
    const side=/\b(BUY|BOUGHT|PURCHASE|PURCHASED|B)\b/.test(U)?'buy':/\b(SELL|SOLD|SALE|S)\b/.test(U)?'sell':'';
    if(nums.length<3){if(/\b(PURCHASE|BUY|BOUGHT)\b/.test(U))ctx='buy';else if(/\b(SALE|SELL|SOLD)\b/.test(U))ctx='sell';continue}
    const toks=U.replace(/[^A-Z0-9 \-]/g,' ').split(/[\s\-]+/).filter(t=>/^[A-Z][A-Z0-9]{1,9}$/.test(t)&&!GSTOP.has(t));
    const sym=toks.find(t=>known.has(t))||toks[0];if(!sym)continue;
    let hit=null;for(let i=0;i<nums.length&&!hit;i++){const q=nums[i];if(q!==Math.round(q)||q<1||q>5e7)continue;
      for(let j=0;j<nums.length&&!hit;j++){if(j===i)continue;const r=nums[j];if(r<=0||r>1e6)continue;
        for(let k=0;k<nums.length;k++){if(k===i||k===j)continue;const a=nums[k];if(a>=50&&Math.abs(q*r-a)<=Math.max(1,a*0.003)){hit={q,r,a};break}}}}
    if(!hit)continue;const type=side||ctx;if(!type)continue;const rd=gDate(l);
    out.push({type,date:rd||date||fdate||today(),sym,qty:hit.q,rate:hit.r,amount:r2(hit.a),brk:0,fed:0,cvt:0,wht:0,charges:0,tax:0,note:'Broker email'})}
  return out}
/* put contract-note trades in: update the same trade if it is already there (adds SST/WHT/CVT), else add it */
function applyContract(list){const I=INV();const used=new Set();let upd=0,add=0,same=0;
  for(const t of list){const ex=I.trades.find(x=>!used.has(x)&&x.date===t.date&&x.type===t.type&&x.sym===t.sym&&Math.abs(+x.qty-t.qty)<1e-6&&Math.abs(+x.rate-t.rate)<1e-4);
    if(ex){used.add(ex);const ch=['brk','fed','cvt','wht'].some(k=>Math.abs((+ex[k]||0)-t[k])>0.005)||ex.brk==null;
      if(ch){Object.assign(ex,{brk:t.brk,fed:t.fed,cvt:t.cvt,wht:t.wht,charges:t.charges,tax:t.tax});upd++}else same++}
    else{const n={...t,id:uid(),created:Date.now()+add};I.trades.push(n);used.add(n);add++}}
  return{upd,add,same}}
async function importContract(list,src){if(!list.length)return toast('Is file mein koi trade nahi mili');
  const tot=list.reduce((x,t)=>x+t.fed+t.cvt+t.wht,0);
  const ok=await dlg({title:'Broker contract note',msg:`${src} · ${list.length} trades`,body:`<div style="margin-top:8px">${list.map(t=>`<div class="sl"><span class="grow"><b>${esc(t.sym)}</b> ${t.type==='buy'?'Buy':'Sell'} · ${esc(dLabel(t.date))}<div class="mut" style="font-size:11.5px">BRK ${f2(t.brk)} + SST ${f2(t.fed)}${t.wht?' + WHT '+f2(t.wht):''}${t.cvt?' + CVT '+f2(t.cvt):''}</div></span><span class="mut num">${f2(t.qty)} @ ${f2(t.rate)}</span><b class="num">${f2(t.type==='buy'?t.amount+t.charges+t.tax:t.amount-t.charges-t.tax)}</b></div>`).join('')}</div><p class="mut sm" style="margin-top:8px">Jo trade pehle se hai woh dobara nahi banegi, sirf us ke charges is note se theek ho jayenge${tot?' (SST/tax '+f2(tot)+')':''}.</p>`,ok:'Save'});
  if(!ok)return;const r=applyContract(list);closeAll();if(!INVOPEN)openInv();save();toast(`${r.add} new · ${r.upd} updated${r.same?' · '+r.same+' already same':''}`)}

/* ===== KTrade account statement (PDF "Account Statement · Transactions") ===== */
const STROW=/^(\d{2}\/\d{2}\/\d{4})\s+(.+?)\s+([\d,]+\.\d{2})\s+(-?[\d,]+\.\d{2})$/;
function parseStatement(lines){const ents=[];let head=null;
  const tot={};for(let i=0;i<lines.length;i++){if(/TOTAL DEBIT/i.test(lines[i])&&/NET BALANCE/i.test(lines[i])){const m=(lines[i+1]||'').match(/(-?[\d,]+\.\d\d)\s+(-?[\d,]+\.\d\d)\s+(-?[\d,]+\.\d\d)/);if(m){tot.debit=nn(m[1]);tot.credit=nn(m[2]);tot.net=nn(m[3])}}}
  for(const raw of lines){const l=String(raw).replace(/\s+/g,' ').trim();const m=l.match(STROW);
    if(m){head={date:m[1],desc:m[2],amt:nn(m[3]),bal:nn(m[4]),more:''};ents.push(head);continue}
    if(/^(Page \d+|Date Description|Unbilled|Generated on|KTrade|Account Statement|Transactions)/i.test(l))continue;
    if(head&&l.length<160)head.more+=' '+l}
  const out=[];let debit=0,credit=0;
  for(const e of ents){const p=parseDT(e.date);const date=p?p[0]:today();const full=(e.desc+' '+e.more).replace(/\s+/g,' ').trim();
    const b=brokerLine(full,date);let t;
    if(b){t={...b,note:full.slice(0,120)};if(b.type==='buy')debit+=e.amt;else credit+=e.amt}
    else if(/raast|fund rece?ive?d|ibft|deposit/i.test(full)){t={type:'deposit',amount:e.amt,note:'Deposit: '+full.slice(0,90)};credit+=e.amt}
    else if(/profit distribution/i.test(full)){t={type:'interest',amount:e.amt,note:'Profit distribution: '+full.slice(0,90)};credit+=e.amt}
    else if(/refund/i.test(full)){t={type:'interest',amount:e.amt,note:(/cgt/i.test(full)?'CGT refund: ':'Refund: ')+full.slice(0,90)};credit+=e.amt}
    else if(/withdraw|payment to|cheque|chq|paid to client/i.test(full)){t={type:'withdraw',amount:e.amt,note:full.slice(0,90)};debit+=e.amt}
    else{const k=/cgt/i.test(full)?(/tariff/i.test(full)?'CGT tariff':'CGT'):/cdc/i.test(full)?'CDC':/sms/i.test(full)?'SMS':/nccpl/i.test(full)?'NCCPL':'Charges';t={type:'fee',amount:e.amt,note:k+': '+full.slice(0,90)};debit+=e.amt}
    out.push({sym:'',qty:0,rate:0,charges:0,tax:0,...t,date})}
  return{list:out.sort((a,b)=>a.date.localeCompare(b.date)),tot,debit:r2(debit),credit:r2(credit)}}
async function importStatement(P,src){if(!P.list.length)return toast('Is statement mein koi entry nahi mili');
  const I=INV();const have={};for(const t of I.trades){const k=invKey(t);have[k]=(have[k]||0)+1}
  const fresh=[];for(const t of P.list){const k=invKey(t);if(have[k]>0){have[k]--;continue}fresh.push(t)}
  const net=r2(P.credit-P.debit),ok=P.tot.net==null||Math.abs(net-P.tot.net)<0.02;const cnt=k=>P.list.filter(t=>t.type===k).length;
  const v=await dlg({title:'KTrade statement',msg:src,body:`<div class="card" style="margin:10px 0 0;padding:12px"><div class="sl"><span class="grow">Entries</span><b class="num">${P.list.length}</b></div><div class="sl"><span class="grow">Buy / Sell</span><b class="num">${cnt('buy')} / ${cnt('sell')}</b></div><div class="sl"><span class="grow">Deposits</span><b class="num">${cnt('deposit')}</b></div><div class="sl"><span class="grow">CDC, SMS, CGT charges</span><b class="num">${cnt('fee')}</b></div><div class="sl"><span class="grow">Profit / refunds</span><b class="num">${cnt('interest')}</b></div>
    <div class="sl tot"><span class="grow">Debit · Credit</span><b class="num">${f2(P.debit)} · ${f2(P.credit)}</b></div><div class="sl"><span class="grow">Net balance</span><b class="num ${ok?'grn':'red'}">${f2(net)} ${ok?'✓ statement se match':'≠ '+f2(P.tot.net)}</b></div></div>
    <p class="mut sm" style="margin-top:8px">${fresh.length?`<b>${fresh.length} nayi entries</b> add hongi. Jo pehle se hain woh dobara nahi banengi.`:'Sab entries pehle se Jeb mein hain. Kuch double nahi hoga.'}</p>
    ${I.trades.length?`<label class="row" style="gap:8px;margin-top:6px"><input type="checkbox" name="replace"> <span class="sm">Purana sab hata kar sirf yeh statement rakhein</span></label>`:''}`,ok:fresh.length||!I.trades.length?'Save':'OK'});
  if(!v)return;if(v.replace){I.trades=I.trades.filter(t=>['dividend','merge','bonus'].includes(t.type));fresh.length=0;fresh.push(...P.list)}
  let n=0;const base=Date.now();for(const t of fresh)I.trades.push({...t,id:uid(),created:base+(n++)});
  closeAll();if(!INVOPEN)openInv();save();toast(n?n+' entries added':'Already up to date')}

/* ===== corporate actions & sectors ===== */
const CORP=[{from:'FFBL',to:'FFC',ratio:1/4.29,date:'2024-12-27',txt:'FFBL ka FFC mein merger: har 4.29 FFBL ke badle 1 FFC'}];
const SECT={'786':'Inv. Banks','ADMM':'Textile','AGP':'Pharma','APL':'Oil Marketing','ATIL':'Insurance','ATRL':'Refinery','BFAGRO':'Food','BFMOD':'Modaraba','CHCC':'Cement','CNERGY':'Refinery','DGKC':'Cement','DOL':'Chemical','EFERT':'Fertilizer','EPQL':'Power','FFBL':'Fertilizer','FFC':'Fertilizer','FFL':'Food','GGGL':'Glass','GTYR':'Auto Parts','HINO':'Auto','HUBC':'Power','KAPCO':'Power','LPL':'Power','LUCK':'Cement','MARI':'Oil & Gas','MDTL':'Media','MLCF':'Cement','MRNS':'Sugar','MTL':'Auto','NATF':'Food','NBP':'Banks','NML':'Textile','NRL':'Refinery','OGDC':'Oil & Gas','PACE':'Property','PIAHCLA':'Transport','PIBTL':'Transport','POL':'Oil & Gas','PPL':'Oil & Gas','PSO':'Oil Marketing','QUICE':'Food','SAZEW':'Auto','SEARL':'Pharma','SEPL':'Paper','SLGL':'Transport','SYS':'Technology','TATM':'Textile','THCCL':'Cement','TRSM':'Modaraba','WAVESAPP':'Electrical','WTL':'Technology','MEBL':'Banks','HBL':'Banks','UBL':'Banks','MCB':'Banks','BAHL':'Banks','BAFL':'Banks','ENGRO':'Fertilizer'};
const sectOf=s=>(INV().sect||{})[s]||SECT[s]||'Other';
function corpHints(c){return CORP.filter(a=>c.pos[a.from]&&c.pos[a.from].qty>0&&!INV().trades.some(t=>t.type==='merge'&&t.sym===a.from&&t.sym2===a.to))}

/* ===== portfolio (like the broker tracker) ===== */
let PSUB='hold',HSUB='stocks',ASUB='perf',ALSUB='pl',HSORT='value',AYEAR=today().slice(0,4);
const pct=(v,b)=>b?(v/b*100):0,pctTxt=(v,b)=>`${v<0?'':'+'}${pct(v,b).toFixed(2)}%`;
function sumCard(c){const mv=c.holdVal,ret=c.unr+c.realized+c.divNet,day=c.day;
  return `<div class="pcard"><div class="pg2"><div><span>Total cost</span><b class="num">${f0(c.holdCost)}</b></div><div><span>Market value</span><b class="num">${c.priced?f0(mv):'—'}</b>${c.priced&&c.priced<c.hold.length?`<i>${c.hold.length-c.priced} at cost</i>`:''}</div>
    <div><span>Day's return</span>${day!=null?`<em class="${day<0?'neg':'pos'}">${day<0?'▼':'▲'} ${f0(Math.abs(day))} <small>(${pct(day,mv-day).toFixed(2)}%)</small></em>`:'<b class="num" style="opacity:.6">—</b>'}</div>
    <div><span>Total return</span>${c.priced?`<em class="${ret<0?'neg':'pos'}">${ret<0?'▼':'▲'} ${f0(Math.abs(ret))} <small>(${pct(ret,c.holdCost).toFixed(2)}%)</small></em><i>shares ${c.unr<0?'-':'+'}${f0(Math.abs(c.unr))} · sale ${c.realized<0?'-':'+'}${f0(Math.abs(c.realized))} · div +${f0(c.divNet)}</i>`:'<b class="num" style="opacity:.6">rate daalein</b>'}</div></div>
   <div class="pg3"><button data-act="isub" data-k="h" data-v="stocks"><span>Realized</span><b class="num ${c.realized<0?'neg':'pos'}">${f0(c.realized)}</b></button><button data-act="isub" data-k="p" data-v="div"><span>Dividends</span><b class="num pos">${f0(c.divNet)}</b></button><button data-act="taxinfo"><span>Tax & fees</span><b class="num neg">${f0(c.taxFees)}</b></button></div>
   <div class="prow"><button data-act="invprices">${ic('edit')} ${INV().prices._at?'Rates · '+esc(rateWhen(INV().prices)):'Aaj ke rate daalein'}</button><button data-act="invmic">${ic('mic')} Bol kar trade</button>${GM?`<button data-act="gmsync">${ic('down')} Gmail se lo</button>`:''}</div></div>`}
const seg=(k,opts,cur)=>`<div class="seg3">${opts.map(([v,l])=>`<button data-act="isub" data-k="${k}" data-v="${v}" class="${cur===v?'on':''}">${l}</button>`).join('')}</div>`;
function holdRow2(h){const r=h.unr;return `<button class="hrow" data-act="invsym" data-s="${esc(h.sym)}">${symBadge(h.sym)}<span class="grow"><b>${esc(h.sym)}</b><div class="mut sm">${f2(h.qty)} @ ${f2(h.avg)}</div></span><span class="r"><b class="num">${f0(h.value??h.cost)}</b><div class="sm ${r==null?'mut':r<0?'red':'grn'}">${r==null?'at cost':(r<0?'▼ ':'▲ ')+f0(Math.abs(r))+' · '+pct(r,h.cost).toFixed(1)+'%'}</div></span></button>`}
function portV(){const c=invCalc();if(PSUB==='mkt')return `${INV().trades.length?sumCard(c):''}${seg('p',[['hold','Holdings'],['hist','History'],['div','Dividends'],['mkt',tr('All stocks','Sab stocks')]],PSUB)}${mktV()}`;if(!INV().trades.length)return invEmpty()+`<button class="btn o" data-act="isub" data-k="p" data-v="mkt" style="margin-top:12px">${tr('See all PSX stocks','Saare PSX stocks dekhein')}</button>`;const hints=corpHints(c);
  let body='';
  if(PSUB==='hold'){const l=[...c.hold].sort((a,b)=>HSORT==='pl'?((b.unr??0)/b.cost-(a.unr??0)/a.cost):HSORT==='name'?a.sym.localeCompare(b.sym):(b.value??b.cost)-(a.value??a.cost));
    body=`<div class="row" style="margin:12px 2px 4px"><span class="grow mut sm">${c.hold.length} stocks</span>${[['value','Value'],['pl','P&L %'],['name','A–Z']].map(([k,lb])=>`<button class="chipx ${HSORT===k?'on':''}" data-act="hsort" data-v="${k}">${lb}</button>`).join('')}</div>${l.length?`<div class="hgrid">${l.map(holdRow2).join('')}</div>`:'<div class="card empty">No holdings.</div>'}`}
  else if(PSUB==='hist'){body=seg('h',[['stocks','Stocks'],['timeline','Timeline']],HSUB);
    if(HSUB==='stocks'){const all=Object.values(c.pos).filter(p=>p.bq||p.sq||p.div).sort((a,b)=>(b.qty>0)-(a.qty>0)||Math.abs(b.realized)-Math.abs(a.realized));
      body+=all.map(p=>`<button class="hrow" data-act="invsym" data-s="${esc(p.sym)}">${symBadge(p.sym)}<span class="grow"><b>${esc(p.sym)}</b> ${p.qty>0?'<span class="tagx">Held</span>':''}<div class="mut sm">${p.sq?f2(p.sq)+' sold':'Abhi koi sale nahi'}${p.div?' · div '+f0(p.div):''}</div></span><span class="r">${p.sq?`<b class="num ${p.realized<0?'red':'grn'}">${p.realized<0?'▼':'▲'} ${f0(Math.abs(p.realized))}</b>`:`<span class="mut sm">${f2(p.qty)} shares</span>`}</span></button>`).join('')}
    else body+=invTimeline()}
  else body=divV(c);
  return `${sumCard(c)}${hints.map(a=>`<div class="card row" style="margin-top:10px;background:#fff6e9;border:1px solid #f3d9a8"><span class="grow sm"><b>${esc(a.from)} → ${esc(a.to)}</b><br>${esc(a.txt)}. Aap ke ${f2(c.pos[a.from].qty)} ${esc(a.from)} = ${Math.floor(c.pos[a.from].qty*a.ratio+1e-9)} ${esc(a.to)}.</span><button class="btn" style="min-height:38px;padding:0 12px" data-act="corpadd" data-f="${esc(a.from)}">Add</button></div>`).join('')}
    ${seg('p',[['hold','Holdings'],['hist','History'],['div','Dividends'],['mkt',tr('All stocks','Sab stocks')]],PSUB)}${body}`}
function invTimeline(){const all=[...INV().trades].sort((a,b)=>b.date.localeCompare(a.date)||(b.created||0)-(a.created||0));let out='',m='';
  for(const t of all.slice(0,400)){const mm=t.date.slice(0,7);if(mm!==m){m=mm;out+=`<div class="lbl" style="margin-top:14px">${esc(monthLabel(mm))}</div>`}out+=invRow(t)}return out||'<div class="card empty">No trades.</div>'}
function divV(c){const D=INV().trades.filter(t=>t.type==='dividend').sort((a,b)=>b.date.localeCompare(a.date));const y=today().slice(0,4),y12=addDays(today(),-365);
  const sum=f=>D.filter(f).reduce((x,t)=>x+(+t.amount||0)-(+t.tax||0),0);
  return `<div class="pcard lite" style="margin-top:12px"><div class="pg3" style="border:0"><div><span>YTD</span><b class="num">${f0(sum(t=>t.date.startsWith(y)))}</b></div><div><span>Last 12 months</span><b class="num">${f0(sum(t=>t.date>=y12))}</b></div><div><span>All time</span><b class="num">${f0(c.divNet)}</b></div></div></div>
  <div class="btns" style="margin-top:10px"><button class="btn" data-act="divadd">${ic('plus')} Dividend mila</button></div>
  <p class="mut sm" style="margin:8px 2px">Dividend bank account mein aata hai, KTrade statement mein nahi. Is liye yahan khud add karein (tax ke saath). Broker cash par asar nahi hota.</p>
  ${D.map(t=>`<button class="hrow" data-act="invedit" data-id="${esc(t.id)}">${symBadge(t.sym)}<span class="grow"><b>${esc(t.sym)}</b><div class="mut sm">${esc(dLabel(t.date))}${t.tax?' · tax '+f0(t.tax):''}${t.qty?' · '+f2(t.qty)+' × '+f2(t.rate):''}</div></span><span class="r"><b class="num grn">+${f0((+t.amount||0)-(+t.tax||0))}</b><div class="mut sm">gross ${f0(t.amount)}</div></span></button>`).join('')||'<div class="card empty">Abhi koi dividend nahi.</div>'}`}

/* ===== analytics ===== */
function anaV(){const c=invCalc();if(!INV().trades.length)return invEmpty();
  const top=seg('a',[['perf','Performance'],['inc','Income'],['alloc','Allocation']],ASUB);
  if(ASUB==='inc')return top+incomeV(c);if(ASUB==='alloc')return top+allocV(c);return top+perfV(c)}
function perfV(c){const yrs=[...new Set(Object.keys(c.months).map(m=>m.slice(0,4)))].sort();if(!yrs.includes(AYEAR)&&yrs.length)AYEAR=yrs[yrs.length-1];
  const cg=c.cgt;const ms=Array.from({length:12},(_,i)=>AYEAR+'-'+String(i+1).padStart(2,'0'));
  const mv=m=>{const x=c.months[m]||{r:0,d:0};return x.r+x.d};const mx=Math.max(1,...ms.map(m=>Math.abs(mv(m))));
  const tot=c.unr+c.realized+c.divNet+c.other;
  return `<div class="card kp" style="margin-top:12px"><span>Kul profit (sab mila kar)</span><b class="num ${tot<0?'red':'grn'}">${tot<0?'-':'+'}${f0(Math.abs(tot))}</b><i>Paas parhe shares ${c.unr<0?'-':'+'}${f0(Math.abs(c.unr))} + profit booked ${c.realized<0?'-':'+'}${f0(Math.abs(c.realized))} + dividend +${f0(c.divNet)}${c.other?' + cash profit +'+f0(c.other):''}</i></div>
  <div class="g2" style="margin-top:12px"><div class="card kp"><span>Unrealized P&L</span>${c.priced?`<b class="num ${c.unr<0?'red':'grn'}">${c.unr<0?'-':'+'}${f0(Math.abs(c.unr))}</b><i>${pctTxt(c.unr,c.holdCost)} on cost</i>`:'<b class="mut">rate daalein</b>'}</div>
   <div class="card kp"><span>Realized P&L</span><b class="num ${c.realized<0?'red':'grn'}">${c.realized<0?'-':'+'}${f0(Math.abs(c.realized))}</b><i>${c.sells.length} sells · charges ke baad</i></div>
   <div class="card kp"><span>CGT kata (NCCPL)</span><b class="num red">${f0(cg.paid-cg.refund)}</b><i>Paid ${f0(cg.paid)} · refund ${f0(cg.refund)}</i></div>
   <div class="card kp"><span>Dividends</span><b class="num grn">+${f0(c.divNet)}</b><i>Tax ke baad · tax ${f0(c.divTax)}</i></div></div>
  <div class="card" style="margin-top:12px"><div class="row"><b class="mont grow">Monthly profit (sale + dividend)</b>${yrs.map(y=>`<button class="chipx ${y===AYEAR?'on':''}" data-act="ayear" data-v="${y}">${y}</button>`).join('')}</div>
   <div class="mgrid">${ms.map((m,i)=>{const r=mv(m);const a=Math.min(1,Math.abs(r)/mx);return `<button data-act="iperjump" data-k="${m}" class="${r>0?'up':r<0?'dn':'nil'}" style="--a:${(0.35+a*0.65).toFixed(2)}"><span>${MON[i].slice(0,3)}</span><b>${r?(r<0?'▼':'▲')+f0(Math.abs(r)):'—'}</b></button>`}).join('')}</div>
   <div class="mut sm" style="margin-top:8px">Har mahine bechay gaye shares ka profit/loss aur mila hua dividend. Tap karke us mahine ka poora hisaab dekhein.</div></div>`}
function incomeV(c){const D=INV().trades.filter(t=>t.type==='dividend');const y12=addDays(today(),-365);const net=t=>(+t.amount||0)-(+t.tax||0);
  const l12=D.filter(t=>t.date>=y12).reduce((x,t)=>x+net(t),0);const ms=Array.from({length:12},(_,i)=>shiftMonth(curMonth(),i-11));const by={};for(const t of D)by[t.date.slice(0,7)]=(by[t.date.slice(0,7)]||0)+net(t);const mx=Math.max(1,...ms.map(m=>by[m]||0));
  return `<div class="card" style="margin-top:12px"><span class="mut sm">Dividend income · last 12 months</span><div class="mont num grn" style="font-size:28px;font-weight:700">${f0(l12)}</div>
   <div class="g3 sm" style="margin-top:8px"><div><span class="mut">YTD</span><br><b class="num">${f0(D.filter(t=>t.date.startsWith(today().slice(0,4))).reduce((x,t)=>x+net(t),0))}</b></div><div><span class="mut">All time</span><br><b class="num">${f0(c.divNet)}</b></div><div><span class="mut">Tax kata</span><br><b class="num red">${f0(c.divTax)}</b></div></div></div>
  <div class="g2" style="margin-top:12px"><div class="card kp"><span>Yield on cost</span><b class="num">${c.holdCost?(l12/c.holdCost*100).toFixed(2):'0.00'}%</b><i>12m dividend ÷ total cost</i></div><div class="card kp"><span>Current yield</span><b class="num">${c.priced?(l12/c.holdVal*100).toFixed(2)+'%':'—'}</b><i>12m dividend ÷ market value</i></div></div>
  <div class="card" style="margin-top:12px"><b class="mont">Dividends by month</b><div class="bars jchart jz" data-jk="s">${ms.map(m=>`<div data-tip="${esc(jTipRow('var(--brand2)',monthLabel(m),f0(by[m]||0)))}"><i style="height:${(by[m]||0)/mx*100}%"></i><span>${MON[+m.slice(5)-1].slice(0,1)}</span></div>`).join('')}</div></div>
  <div class="sec"><h2>Per stock</h2>${Object.values(c.pos).filter(p=>p.div).sort((a,b)=>b.div-a.div).map(p=>`<button class="hrow" data-act="invsym" data-s="${esc(p.sym)}">${symBadge(p.sym)}<span class="grow"><b>${esc(p.sym)}</b><div class="mut sm">${p.qty&&p.cost?'Yield on cost '+(p.div/p.cost*100).toFixed(2)+'%':''}</div></span><b class="num grn">+${f0(p.div)}</b></button>`).join('')||'<div class="card empty">Dividends add karein: Portfolio → Dividends.</div>'}</div>`}
function treemap(items,W,H){const out=[];const lay=(arr,x,y,w,h)=>{if(!arr.length)return;if(arr.length===1){out.push({...arr[0],x,y,w,h});return}
    const tot=arr.reduce((s,a)=>s+a.v,0);let acc=0,k=0;while(k<arr.length-1&&acc+arr[k].v<=tot/2){acc+=arr[k].v;k++}if(k===0){acc=arr[0].v;k=1}
    const A=arr.slice(0,k),B=arr.slice(k),f=acc/tot;if(w>=h){lay(A,x,y,w*f,h);lay(B,x+w*f,y,w*(1-f),h)}else{lay(A,x,y,w,h*f);lay(B,x,y+h*f,w,h*(1-f))}};
  lay([...items].sort((a,b)=>b.v-a.v),0,0,W,H);return out}
function allocV(c){const top=seg('al',[['pl','P&L'],['weight','Weightage'],['sector','Sector']],ALSUB);const H=c.hold;const tot=H.reduce((s,h)=>s+(h.value??h.cost),0)||1;
  if(ALSUB==='weight')return top+`<div class="card" style="margin-top:12px">${[...H].sort((a,b)=>(b.value??b.cost)-(a.value??a.cost)).map(h=>{const w=(h.value??h.cost)/tot*100;return `<button class="wrow" data-act="invsym" data-s="${esc(h.sym)}"><b>${esc(h.sym)}</b><span class="wbar"><i style="width:${w}%"></i></span><span class="num">${w.toFixed(1)}%</span></button>`}).join('')}</div>`;
  if(ALSUB==='sector'){const g={};for(const h of H){const s=sectOf(h.sym);g[s]=g[s]||{v:0,c:0,n:[]};g[s].v+=h.value??h.cost;g[s].c+=h.cost;g[s].n.push(h.sym)}
    const rows=Object.entries(g).sort((a,b)=>b[1].v-a[1].v).map(([k,r],i)=>({id:k,name:k,color:BCOL[i%BCOL.length],v:r.v,n:r.n}));
    return top+`<div class="card" style="margin-top:12px"><div style="display:grid;grid-template-columns:minmax(0,130px) minmax(0,1fr);gap:14px;align-items:center">${donut(rows,tot)}<div>${rows.map(r=>`<div class="row" style="padding:4px 0"><i style="width:10px;height:10px;border-radius:50%;background:${r.color};flex:none"></i><span class="grow sm"><b>${esc(r.name)}</b> <span class="mut">${esc(r.n.join(', '))}</span></span><span class="num sm">${(r.v/tot*100).toFixed(1)}%</span></div>`).join('')}</div></div></div>`}
  const tiles=treemap(H.map(h=>({sym:h.sym,v:Math.max(1,h.value??h.cost),p:h.unr!=null?h.unr/h.cost*100:null})),100,100);
  const col=p=>p==null?'#6d5a8f':p>=0?`rgba(11,140,85,${0.55+Math.min(0.45,p/40)})`:`rgba(214,64,64,${0.55+Math.min(0.45,-p/40)})`;
  return top+`<div class="tmap">${tiles.map(t=>`<button data-act="invsym" data-s="${esc(t.sym)}" style="left:${t.x}%;top:${t.y}%;width:${t.w}%;height:${t.h}%;background:${col(t.p)}">${t.w*t.h>18?`<b>${esc(t.sym)}</b><span>${t.p==null?'':(t.p>=0?'+':'')+t.p.toFixed(1)+'%'}</span>`:''}</button>`).join('')}</div>
   ${c.priced?'':'<p class="mut sm" style="margin:8px 2px">Rang profit/loss dikhate hain jab aap aaj ke rate daalte hain. Abhi box ka size khareed ki cost ke hisaab se hai.</p>'}
   <div class="card" style="margin-top:12px;padding:6px 12px">${[...H].filter(h=>h.unr!=null).sort((a,b)=>b.unr/b.cost-a.unr/a.cost).map(h=>`<button class="wrow" data-act="invsym" data-s="${esc(h.sym)}"><b>${esc(h.sym)}</b><span class="num ${h.unr<0?'red':'grn'}" style="flex:1;text-align:center">${pctTxt(h.unr,h.cost)}</span><span class="num mut">${f0(h.unr)}</span></button>`).join('')||'<div class="mut sm" style="padding:8px 0">Rate daalne par yahan har share ka % change aayega.</div>'}</div>`}
function taxSheet(){return{title:'Tax & fees',html:()=>{const c=invCalc();const T=c.tf;return `<div class="card" style="margin-top:12px">${[['Broker commission (BRK)',T.brk],['SST / FED on commission',T.fed],['CVT + WHT on trades',T.cvt],['CDC charges',T.cdc],['SMS charges',T.sms],['CGT (NCCPL) − refunds',T.cgt],['Other charges',T.other],['Dividend tax',c.divTax]].map(([l,v])=>`<div class="sl"><span class="grow">${l}</span><b class="num">${f2(v)}</b></div>`).join('')}<div class="sl tot"><span class="grow">Total</span><b class="num red">${f2(c.taxFees)}</b></div></div><p class="mut sm" style="margin-top:8px">BRK aur SST har share ki khareed cost mein shamil hain (average cost mein) aur bechne par sale se katte hain.</p>`}}}

/* trades file import: any sheet with a header row that has symbol / qty / rate / type style columns */
const ITYPE=v=>{const x=String(v||'').toLowerCase();if(/cash profit|interest|profit dist|refund/.test(x))return 'interest';if(/div/.test(x))return 'dividend';if(/withdr|cash ?out|payout|paid out/.test(x))return 'withdraw';if(/deposit|fund|cash ?in|receiv|transfer in|payment/.test(x))return 'deposit';if(/sell|sale|sold|^s$/.test(x))return 'sell';if(/buy|purchas|bought|^b$/.test(x))return 'buy';if(/fee|charge|commission|cdc|levy/.test(x))return 'fee';return ''};
function parseInv(sheets){const out=[];let skipped=0;const find=(h,res)=>h.findIndex(c=>res.some(r=>r.test(c)));
  for(const {name,rows} of sheets){let H=null,M=null;const hint=ITYPE(name);
    for(const r of rows){if(!r||!r.some(x=>String(x??'').trim()))continue;const low=r.map(x=>String(x??'').trim().toLowerCase());
      if(!H){const m={date:find(low,[/date|day/]),type:find(low,[/^type|transaction|side|buy\/sell|nature|description|particular/]),sym:find(low,[/symbol|script|scrip|stock|share|company|ticker|security/]),qty:find(low,[/qty|quantity|shares|volume|units|no\.? of/]),rate:find(low,[/rate|price|avg/]),amount:find(low,[/amount|value|total|net/]),charges:find(low,[/commission|charge|fee|brokerage|cdc|levy/]),tax:find(low,[/tax|wht|cgt|cvt|zakat/]),brk:find(low,[/^brk$|brokerage|commission/]),fed:find(low,[/^fed\b/]),cvt:find(low,[/^cvt\b/]),wht:find(low,[/^wht\b/]),note:find(low,[/note|remark|comment/])};
        if(m.date>=0&&(m.sym>=0||m.amount>=0)&&(m.qty>=0||m.amount>=0)){H=low;M=m}continue}
      const g=k=>M[k]>=0?r[M[k]]:'';const dt=parseDT(g('date'));if(!dt){skipped++;continue}
      const num=v=>{const n=parseFloat(String(v??'').replace(/[^\d.\-]/g,''));return isFinite(n)?n:0};
      {const bl=r.map(x=>String(x??'')).find(x=>BRKRE.test(x)&&/\b(BUY|SELL)\b/.test(x));if(bl){const b=brokerLine(bl,dt[0]);if(b){out.push({id:uid(),created:Date.now()+out.length,...b});continue}}}
      let type=ITYPE(g('type'))||hint;let qty=Math.abs(num(g('qty'))),rate=Math.abs(num(g('rate'))),amount=num(g('amount'));
      if(!type){if(qty&&amount<0)type='buy';else if(qty&&amount>0)type='sell';else if(amount>0)type='deposit';else if(amount<0)type='withdraw'}
      if(!type||(!qty&&!amount)){skipped++;continue}
      amount=Math.abs(amount)||Math.round(qty*rate*100)/100;if(!rate&&qty&&amount)rate=Math.round(amount/qty*10000)/10000;
      out.push({id:uid(),created:Date.now()+out.length,type,date:dt[0],sym:String(g('sym')||'').trim().toUpperCase(),qty,rate,amount,charges:Math.abs(num(g('charges'))),tax:Math.abs(num(g('tax'))),note:String(g('note')||'').trim()});{const o=out[out.length-1];if((M.brk>=0||M.fed>=0)&&(o.type==='buy'||o.type==='sell')){o.brk=Math.abs(num(g('brk')));o.fed=Math.abs(num(g('fed')));o.cvt=Math.abs(num(g('cvt')));o.wht=Math.abs(num(g('wht')));o.charges=r2(o.brk+o.fed);o.tax=r2(o.cvt+o.wht)}}}}
  return{list:out,skipped}}
/* KTrade/broker statement line: "NONS BUY 330 @ 88.9000 BRK = 44.02, CVT = .00, WHT = .00, FED = 6.60" */
const BRKRE=/(?<![\w\/])([A-Z0-9][A-Z0-9.\-]{0,11})\s+(BUY|SELL)\s+([\d,]+(?:\.\d+)?)\s*@\s*([\d,]*\.?\d+)(?:\s+BRK\s*=\s*([\d,]*\.?\d*))?(?:\s*,?\s*CVT\s*=\s*([\d,]*\.?\d*))?(?:\s*,?\s*WHT\s*=\s*([\d,]*\.?\d*))?(?:\s*,?\s*FED\s*=\s*([\d,]*\.?\d*))?/i;
const r2=x=>Math.round(x*100)/100,nn=x=>{const n=parseFloat(String(x||'').replace(/,/g,''));return isFinite(n)?n:0};
function brokerLine(line,date){const m=String(line).match(BRKRE);if(!m)return null;const qty=nn(m[3]),rate=nn(m[4]),brk=nn(m[5]),cvt=nn(m[6]),wht=nn(m[7]),fed=nn(m[8]);
  let d=date;if(!d){const dm=String(line).slice(0,m.index).match(/(\d{4}-\d\d-\d\d|\d{1,2}[-\/.][A-Za-z]{3}[-\/.]\d{2,4}|\d{1,2}[-\/.]\d{1,2}[-\/.]\d{2,4})/);const p=dm&&parseDT(dm[1]);d=p?p[0]:today()}
  return{type:m[2].toLowerCase(),date:d,sym:m[1].toUpperCase(),qty,rate,amount:r2(qty*rate),brk,fed,cvt,wht,charges:r2(brk+fed),tax:r2(cvt+wht),note:m[0].trim().slice(0,120)}}
const chgTxt=t=>t.brk!=null||t.fed!=null?`BRK ${f2(+t.brk||0)} + SST ${f2(+t.fed||0)}${+t.cvt?' + CVT '+f2(+t.cvt):''}${+t.wht?' + WHT '+f2(+t.wht):''}`:(+t.charges||+t.tax?'charges '+f2((+t.charges||0)+(+t.tax||0)):'');
const invKey=t=>[t.date,t.type,t.sym,+t.qty,+t.rate,Math.round(+t.amount)].join('|');
function invCSV(){const q=v=>{const x=String(v??'');return /[",\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x};
  const rows=[['Date','Type','Symbol','Quantity','Rate','Amount','Charges','Tax','BRK','FED','CVT','WHT','Note']];for(const t of [...INV().trades].sort((a,b)=>a.date.localeCompare(b.date)||(a.created||0)-(b.created||0)))rows.push([t.date,INVT[t.type],t.sym,t.qty||'',t.rate||'',t.amount,t.charges||'',t.tax||'',t.brk??'',t.fed??'',t.cvt??'',t.wht??'',t.note]);
  return '﻿'+rows.map(r=>r.map(q).join(',')).join('\n')}

