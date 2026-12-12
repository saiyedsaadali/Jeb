/* ---------- Jeb AI and stocks: rate, holding, ratings, index/Shariah, and adding trades by chat ---------- */
const STKW=/ (share|shares|stock|stocks|rate|rates|price|qeemat|keemat|kitne ka|kitne ki|analysis|tajzia|target|rsi|rating|kaisa|kaisi|kaise ja|holding|hissa|psx|kse|kmi|shariah|sharia|halal|index|dividend|munafa|profit|loss|nuqsan|market) /;
const STKBUY=/ (khareed\w*|kharid\w*|bought|buy|liye|liya|li) /,STKSELL=/ (bech\w*|beche|bechay|sold|sell) /;
function stkKnown(){const s=new Set();try{for(const t of INV().trades)if(t.sym)s.add(String(t.sym).toUpperCase());for(const k in INV().prices||{})s.add(k.toUpperCase())}catch(e){}for(const r of MKT.rows||[])s.add(r.sym);if(MSCR.m)for(const k in MSCR.m)s.add(k);return s}
const STKSTOP=/^(KA|KI|KE|KO|SE|PE|PAR|MEIN|ME|HE|HAI|AUR|KYA|THE|AND|FOR|RATE|SHARE|SHARES|STOCK|STOCKS|BATAO|BATA|KITNA|KITNE|ABHI|AAJ|KAL|MERE|MERA|MERI|PAAS|PKR|RS|DO|KARO|KAR|PSX|KSE|KMI|INDEX|ALL|BUY|SELL|NAHI|HAAN|WALA|WALE|WALI|ACHA|LIYE)$/;
function stkSyms(q,raw){const K=stkKnown();const out=[];const toks=String(raw).replace(/[^A-Za-z0-9.\- ]/g,' ').split(/\s+/).filter(Boolean);
  for(const t of toks){const u=t.toUpperCase();if(u.length<2||STKSTOP.test(u))continue;if(K.has(u)&&(t===u&&u.length>=3||STKW.test(q)||STKBUY.test(q)||STKSELL.test(q)))out.push(u)}
  if(!out.length&&typeof PSXN!=='undefined')for(const[re,s]of PSXN)if(re.test(q)){out.push(s);break}
  if(!out.length&&MKT.rows&&STKW.test(q)){for(const r of MKT.rows){const w=String(r.name||'').toLowerCase().split(/\s+/).filter(x=>x.length>=5&&!/^(pakistan|limited|company|industries|bank|textile|mills|cement|power|fund|modaraba|corporation|holdings|group|international|services)$/.test(x));if(w.length&&q.includes(' '+w[0]+' ')){out.push(r.sym);break}}}
  return [...new Set(out)]}
function stkRow(sym){const r=(MKT.rows||[]).find(x=>x.sym===sym);if(r)return r;const p=+(INV().prices||{})[sym]||0;return p?{sym,p,cp:null,name:''}:null}
function stkRate(sym){const r=stkRow(sym);if(!r){if(!MKT.busy&&!MKT.rows)mktLoad();return `${sym} ka rate abhi mere paas nahi. Rates la raha hun, thori der mein dobara poochein.`}
  return `${sym}${r.name?' ('+r.name+')':''}: PKR ${f2(r.p)}`+(r.cp!=null?`, aaj ${r.cp>=0?'▲':'▼'} ${Math.abs(r.cp).toFixed(2)}%`:'')+(r.at?` (rate ${rfaTime(r.at)})`:'')+'.'}
function stkHold(sym){let c=null;try{c=invCalc()}catch(e){}const h=c&&c.hold.find(x=>x.sym===sym&&x.qty>0);if(!h)return `Aap ke paas ${sym} ke shares nahi hain.`;
  return `Aap ke paas ${sym} ke ${f0(h.qty)} shares hain, average ${f2(h.avg)}, lagat ${chMoney(h.cost)}`+(h.price!=null?`, aaj ki value ${chMoney(h.qty*h.price)}, ${h.unr>=0?'kaghazi munafa':'kaghazi nuqsan'} ${chMoney(Math.abs(h.unr))}`:'')+'.'}
function stkRating(sym){const x=mscrOf(sym);if(!x)return '';const nm=t=>{const r=mscrTerm(x,t);return r?MSTR[r][1]:'—'};const ix=MIDX.filter(([k])=>x.ix.includes(k)).map(([,l])=>l);
  return `Technical rating (TradingView): short term ${nm('d')}, mid term ${nm('w')}, long term ${nm('m')}`+(x.rsi!=null?`, RSI ${x.rsi.toFixed(0)}`:'')+'.'+(ix.length?` Index: ${ix.join(', ')}.`:'')+(x.sh?' Shariah ke mutabiq.':' Shariah list mein nahi.')}
