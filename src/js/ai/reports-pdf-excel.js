/* ---------- Reports: PDF / Excel from chat ---------- */
let JSP=null;
function loadJsPDF(){if(window.jspdf&&window.jspdf.jsPDF&&window.jspdf.jsPDF.API.autoTable)return Promise.resolve(window.jspdf.jsPDF);if(JSP)return JSP;
  const add=src=>new Promise((res,rej)=>{const sc=document.createElement('script');sc.src=src;sc.onload=res;sc.onerror=rej;document.head.appendChild(sc)});
  JSP=add('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js').then(()=>add('https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js')).then(()=>window.jspdf.jsPDF).catch(e=>{JSP=null;throw e});return JSP}
function repSpec(q){const dash=/ (dashboard|summary|summery|sammary|net worth|sab kuch|poora hisaab|pura hisaab|overview) /.test(q);
  const fmt=/ (excel|xlsx|xls|sheet|spreadsheet|csv) /.test(q)?'xlsx':'pdf';
  const T=/ (kamai|kamaai|income|salary|aamdani|amdani) /.test(q)&&!/ (kharch|kharcha|kharche|expense)/.test(q)?'income':/ (kharch|kharcha|kharche|kharchay|expense|expenses) /.test(q)&&!/ (kamai|income)/.test(q)?'expense':'all';
  const cs=T==='all'?[...chCats(q,'expense'),...chCats(q,'income')]:chCats(q,T);
  let from='',to='',lbl='';const ds=chDates(q);
  if(ds.length>=2){[from,to]=[ds[0],ds[1]].sort();lbl=dLabel(from)+' se '+dLabel(to)}
  else{const mi=chMonIn(q);if(mi.length>=2){const a=[mi[0],mi[1]].sort();from=a[0]+'-01';to=a[1]+'-31';lbl=monthLabel(a[0])+' se '+monthLabel(a[1])}
    else if(mi.length===1&&!/ (saal|year|sal) /.test(q)){from=mi[0]+'-01';to=mi[0]+'-31';lbl=monthLabel(mi[0])}
    else if(ds.length===1){from=to=ds[0];lbl=dLabel(ds[0])}
    else if(/ (is mahine|this month|current month) /.test(q)||(!/ (saal|year|sal|20\d\d|mahine|months?|sab|saara|sara|all|shuru|poor|pur) /.test(q)&&!dash)){const M=chMonth(q);from=M+'-01';to=M+'-31';lbl=monthLabel(M)}
    else if(/ (sab|saara|sara|all|shuru|poora|pura|poori|puri) /.test(q)&&!/ (saal|year) /.test(q)){lbl='Shuru se ab tak'}
    else{const P=chPer(q);if(P.ms.length){from=P.ms[0]+'-01';to=P.ms[P.ms.length-1]+'-31';lbl=P.lbl}}}
  if(dash){from='';to='';lbl='Aaj tak · '+dLabel(today())}
  return{dash,fmt,T,cats:dash?[]:cs.map(c=>c.id),catN:dash?[]:cs.map(c=>c.name),from,to,lbl:lbl||'Shuru se ab tak'}}
