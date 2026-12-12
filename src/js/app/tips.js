/* ---------- Tips (bulb): new-feature tips after an update, and small tips where people often get stuck ----------
   b = build that added it (newer than the last seen build shows as new); ctx = screen where it pops up once by itself. */
const TIPS=[
 {id:'ai-only',b:6,ic:'chat',go:'chat',ctx:'chat',t:['Ask about one category','Sirf ek category ke baare mein poochein'],
  d:['Say "only petrol, monthly comparison" or "sirf other expenses month wise". Spelling mistakes are fine, and your next question keeps the same category.','"Sirf petrol ka monthly comparison" ya "sirf other expenses month wise" poochein. Spelling ghalat ho tab bhi chalega, aur agla sawal usi category par rahega.']},
 {id:'lang-live',b:6,ic:'text',go:'menu',t:['Change language any time','Zubaan kabhi bhi badlein'],
  d:['Menu > Language. Everything open on the screen changes at once, messages too.','Menu > Zubaan. Screen par jo bhi khula he foran badal jata he, messages bhi.']},
 {id:'upd',b:6,ic:'refresh',go:'menu',t:['Updates come by themselves','Update khud aa jati he'],
  d:['While Jeb is open it checks for a new version and updates itself, unless you are typing. Menu > Check for update does it now.','Jeb khuli ho to nayi version khud check kar ke update ho jati he, jab tak aap kuch likh na rahe hon. Menu > Update check karein se abhi.']},
 {id:'refresh',b:6,ic:'refresh',go:'invest',ctx:'inv',t:['Refresh rates and data','Rates aur data refresh karein'],
  d:['In Jeb Invest tap the round arrows button. It brings new rates, company data and Drive data, then tells you what changed and up to when.','Jeb Invest mein gol teer wala button dabayein. Naye rates, company data aur Drive ka data aata he, phir batata he kya badla aur kab tak ka he.']},
 {id:'mktf',b:6,ic:'filter',go:'allstocks',ctx:'mkt',t:['Filter all stocks','Sab stocks ko filter karein'],
  d:['All stocks: tap Filters to pick an index (KSE-100, KMI-30, KMI All Share), Shariah only, or the prediction (short, medium, long term: strong, average, weak).','Sab stocks: Filters dabayein aur index (KSE-100, KMI-30, KMI All Share), sirf Shariah, ya prediction (short, mid, long term: mazboot, darmiyana, kamzor) chunein.']},
 {id:'events',b:6,ic:'moon',go:'planner',ctx:'planner',t:['Plan Ramzan and both Eids','Ramzan aur dono Eid ki planning'],
  d:['Events planner lists what Ramzan, Eid ul Fitr and Bakra Eid usually cost, how far each is, and how much to save every month. Change any item, or ask Jeb AI "Eid ke liye kitna chahiye?".','Events planner mein Ramzan, Eid ul Fitr aur Bakra Eid ke aam kharche, kitne din baqi, aur har mahine kitna bachana he. Koi bhi item badlein, ya Jeb AI se "Eid ke liye kitna chahiye?" poochein.']},
 {id:'ai-stock',b:6,ic:'trend',go:'chat',t:['Ask Jeb AI about stocks','Jeb AI se stocks ke baare mein poochein'],
  d:['"HUBC ka rate", "mere paas kitne OGDC", "HUBC kaisa he" or "100 HUBC 120 pe khareede" (it shows the trade first, you save it).','"HUBC ka rate", "mere paas kitne OGDC", "HUBC kaisa he" ya "100 HUBC 120 pe khareede" (pehle trade dikhata he, save aap karte hain).']},
 {id:'drive2',b:6,ic:'cloud',go:'drive',t:['Keep data in another Google Drive','Data doosri Google Drive mein rakhein'],
  d:['Menu > Google Drive > Use another Google account. Sign in with that account; every new entry is saved there too.','Menu > Google Drive > Doosra Google account. Us account se login karein; har nayi entry wahan bhi save hoti he.']},
 {id:'brokers',b:6,ic:'mail',go:'invest',t:['More broker emails','Mazeed brokers ki emails'],
  d:['Besides KTrade, Jeb reads contract notes from AKD, JS Global, Topline, Arif Habib, BMA, Next Capital, Foundation and IGI emails in Gmail.','KTrade ke ilawa Jeb ab AKD, JS Global, Topline, Arif Habib, BMA, Next Capital, Foundation aur IGI ki contract note emails bhi Gmail se parhti he.']},
 {id:'desk',b:6,ic:'desk',t:['Bigger screen, bigger layout','Bari screen, bara layout'],
  d:['On a computer Jeb opens like a website: menu on the left, cards side by side, and forms in a panel on the right.','Computer par Jeb website ki tarah khulti he: left par menu, cards saath saath, aur forms right wale panel mein.']},
 {id:'swipe',b:0,ic:'cal',ctx:'home',t:['Change month quickly','Mahina jaldi badlein'],
  d:['Swipe left or right on the screen to go to the next or previous month.','Screen par left ya right swipe karein, agla ya pichla mahina aa jata he.']},
 {id:'rowmenu',b:0,ic:'dots',go:'history',ctx:'hist',t:['Edit or delete an entry','Entry badlein ya mitayein'],
  d:['Tap any entry for its menu: edit, copy, move or delete. Long lists have sort and filter at the top.','Kisi bhi entry par tap karein: badlein, copy, move ya delete. Lambi lists mein upar sort aur filter hota he.']},
 {id:'voice',b:0,ic:'mic',t:['Write entries by voice','Bol kar entry likhein'],
  d:['Tap the mic and say "chai 150 cash se, petrol 2000 card se". Check and save.','Mic dabayein aur bolein "chai 150 cash se, petrol 2000 card se". Check kar ke save karein.']},
 {id:'sms',b:2,ic:'bank',go:'chat',t:['Bank SMS to entry','Bank SMS se entry'],
  d:['Paste a bank SMS in Jeb AI and it makes the entry for you to check.','Bank ka SMS Jeb AI mein paste karein, entry ban jati he, aap check kar ke save karein.']},
 {id:'pdf',b:2,ic:'down',go:'chat',t:['Any answer as PDF or Excel','Har jawab PDF ya Excel mein'],
  d:['Under every chart and comparison there are PDF and Excel buttons, or say "iska PDF bana do".','Har chart aur comparison ke neeche PDF aur Excel ke button hain, ya "iska PDF bana do" kahein.']}];
