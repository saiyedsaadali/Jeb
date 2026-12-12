// Jeb AI tests (jsdom). Usage: node ai.test.js <html> [<old html for regression compare>]
const load=require('./load');const {gen}=require('./data');
const FILE=process.argv[2],OLD=process.argv[3];let pass=0,fail=0;const bad=[];
const ok=(name,c,info)=>{if(c)pass++;else{fail++;bad.push(name+(info?' :: '+String(info).slice(0,400):''))}};
const sum=(L,f,t,T)=>L.filter(x=>x.type===T&&x.date>=f&&x.date<=t).reduce((a,x)=>a+x.amount,0);
const N=v=>Math.round(v).toLocaleString('en-US');
async function boot(lang,opt={}){const d=safe(await load(FILE,{today:'2026-12-11',lang,...opt}));d.window.__data=gen();
  d.ev('S.txs=window.__data;S.accounts.push({id:"ahmed",name:"Ahmed",kind:"person",opening:0});S.accounts.push({id:"meezan",name:"Meezan Bank",kind:"bank",opening:0});S.accounts.push({id:"hbl",name:"HBL",kind:"bank",opening:0})');
  d.L=q=>d.ev('(()=>{const L=chLocal('+J(q)+');return L==null?null:typeof L==="string"?{t:L}:{t:L.t,html:L.html||"",jg:L.jg||""}})()');return d}
