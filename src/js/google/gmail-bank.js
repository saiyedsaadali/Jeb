/* ---------- Bank emails (HabibMetro, Meezan) → Jeb entries, always reviewed first. Apple charges (APPLE.COM/BILL on the card) → Subscriptions ---------- */
const BKQ='(from:eservice@habibmetro.com OR from:no-reply@meezanbank.com) -subject:(login OR "log in" OR logged OR otp OR verification OR password OR "one-time" OR decline OR declined OR registration OR unsuccessful OR failed)';
let BKBUSY=false,BKP=null;
const BK=()=>{S.bk=S.bk||{};const b=S.bk;b.seen=b.seen||[];b.rules=b.rules||{};b.me=b.me||[];b.map=b.map||{};return b};
const BKMON=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
function bkB64(s){try{return new TextDecoder().decode(b64bytes(String(s).replace(/\s+/g,'')))}catch(e){return ''}}
function bkQP(s){return String(s).replace(/=\r?\n/g,'').replace(/(?:=[0-9A-F]{2})+/gi,m=>{try{return new TextDecoder().decode(new Uint8Array(m.split('=').filter(Boolean).map(h=>parseInt(h,16))))}catch(e){return ''}})}
function bkHtml(h){return String(h).replace(/<(style|script|head)[\s\S]*?<\/\1>/gi,' ').replace(/<br\s*\/?>|<\/(p|div|tr|td|li|h\d|table)>/gi,'\n').replace(/<[^>]+>/g,' ').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&gt;/gi,'>').replace(/&lt;/gi,'<').replace(/&quot;/gi,'"').replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(+n))}
function bkMime(txt,d=0){const k=txt.search(/\r?\n\r?\n/);if(k<0)return{plain:txt,html:''};const h=txt.slice(0,k);let body=txt.slice(k).replace(/^\r?\n\r?\n/,'');
  const ct=(h.match(/^content-type:\s*([^;\r\n]+)/im)||[])[1]||'text/plain';const bd=(h.match(/boundary="?([^";\r\n]+)"?/i)||[])[1];
  if(/multipart/i.test(ct)&&bd&&d<5){let plain='',html='';for(const p of body.split('--'+bd)){if(/^--/.test(p)||!p.trim())continue;const r=bkMime(p.replace(/^\r?\n/,''),d+1);plain=plain||r.plain;html=html||r.html}return{plain,html}}
  const enc=(h.match(/^content-transfer-encoding:\s*(\S+)/im)||[])[1]||'';if(/base64/i.test(enc))body=bkB64(body);else if(/quoted/i.test(enc))body=bkQP(body);
  return /html/i.test(ct)?{plain:'',html:body}:{plain:body,html:''}}
function bkRaw(raw){const txt=bkB64(String(raw).replace(/-/g,'+').replace(/_/g,'/'));const k=txt.search(/\r?\n\r?\n/);const hd=k<0?'':txt.slice(0,k);
  const hv=n=>((hd.match(new RegExp('^'+n+':\\s*(.*(?:\\r?\\n[ \\t].*)*)','im'))||[])[1]||'').replace(/\s+/g,' ').trim();const r=bkMime(txt);
  return{text:r.plain.trim()?r.plain:bkHtml(r.html),date:hv('Date'),from:hv('From')}}
async function bkText(mid){let p={};try{const r=await gmCall('get_message',{messageId:mid,messageFormat:'RAW'});p=r.payload||{}}catch(e){if(e&&/g_login|g_http|needs_reauth|server_not_connected/.test(e.code||''))throw e}
  const raw=typeof p.raw==='string'?p.raw:(p.message&&p.message.raw)||'';if(raw)return bkRaw(raw);
  const r=await gmCall('get_message',{messageId:mid,messageFormat:'PLAIN_TEXT'});const q=r.payload||{};return{text:String(q.plaintextBody||q.snippet||''),date:String(q.date||''),from:String(q.sender||'')}}
