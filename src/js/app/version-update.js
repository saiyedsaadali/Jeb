/* ---------- Version, "What's new", update alert (saad 2026-12-09) ----------
   Bump APPV (+ WHATS, + version.json in the GitHub repo) on EVERY publish. The GitHub app reads version.json and shows a bar when the build there is newer. */
const APPV={v:'2026-12-12',build:7};
const WHATS=[
 {b:7,d:'2026-12-12',t:[
  ['Levels record: every trading day Jeb saves the entry, target and stop levels from Stock Analysis for your stocks by itself, and checks later whether the target or the stop was reached and when. Open it in Analytics → Levels record; tap a stock for the day-by-day detail and status report.','Levels ka record: Jeb har karobari din Stock ka jaiza ke entry, target aur stop levels aap ke stocks ke liye khud save karta he, aur baad mein check karta he ke target ya stop laga ya nahi, aur kab. Analytics → Levels ka record mein dekhein; din ba din tafseel aur status report ke liye stock par tap karein.'],
  ['Roman Urdu: the stock Analysis tab now says Jaiza everywhere.','Roman Urdu: stock ka Analysis tab ab har jagah Jaiza kehta he.'],
  ['Reports: swiping on a chart changes the month again (a zoomed chart still pans).','Reports: chart par swipe karne se mahina phir badalta he (zoom kiya hua chart ab bhi sarakta he).']]},
 {b:6,d:'2026-12-12',t:[
  ['Changing the language now switches every screen and message at once.','Zubaan badalne se ab har screen aur message foran badal jata he.'],
  ['Jeb checks for a new version by itself, shows "Updating" and can update automatically. Menu also has Check for update.','Jeb khud naya version check karta he, "Updating" dikhata he aur khud update ho sakta he. Menu mein Update check bhi he.'],
  ['One refresh button updates rates, company data, Drive, bank sync and the app, then shows "Data updated up to" with the time.','Ek refresh button rates, company data, Drive, bank sync aur app update karta he, phir "Data updated up to" waqt ke saath dikhata he.'],
  ['All stocks: compact filters for KSE-100, KMI-30, KMI All Share, Shariah and short, mid, long term ratings, with tags on each stock.','Sab stocks: KSE-100, KMI-30, KMI All Share, Shariah aur short, mid, long term ratings ke chhote filters, har stock par tags.'],
  ['Yearly events planner for Ramzan, Eid ul Fitr, Bakra Eid and your own events, with items, Hijri dates, money needed and monthly saving.','Ramzan, Eid ul Fitr, Bakra Eid aur apne events ka planner: cheezein, Hijri tareekh, kitne paise chahiye aur mahana bachat.'],
  ['Jeb AI understands stocks: rates, your holdings, ratings, Shariah, and adding trades by chat.','Jeb AI stocks samajhta he: rates, aap ki holdings, ratings, Shariah, aur chat se trade.'],
  ['Save your data in another Gmail\'s Drive, in a folder you choose. Every change is saved there, not only backups.','Data doosri Gmail ki Drive mein apne chune folder mein rakhein. Har tabdeeli wahan save hoti he, sirf backup nahi.'],
  ['Gmail trades now has a list of 25 PSX brokers to pick from.','Gmail se trades mein ab 25 PSX brokers ki list he, apna chunein.'],
  ['Better layout on computers, new tips like the iPhone, and a complete Help menu.','Computer par behtar layout, iPhone jaise naye tips, aur poora Help menu.']]},
 {b:5,d:'2026-12-11',t:[
  ['Company data for 484 PSX companies now fills the stock page and updates every day.','484 PSX companies ka data ab stock page par aata he aur roz update hota he.'],
  ['Financials: profit/loss, EPS and sales charts by quarter or year, and the latest result vs the same period last year.','Financials: quarter ya saal ke hisaab se munafa/nuqsan, EPS aur sales ke charts, aur naya result pichle saal ki isi muddat ke muqable mein.']]},
 {b:4,d:'2026-12-11',t:[
  ['Tap any PSX stock: Analysis, Company, Financials, Dividends and Announcements tabs on one page.','Kisi bhi PSX share par tap karein: Analysis, Company, Financials, Dividends aur Announcements ke tabs ek hi page par.'],
  ['Full analysis: trend, volume (traded today and left), rates, RSI and company results, with short, medium and long term targets drawn ahead by date.','Mukammal jaiza: trend, volume (aaj kitna bika, kitna baqi), rates, RSI aur company ke results, aur short, medium, long term targets tareekh ke hisaab se chart par.'],
  ['Company data, results, dividends and announcements update every day and are saved in your phone, so they show offline too.','Company ka data, results, dividends aur elaanat roz update hote hain aur phone mein save rehte hain, is liye offline bhi dikhte hain.']]},
 {b:3,d:'2026-12-11',t:[
  ['Compare any number of weeks, months, quarters or years, by normal year or financial year (July to June).','Jitne chahein hafte, mahine, quarter ya saal compare karein, normal saal ya financial year (July se June) ke hisaab se.'],
  ['Same month or quarter against last year, or 2 to 6 years back: ask "nov ka kharcha pichle saal ke nov se".','Wahi mahina ya quarter pichle saal se, ya 2 se 6 saal pehle se: "nov ka kharcha pichle saal ke nov se" poochein.'],
  ['Charts look cleaner with thin lines at any size, and every chart can be pinched to zoom. Double tap resets.','Charts ab saaf hain aur har size pe lines patli rehti hain. Har chart do ungliyon se zoom hota he, do baar tap se wapas.'],
  ['Jeb AI charts switch between bar, line and donut.','Jeb AI ke charts bar, line aur donut mein badal sakte hain.'],
  ['Grid and pivot by weeks, months, quarters or years, with rows by category, wallet or tag.','Grid aur pivot hafte, mahine, quarter ya saal ke hisaab se, rows category, wallet ya tag ke hisaab se.'],
  ['PDF reports now carry the chart and neat tables, and Excel files have number formatting, filters and a chart data sheet.','PDF report mein ab chart aur saaf tables hain, aur Excel mein numbers ki formatting, filter aur chart data ki sheet.'],
  ['Jeb Invest > Portfolio > All stocks shows every PSX stock with live rates, whether you hold it or not. Search, filter by sector and sort by volume, gainers or losers.','Jeb Invest > Portfolio > Sab stocks mein har PSX stock live rate ke saath, chahe aap ke paas ho ya na ho. Dhoondein, sector chunein, aur volume, barhne ya girne wale ke hisaab se lagayein.']]},
 {b:2,d:'2026-12-11',t:[
  ['Jeb AI compares complete weeks and months: weekly, 1, 2, 3 or 6 months, each against the same length before it. The running month is compared only with the same days of last month.','Jeb AI ab poore hafte aur mahine compare karta he: weekly, 1, 2, 3 ya 6 mahine, har ek us se pehle utne hi waqt se. Chalta hua mahina sirf pichle mahine ke inhi dino se compare hota he.'],
  ['Ask "salary vs kharcha 3 mahine" for salary, expenses and savings month by month.','"Salary vs kharcha 3 mahine" poochein: har mahine ki salary, kharcha aur bachat.'],
  ['Ask "kharcha kam karne ke liye kya karna chahiye" for ideas from your own numbers.','"Kharcha kam karne ke liye kya karna chahiye" poochein: aap ke apne hisaab se mashware.'],
  ['Grid with filters: weeks or months, how many, expenses, income or both, and category.','Filter wala grid: hafte ya mahine, kitne, kharcha, kamai ya dono, aur category.'],
  ['Every chart, comparison and grid has PDF and Excel buttons. You can also say "iska PDF bana do".','Har chart, comparison aur grid ke neeche PDF aur Excel ke button hain. "Iska PDF bana do" bhi keh sakte hain.'],
  ['Paste a bank SMS in Jeb AI (or tap "Paste bank SMS") and it makes the entry: amount, shop, date, wallet and category, saved only after you tap Save. Then you can say "entertainment mein daal do".','Bank ka SMS Jeb AI mein paste karein (ya "Bank SMS paste karein" dabayein), entry ban jati he: raqam, dukaan, tareekh, wallet aur category. Save tab hoti he jab aap "Haan, save karo" dabayein. Phir "entertainment mein daal do" bhi keh sakte hain.'],
  ['Fixed: "current month expenses" now gives the full month total, "top 5 stocks" ranks your shares, and Gemini tries its other free models before saying the limit is full.','Theek kiya: "current month expenses" ab poora kharcha batata he, "top 5 stocks" aap ke shares ki ranking deta he, aur Gemini limit ka message dene se pehle apne doosre free models try karta he.']]},
 {b:1,d:'2026-12-09',t:[
  ['Stock charts now have a price axis on the right and volume bars at the bottom.','Stock charts mein ab right par qeemat ka axis aur neeche volume ke bars hain.'],
  ['The Target and Stop lines are visible again (they were cut off at the top of the chart).','Target aur Stop ki lines ab nazar aati hain (pehle chart ke upar se kat jati thin).'],
  ['Entry / exit levels now use trading volume and come in 3 time frames: short, medium and long term.','Entry / exit levels ab volume dekh kar bante hain aur 3 muddaton mein hain: short, medium aur long term.'],
  ['Circuit watch: today\'s upper and lower circuit, and an estimate of which one may hit.','Circuit ka andaza: aaj ka upper aur lower circuit, aur kaun sa lag sakta he.'],
  ['Price ranges: day range, 52-week range and circuit range.','Qeemat ki ranges: aaj ki, 52 hafte ki aur circuit range.'],
  ['Stock type tags: penny stock, blue chip, value, growth, dividend and more.','Stock ki qisam: penny stock, blue chip, value, growth, dividend wagera.'],
  ['If you hold the share: a hold / add / trim / exit suggestion.','Agar share aap ke paas he: rakhein / aur khareedein / thora bechein / nikal jayein ka mashwara.'],
  ['Version number, this What\'s new list, and an update alert on the GitHub app.','Version number, yeh "Naya kya hai" list, aur GitHub app mein nayi update ka alert.']]},
 {b:0,d:'2026-12-08',t:[
  ['Tap a row for an options menu; sort and filter on lists and tables.','Row par tap karein to options menu; lists aur tables mein sort aur filter.'],
  ['Swipe between months and tabs like turning a page.','Months aur tabs ke beech swipe, jese page palatna.'],
  ['Help section with pictures, in English and Roman Urdu.','Help section tasveeron ke saath, English aur Roman Urdu mein.'],
  ['More languages, Country setting and your own free Gemini key for Jeb AI.','Mazeed zabanein, Country setting aur Jeb AI ke liye apni free Gemini key.'],
  ['Charts with date ranges; live PSX prices every minute; Delete account.','Date ranges wale charts; har minute live PSX prices; Delete account.']]}];
