/* ---------- voice / quick entry ---------- */
const KW=[[/meat|gosht/i,/gosht|گوشت|chicken|murgh|مرغی|beef|beaf|mutton|qeema|قیمہ|fish|machli|مچھلی/],[/vegetable|sabzi/i,/sabzi|سبزی|vegetable/],[/fruit/i,/fruit|phal|پھل|aam\b|kela|seb/],[/aata|flour/i,/aata|آٹا|cheeni|چینی|maida/],[/rice|chawal/i,/chawal|چاول|rice/],[/oil|ghee/i,/\boil\b|ghee|گھی|تیل/],[/dal/i,/daal|\bdal\b|dalen|دال/],[/masal/i,/masala|مصالح/],[/milk|doodh/i,/doodh|دودھ|milk|dahi|دہی/],[/fuel|mainten/i,/petrol|پیٹرول|پٹرول|diesel|fuel|mechanic|مکینک|tyre|puncher|oil change|car wash|wash/],[/food|drink/i,/khana|کھانا|food|chai|چائے|restaurant|burger|pizza|biryani|بریانی|lunch|dinner|nashta|ناشتہ|pani|پانی/],[/bill|utilit/i,/bijli|بجلی|\bgas\b|گیس|bill|بل|\bke\b|water/],[/mobile|internet/i,/internet|انٹرنیٹ|mobile|موبائل|\bload\b|لوڈ|package|پیکج/],[/bill|utilit/i,/internet|mobile|\bload\b|net\b/],[/medic/i,/dawai|دوائی|dawa|دوا|doctor|ڈاکٹر|medical|hospital|ہسپتال|medicine/],[/shop/i,/kapr|کپڑ|shopping|شاپنگ|joot|جوت|shoes|suit|sandal/],[/grocer/i,/rashan|ration|راشن|grocer|pampers|سودا|sauda/],[/house ?hold/i,/household|ghar ka saman|گھر کا سامان/],[/rent|home/i,/kiraya|کرایہ|rent/],[/educat/i,/fees|فیس|school|اسکول|kitab|کتاب|tuition|ٹیوشن/],[/transport|travel/i,/rickshaw|رکشہ|careem|uber|indrive|bus|بس|taxi|ٹیکسی/],[/entertain/i,/movie|film|فلم|cinema|game|netflix/],[/gift/i,/gift|tohfa|تحفہ|salami|سلامی|eidi|عیدی/],[/charity|donat/i,/sadqa|صدقہ|zakat|زکوٰۃ|زکات|khairat|خیرات|donation|fitra/],[/qurbani/i,/qurbani|قربانی/],[/wedding/i,/shaadi|شادی|wedding/],[/family/i,/ammi|امی|abbu|ابو|ghar|گھر/],[/salary/i,/salary|tankhwah|tankhah|تنخواہ|تنخواه/],[/commission/i,/commission|کمیشن/],[/bonus/i,/bonus|بونس/],[/profit|business/i,/profit|munafa|منافع|dividend/],[/allowance/i,/allowance|الاؤنس/],[/invest/i,/investment|سرمایہ/]];

