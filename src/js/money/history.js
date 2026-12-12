/* ---------- history ---------- */
let HF={};
function histSheet(f){HF={type:'',m:'',q:'',cat:'',event:'',cats:[],from:'',to:'',rl:'',...f};
  return{title:'History',live:true,html:()=>{
    const q=HF.q.toLowerCase();
    const list=S.txs.filter(t=>(!HF.type||t.type===HF.type)&&(!HF.m||t.date.startsWith(HF.m))&&(!HF.cat||t.cat===HF.cat)&&(!HF.cats.length||HF.cats.includes(t.cat))&&(!HF.from||t.date>=HF.from)&&(!HF.to||t.date<=HF.to)&&(!HF.event||t.event===HF.event)&&(!q||[txInfo(t).title,txInfo(t).sub,t.desc,(t.tags||[]).join(' '),t.loc,String(t.amount)].join(' ').toLowerCase().includes(q))).sort(sortTx);
    const tot=list.reduce((x,t)=>x+t.amount*txInfo(t).sign,0);let last='';
    return `<div class="row" style="margin-top:14px;gap:10px"><div style="position:relative;flex:1"><input class="inp" style="padding-left:42px" placeholder="Search name, note, amount" value="${esc(HF.q)}" data-hq="1"><span style="position:absolute;left:12px;top:13px" class="mut">${ic('search')}</span></div></div>
     <div class="chips" style="margin-top:12px">${[['','All'],['expense','Expense'],['income','Income'],['transfer','Transfer'],['person','Person']].map(([v,l])=>`<button data-act="hf" data-k="type" data-v="${v}" class="${HF.type===v?'on':''}">${l}</button>`).join('')}</div>
     <div class="chips" data-swipe="month" data-swipe-rev="1" style="margin-top:8px"><button data-act="hf" data-k="m" data-v="" class="${!HF.m?'on':''}">All time</button>${[0,-1,-2,-3,-4,-5].map(n=>shiftMonth(curMonth(),n)).concat(HF.m&&!([0,-1,-2,-3,-4,-5].map(n=>shiftMonth(curMonth(),n)).includes(HF.m))?[HF.m]:[]).map(x=>`<button data-act="hf" data-k="m" data-v="${x}" class="${HF.m===x?'on':''}">${monthLabel(x)}</button>`).join('')}</div>
     ${HF.cat?`<div class="chips" style="margin-top:8px"><button class="on" data-act="hf" data-k="cat" data-v="">${esc((cat('expense',HF.cat)||cat('income',HF.cat))?.name||'')} ✕</button></div>`:''}
     ${HF.cats.length||HF.from||HF.to?`<div class="chips" style="margin-top:8px">${HF.from||HF.to?`<button class="on" data-act="hfr">${esc(HF.rl||((HF.from?dLabel(HF.from):'')+' – '+(HF.to?dLabel(HF.to):'')))} ✕</button>`:''}${HF.cats.map(id=>`<button class="on" data-act="hfc" data-v="${esc(id)}">${esc((cat('expense',id)||cat('income',id))?.name||'')} ✕</button>`).join('')}</div>`:''}
     ${HF.event?`<div class="chips" style="margin-top:8px"><button class="on" data-act="hf" data-k="event" data-v="">${esc((S.events||[]).find(e=>e.id===HF.event)?.name||'Event')} ✕</button></div>`:''}
     <div class="mut sm" style="margin-top:12px">${list.length} transactions${HF.type==='expense'||HF.type==='income'||HF.cat||HF.cats.length||HF.event?` · total <b class="num">${fm(Math.abs(tot))}</b>`:''}</div>
     ${list.slice(0,400).map(t=>{const h=t.date!==last?`<div class="dh">${esc(dLabel(t.date))}</div>`:'';last=t.date;return h+txRow(t)}).join('')||'<div class="card empty" style="margin-top:12px">Nothing found.</div>'}`}}}