let VERNEW=null,VERLAST=0;
const verGH=()=>!(window.claude&&window.claude.use)&&/^https?:/.test(location.protocol);
function verBar(){let b=document.getElementById('verbar');if(!VERNEW){if(b)b.remove();return}
  if(!b){b=document.createElement('div');b.id='verbar';document.body.appendChild(b)}
  b.innerHTML=`<span>${tr('A new update is ready (build '+VERNEW.build+').','Nayi update aa gayi (build '+VERNEW.build+').')}</span><button data-act="vreload">${tr('Refresh','Refresh karein')}</button>`}
/* safe to reload by itself: nothing typed in an open form, no dialog, chat not busy */
const verSafe=()=>!document.querySelector('.dlgw')&&!(typeof SH!=='undefined'&&SH.some(s=>s.dirty))&&!(typeof CH!=='undefined'&&CH.busy)&&!(typeof V!=='undefined'&&V&&V.listening);
function verUpdating(j){let w=document.getElementById('verup');if(!w){w=document.createElement('div');w.id='verup';w.setAttribute('role','status');document.body.appendChild(w)}
  w.innerHTML=`<div class="vubox"><div class="vuspin"></div><b>${tr('Updating Jeb…','Jeb update ho rahi he…')}</b><span>${tr('Build '+j.build+' is ready. Your data stays as it is.','Build '+j.build+' tayyar he. Aap ka data waisa hi rahega.')}</span></div>`;
  try{if(typeof flush==='function')flush()}catch(e){}setTimeout(()=>location.replace(location.pathname+'?u='+Date.now()),1600)}