function stkTrade(raw){let L=[];try{L=parseInvLocal(raw)}catch(e){}L=(L||[]).filter(e=>e&&(e.type==='buy'||e.type==='sell')&&e.sym&&+e.qty>0);if(!L.length)return null;
  const k='p'+(++CHPN);const lbl=L.map(e=>`${e.type==='buy'?'Khareed':'Farokht'}: ${e.sym} ${f0(+e.qty)} shares`+(+e.rate?` @ ${f2(+e.rate)}`:'')+` · ${dLabel(e.date||today())}`).join('\n');
  CHP[k]={state:'wait',label:lbl,apply:()=>{const I=INV();const ids=[];for(const e of L){const id=uid();ids.push(id);I.trades.push({...e,date:e.date||today(),id,created:Date.now()+I.trades.length})}save();try{renderInv()}catch(x){}return()=>{I.trades=I.trades.filter(t=>!ids.includes(t.id));save();try{renderInv()}catch(x){}}}};CHPEND=k;
  return{t:`Jeb Invest mein ${L.length===1?'yeh trade':'yeh '+L.length+' trades'} daalun? Neeche dekh kar "Haan, save karo" dabayein.`,html:chPreview(k),pk:k}}
function chStock(q,raw,isQ){const syms=stkSyms(q,raw);const trade=(STKBUY.test(q)||STKSELL.test(q))&&/\d/.test(q)&&!isQ;
  if(trade&&(syms.length||/ (share|shares|stock|stocks) /.test(q)))return stkTrade(raw);
  if(!syms.length){if(/ (shariah|sharia|halal) /.test(q)&&/ (stock|stocks|share|shares) /.test(q)&&MSCR.m){let c=null;try{c=invCalc()}catch(e){}const H=c?c.hold.filter(h=>h.qty>0):[];if(!H.length)return null;const y=H.filter(h=>(mscrOf(h.sym)||{}).sh),n=H.filter(h=>!(mscrOf(h.sym)||{}).sh&&mscrOf(h.sym));return `Aap ke ${H.length} shares mein se ${y.length} Shariah ke mutabiq hain`+(y.length?`: ${y.map(h=>h.sym).join(', ')}`:'')+'.'+(n.length?`\nShariah list mein nahi: ${n.map(h=>h.sym).join(', ')}.`:'')}
    if(/ (kon sa|konsa|kaunsa|kaun sa|which|best|acha|achha|mazboot|strong) /.test(q)&&/ (stock|stocks|share|shares) /.test(q)&&MSCR.m&&isQ){const L=Object.entries(MSCR.m).filter(([,x])=>x.ix.includes('KSE100')&&mscrTerm(x,'d')==='up'&&mscrTerm(x,'w')==='up'&&mscrTerm(x,'m')==='up').map(([s])=>s).slice(0,10);
      if(!L.length)return null;setTimeout(()=>{try{chOpen({screen:'invest'});ITAB='port';PSUB='mkt';MKT.idx='KSE100';MKT.term='';MKT.str='up';renderInv()}catch(e){}},700);return `KSE-100 ke yeh stocks teeno muddat (short, mid, long) ki technical rating mein Mazboot hain: ${L.join(', ')}.\nYeh TradingView ki technical rating he, khareedne ya bechne ka mashwara nahi.`}
    return null}
  if(syms.length>1&&/ (compare|comparison|muqabla|mukabla|vs|ya) /.test(q))return syms.slice(0,4).map(s=>stkRate(s)+(mscrOf(s)?' '+stkRating(s):'')).join('\n');
  const s=syms[0];const parts=[];
  const wantHold=/ (mere|mera|meri|paas|holding|kitne shares|kitne hain|munafa|profit|loss|nuqsan|lagat|average) /.test(q);
  const wantAna=/ (analysis|tajzia|rating|target|rsi|kaisa|kaisi|kaise ja|lena chahiye|khareedna|kharidna|bechna|mazboot|kamzor|prediction|andaza|shariah|sharia|halal|index) /.test(q);
  if(!wantHold&&!wantAna&&!STKW.test(q)&&!isQ)return null;
  parts.push(stkRate(s));if(wantHold||INV().trades.some(t=>t.sym===s))parts.push(stkHold(s));
  if(wantAna||mscrOf(s)){const r=stkRating(s);if(r)parts.push(r);else if(!MSCR.busy&&!MSCR.m)mscrLoad()}
  if(wantAna){parts.push('Poora analysis (trend, targets, company, financials) stock ke page par he. Yeh sirf maloomat he, khareedne ya bechne ka mashwara nahi.');setTimeout(()=>{try{ACT.syman({dataset:{v:'stk',s}})}catch(e){}},900)}
  return parts.join('\n')}
