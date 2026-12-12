/* ---------- views ---------- */
function monthsBar(){
  const first=S.txs.reduce((m,t)=>t.date<m?t.date:m,today()).slice(0,7);
  let start=shiftMonth(curMonth(),-3);if(first<start)start=first;const end=shiftMonth(curMonth(),1);
  const ms=[];for(let x=start;x<=end&&ms.length<240;x=shiftMonth(x,1))ms.push(x);
  if(!ms.includes(M))ms.push(M);ms.sort();
  return `<div class="mstrip" id="mstrip">${ms.map(x=>`<button data-act="month" data-m="${x}" class="${x===M?'on':''}">${monthLabel(x)}</button>`).join('')}</div><label class="calpick" aria-label="Pick month">${ic('cal')}<input type="month" value="${M}" data-chg="month"></label>`}

function homeV(){
  const b=bal();const all=Object.values(b).reduce((x,y)=>x+y,0);
  const money=visAcc('money').reduce((x,a)=>x+(b[a.id]||0),0);
  const owed=S.accounts.filter(a=>a.kind==='person').reduce((x,a)=>x+Math.max(0,b[a.id]||0),0);
  const owe=S.accounts.filter(a=>a.kind==='person').reduce((x,a)=>x+Math.min(0,b[a.id]||0),0);
  const cm=monthTx(curMonth());const inc=cm.filter(t=>t.type==='income').reduce((x,t)=>x+t.amount,0),exp=cm.filter(t=>t.type==='expense').reduce((x,t)=>x+t.amount,0);
  const bud=Object.entries(S.budgets||{}).filter(([k,v])=>v>0&&cat('expense',k));
  const spent=id=>cm.filter(t=>t.type==='expense'&&t.cat===id).reduce((x,t)=>x+t.amount,0);
  const allT=[...S.txs].sort(sortTx);const rec=allT.slice(0,LIM.home);
  const upcoming=(S.rec||[]).slice().sort((a,b)=>a.next.localeCompare(b.next)).slice(0,3);
  return `${backupDue()?`<div class="card row" style="margin:0 0 12px;border:1.5px solid var(--brand2)"><span class="av" style="background:var(--brand2);color:#fff">${ic('cloud')}</span><span class="grow"><b>Hafte ka backup</b><div class="mut sm">${S.settings.lastBackup?'Pichla backup '+Math.floor((Date.now()-S.settings.lastBackup)/864e5)+' din pehle':'Abhi tak backup nahi'} · 1 tap, phir Mail ya Files chunein</div></span><button class="btn s" data-act="wbackup">Backup</button></div>`:''}<div class="accs" id="accs"><button class="card acard all" data-act="hist" data-m=""><div class="row"><span class="av">${ic('money')}</span><span class="nm">Kul maal${prof().name?' · '+esc(prof().name):''}</span></div><div class="lb">Aaj tak ka balance</div><div class="big num">${fm(all)}</div>
   <div class="sm mut" style="margin-top:4px;font-size:11px;line-height:1.4">Haath aur bank mein <b class="num">${fmn(money)}</b><br>Logon pe udhaar <b class="num">${fmn(owed)}</b>${owe<0?`<br>Aap pe udhaar <b class="num">${fmn(-owe)}</b>`:''}</div></button>${accCards(b)}<button class="card acard add" data-act="addacc"><span>${ic('plus')}<br>New<br>wallet</span></button></div>
  <div class="qrow" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px"><button class="card row" data-act="voice" style="text-align:start;gap:10px;padding:12px;background:var(--brand2);color:#fff"><span class="av" style="width:36px;height:36px;background:rgba(255,255,255,.2);color:#fff">${ic('mic')}</span><b class="mont grow" style="font-size:14.5px;line-height:1.25">Bol kar entry karein</b></button><button class="card row" data-act="chat" style="text-align:start;gap:10px;padding:12px;margin-top:0"><span class="av" style="width:36px;height:36px;background:var(--soft2);color:var(--brand2)">${ic('chat')}</span><b class="mont grow" style="font-size:14.5px;line-height:1.25">Jeb se poochein</b></button></div>
  <div class="card ie" style="margin-top:16px"><button data-act="hist" data-type="income" data-m="${curMonth()}"><span><b class="num">${fm(inc)}</b><span class="mut">Income · ${monthLabel(curMonth())}</span></span>${ic('next','mut')}</button><button data-act="hist" data-type="expense" data-m="${curMonth()}"><span><b class="num">${fm(exp)}</b><span class="mut">Expense</span></span>${ic('next','mut')}</button></div>
  ${plHomeCard()}
  ${bud.length?`<div class="sec"><h2>Budgets this month</h2><div class="card">${bud.map(([k,v])=>{const s=spent(k),p=Math.min(100,s/v*100);return `<div style="margin:6px 0 14px"><div class="row sm"><span class="grow">${esc(cat('expense',k).name)}</span><span class="num ${s>v?'red':'mut'}">${fmn(s)} / ${fmn(v)}</span></div><div class="prog" style="margin-top:6px"><i class="${s>v?'over':''}" style="width:${p}%"></i></div></div>`}).join('')}</div></div>`:''}
  ${upcoming.length?`<div class="sec"><h2>Coming up</h2><div class="list">${upcoming.map(r=>{const i=txInfo(r.tpl);return `<div class="li"><span class="av">${ic('repeat')}</span><span class="grow"><div class="t">${esc(i.title)}</div><div class="s">${esc(r.freq)} · next ${esc(dLabel(r.next))}</div></span><span class="num">${fm(r.tpl.amount)}</span></div>`}).join('')}</div></div>`:''}
  <div class="sec"><h2>Taaza entries</h2>${rec.length?rec.map(txRow).join('')+moreBtn('home',LIM.home,allT.length):`<div class="card empty">Abhi koi entry nahi. <b>+</b> daba kar add karein.</div>`}</div>`}

