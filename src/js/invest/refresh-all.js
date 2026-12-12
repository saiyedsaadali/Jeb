/* ---------- Refresh everything at once: live rates, all stocks, company data, Google Drive, bank mail, app version ---------- */
const RFA={busy:false,last:null};
function rfaLs(k){try{return +(localStorage.getItem(k)||0)}catch(e){return 0}}
function rfaTime(t){if(!t)return '';const d=new Date(typeof t==='number'?t:Date.parse(t));if(isNaN(d))return '';return d.toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Karachi'})}
async function refreshAll(){if(RFA.busy){toast(tr('Already refreshing…','Pehle se refresh ho raha he…'));return}RFA.busy=true;rfaSpin(true);toast(tr('Refreshing rates and data…','Rates aur data refresh ho rahe hain…'));
  const b={sb:SBAT,mkt:MKT.at,mktn:(MKT.rows||[]).length,co:rfaLs('jeb_coall'),rev:S.rev||0,drv:rfaLs(skey('hk_drvat')),ntx:(S.txs||[]).length,ver:VERNEW?VERNEW.build:0};
  const run=async f=>{try{await f()}catch(e){}};let hasCo=false;try{hasCo=!!localStorage.getItem('jeb_coall')||!!(INV().trades||[]).length}catch(e){}
  await Promise.all([run(()=>{SBLAST=0;return sbPull(true)}),run(()=>mktLoad(true)),run(()=>hasCo?coSaveAll(true):null),run(()=>GM&&LOGGED?drvLoad():null),run(()=>GM&&S.bk&&S.bk.since?bkSync({quiet:true}):null),run(()=>{VERLAST=0;return verCheck(false)})]);
  for(let i=0;i<40&&(SBBUSY||MKT.busy||COALL.busy||DRVBUSY);i++)await new Promise(r=>setTimeout(r,150));
  const a={sb:SBAT,mkt:MKT.at,mktn:(MKT.rows||[]).length,co:rfaLs('jeb_coall'),rev:S.rev||0,drv:rfaLs(skey('hk_drvat')),ntx:(S.txs||[]).length,ver:VERNEW?VERNEW.build:0};
  const L=[];const add=(ic,ok,t,d)=>L.push({ic,ok,t,d});
  add('chart',a.sb&&a.sb!==b.sb,tr('Your stock rates','Aap ke stocks ke rates'),a.sb?(a.sb!==b.sb?tr('Updated · rates of ','Update ho gaye · rates ')+rfaTime(a.sb):tr('Already latest · rates of ','Pehle se taaza · rates ')+rfaTime(a.sb)):(SBERR?tr('Could not load now','Abhi nahi aaye'):tr('No stocks held yet','Abhi koi stock nahi')));
  add('trend',a.mkt&&a.mkt!==b.mkt,tr('All PSX stocks','Saare PSX stocks'),a.mktn?tr(`${a.mktn} stocks · rates of `,`${a.mktn} stocks · rates `)+rfaTime(a.mkt):tr('Could not load now','Abhi nahi aaye'));
  if(hasCo)add('info',a.co>b.co,tr('Company data','Companies ka data'),a.co>b.co?tr(`${COALL.n} companies saved on this phone`,`${COALL.n} companies is phone mein save`):(COALL.err?tr('Could not download now','Abhi download nahi hua'):tr('Already saved · ','Pehle se save · ')+rfaTime(a.co)));
  if(GM&&LOGGED)add('cloud',a.rev!==b.rev||a.drv!==b.drv,'Google Drive',a.rev>b.rev&&a.ntx!==b.ntx?tr('New data came from Drive','Drive se naya data aa gaya'):a.drv!==b.drv?tr('Saved to Drive · ','Drive mein save · ')+rfaTime(a.drv):(DRVMSG||tr('Already in sync','Pehle se barabar')));
  if(GM&&S.bk&&S.bk.since)add('mail',a.ntx>b.ntx,tr('Bank emails','Bank emails'),a.ntx>b.ntx?tr(`${a.ntx-b.ntx} new entries`,`${a.ntx-b.ntx} nayi entries`):tr('Nothing new','Kuch naya nahi'));
  add('down',!!a.ver,tr('App version','App ki version'),a.ver?tr(`Build ${a.ver} is ready`,`Build ${a.ver} tayyar he`):tr(`Build ${APPV.build} · latest`,`Build ${APPV.build} · sab se nayi`));
  RFA.last={at:Date.now(),L};RFA.busy=false;rfaSpin(false);try{render();renderInv()}catch(e){}
  const n=L.filter(x=>x.ok).length;toast(n?tr(`${n} things updated`,`${n} cheezein update ho gayin`):tr('Everything is up to date','Sab kuch pehle se taaza he'));openSheet(rfaSheet())}
function rfaSheet(){return{title:tr('Refresh','Refresh'),wide:1,live:true,lang:1,html:()=>{const r=RFA.last;if(!r)return '';
  return `<div class="card rfahero" style="margin-top:12px"><svg class="ic"><use href="#i-refresh"/></svg><span class="grow"><b class="mont">${tr('Data updated up to','Data update ho gaya')}</b><div class="mut sm">${esc(rfaTime(r.at))}${LANG==='en'?'':' tak'}</div></span></div>
   <div class="card" style="margin-top:10px">${r.L.map(x=>`<div class="rfarow"><span class="rfai ${x.ok?'on':''}"><svg class="ic"><use href="#i-${x.ic}"/></svg></span><span class="grow"><b>${esc(x.t)}</b><div class="mut sm">${esc(x.d)}</div></span><span class="rfab ${x.ok?'grn':'mut'}">${x.ok?tr('Updated','Update'):tr('Same','Waisa hi')}</span></div>`).join('')}</div>
   ${VERNEW?`<div class="btns"><button class="btn" data-act="vreload">${tr('Install the new version','Nayi version lagayein')}</button></div>`:''}
   <div class="btns"><button class="btn o s" data-act="invrefresh">${tr('Refresh again','Dobara refresh karein')}</button></div>`}}}
function rfaSpin(on){for(const b of document.querySelectorAll('[data-act="invrefresh"],[data-act="mktref"]'))b.classList.toggle('spin',!!on)}
Object.assign(ACT,{invrefresh:()=>refreshAll()});
Object.assign(ACT,{mktsh:()=>{MKT.sh=!MKT.sh;MKT.lim=80;mktDraw()},mktf:()=>{MKT.fopen=!MKT.fopen;mktDraw()},mktclear:()=>{Object.assign(MKT,{idx:'',sh:false,term:'',str:'',sec:'',f:'all',lim:80});mktDraw()}});
Object.assign(CHG,{mktsort:el=>{MKT.sort=el.value;MKT.lim=80;mktDraw()}});