const UR={'ا':'a','آ':'a','أ':'a','ب':'b','پ':'p','ت':'t','ٹ':'t','ث':'s','ج':'j','چ':'ch','ح':'h','خ':'kh','د':'d','ڈ':'d','ذ':'z','ر':'r','ڑ':'r','ز':'z','ژ':'zh','س':'s','ش':'sh','ص':'s','ض':'z','ط':'t','ظ':'z','ع':'a','غ':'gh','ف':'f','ق':'k','ک':'k','ك':'k','گ':'g','ل':'l','م':'m','ن':'n','ں':'n','و':'o','ہ':'h','ه':'h','ھ':'h','ۃ':'h','ء':'','ی':'i','ي':'i','ے':'e','ئ':'i','ۓ':'e'};
const translit=w=>String(w).toLowerCase().replace(/[؀-ۿ]/g,c=>UR[c]??'');
const skel=w=>translit(w).replace(/[^a-z]/g,'').replace(/ph/g,'f').replace(/[cq]/g,'k').replace(/[aeiouyw]/g,'').replace(/(.)\1+/g,'$1');
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]}
const STOPW=/^(bank|banks|limited|ltd|account|acc|the|of|and|expenses?|income|other|&)$/i;
const ALIAS=[[/سیونگز?|سیونگ|بچت/g,' savings '],[/نقد|کیش|کیش/g,' cash '],[/میزان/g,' meezan '],[/حبیب|حبیب/g,' habib '],[/میٹرو/g,' metro '],[/گولڈ|سونا|سونے/g,' gold '],[/انویسٹمنٹ|انوسٹمنٹ/g,' investment '],[/پیٹرول|پٹرول/g,' petrol '],[/دودھ/g,' doodh ']];
const nv=w=>String(w).replace(/[^a-z]/g,'').replace(/ee|ii/g,'i').replace(/oo|uu/g,'u').replace(/aa/g,'a').replace(/[qc]/g,'k').replace(/(.)\1+/g,'$1');
function wordKeys(name,bank){const ws=String(name).toLowerCase().split(/[\s/&,.-]+/).filter(w=>w&&w.length>=2&&!STOPW.test(w));const k=ws.map(w=>({w,n:nv(w),s:skel(w)})).filter(x=>x.n.length>=2);
  if(bank){const ini=String(name).toLowerCase().split(/\s+/).filter(w=>!/^(of|limited)$/.test(w)).map(w=>w[0]).join('');if(ini.length>=3)k.push({w:ini,n:ini,s:ini})}return k}
function tokMatch(tok,key){const t=nv(translit(tok));if(!t)return false;if(t===key.n)return t.length>=2;if(t.length<3)return false;
  if(lev(t,key.n)>(key.n.length>=7?2:1))return false;const ts=skel(tok);return ts===key.s||(key.s.length>=3&&lev(ts,key.s)<=1)}
function fuzzyFind(text,list,bankKeys){const toks=String(text).split(/[\s,،.!?;:()]+/).filter(Boolean);const res=[];
  for(const a of list){const keys=wordKeys(a.name,bankKeys&&a.kind==='bank');let at=1e9,last=-1;toks.forEach((t,i)=>{if(keys.some(k=>tokMatch(t,k))){if(i<at)at=i;last=i}});if(at<1e9)res.push({a,at,last})}
  res.sort((x,y)=>x.at-y.at);const out=res.map(x=>x.a);
  out.role=a=>{const r=res.find(x=>x.a===a);if(!r)return '';const nx=toks.slice(r.last+1,r.last+3).join(' ');return /^(se|sy|سے|from)(\s|$)/i.test(nx)?'from':/^(mein|me|main|میں|ko|کو|to|into|par|پر)(\s|$)/i.test(nx)?'to':''};return out}
const NUMW={ek:1,aik:1,'ایک':1,do:2,'دو':2,teen:3,tin:3,'تین':3,char:4,chaar:4,'چار':4,panch:5,paanch:5,'پانچ':5,chay:6,chhe:6,'چھ':6,saat:7,'سات':7,aath:8,'آٹھ':8,das:10,'دس':10,bees:20,'بیس':20,tees:30,'تیس':30,chalees:40,'چالیس':40,pachas:50,pachaas:50,'پچاس':50,dedh:1.5,'ڈیڑھ':1.5,dhai:2.5,dhaai:2.5,'ڈھائی':2.5};
const MULW={sau:100,'سو':100,hazar:1000,hazaar:1000,'ہزار':1000,thousand:1000,k:1000,lakh:1e5,lac:1e5,'لاکھ':1e5,crore:1e7,karor:1e7,'کروڑ':1e7};
const numOf=(t,words)=>{const m=t.match(/^(\d+(?:\.\d+)?)(k|hazar|hazaar)?$/);if(m)return +m[1]*(m[2]?1000:1);return words?NUMW[t]??null:null};
function parseAmt(toks){for(const words of [false,true])for(let i=0;i<toks.length;i++){const v=numOf(toks[i],words);if(v==null)continue;let amt=v,j=i+1;
    while(j<toks.length&&MULW[toks[j]]){amt*=MULW[toks[j]];j++}
    if(amt>=1000&&j<toks.length){const w=numOf(toks[j],true);if(w!=null){let a=w,k=j+1;while(k<toks.length&&MULW[toks[k]]){a*=MULW[toks[k]];k++}if(a<amt)amt+=a}}
    return amt}return null}
