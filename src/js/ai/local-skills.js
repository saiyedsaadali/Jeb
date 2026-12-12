/* ---- free local skills: dates, find, move/delete, how-to, answer memory ---- */
const CHMN=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
function chDates(q){const out=[];const t=today(),cy=+t.slice(0,4),cm=+t.slice(5,7);let s=q;
  s=s.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g,(m,y,mo,d)=>{out.push({i:s.indexOf(m),d:`${y}-${mo}-${d}`});return ' '.repeat(m.length)});
  const re=/\b(\d{1,2})(?:st|nd|rd|th)? ?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?(?:,? (20\d\d))?\b/g;let m;
  while((m=re.exec(s))){const mo=CHMN.indexOf(m[2])+1,d=+m[1];let y=m[3]?+m[3]:(mo>cm?cy-1:cy);if(d>=1&&d<=31)out.push({i:m.index,d:`${y}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`})}
  const re2=/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* (\d{1,2})(?:st|nd|rd|th)?\b/g;while((m=re2.exec(s))){const mo=CHMN.indexOf(m[1])+1,d=+m[2];if(d<=31&&!out.some(o=>Math.abs(o.i-m.index)<4))out.push({i:m.index,d:`${mo>cm?cy-1:cy}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`})}
  if(/ (aaj|today) /.test(' '+q+' '))out.push({i:q.search(/aaj|today/),d:t});if(/ (kal|yesterday) /.test(' '+q+' ')){const x=new Date(t+'T12:00:00');x.setDate(x.getDate()-1);out.push({i:q.search(/kal|yesterday/),d:x.toISOString().slice(0,10)})}
  return out.sort((a,b)=>a.i-b.i).map(o=>o.d)}
const chAmts=q=>{const s=q.replace(/\b\d{1,2}(?:st|nd|rd|th)? ?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/g,' ').replace(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d{1,2}\b/g,' ').replace(/\b20\d\d\b/g,' ');return (s.match(/\d[\d,]*(\.\d+)?/g)||[]).map(x=>+x.replace(/,/g,'')).filter(v=>v>=10)};
function chPick(q,date){let L=S.txs.filter(t=>!date||t.date===date);const cs=[...chCats(q,'expense'),...chCats(q,'income')];if(cs.length){const ids=new Set(cs.map(c=>c.id));L=L.filter(t=>ids.has(t.cat))}
  const a=chAmts(q);if(a.length)L=L.filter(t=>a.some(v=>Math.abs(t.amount-v)<1));return L.sort(sortTx)}
const chList=L=>L.slice(0,15).map(t=>{const i=txInfo(t);return `• ${dLabel(t.date)} · ${i.title} · ${f0(t.amount)}${t.desc?' · '+t.desc:''}`}).join('\n')+(L.length>15?`\n… aur ${L.length-15}`:'');
function chSkills(q,raw){const ds=chDates(q);const edit=/ (badal|badlo|badla|change|convert|move|shift|kar do|kardo|krdo|karo|kro|set|le jao|daal do|dal do) /.test(q),del=/ (delete|hata|hatao|hata do|mita|mitao|remove) /.test(q);
  const ref=/ (in ko|inko|inhe|inhein|in ki|unko|un ko|yeh|ye|wo|woh|in |is ko|isko|isey|ise) /.test(q);
  if(del&&(ds.length||ref&&CH.lastIds)){const L=ds.length?chPick(q,ds[0]):S.txs.filter(t=>CH.lastIds.includes(t.id));if(!L.length)return `${ds[0]?dLabel(ds[0])+' ko':'Wahan'} aisi koi entry nahi mili.`;
    chPropose({changes:L.slice(0,60).map(t=>({id:t.id,delete:true}))});const k=CHPEND;CHPEND=null;return{t:`${L.length} entries delete karne ka preview. Check kar ke "Haan, save karo" dabayein.`,html:chPreview(k),pk:k}}
  if(edit&&ds.length&&(ds.length>=2||ref&&CH.lastIds)){const target=ds[ds.length-1];const L=ds.length>=2?chPick(q,ds[0]):S.txs.filter(t=>CH.lastIds.includes(t.id));if(!L.length)return `${dLabel(ds[0])} ko aisi koi entry nahi mili.`;
    chPropose({changes:L.slice(0,60).map(t=>({id:t.id,date:target}))});const k=CHPEND;CHPEND=null;CH.lastIds=L.map(t=>t.id);return{t:`${L.length} entries ki tareekh ${dLabel(target)} karne ka preview. Check kar ke "Haan, save karo" dabayein.`,html:chPreview(k),pk:k}}
  if(!edit&&!del&&ds.length&&/ (entry|entries|kharch|kharcha|kya|dikhao|list|batao|hui|huye|hue|hai|he) /.test(q)&&!/ (chart|graph|compare|average) /.test(q)){const L=chPick(q,ds[0]);CH.lastIds=L.map(t=>t.id);if(!L.length)return `${dLabel(ds[0])} ko koi entry nahi.`;
    const tot=L.reduce((a,t)=>a+(txInfo(t).sign<0?t.amount:0),0);return `${dLabel(ds[0])} ki ${L.length} entries${tot?` (kharcha ${chMoney(tot)})`:''}:\n${chList(L)}\n\nInhe badalna ho to likhein, jaise "inko 30 Nov kar do" ya "inko delete karo".`}
  return null}
