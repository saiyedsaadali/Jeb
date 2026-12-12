// Build 6 UI tests (jsdom). Usage: node b6.test.js <html>
const load=require('./load');const FILE=process.argv[2];let pass=0,fail=0;const bad=[];
const ok=(n,c,i)=>{if(c)pass++;else{fail++;bad.push(n+(i?' :: '+String(i).slice(0,300):''))}};const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const d=await load(FILE,{today:'2026-12-11',lang:'en'});const w=d.window,ev=d.ev;ok('loads',!d.errs.length,d.errs.join('|'));
  /* fake network: psx_rates and psx_screen */
  const rates=[{symbol:'HUBC',name:'Hub Power',sector:'Power',price:150,change:2,change_pct:1.3,volume:5e6,fetched_at:'2026-12-11T09:00:00Z'},{symbol:'OGDC',name:'Oil & Gas Dev',sector:'Oil',price:200,change:-3,change_pct:-1.5,volume:7e6,fetched_at:'2026-12-11T09:00:00Z'},{symbol:'XYZ',name:'Xyz Ltd',sector:'Misc',price:10,change:0,change_pct:0,volume:1e3,fetched_at:'2026-12-11T09:00:00Z'}];
  const scr=[{symbol:'HUBC',indexes:['KSE100','KMI30','KMIALLSHR'],shariah:true,rec_d:0.27,rec_w:0.27,rec_m:0.38,rsi:56,updated_at:'2026-12-11T12:40:00Z'},{symbol:'OGDC',indexes:['KSE100','KMIALLSHR'],shariah:true,rec_d:-0.49,rec_w:-0.34,rec_m:0.23,rsi:24,updated_at:'2026-12-11T12:40:00Z'},{symbol:'XYZ',indexes:[],shariah:false,rec_d:0,rec_w:0.05,rec_m:-0.2,updated_at:'2026-12-11T12:40:00Z'}];
  w.__fetch=async u=>{u=String(u);const j=x=>({ok:true,status:200,json:async()=>x,text:async()=>JSON.stringify(x)});if(u.includes('psx_screen'))return j(scr);if(u.includes('psx_rates?select=fetched_at'))return j([{fetched_at:'2026-12-11T09:00:00Z',source:'tv'}]);if(u.includes('psx_rates'))return j(rates);if(u.includes('version.json'))return j({v:'2026-12-12',build:6});return {ok:false,status:404,json:async()=>({})}};
  ev('LOGGED=true;ITAB="port";PSUB="mkt"');await ev('mktLoad(true)');await ev('mscrLoad(true)');
  const list=()=>ev('mktFilter(mktHeld()).map(r=>r.sym).join(",")');
  ok('all stocks load',list()==='OGDC,HUBC,XYZ',list());
  ok('screen data loaded',ev('Object.keys(MSCR.m).length')===3);
  ev('MKT.idx="KMI30"');ok('index filter KMI-30',list()==='HUBC',list());
  ev('MKT.idx="KSE100"');ok('index filter KSE-100',list()==='OGDC,HUBC',list());
  ev('MKT.idx="";MKT.sh=true');ok('Shariah filter',list()==='OGDC,HUBC',list());
  ev('MKT.sh=false;MKT.term="d";MKT.str="up"');ok('short term strong',list()==='HUBC',list());
  ev('MKT.str="dn"');ok('short term weak',list()==='OGDC',list());
  ev('MKT.term="m";MKT.str="dn"');ok('long term weak',list()==='XYZ',list());
  ev('MKT.term="w";MKT.str="mid"');ok('mid term medium',list()==='XYZ',list());
  ev('MKT.term="";MKT.str="up"');ok('any term strong',list()==='OGDC,HUBC',list());
  ev('MKT.str="";MKT.idx="KMI30"');const v=ev('mktV()');
  ok('filter count badge',/class="mfn">1</.test(v),v.slice(0,300));ok('compact: sort is a select',/data-chg="mktsort"/.test(v));ok('panel closed by default',!/mfpanel/.test(v));
  ev('ACT.mktf()');ok('panel opens',/mfpanel/.test(ev('mktV()')));
  ok('row shows index tags',/KMI-30/.test(ev('mktRow(MKT.rows.find(r=>r.sym==="HUBC"),new Set())'))&&/Shariah/.test(ev('mktRow(MKT.rows.find(r=>r.sym==="HUBC"),new Set())')));
  ev('ACT.mktset({dataset:{k:"idx",v:"KMI30"}})');ok('tap again clears index',ev('MKT.idx')==='');
  ev('ACT.mktclear()');ok('clear filters',ev('mktFcount()')===0&&list()==='OGDC,HUBC,XYZ');
  /* refresh all */
  await ev('refreshAll()');ok('refresh: result sheet',/Data updated up to/.test(w.document.body.innerHTML),'');
  ok('refresh: lists all stocks row',/All PSX stocks/.test(ev('rfaSheet().html()')));
  ok('refresh: app version row',/latest/.test(ev('rfaSheet().html()')));
  /* language switch: open sheet redraws */
  ev('setLang("ur")');ok('live lang: open sheet in Urdu',/Data update ho gaya/.test(w.document.body.innerHTML),w.document.querySelector('.sheet')&&w.document.querySelector('.sheet').textContent.slice(0,200));
  ok('messages: toast in Urdu',(ev('msgL("Saved")')||'')!=='' );
  ev('setLang("en")');
  /* yearly events planner */
  ev('PLAN()');ok('planner: 3 default events',ev('S.plan.list.map(e=>e.key).join()')==='ramzan,eidf,eida');
  const nx=k=>ev(`plNext(S.plan.list.find(e=>e.key==="${k}"))`);
  ok('planner: Ramzan date from Hijri',/^2027-02-0[789]$/.test(nx('ramzan')),nx('ramzan'));
  ok('planner: Eid ul Fitr date',/^2027-03-(0[89]|1[01])$/.test(nx('eidf')),nx('eidf'));
  ok('planner: Bakra Eid date',/^2027-05-1[5-8]$/.test(nx('eida')),nx('eida'));
  ok('planner: Eid estimate = sum of items',ev('plEst(S.plan.list.find(e=>e.key==="eidf"))')===64000);
  ev('S.plan.list.find(e=>e.key==="eidf").aside=14000');const pi=ev('JSON.stringify(plInfo(S.plan.list.find(e=>e.key==="eidf")))');const PI=JSON.parse(pi);
  ok('planner: gap = estimate - set aside',PI.gap===50000,pi);ok('planner: monthly saving needed',PI.per>15000&&PI.per<22000,pi);
  ok('planner: sheet renders',/Next 12 months/.test(ev('plSheet().html()'))&&/Bakra Eid/.test(ev('plSheet().html()')));
  ok('planner: event sheet has items',/Eidi/.test(ev('plOne("pl_eidf").html()')));
  const say=q=>ev('(()=>{const L=chLocal('+JSON.stringify(q)+');return L==null?null:typeof L==="string"?L:L.t})()');
  let a=say('Eid ke liye kitna chahiye');ok('AI: eid need',a&&a.startsWith('Eid ul Fitr')&&a.includes('PKR 50,000'),a);
  a=say('bakra eid kab he');ok('AI: bakra eid when',a&&a.startsWith('Bakra Eid')&&/May 2027/.test(a),a);
  a=say('eid ki shopping 30000 kar do');ok('AI: change item estimate',a&&a.includes('30,000')&&ev('S.plan.list.find(e=>e.key==="eidf").items[0].est')===30000,a);
  a=say('bakra eid mein bakra transport 4000 add karo');ok('AI: add item',a&&/add kar diya/.test(a)&&ev('S.plan.list.find(e=>e.key==="eida").items.some(i=>i.est===4000)'),a);
  a=say('saal ke events ka plan dikhao');ok('AI: planner summary',a&&a.startsWith('Agle 12 mahine'),a);
  a=say('pichli eid pe kitna kharcha hua');ok('AI: past spend not hijacked',!a||!/Andaza/.test(a),a);
  ev('ACT.pladd');ok('planner: open action',typeof ev('ACT.planner')==='function');
  /* Jeb AI and stocks */
  ev('INV().trades.push({id:"t1",type:"buy",sym:"HUBC",qty:100,rate:120,amount:12000,date:"2026-10-01",created:1});INV().prices.HUBC=150');
  a=say('HUBC ka rate kya he');ok('AI stock: rate',a&&a.includes('HUBC')&&a.includes('150'),a);
  a=say('mere paas hubc ke kitne shares hain');ok('AI stock: holding',a&&/100 shares/.test(a)&&/12,000/.test(a),a);
  a=say('OGDC ka analysis batao');ok('AI stock: rating',a&&/short term Kamzor/.test(a)&&/KSE-100/.test(a),a);
  a=say('mere shares mein kitne shariah wale stocks hain');ok('AI stock: Shariah of holdings',a&&/Shariah ke mutabiq/.test(a),a);
  const tr1=ev('(()=>{const L=chLocal("OGDC ke 50 shares 200 pe khareede");return L&&L.pk?L.pk:null})()');ok('AI stock: trade preview (not expense)',!!tr1,tr1);
  if(tr1){ev('chApply('+JSON.stringify(tr1)+')');ok('AI stock: trade saved on confirm',ev('INV().trades.some(t=>t.sym==="OGDC"&&+t.qty===50)'));ev('chUndo('+JSON.stringify(tr1)+')');ok('AI stock: undo',!ev('INV().trades.some(t=>t.sym==="OGDC")'))}
  a=say('kon se stocks mazboot hain');ok('AI stock: strong list',a&&a.includes('HUBC'),a);
  a=say('kal 500 ka doodh liya');ok('AI: normal expense not treated as trade',!a||!a.pk,a&&a.t);
  /* Drive in another Gmail */
  const seen=[];w.__fetch=async(u,o)=>{seen.push([String(u),o&&o.headers&&o.headers.Authorization]);return{ok:true,status:200,json:async()=>({files:[]}),arrayBuffer:async()=>new ArrayBuffer(0)}};
  ev('GM=GSHIM;GSTAND=true;GTOK="main";GTEXP=Date.now()+3600000;GEMAIL="me@gmail.com";D2.on=true;D2.m="other@gmail.com";D2.t="second";D2.e=Date.now()+3600000;D2.folder="Jeb Data";D2.fid=""');
  await ev('GSHIM.callTool(DRV,"search_files",{query:"title = \'x\'"})');ok('drive2: Drive calls use the second Gmail',seen.length&&seen[seen.length-1][1]==='Bearer second',JSON.stringify(seen));
  await ev('GSHIM.callTool("Gmail","search_threads",{query:"from:x"})');ok('drive2: Gmail still uses the login Gmail',seen[seen.length-1][1]==='Bearer main',JSON.stringify(seen.slice(-1)));
  await ev('drvDir().catch(()=>null)');ok('drive2: folder name used',seen.some(x=>decodeURIComponent(x[0].replace(/\+/g,' ')).includes("name = 'Jeb Data'")),seen.map(x=>decodeURIComponent(x[0])).join(' | '));
  ok('drive2: sheet shows account',/other@gmail.com/.test(ev('d2Sheet().html()')));
  ev('D2.t=null');let er='';try{await ev('gFetchD("https://www.googleapis.com/drive/v3/files").catch(e=>e.code)').then(x=>er=x)}catch(e){}ok('drive2: expired token asks to reconnect',er==='g_login2',er);
  ev('D2.on=false;GSTAND=false;GM=null');
  /* brokers */
  ev('INV().gm={seen:[],brk:["akd","topline"]}');const bq=ev('JSON.stringify(brkQueries())');ok('brokers: picked brokers become Gmail searches',/akdsecurities\.net/.test(bq)&&/topline\.com\.pk/.test(bq)&&/has:attachment/.test(bq),bq);
  ok('brokers: KTrade not searched twice',!/kasb/.test(bq));
  ok('brokers: chips show checked',/name="brk_akd" checked/.test(ev('brkChips()')));
  ok('brokers: read from dialog',ev('JSON.stringify(brkRead({brk_igi:"1",brk_akd:""}))')==='["igi"]');
  ok('brokers: address to broker name',ev('(brkFind("confirm@akdsecurities.net")||{}).n')==='AKD Securities');
  ev('INV().gm={seen:[]}');
  /* help */
  const hids=ev('JSON.stringify(window.__jebHelp.ids())');ok('help: build 2-6 topics present',['sms','compare','allstocks','stockpage','aistocks','brokers','refresh','planner','drive2','update','desktop'].every(x=>hids.includes('"'+x+'"')),hids);
  let herr=[];for(const id of JSON.parse(hids)){try{const t=ev('helpTopic('+JSON.stringify(id)+').html()');if(!/hlp-steps/.test(t))herr.push(id+':nosteps');ev('helpGo('+JSON.stringify(id)+')')}catch(e){herr.push(id+':'+e.message)}}ev('closeAll()');ok('help: every topic opens and its button works',!herr.length,herr.join(', '));
  ok('help: new topics show an icon, no broken picture',/hlp-ic/.test(ev('helpTopic("planner").html()'))&&!/help\/en-planner/.test(ev('helpTopic("planner").html()')));
  ok("what's new: build 6 entry and tips button",ev('WHATS.some(w=>w.b===6)')&&ev('WHATS[0].b')===ev('APPV.build')&&/data-act="tips"/.test(ev('wnSheet().html()')));
  ok('menu: Tips row',/data-act="tips"/.test(ev('menuSheet().html()')));
  /* tips */
  ok('tips: sheet has build 6 tips',/Filters/.test(ev('tipsSheet().html()'))||/filter/i.test(ev('tipsSheet().html()')));
  console.log(bad.join('\n'));console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
