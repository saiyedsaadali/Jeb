/* ---------- HysabKytab file import / export ---------- */
function splitLine(l){if(l.includes(' , '))return l.split(' , ').map(x=>x.trim());const out=[];let cur='',q=false;
  for(let i=0;i<l.length;i++){const c=l[i];if(q){if(c==='"'){if(l[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}else if(c==='"')q=true;else if(c===','){out.push(cur.trim());cur=''}else cur+=c}
  out.push(cur.trim());return out}
function readTable(text){text=String(text).replace(/^\ufeff/,'');const semi=(text.match(/;/g)||[]).length>(text.match(/,/g)||[]).length;
  return text.split(/\r?\n/).map(l=>semi?l.split(';').map(x=>x.trim().replace(/^"|"$/g,'')):splitLine(l))}
function parseDT(v){
  if(v instanceof Date&&!isNaN(v))return[ymd(v),pad(v.getHours())+':'+pad(v.getMinutes())+':'+pad(v.getSeconds())];
  const s=String(v??'').trim();let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if(m)return[m[1]+'-'+pad(m[2])+'-'+pad(m[3]),m[4]!=null?pad(m[4])+':'+m[5]+':'+(m[6]||'00'):''];
  m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})(?:,?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?)?/i);
  if(m){const a=+m[1],b=+m[2];let y=+m[3];if(y<100)y+=2000;let d=a,mo=b;if(a<=12&&b>12){mo=a;d=b}
    let h=m[4]!=null?+m[4]:null;if(h!=null&&m[7]){if(/pm/i.test(m[7])&&h<12)h+=12;if(/am/i.test(m[7])&&h===12)h=0}
    if(mo<1||mo>12||d<1||d>31)return null;return[y+'-'+pad(mo)+'-'+pad(d),h!=null?pad(h)+':'+m[5]+':'+(m[6]||'00'):'']}
  if(/^\d{5}(\.\d+)?$/.test(s)){const u=new Date(Math.round((+s-25569)*86400000));const l=new Date(u.getTime()+u.getTimezoneOffset()*60000);return[ymd(l),pad(l.getHours())+':'+pad(l.getMinutes())+':'+pad(l.getSeconds())]}
  return null}
function parseOld(rows){
  const P={txs:[],accounts:[],cats:[],skipped:0};let sec='',H=null;
  const num=v=>{const n=parseFloat(String(v??'').replace(/[^\d.\-]/g,''));return isFinite(n)?n:NaN};
  for(const r of rows){if(!r||!r.some(x=>String(x??'').trim()))continue;
    const c0=String(r[0]??'').trim(),up=c0.toUpperCase();
    if(['ACTIVITIES','ACCOUNTS','CATEGORIES'].includes(up)&&r.slice(1).every(x=>!String(x??'').trim())){sec=up;H=null;continue}
    const low=r.map(x=>String(x??'').trim().toLowerCase());
    if(low.includes('voucher amount')){sec='ACTIVITIES';H=low;continue}
    if(low[0]==='title'){H=low;sec=low.includes('type')?'CATEGORIES':'ACCOUNTS';continue}
    if(!H){P.skipped++;continue}
    if(sec==='ACTIVITIES'){const g=k=>{const i=H.indexOf(k);return i<0?'':String(r[i]??'').trim()};
      const amt=num(r[H.indexOf('voucher amount')]);const dt=parseDT(r[H.indexOf('voucher date')]);const ty=g('voucher type').toLowerCase();
      if(!isFinite(amt)||!amt||!dt||!['income','expense','transfer'].includes(ty)){P.skipped++;continue}
      P.txs.push({amount:amt,desc:g('voucher desc'),date:dt[0],time:dt[1],type:ty,cat:g('category name'),acc:g('account name'),place:g('place'),event:g('event name'),to:g('to account'),guess:/^(yes|y|1|true)$/i.test(g('guessed'))})}
    else if(sec==='ACCOUNTS'){const i=H.indexOf('opening balance');if(c0)P.accounts.push({name:c0,opening:i<0?0:(num(r[i])||0)})}
    else if(sec==='CATEGORIES'){const t=String(r[H.indexOf('type')]??'').trim().toLowerCase();if(c0&&(t==='income'||t==='expense'))P.cats.push({name:c0,type:t})}}
  return P}