const J=x=>String(JSON.stringify(x));const safe=d=>{const e=d.ev;d.ev=x=>{try{const r=e(x);return r&&r.then?r.catch(()=>undefined):r}catch(err){return undefined}};return d};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const D=gen();
  /* ---------- Roman Urdu ---------- */
  let d=await boot('ur');ok('loads without script errors (ur)',!d.errs.length,d.errs.join(' | '));
  let r=d.L('mere kharchon ka weekly comparison');
  ok('weekly comparison: last complete week',r&&r.t.includes('30 Nov – 6 Dec PKR '+N(sum(D,'2026-11-30','2026-12-06','expense'))),r&&r.t);
  ok('weekly comparison: week before',r&&r.t.includes('23 Nov – 29 Nov PKR '+N(sum(D,'2026-11-23','2026-11-29','expense'))),r&&r.t);
  ok('weekly comparison: this week so far vs same days',r&&r.t.includes('Is hafte ab tak (7 Dec – 11 Dec): PKR '+N(sum(D,'2026-12-07','2026-12-11','expense')))&&r.t.includes('PKR '+N(sum(D,'2026-11-30','2026-12-04','expense'))),r&&r.t);
  r=d.L('3 mahine ka comparison');
  ok('3 month comparison: Sep-Nov vs Jun-Aug',r&&r.t.includes('Sep – Nov 2026 PKR '+N(sum(D,'2026-09-01','2026-11-30','expense')))&&r.t.includes('Jun – Aug 2026 PKR '+N(sum(D,'2026-06-01','2026-08-31','expense'))),r&&r.t);
  ok('3 month comparison: no partial-month percentage',r&&!/Dec 2026 mein \d+% kam/.test(r.t),r&&r.t);
  r=d.L('2 mahine ka comparison batao');
  ok('2 month comparison',r&&r.t.includes('Oct – Nov 2026 PKR '+N(sum(D,'2026-10-01','2026-11-30','expense')))&&r.t.includes('Aug – Sep 2026 PKR '+N(sum(D,'2026-08-01','2026-09-30','expense'))),r&&r.t);
  r=d.L('teen mahine ka muqabla');ok('word number: teen mahine',r&&r.t.includes('Sep – Nov 2026'),r&&r.t);
  r=d.L('1, 2 aur 3 mahine ka comparison');
  ok('1, 2, 3 month windows together',r&&r.t.includes('1 mahina (Nov 2026): PKR '+N(sum(D,'2026-11-01','2026-11-30','expense')))&&r.t.includes('2 mahine (Oct – Nov 2026)')&&r.t.includes('3 mahine (Sep – Nov 2026)'),r&&r.t);
  r=d.L('mahine ka comparison');ok('plain monthly comparison = last complete month vs month before',r&&r.t.includes('Nov 2026 PKR 104,300')&&r.t.includes('Oct 2026 PKR '+N(sum(D,'2026-10-01','2026-10-31','expense'))),r&&r.t);
  r=d.L('salary vs kharche 3 mahine');
  ok('salary vs kharcha: 3 complete months',r&&r.t.includes('salary PKR 450,000')&&r.t.includes('kharcha PKR '+N(sum(D,'2026-09-01','2026-11-30','expense'))),r&&r.t);
  ok('salary vs kharcha: 1 and 2 month windows too',r&&r.t.includes('• Nov 2026: salary PKR 150,000')&&r.t.includes('2 mahine (Oct – Nov 2026)'),r&&r.t);
  ok('salary vs kharcha: chart + table',r&&/jchart/.test(r.html)&&/<table/.test(r.html),r&&r.html.slice(0,200));
  r=d.L('kharcha kam karne ke liye kya karna chahiye');
  ok('advice: ideas from data',r&&r.t.startsWith('Aap ke apne data se mashware')&&(r.t.match(/\n• /g)||[]).length>=3,r&&r.t);
  ok('advice: names biggest category',r&&r.t.includes('Sab se bara kharcha Rashan / Sauda'),r&&r.t);
  r=d.L('6 mahine ka grid filter ke saath');
  ok('grid: answer with filters',r&&r.jg&&/data-act="jagrid"/.test(r.html)&&/data-chg="jagrid"/.test(r.html),r&&r.t);
  ok('grid: average of complete months',r&&r.t.includes('average PKR '+N(sum(D,'2026-07-01','2026-11-30','expense')/5)),r&&r.t);
  r=d.L('is hafte kitna kharcha hua');ok('weekly question -> week grid',r&&r.t.includes('pichle 8 hafte')&&r.t.includes('Is hafte ab tak: PKR '+N(sum(D,'2026-12-07','2026-12-11','expense'))),r&&r.t);
  r=d.L('Is mahine aur pichle mahine ka comparison');
  ok('this vs last month: no misleading % against a full month',r&&!/48% kam/.test(r.t)&&r.t.includes('Pichle mahine inhi dino (1 Nov – 11 Nov)'),r&&r.t);
  r=d.L('6 mahine ka chart');ok('chart answer gets PDF/Excel buttons',r&&(r.html.match(/data-act="jadoc"/g)||[]).length===2,r&&r.html.slice(-300));
  r=d.L('iska excel bana do');ok('"iska excel" -> file of the answer above',r&&/data-act="jadoc"/.test(r.html),r&&r.t);
  const doc=d.ev('(()=>{chLocal("3 mahine ka comparison");return CH.lastDoc()})()')||{};
  ok('comparison file has totals and category rows',doc&&doc.totals?.length===3&&doc.sections?.[0]?.rows?.length>3&&doc.sections[0].rows.some(x=>x[0]==='Kul'),J(doc).slice(0,300));
  // file generation with stubbed XLSX / jsPDF
  const made=await d.ev(`(async()=>{const got=[];window.__ws=[];window.XLSX={utils:{book_new:()=>({s:[]}),encode_cell:o=>String.fromCharCode(65+o.c)+(o.r+1),encode_range:()=>'A3:B9',aoa_to_sheet:a=>{const ws={a};a.forEach((r,ri)=>r.forEach((v,ci)=>{ws[String.fromCharCode(65+ci)+(ri+1)]={t:typeof v==='number'?'n':'s',v}}));return ws},book_append_sheet:(wb,ws,n)=>{wb.s.push(n);window.__ws.push([n,ws])}},write:()=>new ArrayBuffer(4)};
    class P{constructor(){this.internal={pageSize:{getWidth:()=>595,getHeight:()=>842}};this.lastAutoTable=null}setFillColor(){}rect(){window.__pr=(window.__pr||0)+1}setDrawColor(){}line(){window.__pl=(window.__pl||0)+1}setLineWidth(){}setLineDashPattern(){}getTextWidth(t){return String(t).length*4}setTextColor(){}setFontSize(){}text(){}autoTable(o){this.lastAutoTable={finalY:(o.startY||0)+40}}addPage(){}getNumberOfPages(){return 1}setPage(){}output(){return new ArrayBuffer(4)}}P.API={autoTable:1};window.jspdf={jsPDF:P};
    giveFile=async(n)=>{got.push(n)};chLocal("6 mahine ka chart");await repMakeD(CH.lastDoc(),'xlsx');await repMakeD(CH.lastDoc(),'pdf');chLocal("salary vs kharcha 3 mahine");await repMakeD(CH.lastDoc(),'pdf');return got})()`)||{};
  ok('PDF and Excel files are made from answers',made&&made.length===3&&made[0].endsWith('.xlsx')&&made[1].endsWith('.pdf'),J(made));
  const xi=d.ev('JSON.stringify(window.__ws.map(([n,ws])=>[n,Object.keys(ws).filter(k=>ws[k]&&ws[k].t==="n").length,Object.keys(ws).filter(k=>ws[k]&&ws[k].z==="#,##0").length]))');
  ok('Excel has a chart data sheet and numbers formatted with commas',/Chart data/.test(xi||'')&&JSON.parse(xi||'[]').some(x=>x[1]>0&&x[2]===x[1]),xi);
  ok('PDF draws the chart (bars and grid lines)',d.ev('(window.__pr||0)>12&&(window.__pl||0)>=4'),d.ev('[window.__pr,window.__pl].join()'));
  // grid buttons through the chat
  await d.ev('chatAsk("6 mahine ka grid")');
  const g1=d.ev('(()=>{const m=CH.msgs[CH.msgs.length-1];ACT.jagrid({dataset:{k:m.jg,f:"unit",v:"week"}});return CH.msgs[CH.msgs.length-1].t})()')||{};
  ok('grid: switch to weeks',/pichle 8 hafte/.test(g1),g1);
  const g2=d.ev('(()=>{const m=CH.msgs[CH.msgs.length-1];ACT.jagrid({dataset:{k:m.jg,f:"T",v:"both"}});return CH.msgs[CH.msgs.length-1].t})()')||{};
  ok('grid: switch to income and expenses',/Kamai aur kharcha/.test(g2),g2);
  const g3=d.ev('(()=>{const m=CH.msgs[CH.msgs.length-1];ACT.jagrid({dataset:{k:m.jg,f:"T",v:"expense"}});CHG.jagrid({dataset:{k:m.jg},value:"groceries"});return CH.msgs[CH.msgs.length-1].t})()')||{};
  ok('grid: category filter',/^Rashan/.test(g3),g3);
  // facts for Gemini
  const F=d.ev('jaFacts()')||{};ok('Gemini facts: exact 3-month window',F.completeMonthWindows?.[2]?.expense===sum(D,'2026-09-01','2026-11-30','expense')&&F.completeMonthWindows?.[2]?.previous?.expense===sum(D,'2026-06-01','2026-08-31','expense'),J(F&&F.completeMonthWindows));
  ok('Gemini facts: this month vs same days',F.thisMonthSoFar?.expense===sum(D,'2026-12-01','2026-12-11','expense')&&F.lastMonthSameDays?.expense===sum(D,'2026-11-01','2026-11-11','expense'),J(F&&F.thisMonthSoFar));
  ok('Gemini tool period_totals',(d.ev('jaPeriod({from:"2026-10-01",to:"2026-10-31"})')||{}).expense===sum(D,'2026-10-01','2026-10-31','expense'));
  /* ---------- bank SMS ---------- */
  const SMS='PKR 1,762.53 charged at ANTHROPIC SAN F as internet purchase, from A/C xxx7142 (MEEZAN DIGITAL CENTRE) on 09-Dec-2026 at 13:07';
  await d.ev('chatAsk('+J(SMS)+')');
  let m=d.ev('(()=>{const m=CH.msgs[CH.msgs.length-1];return{t:m.t,k:m.jsk,P:JSMS[m.jsk],src:m.src}})()')||{};
  ok('SMS: card shown, not sent to Gemini',m.k&&m.P&&m.P.state==='wait'&&m.src==='local',J(m));
  ok('SMS: amount, date, time',m.P&&m.P.amount===1762.53&&m.P.date==='2026-12-09'&&m.P.time==='13:07:00',J(m.P));
  ok('SMS: shop and Meezan wallet',m.P&&m.P.desc==='ANTHROPIC SAN F'&&m.P.acc==='meezan',J(m.P));
  const n0=d.ev('S.txs.length');ok('SMS: nothing saved before confirm',n0===D.length);
  await d.ev('chatAsk("Is ki entertainment me entry bana do")');
  const t1=d.ev('S.txs[S.txs.length-1]')||{};ok('SMS follow-up: saved in Entertainment',d.ev('S.txs.length')===D.length+1&&t1.cat==='entertainment'&&t1.acc==='meezan'&&t1.amount===1762.53&&t1.date==='2026-12-09',J(t1));
  ok('SMS: learns the shop for next time',d.ev('BK().rules["out:ANTHROPIC SAN F"]')==='x:entertainment',d.ev('J(BK().rules)'));
  await d.ev('chatAsk("Yar ye entry krdo PKR 2,000.00 charged at ANTHROPIC SAN F as internet purchase, from A/C xxx7142 (MEEZAN DIGITAL CENTRE) on 10-Dec-2026 at 09:15")');
  m=d.ev('(()=>{const m=CH.msgs[CH.msgs.length-1];return JSMS[m.jsk]||null})()')||{};ok('SMS with words around it; remembered category',m&&m.amount===2000&&m.cat==='entertainment'&&m.date==='2026-12-10',J(m));
  await d.ev('chatAsk("hbl se")');m=d.ev('JSMS[CH.lastSms]')||{};ok('SMS follow-up: change wallet',m.acc==='hbl'&&m.state==='wait',J(m));
  await d.ev('chatAsk("doodh 200 cash se")');m=d.ev('JSMS[CH.lastSms]')||{};ok('normal entry words do not change the SMS card',m.acc==='hbl'&&m.state==='wait');
  await d.ev('chatAsk("nahi")');m=d.ev('JSMS[CH.lastSms]')||{};ok('SMS: "nahi" cancels',m.state==='cancel'&&d.ev('S.txs.filter(t=>t.src==="sms").length')===1);
  d.ev('(()=>{const k=Object.keys(JSMS)[0];jaSmsUndo(k)})()');ok('SMS: undo removes the entry',d.ev('S.txs.filter(t=>t.src==="sms").length')===0);
  const P=s=>{const r=d.ev('typeof jaSmsParse=="function"?jaSmsParse('+J(s)+'):"nofn"');return r===undefined?'nofn':r};
  let p=P('Dear Customer, Rs.5,000.00 has been debited from your A/C **1234 on 10/12/2026 14:22 at KFC DHA. Avl Bal Rs.20,000');ok('SMS (dd/mm/yyyy, Rs.)',p&&p.amount===5000&&p.date==='2026-12-10'&&p.time==='14:22:00'&&p.who==='KFC DHA'&&p.dir==='out',J(p));
  p=P('PKR 25,000 received from ALI RAZA in your Meezan account on 08-Dec-2026.');ok('SMS income',p&&p.dir==='in'&&p.amount===25000&&p.who==='ALI RAZA'&&p.bank==='mbl',J(p));
  p=P('Your OTP for PKR 5,000 purchase is 123456. Do not share.');ok('SMS: OTP is not an entry',p&&p.bad===true,J(p));
  ok('normal voice entry is not an SMS',P('chai 150 cash se')===null&&P('petrol 3000 diye')===null);
  /* ---------- link with ?sms= (iPhone Shortcuts) ---------- */
  const d2=safe(await load(FILE,{today:'2026-12-11',lang:'ur',url:'https://saiyedsaadali.github.io/Jeb/?sms='+encodeURIComponent(SMS)}));
  ok('?sms= link: address cleaned',d2.window.location.search==='',d2.window.location.href);
  await wait(1500);const s2=d2.ev('(()=>{const m=CH.msgs[CH.msgs.length-1];return m&&m.jsk?JSMS[m.jsk]:null})()')||{};
  ok('?sms= link: opens Jeb AI with the SMS card',s2&&s2.amount===1762.53&&s2.state==='wait',J(s2));
  /* ---------- Gemini fallback ---------- */
  const gm=await d.ev(`(async()=>{const seen=[];window.__fetch=async(u)=>{seen.push(String(u).split('/models/')[1].split(':')[0]);if(seen.length===1)return{status:429,ok:false,json:async()=>({error:{message:'quota'}})};return{status:200,ok:true,json:async()=>({candidates:[{content:{parts:[{text:'hi'}]}}]})}};localStorage.removeItem('hk_gemm');GEMOK='';const j=await gemCall({},'k');return{seen,txt:gemTxt(j),saved:localStorage.getItem('hk_gemm')}})()`)||{};
  ok('Gemini: on 429 tries the next free model',gm.seen?.length===2&&gm.txt==='hi'&&gm.saved===gm.seen?.[1],J(gm));
  const gm2=await d.ev(`(async()=>{const seen=[];window.__fetch=async(u)=>{seen.push(1);return{status:429,ok:false,json:async()=>({error:{message:'quota'}})}};try{await gemCall({},'k');return 'no throw'}catch(e){return e.code+' '+seen.length}})()`)||{};
  ok('Gemini: all models full -> rate_limited after trying all',gm2==='rate_limited 4',gm2);
  await d.ev(`(async()=>{localStorage.setItem('hk_gemkey','AIzaTEST');await chatAsk('aj mosam kesa rahega')})()`);
  m=d.ev('CH.msgs[CH.msgs.length-1]')||{};ok('Gemini limit message is clear and not labelled "free / Jeb ne khud"',m.src===''&&/free limit|limit abhi khatam/.test(m.t),J(m));
  d.ev('window.__fetch=null');

  /* ---------- version 3: years, financial years, quarters, same period, charts, all stocks ---------- */
  d=await boot('ur');const X=[...D];for(const k of [1,2])for(const t of D)X.push({...t,id:t.id+'_y'+k,date:(+t.date.slice(0,4)-k)+t.date.slice(4)});d.window.__x=X;d.ev('S.txs=window.__x');
  const sx=(f,t)=>N(sum(X,f,t,'expense'));
  r=d.L('saal ka comparison');ok('year comparison: same days each year',r&&r.t.startsWith('Kharcha, har saal inhi dino (1 Jan – 11 Dec): 2026 (ab tak) PKR '+sx('2026-01-01','2026-12-11')+', 2025 PKR '+sx('2025-01-01','2025-12-11')),r&&r.t);
  ok('year comparison: full last year too',r&&r.t.includes('Poora saal: 2025 PKR '+sx('2025-01-01','2025-12-31')),r&&r.t);
  r=d.L('pichle saal ka comparison');ok('"pichle saal ka comparison" = this year vs last year',r&&r.t.includes('2026 (ab tak)')&&r.t.includes('2025 PKR'),r&&r.t);
  r=d.L('2024 aur 2025 ka kharcha comparison');ok('two named years',r&&r.t.startsWith('Kharcha: 2025 PKR '+sx('2025-01-01','2025-12-31')+', 2024 PKR '+sx('2024-01-01','2024-12-31')),r&&r.t);
  r=d.L('financial year ka comparison');ok('financial year: July to June, same days',r&&r.t.includes('FY 2026-27 (ab tak) PKR '+sx('2026-07-01','2026-12-11'))&&r.t.includes('FY 2025-26 PKR '+sx('2025-07-01','2025-12-11')),r&&r.t);
  ok('financial year: full previous FY',r&&r.t.includes('Poora saal: FY 2025-26 PKR '+sx('2025-07-01','2026-06-30')),r&&r.t);
  r=d.L('quarter ka comparison');ok('quarters: calendar Q3 2026',r&&r.t.includes('Q3 2026: PKR '+sx('2026-07-01','2026-09-30'))&&r.t.includes('Q4 2026 ab tak (1 Oct – 11 Dec): PKR '+sx('2026-10-01','2026-12-11')),r&&r.t);
  r=d.L('financial year quarter wise kharcha');ok('quarters: financial Q1 = Jul–Sep',r&&r.t.includes('Q1 FY 2026-27: PKR '+sx('2026-07-01','2026-09-30'))&&r.t.includes('Q1 = Jul–Sep'),r&&r.t);
  r=d.L('nov ka kharcha pichle saal ke nov se');ok('same month last year',r&&r.t.startsWith('Kharcha: Nov 2026 PKR '+sx('2026-11-01','2026-11-30')+', Nov 2025 PKR '+sx('2025-11-01','2025-11-30')),r&&r.t);
  r=d.L('nov ka kharcha 3 saal pehle ke nov se');ok('same month 3 years back',r&&r.t.includes('• Nov 2023:')&&r.t.includes('• Nov 2024: PKR '+sx('2024-11-01','2024-11-30'))&&/record 1 Mar 2024 se/.test(r.t),r&&r.t);
  r=d.L('Q3 ka kharcha pichle saal ke Q3 se');ok('same quarter last year',r&&r.t.startsWith('Kharcha: Q3 2026 PKR '+sx('2026-07-01','2026-09-30')+', Q3 2025 PKR '+sx('2025-07-01','2025-09-30')),r&&r.t);
  r=d.L('kharcha grid quarter wise');ok('grid by quarters',r&&r.jg&&r.t.startsWith('Kharcha, pichle 4 quarter'),r&&r.t);
  r=d.L('kharcha grid saal wise');ok('grid by years',r&&r.jg&&/pichle 3 saal/.test(r.t),r&&r.t);
  r=d.L('wallet wise pivot kharcha');ok('pivot rows by wallet',r&&/wallet wise/.test(r.t)&&/Category\b|Wallet/.test(r.html)&&/data-f="by"/.test(r.html),r&&r.t);
  r=d.L('tag wise pivot kharcha');ok('pivot rows by tag',r&&/tag wise/.test(r.t),r&&r.t);
  await d.ev('chatAsk("6 mahine ka grid")');
  const gq=d.ev('(()=>{const m=CH.msgs[CH.msgs.length-1];ACT.jagrid({dataset:{k:m.jg,f:"unit",v:"quarter"}});ACT.jagrid({dataset:{k:m.jg,f:"fy",v:"1"}});return CH.msgs[CH.msgs.length-1].t+"|"+/Q\\d 2\\d-2\\d/.test(CH.msgs[CH.msgs.length-1].html)})()')||'';
  ok('grid buttons: quarters by financial year',/quarter/.test(gq)&&/\|true$/.test(gq),gq);
  // charts: Bar / Line / Donut switch, zoom, thin lines
  await d.ev('chatAsk("6 mahine ka kharcha chart")');
  const cid=d.ev('(()=>{const h=CH.msgs[CH.msgs.length-1].html||"";const m=h.match(/data-jz="(jc[^"]+)"/);return m&&m[1]})()');
  ok('chart answer has the Bar/Line/Donut switch',cid&&/data-act="jctype"/.test(d.ev('CH.msgs[CH.msgs.length-1].html')),cid);
  d.ev('ACT.jctype({dataset:{k:'+J(cid)+',t:"line"}})');
  ok('switch to line chart (kept in the chat history)',/class="jl"/.test(d.ev('CH.msgs[CH.msgs.length-1].html')||''));
  d.ev('ACT.jctype({dataset:{k:'+J(cid)+',t:"donut"}})');
  ok('switch to donut chart',/class="jcd/.test(d.ev('CH.msgs[CH.msgs.length-1].html')||''));
  d.ev('ACT.jctype({dataset:{k:'+J(cid)+',t:"bar"}})');
  const zz=d.ev('(()=>{const z=JCZ['+J(cid)+'];const set=(a,b)=>{z.a=a;z.b=b};const h={n:z.l.length,min:1,a:z.a,b:z.b,set};jzApply(h,z.a,z.b,.5,.5,2);return[z.l.length,z.a,z.b].join()})()')||'';
  ok('pinch zoom narrows the window',(()=>{const[n,a,b]=zz.split(',').map(Number);return n>=6&&b-a<n-1&&b-a>=1})(),zz);
  ok('every chart uses thin lines that do not grow when enlarged',/vector-effect:non-scaling-stroke/.test(d.ev('document.documentElement.outerHTML')||''));
  const dn=d.ev('donut([{label:"A",value:60,color:"#f00"},{label:"B",value:40,color:"#0f0"}],100)')||'';
  ok('donut is zoomable',/jz/.test(dn)&&/jfit/.test(dn),dn.slice(0,200));
  // Jeb Invest: all PSX stocks, held or not
  d.ev(`invCalc=()=>({hold:[{sym:'OGDC',qty:10,avg:100,value:2500,unr:0}],pos:{},list:[]});window.__fetch=async(u)=>{u=String(u);if(!/psx_rates/.test(u))return{ok:false,status:404,json:async()=>[]};
    if(/select=fetched_at/.test(u))return{ok:true,status:200,json:async()=>[{fetched_at:'2026-12-11T10:00:00Z',source:'tv'}]};
    if(/source=neq.tv/.test(u))return{ok:true,status:200,json:async()=>[{symbol:'SYS',name:'Systems Ltd',sector:'Technology',price:600,change_pct:-1.5,volume:900,fetched_at:'2026-12-10T10:00:00Z'}]};
    return{ok:true,status:200,json:async()=>[{symbol:'OGDC',name:'Oil and Gas Dev',sector:'Oil & Gas',price:250,change:5,change_pct:2,volume:5000,fetched_at:'2026-12-11T10:00:00Z'},{symbol:'HUBC',name:'Hub Power',sector:'Power',price:150,change:-3,change_pct:-2,volume:9000,fetched_at:'2026-12-11T10:00:00Z'},{symbol:'OGDC',name:'old',price:240,fetched_at:'2026-12-11T09:50:00Z'}]}}`);
  await d.ev('mktLoad(true)');
  const mk=d.ev('JSON.stringify(MKT.rows&&MKT.rows.map(r=>r.sym+":"+r.p))')||'';
  ok('all stocks: live rates, newest per symbol, older ones too',mk==='["OGDC:250","HUBC:150","SYS:600"]',mk+' '+d.ev('MKT.err'));
  let lh=d.ev('mktList()')||'';ok('all stocks list: most traded first, held one marked',lh.indexOf('HUBC')<lh.indexOf('OGDC')&&/OGDC<\/b> <span class="tagx">Mere/.test(lh)&&/SYS/.test(lh),lh.slice(0,300));
  d.ev('MKT.f="not"');lh=d.ev('mktList()')||'';ok('filter: stocks I do not hold',!/>OGDC</.test(lh)&&/HUBC/.test(lh));
  d.ev('MKT.f="all";MKT.sort="up"');lh=d.ev('mktList()')||'';ok('sort: gainers first',lh.indexOf('OGDC')<lh.indexOf('SYS')&&lh.indexOf('SYS')<lh.indexOf('HUBC'));
  d.ev('MKT.sort="vol";MKT.q="hub"');lh=d.ev('mktList()')||'';ok('search by name',/HUBC/.test(lh)&&!/>OGDC</.test(lh));d.ev('MKT.q=""');
  d.ev('ITAB="port";PSUB="mkt"');const pv=d.ev('portV()')||'';ok('Portfolio has the "Sab stocks" tab',/Sab stocks/.test(pv)&&/Saare PSX stocks/.test(pv)&&/id="mktq"/.test(pv),pv.slice(0,300));
  d.ev('mktOne("HUBC")');ok('stock detail sheet opens with Analysis button',/data-act="syman"/.test(d.ev('document.body.innerHTML')||''));
  // v4: one stock page with tabs, company data saved for offline, full analysis
  d.ev(`window.__fetch=async(u)=>{u=String(u);const j=x=>({ok:true,status:200,json:async()=>x});
    if(/psx_company/.test(u))return j([{symbol:'HUBC',name:'Hub Power Company',sector:'Utilities',industry:'Electric Utilities',market_cap:2e11,shares:1297e6,free_float:9e8,free_float_pct:69,facts:{price_earnings_ttm:4.2,net_income_yoy_growth_ttm:25,debt_to_equity_fq:0.4,return_on_equity_fq:28,dividends_yield_current:9.1,total_revenue_ttm:1.2e11,net_income_ttm:6e10}}]);
    if(/psx_financials/.test(u))return j([{symbol:'HUBC',period_type:'year',period:'2026',period_end:'2026-06-30',revenue:1.2e11,net_profit:6e10,eps:46.2,extra:{dps:30}},{symbol:'HUBC',period_type:'year',period:'2025',period_end:'2025-06-30',revenue:1e11,net_profit:4.8e10,eps:37,extra:{}},{symbol:'HUBC',period_type:'quarter',period:'2026-Q1',period_end:'2026-09-30',revenue:3e10,net_profit:1.5e10,eps:11.5,extra:{}}]);
    if(/psx_dividends/.test(u))return j([{k:'a',symbol:'HUBC',ex_date:'2026-10-20',kind:'cash',per_share:4,period:'1QFY27'}]);
    if(/psx_announcements/.test(u))return j([{k:'b',symbol:'HUBC',ann_date:'2026-12-10',category:'Board Meeting',title:'Board meeting on 20 Dec',url:'https://dps.psx.com.pk/download/document/1.pdf'},{k:'c',symbol:'HUBC',ann_date:'2026-12-09',title:'Bad link',url:'https://evil.example/x'}]);
    return{ok:false,status:404,json:async()=>[]}}`);
  const coraw=await d.ev('coFetch("HUBC").then(x=>JSON.stringify([x.co.name,x.fin.length,x.div.length,x.ann.length]))');
  ok('company data: reads company, results, dividends and announcements',coraw==='["Hub Power Company",3,1,2]',coraw);
  await d.ev('(async()=>{coLoad("HUBC",true);for(let i=0;i<40&&(!CO.HUBC||CO.HUBC.busy);i++)await new Promise(r=>setTimeout(r,20))})()');
  d.ev('SKT.tab="co"');let sk=d.ev('skPanel("HUBC",()=>"ANA")')||'';
  ok('stock page has Analysis, Company, Financials, Dividends, Announcements tabs',/class="sktabs"/.test(sk)&&['ana','co','fin','div','ann'].every(k=>sk.includes('data-v="'+k+'"')),sk.slice(0,200));
  ok('Company tab: name, sector, P/E, free float, growth',/Hub Power Company/.test(sk)&&/Utilities/.test(sk)&&/4\.2/.test(sk)&&/69\.0%/.test(sk)&&/25\.0%/.test(sk),sk.slice(0,900));
  ok('Company tab: save all for offline button',/data-act="skall"/.test(sk));
  d.ev('SKT.tab="fin";SKT.per="year"');sk=d.ev('skPanel("HUBC",()=>"")')||'';
  ok('Financials tab: yearly results with growth and dividend per share',/sktbl/.test(sk)&&/2026/.test(sk)&&/2025/.test(sk)&&/▲25%/.test(sk)&&/Rs 30\.00/.test(sk)&&!/2026-Q1/.test(sk),sk.slice(0,600));
  ok('Financials tab: profit/loss, EPS and sales charts with values',/aria-label="(Profit and loss chart|Munafe aur nuqsan ka chart)"/.test(sk)&&/aria-label="(EPS chart|EPS ka chart)"/.test(sk)&&/aria-label="(Sales chart|Sales ka chart)"/.test(sk)&&/>60\.0B</.test(sk)&&/>46\.20</.test(sk),sk.slice(0,300));
  ok('Financials tab: latest year card vs same period last year',/(Latest year|Sab se naya saal): 2026/.test(sk)&&/(same period last year|pichle saal yahi muddat)/.test(sk)&&(sk.match(/▲25%/g)||[]).length>=2,sk.slice(0,800));
  {const t=d.ev(`skFinTop([{period:'2027-Q1',period_end:'2026-09-30',net_profit:-5e9,eps:-2,revenue:9e9},{period:'2026-Q4',net_profit:1e9,eps:1,revenue:8e9},{period:'2026-Q3',net_profit:1e9},{period:'2026-Q2',net_profit:1e9},{period:'2026-Q1',period_end:'2025-09-30',net_profit:4e9,eps:3,revenue:1e10}],'quarter')`)||'';
   ok('Financials tab: quarter compared with the same quarter last year, loss shown red',/(Latest quarter|Sab se naya quarter): 2027-Q1/.test(t)&&/2026-Q1/.test(t)&&/>(Loss|Nuqsan)</.test(t)&&/class="red"/.test(t)&&/▼10%/.test(t),t.slice(0,700))}
  ok('Financials chart: short numbers',d.ev('[skSh(6e10),skSh(-1.25e9),skSh(4.5e6),skSh(12.5)].join(",")')==='60.0B,-1.3B,4.5M,12.50',d.ev('[skSh(6e10),skSh(-1.25e9),skSh(4.5e6),skSh(12.5)].join(",")'));
  d.ev('SKT.per="quarter"');sk=d.ev('skPanel("HUBC",()=>"")')||'';ok('Financials tab: quarterly switch',/2026-Q1/.test(sk)&&!/>2025</.test(sk));
  d.ev('SKT.tab="div"');sk=d.ev('skPanel("HUBC",()=>"")')||'';ok('Dividends tab: history with ex date and yield',/Rs 4\.00/.test(sk)&&/20 Oct 2026/.test(sk)&&/9\.1%/.test(sk),sk.slice(0,500));
  d.ev('SKT.tab="ann"');sk=d.ev('skPanel("HUBC",()=>"")')||'';ok('Announcements tab: newest first, PSX links only',sk.indexOf('Board meeting')<sk.indexOf('Bad link')&&/dps\.psx\.com\.pk\/download/.test(sk)&&!/evil\.example/.test(sk),sk.slice(0,600));
  d.ev('ACT.sktab({dataset:{v:"fin",s:"HUBC"}})');ok('tab button switches the tab',d.ev('SKT.tab')==='fin');
  d.ev('window.__fetch=async()=>{throw new Error("offline")};delete CO.HUBC;OFF.mem={}');
  await d.ev('(async()=>{coLoad("HUBC",true);for(let i=0;i<40&&(!CO.HUBC||CO.HUBC.busy);i++)await new Promise(r=>setTimeout(r,20))})()');
  d.ev('SKT.tab="co"');sk=d.ev('skPanel("HUBC",()=>"")')||'';ok('offline: company data comes from the copy saved in the phone',/Hub Power Company/.test(sk)&&/Offline/.test(sk),sk.slice(-300)+' '+d.ev('JSON.stringify(CO.HUBC&&{e:CO.HUBC.err,off:CO.HUBC.off})'));
  // full analysis with three time frames and targets drawn ahead by date
  const va=d.ev(`(()=>{const R=[];let p=100;const d0=new Date('2025-11-01T12:00:00');for(let i=0;i<300;i++){const dt=new Date(d0.getTime()+i*86400000);if(dt.getDay()===0||dt.getDay()===6)continue;p*=1+(Math.sin(i/9)*0.01+0.0015);R.push({d:dt.toISOString().slice(0,10),o:p,h:p*1.01,l:p*0.99,c:p,v:100000+(i%7)*20000})}
    const a=window.__jebPSX.analyse('HUBC',R);a.D={volume:80000};const h=skVerdict(a);return JSON.stringify({h,last:R[R.length-1].d})})()`)||'{}';
  const VA=JSON.parse(va);const vh=VA.h||'';
  ok('analysis: short, medium and long term verdicts with RSI',/Short/.test(vh)&&/Medium/.test(vh)&&/Long/.test(vh)&&(vh.match(/RSI \d+/g)||[]).length>=3,vh.slice(0,400));
  ok('analysis: volume traded, left and how many shares can be bought',/shares bik chuke/.test(vh)&&/bina qeemat hilaye/.test(vh)&&/free float/.test(vh),vh.slice(0,300));
  ok('analysis: company results are part of the long term view',/Munafa saal mein 25% barha/.test(vh)&&/Qarz kam/.test(vh));
  const cols=(vh.match(/#0e7490|#15803d|#7c3aed/g)||[]).length;ok('analysis chart: three target lines going ahead to their dates',/class="jfit skchart"/.test(vh)&&cols>=6&&/stroke-dasharray="3 3"/.test(vh)&&/Aaj/.test(vh),'cols '+cols);
  const lastLbl=(vh.match(/text-anchor="end" style="fill:var\(--mut\)">([^<]+)</)||[])[1]||'';ok('analysis chart: time axis runs past today',lastLbl&&Date.parse(lastLbl)>Date.parse(VA.last),lastLbl+' vs '+VA.last);
  // offline price history for the analysis
  const oh=await d.ev(`(async()=>{await offSet('ph:ZZZ',{at:Date.now(),R:[{d:'2026-12-10',c:10},{d:'2026-12-11',c:11}]});const o=phHist;phHist=async()=>{throw{code:'net'}};try{const R=await skHist('ZZZ');return R.length+':'+(R.off?1:0)}catch(e){return 'err'}finally{phHist=o}})()`);
  ok('offline: price history comes from the phone when Drive is not reachable',oh==='2:1',oh);
  d.ev('SKT.tab="ana";SYMI.HUBC={a:null,err:"x"}');const sih=d.ev('symInfoHtml("HUBC")')||'';ok('held stock page also has the tabs',/class="sktabs"/.test(sih));
  d.ev('window.__fetch=null');
  /* ---------- build 6: "sirf <category>", typos, carry-over (saad's 4 screenshots) ---------- */
  {const e=await boot('ur');const OX=[['2026-08',1911],['2026-09',2011],['2026-10',2111],['2026-11',2211],['2026-12',2311]];
    e.window.__ox=OX;e.ev('S.cats.expense.push({id:"other-expenses",name:"Other Expenses",icon:"other",color:"#999"});window.__ox.forEach(([M,a],i)=>S.txs.push({id:"ox"+i,type:"expense",amount:a,acc:"bank",cat:"other-expenses",date:M+"-09",time:"10:00",tags:[],desc:"",created:1}))');
    const A=async q=>{await e.ev('chatAsk('+J(q)+')');return e.ev('CH.msgs[CH.msgs.length-1].t')||''};
    let t=await A('Sirf other expanses ki category ka');
    ok('"sirf other expanses" = only Other Expenses (typo understood)',/^Other Expenses/.test(t)&&t.includes('PKR 2,311')&&!/Rashan|Deegar|Petrol/.test(t),t);
    t=await A('Month wise other expense ki summary dikhao');
    ok('month wise summary of one category, not total kharcha',/^Other Expenses, .*mahine wise/.test(t)&&t.includes('• Nov 2026: PKR 2,211')&&t.includes('Kul PKR 10,555')&&!/Rashan/.test(t),t);
    t=await A('Sirf other expanses ki category ka Monthly comparison dikhao');
    ok('monthly comparison of one category only',/^Other Expenses: Nov 2026 PKR 2,211, Oct 2026 PKR 2,111/.test(t),t);
    t=await A('Monthly compensation');
    ok('"compensation" typo = comparison, keeps Other Expenses from the last question',/^Other Expenses: Nov 2026 PKR 2,211/.test(t)&&!/Opening|categor/i.test(t),t);
    await A('category wise kharcha november');t=await A('sirf groceries');
    ok('"sirf groceries" after a November question = only that category, November',/^Rashan \/ Sauda, Nov 2026: kul PKR 28,000/.test(t),t);
    t=await A('category wise kharcha november');ok('month name in a category wise question is used',/^Kharcha, Nov 2026: kul PKR 106,511/.test(t),t);
    ok('other alone still = Other (Deegar)',/Deegar/.test(e.L('other ka kharcha').t||''));
    ok('typo fixer leaves normal words',e.ev('chNorm("chai 150 cash se")')==='chai 150 cash se'&&e.ev('chNorm("Comparision of expences")')==='comparison of expenses',e.ev('chNorm("Comparision of expences")'));
    ok('category match: longer name wins over shorter',e.ev('catMatch(" other expenses ","expense").map(c=>c.id).join()')==='other-expenses');}
  /* ---------- English ---------- */
  d=await boot('en');ok('loads without script errors (en)',!d.errs.length,d.errs.join(' | '));
  r=d.L('Current month expenses');ok('"Current month expenses" = full month total, not Other',r&&r.t.startsWith('Dec 2026 total expenses: PKR 54,100')&&!/Other Expenses/.test(r.t),r&&r.t);
  r=d.L('Current month total expensest');ok('typo "expensest" still = expenses (not wallet balances)',r&&r.t.startsWith('Dec 2026 total expenses'),r&&r.t);
  r=d.L('weekly comparison of my expenses');ok('English weekly comparison',r&&r.t.startsWith('Expenses: 30 Nov – 6 Dec'),r&&r.t);
  r=d.L('what should I do to save more');ok('English advice',r&&r.t.startsWith('Ideas from your own data'),r&&r.t);
  r=d.L('salary vs expenses last 2 months');ok('English salary vs expenses',r&&r.t.startsWith('Salary vs expenses')&&r.t.includes('2 months (Oct – Nov 2026)'),r&&r.t);
  // top N stocks (stubbed portfolio)
  d.ev(`(()=>{INV().trades.push({id:'x1',type:'buy',sym:'AAA',qty:10,rate:100,date:'2026-01-01'});invCalc=()=>({hold:[{sym:'AAA',qty:10,avg:100,price:150,unr:500},{sym:'BBB',qty:10,avg:200,price:180,unr:-200},{sym:'CCC',qty:5,avg:100,price:110,unr:50},{sym:'DDD',qty:1,avg:1000,price:1300,unr:300}],holdCost:4500,holdVal:5000,priced:true,unr:650,realized:0,divNet:0})})()`);
  r=d.L('Top 5 best stocks (in my portfolio)');ok('top 5 stocks ranked by return',r&&/1\. AAA: \+50\.0%/.test(r.t)&&/2\. DDD: \+30\.0%/.test(r.t)&&/4\. BBB: -10\.0%/.test(r.t),r&&r.t);
  r=d.L('my worst 2 shares');ok('worst shares',r&&/1\. BBB/.test(r.t)&&!/3\./.test(r.t),r&&r.t);
  r=d.L('mera portfolio kaisa he');ok('portfolio summary unchanged',r&&/shares hain|shares/.test(r.t)&&!/^Your top/.test(r.t),r&&r.t);
  /* ---------- regression: old answers that must stay the same ---------- */
  if(OLD){const o=await load(OLD,{today:'2026-12-11',lang:'ur'});o.window.__data=gen();o.ev('S.txs=window.__data;S.accounts.push({id:"ahmed",name:"Ahmed",kind:"person",opening:0});S.accounts.push({id:"meezan",name:"Meezan Bank",kind:"bank",opening:0});S.accounts.push({id:"hbl",name:"HBL",kind:"bank",opening:0})');
    const n=await boot('ur');ok('fixed: "pichle mahine ki kamai" = full income, not PKR 0',/kul kamai: PKR 155,800/.test(n.L('pichle mahine ki kamai').t)&&/PKR 0 aaya/.test(o.ev('chLocal("pichle mahine ki kamai")')));
    const same=['is mahine kitna kharcha hua','6 mahine ka kharcha chart','petrol ka chart','kis pe kitna udhaar he','mere wallets mein kitne paise hain','pichle 3 mahine ka average kharcha','is saal kitna kharcha hua','nov ka kharcha','groceries pe kitna kharch hua','oct aur nov ka comparison','is mahine ka pdf bana do','poore hisaab ka summary pdf','is saal ka excel bana do','chai 150 cash se','history dikhao','meri kamai aur kharcha chart','sona kitne ka he'];
    for(const q of same){const a=o.ev('(()=>{const L=chLocal('+J(q)+');return JSON.stringify(L&&typeof L==="object"?{t:L.t,entry:L.entry}:L)})()'),b=n.ev('(()=>{const L=chLocal('+J(q)+');return JSON.stringify(L&&typeof L==="object"?{t:L.t,entry:L.entry}:L)})()');ok('unchanged: '+q,a===b,'old '+a+' | new '+b)}}
  console.log(`\n${pass} passed, ${fail} failed`);if(bad.length)console.log(' - '+bad.join('\n - '));process.exit(fail?1:0)})().catch(e=>{console.log('CRASH',e.stack||e);process.exit(2)});