function bkDate(t,ed){const E=ed&&!isNaN(new Date(ed))?new Date(ed):new Date();const mi=s=>BKMON.indexOf(String(s).slice(0,3).toLowerCase())+1;let m;
  const tt=t.match(/Transaction Time\s*:\s*(\d{1,2}):(\d{2})/i)||t.match(/at (\d{1,2}):(\d{2}) on/i);
  if(m=t.match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/))return{date:m[1]+'-'+m[2]+'-'+m[3],time:m[4]+':'+m[5]+':00'};
  if((m=t.match(/(\d{1,2})-([A-Za-z]{3})-(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/))&&mi(m[2])){const h=m[4]?[m[4],m[5]]:tt?[tt[1],tt[2]]:null;return{date:m[3]+'-'+pad(mi(m[2]))+'-'+pad(m[1]),time:h?pad(h[0])+':'+h[1]+':00':''}}
  if((m=t.match(/\b([A-Za-z]{3}) (\d{1,2}) (\d{4}) (\d{1,2}):(\d{2})/))&&mi(m[1]))return{date:m[3]+'-'+pad(mi(m[1]))+'-'+pad(m[2]),time:pad(m[4])+':'+m[5]+':00'};
  if(m=t.match(/DT:(\d{2})(\d{2})(?:,(\d{2})(\d{2})(\d{2}))?/)){let y=E.getFullYear();if(+m[1]>E.getMonth()+1)y--;return{date:y+'-'+m[1]+'-'+m[2],time:m[3]?m[3]+':'+m[4]+':'+m[5]:''}}
  return{date:ymd(E),time:pad(E.getHours())+':'+pad(E.getMinutes())+':00'}}
