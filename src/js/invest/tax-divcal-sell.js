/* ---------- Invest: filer tax, dividend calendar, sell preview ---------- */
const ITX=()=>{const I=INV();if(!I.tax)I.tax={filer:true,cgtF:15,cgtN:30,divF:15,divN:30};return I.tax};
const cgtRate=()=>{const T=ITX();return (T.filer?+T.cgtF:+T.cgtN)/100};
const divRate=()=>{const T=ITX();return (T.filer?+T.divF:+T.divN)/100};
const filerSeg=()=>{const T=ITX();return `<div class="fseg" style="margin-top:10px"><button data-act="ifiler" data-v="1" class="${T.filer?'on':''}">Filer (ATL)</button><button data-act="ifiler" data-v="0" class="${T.filer?'':'on'}">Non-filer</button></div>`};
function divCalendar(c){const D=INV().trades.filter(t=>t.type==='dividend');const from=addDays(today(),-380),to=addDays(today(),365);const out=[];
  for(const h of c.hold){const L=D.filter(t=>t.sym===h.sym&&t.date>=from).sort((a,b)=>a.date.localeCompare(b.date));
    for(const t of L){let d=addDays(t.date,365);if(d<=today())d=addDays(d,365);if(d>to)continue;const dps=+t.rate||((+t.qty)?(+t.amount||0)/(+t.qty):0);
      const gross=dps?dps*h.qty:+t.amount||0;out.push({sym:h.sym,date:d,gross,net:gross*(1-divRate()),dps,last:t.date})}}
  out.sort((a,b)=>a.date.localeCompare(b.date));return out}
function divCalHtml(c){const L=divCalendar(c);const T=ITX();const sum=L.reduce((a,x)=>a+x.gross,0);
  return `<div class="dh">${tr('Upcoming dividends (estimate)','Aane wale dividends (andaza)')}</div>${filerSeg()}
  ${L.length?`<div class="card" style="margin-top:8px"><div class="row"><span class="grow">${tr('Next 12 months (after tax)','Agle 12 mahine (tax ke baad)')}</span><b class="num grn">${f0(sum*(1-divRate()))}</b></div><div class="mut sm">Tax ${Math.round(divRate()*100)}% = ${f0(sum*divRate())}${T.filer?'':' · '+tr('as a filer you would save ','filer hote to ')+f0(sum*(+T.divN-+T.divF)/100)+tr('',' bachte')}</div></div>
   ${L.map(x=>`<div class="hrow">${symBadge(x.sym)}<span class="grow"><b>${esc(x.sym)}</b><div class="mut sm">${tr('around ','')}${esc(monthLabel(x.date.slice(0,7)))}${tr('',' ke qareeb')} · ${tr('last time','pichli baar')} ${esc(dLong(x.last))}${x.dps?' · '+f2(x.dps)+'/share':''}</div></span><span class="r"><b class="num grn">+${f0(x.net)}</b><div class="mut sm">gross ${f0(x.gross)}</div></span></div>`).join('')}`:`<div class="card empty" style="margin-top:8px">${tr('Shares that paid a dividend in the last year will show an estimate here.','Jin shares ka pichle saal dividend aaya, un ka andaza yahan aayega.')}</div>`}
  <p class="mut sm" style="margin:6px 2px 10px">${tr("Estimated from last year's dividends and the shares you hold today. The company's announcement is what counts.",'Pichle saal ke dividend aur aaj ki shares ki ginti se andaza. Company ka elaan asal hota he.')}</p><div class="dh">${tr('Dividends received','Mile hue dividends')}</div>`}
function sellCalcHtml(p){const pr=+INV().prices[p.sym]||'';if(!(p.qty>0))return '';
  const S2=(p.steps||[]).filter(s=>s.t.type==='sell');const g=S2.reduce((a,s)=>a+(+s.t.amount||0),0),ch=S2.reduce((a,s)=>a+(+s.t.charges||0)+(+s.t.tax||0),0);const def=g>0?Math.round(ch/g*10000)/100:0.2;
  return `<div class="sec"><h2>${tr('Before you sell · real profit','Bechne se pehle · asal munafa')}</h2><div class="card" id="sellc" data-avg="${p.cost/p.qty}" data-max="${p.qty}">
   <div class="row" style="gap:8px"><label class="field grow"><span>Qty</span><input class="inp" name="q" inputmode="decimal" value="${f2(p.qty).replace(/,/g,'')}"></label><label class="field grow"><span>Rate</span><input class="inp" name="r" inputmode="decimal" value="${pr}"></label><label class="field" style="width:26%"><span>Charges %</span><input class="inp" name="c" inputmode="decimal" value="${def}"></label></div>
   ${filerSeg()}<div id="sello" style="margin-top:10px"></div></div></div>`}
function sellCalcWire(el){const b=el.querySelector('#sellc');if(!b)return;const avg=+b.dataset.avg,max=+b.dataset.max;
  const run=()=>{const q=Math.min(max,calc(b.querySelector('[name=q]').value)||0),r=calc(b.querySelector('[name=r]').value)||0,cp=calc(b.querySelector('[name=c]').value)||0;const o=b.querySelector('#sello');
    if(!(q>0&&r>0)){o.innerHTML=`<div class="mut sm">${tr('Enter quantity and rate.','Qty aur rate likhein.')}</div>`;return}
    const gross=q*r,chg=gross*cp/100,cost=q*avg,pre=gross-chg-cost,cgt=pre>0?pre*cgtRate():0,net=gross-chg-cgt,np=pre-cgt;
    const row=(l,v,c='')=>`<div class="row" style="margin-top:3px"><span class="grow">${l}</span><b class="num ${c}">${v}</b></div>`;
    o.innerHTML=row(tr('Sale','Sale'),f0(gross))+row(tr('Charges (estimate)','Charges (andaza)'),'− '+f0(chg))+row(tr('Cost','Lagat')+' (avg '+f2(avg)+')','− '+f0(cost))+row(tr('Profit before tax','Munafa tax se pehle'),(pre<0?'-':'')+f0(Math.abs(pre)),pre<0?'red':'')+row('CGT '+Math.round(cgtRate()*100)+'% '+tr('(NCCPL deducts)','(NCCPL katega)'),'− '+f0(cgt))
      +`<div class="row" style="margin-top:8px;border-top:1px solid var(--line);padding-top:8px"><span class="grow"><b>${tr('Real profit','Asal munafa')}</b></span><b class="num ${np<0?'red':'grn'}">${np<0?'-':'+'}${f0(Math.abs(np))}</b></div>`+row(tr('You will get','Haath mein aayega'),f0(net))+`<div class="mut sm" style="margin-top:6px">${tr("Estimate: charges come from your past sales; NCCPL works out CGT on the whole year's gains and losses.",'Andaza: charges pichli sales se; CGT poore saal ke nafa-nuqsan par NCCPL hisaab karta he.')}</div>`};
  b.addEventListener('input',run);run()}