const CHHOW=[[/ (entry|kharcha|kharch) .*(kaise|kese|how)|(kaise|kese|how) .*(entry|add)/,'Entry: neeche + dabayein, type chunein (kharcha, kamai, transfer, udhaar), raqam, wallet aur category daal kar Save. Ya "Bol kar entry karein" mein bolein/likhein, jaise "petrol 3000 cash se".'],
 [/ (gmail|email|settlement|contract)/,'Gmail se trades: Menu > Jeb Invest > Portfolio mein "Gmail se lo". "Sirf naye emails" naye laata he, "Saara purana bhi" sab check karta he. Dividend warrants bhi aa jate hain.'],
 [/ (rate|price|qeemat|keemat).*(share|psx|stock)|(share|psx|stock).*(rate|price)/,'Share ke rate: Jeb Invest mein "Aaj ke rate daalein" dabayein aur PSX page ka text paste karein, ya PSX ka "Closing Rate Summary" PDF upload karein.'],
 [/ (gold|sona).*(rate|price)|(rate|price).*(gold|sona)/,'Gold rate: Menu > Jeb Gold > "Rate badlein" mein 24K ka 1 tola rate likhein. Baqi karat khud ban jate hain. Ya mujhe likhein "gold rate 400000 kar do".'],
 [/ (theme|rang|color|colour|dark|light|background)/,'Theme: Menu mein neeche "Theme". 7 tayyar themes, "Apna" se do rang chunein, Background chunein, aur Phone jaisa / Din / Raat. Ya mujhe likhein "theme samandar kar do".'],
 [/ (drive|backup|save kahan|data kahan)/,'Data: Jeb har badlav ke baad Google Drive ke "Jeb" folder mein save karta he aur kholte waqt sab se naya data wahan se leta he. Menu > Google Drive se abhi save bhi kar sakte hain.'],
 [/ (pin|passcode|password|lock)/,'PIN: Menu > Settings mein passcode lagayein. Ek se zyada users hon to har user ka PIN zaroori he.'],
 [/ (category|categories)/,'Categories: Menu > Categories mein add karein, naam badlein ya hatayein.'],
 [/ (csv|excel|upload|import|hysab)/,'File upload: Menu > Upload file se HysabKytab ki Excel/CSV file daalein. Download file se wapas Excel mein le sakte hain.'],
 [/ (travel|ticket|flight|bus|hotel)/,'Travel: Menu > Jeb Travel. Kahan se, kahan, tareekh daal kar "Kiraye aur hotels dekhein". Flights, bus, train aur hotels ki sites ke links milte hain.'],
 [/ (budget|limit)/,'Budget: Wallets tab mein "Limits" se har category ki mahana had rakhein.'],
 [/ (goal|savings|bachat)/,'Savings goal: Wallets tab mein "Goals" se naya goal banayein.'],
 [/ (size|zoom|chhota|bara|bada)/,'Size: Menu > Display size se sab kuch chhota ya bara karein. Default 80% he.']];