function bkParse(text,from,ed){const t=String(text||'').replace(/[*|]/g,' ').replace(/\s+/g,' ').trim();const n=s=>+String(s).replace(/,/g,'');
  const bank=/meezan/i.test(from)?'mbl':/habib/i.test(from)?'hmb':'';if(!bank||/declined|not permitted|unsuccessful|one-time|\bOTP\b/i.test(t))return null;
  const D=bkDate(t,ed);let m,o=null;const R=(dir,amount,who,kind,x)=>({bank,dir,amount:Math.round(amount*100)/100,who:String(who||''),kind:kind||'',...D,...(x||{})});
  if(bank==='hmb'){
    if(m=t.match(/credited with Amount PKR:?\s*([\d,.]+).*?Sender\s*\(\s*([^)]*?)\s*\)/i))o=R('in',n(m[1]),m[2],/CENTRAL DEPOSITORY|\bDIV\b|DIVIDEND/i.test(m[2])?'div':'');
    else if(m=t.match(/Funds of PKR\s*([\d,.]+)\s*have been transferred to A\/C\s*\S+\s*\(Title:\s*([^)]*)\)/i))o=R('out',n(m[1]),m[2]);
    else if(m=t.match(/PKR\s*([\d,.]+)\s*sent to (.+?) from your HMB/i))o=R('out',n(m[1]),m[2]);
    else if(m=t.match(/Amount Transferred\s*:\s*PKR\s*([\d,.]+)/i))o=R('out',n(m[1]),((t.match(/To Account Title\s*:\s*(.+?)(?: Thank you|$)/i)||[])[1]||'')+' '+((t.match(/To Bank\s*:\s*(.+?) To Account/i)||[])[1]||''));
    else if(m=t.match(/Amount Paid\s*:\s*PKR\s*([\d,.]+)/i))o=R('out',n(m[1]),(t.match(/Company\s*:\s*(.+?) Consumer/i)||[])[1]||'Bill','bill');
    else if(m=t.match(/PKR\s*([\d,.]+)\s*rec(?:ie|ei)ved from (.+?) A\/C/i))o=R('in',n(m[1]),m[2],/CENTRAL DEPOSITORY|\bDIV\b/i.test(m[2])?'div':'');
    else if((m=t.match(/Debit Card\s*\d*\s*has been (?:used|charged|debited)\D*?(PKR|Rs)\.?\s*([\d,.]+).*? at (.+?)(?:\.|$)/i)))o=R('out',n(m[2]),m[3],/apple/i.test(m[3])?'apple':'card')}
  else{
    if(m=t.match(/Merchant Name\/Country:\s*(.+?) Original Transaction Amount/i)){const tot=t.match(/Total PKR Amount:\s*PKR\s*([\d,.]+)/i)||t.match(/PKR Amount:\s*PKR\s*([\d,.]+)/i);const usd=t.match(/Amount in US Dollar:\s*USD\s*([\d.,]+)/i);const org=t.match(/Original Transaction Amount:\s*([A-Z]{3})\s*([\d,.]+)/i);
      if(tot)o=R('out',n(tot[1]),m[1].replace(/>/g,' '),/apple/i.test(m[1])?'apple':'card',{base:org&&org[1]==='PKR'?n(org[2]):0,usd:usd?n(usd[1]):0})}
    else if(m=t.match(/PKR\s*([\d,.]+) has been received in your MBL account.*?received from (.+?)(?: \(| Transaction Date)/i))o=R('in',n(m[1]),m[2]);
    else if(m=t.match(/PKR\s*([\d,.]+) sent to (.+?) \(/i))o=R('out',n(m[1]),m[2]);
    else if(m=t.match(/PKR\s*([\d,.]+) sent from your account.*?Beneficiary Account(?: Title)?\s*:?\s*:?\s*(.+?) Branch/i))o=R('out',n(m[1]),m[2]);
    else if(m=t.match(/PKR\s*([\d,.]+) received to your account.*?Beneficiary Account(?: Title)?\s*:?\s*:?\s*(.+?) Branch/i))o=R('in',n(m[1]),m[2]);
    else if(m=t.match(/PKR\s*([\d,.]+) has been debited/i))o=R('out',n(m[1]),'','card');
    else if(m=t.match(/PKR\s*([\d,.]+) has been credited/i))o=R('in',n(m[1]),'');
    const f=t.match(/Fee:\s*(?:Fee:\s*)?Rs\.?\s*([\d,.]+)/i);if(o&&f&&n(f[1])>0)o.fee=n(f[1])}
  if(!o||!(o.amount>0))return null;o.who=o.who.replace(/-?xxx\w*/gi,' ').replace(/\s+/g,' ').trim();return o}
const BKBANKW=/\b(HABIB|METRO|HABIBMETRO|HMB|MEEZAN|MBL|BANK|LIMITED|LTD|HBL|UBL|MCB|ALLIED|ALFALAH|JAZZ|CASH|EASYPAISA|TELENOR|SADAPAY|NAYAPAY|AC|RAAST|PYMT|KONNECT|CONNECT)\b/g;
const bkCore=w=>String(w||'').toUpperCase().replace(/\S*\d\S*/g,' ').replace(/[^A-Z ]/g,' ').replace(BKBANKW,' ').replace(/\b(MUHAMMAD|MOHAMMAD|MUHAMMED|MOHAMMED|SYED|MR|MRS|MS|M|S)\b/g,' ').replace(/\s+/g,' ').trim();
const bkIsMe=core=>{if(!core)return false;const t=core.split(' ');return BK().me.some(m=>{const mt=String(m).split(' ');return t.every(x=>mt.includes(x))})};
function bkAcc(bank){const b=BK();if(b.map[bank]&&acc(b.map[bank]))return b.map[bank];const re=bank==='hmb'?/habib|hmb|metro/i:/meezan|\bmbl\b/i;const a=visAcc('money').find(a=>re.test(a.name));return a?a.id:''}
function bkOther(who,not){const w=String(who).toLowerCase();const L=[[/habib|hmb|metro/,/habib|hmb|metro/i],[/meezan|\bmbl\b/,/meezan|\bmbl\b/i],[/jazz/,/jazz/i],[/easypaisa|telenor/,/easy ?paisa/i],[/sadapay/,/sada ?pay/i],[/nayapay/,/naya ?pay/i]];
  for(const[k,re]of L)if(k.test(w)){const a=visAcc('money').find(a=>re.test(a.name)&&a.id!==not);if(a)return a.id}return ''}
function bkPerson(who){if(bkIsMe(bkCore(who)))return null;const c=' '+bkCore(who).toLowerCase()+' ';if(c.trim().length<3)return null;const STOP=/^(bhai|invested|investment|gold|solar|notes|savings|cash|bank|baji|uncle|aunty|abbu|ammi)$/;
  return S.accounts.find(a=>a.kind==='person'&&!a.hidden&&a.name.toLowerCase().split(/[^a-z]+/).filter(x=>x.length>=4&&!STOP.test(x)).some(x=>c.includes(' '+x+' ')))||null}
const bkCat=(type,res)=>{const l=S.cats[type]||[];for(const re of res){const c=l.find(c=>re.test(c.name)||re.test(c.en||''));if(c)return c.id}return ''};
const bkOtherCat=type=>type==='expense'?(bkCat('expense',[/^other/i,/other|deegar|mutafarriq/i])||(S.cats.expense[0]||{}).id||''):(bkCat('income',[/other/i,/deegar|mutafarriq/i])||(S.cats.income[0]||{}).id||'');
const bkTitle=s=>String(s).toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase());
function bkEff(t,a){const v=+t.amount||0;if(t.type==='expense')return t.acc===a?-v:0;if(t.type==='income')return t.acc===a?v:0;if(t.type==='transfer')return t.acc===a?-v:t.to===a?v:0;if(t.type==='person'){const s=(t.sub==='lend'||t.sub==='pay')?1:-1;return t.acc===a?-s*v:0}return 0}
function bkDup(r,used){const tol=r.kind==='apple'||r.kind==='card'?Math.max(1,r.amount*0.12):1;const d0=pd(r.date);
  const hit=(a,sign)=>S.txs.find(t=>!used.has(t)&&Math.abs((pd(t.date)-d0)/864e5)<=2&&(()=>{const e=bkEff(t,a);return e*sign>0&&(Math.abs(Math.abs(e)-r.amount)<=tol||(r.base>0&&Math.abs(Math.abs(e)-r.base)<=1))})());
  let t=hit(r.acc,r.dir==='out'?-1:1);if(!t&&r.sel&&r.sel[0]==='t'){const o=r.sel.slice(2);if(o&&o!==r.acc)t=hit(o,r.dir==='out'?1:-1)}return t||null}