function accCards(b){return visAcc().map(a=>{const v=b[a.id]||0;let lb,amt;
    if(a.kind==='person'){lb=v>0?esc(a.name)+' owes you':v<0?'You owe '+esc(a.name):'All settled';amt=`<div class="big num">${fm(Math.abs(v))}</div>`}
    else{lb='Balance';amt=`<div class="big num ${v<0?'red':''}">${fm(v)}</div>`}
    return `<button class="card acard" data-act="account" data-id="${esc(a.id)}"><div class="row">${accAv(a)}<span class="nm">${esc(a.name)}</span></div><div class="lb">${lb}</div>${amt}</button>`}).join('')}
let LIM={home:30,money:60};
const moreBtn=(k,n,total)=>total>n?`<button class="btn o" style="margin-top:12px" data-act="more" data-k="${k}">Show more (${total-n} left)</button>`:'';
function moneyV(){
  const b=bal(monthEnd(M));const all=Object.values(b).reduce((x,y)=>x+y,0);
  const cards=accCards(b);
  const mt=monthTx(M);const inc=mt.filter(t=>t.type==='income').reduce((x,t)=>x+t.amount,0),exp=mt.filter(t=>t.type==='expense').reduce((x,t)=>x+t.amount,0);
  const allM=[...mt].sort(sortTx);const rec=allM.slice(0,LIM.money);
  return `<div class="accs" id="accs"><button class="card acard add" data-act="addacc"><span>${ic('plus')}<br>New<br>wallet</span></button><button class="card acard all" data-act="hist" data-m=""><div class="row"><span class="av">${ic('money')}</span><span class="nm">Kul maal</span></div><div class="lb">Balance</div><div class="big num">${fm(all)}</div></button>${cards}</div>
  <div class="quick"><button data-act="budget"><span class="av">${ic('budget')}</span>Limits</button><button data-act="events"><span class="av">${ic('cal')}</span>Occasions</button><button data-act="hist" data-m=""><span class="av">${ic('hist')}</span>Ledger</button><button data-act="atm"><span class="av">${ic('atm')}</span>Cash out</button><button data-act="tab" data-t="savings"><span class="av">${ic('pig')}</span>Goals</button></div>
  <div class="card ie"><button data-act="hist" data-type="income" data-m="${M}"><span><b class="num">${fm(inc)}</b><span class="mut">Income</span></span>${ic('next','mut')}</button><button data-act="hist" data-type="expense" data-m="${M}"><span><b class="num">${fm(exp)}</b><span class="mut">Expense</span></span>${ic('next','mut')}</button></div>
  <div class="sec"><h2>Entries · ${allM.length}</h2>${rec.length?rec.map(txRow).join('')+moreBtn('money',LIM.money,allM.length):`<div class="card empty">Nothing in ${monthLabel(M)} yet.</div>`}</div>`}