function chHow(q){if(!/ (kaise|kese|kaisay|how|kahan|kahaan|where|tareeqa|tarika|kya karun|kya karoon) /.test(q))return null;const f=CHHOW.find(([re])=>re.test(q));return f?f[1]:null}
const chKey=q=>q.toLowerCase().replace(/[^a-z0-9؀-ۿ ]/g,' ').replace(/\s+/g,' ').trim();
function chMemGet(q){try{const m=JSON.parse(localStorage.getItem(skey('hk_chmem'))||'{}');const e=m[chKey(q)];if(e&&e.rev===S.rev&&Date.now()-e.at<7*864e5)return e.t}catch(e){}return null}
function chMemPut(q,t){try{const m=JSON.parse(localStorage.getItem(skey('hk_chmem'))||'{}');m[chKey(q)]={t,rev:S.rev,at:Date.now()};const ks=Object.keys(m);if(ks.length>60)for(const k of ks.sort((a,b)=>m[a].at-m[b].at).slice(0,ks.length-60))delete m[k];localStorage.setItem(skey('hk_chmem'),JSON.stringify(m))}catch(e){}}
/* chat follow-ups: remember what the last question was about (type, category, period) */
const CHTYPE=/ (kharch|kharcha|kharche|kharchay|kharach|expense|expenses|spend|spent|kamai|kamaai|income|salary|aamdani|amdani|earning|portfolio|share|shares|stock|stocks|dividend|udhar|udhaar|qarz|sona|gold|tola|balance|wallet|wallets|paise) /;
const chHasSubj=q=>CHTYPE.test(q)||chCats(q,'expense').length>0||chCats(q,'income').length>0;
function chSubj(q){const keep=[];const words=q.trim().split(' ');const cn=[...(S.cats.expense||[]),...(S.cats.income||[])].flatMap(c=>cnm(c).split(/[ &\/()]+/).filter(x=>x.length>3));
  for(let i=0;i<words.length;i++){const w=words[i],s=' '+w+' ';
    if(CHTYPE.test(s)||cn.some(x=>w.startsWith(x))||Object.values(CHKW).some(re=>re.test(s))||Object.values(GRPW).some(re=>re.test(s))||/^(20\d\d|saal|year|sal)$/.test(w))keep.push(w);
    else if(/^(pichle|pichla|last|is)$/.test(w)&&/^(saal|year|sal)$/.test(words[i+1]||''))keep.push(w)}
  return keep.join(' ')}