function bkDefault(r){const b=BK();const core=bkCore(r.who);const rule=core&&b.rules[r.dir+':'+core];
  const okSel=s=>{if(!s)return false;const[k,x,y]=s.split(':');if(k==='x')return r.dir==='out'&&cat('expense',x);if(k==='i')return r.dir==='in'&&cat('income',x);if(k==='t')return !!acc(x)&&x!==r.acc;if(k==='p')return !!acc(y)&&(r.dir==='out'?/lend|pay/:/borrow|receive/).test(x);return false};
  if(okSel(rule))return rule;
  if(r.kind==='apple')return 'x:'+(bkCat('expense',[/subscri/i,/apple|icloud/i])||'__subs');
  if(r.kind==='bill')return 'x:'+(bkCat('expense',[/bill|utilit/i])||bkOtherCat('expense'));
  if(r.kind==='div')return 'i:'+(bkCat('income',[/dividend/i,/invest/i])||bkOtherCat('income'));
  if(bkIsMe(core)){const o=bkOther(r.who,r.acc)||visAcc('money').find(a=>a.kind==='bank'&&a.id!==r.acc)?.id;if(o)return 't:'+o}
  const p=bkPerson(r.who);if(p){const v=bal()[p.id]||0;return 'p:'+(r.dir==='out'?(v<0?'pay':'lend'):(v>0?'receive':'borrow'))+':'+p.id}
  return r.dir==='out'?'x:'+bkOtherCat('expense'):'i:'+bkOtherCat('income')}
function bkBuild(items){const b=BK();items=items.filter(r=>r.acc).sort((a,c)=>(a.date+a.time).localeCompare(c.date+c.time));
  const ms=r=>+pd(r.date)+(r.time?(+r.time.slice(0,2)*60+ +r.time.slice(3,5))*60000:0);const out=[];
  for(const r of items){const twin=out.find(x=>x.bank===r.bank&&x.dir===r.dir&&Math.abs(x.amount-r.amount)<0.01&&x.date===r.date&&(!x.time||!r.time||Math.abs(ms(x)-ms(r))<=15*60000));if(twin){twin.mids.push(...r.mids);continue}out.push(r)}
  const rows=[];const done=new Set();
  const pk=x=>!/^(apple|card|bill|div|fee)$/.test(x.kind||'');
  for(const r of out){if(done.has(r))continue;
    if(pk(r)){const p=out.find(x=>!done.has(x)&&x!==r&&pk(x)&&x.dir!==r.dir&&x.acc!==r.acc&&Math.abs(x.amount-r.amount)<0.01&&Math.abs(ms(x)-ms(r))<=36*3600000);
      if(p){const o=r.dir==='out'?r:p,i=r.dir==='out'?p:r;done.add(p);done.add(r);for(const c of[bkCore(o.who),bkCore(i.who)])if(c&&c.split(' ').length>=2&&!b.me.includes(c))b.me.push(c);
        rows.push({...o,who:bkTitle(o.who),sel:'t:'+i.acc,mids:[...o.mids,...i.mids],pair:true,fee:o.fee||i.fee||0});continue}}
    done.add(r);rows.push(r)}
  b.me=b.me.slice(-10);
  const used=new Set();const L=[];const near=(t,r)=>Math.abs(pd(t.date)-pd(r.date))<=2*864e5&&Math.abs((+t.amount||0)-r.amount)<0.01;
  for(const r of rows){
    if(!r.pair&&pk(r)){const m=S.txs.find(t=>t.src==='bank-email'&&t.type!=='transfer'&&!used.has(t)&&t.acc!==r.acc&&near(t,r)&&!String(t.gm||'').includes(',')&&bkEff(t,t.acc)*(r.dir==='out'?1:-1)>0);
      if(m){used.add(m);L.push({...r,merge:m.id,sel:'t:'+m.acc,pair:true,dup:false,who:bkTitle(r.who)});continue}}
    if(!r.sel)r.sel=bkDefault(r);const d=bkDup(r,used);
    if(d&&d.src==='bank-email'&&d.type==='transfer'&&r.sel[0]==='t'&&pk(r)){const o=r.sel.slice(2);const one=!String(d.gm||'').includes(',');if((r.dir==='out'&&d.to===o&&(d.acc===r.acc||one))||(r.dir==='in'&&d.to===r.acc&&(d.acc===o||one))){used.add(d);if(r.dir==='out')d.acc=r.acc;d.gm=[...new Set([...String(d.gm||'').split(',').filter(Boolean),...r.mids])].join(',');continue}}
    if(d)used.add(d);r.dup=!!d;r.dupTx=d?d.id:'';L.push(r);
    if(r.fee>0){const f={bank:r.bank,acc:r.acc,dir:'out',amount:r.fee,date:r.date,time:r.time,who:'',kind:'fee',mids:r.mids.map(x=>x+'#fee'),sel:'x:'+(bkCat('expense',[/bank charge|fee/i,/bill|utilit/i])||bkOtherCat('expense'))};f.dup=r.dup;L.push(f)}}
  return L}