function repData(sp){const out={title:sp.dash?'Jeb · Poora hisaab (Summary)':'Jeb · '+(sp.catN.length?sp.catN.join(', '):sp.T==='income'?'Kamai':sp.T==='expense'?'Kharcha':'Kamai aur kharcha')+' report',sub:sp.lbl,sections:[],totals:[]};
  const fmtN=v=>Math.round(v).toLocaleString('en-US');
  if(sp.dash){const N=netSummary();out.totals=[['Kul maal (net worth)',fmtN(N.net)],['Wallets',fmtN(N.cash)],['Lena (udhaar)',fmtN(N.lena)],['Dena (udhaar)',fmtN(N.dena)]];
    if(N.inv)out.totals.push(['Shares lagat',fmtN(N.inv.cost)],['Shares value',N.inv.val!=null?fmtN(N.inv.val):'-'],['Dividend (net)',fmtN(N.inv.div||0)]);if(N.gold)out.totals.push(['Sona ('+f2(N.gold.g)+' g)',fmtN(N.gold.val)]);if(N.plots)out.totals.push(['Plots diya',fmtN(N.plots.paid)],['Plots baqi',fmtN(N.plots.total-N.plots.paid)]);
    out.sections.push({h:'Wallets',head:['Wallet','Balance'],rows:N.ac.map(a=>[a.name,fmtN(N.b[a.id]||0)])});
    if(N.people.length)out.sections.push({h:'Udhaar',head:['Banda','Lena (+) / Dena (-)'],rows:N.people.map(a=>[a.name,fmtN(N.b[a.id])])});
    if(N.inv){const c=invCalc();out.sections.push({h:'Shares',head:['Share','Qty','Avg cost','Rate','Profit/loss'],rows:c.hold.map(x=>[x.sym,String(x.qty),f2(x.avg),x.price!=null?f2(x.price):'-',x.unr!=null?fmtN(x.unr):'-'])})}
    if(N.plots)out.sections.push({h:'Plots',head:['Plot','Qeemat','Diya','Baqi','Qist','Late'],rows:S.plots.map(p=>{const s=plotStat(p);return[p.name||'Plot',fmtN(s.total),fmtN(s.paid),fmtN(s.bal),s.qN?s.qPaid+'/'+s.qN:'-',fmtN(s.late)]})});
    if(N.gold){const G=GOLD();out.sections.push({h:'Sona',head:['Item','Karat','Gram','Value'],rows:G.items.map(x=>[x.name||'',String(x.k||''),f2(+x.g||0),fmtN(gVal(x))])})}
    const ms=chMonths(12,true);out.sections.push({h:'Pichle 12 mahine',head:['Mahina','Kamai','Kharcha','Bachat'],rows:ms.map(M=>{const L=monthTx(M);const i=chSum(L,'income',null),e=chSum(L,'expense',null);return[monthLabel(M),fmtN(i),fmtN(e),fmtN(i-e)]})});return out}
  const ids=sp.cats.length?new Set(sp.cats):null;
  const L=S.txs.filter(t=>(!sp.from||t.date>=sp.from)&&(!sp.to||t.date<=sp.to)&&(sp.T==='all'?(t.type==='expense'||t.type==='income'||!ids):t.type===sp.T)&&(!ids||ids.has(t.cat))).sort((a,b)=>a.date.localeCompare(b.date));
  const inc=L.filter(t=>t.type==='income').reduce((a,t)=>a+t.amount,0),ex=L.filter(t=>t.type==='expense').reduce((a,t)=>a+t.amount,0);
  if(sp.T!=='expense')out.totals.push(['Kul kamai',fmtN(inc)]);if(sp.T!=='income')out.totals.push(['Kul kharcha',fmtN(ex)]);if(sp.T==='all')out.totals.push(['Bachat',fmtN(inc-ex)]);out.totals.push(['Entries',String(L.length)]);
  for(const T of ['expense','income']){if(sp.T!=='all'&&sp.T!==T)continue;const by={};for(const t of L)if(t.type===T)by[t.cat]=(by[t.cat]||0)+t.amount;const tot=Object.values(by).reduce((a,v)=>a+v,0);const ks=Object.keys(by).sort((a,b)=>by[b]-by[a]);
    if(ks.length)out.sections.push({h:T==='expense'?'Kharcha category wise':'Kamai category wise',head:['Category','Raqam','%'],rows:ks.map(k=>[(cat(T,k)||{}).name||'Baqi',fmtN(by[k]),tot?Math.round(by[k]/tot*100)+'%':''])})}
  const mo={};for(const t of L){const M=t.date.slice(0,7);mo[M]=mo[M]||[0,0];if(t.type==='income')mo[M][0]+=t.amount;else if(t.type==='expense')mo[M][1]+=t.amount}
  const mk=Object.keys(mo).sort();if(mk.length>1)out.sections.push({h:'Mahine wise',head:['Mahina','Kamai','Kharcha','Bachat'],rows:mk.map(M=>[monthLabel(M),fmtN(mo[M][0]),fmtN(mo[M][1]),fmtN(mo[M][0]-mo[M][1])])});
  out.sections.push({h:'Tamam entries',head:['Tareekh','Type','Category / detail','Wallet','Note','Raqam'],rows:L.map(t=>{const i=txInfo(t);return[t.date,t.type==='expense'?'Kharcha':t.type==='income'?'Kamai':t.type==='transfer'?'Transfer':'Udhaar',(t.type==='expense'||t.type==='income')?((cat(t.type,t.cat)||{}).name||''):i.title,accName(t.acc),String(t.desc||'').slice(0,60),fmtN(t.amount)]})});
  return out}
const repName=(d,ext)=>('Jeb-'+d.title.replace(/^Jeb · /,'').replace(/[^A-Za-z0-9]+/g,'-')+'-'+String(d.sub).replace(/[^A-Za-z0-9]+/g,'-')).replace(/-+/g,'-').replace(/-$/,'').slice(0,80)+'.'+ext;
async function repMake(sp){return repMakeD(repData(sp),sp.fmt)}
const CHREP={};let CHREPN=0;
function chReport(q){if(!/ (pdf|excel|xlsx|xls|spreadsheet|sheet|csv|report|riport) /.test(q))return null;if(!/ (bana|banao|bana do|banado|bnao|bna do|de do|dedo|chahiye|chaiye|export|download|nikal|nikalo|bhej|send|make|create|generate|do) /.test(q)&&!/ (pdf|excel) /.test(q))return null;
  const sp=repSpec(q);const k='r'+(++CHREPN);CHREP[k]=sp;const d=repData(sp);const n=(d.sections.find(s=>s.h==='Tamam entries')||{rows:[]}).rows.length;
  return{t:`${d.title} · ${d.sub}${sp.dash?'':` · ${n} entries`}. ${sp.fmt==='xlsx'?'Excel':'PDF'} tayyar karne ke liye button dabayein.`,html:`<div class="row" style="gap:8px;margin-top:10px"><button class="btn s" data-act="chrep" data-k="${k}" data-f="${sp.fmt}" style="flex:1">${ic('down')} ${sp.fmt==='xlsx'?'Excel':'PDF'} download</button><button class="btn o" data-act="chrep" data-k="${k}" data-f="${sp.fmt==='xlsx'?'pdf':'xlsx'}" style="flex:1;min-height:40px">${sp.fmt==='xlsx'?'PDF':'Excel'} bhi</button></div>`}}