const CHPER=/\b((pichle|pichla|pichhle|last|past|guzishta|agle) ?\d{0,2} ?(mah[iy]n[ey]?|months?|mhine|maheene|saal|years?|sal|hafte|hafton|weeks?|din|days?)|\d{1,2} ?(mah[iy]n[ey]?|months?|mhine|maheene|saal|years?|hafte|weeks?|din|days?)|20\d\d|is (mahine|saal|hafte|sal)|this (month|year|week)|(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*|aaj|kal|today|yesterday|shuru se|ab tak|all time)\b/g;
const chPerTok=q=>(q.match(CHPER)||[]).join(' ');
function chFollow(raw){if(!CH.lastQ||/[؀-ۿ]/.test(raw))return raw;const q=' '+raw.toLowerCase().replace(/[?!.,]/g,' ')+' ';if(chHasSubj(q))return raw;
  if(/ (pdf|excel|xlsx|sheet|report|history|dashboard|summary) /.test(q)&&!/ (iska|iski|iske|inka|inki|inke|yeh|ye|isi|usi|uska|uski|uske|wohi|wahi) /.test(q))return raw;
  let sub=chSubj(CH.lastQ);if(!sub)return raw;const hasP=!!chPerTok(q);
  if(hasP)sub=sub.split(' ').filter(w=>!/^(20\d\d|saal|year|sal|pichle|pichla|last|is)$/.test(w)).join(' ');
  const per=hasP?'':chPerTok(CH.lastQ);
  return [raw,sub,per].filter(Boolean).join(' ')}
function chPer(q){const cm=curMonth(),cy=+cm.slice(0,4);const yy=(q.match(/ (20\d\d) /)||[])[1];const nm=q.match(/ (\d{1,2}) ?(mah[iy]n[ey]?|months?|mhine) /);
  const pm=y=>{const o=[];for(let m=1;m<=12;m++){const M=y+'-'+String(m).padStart(2,'0');if(M>cm)break;o.push(M)}return o};
  if(yy)return{ms:pm(+yy),lbl:yy+(+yy===cy?tr(' (so far)',' (ab tak)'):'')};if(/ (pichle|pichla|last) (saal|year|sal) /.test(q))return{ms:pm(cy-1),lbl:String(cy-1)};
  if(/ (saal|year|sal) /.test(q))return{ms:pm(cy),lbl:cy+tr(' (so far)',' (ab tak)')};if(nm){const inc=!/ (pichle|pichla|pichhle|last|past|guzishta) /.test(q)||/ (is mahine samet|including|is mahine ke saath) /.test(q);const ms=chMonths(Math.min(36,+nm[1]),inc);return{ms,lbl:tr('last '+ms.length+' months','pichle '+ms.length+' mahine')+(inc?'':tr(' (excluding this month)',' (is mahine ke ilawa)'))}}
  const MN=chMonNames(q);if(MN.length)return{ms:MN,lbl:MN.length===1?monthLabel(MN[0]):MN.map(monthLabel).join(', ')};
  if(/ (is mahine|iss mahine|this month|current month|pichle mahine|pichla mahina|pichhle mahine|last month|previous month) /.test(q)){const M=chMonth(q);return{ms:[M],lbl:monthLabel(M)}}
  const f=chFirst();if(!f)return{ms:[],lbl:''};const ms=[];let [y,m]=f.split('-').map(Number);while(true){const M=y+'-'+String(m).padStart(2,'0');ms.push(M);if(M>=cm)break;m++;if(m>12){m=1;y++}}
  return ms.length>24?{ms:ms.slice(-24),lbl:tr('last 24 months','pichle 24 mahine')}:{ms,lbl:tr('since the start','shuru se ab tak')}}
/* month names written in full or short (nov, november, nov 2025); not words that only start like one (maybe, march past) */
const chMonNames=q=>{const N=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];const cm=curMonth(),y=+cm.slice(0,4),mo=+cm.slice(5,7);const out=new Set();const re=/ (jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december)(?: (20\d\d))?(?= )/g;let m;
  while((m=re.exec(q))){const w=m[1].slice(0,3);const i=N.indexOf(w);if(w==='may'&&!m[2]&&!/ (kharch|kharcha|expense|kamai|income|mein|me|ka|ki|ke|month|mahine) /.test(q))continue;const yy=m[2]?+m[2]:(i+1>mo?y-1:y);out.add(yy+'-'+String(i+1).padStart(2,'0'))}return [...out].sort()};
