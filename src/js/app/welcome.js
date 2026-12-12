/* ---------- Welcome summary after login ---------- */
let WELC={};
function netSummary(){const b=bal();const ac=visAcc('money');const cash=ac.reduce((s,a)=>s+(b[a.id]||0),0);const pp=S.accounts.filter(a=>a.kind==='person');
  const lena=pp.reduce((s,a)=>s+Math.max(0,b[a.id]||0),0),dena=pp.reduce((s,a)=>s+Math.max(0,-(b[a.id]||0)),0);
  let inv=null;if(INV().trades.length){const c=invCalc();inv={n:c.hold.length,cost:c.holdCost,val:c.priced?c.holdVal:null,unr:c.unr,div:c.divNet,bc:c.cbOn?c.cash:0}}
  let gold=null;if(S.gold&&S.gold.items&&S.gold.items.length){const G=GOLD();gold={n:G.items.length,g:G.items.reduce((a,x)=>a+(+x.g||0),0),val:G.items.reduce((a,x)=>a+gVal(x),0)}}
  const M=curMonth(),tx=monthTx(M);const ex=tx.filter(t=>t.type==='expense').reduce((a,t)=>a+t.amount,0),inc=tx.filter(t=>t.type==='income').reduce((a,t)=>a+t.amount,0);
  let plots=null;if(S.plots&&S.plots.length){const st=S.plots.map(plotStat);plots={n:S.plots.length,total:st.reduce((a,x)=>a+x.total,0),paid:st.reduce((a,x)=>a+x.paid,0),late:st.reduce((a,x)=>a+x.late,0)}}
  const net=cash+lena-dena+(inv?(inv.val!=null?inv.val:inv.cost)+(inv.bc||0):0)+(gold?gold.val:0)+(plots?plots.paid:0);
  return{b,ac,cash,lena,dena,inv,gold,plots,M,ex,inc,net,people:pp.filter(a=>Math.abs(b[a.id]||0)>.5)}}
function welcomeSheet(){return{title:'Khush aamdeed',live:true,html:()=>{const N=netSummary();const nm=(prof().name||'').trim();const h=new Date().getHours();
  const greet=(h<12?'Subah bakhair':h<17?'Assalam o Alaikum':'Shaam bakhair')+(nm?', '+nm:'')+'!';
  const row=(k,v,c='')=>`<div class="sl"><span class="grow">${k}</span><b class="num" ${c?`style="color:var(${c})"`:''}>${v}</b></div>`;
  return `<div class="card" style="margin-top:12px;background:var(--brand);color:#fff"><div class="mont" style="font-size:20px;font-weight:700">${esc(greet)}</div><div style="opacity:.8;font-size:13px;margin-top:2px">Aap ka poora hisaab, ek nazar mein</div>
    <div style="margin-top:12px;font-size:12px;opacity:.8">Kul maal (net worth)</div><div class="mont num" style="font-size:28px;font-weight:700">${esc(fm(Math.round(N.net)))}</div></div>
   <div class="card" style="margin-top:10px"><b>${ic('wallet','mut')} Wallets · ${esc(fm(Math.round(N.cash)))}</b>${N.ac.map(a=>row(esc(a.name),esc(fm(Math.round(N.b[a.id]||0))))).join('')}</div>
   <div class="card" style="margin-top:10px"><b>${ic('cal','mut')} ${esc(monthLabel(N.M))}</b>${row('Kamai',esc(fm(Math.round(N.inc))),'--grn')}${row('Kharcha',esc(fm(Math.round(N.ex))),'--red')}${row('Bachat',esc(fm(Math.round(N.inc-N.ex),true)))}</div>
   ${N.lena||N.dena?`<div class="card" style="margin-top:10px"><b>${ic('user','mut')} Udhaar</b>${N.lena?row('Aap ko lena he',esc(fm(Math.round(N.lena))),'--grn'):''}${N.dena?row('Aap ne dena he',esc(fm(Math.round(N.dena))),'--red'):''}</div>`:''}
   ${N.inv?`<div class="card" style="margin-top:10px"><b>${ic('trend','mut')} Shares · ${N.inv.n}</b>${row('Lagat',esc(fm(Math.round(N.inv.cost))))}${N.inv.val!=null?row('Aaj ki value',esc(fm(Math.round(N.inv.val))))+row('Profit/loss',esc(fm(Math.round(N.inv.unr||0),true)),(N.inv.unr||0)>=0?'--grn':'--red'):''}${row('Dividend (tax ke baad)',esc(fm(Math.round(N.inv.div||0))))}</div>`:''}
   ${N.gold?`<div class="card" style="margin-top:10px"><b>${ic('coins','mut')} Sona</b>${row(N.gold.n+' items, '+f2(N.gold.g)+' g',esc(fm(Math.round(N.gold.val))))}</div>`:''}
   ${N.plots?`<div class="card" style="margin-top:10px"><b>${ic('house','mut')} Plots · ${N.plots.n}</b>${row('Kul qeemat',esc(fm(Math.round(N.plots.total))))}${row('De chuke',esc(fm(Math.round(N.plots.paid))),'--grn')}${row('Baqi',esc(fm(Math.round(N.plots.total-N.plots.paid))))}${N.plots.late>0?row('Late',esc(fm(Math.round(N.plots.late))),'--red'):''}</div>`:''}
   <div class="btns"><button class="btn" data-act="close">Shuru karein</button></div>`}}}
function showWelcome(){if(WELC[PID])return;WELC[PID]=1;setTimeout(()=>{if(!LOGGED)return;openSheet(welcomeSheet())},500)}