const tipSeen=()=>{try{return JSON.parse(localStorage.getItem('hk_tips')||'{}')}catch(e){return{}}};
const tipMark=(k,v=1)=>{const o=tipSeen();o[k]=v;try{localStorage.setItem('hk_tips',JSON.stringify(o))}catch(e){}};
/* tips added after the build this user last read the tips in */
const tipNew=()=>{const s=tipSeen();const lb=+s.__b||0;return TIPS.filter(t=>t.b>lb&&t.b<=APPV.build&&!s[t.id])};
const TIPGO={chat:()=>ACT.chat(),menu:()=>ACT.settings(),help:()=>ACT.help(),invest:()=>chOpen({screen:'invest'}),history:()=>chOpen({screen:'history'}),drive:()=>chOpen({screen:'drive'}),
  allstocks:()=>{closeAll();try{closeGold();closeTrv()}catch(e){}openInv();ITAB='port';PSUB='mkt';renderInv()},planner:()=>ACT.planner()};
function tipCard(t,isNew){return `<div class="tipc${isNew?' new':''}"><span class="tipi">${ic(t.ic||'bulb')}</span><span class="grow"><b>${esc(tr(t.t[0],t.t[1]))}${isNew?` <i class="tipnew">${tr('New','Naya')}</i>`:''}</b><p>${esc(tr(t.d[0],t.d[1]))}</p>${t.go&&TIPGO[t.go]?`<button class="btn o s" data-act="tipgo" data-id="${t.id}">${tr('Show me','Dikhayein')}</button>`:''}</span></div>`}
function tipsSheet(){const nw=new Set(tipNew().map(t=>t.id));return{title:tr('Tips','Tips'),live:true,lang:1,html:()=>{
  const N=TIPS.filter(t=>nw.has(t.id)),O=TIPS.filter(t=>!nw.has(t.id));
  return `<div class="tiphero">${ic('bulb')}<div><b class="mont">${tr('Get more out of Jeb','Jeb se zyada faida uthayein')}</b><p class="mut sm">${tr('Short tips. New ones come after each update.','Chhote tips. Har update ke baad naye aate hain.')}</p></div></div>`
   +(N.length?`<div class="sec" style="margin-top:14px"><h2>${tr('New in this update','Is update mein naya')}</h2></div>${N.map(t=>tipCard(t,1)).join('')}`:'')
   +`<div class="sec" style="margin-top:14px"><h2>${tr('All tips','Saare tips')}</h2></div>${O.map(t=>tipCard(t,0)).join('')}
   <div class="btns"><button class="btn o" data-act="help">${ic('book')} ${tr('Full help','Poori madad')}</button></div>`},
  after:()=>{const s=tipSeen();s.__b=APPV.build;for(const t of TIPS)s[t.id]=1;try{localStorage.setItem('hk_tips',JSON.stringify(s))}catch(e){}setTimeout(tipBtn,0)}}}
/* the bulb in the top bar; a dot while there are unread tips */
function tipBtn(){const n=tipNew().length;document.querySelectorAll('.tipb').forEach(b=>{b.classList.toggle('dot',n>0);b.setAttribute('aria-label',n?tr(n+' new tips','Naye tips: '+n):tr('Tips','Tips'))})}
/* a small tip that shows once, on the screen where it helps */
function tipCtx(ctx){if(typeof LOGGED!=='undefined'&&!LOGGED)return;const t=TIPS.find(x=>x.ctx===ctx);if(!t)return;const s=tipSeen();if(s['c:'+ctx])return;tipMark('c:'+ctx);
  setTimeout(()=>{if(document.querySelector('.tippop,.dlgw,.langpick,#verup'))return;const w=document.createElement('div');w.className='tippop';w.setAttribute('role','status');
    w.innerHTML=`<span class="tipi">${ic('bulb')}</span><span class="grow"><b>${esc(tr(t.t[0],t.t[1]))}</b><p>${esc(tr(t.d[0],t.d[1]))}</p><span class="row" style="gap:8px;margin-top:8px"><button class="btn s" data-x>${tr('Got it','Samajh gaya')}</button><button class="btn o s" data-more>${tr('More tips','Aur tips')}</button></span></span>`;
    const done=()=>{w.classList.add('out');setTimeout(()=>w.remove(),250)};w.querySelector('[data-x]').onclick=done;w.querySelector('[data-more]').onclick=()=>{done();openSheet(tipsSheet())};
    document.body.appendChild(w);setTimeout(done,14000)},900)}
Object.assign(ACT,{tips:()=>openSheet(tipsSheet()),tipgo:b=>{const t=TIPS.find(x=>x.id===b.dataset.id);if(t&&TIPGO[t.go]){closeAll();try{TIPGO[t.go]()}catch(e){console.warn('tipgo',e)}}}});
setTimeout(tipBtn,1200);
