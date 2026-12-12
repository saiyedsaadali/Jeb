/* chat edits: Claude proposes, the user confirms, undo after */
const CHP={};let CHPN=0;
function chPropose(inp){const out=[],bad=[];for(const c of (inp&&inp.changes||[]).slice(0,60)){const cid=String(c.id||'').replace(/^id:/,'');const tr=INV().trades.find(x=>x.id===cid);
    if(tr){const ch={id:cid,tr:1};if(c.delete===true)ch.del=true;else{if(c.date!=null&&/^\d{4}-\d{2}-\d{2}$/.test(String(c.date)))ch.date=String(c.date);if(+c.amount>0)ch.amount=+c.amount;if(+c.qty>0)ch.qty=+c.qty;if(+c.rate>0)ch.rate=+c.rate;if(c.note!=null)ch.desc=String(c.note).slice(0,200)}if(Object.keys(ch).length>2)out.push(ch);else bad.push(cid+' nothing');continue}
    const t=S.txs.find(x=>x.id===cid);if(!t){bad.push(String(c.id));continue}
    const ch={id:t.id};if(c.delete===true)ch.del=true;else{
      if(c.date!=null){if(!/^\d{4}-\d{2}-\d{2}$/.test(String(c.date))||isNaN(new Date(c.date+'T12:00:00'))){bad.push(t.id+' date');continue}ch.date=String(c.date)}
      if(c.amount!=null){const a=+c.amount;if(!(a>0)){bad.push(t.id+' amount');continue}ch.amount=a}
      if(c.category!=null){if(t.type!=='expense'&&t.type!=='income'){bad.push(t.id+' category');continue}const k=(S.cats[t.type]||[]).find(x=>x.name.toLowerCase()===String(c.category).toLowerCase())||(S.cats[t.type]||[]).find(x=>x.name.toLowerCase().includes(String(c.category).toLowerCase()));if(!k){bad.push(t.id+' category '+c.category);continue}ch.cat=k.id}
      if(c.to!=null){if(t.type!=='transfer'){bad.push(t.id+' to');continue}const a=S.accounts.find(x=>x.name.toLowerCase()===String(c.to).toLowerCase())||S.accounts.find(x=>x.name.toLowerCase().includes(String(c.to).toLowerCase()));if(!a){bad.push(t.id+' to '+c.to);continue}ch.to=a.id}
      if(c.wallet!=null){const a=visAcc('money').find(x=>x.name.toLowerCase()===String(c.wallet).toLowerCase())||visAcc('money').find(x=>x.name.toLowerCase().includes(String(c.wallet).toLowerCase()));if(!a){bad.push(t.id+' wallet '+c.wallet);continue}ch.acc=a.id}
      if(c.note!=null)ch.desc=String(c.note).slice(0,200)}
    if(Object.keys(ch).length>1)out.push(ch)}
  if(!out.length)throw new Error('No valid changes'+(bad.length?': '+bad.join(', '):''));
  const k='p'+(++CHPN);CHP[k]={changes:out,state:'wait'};CHPEND=k;return `Preview shown to the user with ${out.length} change(s)`+(bad.length?`; skipped: ${bad.join(', ')}`:'')+'. Nothing is saved until the user taps confirm. Tell them to check and tap "Haan, save karo".'}