const norm=s=>String(s??'').trim().toLowerCase().replace(/\s+/g,' ');
function guessKind(n){if(/bank|hbl|ubl|mcb|meezan|habib|alfalah|faysal|askari|soneri|samba|easypaisa|jazzcash|sadapay|nayapay|islami|chartered|\bjs\b/i.test(n))return 'bank';if(/cash|note|wallet|saving|purse|gullak|locker/i.test(n))return 'cash';return 'person'}
const ICON_RE=[[/milk|doodh/,'milk'],[/meat|food|drink|fish|chicken|rice|dal|aata|masal|oil|ghee|veget|sabzi|fruit/,'food'],[/fuel|petrol|car|mainten/,'fuel'],[/medic|health|fitness|doctor/,'med'],[/shop|cloth/,'bag'],[/grocer|house ?hold/,'cart'],[/bill|utilit/,'receipt'],[/mobile|phone|electronic|internet/,'phone'],[/educat|school|tution|tutor/,'book'],[/home|rent|house/,'house'],[/gift|wedding|eid/,'gift'],[/family|masi|charity|donat|qurbani|zakat/,'heart'],[/travel|transport/,'plane'],[/entertain/,'film'],[/personal/,'user'],[/salary|business|office|freelance/,'brief'],[/invest|profit|bonus/,'trend'],[/pension|commission|committee|install|loan|saving/,'coins'],[/allowance|pocket/,'wallet']];
const guessIcon=n=>{const l=String(n).toLowerCase();for(const [r,i] of ICON_RE)if(r.test(l))return i;return 'other'};
const findAccN=n=>S.accounts.find(a=>norm(a.name)===norm(n));
function ensureAcc(n,opening){let a=findAccN(n);if(!a){a={id:uid(),name:String(n).trim(),kind:guessKind(n),opening:opening||0};S.accounts.push(a)}return a}
function ensureCat(type,n){const l=S.cats[type];let c=l.find(x=>norm(x.name)===norm(n))||l.find(x=>x.en&&norm(x.en)===norm(n));if(!c){c={id:uid(),name:String(n).trim(),icon:guessIcon(n),color:BCOL[l.length%BCOL.length]};l.push(c)}return c}
const txKey=t=>[t.date,t.time||'',t.type,Math.round(t.amount),t.acc,t.cat||t.to||t.person||''].join('|');
function guessTo(src,desc){const d=norm(desc);const hit=d&&S.accounts.find(a=>a!==src&&d.includes(norm(a.name)));if(hit)return hit;
  const cash=findAccN('cash')||S.accounts.find(a=>a.kind==='cash'&&a!==src);
  if(cash&&cash!==src)return cash;return S.accounts.find(a=>a.kind==='bank'&&a!==src)||ensureAcc('Cash')}