function donut(rows,total){return jDonut(rows,total)}
function catBlock(type,mt,label){
  const list=mt.filter(t=>t.type===type);const tot=list.reduce((x,t)=>x+t.amount,0);
  const g={};for(const t of list)g[t.cat]=(g[t.cat]||0)+t.amount;
  const rows=Object.entries(g).map(([k,v])=>{const c=cat(type,k);return{id:k,name:c?.name||'Other',color:c?.color||'#9e9e9e',v}}).sort((a,b)=>b.v-a.v);
  return `<div class="card"><div class="mut mont" style="font-weight:600">${label}</div><div class="mont num" style="font-size:22px;font-weight:700;margin-top:2px">${fm(tot)}</div>
   ${rows.length?`<div style="display:grid;grid-template-columns:minmax(0,150px) minmax(0,1fr);gap:18px;align-items:center;margin-top:14px">${donut(rows,tot)}<div class="lgd">${rows.map(r=>`<button class="row" style="align-items:flex-start;margin:0;padding:6px 0;width:100%;text-align:start" data-act="hist" data-type="${type}" data-m="${M}" data-cat="${esc(r.id)}"><i style="width:12px;height:12px;border-radius:50%;background:${esc(r.color)};margin-top:6px;flex:none"></i><span><div>${esc(r.name)}</div><div class="mut sm num">${fm(r.v)} · ${Math.round(r.v/tot*100)}%</div></span></button>`).join('')}</div></div>${rows.length>4?`<div class="mut sm" style="text-align:end;margin-top:2px">${rows.length} categories · scroll the list</div>`:''}
   <button class="btn" style="margin-top:16px" data-act="catdetails" data-type="${type}">See breakdown</button>`:`<div class="empty">No ${label.toLowerCase()} this month.</div>`}</div>`}
function insightsV(){
  const mt=monthTx(M);const inc=mt.filter(t=>t.type==='income').reduce((x,t)=>x+t.amount,0),exp=mt.filter(t=>t.type==='expense').reduce((x,t)=>x+t.amount,0);
  const mx=Math.max(inc,exp,1);const net=inc-exp;
  return `<div class="card"><div class="mut mont" style="font-weight:600">In vs Out</div>
   <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:end;margin-top:16px">
    <div class="jchart jz" data-jk="s" style="display:flex;gap:26px;align-items:flex-end;height:calc(170px*var(--jz,1));border-bottom:1px solid var(--line);padding:0 10px">${[[tr('Income','Kamai'),inc,'var(--ch1)'],[tr('Expense','Kharcha'),exp,'var(--brand2)']].map(([n,v,c])=>`<div style="flex:1;display:grid;justify-items:center;align-content:end;height:100%" data-tip="${esc(jTipRow(c,n+' · '+monthLabel(M),fm(v)))}"><i style="width:22px;border-radius:4px 4px 0 0;background:${c};height:max(2px,calc(${(v/mx*150).toFixed(1)}px*var(--jz,1)))"></i></div>`).join('')}</div>
    <div><div class="row" style="margin:8px 0"><i style="width:12px;height:12px;border-radius:50%;background:var(--ch1);flex:none"></i><span>Income<div class="num mont" style="font-weight:600">${fm(inc)}</div></span></div><div class="row" style="margin:8px 0"><i style="width:12px;height:12px;border-radius:50%;background:var(--brand2);flex:none"></i><span>Expense<div class="num mont" style="font-weight:600">${fm(exp)}</div></span></div><div class="sm ${net<0?'red':'grn'}" style="margin-top:10px">${net<0?'Kamai se zyada kharch':'Saved'} <b class="num">${fm(Math.abs(net))}</b></div></div>
   </div><div style="display:flex;gap:26px;padding:6px 10px 0;max-width:50%;font-size:12px" class="mut"><span style="flex:1;text-align:center">INCOME</span><span style="flex:1;text-align:center">EXPENSE</span></div></div>
  ${catBlock('expense',mt,'Spending')}${catBlock('income',mt,'Earnings')}`}