function chPreview(k){const P=CHP[k];if(!P)return '';if(P.label)P.changes=[];const row=c=>{const t=P.before&&P.before.find(x=>x.id===c.id)||(c.tr?INV().trades:S.txs).find(x=>x.id===c.id)||{};const i=c.tr?{title:(t.type||'')+' '+(t.sym||'')}:t.id?txInfo(t):{title:'?'};
    const parts=c.del?['<b style="color:var(--red)">Delete</b>'+(c.same?' <span class="mut sm">('+tr('same wallet on both sides','dono taraf ek hi wallet')+')</span>':'')]:[c.to&&`To: ${esc(accName(t.to))} → <b>${esc(accName(c.to))}</b>`,c.date&&`Tareekh: ${esc(dLabel(t.date))} → <b>${esc(dLabel(c.date))}</b>`,c.amount&&`Raqam: ${esc(f0(t.amount))} → <b>${esc(f0(c.amount))}</b>`,c.cat&&`Category: ${esc((cat(t.type,t.cat)||{}).name||'—')} → <b>${esc((cat(t.type,c.cat)||{}).name)}</b>`,c.acc&&`${t.type==='transfer'?'From':'Wallet'}: ${esc(accName(t.acc))} → <b>${esc(accName(c.acc))}</b>`,c.qty&&`Qty: ${esc(String(t.qty))} → <b>${esc(String(c.qty))}</b>`,c.rate&&`Rate: ${esc(String(t.rate))} → <b>${esc(String(c.rate))}</b>`,c.desc!=null&&`Note → <b>${esc(c.desc)}</b>`].filter(Boolean);
    return `<tr><td><b>${esc(i.title)}</b> · ${esc(f0(t.amount||0))}<div class="mut sm">${esc(t.date||'')}</div></td><td>${parts.join('<br>')}</td></tr>`};
  const btns=P.state==='wait'?`<div class="row" style="gap:8px;margin-top:10px"><button class="btn s" data-act="chapply" data-k="${k}" style="flex:1">${ic('check')} Haan, save karo</button><button class="btn o" data-act="chcancel" data-k="${k}" style="flex:1;min-height:40px">Nahi</button></div>`
    :P.state==='done'?`<div class="row" style="gap:8px;margin-top:10px;align-items:center"><span class="grow" style="color:var(--grn);font-weight:700">${ic('check')} Save ho gaya</span><button class="btn o" data-act="chundo" data-k="${k}" style="width:auto;min-height:36px;padding:0 14px">Undo</button></div>`
    :`<div class="mut sm" style="margin-top:8px">${P.state==='undone'?'Wapas kar diya (undo).':'Cancel kar diya, kuch nahi badla.'}</div>`;
  return `<div class="chx">${P.label?`<div><b>${esc(P.label)}</b></div>`:`<table class="tt"><tbody>${P.changes.map(row).join('')}</tbody></table>${fxImpactHtml(P)}`}${btns}</div>`}
function chApply(k){const P=CHP[k];if(!P||P.state!=='wait')return;if(P.apply){P.undoFn=P.apply();P.state='done';chRedraw(k);toast('Save ho gaya');return}P.before=P.changes.map(c=>{const o=(c.tr?INV().trades:S.txs).find(x=>x.id===c.id);return o?{...JSON.parse(JSON.stringify(o)),_tr:c.tr?1:0}:null}).filter(Boolean);
  for(const c of P.changes){const A=c.tr?INV().trades:S.txs;const i=A.findIndex(x=>x.id===c.id);if(i<0)continue;if(c.del){A.splice(i,1);continue}const t=A[i];if(c.qty)t.qty=c.qty;if(c.rate)t.rate=c.rate;if(c.tr&&c.desc!=null){t.note=c.desc;continue}if(c.date)t.date=c.date;if(c.amount)t.amount=c.amount;if(c.cat)t.cat=c.cat;if(c.acc)t.acc=c.acc;if(c.to)t.to=c.to;if(c.acc||c.to)delete t.guess;if(c.desc!=null)t.desc=c.desc}
  P.state='done';save();render();renderInv();chRedraw(k);toast(P.changes.length+' entries badal di')}