const CHMW=/ (months? ?wise|mahine ?wise|mahina ?wise|mahinay wise|monthwise|har mahine ka|har mahine|month by month|mahine (aur|or|and)|months? (and|aur|or|&)) /;
const CHCW=/ (category|categories|catagory|catagories|catogery|categry|cetegory|category ?wise|categorywise|har category|kis category|kaun si category) /;
/* month × category table for any subject and period */
function chMonthCat(q){const {T,ids,what,cs}=chTW(q);if(cs.length===1&&!chPerTok(q)&&!/ (category ?wise|categorywise|har category|kis category|kaun si category|categories) /.test(q))return chMonthwise(q);let ms,lbl;if(chPerTok(q)){({ms,lbl}=chPer(q))}else{ms=[curMonth()];lbl=monthLabel(ms[0])}
  if(!ms.length)return tr('No records yet.','Abhi koi record nahi.');
  const L=ms.flatMap(M=>monthTx(M)).filter(t=>t.type===T&&(!ids||ids.has(t.cat)));if(!L.length)return tr(`${what}, ${lbl}: no entries.`,`${what}, ${lbl}: koi entry nahi.`);
  const MC={},CT={};for(const t of L){const M=t.date.slice(0,7);(MC[t.cat]=MC[t.cat]||{})[M]=(MC[t.cat][M]||0)+t.amount;CT[t.cat]=(CT[t.cat]||0)+t.amount}
  const keys=Object.keys(CT).sort((a,b)=>CT[b]-CT[a]);const mt=ms.map(M=>L.filter(t=>t.date.startsWith(M)).reduce((a,t)=>a+t.amount,0));const tot=mt.reduce((a,v)=>a+v,0);const n=ms.length;
  const nm=k=>(cat(T,k)||{}).name||tr('Other','Baqi');const rng=n>1?` (${monthLabel(ms[0])} – ${monthLabel(ms[n-1])})`:'';
  let t=tr(`${what}, ${lbl}${rng}: total ${chMoney(tot)}`+(n>1?`, average ${chMoney(tot/n)} a month.`:'.'),`${what}, ${lbl}${rng}: kul ${chMoney(tot)}`+(n>1?`, average ${chMoney(tot/n)} har mahine.`:'.'));
  if(keys.length>1)t+='\n\n'+tr('By category:','Category wise:')+'\n'+keys.map(k=>`• ${nm(k)}: ${chMoney(CT[k])}`+(n>1?` (avg ${chMoney(CT[k]/n)})`:'')).join('\n');
  if(n>1)t+='\n\n'+tr('By month:','Mahine wise:')+'\n'+ms.map((M,i)=>{const top=keys.filter(k=>(MC[k]||{})[M]).sort((a,b)=>MC[b][M]-MC[a][M]).slice(0,3).map(k=>nm(k)+' '+f0(MC[k][M])).join(', ');return `• ${monthLabel(M)}: ${chMoney(mt[i])}`+(top?' · '+top:'')}).join('\n');
  const yr=ms[0].slice(0,4)!==ms[n-1].slice(0,4);const sh=M=>MON[+M.slice(5)-1]+(yr?"'"+M.slice(2,4):'');
  const html=n>1?`<div class="chx" style="overflow-x:auto" data-noi18n><table class="tt" style="font-size:11.5px;white-space:nowrap"><thead><tr><th>${tr('Category','Category')}</th>${ms.map(M=>`<th class="r">${sh(M)}</th>`).join('')}<th class="r">${tr('Total','Kul')}</th></tr></thead><tbody>${keys.map(k=>`<tr><td>${esc(nm(k))}</td>${ms.map(M=>`<td class="r num">${(MC[k]||{})[M]?esc(f0(MC[k][M])):'–'}</td>`).join('')}<td class="r num"><b>${esc(f0(CT[k]))}</b></td></tr>`).join('')}<tr><td><b>${tr('Total','Kul')}</b></td>${mt.map(v=>`<td class="r num"><b>${esc(f0(v))}</b></td>`).join('')}<td class="r num"><b>${esc(f0(tot))}</b></td></tr></tbody></table></div>`:'';
  return{t,html}}
function chTW(q){const T=/ (kamai|kamaai|income|salary|aamdani|amdani) /.test(q)&&!/ (kharch|kharcha|expense)/.test(q)?'income':'expense';const cs=chCats(q,T);return{T,ids:cs.length?new Set(cs.map(c=>c.id)):null,cs,what:cs.length?cs.map(c=>c.name).join(', '):(T==='income'?'Kamai':'Kharcha')}}
function chMonthwise(q){const {T,ids,what}=chTW(q);const {ms,lbl}=chPer(q);if(!ms.length)return `${lbl||'Is waqt'} ka koi record nahi.`;
  const vals=ms.map(M=>chSum(monthTx(M),T,ids));const tot=vals.reduce((a,v)=>a+v,0);
  return{t:`${what}, ${lbl}, mahine wise:\n`+ms.map((M,i)=>`• ${monthLabel(M)}: ${chMoney(vals[i])}`).join('\n')+`\nKul ${chMoney(tot)}, average ${chMoney(tot/ms.length)} har mahine.`,html:chChart(ms.map(M=>MON[+M.slice(5)-1]+(ms.length>12?"'"+M.slice(2,4):'')),[{name:what,vals}])}}
function chYear(q){const {T,ids,cs,what}=chTW(q);const {ms,lbl}=chPer(q);if(!ms.length)return `${lbl} ka koi record nahi.`;
  const L=ms.flatMap(M=>monthTx(M)).filter(t=>t.type===T&&(!ids||ids.has(t.cat)));const tot=L.reduce((a,t)=>a+t.amount,0);
  let out=`${what}, ${lbl}: kul ${chMoney(tot)} (${L.length} entries). Average ${chMoney(tot/ms.length)} har mahine (${ms.length} mahine).`;
  if(cs.length!==1&&L.length){const by={};for(const t of L)by[t.cat]=(by[t.cat]||0)+t.amount;out+='\n'+Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,cs.length?12:5).map(([k,v])=>`• ${(cat(T,k)||{}).name||'Baqi'}: ${chMoney(v)}`).join('\n')}
  return out+'\n\nMahine wise dekhna ho to likhein "month wise".'}