function verApply(j,force){if(j&&+j.build>APPV.build){VERNEW=j;let auto=true;try{auto=localStorage.getItem('hk_autoupd')!=='0'}catch(e){}let tried=null;try{tried=JSON.parse(localStorage.getItem('hk_updtry')||'null')}catch(e){}const again=tried&&tried.b===+j.build&&Date.now()-tried.t<600000;if(auto&&!again&&verSafe()){try{localStorage.setItem('hk_updtry',JSON.stringify({b:+j.build,t:Date.now()}))}catch(e){}verUpdating(j);return}verBar()}else{VERNEW=null;verBar();if(force)toast(tr('You have the latest version.','Aap ke paas sab se nayi version he.'))}if(SH.length&&SH[SH.length-1].wn)refreshSheet()}
async function verCheck(force){if(!verGH()){if(force)toast(tr('Update check works in the GitHub app.','Update check GitHub app mein chalta he.'));return}
  if(!force&&Date.now()-VERLAST<540000)return;VERLAST=Date.now();
  try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;verApply(await r.json(),force)}catch(e){if(force)toast(tr('Could not check. Try again later.','Check nahi ho saka. Baad mein dobara try karein.'))}}
function wnSheet(){return{title:tr("What's new",'Naya kya hai'),wn:true,live:true,html:()=>{
  let h=`<div class="card" style="margin-top:12px"><b class="mont">Version ${APPV.v}</b><div class="mut sm">Build ${APPV.build}</div><div class="btns" style="margin-top:8px"><button class="btn o s" data-act="tips">${ic('bulb')} ${tr('See tips','Tips dekhein')}</button><button class="btn o s" data-act="help">${ic('info')} ${tr('Help','Madad')}</button></div>${VERNEW?`<p class="sm" style="margin:8px 0 0">${tr('A newer version (build '+VERNEW.build+') is ready.','Nayi version (build '+VERNEW.build+') tayyar he.')}</p><div class="btns"><button class="btn" data-act="vreload">${tr('Refresh now','Abhi refresh karein')}</button></div>`:verGH()?`<div class="btns"><button class="btn o s" data-act="vchk">${tr('Check for update','Update check karein')}</button></div>`:''}</div>`;
  for(const w of WHATS)h+=`<div class="sec" style="margin-top:14px"><h2>${esc(dLabel(w.d))} ${w.d.slice(0,4)} · build ${w.b}</h2></div><div class="card" style="margin-top:8px"><ul class="vlist" style="margin-top:0">${w.t.map(x=>`<li>${esc(tr(x[0],x[1]))}</li>`).join('')}</ul></div>`;
  return h}}}