function guessCat(type,low){const cs=S.cats[type]||[];
  const hit=fuzzyFind(low,cs.filter(c=>!/^(other|deegar)/i.test(c.name)));if(hit.length)return hit[0].id;
  const tl=low+' '+translit(low);
  for(const [cre,wre] of KW)if(wre.test(tl)){const c=cs.find(x=>cre.test(cnm(x)));if(c)return c.id}
  return (cs.find(c=>/^(other|deegar)/i.test(c.name)||/^other/i.test(c.en||''))||cs[0]||{}).id}
function parseLocal(text){
  const out=[];
  let s=String(text).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/(\d),(?=\d{3})/g,'$1');
  for(const [re,w] of ALIAS)s=s.replace(re,w);
  const parts=s.split(/\n|[;،]|,(?!\d)|\s+aur\s+|\s+اور\s+|\s+phir\s+|\s+پھر\s+|\s+and\s+/i).map(x=>x.trim()).filter(Boolean);
  for(const p of parts){const low=p.toLowerCase();
    const toks=low.replace(/(?<!\d)\.|\.(?!\d)|[,،!?؟]/g,' ').split(/\s+/).filter(Boolean);
    const amt=parseAmt(toks);if(!amt)continue;
    const has=re=>re.test(low);
    const persons=fuzzyFind(low,S.accounts.filter(a=>a.kind==='person'&&!a.hidden));
    const accs=fuzzyFind(low,S.accounts.filter(a=>a.kind!=='person'&&!a.hidden),true);
    let date=today();if(has(/\bkal\b|(^|\s)کل(\s|$)/))date=addDays(today(),-1);if(has(/parson|پرسوں/))date=addDays(today(),-2);
    const e={amount:amt,date,desc:String(p).trim().slice(0,80)};
    const pname=(low.match(/^([a-z؀-ۿ]+)\s+(ko|کو|se|سے|ne|نے)(?=\s|$)/)||[])[1];
    if(persons.length||(pname&&has(/udhaar|udhar|ادھار|qarz|قرض|wapas|واپس/))){e.type='person';
      if(persons.length)e.person=persons[0].id;else e.newPerson=p.split(/\s+/)[0];
      const back=has(/wapas|واپس|lauta|لوٹا|return/);
      const got=has(/mile|ملے|mila|ملا|liye|لیے|liya|لیا|\bne\b|نے|mujhe|مجھے/);
      e.sub=back?(got?'receive':'pay'):(got?'borrow':'lend');e.acc=(accs[0]||defAcc())?.id}
    else if(has(/atm|nikal|نکال|اے ٹی ایم/)){const bank=accs.find(a=>a.kind==='bank')||S.accounts.find(a=>a.kind==='bank'&&!a.hidden);e.type='transfer';e.acc=bank?.id;e.to=(accs.find(a=>a.kind==='cash')||defAcc())?.id}
    else if(accs.length>=2&&has(/transfer|ٹرانسفر|bhej|بھیج|daal|dal|ڈال|jama|جمع|move|منتقل/)){e.type='transfer';let f=accs[0],t=accs[1];if(accs.role(f)==='to'||accs.role(t)==='from'){f=accs[1];t=accs[0]}e.acc=f.id;e.to=t.id}
    else{const inc=has(/salary|tankhwah|tankhah|تنخواہ|income|aamdani|آمدنی|profit|munafa|منافع|commission|کمیشن|bonus|بونس|\bmile\b|ملے|\baaye\b|آئے|آئی|received|kiraya aaya/);
      e.type=inc?'income':'expense';e.acc=(accs[0]||defAcc())?.id;e.cat=guessCat(e.type,low)}
    out.push(e)}
  return out}