function bkDesc(r){if(r.kind==='apple')return 'Apple (App Store / iCloud)'+(r.usd?' · $'+r.usd:'')+(r.base&&r.amount>r.base?' · '+tr('incl. bank charges','bank charges samait'):'');
  if(r.kind==='fee')return tr('Bank fee','Bank fee');if(r.kind==='card')return r.who?bkTitle(r.who):tr('Card / ATM','Card / ATM');
  return r.who?(r.dir==='out'?tr('To ','Ko: '):tr('From ','Se: '))+bkTitle(r.who):''}
function bkOpts(r){const o=[];const sel=(v,l)=>o.push(`<option value="${esc(v)}" ${r.sel===v?'selected':''}>${esc(l)}</option>`);const ty=r.dir==='out'?'expense':'income';
  o.push(`<optgroup label="${esc(r.dir==='out'?tr('Expense','Kharcha'):tr('Income','Kamai'))}">`);if(r.sel==='x:__subs')sel('x:__subs','Subscriptions '+tr('(new)','(naya)'));
  for(const c of S.cats[ty]||[])sel((r.dir==='out'?'x:':'i:')+c.id,c.name);o.push('</optgroup><optgroup label="Transfer">');
  for(const a of visAcc('money'))if(a.id!==r.acc)sel('t:'+a.id,(r.dir==='out'?'→ ':'← ')+a.name);o.push(`</optgroup><optgroup label="${esc(tr('Loan (udhaar)','Udhaar'))}">`);
  for(const a of visAcc('person'))for(const s of r.dir==='out'?['lend','pay']:['receive','borrow'])sel('p:'+s+':'+a.id,tr(SUBL[s],{lend:'Diye',pay:'Wapas kiye',receive:'Wapas mile',borrow:'Liye'}[s])+' · '+a.name);
  o.push('</optgroup>');return o.join('')}