function chUndo(k){const P=CHP[k];if(!P||P.state!=='done')return;if(P.undoFn){P.undoFn();P.state='undone';chRedraw(k);toast('Undo ho gaya');return}for(const o0 of P.before){const {_tr,...o}=o0;const A=_tr?INV().trades:S.txs;const i=A.findIndex(x=>x.id===o.id);if(i>=0)A[i]=o;else A.push(o)}P.state='undone';save();render();renderInv();chRedraw(k);toast('Undo ho gaya')}
function chRedraw(k){const m=CH.msgs.find(x=>x.pk===k);if(m)m.html=chPreview(k);refreshSheet()}
/* Jeb AI: fix wrong entries from plain words (local, free). Finds entries, shows before/after + balance impact, saves only on "Haan", undo after. */
const FXGEN=new Set(['bank','account','acc','wallet','invested','invest','saving','savings','the','of','ltd','limited','pakistan','islamic','and','ka','ki','ke','mera','meri']);
const fxRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function fxFind(q,list,nameOf){const out=[];for(const a of list){const nm=nameOf(a).toLowerCase();const ws=nm.split(/[^a-z0-9]+/).filter(w=>w.length>=2);let keys=ws.filter(w=>!FXGEN.has(w)&&w.length>=3);if(!keys.length)keys=[nm.trim()];const ini=ws.map(w=>w[0]).join('');if(ws.length>=3&&ini.length>=3)keys.push(ini);
    let best=null;for(const k of keys){if(!k)continue;const m=new RegExp('(^|[^a-z0-9])'+fxRe(k)+'s?(?=$|[^a-z0-9])').exec(q);if(m){const at=m.index+m[1].length;if(!best||at<best.at)best={a,at,end:at+m[0].length-m[1].length}}}
    if(best)out.push(best)}
  out.sort((x,y)=>x.at-y.at||(y.end-y.at)-(x.end-x.at));return out.filter((x,i)=>!out.some((y,j)=>j<i&&x.at<y.end&&y.at<x.end))}
function fxAmts(q){let s=q.replace(/(\d),(?=\d{3})/g,'$1');const bl=m=>' '.repeat(m.length);
  s=s.replace(/\b\d{4}-\d{2}-\d{2}\b/g,bl).replace(/\b\d{1,2}(?:st|nd|rd|th)? ?(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?(?:,? 20\d\d)?\b/g,bl).replace(/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d{1,2}(?:st|nd|rd|th)?\b/g,bl).replace(/\b\d{1,2} ?(?:tareekh|tarikh|tarik|date)\b/g,bl).replace(/\b20\d\d\b/g,bl);
  const out=[];const re=/\b(\d+(?:\.\d+)?) ?(k|hazar|hazaar|hzar|thousand|lakh|lac|lakhs|lacs|crore|karor|m)?\b/g;let m;
  while((m=re.exec(s))){let v=+m[1];const u=m[2]||'';v*=/^(k|hazar|hazaar|hzar|thousand)$/.test(u)?1e3:/^(lakh|lac|lakhs|lacs)$/.test(u)?1e5:/^(crore|karor)$/.test(u)?1e7:u==='m'?1e6:1;if(v>=10)out.push({v:Math.round(v),at:m.index,end:m.index+m[0].length})}return out}
const FXNEG=/^ ?(?:se |ko |mein |me |main |wala |wali |ka |ki |ke )?(?:nahi|nahin|nhi|nai|not)\b/;
/* which of two mentions is the old (wrong) one */
function fxPair(q,x,y){if(/instead of\s*$/.test(q.slice(Math.max(0,y.at-14),y.at)))return[y,x];if(FXNEG.test(q.slice(y.end,y.end+16))&&!FXNEG.test(q.slice(x.end,x.end+16)))return[y,x];return[x,y]}
function fxEff(t,m){if(!t)return;const v=+t.amount||0;const add=(id,x)=>{if(id)m[id]=(m[id]||0)+x};if(t.type==='expense')add(t.acc,-v);else if(t.type==='income')add(t.acc,v);else if(t.type==='transfer'){add(t.acc,-v);add(t.to,v)}else if(t.type==='person'){const s=(t.sub==='lend'||t.sub==='pay')?1:-1;add(t.acc,-s*v);add(t.person,s*v)}}
function fxAfter(t,c){if(c.del)return null;const n={...t};if(c.date)n.date=c.date;if(c.amount)n.amount=c.amount;if(c.cat)n.cat=c.cat;if(c.acc)n.acc=c.acc;if(c.to)n.to=c.to;return n}
function fxImpact(changes,oldOf){const d={};for(const c of changes){if(c.tr)continue;const t=oldOf(c.id);if(!t)continue;const a={},b={};fxEff(t,a);fxEff(fxAfter(t,c),b);for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const v=(b[k]||0)-(a[k]||0);if(Math.abs(v)>0.5)d[k]=(d[k]||0)+v}}
  for(const k in d)if(Math.abs(d[k])<0.5)delete d[k];return d}