const findByName=(list,n,bank)=>{if(!n)return null;const l=String(n).toLowerCase().trim();return list.find(a=>a.name.toLowerCase()===l)||list.find(a=>a.name.toLowerCase().includes(l)||l.includes(a.name.toLowerCase()))||fuzzyFind(l,list,bank)[0]||null};
async function parseClaude(text){
  const people=S.accounts.filter(a=>a.kind==='person').map(a=>a.name),money=S.accounts.filter(a=>a.kind!=='person').map(a=>a.name);
  const prompt=`You turn a Pakistani user's spoken or typed money note (Urdu, Roman Urdu or English) into ledger entries.
Today is ${today()}. Reply with JSON only: {"entries":[{"type":"expense|income|transfer|person","sub":"lend|borrow|pay|receive or null","amount":number,"category":"category name or null","account":"account name","toAccount":"account name or null","person":"person name or null","date":"YYYY-MM-DD","description":"short note in the user's words"}]}
Meanings: lend = user gave a loan to the person (they now owe the user). borrow = user took a loan from the person. pay = user paid back a person. receive = a person paid the user back. ATM withdrawal = transfer from a bank account to Cash.
Use "Cash" as the account when none is said. "kal" = yesterday, "parson" = 2 days ago. hazar = 1000, lakh = 100000. One entry per separate payment. The note may come from speech recognition: it can be in Urdu script and have spelling mistakes (e.g. میزان or mizan = Meezan Bank, کیش = Cash). Always map account, toAccount and category to the closest name from the lists below and spell it exactly as listed.
Money accounts: ${JSON.stringify(money)}
People: ${JSON.stringify(people)} (use a new name only if the note names someone not listed)
Expense categories: ${JSON.stringify(S.cats.expense.map(c=>c.name))}
Income categories: ${JSON.stringify(S.cats.income.map(c=>c.name))}
Note: """${text}"""`;
  const v=await SAMPLE.json(prompt,{modelTier:'quick'});
  return (v&&v.entries||[]).map(x=>{const e={type:x.type,amount:+x.amount,date:/^\d{4}-\d\d-\d\d$/.test(x.date||'')?x.date:today(),desc:String(x.description||'').slice(0,80)};
    const ma=findByName(visAcc('money'),x.account,true)||defAcc();e.acc=ma?.id;
    if(e.type==='expense'||e.type==='income'){const c=findByName(S.cats[e.type]||[],x.category);e.cat=c?c.id:guessCat(e.type,String(x.category||x.description||'').toLowerCase())}
    else if(e.type==='transfer'){e.to=(findByName(visAcc('money'),x.toAccount,true)||defAcc())?.id}
    else if(e.type==='person'){e.sub=['lend','borrow','pay','receive'].includes(x.sub)?x.sub:'lend';const p=findByName(S.accounts.filter(a=>a.kind==='person'),x.person);if(p)e.person=p.id;else if(x.person)e.newPerson=String(x.person).slice(0,40)}
    else return null;return e.amount>0?e:null}).filter(Boolean)}