const goalSaved=g=>g.acc&&acc(g.acc)?Math.max(0,bal()[g.acc]||0):(+g.saved||0);
const goalDone=g=>!!g.done||goalSaved(g)>=g.target;
function savingsV(){
  const list=(S.goals||[]).filter(g=>SAVTAB==='run'?!goalDone(g):goalDone(g));
  const saved=list.reduce((x,g)=>x+goalSaved(g),0),tgt=list.reduce((x,g)=>x+(+g.target||0),0);
  return `<div class="card"><h2 style="font-size:18px">All goals</h2><div class="mont" style="font-size:18px;margin-top:14px"><b class="grn num">${fm(saved)}</b> <span class="num">/${fmn(tgt)}</span></div><div class="mut" style="margin-top:4px">Left: <b class="num" style="color:var(--ink)">${fm(Math.max(0,tgt-saved))}</b></div><div class="prog" style="margin-top:18px"><i style="width:${tgt?Math.min(100,saved/tgt*100):0}%"></i></div></div>
  <button class="card plmini" data-act="planner" style="margin-top:14px"><span class="plic"><svg class="ic"><use href="#i-moon"/></svg></span><span class="grow" style="min-width:0"><b>${tr('Yearly events','Saal ke events')}</b><div class="mut sm">${tr('Ramzan, Eid, Bakra Eid and your own: what you need and when','Ramzan, Eid, Bakra Eid aur apne events: kab aur kitna chahiye')}</div></span><svg class="ic mut"><use href="#i-next"/></svg></button>
  <div class="row" style="margin:26px 2px 12px"><h2 class="grow" style="font-size:19px">My goals</h2><button class="btn s" data-act="goal">${ic('plus')} New goal</button></div>
  ${list.length?list.map(g=>{const s=goalSaved(g),p=g.target?s/g.target*100:0;return `<div class="card" style="margin-top:14px"><div class="row"><span class="av" style="width:50px;height:50px;background:var(--card);box-shadow:var(--sh)">${ic(g.icon||'house')}</span><span class="grow"><div class="mont" style="font-size:16px;font-weight:700">${esc(g.name)}</div><div class="mut">Target: ${g.date?esc(dLong(g.date)):'—'}</div>${g.acc?`<div class="mut sm">Linked to ${esc(accName(g.acc))}</div>`:''}</span><button class="icb" data-act="goalmenu" data-id="${esc(g.id)}" aria-label="Goal options">${ic('dots')}</button></div>
   <div class="row" style="margin-top:16px;flex-wrap:wrap;gap:4px 10px"><span class="grow mont"><b class="num">Saved: ${fm(s)}</b> <span class="mut num">/${fmn(g.target)}</span></span><b class="grn mont num">${p.toFixed(2)}%</b></div><div class="prog" style="margin-top:12px"><i style="width:${Math.min(100,p)}%"></i></div></div>`}).join(''):`<div class="card empty">${SAVTAB==='run'?'Abhi koi goal nahi chal raha. CREATE NEW daba kar shuru karein.':'Abhi koi goal poora nahi hua.'}</div>`}`}

function render(){
  const T={home:'Jeb',money:'Wallets',insights:'Reports',savings:'Goals',invest:'Invest'};
  $('#ttl').textContent=T[TAB];
  document.querySelectorAll('.nav [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===TAB));
  const mb=$('#months');
  if(TAB==='money'||TAB==='insights'){mb.innerHTML=monthsBar();const on=mb.querySelector('.on'),st=mb.querySelector('#mstrip');if(on&&st)st.scrollLeft=on.offsetLeft-st.offsetLeft-(st.clientWidth-on.offsetWidth)/2;if(window.scrollX)window.scrollTo(0,window.scrollY)}
  else if(TAB==='savings')mb.innerHTML=`<div class="tabs2" style="flex:1"><button data-act="savtab" data-t="run" class="${SAVTAB==='run'?'on':''}">In progress</button><button data-act="savtab" data-t="done" class="${SAVTAB==='done'?'on':''}">Reached</button></div>`;
  else mb.innerHTML='';
  const v=$('#view');const keep=v.querySelector('#accs')?.scrollLeft;
  if(TAB==='invest')TAB='home';v.dataset.tab=TAB;if(TAB==='home')tipCtx('home');v.innerHTML=TAB==='home'?homeV():TAB==='insights'?insightsV():TAB==='savings'?savingsV():moneyV();
  const a=v.querySelector('#accs');if(a&&keep)a.scrollLeft=keep;renderGold();renderPlot()}