function verAuto(force){let seen=0,has=false;try{seen=+localStorage.getItem('hk_seenbuild')||0;has=!!localStorage.getItem('hk_state')}catch(e){}
  if(seen>=APPV.build&&!force)return false;try{localStorage.setItem('hk_seenbuild',String(APPV.build))}catch(e){}
  if(!force&&!(verGH()&&has&&!document.querySelector('.sheet')&&!document.querySelector('.langpick')))return false;openSheet(wnSheet());return true}
Object.assign(ACT,{whatsnew:()=>{try{localStorage.setItem('hk_seenbuild',String(APPV.build))}catch(e){}openSheet(wnSheet());verCheck()},vchk:()=>{if(VERNEW){verUpdating(VERNEW);return}toast(tr('Checking for update…','Update check ho rahi he…'));verCheck(true)},vreload:()=>{location.replace(location.pathname+'?u='+Date.now())}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)verCheck()});
setInterval(()=>{if(!document.hidden)verCheck()},600000);
/* a form with typed text is not redrawn or reloaded under the user's fingers */
document.addEventListener('input',e=>{const el=e.target&&e.target.closest&&e.target.closest('.sheet');if(el&&typeof SH!=='undefined'){const sh=SH.find(x=>x.el===el);if(sh&&!sh.live)sh.dirty=1}},true);
setTimeout(()=>{verCheck();verAuto(false)},3500);
window.__jebVer={APPV,WHATS,apply:verApply,auto:verAuto,get new(){return VERNEW}};