async function bkReview(){const P=BKP;if(!P||!P.rows.length)return;const R=P.rows;const nA=R.filter(r=>r.kind==='apple').length,nD=R.filter(r=>r.dup).length;
  const row=(r,i)=>`<div class="sl bkr" style="align-items:flex-start;gap:8px"><input type="checkbox" name="c${i}" ${r.dup?'':'checked'} style="width:22px;height:22px;margin-top:4px;flex:none" aria-label="${esc(tr('Add','Shamil karein'))}"><span class="grow" style="min-width:0"><div><b class="num ${r.dir==='out'?'red':'grn'}">${r.dir==='out'?'- ':'+ '}${esc(S.settings.cur)} ${fmn(r.amount)}</b> · ${esc(dLabel(r.date))}${r.time?' '+esc(r.time.slice(0,5)):''} · ${esc(accName(r.acc))}</div>
    <div class="mut" style="font-size:12px;overflow-wrap:anywhere">${esc(bkDesc(r))}${r.pair?' · '+esc(tr('both banks emailed','dono banks ki email')):''}${r.dup?` · <b>${esc(tr('looks already in Jeb','Jeb mein pehle se lagti he'))}</b>`:''}</div>
    <select name="s${i}" class="inp" style="min-height:38px;margin-top:4px;font-size:13px">${bkOpts(r)}</select></span></div>`;
  const v=await dlg({title:tr('From bank emails','Bank emails se'),msg:tr(`${R.length} entries found${nA?' · '+nA+' Apple':''}${nD?' · '+nD+' look already in Jeb (unticked)':''}. Tick what to add, change the category if needed.`,`${R.length} entries milin${nA?' · '+nA+' Apple':''}${nD?' · '+nD+' pehle se lagti hain (tick nahi)':''}. Jo add karni hain un par tick, zaroorat ho to category badlein.`),
    body:`<div style="margin-top:8px;max-height:58vh;overflow:auto">${R.map(row).join('')}</div>`,ok:tr('Save ticked','Tick wali save karein'),cancel:tr('Later','Baad mein')});
  if(!v)return;const b=BK();const pick=[];
  for(let i=0;i<R.length;i++){const r=R[i];const s=v['s'+i]||r.sel;if(r.who&&r.kind!=='apple'&&r.kind!=='fee'){const c=bkCore(r.who);if(c)b.rules[r.dir+':'+c]=s}if(v['c'+i])pick.push({...r,sel:s})}
  const n=bkCommit(pick).length;bkSeen(P);BKP=null;$('#bkbar')?.remove();closeAll();save();render();toast(tr(n+' entries saved from bank emails',n+' entries bank emails se save ho gayin'))}
function bkCommit(L){const ids=[];for(const r of L){const s=r.sel;const[k,x,y]=s.split(':');
    if(r.merge){const m=S.txs.find(t=>t.id===r.merge);if(m&&k==='t'){delete m.cat;delete m.person;delete m.sub;m.type='transfer';if(r.dir==='out'){m.acc=r.acc;m.to=x}else{m.acc=x;m.to=r.acc}m.gm=[...String(m.gm||'').split(',').filter(Boolean),...r.mids].join(',');m.desc=bkDesc(r);ids.push(m.id);continue}}const t={id:uid(),type:'expense',amount:r.amount,acc:r.acc,date:r.date,time:r.time||nowTime(),tags:[],desc:bkDesc(r),loc:'',event:'',created:Date.now(),gm:r.mids.join(','),src:'bank-email'};
    if(k==='x'){let c=x;if(c==='__subs'){let e=bkCat('expense',[/subscri/i]);if(!e){e='subscriptions';if(!cat('expense',e))S.cats.expense.push({id:e,name:'Subscriptions',en:'Subscriptions',icon:'phone',color:'#6b5bd6',g:'home'})}c=e}t.cat=c}
    else if(k==='i'){t.type='income';t.cat=x}
    else if(k==='t'){t.type='transfer';if(r.dir==='out')t.to=x;else{t.acc=x;t.to=r.acc}}
    else if(k==='p'){t.type='person';t.sub=x;t.person=y}
    S.txs.push(t);ids.push(t.id)}return ids}