let V={text:'',items:[],busy:false,listening:false};
const SRec=window.SpeechRecognition||window.webkitSpeechRecognition;
let VLANG='ur-PK';try{VLANG=localStorage.getItem('hk_vlang')||'ur-PK'}catch(e){}
let REC=null;
const canListen=()=>!!(SRec||DICT);
function listen(){if(!SRec)return false;try{REC&&REC.abort()}catch(e){}
  let r;try{r=new SRec()}catch(e){return false}REC=r;r.lang=VLANG;r.interimResults=true;r.continuous=false;r.maxAlternatives=1;V.text='';V.items=[];
  r.onresult=e=>{let f='',m='';for(const x of e.results){if(x.isFinal)f+=x[0].transcript+' ';else m+=x[0].transcript}V.text=(f+m).trim();const t=document.getElementById('vtext');if(t)t.value=V.text};
  let err='';
  r.onerror=e=>{err=e.error||'x';V.listening=false;refreshSheet();
    if(err==='language-not-supported'&&r.lang!=='en-IN'){VLANG='en-IN';try{localStorage.setItem('hk_vlang',VLANG)}catch(e){}refreshSheet();toast('Is phone pe Urdu mic nahi chalta. English/Roman Urdu pe kar diya, mic dobara dabayein');return}
    if(err==='not-allowed'||err==='service-not-allowed'||err==='audio-capture'){openSheet(micHelp());return}
    if(err!=='aborted')micFallback(err==='no-speech'?'Awaz nahi aayi.':'Mic nahi chala ('+err+').')};
  r.onend=()=>{const was=REC===r;V.listening=false;REC=null;refreshSheet();if(was&&(V.text||'').trim())ACT.vparse(null,true);else if(was&&!err)micFallback('Kuch suna nahi.')};
  try{r.start();V.listening=true;refreshSheet();return true}catch(e){return false}}
function micHelp(){const inClaude=window.top!==window;return{title:'Mic ki ijazat',html:()=>`<div class="ur" style="text-align:right;margin-top:12px">
  ${inClaude?`<p><b>سب سے آسان:</b> لکھنے والے خانے پر ٹیپ کریں، پھر iPhone کے <b>کی بورڈ کا 🎤 بٹن</b> دبا کر بولیں۔ یہ ہر جگہ چلتا ہے۔</p>`:''}
  <p>ایک بار یہ سیٹنگ کر دیں، پھر ہر بار اجازت نہیں مانگے گا:</p>
  <p>1۔ iPhone کی <b>Settings → General → Keyboard</b> میں <b>Enable Dictation</b> آن کریں۔</p>
  <p>2۔ <b>Settings → Apps → Safari → Microphone</b> میں <b>Allow</b> چنیں (Ask نہیں)۔</p>
  <p>3۔ یا Safari میں یہ صفحہ کھول کر ایڈریس بار کے <b>aA</b> بٹن → <b>Website Settings</b> → <b>Microphone → Allow</b>۔</p>
  <p>پھر ایپ بند کر کے دوبارہ کھولیں اور اوپر والا مائیک دبائیں۔</p></div>
  <div class="btns"><button class="btn" data-act="close">ٹھیک ہے</button></div>`}}