function fxImpactHtml(P){if(P.label||!P.changes.length||P.changes.every(c=>c.tr))return '';const oldOf=id=>(P.before&&P.before.find(x=>x.id===id))||S.txs.find(x=>x.id===id);const d=fxImpact(P.changes,oldOf);const ks=Object.keys(d);
  if(!ks.length)return `<div class="sm" style="margin-top:8px;color:var(--grn);font-weight:700">${ic('check')} ${tr('All wallet balances stay the same','Sab wallets ke balance wahi rahenge')}</div>`;
  return `<div class="sm" style="margin-top:8px"><b>${tr('Balance change','Balance par asar')}:</b> ${ks.map(k=>`${esc(accName(k))} <b style="color:var(--${d[k]<0?'red':'grn'})">${d[k]<0?'−':'+'}${esc(f0(Math.abs(d[k])))}</b>`).join(' · ')}</div>`}
function fxSubset(c,X){const pre=new Map([[0,null]]);for(let i=0;i<c.length;i++){const a=Math.round(c[i].amount);if(!(a>0))continue;const add=[];for(const s of pre.keys()){const n=s+a;if(n<=X&&!pre.has(n))add.push(n)}for(const n of add)pre.set(n,[n-a,i]);
    if(pre.has(X)){const out=[];let s=X;while(s){const [p,k]=pre.get(s);out.push(c[k]);s=p}return out}if(pre.size>300000)break}return null}
/* contra: keep every wallet balance unchanged by moving guessed transfers back */
function fxContra(changes,oldOf){const d=fxImpact(changes,oldOf);const ks=Object.keys(d);if(!ks.length)return{add:[],ok:true};if(ks.length!==2)return{add:[],ok:false,d};
  const B=ks.find(k=>d[k]>0),A=ks.find(k=>d[k]<0);if(!A||!B||Math.abs(d[A]+d[B])>0.5)return{add:[],ok:false,d};const X=Math.round(d[B]);const used=new Set(changes.map(c=>c.id));
  const pool=S.txs.filter(t=>t.type==='transfer'&&t.to===B&&t.acc!==B&&!used.has(t.id)&&t.amount<=X+0.5);
  for(const L of [pool.filter(t=>t.guess),pool]){const pick=fxSubset([...L].sort((a,b)=>a.date.localeCompare(b.date)),X);if(pick)return{add:pick.map(t=>t.acc===A?{id:t.id,del:true,same:1}:{id:t.id,to:A}),ok:true,A,B,X,n:pick.length}}
  return{add:[],ok:false,d}}