function bkSeen(P){const b=BK();const s=new Set(b.seen);for(const id of P.ids)s.add(id);b.seen=[...s].slice(-1500);b.since=addDays(today(),-3)}
function bkBar(n,added){let e=$('#bkbar');if(!e){e=document.createElement('div');e.id='bkbar';e.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 84px);z-index:89;background:light-dark(#fff,#1d2626);color:light-dark(#16201f,#e6eeee);box-shadow:0 6px 24px rgba(0,0,0,.25);border-radius:14px;padding:10px 12px;display:flex;gap:10px;align-items:center;width:min(380px,94vw);font-size:14px';document.body.appendChild(e)}
  const A=added||[];const bs='padding:8px 12px;width:auto;flex:none;margin:0;min-height:38px';
  e.innerHTML=`<span style="flex:1">${A.length?esc(tr(`Added from bank emails: ${A.length}`,`Bank emails se ${A.length} entries add hui`)):''}${A.length&&n?'<br>':''}${n?esc(tr(`${n} to check`,`${n} check karni hain`)):''}</span>${A.length?`<button class="btn o" id="bkun" style="${bs}">${esc(tr('Undo','Wapas'))}</button>`:''}${n?`<button class="btn" id="bkgo" style="${bs}">${esc(tr('Review','Dekhein'))}</button>`:''}<button id="bkx" style="background:none;border:0;color:inherit;font-size:20px;padding:4px" aria-label="Close">×</button>`;
  e.querySelector('#bkgo')?.addEventListener('click',()=>{e.remove();bkReview()});e.querySelector('#bkx').onclick=()=>e.remove();
  e.querySelector('#bkun')?.addEventListener('click',()=>{const s=new Set(A);S.txs=S.txs.filter(t=>!s.has(t.id));save();render();refreshSheet();if(n)bkBar(n);else e.remove();toast(tr('Removed','Hata di'))});
  clearTimeout(e._t);if(!n)e._t=setTimeout(()=>e.remove(),20000)}
function bkHeal(){let n=0;const L=S.txs.filter(t=>t.src==='bank-email'&&t.type!=='transfer'&&t.gm&&!String(t.gm).includes(',')&&!/apple|bank fee|card/i.test(t.desc||''));const gone=new Set();
  for(const a of L){if(gone.has(a))continue;const ea=bkEff(a,a.acc);if(!ea)continue;
    const b=L.find(b=>b!==a&&!gone.has(b)&&b.acc!==a.acc&&Math.abs((+b.amount||0)-(+a.amount||0))<0.01&&Math.abs(pd(b.date)-pd(a.date))<=864e5&&bkEff(b,b.acc)*ea<0&&(a.type!=='person'||b.type!=='person'||a.person===b.person));
    if(!b)continue;const o=ea<0?a:b,i=ea<0?b:a;delete o.cat;delete o.person;delete o.sub;o.type='transfer';o.to=i.acc;o.gm=o.gm+','+i.gm;o.desc=tr('Own transfer','Apna transfer')+' (bank emails)';gone.add(i);gone.add(o);S.txs=S.txs.filter(t=>t!==i);n++}
  return n}
async function bkSync(o={}){if(S.bk&&bkHeal()){save();render()}if(!GM){if(!o.quiet)toast(tr('Gmail is not available here','Gmail yahan available nahi'));return}if(BKBUSY)return;if(GSTAND&&!gReady()){if(!o.quiet)gLogin(()=>bkSync(o));return}
  BKBUSY=true;const b=BK();let st=null;const say=t=>{if(o.quiet)return;if(!st){st=document.createElement('div');st.className='toast';st.style.whiteSpace='normal';document.body.appendChild(st)}st.textContent=t};
  try{say(tr('Looking in Gmail…','Gmail mein dhoond raha hoon…'));const since=o.days?addDays(today(),-o.days):(b.since||addDays(today(),-30));const seen=o.days?new Set():new Set(b.seen);
    const have=new Set();for(const t of S.txs)if(t.gm)String(t.gm).split(',').forEach(x=>have.add(x.replace(/#fee$/,'')));
    const ms=(await gmSearch(BKQ+' after:'+gday(pd(since)),400)).filter(m=>!seen.has(m.id)&&!have.has(m.id));const ids=[...new Set(ms.map(m=>m.id))];const items=[];let k=0;
    for(const id of ids){say(tr('Bank email ','Bank email ')+(++k)+'/'+ids.length+'…');try{const e=await bkText(id);const r=bkParse(e.text,e.from||'',e.date);if(r){r.acc=bkAcc(r.bank);r.mids=[id];items.push(r)}}catch(e){if(e&&/g_login|g_http|needs_reauth|server_not_connected|not_in_manifest|approval_required/.test(e.code||''))throw e}}
    st&&st.remove();st=null;const noAcc=items.filter(r=>!r.acc).length;const rows=bkBuild(items);if(!o.quiet)BKP={rows,ids};
    if(!rows.length){bkSeen({ids});if(!o.quiet)BKP=null;if(ids.length)save();if(!o.quiet)toast(noAcc?tr('Add a HabibMetro / Meezan wallet first (Menu > Wallets)','Pehle HabibMetro / Meezan ka wallet banayein (Menu > Wallets)'):tr('No new bank entries in Gmail','Gmail mein koi nayi bank entry nahi'));return}
    if(o.quiet){const sure=rows.filter(r=>!r.dup),doubt=rows.filter(r=>r.dup);const added=bkCommit(sure);const old=BKP&&BKP.rows||[];BKP=old.length||doubt.length?{rows:[...old,...doubt],ids:[]}:null;bkSeen({ids});save();render();refreshSheet();bkBar(BKP?BKP.rows.length:0,added)}else bkReview()}
  catch(e){st&&st.remove();if(o.quiet)return;const c=e&&e.code;toast(c==='g_login'?'Pehle Google se login karein':c==='g_http'?'Gmail ki ijazat nahi mili (Google login dobara karein)':c==='needs_reauth'?'Gmail dobara connect karein (claude.ai Settings → Connectors)':c==='server_not_connected'?'Gmail connector add karein (claude.ai Settings → Connectors)':c==='not_in_manifest'||c==='approval_required'?'Gmail ki ijazat nahi mili':'Gmail se nahi mila. Thodi der baad try karein.')}
  finally{BKBUSY=false}}
function bkAuto(){try{if(LOGGED&&S.txs&&bkHeal()){save();render();refreshSheet();toast(tr('Own bank transfer joined into one entry','Apna bank transfer ek entry mein jor diya'))}}catch(e){}try{if(!GM||!LOGGED||BKBUSY||!S.bk||!S.bk.since||S.bk.auto===false)return;if(GSTAND&&!gReady())return;const k=skey('hk_bkat');if(document.visibilityState==='hidden'||Date.now()-(+localStorage.getItem(k)||0)<3*60000)return;localStorage.setItem(k,String(Date.now()));bkSync({quiet:true})}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(bkAuto,1500)});setInterval(bkAuto,60000);
window.__jebBank={get S(){return S},set GM(v){GM=v},set GSTAND(v){GSTAND=v},set LOGGED(v){LOGGED=v},get busy(){return BKBUSY},get BKP(){return BKP},sync:o=>bkSync(o),cat:(t,i)=>cat(t,i)};
async function bkSetup(){if(gNeed(()=>bkSetup()))return;if(BKP&&BKP.rows.length){$('#bkbar')?.remove();return bkReview()}const b=BK();const first=!b.since;const m=visAcc('money');
  const pick=(nm,bank)=>{const cur=bkAcc(bank);return `<select class="inp" name="${nm}" style="min-height:40px">${`<option value="">${esc(tr('(none)','(koi nahi)'))}</option>`+m.map(a=>`<option value="${esc(a.id)}" ${a.id===cur?'selected':''}>${esc(a.name)}</option>`).join('')}</select>`};
  const v=await dlg({title:tr('Entries from bank emails','Bank emails se entries'),msg:tr('Jeb reads HabibMetro and Meezan alert emails in your Gmail (read-only) and Apple charges on your card, and adds them to Jeb. With Auto on, it checks as soon as you open Jeb and every few minutes while Jeb is open, and adds new ones by itself (you can Undo). Entries that look already in Jeb are kept for you to check. When Jeb is closed it cannot check; it catches up next time you open it.','Jeb aap ke Gmail mein HabibMetro aur Meezan ki alert emails (sirf parhta he) aur card par Apple ki payments dekhta he, aur Jeb mein entry kar deta he. Auto on ho to Jeb khulte hi aur khuli rehne tak har chand minute baad check kar ke nayi entries khud add karta he (Wapas bhi kar sakte hain). Jo entry pehle se lagti he woh aap ke check ke liye rehti he. Jeb band ho to check nahi hota; agli dafa kholne par sab aa jata he.'),
    body:`<div class="lbl">HabibMetro → wallet</div>${pick('hmb','hmb')}<div class="lbl">Meezan → wallet</div>${pick('mbl','mbl')}
    <div class="list" style="box-shadow:none;margin-top:10px">${first?[[7,tr('Last 7 days','Pichle 7 din')],[30,tr('Last 30 days','Pichle 30 din')],[90,tr('Last 90 days','Pichle 90 din')]].map(([d,l],i)=>`<label class="li"><input type="radio" name="d" value="${d}" ${i===1?'checked':''}><span class="grow">${esc(l)}</span></label>`).join(''):
      `<label class="li"><input type="radio" name="d" value="" checked><span class="grow">${esc(tr('Only new emails','Sirf nayi emails'))}</span></label><label class="li"><input type="radio" name="d" value="60"><span class="grow">${esc(tr('Check last 60 days again','Pichle 60 din dobara check karein'))}</span></label>`}
    <label class="li"><input type="checkbox" name="auto" ${b.auto===false?'':'checked'}><span class="grow">${esc(tr('Auto: add new entries when Jeb opens and while it is open','Auto: Jeb khulne par aur khuli rehne tak nayi entries khud add karein'))}</span></label></div>`,ok:tr('Check now','Abhi check karein')});
  if(!v)return;b.map={hmb:v.hmb||'',mbl:v.mbl||''};b.auto=!!v.auto;if(!v.hmb&&!v.mbl)return toast(tr('Choose a wallet for at least one bank','Kam se kam ek bank ka wallet chunein'));
  if(first)b.since=addDays(today(),-(+v.d||30));save();bkSync({days:first?0:(+v.d||0)})}