function micFallback(m){const t=document.getElementById('vtext');if(t)t.focus();toast(m+' Keyboard ka 🎤 dabaa kar bolein');}
function stopListen(){try{REC&&REC.stop()}catch(e){}}
const validItem=e=>V.mode==='inv'?invValid(e):e.amount>0&&e.acc&&(e.type!=='transfer'||(e.to&&e.to!==e.acc))&&(e.type!=='person'||e.person||e.newPerson)&&(e.type==='transfer'||e.type==='person'||e.cat);
function startCD(){stopCD();V.cd=4;V.cdT=setInterval(()=>{V.cd--;const el=document.getElementById('cd');if(el)el.textContent=V.cd;if(V.cd<=0){stopCD();ACT.vsave()}},1000)}
function stopCD(){if(V.cdT){clearInterval(V.cdT);V.cdT=null}}
function voiceSheet(){return{title:V.mode==='inv'?'Bol kar trade':'Bol kar entry',live:true,html:()=>{
  const micBtn=canListen()?`<button class="card" data-act="${SRec?'vlisten':'dict'}" style="width:100%;display:grid;justify-items:center;gap:8px;padding:18px;margin-top:12px;${V.listening?'background:var(--brand2);color:#fff':''}"><span class="av" style="width:64px;height:64px;${V.listening?'background:rgba(255,255,255,.25);color:#fff':'background:var(--brand2);color:#fff'}">${ic('mic')}</span><b class="mont">${V.listening?'Sun raha hoon… (tap to stop)':'Tap karke bolein'}</b></button>
    ${SRec?`<div class="chips" style="justify-content:center;margin-top:8px"><button data-act="vlang" data-l="ur-PK" class="${VLANG==='ur-PK'?'on':''}">اردو</button><button data-act="vlang" data-l="en-IN" class="${VLANG==='en-IN'?'on':''}">English / Roman</button></div>`:''}`:
    `<p class="mut sm" style="margin:12px 0 6px">Box par tap karein, phir <b>keyboard ka mic</b> daba kar bolein.</p>`;
  return `${micBtn}
  <textarea class="inp" id="vtext" style="margin-top:12px;min-height:90px" placeholder="${V.mode==='inv'?'MEBL ke 100 share 250 pe khareede&#10;OGDC 50 shares 180 par beche&#10;MEBL ka 5000 dividend mila tax 750&#10;broker ko 20 hazar deposit':'Meezan se 500 ka petrol&#10;doodh 250&#10;Aamir ko 2 hazar udhaar diye&#10;میزان سے دس ہزار اے ٹی ایم سے نکالے'}" data-v="1">${esc(V.text)}</textarea>
  <div class="btns" style="margin-top:10px"><button class="btn o" data-act="vparse" ${V.busy?'disabled':''}>${V.busy?'Samajh raha hoon…':'Entry banao'}</button></div>
  ${V.cdT?`<div class="card row" style="margin-top:12px;background:var(--brand);color:#fff"><span class="grow"><b>Saving in <span id="cd">${V.cd}</span>…</b><div class="sm" style="opacity:.85">Check karein, ghalat ho to Cancel</div></span><button class="btn s" style="background:#fff;color:var(--brand)" data-act="vcancel">Cancel</button></div>`:''}
  ${V.items.length&&V.mode==='inv'?`<div class="lbl">Check and save (${V.items.length})</div>${V.items.map(invPreview).join('')}<div class="btns"><button class="btn" data-act="vsave">${ic('check')} SAVE ALL</button></div>`:''}
  ${V.items.length&&V.mode!=='inv'?`<div class="lbl">Check and save (${V.items.length})</div>${V.items.map((e,i)=>{const t={...e,person:e.person||''};const inf=txInfo(t);const title=e.type==='person'&&e.newPerson?SUBL[e.sub]+' · '+e.newPerson+' (new)':inf.title;const bad=!validItem(e);
    return `<div class="tx ${inf.sign<0?'m':inf.sign>0?'p':''}" style="${bad?'outline:2px solid var(--red)':''}"><span class="av">${ic(inf.icon)}</span><span class="grow"><div class="t">${esc(title)}</div><div class="s">${esc(inf.sub)} · ${esc(dLabel(e.date))}${e.desc?' · '+esc(e.desc):''}</div></span><span class="r"><div class="a num">${fm(e.amount)}</div><div style="display:flex;gap:2px;justify-content:flex-end"><button class="icb" style="width:36px;height:36px" data-act="vedit" data-i="${i}" aria-label="Edit">${ic('edit','mut')}</button><button class="icb" style="width:36px;height:36px" data-act="vdel" data-i="${i}" aria-label="Remove">${ic('x','mut')}</button></div></span></div>`}).join('')}
   <div class="btns"><button class="btn" data-act="vsave">${ic('check')} SAVE ALL</button></div>`:''}`},
  after:el=>{const t=el.querySelector('#vtext');t&&t.addEventListener('input',()=>{V.text=t.value;stopCD()})}}}
function itemToTx(e){
  if(e.newPerson){let p=findByName(S.accounts.filter(a=>a.kind==='person'),e.newPerson);if(!p){p={id:uid(),name:e.newPerson.replace(/^./,c=>c.toUpperCase()),kind:'person',opening:0};S.accounts.push(p)}e.person=p.id;delete e.newPerson}
  const t={id:uid(),type:e.type,amount:e.amount,acc:e.acc,date:e.date,time:nowTime(),tags:[],desc:e.desc||'',loc:'',event:'',created:Date.now()};
  if(e.type==='expense'||e.type==='income')t.cat=e.cat;if(e.type==='transfer')t.to=e.to;if(e.type==='person'){t.sub=e.sub;t.person=e.person}
  return t}