function fxNew(changes,msg){const k='p'+(++CHPN);CHP[k]={changes,state:'wait',fx:1};CHPEND=k;return{t:msg,html:chPreview(k),pk:k}}
/* month words → YYYY-MM (is month, last month, Dec26, nov, december 2025) */
function fxMonths(q){const out=[];const cm=curMonth();const sh=(M,k)=>{const d=new Date(+M.slice(0,4),+M.slice(5,7)-1+k,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};const MW='(?:month|months|mahine|mahina|mahinay|maheene|maheena|mhine|mhina|mahine)';let m;
  const rel=[[new RegExp(' (?:is|iss|es|this|current) '+MW+'(?= )','g'),0],[new RegExp(' (?:last|pichle|pichla|pichhle|pichhla|pichly|previous|guzre|guzishta|guzashta) '+MW+'(?= )','g'),-1],[new RegExp(' (?:agle|agla|agly|next) '+MW+'(?= )','g'),1]];
  for(const [re,k] of rel)while((m=re.exec(q)))out.push({m:sh(cm,k),at:m.index+1,end:m.index+m[0].length});
  const re=/(^|[^a-z0-9])(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.? ?'?(20\d\d|\d\d)?(?=$|[^a-z0-9])/g;
  while((m=re.exec(q))){const at=m.index+m[1].length;if(/\d ?$/.test(q.slice(Math.max(0,at-3),at)))continue;if(m[2]==='may'&&!m[3]&&!/ (me|mein|main|ki|ka|ke) /.test(q.slice(at+3,at+9)))continue;
    const mo=CHMN.indexOf(m[2].slice(0,3))+1;let y=m[3]?(m[3].length===2?2000+ +m[3]:+m[3]):+cm.slice(0,4);if(!m[3]&&mo>+cm.slice(5))y--;out.push({m:y+'-'+String(mo).padStart(2,'0'),at,end:at+m[0].length-m[1].length})}
  return out.sort((a,b)=>a.at-b.at)}
/* "Dec ki Other Expenses wali entries Nov me daal do" → move dates, same day */
function fxMonthMove(q){const ms=fxMonths(q);if(ms.length<1)return null;
  let tg=null;for(const x of ms)if(/^ ?(me|mein|main|mai|men|ma|mei|into|to|ki taraf)(?= )/.test(q.slice(x.end,x.end+10))&&/ (transfer|dal|daal|dalo|daalo|daal do|dal do|move|shift|le jao|lejao|bhej|bhejo|kar|kr|krdo|kardo|karo|kro|kar do|change|badal|badlo|rakh|rakho|dikhao) /.test(q.slice(x.end)))tg=x;
  if(!tg)return null;const src=ms.find(x=>x.m!==tg.m&&x!==tg);
  const allC=[...(S.cats.expense||[]).map(c=>({...c,_t:'expense'})),...(S.cats.income||[]).map(c=>({...c,_t:'income'}))];
  const hint=/ (expanse|expanses|expense|expenses|exp|kharch|kharcha|kharche|kharchay|kharchey) /.test(q)?'expense':/ (income|kamai|aamdani|amdani) /.test(q)?'income':null;
  let cs=[];for(const c of allC){const hit=fxFind(q,[c],x=>x.name);if(hit.length)cs.push(c)}
  if(hint){const h=cs.filter(c=>c._t===hint);if(h.length)cs=h}else if(cs.some(c=>c._t==='expense'))cs=cs.filter(c=>c._t==='expense');
  if(!cs.length&&!/ (sari|saari|sab|sabhi|all|tamam|tmam) /.test(q))return null;
  if(!src)return{t:tr(`Which month's entries should I move to ${monthLabel(tg.m)}? For example: "Dec ki Other Expenses entries Nov mein daal do".`,`${monthLabel(tg.m)} mein kis mahine ki entries le jaun? Jaise: "Dec ki Other Expenses entries Nov mein daal do".`)};
  const ids=new Set(cs.map(c=>c._t+':'+c.id));const ty=hint||(cs[0]&&cs[0]._t);
  const L=S.txs.filter(t=>t.date.startsWith(src.m)&&(cs.length?ids.has(t.type+':'+t.cat):(!ty||t.type===ty)));
  const what=(cs.length?cs.map(c=>c.name).join(', '):tr('all','sab'))+' · '+monthLabel(src.m);
  if(!L.length)return{t:tr(`I couldn't find any entries (${what}).`,`Koi entry nahi mili (${what}).`)};
  const last=new Date(+tg.m.slice(0,4),+tg.m.slice(5,7),0).getDate();
  const changes=L.map(t=>({id:t.id,date:tg.m+'-'+String(Math.min(+t.date.slice(8,10),last)).padStart(2,'0')}));
  return fxNew(changes,tr(`Found ${changes.length} entries (${what}). I'll move them to ${monthLabel(tg.m)}, keeping the same day. Check below and tap Haan.`,`${changes.length} entries mili (${what}). Inhe ${monthLabel(tg.m)} mein le ja raha hun, din wahi rahega. Neeche check kar ke Haan dabayein.`))}
function chFix(raw){if(/[؀-ۿ]/.test(raw))return null;const q=' '+raw.toLowerCase().replace(/[?!;]/g,' ').replace(/\s+/g,' ')+' ';
  const strong=/ (badal|badlo|badla|badal do|change|kar do|kardo|krdo|kr do|dal do|daal do|dal krdo|daal krdo|transfer krdo|transfer kardo|transfer kar do|kar dein|kar den|kar dena|karo|kro|move|shift|theek|thik|sahi|galat|ghalat|delete|hata|hatao|hata do|mita|mitao|mita do|remove|correct|fix|update|rehne do|rakho|rakhna) /.test(q);
  const negFix=/ (nahi|nahin|nhi|nai|not|instead|jagah|bajaye|bajae) /.test(q)&&/ (tha|thi|the|was|were|hona|hone|gaya|gayi|gya|gye|gaye|kiya|kia|hua|hoa|tha,) /.test(q);
  if(!strong&&!negFix)return null;
  {const MV=fxMonthMove(q);if(MV)return MV}
  const wantContra=/ contra /.test(q)||(/ (balance|balances) /.test(q)&&/ (same|wahi|wohi|barabar|na badl|nahi badl|mat badl|change na|unchanged|keep|rakho|rehne|rahe|rahen) /.test(q));
  const del=/ (delete|hata do|hatao|hata den|hata dein|mita do|mitao|remove|nikal do) /.test(q);
  const accs=fxFind(q,S.accounts,a=>a.name),amts=fxAmts(q),dts=chDates(q);
  const allC=[...(S.cats.expense||[]).map(c=>({...c,_t:'expense'})),...(S.cats.income||[]).map(c=>({...c,_t:'income'}))];const cats=fxFind(q,allC,c=>c.name);
  const isTr=/ (transfer|transfers|bheja|bheje|bheji) /.test(q);
  /* follow-up: "balance same rakho" on the last fix */
  if(wantContra&&!accs.length&&!amts.length&&!dts.length&&!cats.length&&!del){const P=CHPEND&&CHP[CHPEND];if(!P||!P.fx)return null;
    if(P.state==='wait'){const r=fxContra(P.changes,id=>S.txs.find(x=>x.id===id));if(!r.ok||!r.add.length)return{t:r.ok?tr('Balances already stay the same.','Balance pehle se wahi rahenge.'):tr('I could not find guessed transfers that exactly balance this.','Aisi entries nahi mili jo balance bilkul barabar kar dein.')};P.state='cancel';chRedraw(CHPEND);
      return fxNew([...P.changes,...r.add],tr(`To keep balances the same I also found ${r.n} more entries (${accName(r.B)} → ${accName(r.A)}, total ${f0(r.X)}). Check and tap Haan.`,`Balance wahi rakhne ke liye ${r.n} aur entries mili (${accName(r.B)} → ${accName(r.A)}, kul ${f0(r.X)}). Check kar ke Haan dabayein.`))}
    if(P.state==='done'){const r=fxContra(P.changes,id=>P.before.find(x=>x.id===id));if(!r.ok||!r.add.length)return{t:r.ok?tr('Balances are already the same.','Balance pehle se wahi hain.'):tr('I could not find guessed transfers that exactly balance this.','Aisi entries nahi mili jo balance bilkul barabar kar dein.')};
      return fxNew(r.add,tr(`To bring balances back I found ${r.n} entries (${accName(r.B)} → ${accName(r.A)}, total ${f0(r.X)}).`,`Balance wapas barabar karne ke liye ${r.n} entries mili (${accName(r.B)} → ${accName(r.A)}, kul ${f0(r.X)}).`))}return null}
  /* what changes, what filters */
  let oldAcc=null,newAcc=null,side=null,oldAmt=null,newAmt=null,oldDate=null,newDate=null,oldCat=null,newCat=null;
  if(accs.length>=2){[oldAcc,newAcc]=fxPair(q,accs[0],accs[1]).map(x=>x.a)}
  else if(accs.length===1){const x=accs[0],after=q.slice(x.end,x.end+26);
    if(/^ ?(ko|mein|me|main|to|into|ke account) (gaya|gaye|gayi|gya|gye|gai|gae|bheja|bheje|transfer hua|transfer hoa|aaya|aya|aye|aaye)? ?(tha|thi|the|hua|hoa|was|were)\b/.test(after)||/^ ?(ko|mein|me|to) (tha|thi|the)\b/.test(after)){newAcc=x.a;side='to'}
    else if(/^ ?(se|from) (gaya|gaye|gayi|gya|gye|nikla|nikle|kata|kate|diya|diye|bheja|bheje)? ?(tha|thi|the|hua|hoa|was|were)\b/.test(after)){newAcc=x.a;side='acc'}
    else oldAcc=x.a}
  if(amts.length>=2){const [o,n]=fxPair(q,amts[0],amts[1]);oldAmt=o.v;newAmt=n.v}else if(amts.length===1)oldAmt=amts[0].v;
  if(dts.length>=2){const ds=[...dts].sort((a,b)=>a.i-b.i);let o=ds[0],n=ds[1];if(FXNEG.test(q.slice(ds[1].i).replace(/^[^ ]* [^ ]*/,'')))[o,n]=[n,o];oldDate=o.d;newDate=n.d}else if(dts.length===1)oldDate=dts[0].d;
  if(cats.length>=2){const [o,n]=fxPair(q,cats[0],cats[1]);oldCat=o.a;newCat=n.a}else if(cats.length===1)oldCat=cats[0].a;
  const hasChange=del||newAcc||newAmt||newDate||newCat||wantContra;const hasFilter=oldAcc||oldAmt||oldDate||oldCat;
  if(!hasChange||!hasFilter)return null;
  /* find the entries */
  let L=S.txs.filter(t=>{if(oldDate&&t.date!==oldDate)return false;if(oldAmt&&Math.abs(t.amount-oldAmt)>1)return false;if(isTr&&t.type!=='transfer')return false;
    if(oldCat&&!(t.type===oldCat._t&&t.cat===oldCat.id))return false;
    if(oldAcc&&!(t.acc===oldAcc.id||t.to===oldAcc.id||t.person===oldAcc.id))return false;
    if(newAcc&&!oldAcc&&t.type!=='transfer'&&side==='to')return false;
    if(newCat&&!(t.type===newCat._t))return false;return true});
  if(/ (chhoti|choti|chhote|chote|small|smaller|chhoti chhoti) /.test(q)&&L.length>1){const mx=Math.max(...L.map(t=>t.amount));L=L.filter(t=>t.amount<mx)}
  if(/ (guess|guessed|andaza|andaze|andazay) /.test(q))L=L.filter(t=>t.guess);
  const what=[oldDate&&dLabel(oldDate),oldAmt&&f0(oldAmt),oldAcc&&oldAcc.name,oldCat&&oldCat.name,isTr&&'transfer'].filter(Boolean).join(', ');
  if(!L.length)return{t:tr(`I couldn't find that entry (${what}). Check the date or amount, or open History.`,`Aisi entry nahi mili (${what}). Tareekh ya raqam check karein, ya History mein dekhein.`)};
  if(L.length>40)return{t:tr(`${L.length} entries match (${what}). Please add a date or amount so I change the right ones.`,`${L.length} entries mil rahi hain (${what}). Tareekh ya raqam bhi batayein taake sahi wali badlun.`)};
  const changes=[],skip=[];
  for(const t of L){const c={id:t.id};
    if(del)c.del=true;else{
      if(newAcc){let f=side;if(!f&&oldAcc){f=t.type==='transfer'?(t.to===oldAcc.id?'to':t.acc===oldAcc.id?'acc':null):t.acc===oldAcc.id?'acc':null}if(!f&&!oldAcc)f=t.type==='transfer'?'to':'acc';
        if(f==='to'&&t.type!=='transfer')f=null;if(f&&t[f]!==newAcc.id)c[f]=newAcc.id;else if(!f){skip.push(t);continue}}
      if(newAmt&&t.amount!==newAmt)c.amount=newAmt;if(newDate&&t.date!==newDate)c.date=newDate;if(newCat&&t.cat!==newCat.id)c.cat=newCat.id;
      if(t.type==='transfer'&&(c.to||c.acc)&&(c.to||t.to)===(c.acc||t.acc)){delete c.to;delete c.acc;c.del=true;c.same=1}}
    if(Object.keys(c).length>1)changes.push(c)}
  if(!changes.length&&!wantContra)return{t:tr('These entries already look like that, nothing to change.','Yeh entries pehle se aisi hi hain, badalne ko kuch nahi.')};
  let msg=tr(`Found ${changes.length} ${changes.length===1?'entry':'entries'} to change. Check below and tap Haan to save.`,`${changes.length} ${changes.length===1?'entry':'entries'} mili. Neeche check kar ke Haan dabayein.`);
  if(wantContra){const r=fxContra(changes,id=>S.txs.find(x=>x.id===id));if(r.add.length){changes.push(...r.add);msg+=' '+tr(`To keep balances the same I also found ${r.n} more entries (${accName(r.B)} → ${accName(r.A)}, total ${f0(r.X)}).`,`Balance wahi rakhne ke liye ${r.n} aur entries bhi mili (${accName(r.B)} → ${accName(r.A)}, kul ${f0(r.X)}).`)}
    else if(!r.ok)msg+=' '+tr('I could not find guessed transfers that exactly balance this, so balances will change.','Aisi entries nahi mili jo balance bilkul barabar kar dein, is liye balance badlega.')}
  if(!changes.length)return{t:tr('Nothing to change.','Badalne ko kuch nahi.')};
  return fxNew(changes,msg)}

let CHPEND=null;
const JEB_GUIDE=`HOW THE APP WORKS (use this to explain how-to steps; use open_screen to take the user there):
- Jeb (ledger): bottom tabs Summary, Wallets, Invest, Reports; big + button adds an entry (expense, income, transfer between wallets, or person: lend/borrow/pay/receive udhaar). "Bol kar entry karein" = voice or typed entry in Urdu/Roman Urdu/English, e.g. "Ahmed ko 2000 udhar diye", "petrol 3000 cash se". Tap any entry to edit or delete it. Wallets tab: wallet cards, Limits (budgets), Occasions (events), Ledger, Cash out (ATM), Goals (savings). Reports: charts by month and category.
- Menu (top-left): switch apps (Jeb, Jeb Invest, Jeb Gold, Jeb Travel), Users/PIN, Wallets list (add, hide, opening balance), Categories (add, rename, remove), Match balances (set real balance), History (all entries, filters), Upload file (HysabKytab Excel/CSV import), Download file, Theme (7 themes, Apna custom two colours, Background, Light/Dark), Display size, Google Drive (auto-saves data to the "Jeb" folder in Drive, newest copy loads on open), Settings (passcode, currency, backup, wipe).
- Jeb Invest: Portfolio (holdings, history, dividends), Analytics (profit, monthly profit, allocation), Hisaab, Trades. Add trades by + , by voice ("Bol kar trade"), by uploading the KTrade contract-note PDF/file, or "Gmail se lo" (pulls KTrade settlement emails and CDC dividend warrants from Gmail; "Saara purana bhi" re-checks all old ones). Prices: "Aaj ke rate daalein" (paste PSX page text) or upload the PSX Closing Rate Summary PDF. Average cost method; dividends shown after tax.
- Jeb Gold: items with karat and grams; value from the 24K tola rate (other karats = 24K x k/24; 1 tola = 11.66 g in this app). "Rate badlein" to update the rate.
- Jeb Travel: enter from, to, date, nights, people; shows links to compare flights (Google Flights, Sastaticket, Bookme, Skyscanner), buses/trains (Bookme, Daewoo, Faisal Movers, Pakistan Railways) and hotels (Booking.com, Agoda, Google Hotels). Live prices need the Expedia connector (not connected yet).
- Jeb AI (you): answers from the user's data, makes charts and comparisons, edits entries/trades after the user confirms, opens screens, changes theme.`;
