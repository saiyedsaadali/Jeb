/* ---------- bank SMS -> entry (paste the SMS in Jeb AI, or open Jeb with ?sms=...) ---------- */
const JASMSB=[['mbl',/meezan|\bmbl\b/i],['hmb',/habib ?metro|\bhmb\b|\bmetro\b/i],['bahl',/bank al[- ]?habib|\bbahl\b/i],['hbl',/\bhbl\b|habib bank/i],['ubl',/\bubl\b|united bank/i],['mcb',/\bmcb\b/i],['bafl',/alfalah|\bbafl\b/i],['abl',/allied|\babl\b/i],['js',/\bjs ?bank\b|\bjsbl\b/i],['askari',/askari/i],['faysal',/faysal|\bfbl\b/i],['scb',/standard chartered|\bscb\b/i],['nbp',/\bnbp\b|national bank/i],['bop',/\bbop\b|bank of punjab/i],['dib',/dubai islamic|\bdib\b/i],['bip',/bankislami|bank islami/i],['jazz',/jazz ?cash/i],['ep',/easy ?paisa/i],['sada',/sada ?pay/i],['naya',/naya ?pay/i]];
function jaSmsParse(raw){const t=String(raw||'').replace(/\s+/g,' ').trim();if(t.length<15||t.length>900)return null;
  const am=t.match(/\b(?:PKR|Rs\.?)\s*:?\s*([\d,]+(?:\.\d{1,2})?)/i);if(!am)return null;
  if(!/\b(charged|debited|deducted|spent|paid|purchase|purchased|withdrawn|withdrawal|transferred|sent|received|credited|deposited|refund|refunded|reversed|cashback)\b/i.test(t))return null;
  if(/\b(otp|one[ -]?time|password|declined|unsuccessful|failed|not permitted|insufficient)\b/i.test(t))return{bad:true};
  const amount=Math.round(+am[1].replace(/,/g,'')*100)/100;if(!(amount>0))return null;
  const dir=/\b(credited|received|deposited|refund|refunded|reversed|cashback)\b/i.test(t)&&!/\b(debited|charged|deducted|spent|withdrawn|paid to|sent to|purchase)\b/i.test(t)?'in':'out';
  const bad=s=>!s||s.length<2||/^\d/.test(s)||/^(a\/?c|acc|acct|account|your|card|the|you|xx|pkr|rs)\b/i.test(s);
  const pats=dir==='in'?[/\bfrom ([A-Za-z][A-Za-z0-9&'._\- ]{1,40}?)(?= (?:on|to|in|into|at|via|ref|dated|having|with)\b|[.,;:(]|$)/gi,/\bby ([A-Za-z][A-Za-z0-9&'._\- ]{1,40}?)(?= (?:on|at|via|ref)\b|[.,;:(]|$)/gi]
    :[/\bat ([A-Za-z][A-Za-z0-9&'._\-\/ ]{1,40}?)(?= (?:as|on|from|via|using|with|for|ref|dated)\b|[.,;:(]|$)/gi,/\bto ([A-Za-z][A-Za-z0-9&'._\- ]{1,40}?)(?= (?:on|from|via|at|ref|dated|with|using)\b|[.,;:(]|$)/gi,/\bfor ([A-Za-z][A-Za-z0-9&'._\- ]{1,40}?)(?= (?:on|at|from)\b|[.,;:(]|$)/gi];
  let who='';for(const re of pats){let m;while((m=re.exec(t))){const s=m[1].replace(/-?x{2,}\w*/gi,' ').replace(/\s+/g,' ').trim();if(!bad(s)){who=s;break}}if(who)break}
  const bk=JASMSB.find(b=>b[1].test(t));const l4=(t.match(/\b(?:a\/?c|acct|account|card)\b[^\d]{0,14}?(\d{3,4})\b/i)||[])[1]||'';
  const mi=s=>BKMON.indexOf(String(s).slice(0,3).toLowerCase())+1;let m,date='';const y4=y=>{y=+y;return y<100?2000+y:y};
  if((m=t.match(/\b(\d{1,2})[- \/]([A-Za-z]{3,9})[- \/,]*(\d{2,4})\b/))&&mi(m[2]))date=y4(m[3])+'-'+pad(mi(m[2]))+'-'+pad(+m[1]);
  else if(m=t.match(/\b(20\d\d)-(\d{2})-(\d{2})\b/))date=m[1]+'-'+m[2]+'-'+m[3];
  else if(m=t.match(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})\b/))date=y4(m[3])+'-'+pad(+m[2])+'-'+pad(+m[1]);
  else if((m=t.match(/\b([A-Za-z]{3,9}) (\d{1,2}),? (20\d\d)\b/))&&mi(m[1]))date=m[3]+'-'+pad(mi(m[1]))+'-'+pad(+m[2]);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||isNaN(jaD(date))||date>jaAdd(today(),1))date=today();
  let time='';if(m=t.match(/\b(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?\b/i)){let h=+m[1];if(m[4]){if(/pm/i.test(m[4])&&h<12)h+=12;if(/am/i.test(m[4])&&h===12)h=0}if(h<24)time=pad(h)+':'+m[2]+':'+(m[3]||'00')}
  return{amount,dir,who,bank:bk?bk[0]:'',last4:l4,date,time,raw:t}}
const JSMS={};let JSMSN=0;
const JASUBS=/anthropic|claude|openai|chatgpt|netflix|spotify|youtube|google ?(one|play|storage)|apple\.com|icloud|microsoft|adobe|canva|amazon prime|prime video|disney|shahid|tapmad|starzplay/i;
function jaSmsCat(type,who){const w=String(who||'').toLowerCase();if(type==='expense'&&JASUBS.test(w)){const s=bkCat('expense',[/subscri/i]);if(s)return s}return w?guessCat(type,w):bkOtherCat(type)}
function jaSmsAcc(p){const L=visAcc('money');if(p.last4){const a=L.find(a=>(a.name+' '+(a.note||'')+' '+(a.num||'')+' '+(a.no||'')).includes(p.last4));if(a)return{id:a.id}}
  if(p.bank){if(p.bank==='mbl'||p.bank==='hmb'){const id=bkAcc(p.bank);if(id)return{id}}const b=JASMSB.find(x=>x[0]===p.bank);const a=b&&L.find(a=>b[1].test(a.name));if(a)return{id:a.id}}
  const a=L.find(a=>a.kind==='bank')||L[0]||{};return{id:a.id||'',guess:true}}
function jaSmsNew(p){const k='s'+(++JSMSN);const type=p.dir==='in'?'income':'expense';const core=bkCore(p.who);const rule=core&&BK().rules[p.dir+':'+core];let c='';
  if(rule){const[x,y]=String(rule).split(':');if((x==='x'&&type==='expense')||(x==='i'&&type==='income'))c=y}if(!c||!cat(type,c))c=jaSmsCat(type,p.who);
  const a=jaSmsAcc(p);const dup=S.txs.find(t=>t.type===type&&Math.abs(t.amount-p.amount)<.01&&t.date===p.date);
  JSMS[k]={type,amount:p.amount,acc:a.id,accGuess:!!a.guess,cat:c,date:p.date,time:p.time||nowTime(),desc:p.who||'',dup:dup?dup.id:'',state:'wait'};CH.lastSms=k;return k}
function jaSmsTxt(k){const P=JSMS[k];return tr(`From the bank message: ${P.type==='income'?'income':'expense'} ${fm(P.amount)}${P.desc?' · '+P.desc:''} · ${dLabel(P.date)}. Check it and tap Save. To change the category or wallet, just write it, e.g. "put it in entertainment".`,`Bank message se: ${P.type==='income'?'kamai':'kharcha'} ${fm(P.amount)}${P.desc?' · '+P.desc:''} · ${dLabel(P.date)}. Check kar ke "Haan, save karo" dabayein. Category ya wallet badalna ho to likh dein, jaise "entertainment mein daal do".`)}
function jaSmsHtml(k){const P=JSMS[k];if(!P)return '';const T=P.type;const st=P.state;
  const info=`<table class="tt"><tbody><tr><td>${tr('Amount','Raqam')}</td><td class="r num"><b>${esc(fm(P.amount))}</b> · ${T==='income'?tr('Income','Kamai'):tr('Expense','Kharcha')}</td></tr><tr><td>${tr('Date','Tareekh')}</td><td class="r">${esc(dLabel(P.date))}${P.time?' · '+esc(P.time.slice(0,5)):''}</td></tr><tr><td>${tr('Note','Note')}</td><td class="r">${esc(P.desc||'—')}</td></tr>${st==='wait'?'':`<tr><td>Category</td><td class="r"><b>${esc(jaCN(T,P.cat))}</b></td></tr><tr><td>Wallet</td><td class="r"><b>${esc(accName(P.acc))}</b></td></tr>`}</tbody></table>`;
  if(st!=='wait')return `<div class="chx">${info}${st==='done'?`<div class="row" style="gap:8px;margin-top:10px;align-items:center"><span class="grow" style="color:var(--grn);font-weight:700">${ic('check')} ${tr('Saved','Save ho gaya')}</span><button class="btn o" data-act="jsmsundo" data-k="${k}" style="width:auto;min-height:36px;padding:0 14px">Undo</button></div>`:`<div class="mut sm" style="margin-top:8px">${st==='undone'?tr('Undone, the entry was removed.','Undo ho gaya, entry hata di.'):tr('Cancelled, nothing saved.','Cancel kar diya, kuch save nahi hua.')}</div>`}</div>`;
  const sel=(f,opts)=>`<select class="inp" data-chg="jsms" data-k="${k}" data-f="${f}" style="min-height:38px;margin-top:4px">${opts}</select>`;
  return `<div class="chx">${info}<div class="sm" style="margin-top:8px">Category</div>${sel('cat',(S.cats[T]||[]).map(c=>`<option value="${esc(c.id)}"${c.id===P.cat?' selected':''}>${esc(c.name)}</option>`).join(''))}<div class="sm" style="margin-top:6px">Wallet</div>${sel('acc',(P.acc?'':`<option value="">${tr('Pick a wallet','Wallet chunein')}</option>`)+visAcc('money').map(a=>`<option value="${esc(a.id)}"${a.id===P.acc?' selected':''}>${esc(a.name)}</option>`).join(''))}
    ${P.accGuess?`<div class="mut sm" style="margin-top:4px">${tr('The message did not name a wallet I know, so check the wallet.','Message mein koi pehchana hua wallet nahi tha, wallet check kar lein.')}</div>`:''}${P.dup?`<div class="sm" style="margin-top:6px;color:var(--red)">${tr('An entry with the same amount and date already exists. Save only if this is a different one.','Isi raqam aur tareekh ki entry pehle se he. Sirf tab save karein agar ye alag he.')}</div>`:''}
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn s" data-act="jsmssave" data-k="${k}" style="flex:1">${ic('check')} ${tr('Yes, save it','Haan, save karo')}</button><button class="btn o" data-act="jsmsty" data-k="${k}" style="width:auto;min-height:40px;padding:0 10px">${T==='income'?tr('It is an expense','Kharcha he'):tr('It is income','Kamai he')}</button><button class="btn o" data-act="jsmsno" data-k="${k}" style="width:auto;min-height:40px;padding:0 12px">${tr('No','Nahi')}</button></div></div>`}
function jaSmsRedraw(k){for(const m of CH.msgs)if(m.jsk===k)m.html=jaSmsHtml(k);refreshSheet()}
function jaSmsRule(P){const core=bkCore(P.desc);if(core)BK().rules[(P.type==='income'?'in':'out')+':'+core]=(P.type==='income'?'i:':'x:')+P.cat}
function jaSmsSave(k){const P=JSMS[k];if(!P||P.state!=='wait')return false;if(!P.acc||!acc(P.acc)){toast(tr('Pick a wallet first','Pehle wallet chunein'));return false}
  const t={id:uid(),type:P.type,amount:P.amount,acc:P.acc,cat:P.cat,date:P.date,time:P.time||nowTime(),tags:[],desc:P.desc,loc:'',event:'',created:Date.now(),src:'sms'};S.txs.push(t);P.tx=t.id;P.state='done';jaSmsRule(P);save();render();jaSmsRedraw(k);toast(tr('Saved','Save ho gaya'));return true}
function jaSmsUndo(k){const P=JSMS[k];if(!P||P.state!=='done')return;S.txs=S.txs.filter(t=>t.id!==P.tx);P.state='undone';save();render();jaSmsRedraw(k);toast(tr('Undone','Undo ho gaya'))}
function jaSmsType(k){const P=JSMS[k];if(!P||P.state!=='wait')return;P.type=P.type==='income'?'expense':'income';P.cat=jaSmsCat(P.type,P.desc);jaSmsRedraw(k)}
/* one category named in a sentence: exact name first, then a word of the name, then group words */
function jaCatPick(q,T){const cs=S.cats[T]||[];const has=x=>x&&q.includes(' '+String(x).toLowerCase()+' ');
  let c=cs.find(c=>has(c.name)||has(c.en)||has(c.ur));if(c)return c;
  c=cs.find(c=>cnm(c).split(/[ &\/()]+/).filter(x=>x.length>3&&!CATSTOP.test(x)).some(x=>q.includes(' '+x)));if(c)return c;
  const m=catMatch(q,T);return m.length?m[0]:null}
/* follow-up words for the last bank-SMS card: "is ki entertainment me entry bana do", "meezan se", "haan save karo", "nahi" */
function jaSmsFollow(raw){const k=CH.lastSms,P=k&&JSMS[k];if(!P||P.state==='cancel'||P.state==='undone'||/\d/.test(raw))return null;const q=' '+raw.toLowerCase().replace(/[?!.,]/g,' ').replace(/\s+/g,' ')+' ';
  if(raw.length>120||/ (kitna|kitne|kitni|compare|chart|graph|report|pdf|excel|balance|total|kul) /.test(q))return null;
  if(!/ (is ki|iski|is ko|isko|is ka|iska|ye|yeh|isay|ise|entry|daal|dal|dalo|daalo|kar do|krdo|kardo|karo|category|wallet|save|haan|han|ha|yes|ji|ok|okay|theek|thik|nahi|nahin|no|cancel|mat|mein|me|main|se|sy) /.test(q))return null;
  const c=jaCatPick(q,P.type);const ws=visAcc('money').filter(a=>a.name.toLowerCase().split(/[^a-z0-9]+/).some(w=>w.length>=3&&!/^(bank|limited|account|wallet|ltd)$/.test(w)&&q.includes(' '+w+' ')));const w=ws.length===1?ws[0]:null;
  const no=/ (nahi|nahin|no|cancel|mat karo|mat banao|rehne do|chhoro|chodo) /.test(q)&&!c&&!w;const yes=/ (haan|han|ha|yes|ji|ok|okay|theek|thik|save|entry|bana do|banado|bnado|kar do|krdo|kardo|daal do|dal do|daal|dalo|daalo) /.test(q);
  if(!c&&!w&&!no&&!yes)return null;const what=[];
  if(P.state==='wait'){if(no){P.state='cancel';jaSmsRedraw(k);return{r:'a',t:tr('Cancelled, nothing saved.','Cancel kar diya, kuch save nahi hua.'),src:'local'}}
    if(c){P.cat=c.id;what.push(c.name)}if(w){P.acc=w.id;P.accGuess=false;what.push(w.name)}
    if(yes&&jaSmsSave(k))return{r:'a',t:tr(`Saved: ${fm(P.amount)} in ${jaCN(P.type,P.cat)}, wallet ${accName(P.acc)}. Undo is on the card.`,`Save ho gaya: ${fm(P.amount)} ${jaCN(P.type,P.cat)} mein, wallet ${accName(P.acc)}. Undo card par he.`),html:jaSmsHtml(k),jsk:k,src:'local'};
    jaSmsRedraw(k);return{r:'a',t:tr(`Changed to ${what.join(', ')}. Tap Save to keep it.`,`${what.join(', ')} kar diya. Rakhne ke liye "Haan, save karo" dabayein.`),html:jaSmsHtml(k),jsk:k,src:'local'}}
  if(P.state==='done'&&(c||w)){const t=S.txs.find(x=>x.id===P.tx);if(!t)return null;if(c){P.cat=t.cat=c.id;what.push(c.name)}if(w){P.acc=t.acc=w.id;what.push(w.name)}jaSmsRule(P);save();render();jaSmsRedraw(k);
    return{r:'a',t:tr(`Done, the entry is now ${what.join(', ')}.`,`Ho gaya, entry ab ${what.join(', ')} mein he.`),html:jaSmsHtml(k),jsk:k,src:'local'}}
  return null}
function jaSmsAsk(q){const p=jaSmsParse(q);if(p&&p.bad)return{r:'a',t:tr('This looks like an OTP or a declined / failed message, so I did not make an entry.','Ye OTP ya declined / failed message lagta he, is liye entry nahi banayi.'),src:'local'};
  if(p){const k=jaSmsNew(p);return{r:'a',t:jaSmsTxt(k),html:jaSmsHtml(k),jsk:k,src:'local'}}return jaSmsFollow(q)}
/* iPhone Shortcuts / links: https://.../Jeb/?sms=<message> opens Jeb AI with the entry ready to confirm */
const JASMSQ={v:(()=>{try{const u=new URL(location.href);const s=u.searchParams.get('sms');if(s){u.searchParams.delete('sms');history.replaceState(null,'',u.pathname+u.search+u.hash)}return s?String(s).slice(0,900):''}catch(e){return ''}})()};
function jaSmsStart(){if(!JASMSQ.v)return;const s=JASMSQ.v;JASMSQ.v='';setTimeout(()=>{try{closeAll();openSheet(chatSheet())}catch(e){console.warn('sms start',e)}chatAsk(s)},900)}