function applyImport(P,mode){const replace=mode==='replace';
  if(replace){for(const t of S.txs)if(t.receipt)dropReceipt(t.id);S.txs=[];S.rec=[]}
  for(const a of P.accounts){const ex=findAccN(a.name);if(ex){if(replace)ex.opening=a.opening}else ensureAcc(a.name,a.opening)}
  const used={expense:new Set(),income:new Set()};
  for(const c of P.cats)used[c.type].add(ensureCat(c.type,c.name).id);
  const keys=new Set(S.txs.map(txKey));let added=0,dup=0,guess=0;const base=Date.now();
  const evId=n=>{let e=S.events.find(x=>norm(x.name)===norm(n));if(!e){e={id:uid(),name:n.trim(),start:''};S.events.push(e)}return e.id};
  for(const r of P.txs){const a=ensureAcc(r.acc||'Cash');
    const t={id:uid(),type:r.type,amount:Math.abs(r.amount),acc:a.id,date:r.date,time:r.time,tags:[],desc:r.desc,loc:r.place,event:r.event?evId(r.event):'',created:base+added};
    if(r.type!=='transfer'){const c=ensureCat(r.type,r.cat||(r.type==='income'?'Other Income':'Other Expenses'));t.cat=c.id;used[r.type].add(c.id)}
    else{let to=r.to?ensureAcc(r.to):null;if(r.amount>0&&to){t.acc=to.id;to=a}if(!to){to=guessTo(a,r.desc);t.guess=true}else if(r.guess)t.guess=true;t.to=to.id}
    const k=txKey(t);if(keys.has(k)){dup++;continue}keys.add(k);S.txs.push(t);added++;if(t.guess&&!r.to)guess++}
  if(replace&&P.cats.length)for(const type of ['expense','income'])S.cats[type]=S.cats[type].filter(c=>used[type].has(c.id));
  return{added,dup,guess}}
let XLP=null;
function loadXLSX(){if(window.XLSX)return Promise.resolve(window.XLSX);if(XLP)return XLP;
  XLP=new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';sc.onload=()=>res(window.XLSX);sc.onerror=()=>{XLP=null;rej(new Error('load'))};document.head.appendChild(sc)});return XLP}
function exportOld(){
  const F=n=>Number.isInteger(n)?n.toFixed(1):String(Math.round(n*100)/100);
  const cl=v=>String(v??'').replace(/\s*,\s*/g,' ').replace(/[\r\n]+/g,' ').trim();
  const L=['ACTIVITIES ',' Voucher Amount , Voucher Desc , Voucher Date , Voucher Type , Category Name , Account Name , Place , Fc Amount , Fc Rate , Event Id , Base Currency , Event Name , To Account , Guessed '];
  const list=[...S.txs].sort((a,b)=>(a.date+' '+(a.time||'')).localeCompare(b.date+' '+(b.time||''))||(a.created||0)-(b.created||0));
  for(const t of list){let amt,type,cn='',from=t.acc,to='';
    if(t.type==='expense'){amt=-t.amount;type='Expense';cn=cat('expense',t.cat)?.name||''}
    else if(t.type==='income'){amt=t.amount;type='Income';cn=cat('income',t.cat)?.name||''}
    else if(t.type==='transfer'){amt=-t.amount;type='Transfer';to=accName(t.to)}
    else{amt=-t.amount;type='Transfer';if(t.sub==='lend'||t.sub==='pay')to=accName(t.person);else{from=t.person;to=accName(t.acc)}}
    const ei=(S.events||[]).findIndex(e=>e.id===t.event);
    L.push([F(amt),cl(t.desc),t.date+' '+(t.time||'12:00:00'),type,cl(cn),cl(accName(from)),cl(t.loc),'0.0','',ei<0?0:ei+1,S.settings.cur,ei<0?'':cl(S.events[ei].name),cl(to),t.guess?'yes':''].join(' , ')+' ')}
  L.push(' ',' ACCOUNTS ',' Title , Opening Balance ');
  for(const a of S.accounts)L.push(cl(a.name)+' , '+F(+a.opening||0)+' ');
  L.push(' ',' CATEGORIES ',' Title , Type , Balance  ');
  for(const type of ['income','expense'])for(const c of S.cats[type]){const s=S.txs.filter(t=>t.type===type&&t.cat===c.id).reduce((x,t)=>x+t.amount,0);L.push(cl(c.name)+' , '+(type==='income'?'Income':'Expense')+' , '+F(type==='income'?s:(s?-s:0))+' ')}
  return '\ufeff'+L.join('\n')+'\n'}