function chHistory(q){if(!/ (history|histry|hisotry|tareekh wise|entries|entry list|list|record|records|transactions) /.test(q))return null;if(/ (pdf|excel|chart|graph|compare|average|delete|hata|badal|change) /.test(q))return null;
  const f={type:'',m:'',q:'',cat:'',event:'',cats:[],from:'',to:'',rl:''};const parts=[];
  if(/ (kharch|kharcha|kharche|expense|expenses) /.test(q)){f.type='expense';parts.push('Kharcha')}else if(/ (kamai|income|salary|aamdani) /.test(q)){f.type='income';parts.push('Kamai')}else if(/ (udhar|udhaar|qarz) /.test(q)){f.type='person';parts.push('Udhaar')}else if(/ (transfer|transfers) /.test(q)){f.type='transfer';parts.push('Transfer')}
  const cs=f.type==='income'?chCats(q,'income'):f.type==='expense'?chCats(q,'expense'):[...chCats(q,'expense'),...chCats(q,'income')];if(cs.length){f.cats=cs.map(c=>c.id);parts.push(cs.map(c=>c.name).join(', '))}
  const pn=S.accounts.filter(a=>a.kind==='person'&&a.name.length>2&&q.includes(' '+a.name.toLowerCase().split(' ')[0]+' '));if(pn.length&&!cs.length){f.q=pn[0].name;parts.push(pn[0].name)}
  const t=today(),cm=curMonth();const ds=chDates(q);const mi=chMonIn(q);const nm=q.match(/ (\d{1,2}) ?(mah[iy]n[ey]?|months?|mhine|maheene) /);const nw=q.match(/ (\d{1,2}) ?(hafte|hafton|weeks?) /);const nd=q.match(/ (\d{1,3}) ?(din|days?) /);
  if(ds.length>=2){[f.from,f.to]=[ds[0],ds[1]].sort();f.rl=dLabel(f.from)+' – '+dLabel(f.to)}
  else if(nm){const n=Math.min(60,+nm[1]);f.from=shiftMonth(cm,-(n-1))+'-01';f.to=t;f.rl='Pichle '+n+' mahine'}
  else if(nw||nd){const n=nw?+nw[1]*7:+nd[1];const x=new Date(t+'T12:00:00');x.setDate(x.getDate()-n+1);f.from=x.toISOString().slice(0,10);f.to=t;f.rl='Pichle '+(nw?nw[1]+' hafte':nd[1]+' din')}
  else if(mi.length>=2){const a=[mi[0],mi[1]].sort();f.from=a[0]+'-01';f.to=a[1]+'-31';f.rl=monthLabel(a[0])+' – '+monthLabel(a[1])}
  else if(mi.length===1)f.m=mi[0];
  else if(/ (pichle|pichla|last) (saal|year|sal) /.test(q)){const y=+cm.slice(0,4)-1;f.from=y+'-01-01';f.to=y+'-12-31';f.rl=String(y)}
  else if(/ (is saal|this year|saal|year) /.test(q)){const y=cm.slice(0,4);f.from=y+'-01-01';f.to=t;f.rl=y+' (ab tak)'}
  else if(/ (pichle|pichla|last) (mahine|month) /.test(q))f.m=shiftMonth(cm,-1);
  else if(/ (is mahine|this month) /.test(q))f.m=cm;
  else if(ds.length===1){f.from=f.to=ds[0];f.rl=dLabel(ds[0])}
  const L=S.txs.filter(x=>(!f.type||x.type===f.type)&&(!f.m||x.date.startsWith(f.m))&&(!f.cats.length||f.cats.includes(x.cat))&&(!f.from||x.date>=f.from)&&(!f.to||x.date<=f.to)&&(!f.q||[txInfo(x).title,txInfo(x).sub,x.desc].join(' ').toLowerCase().includes(f.q.toLowerCase())));
  const tot=L.reduce((a,x)=>a+x.amount,0);const per=f.rl||(f.m?monthLabel(f.m):'shuru se ab tak');
  setTimeout(()=>{closeAll();openSheet(histSheet(f))},700);
  return `History khol raha hun: ${parts.length?parts.join(' · ')+' · ':''}${per}. ${L.length} entries${(f.type==='expense'||f.type==='income'||f.cats.length)?', kul '+chMoney(tot):''}. Filters khud lag gaye hain, ✕ se hata sakte hain.`}
