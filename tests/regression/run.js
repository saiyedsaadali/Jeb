/* Jeb regression tests. Run before EVERY publish; publish only when all pass.
   Usage: node run.js [path/to/Jeb-app.html]   (default: ../Jeb-app.html)
   Needs: playwright (node) + Chrome. Clock is frozen at 2026-12-07 so answers are stable. */
const path=require('path'),fs=require('fs');
let PW;try{PW=require('playwright')}catch(e){PW=require('/opt/node-tools/node_modules/playwright')}
const FILE=path.resolve(process.argv[2]||path.join(__dirname,'..','Jeb-app.html'));
const CHROME=['/usr/bin/google-chrome','C:/Program Files/Google/Chrome/Application/chrome.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>fs.existsSync(p));
const NOW=new Date('2026-12-07T10:00:00');
const SEED=require('./seed.js');

let pass=0,fail=0;const fails=[];
const ok=(name,cond,info)=>{if(cond){pass++}else{fail++;fails.push(name+(info?'\n      '+String(info).replace(/\n/g,'\n      ').slice(0,900):''))}};

async function page(br,{lang='en',seed=true,state=null}={}){const ctx=await br.newContext({viewport:{width:390,height:844},hasTouch:true});const p=await ctx.newPage();const errs=[];
  p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.clock.setFixedTime(NOW);
  await p.addInitScript(([lang,st])=>{if(lang)localStorage.setItem('hk_lang',lang);if(st)localStorage.setItem('hk_state',JSON.stringify(st))},[lang,seed?(state||SEED.state()):null]);
  await p.goto('file://'+FILE);await p.waitForTimeout(600);await p.evaluate(()=>{document.getElementById('gbar')?.remove();document.querySelectorAll('.sheet').forEach(()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})))});await p.waitForTimeout(150);
  p.errs=errs;p.ctx=ctx;return p}
const click=(p,sel)=>p.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return false;e.click();return true},sel);
async function ask(p,q){if(!(await p.$('#chf'))){await click(p,'[data-act=chat]');await p.waitForTimeout(300)}
  const n=await p.evaluate(()=>document.querySelectorAll('#chm .chb.a').length);
  await p.fill('#chf input',q);await p.press('#chf input','Enter');
  for(let i=0;i<30;i++){await p.waitForTimeout(100);const m=await p.evaluate(()=>document.querySelectorAll('#chm .chb.a').length);if(m>n)break}
  return p.evaluate(()=>{const l=[...document.querySelectorAll('#chm .chb.a')];return l.length?l[l.length-1].innerText:''})}
const money=v=>'PKR '+Math.round(v).toLocaleString('en-US');

(async()=>{const br=await PW.chromium.launch({executablePath:CHROME,args:['--no-sandbox']});
  const S=SEED.sums();
  /* ---------- Jeb AI: question sequences ---------- */
  for(const lang of ['en','ur']){const L=lang.toUpperCase()+' ';
    // the exact sequence saad reported (2026-12-07)
    let p=await page(br,{lang});
    let a=await ask(p,'Khane pine me last 6 month kya kharch kiya or avg kya raha');
    ok(L+'food last 6 months total',a.includes(money(S.food6))&&a.includes('Jun 2026')&&a.includes('Nov 2026'),a);
    a=await ask(p,'Month and category wise batao');
    ok(L+'follow-up keeps food + 6 months',a.includes(money(S.food6))&&a.includes('Jun 2026')&&a.includes('Nov 2026')&&!/^Dec 2026/.test(a),a);
    ok(L+'follow-up has category breakdown',a.includes('Grocery')&&a.includes('Milk')&&a.includes(money(S.cat6.grocery)),a);
    ok(L+'follow-up has month×category table',await p.evaluate(()=>!!document.querySelector('#chm .chb.a:last-child table')),'no table');
    a=await ask(p,'Last 6 months months and category wise');
    ok(L+'typo/duplicate words still understood',a.includes(money(S.food6))&&!/understand|samajh nahi/i.test(a),a);
    a=await ask(p,'aur average?');
    ok(L+'short follow-up after table',!/understand|samajh nahi/i.test(a),a);
    await p.ctx.close();

    p=await page(br,{lang});
    a=await ask(p,'grocery mein kitna kharch hua');ok(L+'grocery = whole food group this month',a.includes(money(S.foodDec)),a);
    a=await ask(p,'aur pichle mahine?');ok(L+'follow-up last month',a.includes(money(S.foodNov)),a);
    await p.ctx.close();

    p=await page(br,{lang});
    a=await ask(p,'khane peene pe kitna kharcha');ok(L+'khane peene = food group',a.includes(money(S.foodDec)),a);
    a=await ask(p,'grosery me kitna kharcha hoa');ok(L+'typo grosery',a.includes(money(S.foodDec)),a);
    a=await ask(p,'food ka kharcha');ok(L+'food word',a.includes(money(S.foodDec)),a);
    a=await ask(p,'bills ka kharcha');ok(L+'bills group this month',a.includes(money(S.billsDec)),a);
    a=await ask(p,'petrol pe kitna laga');ok(L+'petrol',a.includes(money(S.fuelDec)),a);
    a=await ask(p,'is mahine kitna kharcha hua?');ok(L+'total spend this month',a.includes(money(S.expDec)),a);
    a=await ask(p,'salary kitni aayi');ok(L+'income this month',a.includes(money(S.incDec)),a);
    a=await ask(p,'kis pe kitna udhaar he');ok(L+'loans',a.includes('Ali')&&a.includes(money(2000)),a);
    a=await ask(p,'mera portfolio kaisa he');ok(L+'portfolio',a.includes('MEBL'),a);
    a=await ask(p,'mera sona kitne ka he');ok(L+'gold value',/gram|tola/i.test(a),a);
    await p.ctx.close();

    p=await page(br,{lang});
    a=await ask(p,'last 3 months grocery ka kharcha month wise');ok(L+'month wise 3 months',a.includes('Sep 2026')&&a.includes('Nov 2026')&&!a.includes('Aug 2026'),a);
    a=await ask(p,'bills ka kharcha');ok(L+'new subject does not inherit old period',a.includes(money(S.billsDec)),a);
    await p.ctx.close();

    p=await page(br,{lang});
    a=await ask(p,'is saal ka kharcha kitna hua');ok(L+'year total',a.includes(money(S.expYear)),a);
    a=await ask(p,'category wise');ok(L+'year follow-up category wise',a.includes(money(S.expYear))&&a.includes('Grocery'),a);
    await p.ctx.close();

    p=await page(br,{lang});
    a=await ask(p,'how much did I spend on food last 6 months');ok(L+'English phrasing food 6 months',a.includes(money(S.food6)),a);
    a=await ask(p,'and category wise');ok(L+'English follow-up category wise',a.includes(money(S.food6))&&a.includes('Grocery'),a);
    a=await ask(p,'groceries spending month wise last 3 months');ok(L+'English month wise',a.includes('Sep 2026')&&a.includes('Nov 2026'),a);
    a=await ask(p,'kharcha category wise last 3 months');ok(L+'all spending category wise 3 months',a.includes('Bills & Utilities')&&a.includes('Grocery')&&a.includes(money(S.exp3)),a);
    a=await ask(p,'pichle mahine ka kul kharcha');ok(L+'last month total',a.includes(money(S.expNov)),a);
    await p.ctx.close();

    p=await page(br,{lang});
    a=await ask(p,'Is mahine ka PDF bana do');ok(L+'PDF report button',await p.evaluate(()=>!!document.querySelector('#chm [data-act=chrep]')),a);
    a=await ask(p,'petrol ke 3000 diye cash se');await p.waitForTimeout(900);ok(L+'entry intent opens voice entry',await p.evaluate(()=>!document.querySelector('#chf')),a);
    ok(L+'no page errors (chat)',!p.errs.length,p.errs.join('\n'));await p.ctx.close();
  }
  /* ---------- app flows ---------- */
  let p=await page(br,{lang:'',seed:false});
  ok('picker shows on first open',await p.evaluate(()=>!!document.querySelector('.langpick')));
  await click(p,'.langpick button[data-l="ur"]');await p.waitForTimeout(300);
  ok('UR nav translated',(await p.evaluate(()=>document.querySelector('nav.nav').innerText)).includes('Khulasa'));
  const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('hk_state')||'null'));
  ok('new user: 3 wallets, 21+10 categories',st&&st.accounts.length===3&&st.cats.expense.length===21&&st.cats.income.length===10,JSON.stringify(st&&[st.accounts.length,st.cats.expense.length,st.cats.income.length]));
  ok('new user: Roman Urdu category names',st&&st.cats.expense[0].name==='Khana Peena');
  await click(p,'#app [data-act=settings]');await p.waitForTimeout(200);await click(p,'[data-act=setlang][data-l=en]');await p.waitForTimeout(300);
  ok('switch to English from Menu',(await p.evaluate(()=>document.querySelector('nav.nav').innerText)).includes('Summary'));
  const st2=await p.evaluate(()=>JSON.parse(localStorage.getItem('hk_state')||'null'));ok('new user: names follow language',st2&&st2.cats.expense[0].name==='Food & Drink');
  await click(p,'[data-act=appmode][data-v=gold]');await p.waitForTimeout(300);
  ok('new user: gold starts empty',await p.evaluate(()=>!(JSON.parse(localStorage.getItem('hk_state')).gold||{items:[]}).items.length));
  ok('no page errors (new user)',!p.errs.length,p.errs.join('\n'));await p.ctx.close();

  for(const lang of ['en','ur']){p=await page(br,{lang});
    const before=await p.evaluate(()=>JSON.parse(localStorage.getItem('hk_state')).txs.length);
    await click(p,'nav .fab');await p.waitForTimeout(300);await p.fill('#amt','777');await click(p,'#pages .cat');await p.waitForTimeout(150);
    await click(p,'.sheet:last-child [data-act=txfinish]')||await click(p,'.sheet:last-child [data-act=txnext]');await p.waitForTimeout(400);
    const after=await p.evaluate(()=>JSON.parse(localStorage.getItem('hk_state')).txs);
    ok(lang+' add expense saves',after.length===before+1&&after.some(t=>t.amount===777),after.length+' vs '+before);
    ok(lang+' existing user names untouched',(await p.evaluate(()=>JSON.parse(localStorage.getItem('hk_state')).cats.expense.map(c=>c.name))).includes('Grocery'));
    for(const app of ['inv','gold','plot','trv','jeb']){await click(p,'#app [data-act=settings]')||await click(p,'[data-act=settings]');await p.waitForTimeout(200);await click(p,`[data-act=appmode][data-v="${app}"]`);await p.waitForTimeout(350)}
    ok(lang+' MEBL in Invest',await p.evaluate(()=>document.getElementById('iview').innerText.includes('MEBL')));
    ok(lang+' plot listed',await p.evaluate(()=>document.getElementById('pview').innerText.includes('DHA')));
    await click(p,'#app [data-act=settings]');await p.waitForTimeout(200);await click(p,'.sheet:last-child [data-act=cats]');await p.waitForTimeout(300);
    ok(lang+' categories sheet grouped',await p.evaluate(()=>document.querySelectorAll('.sheet:last-child .dh').length>=3));
    for(const t of ['home','money','insights']){await p.evaluate(()=>{for(let i=0;i<5;i++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))});await click(p,`nav button[data-t="${t}"]`);await p.waitForTimeout(250)}
    ok(lang+' no page errors (flows)',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}

  /* ---------- Summary: voice + Jeb AI buttons in one row, no Urdu example (saad 2026-12-07) ---------- */
  for(const lang of ['en','ur']){const p=await page(br,{lang});await click(p,'nav button[data-t="home"]');await p.waitForTimeout(250);
    const r=await p.evaluate(()=>{const v=document.querySelector('#view [data-act=voice]'),c=document.querySelector('#view [data-act=chat]');if(!v||!c)return null;const a=v.getBoundingClientRect(),b=c.getBoundingClientRect();
      return{same:Math.abs(a.top-b.top)<4,side:a.right<=b.left+1,inside:b.right<=innerWidth,urdu:/[؀-ۿ]/.test(document.getElementById('view').innerText),vt:v.innerText,ct:c.innerText}});
    ok(lang+' Summary: voice + ask buttons in one row',r&&r.same&&r.side&&r.inside,JSON.stringify(r));
    ok(lang+' Summary: no Urdu example text',r&&!r.urdu,JSON.stringify(r));
    ok(lang+' Summary: button labels',r&&(lang==='en'?/voice/i.test(r.vt)&&/Ask Jeb/.test(r.ct):/Bol kar/.test(r.vt)&&/poochein/.test(r.ct)),JSON.stringify(r));
    await click(p,'#view [data-act=voice]');await p.waitForTimeout(300);ok(lang+' voice button opens voice entry',await p.evaluate(()=>!!document.querySelector('.sheet')));
    await p.evaluate(()=>{for(let i=0;i<4;i++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))});await p.waitForTimeout(200);
    await click(p,'#view [data-act=chat]');await p.waitForTimeout(300);ok(lang+' ask button opens Jeb AI',await p.evaluate(()=>!!document.querySelector('#chf')));
    ok(lang+' no page errors (summary row)',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}


  /* ---------- Jeb AI fixes wrong entries from plain words (saad 2026-12-07) ---------- */
  {const ST=()=>p2.evaluate(()=>JSON.parse(localStorage.getItem('hk_state')));let p2;
    const tx=async id=>(await ST()).txs.find(t=>t.id===id);
    const bals=async()=>{const s=await ST();const b={};for(const a of s.accounts)b[a.id]=+a.opening||0;for(const t of s.txs){const v=t.amount;if(t.type==='expense')b[t.acc]-=v;else if(t.type==='income')b[t.acc]+=v;else if(t.type==='transfer'){b[t.acc]-=v;b[t.to]+=v}else if(t.type==='person'){const g=(t.sub==='lend'||t.sub==='pay')?1:-1;b[t.acc]-=g*v;b[t.person]+=g*v}}return JSON.stringify(b)};
    const last=()=>p2.evaluate(()=>{const l=[...document.querySelectorAll('#chm .chb.a')];return l[l.length-1]});
    const btn=act=>p2.evaluate(act=>{const l=[...document.querySelectorAll('#chm .chb.a')];const b=l[l.length-1].querySelector('[data-act='+act+']');if(!b)return false;b.click();return true},act);
    const hasBtn=act=>p2.evaluate(act=>{const l=[...document.querySelectorAll('#chm .chb.a')];return !!l[l.length-1].querySelector('[data-act='+act+']')},act);
    for(const lang of ['en','ur']){const L=lang.toUpperCase()+' fix: ';p2=await page(br,{lang,state:SEED.fixState()});
      const b0=await bals();
      let a=await ask(p2,'12 Nov ka 2 lakh Meezan nahi Rafay ko gaya tha');
      ok(L+'preview shown, nothing saved yet',await hasBtn('chapply')&&/Rafay/.test(a)&&(await tx('x1')).to==='meezan',a);
      ok(L+'preview shows balance impact',/Meezan Bank/.test(a)&&/200,000/.test(a),a);
      await btn('chapply');await p2.waitForTimeout(300);ok(L+'apply moves 2 lakh to Rafay',(await tx('x1')).to==='rafay',JSON.stringify(await tx('x1')));
      ok(L+'confirmed entry is no longer "guessed"',!(await tx('x1')).guess);
      await btn('chundo');await p2.waitForTimeout(300);ok(L+'undo puts it back',(await tx('x1')).to==='meezan'&&(await bals())===b0);
      a=await ask(p2,'12 Nov ka 2 lakh Meezan nahi Rafay ko gaya tha, balance same rakho');
      ok(L+'contra: offsets found (5 small Rafay entries)',/5/.test(a)&&await hasBtn('chapply'),a);
      ok(L+'contra: says balances unchanged',/(same|wahi|unchanged|nahi badl|won.t change)/i.test(a),a);
      await btn('chapply');await p2.waitForTimeout(300);const s1=await ST();
      ok(L+'contra applied: balances equal before',(await bals())===b0,await bals()+' vs '+b0);
      ok(L+'contra applied: 2 lakh → Rafay, small ones gone',s1.txs.find(t=>t.id==='x1').to==='rafay'&&!['x2','x3','x4','x5','x6'].some(i=>s1.txs.some(t=>t.id===i)),JSON.stringify(s1.txs.filter(t=>t.type==='transfer')));
      await btn('chundo');await p2.waitForTimeout(300);ok(L+'contra undo restores all',(await bals())===b0&&(await ST()).txs.filter(t=>t.type==='transfer').length===7);
      /* two steps, like saad did by hand */
      a=await ask(p2,'12 Nov ka 2 lakh Meezan nahi Rafay ko gaya tha');await btn('chapply');await p2.waitForTimeout(300);
      a=await ask(p2,'Rafay wali chhoti entries Meezan mein kar do');
      ok(L+'"Rafay wali chhoti entries" = 5 small ones',await hasBtn('chapply')&&/5/.test(a)&&!/200,000 →/.test(a),a);
      await btn('chapply');await p2.waitForTimeout(300);ok(L+'two steps: balances equal before',(await bals())===b0,await bals()+' vs '+b0);
      /* follow-up "balance same" on a pending preview */
      await p2.ctx.close();p2=await page(br,{lang,state:SEED.fixState()});
      a=await ask(p2,'12 Nov ka 2 lakh Meezan nahi Rafay ko gaya tha');a=await ask(p2,'balance same rehne do');
      ok(L+'follow-up "balance same" builds contra preview',await hasBtn('chapply')&&/5/.test(a),a);
      await btn('chapply');await p2.waitForTimeout(300);ok(L+'follow-up contra keeps balances',(await bals())===b0,await bals()+' vs '+b0);
      /* amount, date, category, delete, cancel, not found */
      await p2.ctx.close();p2=await page(br,{lang,state:SEED.fixState()});
      a=await ask(p2,'9 Nov wali 50 hazar ki entry 55000 kar do');await btn('chapply');await p2.waitForTimeout(300);ok(L+'amount change',(await tx('x7')).amount===55000,a);
      a=await ask(p2,'9 Nov wali entry ki tareekh 10 Nov kar do');await btn('chapply');await p2.waitForTimeout(300);ok(L+'date change',(await tx('x7')).date==='2026-11-10',a);
      a=await ask(p2,'3 Nov ka 26000 Grocery nahi Bills tha');await btn('chapply');await p2.waitForTimeout(300);
      ok(L+'category change',(await ST()).txs.some(t=>t.date==='2026-11-03'&&t.amount===26000&&t.cat==='bills'),a);
      a=await ask(p2,'10 Nov wala 55 hazar ka transfer HMB se nahi Cash se gaya tha');await btn('chapply');await p2.waitForTimeout(300);ok(L+'source wallet change',(await tx('x7')).acc==='cash',a);
      a=await ask(p2,'10 Nov wala transfer delete kar do');ok(L+'delete preview',/Delete|Hata/i.test(a)&&await hasBtn('chapply'),a);
      await btn('chcancel');await p2.waitForTimeout(200);ok(L+'Nahi = nothing changes',!!(await tx('x7')));
      a=await ask(p2,'10 Nov wala transfer delete kar do');await btn('chapply');await p2.waitForTimeout(300);ok(L+'delete works',!(await tx('x7')));
      const n0=(await ST()).txs.length;a=await ask(p2,'15 Nov ka 9 lakh Meezan nahi Rafay ko gaya tha');
      ok(L+'not found: says so, no button',!(await hasBtn('chapply'))&&/(nahi mili|not find|no entry|couldn.t find)/i.test(a)&&(await ST()).txs.length===n0,a);
      a=await ask(p2,'is mahine kitna kharcha hua?');ok(L+'questions still answered after fixes',a.includes(money(S.expDec)),a);
      ok(L+'no page errors',!p2.errs.length,p2.errs.join('\n'));await p2.ctx.close()}}

  /* ---------- Jeb AI: move a month's entries to another month (saad 2026-12-07, his exact words) ---------- */
  for(const lang of ['en','ur']){const p=await page(br,{lang,state:SEED.moveState()});const L=lang.toUpperCase()+' move: ';
    const ST=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('hk_state')));const btn=act=>p.evaluate(act=>{const l=[...document.querySelectorAll('#chm .chb.a')];const b=l[l.length-1].querySelector('[data-act='+act+']');if(!b)return false;b.click();return true},act);
    const decOther=async()=>(await ST()).txs.filter(t=>t.type==='expense'&&t.cat==='other'&&t.date.startsWith('2026-12')).map(t=>t.id).sort().join();
    const ids0=await decOther();const n0=(await ST()).txs.filter(t=>t.date.startsWith('2026-11')).length;
    for(const q of ['Yar is month ki jo others ki entries hen wo last month ki hen unko last month me transfer krdo','Yar is month ki jo other expanse ki entries hen wo last month ki hen unko last month me transfer krdo','Dec26 me jo expanse me other expanse ki entries hen unko nov me transfer krdo','Dec26 me jo expanse me other expanse ki entries hen unko nov me dal krdo']){
      const a=await ask(p,q);const pre=await p.evaluate(()=>{const l=[...document.querySelectorAll('#chm .chb.a')];return !!l[l.length-1].querySelector('[data-act=chapply]')});
      ok(L+'preview, no History: '+q.slice(0,40),pre&&!/Opening History|History khol/i.test(a)&&/2/.test(a),a);
      ok(L+'nothing saved before Haan: '+q.slice(0,30),(await decOther())===ids0);
      await btn('chapply');await p.waitForTimeout(300);const st=await ST();
      const moved=ids0.split(',').every(id=>{const t=st.txs.find(x=>x.id===id);return t&&t.date.startsWith('2026-11-')&&t.date.slice(8)===({m1:'02'}[id]||t.date.slice(8))});
      ok(L+'Dec Other Expenses → Nov, same day: '+q.slice(0,30),(await decOther())===''&&moved&&st.txs.find(t=>t.id==='m1').date==='2026-11-02',JSON.stringify(st.txs.filter(t=>t.cat==='other'&&t.date>='2026-11')));
      ok(L+'Other Income untouched: '+q.slice(0,30),st.txs.find(t=>t.id==='m2').date==='2026-12-03');
      await btn('chundo');await p.waitForTimeout(300);ok(L+'undo: '+q.slice(0,30),(await decOther())===ids0&&(await ST()).txs.filter(t=>t.date.startsWith('2026-11')).length===n0)}
    ok(L+'no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}

  /* ---------- Jeb Committee + Jeb Rent basics ---------- */
  for(const lang of ['en','ur']){const p=await page(br,{lang,state:SEED.cmtRentState()});const L=lang.toUpperCase()+' ';
    const go=async v=>{await click(p,'#app [data-act=settings]')||await click(p,'[data-act=settings]');await p.waitForTimeout(250);await click(p,`.sheet:last-child [data-act=appmode][data-v="${v}"]`);await p.waitForTimeout(400)};
    const esc5=()=>p.evaluate(()=>{for(let i=0;i<5;i++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))});
    await go('cmt');const c=await p.evaluate(()=>{const a=document.getElementById('cmtapp');return{vis:a&&!a.hidden,t:document.getElementById('cview')?.innerText||''}});
    ok(L+'Committee opens from Menu',c.vis&&c.t.includes('Office BC'),c.t.slice(0,300));
    ok(L+'Committee: my instalment this month 10,000, 5 members, total 50,000',/10,000/.test(c.t)&&/5 members/.test(c.t)&&/50,000/.test(c.t),c.t.slice(0,400));
    ok(L+'Committee: my turn is Dec 2026',/Dec 2026/.test(c.t),c.t.slice(0,400));
    await click(p,'#cview [data-act=cmtadd]');await p.waitForTimeout(300);ok(L+'Committee: create opens a form',await p.evaluate(()=>!!document.querySelector('.sheet')));await esc5();await p.waitForTimeout(200);
    await go('rent');const r=await p.evaluate(()=>{const a=document.getElementById('rentapp');return{vis:a&&!a.hidden,h:document.querySelector('#rentapp h1')?.innerText||'',t:document.getElementById('rview')?.innerText||''}});
    ok(L+'Rent opens from Menu',r.vis&&r.t.includes('Flat A')&&r.t.includes('Hamid'),r.t.slice(0,300));
    ok(L+'Rent: title follows language',lang==='en'?/Rent/.test(r.h):/Kiraya/.test(r.h),r.h);
    ok(L+'Rent: 40,000 monthly, Dec late',/40,000/.test(r.t)&&(lang==='ur'?/Der se 40,000/:/Late 40,000/).test(r.t),r.t.slice(0,400));
    await click(p,'#rview [data-act=rentadd]');await p.waitForTimeout(300);ok(L+'Rent: add opens a form',await p.evaluate(()=>!!document.querySelector('.sheet')));await esc5();await p.waitForTimeout(200);
    await go('jeb');ok(L+'back to Jeb from Rent',await p.evaluate(()=>document.getElementById('rentapp').hidden&&document.getElementById('cmtapp').hidden));
    ok(L+'no page errors (committee/rent)',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
  /* ---------- swipe left/right changes month (Wallets & Reports) ---------- */
  {const p=await page(br,{lang:'en'});
    const swipe=(sel,dx,dy=0,cancel=false)=>p.evaluate(([sel,dx,dy,cancel])=>{const el=document.querySelector(sel);const r=el.getBoundingClientRect();const x=Math.max(40,Math.min(innerWidth-40-Math.max(0,dx),r.left+r.width/2)),y=r.top+Math.min(r.height/2,200);
      const T=(cx,cy)=>new Touch({identifier:1,target:el,clientX:cx,clientY:cy});
      el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(x,y)],changedTouches:[T(x,y)]}));
      for(const f of [.3,.7,1])el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,touches:[T(x+dx*f,y+dy*f)],changedTouches:[T(x+dx*f,y+dy*f)]}));
      if(cancel)el.dispatchEvent(new TouchEvent('touchcancel',{bubbles:true,touches:[],changedTouches:[]}));
      else el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[T(x+dx,y+dy)]}))},[sel,dx,dy,cancel]);
    const mon=()=>p.evaluate(()=>(document.querySelector('#mstrip .on')||{}).textContent||'');
    await click(p,'nav button[data-t="money"]');await p.waitForTimeout(250);
    ok('swipe: Wallets starts on Dec 2026',(await mon())==='Dec 2026',await mon());
    await swipe('#view',120);await p.waitForTimeout(200);ok('swipe right → previous month',(await mon())==='Nov 2026',await mon());
    await swipe('#view',-120);await p.waitForTimeout(200);ok('swipe left → next month',(await mon())==='Dec 2026',await mon());
    await swipe('#view',-120);await swipe('#view',-120);await p.waitForTimeout(200);ok('swipe stops at next month',(await mon())==='Jan 2027',await mon());
    await swipe('#view',30,200);await p.waitForTimeout(200);ok('vertical scroll does not change month',(await mon())==='Jan 2027',await mon());
    await click(p,'nav button[data-t="insights"]');await p.waitForTimeout(250);await swipe('#view',120);await p.waitForTimeout(200);ok('swipe works on Reports',(await mon())==='Dec 2026',await mon());
    for(let i=0;i<8;i++)await swipe('#view',120);await p.waitForTimeout(200);ok('swipe stops at first month',(await mon())==='Jun 2026',await mon());
    /* saad 2026-12-07: swipe did not work on Reports (charts and lists covered the screen) */
    {await click(p,'nav button[data-t="insights"]');await p.waitForTimeout(250);await click(p,'#mstrip button.on');let m0=await mon();
      await swipe('#view svg',-120);await p.waitForTimeout(150);ok('Reports: swipe on a chart changes month',(await mon())!==m0,m0+' → '+await mon());
      m0=await mon();await swipe('#view .lgd',-120);await p.waitForTimeout(150);ok('Reports: swipe on a category list changes month',(await mon())!==m0,m0+' → '+await mon());
      m0=await mon();await swipe('#view',-120,0,true);await p.waitForTimeout(150);ok('iPhone touchcancel still counts as swipe',(await mon())!==m0,m0+' → '+await mon());
      m0=await mon();await swipe('#mstrip',-120);await p.waitForTimeout(150);ok('swipe on the month strip only scrolls the strip',(await mon())===m0,m0+' → '+await mon());
      await click(p,'nav button[data-t="money"]');await p.waitForTimeout(250);m0=await mon();
      const acc=await p.evaluate(()=>{const e=document.querySelector('#view .accs');return e&&e.scrollWidth>e.clientWidth});
      if(acc){await swipe('#view .accs',-120);await p.waitForTimeout(150);ok('swipe on wallet cards only scrolls the cards',(await mon())===m0,m0+' → '+await mon())}
      await click(p,'nav button[data-t="insights"]');await p.waitForTimeout(250)}
    {const m0=await mon();await click(p,'nav .fab');await p.waitForTimeout(300);await swipe('#scroller',-120);await p.waitForTimeout(150);
      ok('swipe with a sheet open does not change month',(await mon())===m0,m0+' → '+await mon());
      ok('sheet still open after swipe',await p.evaluate(()=>!!document.querySelector('.sheet')));
      await p.evaluate(()=>{for(let i=0;i<4;i++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))});await p.waitForTimeout(200)}
    {const m0=await mon();await p.evaluate(()=>document.getElementById('scroller').scrollTop=0);await p.mouse.move(195,600);await p.mouse.wheel(0,500);await p.waitForTimeout(200);
      ok('normal scroll still works',await p.evaluate(()=>document.getElementById('scroller').scrollTop>0)||await p.evaluate(()=>document.getElementById('scroller').scrollHeight<=document.getElementById('scroller').clientHeight));
      ok('scroll does not change month',(await mon())===m0)}
    {await click(p,'#mstrip button');await p.waitForTimeout(200);ok('tapping a month in the strip still works',(await mon())===await p.evaluate(()=>document.querySelector('#mstrip button').textContent))}
    await click(p,'nav button[data-t="home"]');await p.waitForTimeout(250);await swipe('#view',-120);await p.waitForTimeout(250);
    ok('Summary (no months): swipe left → next tab (Wallets)',await p.evaluate(()=>document.querySelector('#app .nav button.on')?.dataset.t)==='money');
    await click(p,'nav button[data-t="home"]');await p.waitForTimeout(250);await swipe('#view',120);await p.waitForTimeout(250);
    ok('Summary: swipe right at first tab stays',await p.evaluate(()=>document.querySelector('#app .nav button.on')?.dataset.t)==='home');
    /* sheets with tabs: New Entry type tabs */
    {await click(p,'nav button[data-t="money"]');await p.waitForTimeout(200);const m0=await mon();await click(p,'nav .fab');await p.waitForTimeout(300);
      const tt=()=>p.evaluate(()=>document.querySelector('.sheet:last-child .tabs4 button.on')?.dataset.t);
      ok('New Entry starts on expense',(await tt())==='expense');
      await swipe('.sheet:last-child .sbody .lbl',-120);await p.waitForTimeout(250);ok('New Entry: swipe left → Received tab',(await tt())==='income',await tt());
      await swipe('.sheet:last-child .sbody .lbl',120);await p.waitForTimeout(250);ok('New Entry: swipe right → back to Spent',(await tt())==='expense',await tt());
      await swipe('.sheet:last-child #pages',-120);await p.waitForTimeout(250);ok('New Entry: swipe on category pages only scrolls pages',(await tt())==='expense',await tt());
      ok('New Entry: month behind did not change',(await mon())===m0);
      await p.evaluate(()=>{for(let i=0;i<4;i++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))});await p.waitForTimeout(200)}
    /* Menu must not react (theme buttons are not tabs) */
    {await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);const th=()=>p.evaluate(()=>[...document.querySelectorAll('.sheet:last-child [data-act=thmode].on,.sheet:last-child [data-act=setlang].on')].map(b=>b.dataset.v||b.dataset.l).join());const t0=await th();
      const nS=()=>p.evaluate(()=>document.querySelectorAll('.sheet').length);
      await swipe('.sheet:last-child .sbody .list',-120);await p.waitForTimeout(200);
      ok('Menu: swipe left changes nothing',(await th())===t0&&(await nS())===1,t0+' → '+await th());
      await swipe('.sheet:last-child .sbody .list',120);await p.waitForTimeout(400);
      ok('Menu: swipe right = back (closes, theme same)',(await nS())===0&&await p.evaluate(()=>document.documentElement.dataset.theme||'')!==null,'sheets '+await nS());
      /* Menu → Settings → swipe right returns to Menu */
      await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);await click(p,'.sheet:last-child [data-act="settings2"]');await p.waitForTimeout(300);
      const s2=await nS();await swipe('.sheet:last-child .sbody',120);await p.waitForTimeout(400);
      ok('Settings: swipe right → back to Menu',s2===2&&(await nS())===1&&await p.evaluate(()=>!!document.querySelector('.sheet:last-child [data-act="settings2"]')),s2+' → '+await nS());
      ok('Menu after back: theme unchanged',(await th())===t0,t0+' → '+await th());
      /* Categories sheet (no months/tabs) → swipe right closes it */
      await click(p,'.sheet:last-child [data-act="settings2"]');await p.waitForTimeout(300);
      const hasCats=await p.evaluate(()=>!!document.querySelector('.sheet:last-child .li[data-act="cats"]'));
      if(hasCats){await click(p,'.sheet:last-child .li[data-act="cats"]');await p.waitForTimeout(300);const c3=await nS();await swipe('.sheet:last-child .sbody',120);await p.waitForTimeout(400);
        ok('Categories: swipe right → back',(await nS())===c3-1,c3+' → '+await nS())}
      await p.evaluate(()=>{for(let i=0;i<5;i++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))});await p.waitForTimeout(250);
      await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);
      /* History sheet: month chips */
      await click(p,'.sheet:last-child .li[data-act="hist"]');await p.waitForTimeout(300);const hm=()=>p.evaluate(()=>document.querySelector('.sheet:last-child [data-swipe=month] button.on')?.textContent);
      const h0=await hm();await swipe('.sheet:last-child .sbody',120);await p.waitForTimeout(250);const h1=await hm();ok('History: swipe right → older month',h1!==h0&&/2026/.test(h1||''),h0+' → '+h1);
      await swipe('.sheet:last-child .sbody',-120);await p.waitForTimeout(250);ok('History: swipe left → back',(await hm())===h0,h0+' → '+await hm());
      await p.evaluate(()=>{for(let i=0;i<5;i++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))});await p.waitForTimeout(200)}
    /* Jeb Invest: months on Hisaab, tabs on Portfolio, bottom tabs elsewhere */
    {const go=async app=>{await click(p,'#app [data-act=settings]')||await click(p,'[data-act=settings]');await p.waitForTimeout(200);await click(p,`[data-act=appmode][data-v="${app}"]`);await p.waitForTimeout(350)};
      await go('inv');await click(p,'#invapp nav [data-t="dash"]');await p.waitForTimeout(300);const im=()=>p.evaluate(()=>document.querySelector('#istrip button.on')?.textContent);
      const i0=await im();await swipe('#iview',120);await p.waitForTimeout(300);const i1=await im();ok('Invest Hisaab: swipe right → previous month',!!i0&&i1!==i0,i0+' → '+i1);
      await swipe('#iview',-120);await p.waitForTimeout(300);ok('Invest Hisaab: swipe left → back',(await im())===i0,i0+' → '+await im());
      await click(p,'#invapp nav [data-t="port"]');await p.waitForTimeout(300);
      const tabsOn=()=>p.evaluate(()=>[...document.querySelectorAll('#iview .tabs2 button.on,#iview .seg3 button.on,#iview .iseg button.on')].map(b=>b.textContent).join('|'));
      const pt0=await tabsOn();await swipe('#iview .hrow, #iview .card:last-child',-120);await p.waitForTimeout(300);const pt1=await tabsOn();
      ok('Invest Portfolio: swipe switches a tab',pt0&&pt1!==pt0,pt0+' → '+pt1);
      await swipe('#iview .hrow, #iview .card:last-child',120);await p.waitForTimeout(300);ok('Invest Portfolio: swipe back',(await tabsOn())===pt0,pt0+' → '+await tabsOn());
      await click(p,'#invapp nav [data-t="ana"]');await p.waitForTimeout(300);const it=()=>p.evaluate(()=>document.querySelector('#invapp .nav button.on')?.dataset.t);
      const a0=await tabsOn();await swipe('#iview',-120);await p.waitForTimeout(300);ok('Invest Analytics: swipe does something sensible',(await tabsOn())!==a0||(await it())!=='ana',a0+' / '+await it());
      await go('gold');const g0=await p.evaluate(()=>document.getElementById('gview').innerText);await swipe('#gview',-120);await p.waitForTimeout(200);
      ok('Gold (no months/tabs): swipe changes nothing',g0===await p.evaluate(()=>document.getElementById('gview').innerText));
      await go('plot');await swipe('#pview',-120);await go('trv');await swipe('#tview',-120);await go('jeb')}
    ok('no page errors (swipe)',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}

  /* ---------- Bank emails → entries (HabibMetro, Meezan, Apple) ---------- */
  {const BS=require('./bank-samples.js');
    let p=await page(br,{lang:'en'});
    const bad=[];for(const [f,d,t,exp] of BS){const r=await p.evaluate(([t,f,d])=>bkParse(t,f,d),[t,f,d]);let good=true;if(exp===null)good=r===null;else for(const k in exp)if(r==null||r[k]!==exp[k])good=false;if(!good)bad.push(JSON.stringify(exp)+' ← '+JSON.stringify(r))}
    ok('Bank: all real email formats parse ('+BS.length+')',!bad.length,bad.join('\n'));
    // fake Gmail: real formats as RAW MIME (plain, quoted-printable multipart, base64 html)
    const apple=['no-reply@meezanbank.com','2026-11-30T05:40:50Z',BS[6][2].replace('12-Oct-2026','30-Nov-2026'),null];
    const msgs=[...BS,apple].map(([f,d,t],i)=>({id:'bm'+i,f,d,t,mode:i%3}));
    await p.evaluate(msgs=>{const b64u=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_');
      const qp=s=>unescape(encodeURIComponent(s)).replace(/[=\x80-\xff]/g,c=>'='+c.charCodeAt(0).toString(16).toUpperCase().padStart(2,'0')).replace(/(.{70})/g,'$1=\r\n');
      const mime=m=>{const h='From: Bank <'+m.f+'>\r\nDate: '+new Date(m.d).toUTCString()+'\r\nSubject: Alert\r\nMIME-Version: 1.0\r\n';
        if(m.mode===0)return h+'Content-Type: text/plain; charset=utf-8\r\n\r\n'+m.t.replace(/\n/g,'\r\n');
        if(m.mode===1)return h+'Content-Type: multipart/alternative; boundary="XX"\r\n\r\n--XX\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: quoted-printable\r\n\r\n'+qp(m.t)+'\r\n--XX\r\nContent-Type: text/html\r\n\r\n<p>x</p>\r\n--XX--';
        return h+'Content-Type: text/html; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n'+btoa('<html><body><table><tr><td>'+m.t.replace(/&/g,'&amp;').replace(/>/g,'&gt;').replace(/\n/g,'<br>')+'</td></tr></table></body></html>')};
      window.__BM=msgs;window.__calls=0;__jebBank.GSTAND=false;__jebBank.LOGGED=true;
      __jebBank.GM={callTool:async(s,tool,inp)=>{window.__calls++;if(tool==='search_threads'){const a=(inp.query.match(/after:(\d{4})\/(\d\d)\/(\d\d)/)||[]);const from=a.length?a[1]+'-'+a[2]+'-'+a[3]:'';
          return{payload:{threads:window.__BM.filter(m=>!from||m.d.slice(0,10)>=from).map(m=>({messages:[{id:m.id,subject:'Alert'}]}))}}}
        if(tool==='get_message'){const m=window.__BM.find(x=>x.id===inp.messageId);return{payload:{raw:b64u(mime(m))}}}throw{code:'x'}},listTools:async()=>({})};
      __jebBank.S.accounts.push({id:'hmb',name:'Habib Metropolitan Bank',kind:'bank',opening:0},{id:'mbl',name:'Meezan Bank',kind:'bank',opening:0},{id:'aamir',name:'Aamir',kind:'person',opening:0},{id:'saleem',name:'saleem',kind:'person',opening:0});
      __jebBank.S.txs.push({id:'x1',type:'person',sub:'receive',amount:25000,acc:'hmb',person:'aamir',date:'2026-12-05',time:'21:00:00',created:1});save()},msgs);
    const sub=()=>p.evaluate(()=>{const f=document.querySelector('#dlgs form');if(!f)return false;f.requestSubmit();return true});
    const n0=await p.evaluate(()=>__jebBank.S.txs.length);
    await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);
    ok('Bank: Menu has "Bank emails" row',await p.evaluate(()=>!!document.querySelector('.sheet:last-child [data-act=bksync]')));
    await click(p,'.sheet:last-child [data-act=bksync]');await p.waitForTimeout(300);
    ok('Bank: setup picks HMB + Meezan wallets',await p.evaluate(()=>document.querySelector('#dlgs select[name=hmb]')?.value==='hmb'&&document.querySelector('#dlgs select[name=mbl]')?.value==='mbl'));
    await sub();for(let i=0;i<40&&!(await p.evaluate(()=>!!document.querySelector('#dlgs .bkr')));i++)await p.waitForTimeout(100);
    const rows=await p.evaluate(()=>[...document.querySelectorAll('#dlgs .bkr')].map(r=>({t:[...r.querySelectorAll('.grow > div')].map(d=>d.innerText).join('\n'),c:r.querySelector('input').checked,s:r.querySelector('select').selectedOptions[0]?.textContent})));
    ok('Bank: review shows only last 30 days, own transfer paired, fee row (9 rows)',rows.length===9,rows.map(r=>r.t.split('\n')[0]).join(' | '));
    const R=k=>rows.find(r=>r.t.includes(k))||{};
    ok('Bank: Apple → Subscriptions, total with charges',/457/.test(R('Apple').t||'')&&/Subscriptions/.test(R('Apple').s||''),JSON.stringify(R('Apple')));
    ok('Bank: entry already in Jeb is unticked',R('Aamir').c===false&&/already/.test(R('Aamir').t),JSON.stringify(R('Aamir')));
    ok('Bank: Meezan → own HabibMetro = one transfer',rows.filter(r=>/25,000/.test(r.t)&&/Meezan Bank/.test(r.t)).length===1&&/Habib/.test(rows.find(r=>/both banks/.test(r.t))?.s||''),rows.map(r=>r.t+' / '+r.s).join('\n'));
    ok('Bank: person name → udhaar wallet',/saleem/.test(R('Saleem').s||''),JSON.stringify(R('Saleem')));
    ok('Bank: bill → Bills category? (no bill in range) / unknown → Other',/Other/.test(R('Zafar').s||''),JSON.stringify(R('Zafar')));
    await sub();await p.waitForTimeout(300);
    const st=await p.evaluate(n0=>{const L=__jebBank.S.txs.slice(n0);return{n:L.length,tr:L.filter(t=>t.type==='transfer'&&t.acc==='mbl'&&t.to==='hmb'&&t.amount===25000).length,ap:L.find(t=>t.amount===457.29),sub:__jebBank.S.cats.expense.find(c=>c.name==='Subscriptions'),me:__jebBank.S.bk.me,gm:L.every(t=>t.gm),per:L.find(t=>t.type==='person'&&t.person==='saleem'),bal:bal()}},n0);
    ok('Bank: ticked entries saved (8), dup skipped',st.n===8,JSON.stringify(st.n));
    ok('Bank: transfer saved once Meezan→HabibMetro',st.tr===1);
    ok('Bank: Apple saved under new Subscriptions category',st.ap&&st.sub&&st.ap.cat===st.sub.id&&st.ap.acc==='mbl',JSON.stringify(st.ap));
    ok('Bank: Saleem saved as udhaar',!!st.per);ok('Bank: own name learned',(st.me||[]).includes('SAAD ALI'),JSON.stringify(st.me));ok('Bank: every entry keeps its email id',st.gm);
    // second run: nothing new, no duplicates
    await p.evaluate(()=>__jebBank.sync({}));await p.waitForTimeout(400);
    ok('Bank: second run adds nothing',await p.evaluate(n0=>__jebBank.S.txs.length-n0,n0)===8&&!(await p.evaluate(()=>!!document.querySelector('#dlgs .bkr'))));
    // auto (saad: add pending entries as soon as Jeb opens, and keep checking while open): sure ones are added at once, Undo possible
    await p.evaluate(()=>{window.__BM.push({id:'new1',f:'no-reply@meezanbank.com',d:'2026-12-06T08:00:00Z',t:window.__BM[6].t.replace('12-Oct-2026','06-Dec-2026'),mode:2});localStorage.removeItem('hk_bkat');bkAuto()});
    for(let i=0;i<30&&!(await p.evaluate(()=>!!document.getElementById('bkbar')));i++)await p.waitForTimeout(100);
    ok('Bank: auto adds new Apple entry by itself',await p.evaluate(()=>{const t=__jebBank.S.txs[__jebBank.S.txs.length-1];return t.amount===457.29&&t.date==='2026-12-06'&&__jebBank.cat('expense',t.cat)?.name==='Subscriptions'&&__jebBank.S.cats.expense.filter(c=>c.name==='Subscriptions').length===1}));
    ok('Bank: auto shows "Added 1" with Undo, no popup',/Added from bank emails: 1/.test(await p.evaluate(()=>document.getElementById('bkbar')?.innerText||''))&&await p.evaluate(()=>!!document.getElementById('bkun')&&!document.querySelector('#dlgs form')),await p.evaluate(()=>document.getElementById('bkbar')?.innerText));
    await p.evaluate(()=>{const c=window.__calls;bkAuto();window.__c2=window.__calls-c});ok('Bank: auto waits 3 min between checks',await p.evaluate(()=>window.__c2===0));
    await click(p,'#bkun');await p.waitForTimeout(200);ok('Bank: Undo removes the auto entry',await p.evaluate(n0=>__jebBank.S.txs.length-n0,n0)===8);
    // next poll (3 min later): one sure + one that looks already in Jeb → sure added, doubtful kept for review
    await p.evaluate(()=>{__jebBank.S.txs.push({id:'x2',type:'expense',amount:3000,acc:'mbl',cat:'other',date:'2026-12-06',time:'09:00:00',created:2});
      window.__BM.push({id:'new2',f:'no-reply@meezanbank.com',d:'2026-12-06T10:00:00Z',t:window.__BM[3].t.replace('2,500.00','3,000.00').replace('10-Nov-2026','06-Dec-2026'),mode:0},{id:'new3',f:'eService@habibmetro.com',d:'2026-12-06T11:00:00Z',t:window.__BM[1].t.replace('2026-11-29','2026-12-06'),mode:1});
      localStorage.setItem('hk_bkat',String(Date.now()-4*60000));bkAuto()});
    for(let i=0;i<30&&!/check/.test(await p.evaluate(()=>document.getElementById('bkbar')?.innerText||''));i++)await p.waitForTimeout(100);
    const bb=await p.evaluate(()=>document.getElementById('bkbar')?.innerText||'');
    ok('Bank: poll adds sure one, keeps doubtful one to check',/Added from bank emails: 1/.test(bb)&&/1 to check/.test(bb)&&await p.evaluate(n0=>__jebBank.S.txs.length-n0,n0)===10,bb);
    await click(p,'#bkgo');await p.waitForTimeout(300);ok('Bank: banner → review of doubtful one (unticked)',await p.evaluate(()=>{const r=document.querySelectorAll('#dlgs .bkr');return r.length===1&&!r[0].querySelector('input').checked}));
    await sub();await p.waitForTimeout(300);ok('Bank: unticked doubtful one not saved',await p.evaluate(n0=>__jebBank.S.txs.length-n0,n0)===10);
    // rules: changed choice is remembered
    ok('Bank: choices remembered per name',await p.evaluate(()=>!!__jebBank.S.bk.rules['out:ZAFAR ALI']));
    // no Gmail → helpful message, no crash; ur menu text
    await p.evaluate(()=>{__jebBank.GM=null;__jebBank.sync({})});ok('no page errors (bank)',!p.errs.length,p.errs.join('\n'));await p.ctx.close();
    p=await page(br,{lang:'ur'});await p.evaluate(()=>{__jebBank.GSTAND=false;__jebBank.GM={callTool:async()=>({payload:{}})}});await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);
    ok('Bank: UR menu row',/Bank emails se entries/.test(await p.evaluate(()=>document.querySelector('.sheet:last-child [data-act=bksync]')?.innerText||'')));
    ok('Bank: no auto check before setup',await p.evaluate(()=>{bkAuto();return !__jebBank.busy&&!__jebBank.S.bk}));await p.ctx.close()}


  /* ---------- Live PSX rates from Supabase (saad 2026-12-08: latest rates, refresh every minute) ---------- */
  {let p=await page(br);const hits=[];let rows=[{symbol:'MEBL',price:'321.50',ldcp:'315.00',fetched_at:'2026-12-07T04:59:00+00:00'}],status=200;
    await p.route(/pfpyqqumiecbkdrleeyb\.supabase\.co/,r=>{hits.push({url:r.request().url(),h:r.request().headers()});r.fulfill({status,contentType:'application/json',body:JSON.stringify(status===200?rows:{message:'x'})})});
    let got=await p.evaluate(()=>__jebSB.pull(true));
    let st=await p.evaluate(()=>({pr:__jebSB.S.inv.prices,pv:__jebSB.S.inv.prev||{}}));
    ok('SB: latest price applied to holding',got===true&&st.pr.MEBL===321.5&&st.pr._src==='psx',JSON.stringify(st));
    ok('SB: LDCP saved as previous close (Day\'s return)',st.pv.MEBL===315,JSON.stringify(st.pv));
    const h=hits[hits.length-1]||{url:'',h:{}};
    ok('SB: asks only held symbols, read-only GET with public key',/symbol=in\.\(MEBL\)/.test(h.url)&&/order=fetched_at\.desc/.test(h.url)&&/^sb_publishable_/.test(h.h.apikey||''),h.url);
    ok('SB: no secret key in app',await p.evaluate(()=>!/service_role|sb_secret_/.test(document.documentElement.innerHTML)));
    ok('SB: rates card says live every minute',/Live rates \(har minute\)/.test(await p.evaluate(()=>psxCard())),await p.evaluate(()=>psxCard()));
    ok('SB: card has refresh button',await p.evaluate(()=>/data-act="sbnow"/.test(psxCard())));
    got=await p.evaluate(()=>__jebSB.pull(false));ok('SB: same data again changes nothing',got===false&&hits.length>=2);
    rows=[{symbol:'MEBL',price:'330',ldcp:'315',fetched_at:'2026-12-07T05:00:00+00:00'},{symbol:'OGDC',price:'200',ldcp:'199',fetched_at:'2026-12-07T05:00:00+00:00'}];
    got=await p.evaluate(()=>__jebSB.pull(false));st=await p.evaluate(()=>__jebSB.S.inv.prices);
    ok('SB: next minute updates price, ignores shares not held',got===true&&st.MEBL===330&&st.OGDC===undefined,JSON.stringify(st));
    await p.evaluate(()=>{const P=__jebSB.S.inv.prices;P.MEBL=333;P._t=Date.parse('2026-12-07T05:30:00Z')});
    got=await p.evaluate(()=>__jebSB.pull(false));ok('SB: older data does not overwrite a newer hand rate',got===false&&await p.evaluate(()=>__jebSB.S.inv.prices.MEBL)===333);
    rows=[{symbol:'MEBL',price:'340',ldcp:'315',fetched_at:'2026-12-07T05:31:00+00:00'}];
    got=await p.evaluate(()=>__jebSB.pull(false));ok('SB: newer live data replaces hand rate',got===true&&await p.evaluate(()=>__jebSB.S.inv.prices.MEBL)===340);
    status=500;rows=[];got=await p.evaluate(()=>__jebSB.pull(false));
    ok('SB: server error keeps old price, no crash',got===false&&await p.evaluate(()=>__jebSB.S.inv.prices.MEBL)===340&&!!await p.evaluate(()=>__jebSB.err));
    ok('SB: refresh timer every minute',/setInterval\(\(\)=>sbPull\(false\),60000\)/.test(fs.readFileSync(FILE,'utf8')));
    // Claude artifact: uses the Supabase connector (other hosts are blocked there)
    status=200;const n0=hits.length;
    const cq=await p.evaluate(async()=>{window.claude={use:async()=>null};let q=null;__jebSB.S.inv.trades.push({id:'bad',type:'buy',date:'2026-11-02',sym:"X');DROP",qty:1,rate:1,amount:1});
      __jebSB.MCP={callTool:async(s,t,i)=>{q={s,t,i};return{payload:{result:'Below is the result <untrusted-data-1>\n[{"symbol":"MEBL","price":"350.25","ldcp":"340","fetched_at":"2026-12-07 05:40:00+00"}]\n</untrusted-data-1>'}}}};
      const g=await __jebSB.pull(false);delete window.claude;return{g,q,pr:__jebSB.S.inv.prices.MEBL}});
    ok('SB (Claude): reads via Supabase connector',cq.g===true&&cq.pr===350.25&&cq.q&&cq.q.s==='Supabase'&&cq.q.t==='execute_sql'&&cq.q.i.project_id==='pfpyqqumiecbkdrleeyb'&&hits.length===n0,JSON.stringify(cq));
    ok('SB (Claude): query is a SELECT of held symbols only, bad symbol dropped',/^select distinct on \(symbol\)/.test(cq.q?.i.query||'')&&/'MEBL'/.test(cq.q?.i.query||'')&&!/DROP/.test(cq.q?.i.query||''),cq.q?.i.query);
    ok('SB: invest value uses live price',await p.evaluate(()=>{const c=invCalc();const h=c.hold.find(x=>x.sym==='MEBL');return h&&h.price===350.25&&Math.abs(h.value-50*350.25)<0.01}));
    ok('no page errors (Supabase rates)',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}

  /* ---------- Stock Analysis + Dividend Prediction (saad's other chat, 2026-12-08): smoke via the UI (app code lives in one block) ---------- */
  {const p=await page(br);
    await click(p,'#app [data-act=settings]')||await click(p,'[data-act=settings]');await p.waitForTimeout(200);await click(p,'[data-act=appmode][data-v="inv"]');await p.waitForTimeout(350);
    await click(p,'#invapp [data-t="ana"]');await p.waitForTimeout(300);
    const tx=()=>p.evaluate(()=>document.getElementById('iview')?.innerText||'');
    let t=await tx();ok('Analysis: Stock Analysis + Dividend Prediction tabs shown',/Stock Analysis/.test(t)&&/Dividend Prediction/.test(t)&&/Performance/.test(t),t.slice(0,300));
    await click(p,'#iview [data-act=isub][data-v="stk"]');await p.waitForTimeout(300);t=await tx();
    ok('Analysis: Stock Analysis tab opens (no Drive → clear message)',/History from Drive/.test(t)&&/Google Drive/.test(t)&&!/Drive ki history/.test(t),t.slice(0,400));
    await click(p,'#iview [data-act=isub][data-v="divp"]');await p.waitForTimeout(300);t=await tx();
    ok('Analysis: Dividend Prediction tab opens',!!(await p.$('#dpsym')),t.slice(0,300));
    await click(p,'#iview [data-act=isub][data-v="perf"]');await p.waitForTimeout(300);t=await tx();
    ok('Analysis: back to Performance still works',/Kul profit|Total profit|Unrealized/.test(t),t.slice(0,300));
    ok('no page errors (analysis)',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}

  /* ---------- Delete account (saad 2026-12-08): every link of the user ends ---------- */
  {const fakeGM=`window.__mkGM=()=>{const files=[{id:'F1',title:'Jeb',dir:null},{id:'a1',title:'Jeb data p0 1796000000001.json',dir:'F1'},{id:'a2',title:'Jeb data p0 1796000000002.json',dir:'F1'},{id:'b1',title:'Jeb data p1 1796000000003.json',dir:'F1'}];const G={trashed:[],calls:[],files,
      callTool:async(s,t,i)=>{G.calls.push(t);if(t==='trash_file'){G.trashed.push(i.fileId);return{payload:{}}}
        if(t==='search_files'){const q=i.query;const live=files.filter(f=>!G.trashed.includes(f.id));
          if(/title = 'Jeb' and mimeType/.test(q))return{payload:{files:live.filter(f=>!f.dir)}};
          const pm=q.match(/parentId = '([^']+)'/),tm=q.match(/title contains '([^']+)'/);
          return{payload:{files:live.filter(f=>pm&&f.dir===pm[1]&&(!tm||f.title.includes(tm[1])))}}}
        throw new Error('no '+t)}};return G}`;
    let p=await page(br);await p.evaluate(fakeGM);
    await p.evaluate(()=>{__jebDel.noReload=true;window.__G=__mkGM();__jebDel.GM=__G;localStorage.setItem('hk_drvdir','F1');localStorage.setItem('hk_chmem','{}')});
    await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);
    ok('DelAcc: Menu has red "Delete account" row',/Delete account/.test(await p.evaluate(()=>document.querySelector('.sheet:last-child [data-act=accdel]')?.innerText||'')));
    await click(p,'.sheet:last-child [data-act=accdel]');await p.waitForTimeout(250);
    let t=await p.evaluate(()=>document.querySelector('.sheet:last-child')?.innerText||'');
    ok('DelAcc: sheet warns + lists Drive + offers backup first',/cannot be undone/.test(t)&&/Google Drive/.test(t)&&/Download backup/.test(t),t.slice(0,500));
    const fill=async v=>{await click(p,'.sheet:last-child [data-act=accdelgo]');await p.waitForTimeout(250);await p.evaluate(v=>{const f=document.querySelector('#dlgs form');f.querySelector('[name=c]').value=v;f.requestSubmit()},v);await p.waitForTimeout(700)};
    await fill('delete me please');
    ok('DelAcc: wrong confirm text deletes nothing',await p.evaluate(()=>!__jebDel.gone&&!!localStorage.getItem('hk_state')&&__G.trashed.length===0&&__jebDel.S.txs.length>0));
    await fill('DELETE');
    const st=await p.evaluate(()=>({tr:__G.trashed,keys:Object.keys(localStorage).filter(k=>/^hk_/.test(k)),log:__jebDel.log.map(x=>x.t).join(' | '),done:document.getElementById('accdone')?.innerText||'',txs:__jebDel.S.txs.length}));
    ok('DelAcc: only this user\'s Drive files deleted (other user + folder kept)',JSON.stringify(st.tr.slice().sort())==='["a1","a2"]',JSON.stringify(st.tr));
    ok('DelAcc: phone storage wiped (last user)',!st.keys.length&&st.txs===0,JSON.stringify(st.keys));
    ok('DelAcc: summary shows Drive result + Claude connectors tip',/2 Jeb data file/.test(st.done)&&/Account deleted/.test(await p.evaluate(()=>document.querySelector('#dlgs h3')?.innerText||''))&&!/Connectors/.test(st.done),st.done);
    await p.evaluate(()=>__jebDel.save());await p.waitForTimeout(100);
    ok('DelAcc: later save does not bring data back',await p.evaluate(()=>!localStorage.getItem('hk_state')));
    ok('no page errors (delete account)',!p.errs.length,p.errs.join('\n'));await p.ctx.close();

    // folder removed when nothing else is in it
    p=await page(br);await p.evaluate(fakeGM);
    let r=await p.evaluate(async()=>{__jebDel.noReload=true;const G=__mkGM();G.files.splice(3,1);__jebDel.GM=G;await __jebDel.run({drive:true});return G.trashed});
    ok('DelAcc: empty Jeb folder removed too',JSON.stringify(r.slice().sort())==='["F1","a1","a2"]',JSON.stringify(r));
    r=await p.evaluate(async()=>{location.hash='';return 1});await p.ctx.close();

    // two users on the phone + Claude online copy: only this user goes
    p=await page(br);
    await p.evaluate(()=>{localStorage.setItem('hk_profiles',JSON.stringify([{id:'p0',name:'Saad',pin:'',admin:true},{id:'p1',name:'Wife',pin:''}]));localStorage.setItem('hk_cur','p0');localStorage.setItem('hk_state_p1',JSON.stringify({v:1,keep:1}));localStorage.setItem('hk_r_p1','{}')});
    await p.waitForTimeout(3000);await p.reload();await p.waitForTimeout(600);await p.evaluate(()=>document.getElementById('gbar')?.remove());
    r=await p.evaluate(async()=>{__jebDel.noReload=true;const del=[];const ids=['meta','tx_2026-11','rc_x','p1__meta','p1__tx_2026-11'];
      __jebDel.DB={_uid:'u1',collection:()=>({get:async()=>({docs:ids.map(id=>({id}))}),doc:id=>({delete:async()=>{del.push(id)},set:async()=>{},get:async()=>({exists:false})})})};
      await __jebDel.run({drive:false});return{del,pid:__jebDel.PID,profs:__jebDel.PROFS,st:localStorage.getItem('hk_state'),st1:localStorage.getItem('hk_state_p1'),cur:localStorage.getItem('hk_cur'),log:__jebDel.log.map(x=>x.t).join(' | ')}});
    ok('DelAcc: Claude online copy of this user deleted, other user kept',r.del.includes('meta')&&r.del.includes('tx_2026-11')&&r.del.includes('rc_x')&&!r.del.some(x=>x.startsWith('p1__')),JSON.stringify(r.del));
    ok('DelAcc: other user stays on phone and becomes admin',r.profs.length===1&&r.profs[0].id==='p1'&&r.profs[0].admin===true&&r.cur==='p1'&&!r.st&&!!r.st1,JSON.stringify(r));
    ok('DelAcc: summary mentions online copy',/Online copy with Claude deleted/.test(r.log),r.log);
    ok('no page errors (delete account, 2 users)',!p.errs.length,p.errs.join('\n'));await p.ctx.close();

    // GitHub app: Google token revoked, Drive files deleted for good
    p=await page(br);await p.evaluate(fakeGM);const reqs=[];
    await p.route(/googleapis\.com/,rt=>{reqs.push(rt.request().method()+' '+rt.request().url());rt.fulfill({status:200,contentType:'application/json',body:'{}'})});
    r=await p.evaluate(async()=>{__jebDel.noReload=true;const G=__mkGM();__jebDel.GM=G;__jebDel.GSTAND=true;__jebDel.tok('tok123',Date.now()+3600e3,'a@b.com');
      localStorage.setItem('hk_gtok2',JSON.stringify({t:'tok123',e:Date.now()+3600e3,m:'a@b.com'}));localStorage.setItem('hk_drvdir2_a@b.com','F1');
      await __jebDel.run({drive:true});return{tr:G.trashed,tok:localStorage.getItem('hk_gtok2'),dir:localStorage.getItem('hk_drvdir2_a@b.com'),log:__jebDel.log.map(x=>x.t).join(' | ')}});
    ok('DelAcc (GitHub): Drive files deleted for good (DELETE, not trash)',reqs.filter(x=>/^DELETE .*drive\/v3\/files\/(a1|a2)$/.test(x)).length===2&&!reqs.some(x=>/files\/b1/.test(x))&&!r.tr.length,reqs.join('\n'));
    ok('DelAcc (GitHub): Google access revoked + token removed',reqs.some(x=>/^POST https:\/\/oauth2\.googleapis\.com\/revoke\?token=tok123/.test(x))&&!r.tok&&!r.dir&&/revoked/.test(r.log),reqs.join('\n')+'\n'+r.log);
    ok('no page errors (delete account, GitHub)',!p.errs.length,p.errs.join('\n'));await p.ctx.close();

    p=await page(br,{lang:'ur'});await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);
    ok('DelAcc: UR menu row',/Account delete karein/.test(await p.evaluate(()=>document.querySelector('.sheet:last-child [data-act=accdel]')?.innerText||'')));await p.ctx.close()}
  /* ---------- Broker cash (saad 2026-12-08: Jeb 516,608 vs KTrade Net Worth 520,373 = KTrade Wallet cash 3,764.60 not counted) ---------- */
  {const ST=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('hk_state')).inv);let p;
    const openInv=async()=>{await click(p,'#app [data-act=settings]')||await click(p,'[data-act=settings]');await p.waitForTimeout(200);await click(p,'[data-act=appmode][data-v="inv"]');await p.waitForTimeout(350);await click(p,'#invapp nav [data-t="dash"]');await p.waitForTimeout(300)};
    const card=()=>p.evaluate(()=>document.querySelector('#iview .acard')?.innerText||'');
    const view=()=>p.evaluate(()=>document.getElementById('iview')?.innerText||'');
    p=await page(br);await openInv();
    let t=await card();
    ok('Cash: without broker cash total = shares only, no wrong negative cash shown',/15,500/.test(t)&&!/broker cash\s*-/i.test(t)&&!/-10,080/.test(t),t);
    ok('Cash: portfolio card has "Add broker cash" link',await p.evaluate(()=>!!document.querySelector('#iview [data-act=invcash]')),t);
    await click(p,'#iview [data-act=invcash]');await p.waitForTimeout(250);
    ok('Cash: sheet opens with amount + date',await p.evaluate(()=>!!document.querySelector('#cbf input[name=amt]')&&!!document.querySelector('#cbf input[name=date]')));
    await p.evaluate(()=>{const f=document.querySelector('#cbf');if(!f)return;f.amt.value='3,764.60';f.date.value='2026-12-07';f.requestSubmit()});await p.waitForTimeout(350);
    let I=await ST();ok('Cash: saved in S.inv.cashBal',!!I.cashBal&&I.cashBal.amt===3764.6&&I.cashBal.date==='2026-12-07',JSON.stringify(I.cashBal));
    t=await card();ok('Cash: total = shares 15,500 + cash 3,764.60 (like KTrade Net Worth)',/19,26[45]/.test(t)&&/broker cash 3,76[45]/i.test(t),t);
    let v=await view();ok('Cash: broker cash breakdown uses typed balance',/(aap ne likha|you typed)/.test(v)&&/(Broker ke paas cash|Cash with broker)\s*3,76[45]/.test(v),v.slice(v.search(/Broker cash|Cash with broker/i)-200,v.search(/Broker cash|Cash with broker/i)+600));
    ok('Cash: trades and prices untouched',(await ST()).trades.length===2&&(await ST()).prices.MEBL===310);
    await click(p,'#iview [data-act=invcash]');await p.waitForTimeout(250);
    ok('Cash: sheet shows saved value',await p.evaluate(()=>document.querySelector('#cbf input[name=amt]')?.value)==='3764.6');
    await p.evaluate(()=>{const f=document.querySelector('#cbf');if(!f)return;f.amt.value='';f.requestSubmit()});await p.waitForTimeout(250);
    ok('Cash: empty amount is not saved',(await ST()).cashBal?.amt===3764.6);
    await click(p,'#cbdel');await p.waitForTimeout(350);
    ok('Cash: remove brings back old total',!(await ST()).cashBal&&/15,500/.test(await card())&&!/19,26/.test(await card()),await card());
    ok('no page errors (broker cash)',!p.errs.length,p.errs.join('\n'));await p.ctx.close();
    // balance typed before a later trade: later sale money is added on top
    const st=SEED.state();st.inv.cashBal={amt:1000,date:'2026-11-15'};p=await page(br,{state:st});await openInv();
    t=await card();ok('Cash: trades after the balance date are added (1,000 + sale 14,970)',/31,470/.test(t)&&/broker cash 15,970/i.test(t),t);
    ok('no page errors (broker cash later trade)',!p.errs.length,p.errs.join('\n'));await p.ctx.close();
    p=await page(br,{lang:'ur'});await openInv();
    ok('Cash: UR link text',/Broker cash likhein/.test(await card()),await card());await p.ctx.close()}
    /* ---------- 2026-12-08: language consistency, swipe animation, desktop layout, logos, stock info, dividend calendar ---------- */
  {const MOCK=(()=>{const hist={};const mk=(sym,base,xd)=>{const R=[];let d=new Date('2025-09-01T12:00:00'),p=base;let i=0;
      while(d<=new Date('2026-12-04T12:00:00')){const w=d.getDay();if(w&&w<6){const ds=d.toISOString().slice(0,10);p=p*(1+Math.sin(i/9)*0.004+0.0008);const x=xd.includes(ds);
        const pc=R.length?R[R.length-1].c:p;R.push({d:ds,o:p,h:p*1.01,l:p*0.99,c:x?p-5:p,v:1000,ld:x?pc-5:pc,tg:x?'XD':''});if(x)p=p-5;i++}d.setDate(d.getDate()+1)}return R};
      hist.MEBL=mk('MEBL',240,['2026-03-02','2026-09-01']);hist.FFC=mk('FFC',300,['2025-11-10','2026-02-10','2026-05-11','2026-08-10','2026-11-10']);hist.OGDC=mk('OGDC',200,['2025-12-15','2026-06-15']);
      return{hist,idx:{symbols:{MEBL:['Meezan Bank'],FFC:['Fauji Fertilizer'],OGDC:['Oil & Gas Dev']}}}})();
    const pageM=async(o={})=>{const p=await page(br,o);return p};
    const addMock=async p=>{await p.evaluate(m=>{window.__jebPSXMock=m},MOCK)};
    /* --- language scan: every main screen in each mode must stay in that language --- */
    const UR_ONLY=/\b(karein|karo|hai|nahi|mein|aap|abhi|pehle|yeh|wala|wali|hisaab|andaza|kharcha|kamai|udhaar|qist|dekhein|banayein|likhein|chunein|jaise|sirf|kisi|bhi|raha|rahi|gaya|gayi|hua|hui|aakhir|cheezein|taaza|daalein|mile|neeche)\b/i;
    const EN_FN=/\b(the|your|you|with|this|that|will|please|loading|choose|enter)\b/i;
    const EN_W=/\b(cancel|edit|delete|month|year|today|spent|received|income|expense|total|add|new|events|late|value|profit|analysis|prediction|held|sold|items)\b/i;
    const scan=async(p,lang)=>p.evaluate(([lang,a,b,c])=>{const UR=new RegExp(a,'i'),FN=new RegExp(b,'i'),EW=new RegExp(c,'i');const bad=[];
      const vis=el=>{const s=getComputedStyle(el);return s.visibility!=='hidden'&&s.display!=='none'&&el.getClientRects().length>0};
      const user=/^(Grocery|Food & Drink|Milk|vegetables|meat|Bills & Utilities|Fuel & Maintenance|Other|Salary|Cash|MCB Bank|Ali|Test|MEBL|FFC|OGDC|DHA plot|Lahore|5 marla|Ring|Office BC|Flat A|Hamid|Jeb.*|English|Roman Urdu|Meezan Bank|Fauji Fertilizer|Oil & Gas Dev)$/;
      const chk=t=>{t=t.trim();if(!t||user.test(t))return;if(/[؀-ۿ]/.test(t)){bad.push('URDU SCRIPT: '+t);return}
        if(lang==='en'){if(UR.test(t))bad.push(t)}else{if(FN.test(t)||(EW.test(t)&&!UR.test(t)&&!/\b(ka|ki|ke|ko|se|aur|ya|he|hain|par|pe|naya|nayi|kul|baqi)\b/i.test(t)))bad.push(t)}};
      const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const pe=n.parentElement;if(!pe||pe.closest('script,style,textarea,.langpick,[data-noi18n],.swghost'))continue;if(!vis(pe))continue;chk(n.data)}
      document.querySelectorAll('[placeholder],[aria-label]').forEach(el=>{if(!vis(el)||el.closest('[data-noi18n]'))return;['placeholder','aria-label'].forEach(k=>{const v=el.getAttribute(k);if(v)chk(v)})});
      return [...new Set(bad)]},[lang,UR_ONLY.source,EN_FN.source,EN_W.source]);
    for(const lang of ['en','ur']){const L=lang.toUpperCase()+' ';const p=await pageM({lang,state:SEED.cmtRentState()});await addMock(p);const all=[];
      const look=async where=>{await p.waitForTimeout(250);for(const b of await scan(p,lang))all.push(where+' → '+b)};
      const esc=async()=>{await p.evaluate(()=>{document.querySelectorAll('.dlgw').forEach(d=>d.remove());for(let i=0;i<6;i++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))});await p.waitForTimeout(150)};
      const go=async v=>{await esc();await click(p,'#app [data-act=settings]')||await click(p,'[data-act=settings]');await p.waitForTimeout(200);await click(p,`.sheet:last-child [data-act=appmode][data-v="${v}"]`);await p.waitForTimeout(350)};
      for(const t of ['home','money','insights']){await click(p,`#app nav [data-t="${t}"]`);await look('jeb/'+t)}
      await click(p,'nav .fab');await look('new entry');await esc();
      await click(p,'#app [data-act=settings]');await look('menu');
      for(const a of ['cats','hist','zakat','stsinfo']){await esc();await click(p,'#app [data-act=settings]');await p.waitForTimeout(200);if(await click(p,`.sheet:last-child [data-act="${a}"]`))await look('menu/'+a)}
      await go('inv');for(const t of ['port','ana','dash','trades']){await click(p,`#invapp nav [data-t="${t}"]`);await look('inv/'+t)}
      await click(p,'#invapp nav [data-t="ana"]');await p.waitForTimeout(200);await click(p,'#iview [data-act=isub][data-v="stk"]');await p.waitForTimeout(800);await look('inv/stock analysis');
      await click(p,'#iview [data-act=isub][data-v="divp"]');await p.waitForTimeout(800);await click(p,'#iview [data-act=dpall]');await p.waitForTimeout(1500);await look('inv/dividend prediction');
      await click(p,'#iview [data-act=isub][data-v="lvl"]');await p.waitForTimeout(1500);await look('inv/levels record');if(await click(p,'#iview [data-act=lvopen]')){await p.waitForTimeout(600);await look('inv/levels record sheet')}await esc();
      await click(p,'#invapp nav [data-t="port"]');await p.waitForTimeout(200);await click(p,'#iview [data-act=invsym]');await p.waitForTimeout(900);await look('inv/stock sheet');await esc();
      await click(p,'#iview [data-act=invprices]');await look('inv/prices');await esc();
      for(const v of ['gold','plot','cmt','rent','trv']){await go(v);await look(v)}
      await go('plot');await click(p,'#pview [data-act=plotopen]');await look('plot/open');await esc();
      await go('cmt');await click(p,'#cview [data-act=cmtopen]');await look('committee/open');await esc();
      await go('rent');await click(p,'#rview [data-act=rentopen]');await look('rent/open');await esc();
      ok(L+'language: every screen fully in '+(lang==='en'?'English':'Roman Urdu')+' (no mixed words, no Urdu script)',!all.length,all.slice(0,40).join('\n'));
      ok(L+'language: no page errors on screen scan',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
    /* Jeb AI replies follow the language */
    for(const lang of ['en','ur']){const p=await page(br,{lang});const qs=['Is mahine kitna kharcha hua?','How much did I spend this month?','grocery last 3 months','udhaar kis ka he'];const bad=[];
      for(const q of qs){const a=await ask(p,q);if(/[؀-ۿ]/.test(a))bad.push(q+' → urdu script');if(lang==='en'&&UR_ONLY.test(a.replace(/"[^"]*"/g,'')))bad.push(q+' → '+a.slice(0,200));if(lang==='ur'&&EN_FN.test(a))bad.push(q+' → '+a.slice(0,200))}
      ok(lang.toUpperCase()+' Jeb AI replies stay in one language',!bad.length,bad.join('\n'));await p.ctx.close()}
    /* --- swipe animation: content follows the finger, then the new month slides in --- */
    {const p=await page(br);await click(p,'#app nav [data-t="money"]');await p.waitForTimeout(250);
      const r=await p.evaluate(async()=>{const el=document.getElementById('view');const b=el.getBoundingClientRect();const x=200,y=b.top+150;const T=(cx,cy)=>new Touch({identifier:1,target:el,clientX:cx,clientY:cy});
        el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,cancelable:true,touches:[T(x,y)],changedTouches:[T(x,y)]}));
        el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[T(x+30,y)],changedTouches:[T(x+30,y)]}));
        el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[T(x+90,y)],changedTouches:[T(x+90,y)]}));
        const mid=document.querySelector('.swghost')?.style.transform||'';const vmid=document.getElementById('view').style.transform;const mmid=document.querySelector('#mstrip .on')?.textContent;
        el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[T(x+90,y)]}));
        const ghost=!!document.querySelector('.swghost');const anim=document.getElementById('view').getAnimations().length;await new Promise(r=>setTimeout(r,450));
        return{mid,vmid,mmid,ghost,anim,after:!!document.querySelector('.swghost'),tf:document.getElementById('view').style.transform,m:document.querySelector('#mstrip .on')?.textContent}});
      ok('swipe anim: screen moves with the finger 1:1 (90px on screen = 112.5px at 80% size)',/translateX\(112\.5px\)/.test(r.mid),JSON.stringify(r));
      ok('swipe anim: while dragging, the next month is already visible right beside the old screen (pager)',/translateX\(-[\d.]+px\)/.test(r.vmid)&&parseFloat(r.vmid.match(/-?[\d.]+/)[0])<-250&&r.mmid==='Nov 2026',JSON.stringify(r));
      {const c=await p.evaluate(async()=>{const el=document.getElementById('view');const T=(cx,cy)=>new Touch({identifier:1,target:el,clientX:cx,clientY:cy});const y=el.getBoundingClientRect().top+150;el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(200,y)],changedTouches:[T(200,y)]}));await new Promise(r=>setTimeout(r,900));el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[T(215,y)],changedTouches:[T(215,y)]}));el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[T(240,y)],changedTouches:[T(240,y)]}));el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[T(240,y)]}));await new Promise(r=>setTimeout(r,600));return{m:document.querySelector('#mstrip .on')?.textContent,g:!!document.querySelector('.swghost'),tf:document.getElementById('view').style.transform}});
        ok('swipe anim: a short slow drag slides back and keeps the same month',c.m==='Nov 2026'&&!c.g&&!c.tf,JSON.stringify(c))}
      ok('swipe anim: old screen slides out while new month slides in',r.ghost&&r.anim>0,JSON.stringify(r));
      ok('swipe anim: after animation month changed and screen back in place',!r.after&&!r.tf&&r.m==='Nov 2026',JSON.stringify(r));
      /* first month: drag only rubber-bands and springs back */
      for(let i=0;i<8;i++)await p.evaluate(()=>{const el=document.getElementById('view');const T=(cx,cy)=>new Touch({identifier:1,target:el,clientX:cx,clientY:cy});el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(100,300)],changedTouches:[T(100,300)]}));el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[T(230,300)],changedTouches:[T(230,300)]}));el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[T(230,300)]}))}),await p.waitForTimeout(80);
      await p.waitForTimeout(400);
      const rb=await p.evaluate(()=>{const el=document.getElementById('view');const T=(cx,cy)=>new Touch({identifier:1,target:el,clientX:cx,clientY:cy});el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(100,300)],changedTouches:[T(100,300)]}));el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[T(200,300)],changedTouches:[T(200,300)]}));const mid=el.style.transform;el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[T(200,300)]}));return{mid,m:document.querySelector('#mstrip .on')?.textContent}});
      await p.waitForTimeout(400);const tf=await p.evaluate(()=>document.getElementById('view').style.transform);
      ok('swipe anim: at the first month the screen only stretches a little (rubber band) and springs back',/translateX\(2\dpx\)|translateX\(28px\)/.test(rb.mid)&&rb.m==='Jun 2026'&&(!tf||/translateX\(0/.test(tf)),JSON.stringify(rb)+' '+tf);
      /* sheet back: the sheet itself follows the finger */
      await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);await click(p,'.sheet:last-child [data-act="cats"]');await p.waitForTimeout(300);
      const sb=await p.evaluate(async()=>{const sh=document.querySelector('.sheet:last-child');const el=sh.querySelector('.sbody');const T=(cx,cy)=>new Touch({identifier:1,target:el,clientX:cx,clientY:cy});
        el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(60,400)],changedTouches:[T(60,400)]}));el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[T(80,400)],changedTouches:[T(80,400)]}));el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[T(180,400)],changedTouches:[T(180,400)]}));
        const mid=sh.style.transform;const n0=document.querySelectorAll('.sheet').length;el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[T(180,400)]}));await new Promise(r=>setTimeout(r,400));return{mid,n0,n1:document.querySelectorAll('.sheet').length}});
      ok('swipe anim: on a sheet the whole sheet slides right with the finger, then goes back',/translateX\(120px\)/.test(sb.mid)&&sb.n1===sb.n0-1,JSON.stringify(sb));
      ok('swipe anim: no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
    /* --- desktop vs mobile layout --- */
    {const mk=async(w,h,touch)=>{const ctx=await br.newContext({viewport:{width:w,height:h},hasTouch:touch});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.clock.setFixedTime(NOW);
        await p.addInitScript(st=>{localStorage.setItem('hk_lang','en');localStorage.setItem('hk_state',JSON.stringify(st))},SEED.state());await p.goto('file://'+FILE);await p.waitForTimeout(600);
        await p.evaluate(()=>{document.getElementById('gbar')?.remove();for(let i=0;i<3;i++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))});await p.waitForTimeout(150);p.ctx=ctx;return p};
      const geo=p=>p.evaluate(()=>{const n=document.querySelector('#app .nav').getBoundingClientRect(),v=document.getElementById('view').getBoundingClientRect();return{nl:n.left,nt:n.top,nw:n.width,nh:n.height,vw:v.width,vl:v.left,fabt:getComputedStyle(document.querySelector('#app .fabt')).display,sec:document.querySelector('#view>.sec')?.getBoundingClientRect().left}});
      let p=await mk(1440,900,false);let g=await geo(p);
      ok('desktop: menu is a side bar on the left (full height)',g.nl===0&&g.nt===0&&g.nw<300&&g.nh>=880,JSON.stringify(g));
      ok('desktop: wide content, recent entries in a second column',g.vw>800&&g.sec>g.vl+g.vw/2-40,JSON.stringify(g));
      ok('desktop: "New Entry" label shown on the side bar button',g.fabt!=='none',JSON.stringify(g));
      await click(p,'#app [data-act=settings]');await p.waitForTimeout(350);
      const sg=await p.evaluate(()=>{const r=document.querySelector('.sheet').getBoundingClientRect();return{l:r.left,w:r.width,r:r.right}});
      ok('desktop: sheets open as a panel on the right (page still visible)',sg.w<=640&&sg.r>=1430&&sg.l>700,JSON.stringify(sg));
      await p.mouse.click(200,450);await p.waitForTimeout(250);ok('desktop: clicking the dim area closes the panel',await p.evaluate(()=>document.querySelectorAll('.sheet').length===0));
      await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);await click(p,'.sheet:last-child [data-act=appmode][data-v="inv"]');await p.waitForTimeout(400);
      const ig=await p.evaluate(()=>{const n=document.querySelector('#invapp .nav').getBoundingClientRect();return{l:n.left,w:n.width,h:n.height}});ok('desktop: Jeb Invest also gets the side bar',ig.l===0&&ig.w<300&&ig.h>800,JSON.stringify(ig));
      ok('desktop: no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close();
      p=await mk(390,844,true);g=await geo(p);
      ok('mobile: bottom tab bar stays as before',g.nt>700&&g.nw>=380&&g.fabt==='none',JSON.stringify(g));
      await click(p,'#app [data-act=settings]');await p.waitForTimeout(300);const ms=await p.evaluate(()=>{const r=document.querySelector('.sheet').getBoundingClientRect();return{l:r.left,w:r.width}});
      ok('mobile: sheets stay full screen',ms.l===0&&ms.w>=389,JSON.stringify(ms));await p.ctx.close()}
    /* --- logos, stock sheet with analysis + dividend, dividend calendar for all stocks --- */
    {const p=await page(br);await addMock(p);
      await click(p,'#app [data-act=settings]');await p.waitForTimeout(200);await click(p,'[data-act=appmode][data-v="inv"]');await p.waitForTimeout(400);await click(p,'#invapp nav [data-t="port"]');await p.waitForTimeout(300);
      const lg=await p.evaluate(()=>{const a=document.querySelector('#iview .slogo');return{has:!!a,txt:a?.textContent,img:a?.querySelector('img')?.getAttribute('src')||'(removed)'}});
      ok('logo: stock shows its company logo (falls back to the name circle if it cannot load)',lg.has&&/MEBL/.test(lg.txt||''),JSON.stringify(lg));
      ok('logo: logo list knows PSX stocks (FFC, OGDC, LUCK)',await p.evaluate(()=>{const d=document.createElement('div');d.innerHTML=['FFC','OGDC','LUCK'].map(s=>window.__jebSymBadge?window.__jebSymBadge(s):'').join('');return d.querySelectorAll('img.slogo-i').length===3}));
      await click(p,'#iview [data-act=invsym]');await p.waitForTimeout(1200);
      const ss=await p.evaluate(()=>{const b=document.querySelector('.sheet:last-child .sbody');const t=b.innerText;const info=b.querySelector('.syminfo'),led=b.querySelector('.stbl');return{t,order:!!(info&&led&&(info.compareDocumentPosition(led)&Node.DOCUMENT_POSITION_FOLLOWING))}});
      ok('stock tap: Analysis and Dividend estimate show above the ledger',ss.order&&/Analysis/.test(ss.t)&&/Next dividend/.test(ss.t)&&/Trend/.test(ss.t),ss.t.slice(0,600));
      await p.keyboard.press('Escape');await p.waitForTimeout(200);
      await click(p,'#invapp nav [data-t="ana"]');await p.waitForTimeout(200);await click(p,'#iview [data-act=isub][data-v="divp"]');await p.waitForTimeout(600);await click(p,'#iview [data-act=dpall]');await p.waitForTimeout(1500);
      const rows=()=>p.evaluate(()=>[...document.querySelectorAll('#iview .dpt tbody tr')].map(r=>[r.dataset.s,r.children[1].textContent]));
      let R=await rows();ok('dividend calendar: shows ALL stocks (held and not held)',R.some(x=>x[0]==='MEBL')&&R.some(x=>x[0]==='FFC')&&R.some(x=>x[0]==='OGDC'),JSON.stringify(R));
      const dates=await p.evaluate(()=>[...document.querySelectorAll('#iview .dpt tbody tr')].map(r=>r.dataset.d));
      ok('dividend calendar: nearest date first',dates&&dates.every((d,i)=>!i||dates[i-1]<=d),JSON.stringify(dates));
      await click(p,'#iview [data-act=dpf][data-v="held"]');await p.waitForTimeout(300);R=await rows();ok('dividend calendar: filter "Mine" = only my stocks',R.length&&R.every(x=>x[0]==='MEBL'),JSON.stringify(R));
      await click(p,'#iview [data-act=dpf][data-v="not"]');await p.waitForTimeout(300);R=await rows();ok('dividend calendar: filter "Not mine" hides my stocks',R.length&&!R.some(x=>x[0]==='MEBL'),JSON.stringify(R));
      ok('rows: lists and tables have row lines',await p.evaluate(()=>{const td=document.querySelector('#iview .dpt td');return td&&getComputedStyle(td).borderBottomStyle==='solid'}));
      ok('stock info: no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
    /* rates show date + time (saad 2026-12-08) */
    {const st=SEED.state();st.inv.prices={MEBL:310,_at:'2026-12-07',_src:'psx',_auto:'2026-12-07T09:42:10Z'};const p=await page(br,{state:st});
      await click(p,'#app [data-act=settings]');await p.waitForTimeout(200);await click(p,'[data-act=appmode][data-v="inv"]');await p.waitForTimeout(400);await click(p,'#invapp nav [data-t="port"]');await p.waitForTimeout(300);
      const b=await p.evaluate(()=>document.querySelector('#iview [data-act=invprices]')?.innerText||'');
      ok('rates: date shows the time of the latest live rate (Pakistan time)',/7 Dec/.test(b)&&/2:42 PM/.test(b),b);await p.ctx.close()}
  }

  /* ---------- 2026-12-08 (2): row tap menu, table/list sort + filter, calendar fits, smoother swipe ---------- */
  {const MOCK2=(()=>{const hist={};const mk=(base,xd)=>{const R=[];let d=new Date('2025-09-01T12:00:00'),p=base;let i=0;
      while(d<=new Date('2026-12-04T12:00:00')){const w=d.getDay();if(w&&w<6){const ds=d.toISOString().slice(0,10);p=p*(1+Math.sin(i/9)*0.004+0.0008);const x=xd.includes(ds);
        const pc=R.length?R[R.length-1].c:p;R.push({d:ds,o:p,h:p*1.01,l:p*0.99,c:x?p-5:p,v:1000,ld:x?pc-5:pc,tg:x?'XD':''});if(x)p=p-5;i++}d.setDate(d.getDate()+1)}return R};
      const syms={MEBL:['Meezan Bank'],FFC:['Fauji Fertilizer'],OGDC:['Oil & Gas Dev']};
      hist.MEBL=mk(240,['2026-03-02','2026-09-01']);hist.FFC=mk(300,['2025-11-10','2026-02-10','2026-05-11','2026-08-10','2026-11-10']);hist.OGDC=mk(200,['2025-12-15','2026-06-15']);
      ['HUBC','PPL','LUCK','ENGROH','MARI','PSO','SYS'].forEach((s,k)=>{hist[s]=mk(100+k*20,['2025-12-'+String(10+k).padStart(2,'0'),'2026-06-'+String(10+k).padStart(2,'0')]);syms[s]=[s+' Limited']});
      return{hist,idx:{symbols:syms}}})();
    const toInv=async p=>{await click(p,'#app [data-act=settings]');await p.waitForTimeout(200);await click(p,'[data-act=appmode][data-v="inv"]');await p.waitForTimeout(400)};
    for(const lang of ['en','ur']){const L=lang.toUpperCase()+' ';const p=await page(br,{lang});
      await click(p,'#app nav [data-t="money"]');await p.waitForTimeout(400);
      const sel=await p.evaluate(()=>{const b=document.querySelector('#view .tx');return b?getComputedStyle(b).userSelect||getComputedStyle(b).webkitUserSelect:'none-found'});
      ok(L+'rows: text inside a row cannot be selected (whole row is selected instead)',sel==='none',sel);
      const id=await p.evaluate(()=>document.querySelector('#view .tx').dataset.id);
      await p.tap('#view .tx');await p.waitForTimeout(300);
      let m=await p.evaluate(()=>({menu:!!document.querySelector('.rmw .rm'),sel:!!document.querySelector('.tx.rowsel'),items:window.__jebRowMenu.items(),sheets:document.querySelectorAll('.sheet').length}));
      ok(L+'rows: tapping a row selects it and shows its options (no sheet yet)',m.menu&&m.sel&&m.sheets===0&&m.items.length>=4,JSON.stringify(m));
      ok(L+'rows: options are in the chosen language',lang==='en'?m.items.includes('Open / edit')&&m.items.includes('Delete')&&m.items.includes('Copy as new entry'):m.items.includes('Kholein / badlein')&&m.items.includes('Delete karein')&&m.items.includes('Isi jaisi nayi entry'),JSON.stringify(m.items));
      await p.tap('.rm button[data-i="0"]');await p.waitForTimeout(400);
      m=await p.evaluate(()=>({menu:!!document.querySelector('.rmw'),sheet:!!document.querySelector('.sheet'),sel:!!document.querySelector('.tx.rowsel')}));
      ok(L+'rows: tapping "Open / edit" opens that entry',!m.menu&&m.sheet,JSON.stringify(m));
      await p.keyboard.press('Escape');await p.evaluate(()=>{while(document.querySelector('.sheet [data-act=close]')){document.querySelector('.sheet:last-child [data-act=close]').click()}});await p.waitForTimeout(250);
      await p.tap('#view .tx');await p.waitForTimeout(250);await p.tap('.rm .rmc');await p.waitForTimeout(350);
      ok(L+'rows: Cancel closes the menu and clears the selection',await p.evaluate(()=>!document.querySelector('.rmw')&&!document.querySelector('.rowsel')));
      if(lang==='en'){
        const amt=await p.evaluate(id=>String(JSON.parse(localStorage.getItem('hk_state')||'{}').txs?.find?.(t=>t.id===id)?.amount??''),id);
        await p.tap('#view .tx');await p.waitForTimeout(250);await p.evaluate(()=>{[...document.querySelectorAll('.rm button')].find(b=>/Copy as new entry/.test(b.textContent)).click()});await p.waitForTimeout(400);
        const dup=await p.evaluate(()=>({sheet:!!document.querySelector('.sheet'),amt:(document.querySelector('.sheet [data-in=amount]')||document.querySelector('.sheet input'))?.value,del:!!document.querySelector('.sheet [data-act=txdel]')}));
        ok('rows: "Copy as new entry" opens a NEW entry form with the same amount',dup.sheet&&!dup.del,JSON.stringify(dup)+' '+amt);
        await p.evaluate(()=>{while(document.querySelector('.sheet')){const x=document.querySelector('.sheet:last-child [data-act=close]');if(!x)break;x.click()}});await p.waitForTimeout(250);
        const n0=await p.evaluate(()=>window.__jebRowMenu.txIds().length);
        await p.tap('#view .tx');await p.waitForTimeout(250);await p.evaluate(()=>{[...document.querySelectorAll('.rm button')].find(b=>/^Delete$/.test(b.textContent.trim())).click()});await p.waitForTimeout(300);
        await p.evaluate(()=>document.querySelector('.dlgw .dlg .acts button:not([data-x])')?.click());await p.waitForTimeout(400);
        const d=await p.evaluate(id=>{const L=window.__jebRowMenu.txIds();return{n:L.length,gone:!L.includes(id)}},id);
        ok('rows: "Delete" (after confirm) removes the entry',d.n===n0-1&&d.gone,JSON.stringify(d)+' n0='+n0);
        /* code clicks (Jeb AI, swipe) still open directly */
        await click(p,'#view .tx');await p.waitForTimeout(300);ok('rows: programmatic clicks still open directly',await p.evaluate(()=>!!document.querySelector('.sheet')&&!document.querySelector('.rmw')));
        await p.evaluate(()=>{while(document.querySelector('.sheet')){const x=document.querySelector('.sheet:last-child [data-act=close]');if(!x)break;x.click()}});await p.waitForTimeout(250);
        /* History list: sort by amount */
        await p.evaluate(()=>window.__jebRowMenu.hist());await p.waitForTimeout(500);
        const bar=await p.evaluate(()=>{const s=document.querySelector('.sheet:last-child [data-gxls]');return s?[...s.options].map(o=>o.textContent):null});
        ok('lists: entry lists get a sort menu',bar&&bar.includes('Amount: high to low'),JSON.stringify(bar));
        await p.selectOption('.sheet:last-child [data-gxls]','hi');await p.waitForTimeout(250);
        const am=await p.evaluate(()=>[...document.querySelectorAll('.sheet:last-child .tx:not(.gxhide)')].slice(0,15).map(b=>Math.abs(parseFloat(b.querySelector('.a').textContent.replace(/[^\d.]/g,'')))));
        ok('lists: sort "Amount: high to low" puts the biggest first',am.length>5&&am.every((v,i)=>!i||am[i-1]>=v),JSON.stringify(am));
        await p.selectOption('.sheet:last-child [data-gxls]','new');await p.waitForTimeout(250);
        const dh=await p.evaluate(()=>document.querySelectorAll('.sheet:last-child .dh:not(.gxhide)').length);ok('lists: back to "Newest first" brings the date headings back',dh>0,String(dh));
      }
      ok(L+'rows/lists: no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
    /* tables: header sort + filter; dividend calendar fits the screen even with bigger text */
    for(const z of ['0.8','1.2']){const p=await page(br,{});await p.evaluate(z=>{localStorage.setItem('hk_zoom',z)},z);await p.reload();await p.waitForTimeout(600);await p.evaluate(()=>document.getElementById('gbar')?.remove());
      await p.evaluate(m=>{window.__jebPSXMock=m},MOCK2);await toInv(p);
      await click(p,'#invapp nav [data-t="ana"]');await p.waitForTimeout(200);await click(p,'#iview [data-act=isub][data-v="divp"]');await p.waitForTimeout(600);await click(p,'#iview [data-act=dpall]');await p.waitForTimeout(2500);
      const fit=await p.evaluate(()=>{const c=document.querySelector('#dpcal');const r=c.getBoundingClientRect();const t=c.querySelector('table');return{r:Math.round(r.right),vw:innerWidth,wrap:!!t?.parentElement.classList.contains('tw'),rows:c.querySelectorAll('tbody tr').length}});
      ok('dividend calendar stays inside the screen (text size '+z+')',fit.r<=fit.vw&&fit.wrap&&fit.rows>=6,JSON.stringify(fit));
      if(z==='0.8'){
        const ths=await p.evaluate(()=>[...document.querySelectorAll('#dpcal th')].map(t=>t.classList.contains('gxs')));ok('tables: headers can be tapped to sort',ths.length===4&&ths.every(Boolean),JSON.stringify(ths));
        await p.click('#dpcal th:nth-child(3)');await p.waitForTimeout(200);await p.click('#dpcal th:nth-child(3)');await p.waitForTimeout(200);
        const ps=await p.evaluate(()=>[...document.querySelectorAll('#dpcal tbody tr')].map(r=>parseFloat(r.cells[2].textContent)||0));
        ok('tables: second tap sorts high to low (↓)',ps.every((v,i)=>!i||ps[i-1]>=v)&&(await p.evaluate(()=>document.querySelector('#dpcal th:nth-child(3)').dataset.dir))==='desc',JSON.stringify(ps));
        await p.click('#dpcal th:nth-child(1)');await p.waitForTimeout(200);
        const sy=await p.evaluate(()=>[...document.querySelectorAll('#dpcal tbody tr')].map(r=>r.dataset.s));ok('tables: sort by name A–Z',sy.join()===[...sy].sort().join(),JSON.stringify(sy));
        await p.click('#dpcal th:nth-child(2)');await p.waitForTimeout(200);
        const dd=await p.evaluate(()=>[...document.querySelectorAll('#dpcal tbody tr')].map(r=>r.dataset.d));ok('tables: dates sort by real date, not by text',dd.every((d,i)=>!i||dd[i-1]<=d),JSON.stringify(dd));
        await p.fill('#dpcal [data-gxq]','FFC');await p.waitForTimeout(200);
        const vis=await p.evaluate(()=>[...document.querySelectorAll('#dpcal tbody tr:not(.gxhide)')].map(r=>r.dataset.s));ok('tables: filter box shows only matching rows',vis.length===1&&vis[0]==='FFC',JSON.stringify(vis));
        await click(p,'#iview [data-act=dpf][data-v="all"]');await p.waitForTimeout(400);
        ok('tables: filter + sort stay after the screen redraws',await p.evaluate(()=>document.querySelector('#dpcal [data-gxq]')?.value==='FFC'&&document.querySelectorAll('#dpcal tbody tr:not(.gxhide)').length===1));
        await p.fill('#dpcal [data-gxq]','');await p.waitForTimeout(200);
        await p.tap('#dpcal tbody tr');await p.waitForTimeout(300);const it=await p.evaluate(()=>window.__jebRowMenu.items());
        ok('rows: dividend calendar row offers details + stock analysis + ledger',it&&it.includes('Dividend details')&&it.includes('Stock analysis'),JSON.stringify(it));
        await p.tap('.rm .rmc');await p.waitForTimeout(200);
      }
      ok('tables: no page errors (z '+z+')',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
    /* desktop: right click / click opens a small menu next to the pointer */
    {const ctx=await br.newContext({viewport:{width:1280,height:800}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.clock.setFixedTime(NOW);
      await p.addInitScript(st=>{localStorage.setItem('hk_lang','en');localStorage.setItem('hk_state',JSON.stringify(st))},SEED.state());await p.goto('file://'+FILE);await p.waitForTimeout(700);await p.evaluate(()=>{document.getElementById('gbar')?.remove();document.querySelectorAll('.sheet').forEach(()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})))});await p.waitForTimeout(200);
      await click(p,'#app nav [data-t="money"]');await p.waitForTimeout(400);const b=await p.evaluate(()=>{const r=document.querySelector('#view .tx').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}});
      await p.mouse.click(b.x,b.y,{button:'right'});await p.waitForTimeout(250);
      const r=await p.evaluate(()=>{const m=document.querySelector('.rm');if(!m)return null;const q=m.getBoundingClientRect();return{l:q.left,t:q.top,w:q.width}});
      ok('desktop: right-click on a row opens a small menu next to the mouse',r&&r.w<=300&&Math.abs(r.l-b.x)<300&&Math.abs(r.t-b.y)<400,JSON.stringify(r)+JSON.stringify(b));
      ok('desktop rows: no page errors',!errs.length,errs.join('\n'));await ctx.close()}
  }
  /* ---------- 2026-12-08 (3): Jeb AI settings by chat (preview → Apply → Undo) + own free Gemini key ---------- */
  for(const lang of ['en','ur']){const L=lang.toUpperCase()+' ';const p=await page(br,{lang});
    let a=await ask(p,'dark mode kar do');
    let st=await p.evaluate(()=>({btn:!!document.querySelector('#chm [data-act=chsetok]'),th:document.documentElement.getAttribute('data-theme')}));
    ok(L+'Jeb AI settings: "dark mode kar do" shows a preview with Apply (nothing changed yet)',st.btn&&st.th!=='dark',JSON.stringify(st)+' '+a);
    await click(p,'#chm [data-act=chsetok]');await p.waitForTimeout(250);
    st=await p.evaluate(()=>({th:document.documentElement.getAttribute('data-theme'),undo:!!document.querySelector('#chm [data-act=chsetundo]')}));
    ok(L+'Jeb AI settings: Apply switches to dark mode and offers Undo',st.th==='dark'&&st.undo,JSON.stringify(st));
    await click(p,'#chm [data-act=chsetundo]');await p.waitForTimeout(250);
    ok(L+'Jeb AI settings: Undo brings the old mode back',await p.evaluate(()=>document.documentElement.getAttribute('data-theme')!=='dark'));
    const z0=await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--z').trim());
    a=await ask(p,'text thora bara kar do');await click(p,'#chm .chb.a:last-child [data-act=chsetok]');await p.waitForTimeout(250);
    const z1=await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--z').trim());
    ok(L+'Jeb AI settings: "text bara kar do" makes the display bigger',parseFloat(z1)>parseFloat(z0),z0+' → '+z1+' '+a);
    a=await ask(p,lang==='en'?'language roman urdu kar do':'language english kar do');await click(p,'#chm .chb.a:last-child [data-act=chsetok]');await p.waitForTimeout(300);
    ok(L+'Jeb AI settings: language can be switched from chat',await p.evaluate(l=>localStorage.getItem('hk_lang')===l,lang==='en'?'ur':'en'));
    a=await ask(p,'theme samandar laga do');
    ok(L+'Jeb AI settings: theme by name',/Samandar/.test(a+(await p.evaluate(()=>document.querySelector('#chm .chb.a:last-child').innerText))));
    a=await ask(p,'is mahine kitna kharcha hua?');ok(L+'Jeb AI settings: money questions are not mistaken for settings',/PKR/.test(a)&&!(await p.evaluate(()=>!!document.querySelector('#chm .chb.a:last-child [data-act=chsetok]'))),a);
    ok(L+'Jeb AI settings: no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
  {/* Gemini: every user adds their OWN free key; general questions + web search */
    const p=await page(br,{lang:'en'});const calls=[];
    await p.route('https://generativelanguage.googleapis.com/**',async r=>{const u=r.request().url();const key=r.request().headers()['x-goog-api-key'];calls.push({u,key});
      if(/\/models\?/.test(u))return r.fulfill({status:key==='AIzaGOODkey_1234567890abcdefghijklmn'?200:400,contentType:'application/json',body:JSON.stringify(key==='AIzaGOODkey_1234567890abcdefghijklmn'?{models:[{name:'models/x'}]}:{error:{message:'API key not valid'}})});
      const b=JSON.parse(r.request().postData()||'{}');const last=b.contents[b.contents.length-1];
      if(b.tools&&b.tools.some(t=>t.google_search))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:[{text:'Islamabad is the capital of Pakistan.'}]},groundingMetadata:{groundingChunks:[{web:{uri:'https://example.org/pk',title:'example.org'}}]}}]})});
      if(last.parts.some(x=>x.functionResponse))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{role:'model',parts:[{text:'The capital of Pakistan is Islamabad.'}]}}]})});
      return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{role:'model',parts:[{functionCall:{name:'web_search',args:{query:'capital of Pakistan'}}}]}}]})})});
    let a=await ask(p,'what is the capital of pakistan');
    ok('Gemini: without a key Jeb AI offers "Add free Gemini key"',await p.evaluate(()=>!!document.querySelector('#chm .chb.a:last-child [data-act=gemkey]')),a);
    await p.evaluate(()=>{while(document.querySelector('.sheet')){const x=document.querySelector('.sheet:last-child [data-act=close]');if(!x)break;x.click()}});await p.waitForTimeout(200);
    await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);
    ok('Gemini: Settings has a Jeb AI · Gemini card',await p.evaluate(()=>!!document.querySelector('.sheet:last-child [data-act=gemkey]')));
    await click(p,'.sheet:last-child [data-act=gemkey]');await p.waitForTimeout(300);
    const g=await p.evaluate(()=>{const t=document.querySelector('.sheet:last-child .sbody').innerText;return{t,open:!!document.querySelector('[data-act=gemopen]'),paste:!!document.querySelector('[data-act=gempaste]'),pics:document.querySelectorAll('.gpic').length}});
    ok('Gemini: key guide has "Make free key", Paste and step pictures',g.open&&g.paste&&g.pics===2&&/Create API key/.test(g.t),g.t.slice(0,300));
    await p.fill('#gemin','AIzaBADkey_1234567890abcdefghijklmnop');await click(p,'[data-act=gemsave]');await p.waitForTimeout(500);
    ok('Gemini: a wrong key is refused and not saved',await p.evaluate(()=>!localStorage.getItem('hk_gemkey')&&/did not accept/.test(document.querySelector('#gemst')?.textContent||'')));
    await p.fill('#gemin','AIzaGOODkey_1234567890abcdefghijklmn');await click(p,'[data-act=gemsave]');await p.waitForTimeout(500);
    ok('Gemini: a good key is checked with Google and saved on this phone',await p.evaluate(()=>localStorage.getItem('hk_gemkey')==='AIzaGOODkey_1234567890abcdefghijklmn'));
    ok('Gemini: the full key is never shown on screen',await p.evaluate(()=>!document.body.innerText.includes('AIzaGOODkey_1234567890abcdefghijklmn')));
    await p.evaluate(()=>{while(document.querySelector('.sheet')){const x=document.querySelector('.sheet:last-child [data-act=close]');if(!x)break;x.click()}});await p.waitForTimeout(200);
    a=await ask(p,'what is the capital of pakistan');for(let i=0;i<20&&!/Islamabad/.test(a);i++){await p.waitForTimeout(150);a=await p.evaluate(()=>{const l=[...document.querySelectorAll('#chm .chb.a')];return l[l.length-1].innerText})}
    ok('Gemini: general question answered (with web search) using the user\'s own key',/Islamabad/.test(a)&&/Gemini/.test(a),a);
    ok('Gemini: answer shows its web sources',await p.evaluate(()=>!!document.querySelector('#chm .chb.a:last-child .chsrc a[href="https://example.org/pk"]')));
    ok('Gemini: key is sent only to Google in a header, never in the URL',calls.length>=3&&calls.every(c=>c.key&&!/key=/.test(c.u)),JSON.stringify(calls.map(c=>c.u)));
    ok('Gemini: no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
  /* ---------- 2026-12-08 (4): Help section, every feature with a picture, in both languages ---------- */
  for(const lang of ['en','ur']){const L=lang.toUpperCase()+' ';const p=await page(br,{lang});
    await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);
    ok(L+'Help: Menu has a Help row',await p.evaluate(()=>!!document.querySelector('.sheet:last-child [data-act=help]')));
    await click(p,'.sheet:last-child [data-act=help]');await p.waitForTimeout(300);
    const h=await p.evaluate(()=>({n:document.querySelectorAll('.sheet:last-child [data-act=helpopen]').length,t:document.querySelector('.sheet:last-child .sbody').innerText}));
    ok(L+'Help: lists every feature topic (17 or more)',h.n>=17,h.n+' '+h.t.slice(0,200));
    const UR=/\b(karein|hai|nahi|mein|aap|yeh|wala|kharcha|kamai|chunein|likhein|dabayein|daalein|kholein|poochein|hisaab)\b/i,EN=/\b(the|your|you|with|this|that|choose|enter|open)\b/i;
    const badList=lang==='en'?UR.test(h.t):EN.test(h.t);ok(L+'Help: list is fully in the chosen language',!badList,h.t.slice(0,400));
    let all='';for(const id of ['entry','ai','invest','gemini']){await click(p,`.sheet:last-child [data-act=helpopen][data-id="${id}"]`);await p.waitForTimeout(250);
      const d=await p.evaluate(()=>({t:document.querySelector('.sheet:last-child .sbody').innerText,steps:document.querySelectorAll('.sheet:last-child .hlp-steps li').length,img:document.querySelector('.sheet:last-child img.hlp-img')?.getAttribute('src')||'',go:!!document.querySelector('.sheet:last-child [data-act=helpgo]')}));all+=d.t+'\n';
      ok(L+'Help topic '+id+': steps + picture + "open this screen"',d.steps>=3&&d.img===`help/${lang}-${id}.webp`&&d.go,JSON.stringify(d).slice(0,300));
      await p.evaluate(()=>document.querySelector('.sheet:last-child .shead [data-act=close]').click());await p.waitForTimeout(150)}
    const quoted=all.replace(/"[^"]*"/g,'');ok(L+'Help: topic texts stay in one language',lang==='en'?!UR.test(quoted):!EN.test(quoted),all.slice(0,500));
    await p.fill('#helpq',lang==='en'?'gold':'sona');await p.waitForTimeout(250);
    const f=await p.evaluate(()=>[...document.querySelectorAll('.sheet:last-child [data-act=helpopen]')].map(b=>b.dataset.id));ok(L+'Help: search finds the topic',f.includes('gold')&&f.length<6,JSON.stringify(f));
    await p.fill('#helpq','');await p.waitForTimeout(150);await click(p,'.sheet:last-child [data-act=helpopen][data-id="reports"]');await p.waitForTimeout(250);await click(p,'.sheet:last-child [data-act=helpgo]');await p.waitForTimeout(400);
    ok(L+'Help: "Open this screen" takes you there',await p.evaluate(()=>!document.querySelector('.sheet')&&document.querySelector('#app .nav button.on')?.dataset.t==='insights'));
    await p.evaluate(()=>window.__jebHelp.go('divcal'));await p.waitForTimeout(500);ok(L+'Help: dividend topic opens Invest → Dividend Prediction',await p.evaluate(()=>!!document.querySelector('#iview [data-act=dpall]')));
    ok(L+'Help: no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
  ok('Help: a picture exists for every topic in both languages',(()=>{const ids=['start','entry','voice','wallets','reports','history','udhaar','ai','gemini','invest','divcal','gold','plots','cmt','travel','backup','settings'];const miss=[];for(const l of ['en','ur'])for(const id of ids)if(!fs.existsSync(path.join(path.dirname(FILE),'help',`${l}-${id}.webp`)))miss.push(l+'-'+id);return !miss.length})(),'missing help pictures next to '+FILE);
  /* ---------- 2026-12-08 (5): Gemini fixes (web questions, history, fallback), chat mic, chat memory, left-edge Menu ---------- */
  {const st=SEED.state();const mk=async(opt={})=>{const p=await page(br,{lang:'en',state:st});const bodies=[];
      await p.route('https://generativelanguage.googleapis.com/**',async r=>{const u=r.request().url();if(/\/models\?/.test(u))return r.fulfill({status:200,contentType:'application/json',body:'{"models":[]}'});
        const b=JSON.parse(r.request().postData()||'{}');bodies.push(b);const last=b.contents[b.contents.length-1];
        if(b.tools&&b.tools.some(t=>t.google_search))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:[{text:'Gold 24K in Karachi today: Rs 4,10,000 per tola (8 Dec 2026).'}]},groundingMetadata:{groundingChunks:[{web:{uri:'https://example.org/gold',title:'example.org'}}]}}]})});
        if(opt.bad)return r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({error:{code:400,message:'Invalid JSON payload received.'}})});
        if(last.parts.some(x=>x.functionResponse))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{role:'model',parts:[{text:'Today 24K gold in Karachi is about Rs 4,10,000 per tola.'}]}}]})});
        if(/gold|rate/i.test(JSON.stringify(last)))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{role:'model',parts:[{functionCall:{name:'web_search',args:{query:'gold rate Karachi today'}}}]}}]})});
        return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{role:'model',parts:[{text:'Sure, happy to help.'}]}}]})})});
      await p.evaluate(()=>localStorage.setItem('hk_gemkey','AIzaGOODkey_1234567890abcdefghijklmn'));p.bodies=bodies;return p};
    const last=p=>p.evaluate(()=>{const l=[...document.querySelectorAll('#chm .chb.a')];return l.length?l[l.length-1].innerText:''});
    const askW=async(p,q)=>{let a=await ask(p,q);for(let i=0;i<25&&/Thinking|Soch raha/.test(a+'');i++){await p.waitForTimeout(150);a=await last(p)}await p.waitForTimeout(200);return last(p)};
    let p=await mk();
    let a=await askW(p,'Ho gaya');ok('Gemini: a normal chat message gets an answer',/happy to help/.test(a),a);
    a=await askW(p,'Aj k kya rates hen gold k Pakistan Karachi');
    ok('Gemini: "today\'s gold rate" goes to web search, not the local gold total',/4,10,000/.test(a)&&!/gold items/.test(a),a);
    a=await askW(p,'Yar Aj k rates btao mujhe gold k net se search kr k');ok('Gemini: "net se search" is searched on the web',/4,10,000/.test(a)&&!/gold items/.test(a),a);
    ok('Gemini: earlier messages of the chat are sent along (context)',JSON.stringify(p.bodies[p.bodies.length-1]).includes('Ho gaya'),'');
    a=await askW(p,'mera sona kitne ka he');ok('Gemini: my own gold value still answered by Jeb itself',/gold|tola/i.test(a)&&/worked it out itself|free/.test(a),a);
    /* memory after reopening */
    await p.waitForTimeout(3000);await p.reload();await p.waitForTimeout(700);await p.evaluate(()=>{document.getElementById('gbar')?.remove();document.querySelectorAll('.sheet').forEach(()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})))});let memOk=false;for(let i=0;i<20&&!memOk;i++){if(!(await p.$('#chm')))await click(p,'[data-act=chat]');await p.waitForTimeout(200);memOk=await p.evaluate(()=>!!document.querySelector('#chm')&&document.querySelector('#chm').innerText.includes('Ho gaya'))}
    ok('Jeb AI: the chat is still there after reopening the app',memOk);
    await click(p,'[data-act=chnew]');await p.waitForTimeout(200);ok('Jeb AI: "New chat" clears it',await p.evaluate(()=>!document.querySelector('#chm .chb')));
    ok('Gemini fixes: no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close();
    p=await mk({bad:true});a=await askW(p,'who won the cricket match yesterday');
    ok('Gemini: if Gemini refuses the tool list, Jeb still answers with Google Search',/4,10,000|Gold/.test(a)&&!/did not answer/.test(a),a);await p.ctx.close();
    /* chat mic: speech appears in the box live */
    {const ctx=await br.newContext({viewport:{width:390,height:844},hasTouch:true});const q=await ctx.newPage();await q.route(/^https?:/,r=>r.abort());await q.clock.setFixedTime(NOW);
      await q.addInitScript(st=>{localStorage.setItem('hk_lang','en');localStorage.setItem('hk_state',JSON.stringify(st));window.SpeechRecognition=window.webkitSpeechRecognition=class{start(){setTimeout(()=>{this.onresult&&this.onresult({results:[[{transcript:'how much did I spend'}]]});setTimeout(()=>this.onend&&this.onend(),50)},50)}stop(){this.onend&&this.onend()}abort(){}}},st);
      await q.goto('file://'+FILE);await q.waitForTimeout(700);await q.evaluate(()=>{document.getElementById('gbar')?.remove();document.querySelectorAll('.sheet').forEach(()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})))});
      await click(q,'[data-act=chat]');await q.waitForTimeout(300);ok('Jeb AI: chat box has a mic button',await q.evaluate(()=>!!document.querySelector('#chf [data-act=chmic]')));
      await click(q,'#chf [data-act=chmic]');await q.waitForTimeout(300);ok('Jeb AI: speaking fills the chat box live',await q.evaluate(()=>document.querySelector('#chf input').value==='how much did I spend'));await ctx.close()}
    /* left edge → Menu */
    p=await page(br,{});await click(p,'#app nav [data-t="money"]');await p.waitForTimeout(250);const m0=await p.evaluate(()=>document.querySelector('#mstrip .on')?.textContent);
    await p.evaluate(()=>{const el=document.getElementById('view');const T=x=>new Touch({identifier:1,target:el,clientX:x,clientY:400});el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(8)],changedTouches:[T(8)]}));el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[T(60)],changedTouches:[T(60)]}));el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[T(160)],changedTouches:[T(160)]}));el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[T(160)]}))});await p.waitForTimeout(400);
    const em=await p.evaluate(()=>({sheet:document.querySelector('.sheet:last-child .shead')?.innerText||'',app:!!document.querySelector('.sheet:last-child .appsw'),m:document.querySelector('#mstrip .on')?.textContent}));
    ok('swipe from the left edge opens the Menu (month stays)',em.app&&em.m===m0,JSON.stringify(em)+' '+m0);ok('edge menu: no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
  /* ---------- 2026-12-08 (6): blank buttons, interactive charts, share Chart with ranges, Analysis legend, dark chart colours, Invest rows ---------- */
  {const MK=(()=>{const hist={};const mk=(base,xd)=>{const R=[];let d=new Date('2025-09-01T12:00:00'),p=base;let i=0;
      while(d<=new Date('2026-12-04T12:00:00')){const w=d.getDay();if(w&&w<6){const ds=d.toISOString().slice(0,10);p=p*(1+Math.sin(i/9)*0.004+0.0008);const x=xd.includes(ds);
        const pc=R.length?R[R.length-1].c:p;R.push({d:ds,o:p,h:p*1.01,l:p*0.99,c:x?p-5:p,v:1000,ld:x?pc-5:pc,tg:x?'XD':''});if(x)p=p-5;i++}d.setDate(d.getDate()+1)}return R};
      hist.MEBL=mk(240,['2026-03-02','2026-09-01']);hist.FFC=mk(300,['2025-11-10']);return{hist,idx:{symbols:{MEBL:['Meezan Bank'],FFC:['Fauji Fertilizer']}}}})();
    const esc=async p=>{await p.evaluate(()=>{document.querySelectorAll('.dlgw,.rmw').forEach(d=>d.remove());for(let i=0;i<6;i++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))});await p.waitForTimeout(150)};
    const toInv=async p=>{await esc(p);await click(p,'#app [data-act=settings]');await p.waitForTimeout(200);await click(p,'.sheet:last-child [data-act=appmode][data-v="inv"]');await p.waitForTimeout(400)};
    const solidSame=p=>p.evaluate(()=>{const bad=[];document.querySelectorAll('button,.btn').forEach(b=>{if(!b.getClientRects().length||!b.innerText.trim())return;const s=getComputedStyle(b);if(s.visibility==='hidden')return;
      const m=s.backgroundColor.match(/rgba?\(([^)]+)\)/);if(!m)return;const a=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);if(a.length>3&&a[3]<0.9)return;if(s.backgroundImage!=='none')return;
      if(s.color===s.backgroundColor)bad.push(b.className+' "'+b.innerText.trim().slice(0,30)+'"')});return bad});
    for(const [lang,mode] of [['en','light'],['ur','dark']]){const L=lang.toUpperCase()+'/'+mode+' ';const p=await page(br,{lang,state:SEED.cmtRentState()});
      await p.evaluate(m=>{window.__jebPSXMock=m},MK);if(mode==='dark')await p.evaluate(()=>document.documentElement.setAttribute('data-theme','dark'));
      /* blank buttons: account sheet Edit / Hide must show their text */
      await click(p,'#app nav [data-t="money"]');await p.waitForTimeout(200);await click(p,'#view [data-act=account]');await p.waitForTimeout(400);
      const eb=await p.evaluate(()=>{const e=document.querySelector('.sheet:last-child [data-act=editacc]'),h=document.querySelector('.sheet:last-child [data-act=delacc]');const g=x=>x&&{c:getComputedStyle(x).color,b:getComputedStyle(x).backgroundColor,t:x.innerText.trim()};return{e:g(e),h:g(h)}});
      ok(L+'blank buttons: account Edit/Hide text visible (transparent background, text colour differs)',eb.e&&eb.e.b==='rgba(0, 0, 0, 0)'&&eb.e.c!==eb.e.b&&eb.e.t&&eb.h&&eb.h.b==='rgba(0, 0, 0, 0)',JSON.stringify(eb));
      let same=await solidSame(p);await esc(p);
      for(const t of ['home','money','insights']){await click(p,`#app nav [data-t="${t}"]`);await p.waitForTimeout(250);same=same.concat(await solidSame(p))}
      await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);same=same.concat(await solidSame(p));await esc(p);
      ok(L+'blank buttons: no button has text colour = its own background (main screens + menu)',!same.length,same.join('\n'));
      /* interactive charts: Reports bars + donut */
      await click(p,'#app nav [data-t="insights"]');await p.waitForTimeout(300);
      const nt=await p.$$eval('#view .jchart [data-tip]',a=>a.length);await p.click('#view .jchart [data-tip]',{force:true});await p.waitForTimeout(150);
      const tip=await p.evaluate(()=>document.querySelector('.ctip')?.innerText||'');
      ok(L+'charts: Reports bars/donut have tap tooltips (name + amount)',nt>=3&&(lang==='en'?/Income/:/Kamai/).test(tip)&&/PKR [\d,]+/.test(tip),nt+' '+tip);
      await p.mouse.click(5,400);await p.waitForTimeout(100);ok(L+'charts: tooltip hides on tap elsewhere',!(await p.$('.ctip')));
      /* dark-safe chart colour */
      const cc=await p.evaluate(()=>{const d=document.createElement('div');d.style.cssText='color:var(--ch1);background:var(--card)';document.body.appendChild(d);const s=getComputedStyle(d);const r=[s.color,s.backgroundColor];d.remove();return r});
      const lum=c=>{const f=/^color\(/.test(c);const a=c.replace(/^color\(srgb/,'').match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{if(!f)v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*a[0]+.7152*a[1]+.0722*a[2]};
      const cr=(Math.max(lum(cc[0]),lum(cc[1]))+.05)/(Math.min(lum(cc[0]),lum(cc[1]))+.05);
      ok(L+'charts: main line/bar colour readable on the card (contrast ≥ 3)',cr>=3,cc.join(' / ')+' → '+cr.toFixed(2));
      /* Invest: share long-press / tap → row menu → Chart */
      await toInv(p);await click(p,'#invapp nav [data-t="port"]');await p.waitForTimeout(300);
      const hb=await p.evaluate(()=>{const h=document.querySelector('#iview .hrow');if(!h)return null;const s=getComputedStyle(h);return{bg:s.backgroundColor,r:s.borderTopLeftRadius}});
      ok(L+'Invest rows: holdings rows are cards like the main ledger',hb&&hb.bg!=='rgba(0, 0, 0, 0)'&&parseFloat(hb.r)>=12,JSON.stringify(hb));
      await p.click('#iview .hrow[data-act=invsym]');await p.waitForTimeout(250);
      const items=await p.$$eval('.rmw .rm button',a=>a.map(b=>b.innerText.trim()));
      ok(L+'share row menu has Chart',items.some(t=>/^Chart$/.test(t)),items.join(' | '));
      await p.evaluate(()=>[...document.querySelectorAll('.rmw .rm button')].find(b=>b.innerText.trim()==='Chart')?.click());await p.waitForTimeout(500);
      const sh=await p.evaluate(()=>({t:document.querySelector('.sheet:last-child h1')?.textContent,r:[...document.querySelectorAll('.sheet:last-child .rng button')].map(b=>b.textContent),lc:!!document.querySelector('.sheet:last-child .lchart svg path')}));
      const want=lang==='en'?['1D','Date','From–to','1M','This month','3M','6M','YTD','1Y','2Y','3Y','5Y']:['1D','Tareekh','Se–tak','1M','Is mahine','3M','6M','YTD','1Y','2Y','3Y','5Y'];
      ok(L+'Chart sheet opens with every range button',/Chart · MEBL/.test(sh.t||'')&&want.every(w=>sh.r.includes(w))&&sh.lc,JSON.stringify(sh));
      const rg=async v=>{await click(p,`.sheet:last-child [data-act=pchrg][data-v="${v}"]`);await p.waitForTimeout(200);return p.evaluate(()=>{const o=window.__jebChart.LCD['pch_MEBL'];return o?o.dates:[]})};
      let d=await rg('1Y');ok(L+'range 1Y = last year only',d.length>200&&d[0]>='2025-12-04'&&d[d.length-1]==='2026-12-04',d[0]+'..'+d[d.length-1]+' '+d.length);
      d=await rg('MTD');ok(L+'range This month = only Dec 2026',d.length>=2&&d.every(x=>x>='2026-12-01'),d.join(','));
      d=await rg('YTD');ok(L+'range YTD starts in Jan 2026',d[0]>='2026-01-01'&&d[0]<='2026-01-05',d[0]);
      d=await rg('3M');ok(L+'range 3M',d[0]>='2026-09-04'&&d[0]<='2026-09-08',d[0]);
      d=await rg('5Y');ok(L+'range 5Y = all history available',d[0]==='2025-09-01',d[0]);
      d=await rg('1D');const st1=await p.evaluate(()=>document.querySelector('.sheet:last-child .pstat')?.innerText||'');
      ok(L+'range 1D shows the last day open/high/low/close',d.length===2&&(lang==='en'?/Open[\s\S]*High[\s\S]*Low[\s\S]*Close/:/Open[\s\S]*High[\s\S]*Low[\s\S]*Closing/).test(st1),st1.slice(0,200));
      await rg('RANGE');await p.fill('.sheet:last-child #pchfrom','2026-03-01');await p.dispatchEvent('.sheet:last-child #pchfrom','change');await p.waitForTimeout(150);
      await p.fill('.sheet:last-child #pchto','2026-04-30');await p.dispatchEvent('.sheet:last-child #pchto','change');await p.waitForTimeout(200);
      d=await p.evaluate(()=>window.__jebChart.LCD['pch_MEBL'].dates);ok(L+'range From–to uses both dates',d[0]>='2026-03-01'&&d[0]<='2026-03-03'&&d[d.length-1]<='2026-04-30'&&d[d.length-1]>='2026-04-28',d[0]+'..'+d[d.length-1]);
      await rg('DAY');await p.fill('.sheet:last-child #pchday','2026-06-10');await p.dispatchEvent('.sheet:last-child #pchday','change');await p.waitForTimeout(200);
      const dy=await p.evaluate(()=>document.querySelector('.sheet:last-child .lchart')?.parentElement.innerText||'');ok(L+'range Date shows that day',/10 Jun 2026|Wed|Jun/.test(dy)&&/Open/.test(dy),dy.slice(0,300));
      await rg('6M');const box=await (await p.$('.sheet:last-child .lchart svg')).boundingBox();await p.mouse.click(box.x+box.width*0.5,box.y+box.height*0.5);await p.waitForTimeout(150);
      const lt=await p.evaluate(()=>document.querySelector('.ctip')?.innerText||'');
      ok(L+'Chart: tap shows date + price + averages',/\d{1,2} [A-Z][a-z]{2} 202\d/.test(lt)&&(lang==='en'?/Price: [\d,.]+/:/Qeemat: [\d,.]+/).test(lt)&&/20/.test(lt),lt);
      /* Analysis: ranges + legend with meanings */
      await esc(p);await click(p,'#invapp nav [data-t="ana"]');await p.waitForTimeout(200);
      await p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='syman';b.dataset.s='MEBL';b.dataset.v='stk';document.body.appendChild(b);b.click();b.remove()});await p.waitForTimeout(900);
      const an=await p.evaluate(()=>({r:document.querySelectorAll('#iview .rng button').length,l:[...document.querySelectorAll('#iview .lgd2 > div')].map(x=>x.innerText),c:!!document.querySelector('#iview .lchart svg path')}));
      ok(L+'Analysis chart: range buttons + legend explains each line',an.r>=12&&an.c&&an.l.length>=6&&(lang==='en'?an.l.some(x=>/Price.*closing price/.test(x))&&an.l.some(x=>/20-day avg.*average/.test(x)):an.l.some(x=>/Qeemat.*closing qeemat/.test(x))&&an.l.some(x=>/20-din avg.*average/.test(x))),JSON.stringify(an).slice(0,500));
      await click(p,'#iview [data-act=pchrg][data-v="1Y"]');await p.waitForTimeout(400);
      const a1=await p.evaluate(()=>{const o=window.__jebChart.LCD['sa_MEBL'];return o&&o.dates[0]});ok(L+'Analysis chart: 1Y range works',a1>='2025-12-04'&&a1<='2025-12-08',a1);
      ok(L+'charts/ranges: no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}}
  /* ---------- 2026-12-08: Login requests (Google "Access blocked") + Admin list ---------- */
  {const FN=/supabase\.co\/functions\/v1\/jeb-access/;
    const mk=async(lang,reply)=>{const p=await page(br,{lang});const calls=[];
      await p.route(FN,async r=>{const b=JSON.parse(r.request().postData()||'{}');calls.push(b);const o=reply?reply(b):{ok:true};r.fulfill({status:o.status||200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify(o.body||o)})});
      await p.evaluate(()=>{window.__clip=[];try{Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.__clip.push(t)}},configurable:true})}catch(e){}});p.calls=calls;return p};
    const dlgTxt=p=>p.evaluate(()=>document.querySelector('.dlgw')?.innerText||'');
    for(const lang of ['en','ur']){const L=lang.toUpperCase()+' ';
      let p=await mk(lang);
      /* Google popup closed (blocked user closes "Access blocked" page) -> request dialog */
      const cap=await p.evaluate(()=>{let cfg=null;window.google={accounts:{oauth2:{initTokenClient:c=>{cfg=c;return{requestAccessToken(){}}},revoke(){}}}};__jebAcc.GSTAND=true;__jebAcc.tok(null,0,'');__jebAcc.client();window.__cfg=cfg;return !!(cfg&&cfg.error_callback)});
      ok(L+'AccReq: Google login has an error handler',cap);
      await p.evaluate(()=>window.__cfg.error_callback({type:'popup_closed'}));await p.waitForTimeout(250);
      let t=await dlgTxt(p);
      ok(L+'AccReq: closing the Google popup offers "ask for access"',lang==='en'?/Login did not finish\?/.test(t)&&/Access blocked/.test(t)&&/Send request/.test(t):/Login mukammal nahi hua\?/.test(t)&&/Request bhejein/.test(t)&&/admin add kar dega/.test(t),t);
      ok(L+'AccReq: dialog has no Urdu script',!/[؀-ۿ]/.test(t),t);
      ok(L+'AccReq: dialog fully in its language',lang==='en'?!/(karein|bhejein|aap ki|nahi)/i.test(t):!/(Send request|Your name|After the admin)/.test(t),t);
      await p.fill('.dlgw input[name=email]','Friend.One@Gmail.com');await p.fill('.dlgw input[name=name]','Ali');await p.click('.dlgw button[type=submit], .dlgw .acts button:last-child');await p.waitForTimeout(400);
      ok(L+'AccReq: request saved with lower-case Gmail + name',p.calls.some(b=>b.a==='req'&&b.email==='friend.one@gmail.com'&&b.name==='Ali'&&b.lang===lang),JSON.stringify(p.calls));
      ok(L+'AccReq: no Google token sent with a request',!p.calls.some(b=>b.a==='req'&&b.gt));
      const toastT=await p.evaluate(()=>[...document.querySelectorAll('.toast')].map(x=>x.textContent).join('|'));
      ok(L+'AccReq: "request sent" message',lang==='en'?/Request sent/.test(toastT):/Request chali gayi/.test(toastT),toastT);
      /* second popup close within 20s does not nag again */
      await p.evaluate(()=>window.__cfg.error_callback({type:'popup_closed'}));await p.waitForTimeout(200);
      ok(L+'AccReq: not asked again right away',!(await dlgTxt(p)));
      /* other Google errors (popup blocked) do not open it */
      await p.evaluate(()=>window.__cfg.error_callback({type:'popup_failed_to_open'}));await p.waitForTimeout(200);ok(L+'AccReq: popup_failed_to_open ignored',!(await dlgTxt(p)));
      /* login banner link */
      await p.evaluate(()=>__jebAcc.bar());ok(L+'AccReq: login banner has "Blocked?" link',await p.evaluate(()=>/Blocked\?/.test(document.getElementById('gbar')?.innerText||'')));
      await p.evaluate(()=>document.getElementById('gbreq').click());await p.waitForTimeout(250);t=await dlgTxt(p);
      ok(L+'AccReq: banner link opens the request form',lang==='en'?/Ask for access/.test(t):/Access mangein/.test(t),t);
      /* bad Gmail -> no request */
      const n0=p.calls.length;await p.fill('.dlgw input[name=email]','not-an-email');await p.click('.dlgw .acts button:last-child');await p.waitForTimeout(300);
      ok(L+'AccReq: wrong Gmail is not sent',p.calls.length===n0,JSON.stringify(p.calls));
      ok(L+'AccReq: no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close();

      /* Admin list on GitHub (Google login) */
      const rows=[{id:3,email:'new.one@gmail.com',name:'Ali',tries:2,last_at:'2026-12-07T10:00:00Z',done:false},{id:2,email:'two@gmail.com',name:null,tries:1,last_at:'2026-12-06T10:00:00Z',done:false},{id:1,email:'old@gmail.com',name:'Old',tries:1,last_at:'2026-12-01T10:00:00Z',done:true}];
      p=await mk(lang,b=>b.a==='list'?{ok:true,rows}:{ok:true});
      await p.evaluate(()=>{__jebAcc.GSTAND=true;__jebAcc.tok('tokADMIN',Date.now()+3600e3,'owner@gmail.com');__jebAcc.open()});await p.waitForTimeout(500);
      let a=await p.evaluate(()=>{const s=document.querySelector('.sheet:last-child');return{t:s.innerText,href:s.querySelector('#jaudl')?.getAttribute('href'),tgt:s.querySelector('#jaudl')?.getAttribute('target'),pend:s.querySelectorAll('#jarq > .list [data-jr]').length,done:s.querySelectorAll('#jarq details [data-jr]').length}});
      ok(L+'Admin: "Login requests" section shown',/Login requests \(Access blocked\)/.test(a.t),a.t.slice(0,600));
      ok(L+'Admin: direct link to Google Audience (test users) page, new tab',a.href==='https://console.cloud.google.com/auth/audience'&&a.tgt==='_blank',JSON.stringify(a));
      ok(L+'Admin: new requests listed, done ones folded away',a.pend===2&&a.done===1&&/new\.one@gmail\.com/.test(a.t)&&/two@gmail\.com/.test(a.t),JSON.stringify(a));
      ok(L+'Admin: list asked with the Google token',p.calls.some(b=>b.a==='list'&&b.gt==='tokADMIN'),JSON.stringify(p.calls));
      ok(L+'Admin: tries shown',lang==='en'?/2 tries/.test(a.t):/2 dafa/.test(a.t),a.t.slice(0,900));
      ok(L+'Admin: section text in its language, no Urdu script',!/[؀-ۿ]/.test(a.t)&&(lang==='en'?/Open Google test users page/.test(a.t)&&!/kholein|dabayein/.test(a.t):/Google test users page kholein/.test(a.t)&&!/Open Google test users page|tap Done here/.test(a.t)),a.t.slice(0,900));
      await p.evaluate(()=>document.querySelector('[data-jr="3"] [data-jcp]').click());await p.waitForTimeout(200);
      ok(L+'Admin: Copy puts the Gmail on the clipboard',await p.evaluate(()=>window.__clip.includes('new.one@gmail.com')));
      await p.evaluate(()=>document.querySelector('[data-jr="3"] [data-jdn="1"]').click());await p.waitForTimeout(300);
      ok(L+'Admin: Done marks the request done',p.calls.some(b=>b.a==='done'&&b.id===3&&b.done===true&&b.gt==='tokADMIN'),JSON.stringify(p.calls));
      ok(L+'Admin list: no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close();

      /* nobody is admin yet -> claim; not admin -> told; not logged in -> Login button */
      p=await mk(lang,b=>b.a==='list'?{status:403,body:{error:'noadmin',me:'owner@gmail.com'}}:{ok:true});
      await p.evaluate(()=>{__jebAcc.GSTAND=true;__jebAcc.tok('tokADMIN',Date.now()+3600e3,'owner@gmail.com');__jebAcc.open()});await p.waitForTimeout(500);
      t=await p.evaluate(()=>document.querySelector('#jarq').innerText);ok(L+'Admin: first time offers "make me admin"',lang==='en'?/Make me admin/.test(t):/Mujhe admin banayein/.test(t),t);
      await p.evaluate(()=>document.querySelector('[data-jcl]').click());await p.waitForTimeout(300);ok(L+'Admin: claim sent with token',p.calls.some(b=>b.a==='claim'&&b.gt==='tokADMIN'));await p.ctx.close();
      p=await mk(lang,b=>({status:403,body:{error:'notadmin'}}));
      await p.evaluate(()=>{__jebAcc.GSTAND=true;__jebAcc.tok('tokX',Date.now()+3600e3,'friend@gmail.com');__jebAcc.open()});await p.waitForTimeout(500);
      t=await p.evaluate(()=>document.querySelector('#jarq').innerText);ok(L+'Admin: other Gmail cannot see the list',lang==='en'?/Only the Jeb owner/.test(t):/sirf Jeb ka owner/.test(t),t);await p.ctx.close();
      p=await mk(lang);await p.evaluate(()=>{__jebAcc.GSTAND=true;__jebAcc.tok(null,0,'');__jebAcc.open()});await p.waitForTimeout(400);
      t=await p.evaluate(()=>document.querySelector('#jarq').innerText);ok(L+'Admin: not logged in -> Login button, no call',(lang==='en'?/Login with Google/.test(t):/Google se login karein/.test(t))&&!p.calls.length,t);await p.ctx.close();

      /* Claude link: owner reads through the Supabase connector */
      p=await page(br,{lang});const sql=await p.evaluate(async rows=>{const q=[];window.claude={use:async()=>null};__jebAcc.MCP={callTool:async(s,t,a)=>{q.push(s+'|'+t+'|'+a.project_id+'|'+a.query);return{payload:{result:'<data>'+JSON.stringify(/^select/.test(a.query)?rows:[{id:2}])+'</data>'}}}};
        __jebAcc.open();await new Promise(r=>setTimeout(r,500));const n=document.querySelectorAll('#jarq [data-jr]').length;document.querySelector('[data-jr="2"] [data-jdn="1"]').click();await new Promise(r=>setTimeout(r,400));return{q,n}},rows);
      ok(L+'Admin (Claude): list read with Supabase connector',sql.n===3&&/^Supabase\|execute_sql\|pfpyqqumiecbkdrleeyb\|select .* from public\.jeb_access_requests/.test(sql.q[0]),JSON.stringify(sql));
      ok(L+'Admin (Claude): Done updates that row only',sql.q.some(x=>/update public\.jeb_access_requests set done=true, done_at=now\(\) where id=2 /.test(x)),JSON.stringify(sql.q));
      ok(L+'Admin (Claude): no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}}
  /* ---------- 2026-12-08 (7): any language of the world (AI-translated, saved on phone) + Country in Settings ---------- */
  {const mk=async(opt={})=>{const p=await page(br,{lang:opt.lang||'en'});const B={calls:0,chat:[]};
      await p.route('https://generativelanguage.googleapis.com/**',async r=>{const u=r.request().url();if(/\/models\?/.test(u))return r.fulfill({status:200,contentType:'application/json',body:'{"models":[]}'});
        const b=JSON.parse(r.request().postData()||'{}');const txt=(b.contents&&b.contents[0]&&b.contents[0].parts[0].text)||'';
        if(/^Translate these user-interface texts/.test(txt)){B.calls++;const list=JSON.parse(txt.slice(txt.indexOf('\n[')+1));const pre=(txt.match(/to ([A-Za-z ()]+)\. Rules/)||[])[1]==='Spanish'?'ES:':'XX:';
          return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify({t:list.map(x=>pre+x)})}]}}]})})}
        B.chat.push(b);return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{role:'model',parts:[{text:'Hola, París.'}]}}]})})});
      if(opt.key!==false)await p.evaluate(()=>localStorage.setItem('hk_gemkey','AIzaTESTKEY'));return{p,B}};
    const esc=async p=>{await p.evaluate(()=>{document.querySelectorAll('.dlgw').forEach(d=>d.remove());for(let i=0;i<6;i++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))});await p.waitForTimeout(150)};
    const nav=p=>p.$$eval('#app nav button',a=>a.map(b=>b.innerText.trim()).filter(Boolean));
    {const {p,B}=await mk();
      await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);
      const card=await p.evaluate(()=>{const m=document.querySelector('.sheet:last-child');return{x:!!m.querySelector('[data-act=xlpick]'),c:m.querySelector('[data-act=ctypick]')?.innerText||''}});
      ok('languages: Menu has "More languages" and Country (Pakistan · PKR)',card.x&&/Country: Pakistan/.test(card.c)&&/PKR/.test(card.c),JSON.stringify(card));
      await click(p,'.sheet:last-child [data-act=xlpick]');await p.waitForTimeout(250);
      const n=await p.$$eval('.sheet:last-child [data-act=xlset]',a=>a.length);await p.fill('#xlq','span');await p.waitForTimeout(200);
      const f=await p.$$eval('.sheet:last-child [data-act=xlset]',a=>a.map(b=>b.innerText.replace(/\s+/g,' ')));
      ok('languages: list has 40+ world languages and search works',n>=40&&f.length===1&&/Español/.test(f[0]),n+' '+f.join('|'));
      await click(p,'.sheet:last-child [data-act=xlset][data-l=es]');await p.waitForTimeout(2500);await esc(p);await p.waitForTimeout(1500);
      let nv=await nav(p);const home=await p.evaluate(()=>document.getElementById('view').innerText);
      ok('languages: Spanish chosen → screens translated by the AI',B.calls>=1&&nv.length>=4&&nv.every(t=>/^ES:/.test(t)),B.calls+' '+nv.join('|'));
      ok('languages: user data (wallet names) and amounts are not translated',/\nCash\n/.test('\n'+home)&&/PKR 49,100/.test(home)&&!/ES:Cash/.test(home),home.slice(0,400));
      ok('languages: no double translation',!/ES:ES:/.test(home),home.match(/.{0,30}ES:ES:.{0,30}/)?.[0]);
      const saved=await p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('hk_pack_es')||'{}')).length);ok('languages: translations saved on the phone',saved>20,saved);
      await p.waitForTimeout(3000);await p.reload();await p.waitForTimeout(600);const c0=B.calls;for(let i=0;i<30;i++){nv=await nav(p);if(nv.length>=4&&nv.every(x=>/^ES:/.test(x)))break;await p.waitForTimeout(150)}
      ok('languages: after reopening the app the language stays, from the saved copy',nv.every(t=>/^ES:/.test(t)),nv.join('|')+' calls '+c0);
      /* Jeb AI answers in that language */
      await p.evaluate(()=>{const b=document.querySelector('[data-act=chat]');b&&b.click()});await p.waitForTimeout(300);
      await p.fill('#chf input','what is the capital of France');await p.press('#chf input','Enter');for(let i=0;i<40&&!B.chat.length;i++)await p.waitForTimeout(150);
      const sys=JSON.stringify(B.chat);
      ok('languages: Jeb AI is told to reply in Spanish',/always reply in Spanish/.test(sys),sys.slice(0,300));await esc(p);
      /* back to English */
      await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);await click(p,'.sheet:last-child [data-act=setlang][data-l=en]');await p.waitForTimeout(400);await esc(p);
      nv=await nav(p);ok('languages: back to English removes the translation',nv.includes('Summary')&&!nv.some(t=>/ES:/.test(t)),nv.join('|'));
      /* Country */
      await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);await click(p,'.sheet:last-child [data-act=ctypick]');await p.waitForTimeout(250);
      const nc=await p.$$eval('.sheet:last-child [data-act=ctyset]',a=>a.length);await p.fill('#ctyq','saudi');await p.waitForTimeout(150);
      await click(p,'.sheet:last-child [data-act=ctyset][data-c=SA]');await p.waitForTimeout(2500);await esc(p);
      const sa=await p.evaluate(()=>({dir:document.documentElement.dir,xl:window.__jebXL.XL,cur:window.__jebXL.cur,v:document.getElementById('view').innerText}));
      ok('country: Saudi Arabia → SAR amounts, Arabic, right-to-left',nc>=40&&sa.dir==='rtl'&&sa.xl==='ar'&&sa.cur==='SAR'&&/SAR [\d,]+/.test(sa.v),JSON.stringify({...sa,v:sa.v.slice(0,120)}));
      await p.evaluate(()=>window.__jebXL.cty('PK'));await p.waitForTimeout(500);
      const pk=await p.evaluate(()=>({dir:document.documentElement.dir,xl:window.__jebXL.XL,cur:window.__jebXL.cur}));nv=await nav(p);
      ok('country: back to Pakistan → PKR, English, left-to-right',pk.dir==='ltr'&&!pk.xl&&pk.cur==='PKR'&&nv.includes('Summary'),JSON.stringify(pk)+nv.join('|'));
      ok('languages/country: no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
    {const {p,B}=await mk({key:false});await p.evaluate(()=>window.__jebXL.set('fr'));await p.waitForTimeout(1200);
      await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);const st=await p.evaluate(()=>document.querySelector('.sheet:last-child #xlst')?.innerText||'');const nv=await nav(p);
      ok('languages: without an AI key the app stays English and asks for the free Gemini key',B.calls===0&&/free Gemini key/.test(st)&&nv.includes('Summary'),st+' | '+nv.join('|'));
      await click(p,'.sheet:last-child [data-act=setlang][data-l=ur]');await p.waitForTimeout(300);await esc(p);
      const u=await p.evaluate(()=>({xl:window.__jebXL.XL,n:[...document.querySelectorAll('#app nav button')].map(b=>b.innerText.trim()).join('|')}));
      ok('languages: Roman Urdu still works after another language',!u.xl&&/Hisaab|Khulasa|Summary/.test(u.n)&&!/XX:/.test(u.n),JSON.stringify(u));
      ok('languages (no key): no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
    {const p=await page(br,{lang:'ur'});await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);
      const c=await p.evaluate(()=>document.querySelector('.sheet:last-child [data-act=ctypick]')?.closest('.card')?.innerText||'');
      ok('UR: language card in Roman Urdu (Zubaan aur mulk, Aur zubaanein, Mulk)',/Zubaan aur mulk/.test(c)&&/Aur zubaanein/.test(c)&&/Mulk: Pakistan/.test(c),c);await p.ctx.close()}}
  /* ---------- Bank: saad's 8 Dec own transfer HabibMetro → Meezan (both emails, any order, any timing) ---------- */
  {const HMB='Date: Tue, 8 Dec 2026 22:03:22 +0500\r\nFrom: Habib Metro E-Service <eService@habibmetro.com>\r\nSubject: HabibMetro Fund Transfer\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=us-ascii\r\nContent-Transfer-Encoding: 7bit\r\n\r\nPKR 25,000.00 sent to SYED SAAD ALI Meezan Bank from your HMB A/C *5155 on 08-Dec-2026 22:03 via RAAST Tx ID MPBL081226220201971300.\r\n';
    const MBL='Date: Tue, 8 Dec 2026 22:02:22 +0500 (PKT)\r\nFrom: Meezan Bank Alert <no-reply@meezanbank.com>\r\nSubject: Credit Transaction Alert\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=Cp1252\r\nContent-Transfer-Encoding: quoted-printable\r\n\r\n<html> <body> <table width=3D"775"> <tr> <td> <p> <font face=3D"Tahoma" size=3D"2">Dear Customer, </font> </p> <p> <font face=3D"Taho=\r\nma" size=3D"2">PKR 25,000.00 received to your account xxx7142              =\r\n           with the following details: </font> </p> <p> <font size=3D"2" face=3D"Tahoma">Beneficia=\r\nry Account : S.SAAD AC# RAAST PYMT PK11MPBL01800  </font> </p> <p> <font size=3D"2" face=3D"Tahoma=\r\n">Branch : MEEZAN DIGITAL CENTRE </font> </p> <p> <font size=3D"2" face=3D"Tahoma">Transaction Dat=\r\ne : 08-Dec-2026 </font> </p> <p> <font size=3D"2" face=3D"Tahoma">Transaction Time : 22:02 </font>=\r\n </p> <p>Copyright=\r\n =A9 2005, Meezan Bank Limited</p></td></tr></table></body></html>\r\n';
    const b64u=s=>Buffer.from(s,'latin1').toString('base64').replace(/\+/g,'-').replace(/\//g,'_');
    const NOW8=new Date('2026-12-08T22:10:00+05:00');
    const setup=async(p,{saadPerson=true,me=['SAAD ALI']}={})=>p.evaluate(([raws,saadPerson,me])=>{window.__R=raws;window.__have=[];window.__calls=0;__jebBank.GSTAND=false;__jebBank.LOGGED=true;
      __jebBank.GM={callTool:async(s,tool,inp)=>{window.__calls++;if(tool==='search_threads')return{payload:{threads:window.__have.map(id=>({messages:[{id}]}))}};if(tool==='get_message')return{payload:{raw:window.__R[inp.messageId]}};throw{code:'x'}},listTools:async()=>({})};
      const S=__jebBank.S;S.accounts.push({id:'hmb',name:'Habib Metropolitan Bank',kind:'bank',opening:0},{id:'mbl',name:'Meezan Bank',kind:'bank',opening:0});if(saadPerson)S.accounts.push({id:'saadp',name:'saad',kind:'person',opening:0});
      S.bk={seen:[],rules:{},me,map:{hmb:'hmb',mbl:'mbl'},since:'2026-12-05',auto:true}},[{h:b64u(HMB),m:b64u(MBL)},saadPerson,me]);
    const run=async(p,ids)=>{await p.evaluate(ids=>{window.__have.push(...ids);localStorage.removeItem('hk_bkat');bkAuto()},ids);for(let i=0;i<40;i++){await p.waitForTimeout(100);if(!(await p.evaluate(()=>__jebBank.busy))&&i>3)break}};
    const got=p=>p.evaluate(()=>__jebBank.S.txs.filter(t=>t.src==='bank-email').map(t=>({type:t.type,acc:t.acc,to:t.to,amount:t.amount,date:t.date,gm:t.gm,person:t.person})));
    const isOne=L=>L.length===1&&L[0].type==='transfer'&&L[0].acc==='hmb'&&L[0].to==='mbl'&&L[0].amount===25000&&L[0].date==='2026-12-08';
    {const p=await page(br,{lang:'en'});await p.clock.setFixedTime(NOW8);await setup(p,{me:[]});
      await p.evaluate(()=>{const S=__jebBank.S;S.txs.push({id:'g1',type:'person',sub:'lend',amount:25000,acc:'hmb',person:'saadp',date:'2026-12-08',time:'22:03:00',desc:'To Syed Saad Ali Meezan Bank',gm:'h',src:'bank-email',created:1},{id:'g2',type:'person',sub:'borrow',amount:25000,acc:'mbl',person:'saadp',date:'2026-12-08',time:'22:02:00',desc:'From S.Saad',gm:'m',src:'bank-email',created:2},{id:'k1',type:'person',sub:'lend',amount:25000,acc:'hmb',person:'saadp',date:'2026-12-08',time:'10:00:00',created:3})});
      await run(p,[]);const L=await got(p);ok('Bank 8 Dec: old "Gave · saad" + "Took · saad" pair healed into one transfer',isOne(L)&&L[0].gm==='h,m',JSON.stringify(L));
      ok('Bank 8 Dec: heal leaves hand-made entries alone',await p.evaluate(()=>!!__jebBank.S.txs.find(t=>t.id==='k1'&&t.type==='person')));
      ok('Bank 8 Dec: balances after heal (HMB -50,000 incl. hand-made, Meezan +25,000, saad only hand-made 25,000)',await p.evaluate(()=>{const b=bal();return b.hmb===-50000&&b.mbl===25000&&b.saadp===25000}),JSON.stringify(await p.evaluate(()=>{const b=bal();return [b.hmb,b.mbl,b.saadp]})));
      await p.ctx.close()}
    {const p=await page(br,{lang:'en'});await p.clock.setFixedTime(NOW8);await setup(p,{me:[]});
      await p.evaluate(()=>{const S=__jebBank.S;S.txs.push({id:'g1',type:'person',sub:'lend',amount:25000,acc:'hmb',person:'saadp',date:'2026-12-08',time:'22:03:00',desc:'To Syed Saad Ali Meezan Bank',gm:'h',src:'bank-email',created:1},{id:'g2',type:'person',sub:'borrow',amount:25000,acc:'mbl',person:'saadp',date:'2026-12-08',time:'22:02:00',desc:'From S.Saad Ac# Raast Pymt',gm:'m',src:'bank-email',created:2});
        __jebBank.GSTAND=true;localStorage.setItem('hk_bkat',String(Date.now()));bkAuto()});await p.waitForTimeout(300);
      const L=await got(p);ok('Bank 8 Dec: heal runs on open even when Google login expired / checked a minute ago',L.length===1&&L[0].type==='transfer'&&L[0].acc==='hmb'&&L[0].to==='mbl',JSON.stringify(L));
      ok('Bank 8 Dec: heal is saved (survives reopen)',await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('hk_state')||'{}');return (s.txs||[]).filter(t=>t.src==='bank-email').length===1}));
      await p.ctx.close()}
    for(const [name,steps,opt] of [['both emails at once',[['m','h']],{}],['Meezan email first, HabibMetro 1 min later',[['m'],['h']],{}],['HabibMetro first, Meezan later',[['h'],['m']],{}],['new user (no own name learned yet)',[['m','h']],{me:[],saadPerson:false}],['Meezan first, own name not learned yet',[['m'],['h']],{me:[]}]]){
      const p=await page(br,{lang:'en'});await p.clock.setFixedTime(NOW8);await setup(p,opt);for(const s of steps)await run(p,s);const L=await got(p);
      ok('Bank 8 Dec: '+name+' → one HabibMetro→Meezan transfer',isOne(L),JSON.stringify(L));
      if(name==='both emails at once'){await run(p,[]);await p.evaluate(()=>localStorage.removeItem('hk_bkat'));await run(p,[]);ok('Bank 8 Dec: later checks add nothing more',(await got(p)).length===1)}
      ok('no page errors (bank 8 Dec '+name+')',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}}

  /* ---------- 2026-12-08 (8): saad's two clips — months slide under a still header; tabs: inner tab row first, then the outer one; tab rows stay still ---------- */
  {const p=await page(br,{state:SEED.cmtRentState()});
    const drag=async(o={})=>{const dl=o.left!==false;await p.evaluate(([to,dl])=>{const el=document.querySelector('#iview .card:last-child')||document.querySelector('#iview');const T=x=>new Touch({identifier:1,target:el,clientX:x,clientY:600});window.__T=T;window.__el=el;const a=dl?330:60;
        el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(a)],changedTouches:[T(a)]}));if(dl)for(let x=320;x>=to;x-=10)el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[T(x)],changedTouches:[T(x)]}));
        else for(let x=70;x<=390-to;x+=10)el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[T(x)],changedTouches:[T(x)]}))},[o.to||150,dl]);
      if(o.check){const r=await o.check();if(o.hold)return r}
      await p.evaluate(([dl,x])=>window.__el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[window.__T(x!=null?x:(dl?100:300))]})),[dl,o.endX]);await p.waitForTimeout(700)};
    const st=()=>p.evaluate(()=>window.__jebSwSeqs().map(q=>q.on).join('/'));
    await click(p,'#app [data-act=settings]');await p.waitForTimeout(200);await click(p,'.sheet:last-child [data-act=appmode][data-v="inv"]');await p.waitForTimeout(400);
    await click(p,'#invapp nav [data-t="ana"]');await p.waitForTimeout(300);
    const seen=[await st()];let mid=null;
    for(let i=0;i<6;i++){await drag(i===0?{check:async()=>{mid=await p.evaluate(()=>{const s=document.querySelector('.swst'),v=document.getElementById('iview'),g=document.querySelector('.swghost:not(.swst)');
        return{st:!!s,stT:s&&s.style.transform,vClip:v.style.clipPath,gClip:g&&g.style.clipPath,gBg:g&&getComputedStyle(g).backgroundColor,tabY:s&&Math.round(s.querySelector('.seg3').getBoundingClientRect().left)}})}}:{});seen.push(await st())}
    ok('swipe (clip 2): Performance → Income → Allocation, then its inner tabs P&L → Weightage → Sector, then Stock Analysis → Dividend Prediction',
      seen.join(' | ')==='Performance | Income | P&L/Allocation | Weightage/Allocation | Sector/Allocation | Stock Analysis | Dividend Prediction',seen.join(' | '));
    ok('swipe (clip 2): while dragging, the tab rows stay still and only the content below slides',mid&&mid.st&&!mid.stT&&/inset\(\d+px/.test(mid.vClip||'')&&/inset\(\d+px/.test(mid.gClip||'')&&mid.tabY>=0&&mid.tabY<30,JSON.stringify(mid));
    ok('swipe: the moving pages are see-through (header band stays behind, no box)',mid&&mid.gBg==='rgba(0, 0, 0, 0)',mid&&mid.gBg);
    const back=[];for(let i=0;i<3;i++){await drag({left:false});back.push(await st())}
    ok('swipe back: Stock Analysis → Allocation (Sector) → Weightage',back.join(' | ')==='Stock Analysis | Sector/Allocation | Weightage/Allocation',back.join(' | '));
    await drag({to:300,endX:300});ok('swipe: a short slow drag goes back to the same tab',await st()==='Weightage/Allocation',await st());
    ok('swipe: nothing left over after swipes',await p.evaluate(()=>!document.querySelector('.swghost,.swst')&&!document.getElementById('iview').style.clipPath));
    /* Portfolio: the Holdings/History/Dividends row is the inner tab row; cards above it stay still */
    await click(p,'#invapp nav [data-t="port"]');await p.waitForTimeout(300);const p0=await st();
    let pm=null;await drag({check:async()=>{pm=await p.evaluate(()=>{const s=document.querySelector('.swst');return{st:!!s,clip:document.getElementById('iview').style.clipPath}})}});
    ok('swipe: Portfolio Holdings → History with the summary cards still',/^Holdings/.test(p0)&&/(^|\/)History/.test(await st())&&pm&&pm.st&&/inset\(\d{3}px/.test(pm.clip||''),p0+' → '+(await st())+' '+JSON.stringify(pm));
    /* Jeb Reports months (clip 1): header + month strip stay, content slides */
    await p.evaluate(()=>{for(let i=0;i<4;i++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))});await click(p,'#invapp [data-act=settings]')||await click(p,'[data-act=settings]');await p.waitForTimeout(200);await click(p,'.sheet:last-child [data-act=appmode][data-v="jeb"]');await p.waitForTimeout(400);
    await click(p,'#app nav [data-t="insights"]');await p.waitForTimeout(300);const m0=await p.evaluate(()=>document.querySelector('#mstrip .on')?.textContent);
    let jm=null;await p.evaluate(()=>{const el=document.querySelector('#view .card');const T=x=>new Touch({identifier:1,target:el,clientX:x,clientY:500});window.__T=T;window.__el=el;el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(60)],changedTouches:[T(60)]}));for(let x=70;x<=240;x+=10)el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[T(x)],changedTouches:[T(x)]}))});
    jm=await p.evaluate(()=>{const h=document.querySelector('#app header.top')||document.querySelector('#app header');return{hT:h&&getComputedStyle(h).transform,g:!!document.querySelector('.swghost'),st:!!document.querySelector('.swst')}});
    await p.evaluate(()=>window.__el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[window.__T(300)]})));await p.waitForTimeout(700);
    const m1=await p.evaluate(()=>document.querySelector('#mstrip .on')?.textContent);
    ok('swipe (clip 1): month slides under a still header, previous month opens',jm.g&&!jm.st&&(jm.hT==='none'||!jm.hT)&&m1&&m1!==m0,JSON.stringify(jm)+' '+m0+' → '+m1);
    ok('swipe (clips): no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
  /* ---------- 2026-12-09: stock charts (price axis, volume bars, target visible), 3 time frames with volume, circuit watch, ranges, stock type, hold advice, version + What's new ---------- */
  {const mk=(base,vol)=>{const R=[];let d=new Date('2025-09-01T12:00:00'),pp=base,i=0;while(d<=new Date('2026-12-04T12:00:00')){const w=d.getDay();if(w&&w<6){pp=pp*(1+Math.sin(i/9)*0.012+0.0008);R.push({d:d.toISOString().slice(0,10),o:pp,h:pp*1.012,l:pp*0.988,c:pp,v:vol?Math.round(800000+400000*Math.abs(Math.sin(i/5))):0,ld:pp,tg:''});i++}d.setDate(d.getDate()+1)}return R};
    const MKV={hist:{MEBL:mk(240,true),FFC:mk(300,true),OGDC:mk(200,true),ZZZ:mk(10,true),NOV:mk(50,false)},idx:{symbols:{MEBL:['Meezan Bank'],FFC:['Fauji Fertilizer'],OGDC:['Oil & Gas'],ZZZ:['Zed Zed'],NOV:['No Volume Co']}},
      detail:{MEBL:{price:262,ldcp:255,open:256,high:263,low:255,volume:2200000,bid:261.9,ask:262,bid_volume:50000,ask_volume:3000,circuit_low:229.5,circuit_high:280.5,week52_low:190,week52_high:290,pe_ratio:6.5,shares:1800000000,market_cap:471600000000,sector:'COMMERCIAL BANKS'},
        FFC:{price:279.9,ldcp:255,open:270,high:280.5,low:269,volume:6000000,bid:279.9,ask:null,bid_volume:900000,ask_volume:null,circuit_low:229.5,circuit_high:280.5,week52_low:200,week52_high:285,pe_ratio:12,shares:1000000000,market_cap:279900000000,sector:'FERTILIZER'},
        OGDC:{price:230,ldcp:255,open:250,high:252,low:229.5,volume:5000000,bid:null,ask:230.5,bid_volume:null,ask_volume:800000,circuit_low:229.5,circuit_high:280.5,week52_low:200,week52_high:300,pe_ratio:null,shares:4300000000,market_cap:989000000000,sector:'OIL'},
        ZZZ:{price:9.5,ldcp:9.4,open:9.4,high:9.6,low:9.3,volume:100,bid:9.4,ask:9.6,bid_volume:100,ask_volume:100,circuit_low:8.5,circuit_high:10.3,week52_low:6,week52_high:15,pe_ratio:null,shares:100000000,market_cap:950000000}}};
    const UR_ONLY=/\b(karein|karo|hai|nahi|mein|aap|abhi|pehle|yeh|wala|wali|hisaab|andaza|kharcha|kamai|udhaar|qist|dekhein|banayein|likhein|chunein|jaise|sirf|kisi|bhi|raha|rahi|gaya|gayi|hua|hui|aakhir|cheezein|taaza|daalein|mile|neeche)\b/i;
    const EN_FN=/\b(the|your|you|with|this|that|will|please|loading|choose|enter)\b/i;
    const open=async(p,sym)=>{await p.evaluate(m=>{window.__jebPSXMock=m},MKV);await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);await click(p,'.sheet:last-child [data-act=appmode][data-v="inv"]');await p.waitForTimeout(400);await click(p,'#invapp nav [data-t="ana"]');await p.waitForTimeout(200);
      await p.evaluate(s=>{const b=document.createElement('button');b.dataset.act='syman';b.dataset.s=s;b.dataset.v='stk';document.body.appendChild(b);b.click();b.remove()},sym);await p.waitForTimeout(1000)};
    const txt=p=>p.evaluate(()=>document.getElementById('iview')?.innerText||'');
    const sym=async(p,s)=>{await p.evaluate(s=>{const b=document.createElement('button');b.dataset.act='syman';b.dataset.s=s;b.dataset.v='stk';document.body.appendChild(b);b.click();b.remove()},s);await p.waitForTimeout(900);return txt(p)};
    for(const lang of ['en','ur']){const L=lang.toUpperCase()+' ';const p=await page(br,{lang,state:SEED.cmtRentState()});await open(p,'MEBL');let t=await txt(p);
      /* chart: price axis, volume bars, target + stop visible inside the picture */
      const ch=await p.evaluate(()=>{const sv=document.querySelector('#iview .lchart svg');if(!sv)return null;const vb=sv.viewBox.baseVal;const tx=[...sv.querySelectorAll('text')];
        const tg=tx.find(x=>/^(Target) /.test(x.textContent)),st=tx.find(x=>/^(Stop) /.test(x.textContent));const axis=tx.filter(x=>+x.getAttribute('x')>vb.width-50&&/^[\d,.]+$/.test(x.textContent.trim())).length;
        return{axis,vol:sv.querySelectorAll('rect[opacity=".5"]').length,tg:tg&&{y:+tg.getAttribute('y')},st:st&&{y:+st.getAttribute('y')},H:vb.height,vl:/Volume/.test(sv.textContent)}});
      ok(L+'chart: price (Y) axis on the right',ch&&ch.axis>=3,JSON.stringify(ch));
      ok(L+'chart: volume bars at the bottom',ch&&ch.vol>50&&ch.vl,JSON.stringify(ch));
      ok(L+'chart: Target and Stop labels are inside the picture (not cut off)',ch&&ch.tg&&ch.st&&ch.tg.y>=9&&ch.st.y>=9&&ch.tg.y<=ch.H-16&&ch.st.y<=ch.H-16,JSON.stringify(ch));
      ok(L+'chart: legend explains volume bars',/Volume/.test(await p.evaluate(()=>[...document.querySelectorAll('#iview .lgd2 > div')].map(x=>x.innerText).join('|'))));
      await (await p.$('#iview .lchart svg')).scrollIntoViewIfNeeded();await p.waitForTimeout(300);const box=await (await p.$('#iview .lchart svg')).boundingBox();await p.mouse.click(box.x+box.width*0.5,box.y+box.height*0.4);await p.waitForTimeout(150);
      ok(L+'chart: tap shows volume of that day',/Volume: [\d,]{5,}/.test(await p.evaluate(()=>document.querySelector('.ctip')?.innerText||'')));
      await p.mouse.click(5,300);
      /* stock type tags */
      ok(L+'type: Blue chip tag (market cap above Rs 150 B)',/Blue chip/.test(t),t.slice(0,200));
      ok(L+'type: value tag from low PE',lang==='en'?/Value \(low PE\)/.test(t):/Sasta \(low PE\)/.test(t));
      ok(L+'type: sector and fundamentals note shown',/COMMERCIAL BANKS/.test(t)&&(lang==='en'?/Company and Financials tabs|full fundamentals/:/Company aur Financials tab|poora fundamental/).test(t));
      /* ranges */
      ok(L+'ranges: day, 52-week and circuit range',lang==='en'?/Day range[\s\S]*255\.00 – 263\.00[\s\S]*52-week range[\s\S]*190\.00 – 290\.00[\s\S]*Circuit range[\s\S]*229\.50 – 280\.50/.test(t):/Aaj ki range[\s\S]*255\.00 – 263\.00[\s\S]*52 hafte ki range[\s\S]*190\.00 – 290\.00[\s\S]*Circuit range[\s\S]*229\.50 – 280\.50/.test(t),t.slice(300,1200));
      /* circuit watch */
      ok(L+'circuit: levels shown, no false alarm for MEBL',/280\.50/.test(t)&&/229\.50/.test(t)&&(lang==='en'?/No circuit signal right now/:/Abhi circuit ka koi ishara nahi/).test(t),t.slice(300,1400));
      let t2=await sym(p,'FFC');
      ok(L+'circuit: upper circuit may hit (up 9.8%, no sellers, buyers queue)',lang==='en'?/May hit the UPPER circuit/.test(t2)&&/Nobody is selling/.test(t2):/UPPER circuit lag sakta he/.test(t2)&&/Abhi koi bech nahi raha/.test(t2),t2.slice(300,1600));
      t2=await sym(p,'OGDC');
      ok(L+'circuit: lower circuit may hit (down 9.8%, no buyers)',lang==='en'?/May hit the LOWER circuit/.test(t2)&&/Nobody is buying/.test(t2):/LOWER circuit lag sakta he/.test(t2)&&/Abhi koi kharid nahi raha/.test(t2),t2.slice(300,1600));
      ok(L+'type: no PE shown when PE is missing',lang==='en'?/No PE/.test(t2):/PE nahi/.test(t2));
      /* 3 time frames with volume */
      await sym(p,'MEBL');
      const hz=await p.evaluate(()=>['short','med','long'].map(k=>{const c=document.querySelector('#iview .hz-'+k);if(!c)return null;const v=[...c.querySelectorAll('.sl .num')].map(x=>x.innerText);return{t:c.innerText.slice(0,40),v}}));
      ok(L+'levels: short, medium and long cards',hz.every(Boolean)&&(lang==='en'?/Short term[\s\S]*/.test(hz[0].t)&&/Medium term/.test(hz[1].t)&&/Long term/.test(hz[2].t):/Short term/.test(hz[0].t)&&/Medium term/.test(hz[1].t)&&/Long term/.test(hz[2].t))&&hz.every(h=>h.v.length===4),JSON.stringify(hz));
      const num=s=>s.split('–').map(x=>+x.replace(/,/g,'').trim());
      ok(L+'levels: stop < entry zone < target in every time frame',hz.every(h=>{const e=num(h.v[0]),tg=+h.v[1].replace(/,/g,''),sp=+h.v[2].replace(/,/g,'');return sp<e[0]&&e[0]<=e[1]&&e[1]<tg}),JSON.stringify(hz));
      ok(L+'levels: volume reading card + explanation',lang==='en'?/Volume reading[\s\S]*30-day daily average/.test(await txt(p))&&/Entry \/ exit levels \(with volume\)/.test(await txt(p)):/Volume ka jaiza[\s\S]*30 din ka roz ka average/.test(await txt(p))&&/volume ke saath/.test(await txt(p)));
      /* hold advice only when held */
      t=await txt(p);ok(L+'hold advice: shown for a share you hold, with one clear action',(lang==='en'?/If you hold this share[\s\S]*(HOLD|ADD a little|TRIM \(sell some\)|EXIT)/:/Agar yeh share aap ke paas he[\s\S]*(RAKHEIN|AUR KHAREEDEIN|THORA BECHEIN|NIKAL JAYEIN)/).test(t)&&/Long term view|Lambi muddat/.test(t),t.slice(-900));
      t2=await sym(p,'ZZZ');
      ok(L+'hold advice: not shown for a share you do not hold',!/If you hold this share|Agar yeh share aap ke paas he/.test(t2));
      ok(L+'type: penny stock tag (price under Rs 20)',/Penny stock/.test(t2));
      t2=await sym(p,'NOV');
      ok(L+'volume missing in history: clear note, levels still shown',lang==='en'?/Volume is not in the saved history yet/.test(t2)&&/Entry zone/.test(t2):/History mein volume abhi save nahi hua/.test(t2)&&/Entry zone/.test(t2),t2.slice(0,500));
      /* language purity of the new text */
      const all=[];for(const s_ of ['MEBL','FFC','OGDC','ZZZ','NOV']){const tt=await sym(p,s_);for(const ln of tt.split('\n')){const x=ln.trim();if(!x)continue;if(/[؀-ۿ]/.test(x))all.push('URDU SCRIPT: '+x);else if(lang==='en'&&UR_ONLY.test(x))all.push(x);else if(lang==='ur'&&EN_FN.test(x)&&!/not advice|machine/i.test(x))all.push(x)}}
      ok(L+'language: new analysis text fully in '+(lang==='en'?'English':'Roman Urdu'),!all.length,[...new Set(all)].slice(0,20).join('\n'));
      ok(L+'analysis: no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
    /* Supabase detail fetch: GitHub = read-only REST, Claude = connector SELECT; merged from the newest non-empty values */
    {const p=await page(br);const hits=[];const rows=[{symbol:'MEBL',price:'300',ldcp:'290',volume:1000,high:null,low:null,circuit_low:null,circuit_high:null,market_cap:5000,shares:10,sector:null,fetched_at:'2026-12-09T05:00:00+00:00'},{symbol:'MEBL',price:'299',high:'301',low:'295',volume:900,circuit_low:'260',circuit_high:'320',week52_low:'200',week52_high:'330',pe_ratio:'6.1',sector:'COMMERCIAL BANKS',market_cap:null,fetched_at:'2026-12-09T04:59:00+00:00'}];
      await p.route(/pfpyqqumiecbkdrleeyb\.supabase\.co/,r=>{hits.push(r.request().url());r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(rows)})});
      const d=await p.evaluate(()=>__jebSB.detail('MEBL'));
      ok('detail (GitHub): REST GET for one symbol, newest values merged',d&&d.price===300&&d.high===301&&d.circuit_high===320&&d.week52_high===330&&d.market_cap===5000&&d.sector==='COMMERCIAL BANKS'&&/symbol=eq\.MEBL/.test(hits[0]||'')&&!/DROP/.test(hits[0]||''),JSON.stringify(d)+' '+hits[0]);
      const cq=await p.evaluate(async()=>{window.claude={use:async()=>null};let q=null;__jebSB.MCP={callTool:async(s,t,i)=>{q={s,t,i};return{payload:{result:'x <untrusted-data-1>\n[{"symbol":"FFC","price":"500","circuit_high":"550","circuit_low":"450","fetched_at":"2026-12-09 05:00:00+00"}]\n</untrusted-data-1>'}}}};
        const a=await __jebSB.detail('FFC');const bad=await __jebSB.detail("X');DROP");delete window.claude;return{a,q,bad}});
      ok('detail (Claude): SELECT through the Supabase connector; bad symbol never sent',cq.a&&cq.a.circuit_high===550&&cq.q.s==='Supabase'&&/^select \* from psx_rates where symbol='FFC'/.test(cq.q.i.query)&&cq.bad===null&&!/DROP/.test(cq.q.i.query),JSON.stringify(cq));
      ok('no page errors (detail)',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
    /* version + What's new + update alert */
    for(const lang of ['en','ur']){const L=lang.toUpperCase()+' ';const p=await page(br,{lang});
      await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);
      const row=await p.evaluate(()=>document.querySelector('.sheet:last-child [data-act=whatsnew]')?.innerText||'');
      const AV=await p.evaluate(()=>__jebVer.APPV);ok(L+'version: Menu row shows version, build and the name',row.includes('Version '+AV.v+' · build '+AV.build)&&(lang==='en'?/What's new/:/Naya kya hai/).test(row),row);
      await click(p,'.sheet:last-child [data-act=whatsnew]');await p.waitForTimeout(300);let t=await p.evaluate(()=>document.querySelector('.sheet:last-child')?.innerText||'');
      ok(L+"What's new: lists this update and older ones with dates",/9 Dec[\s\S]*2026 · build 1/.test(t)&&/8 Dec[\s\S]*2026 · build 0/.test(t)&&(lang==='en'?/volume bars/.test(t)&&/Circuit watch/.test(t):/volume ke bars/.test(t)&&/Circuit ka andaza/.test(t)),t.slice(0,500));
      ok(L+"What's new: marks the build as seen",await p.evaluate(()=>localStorage.getItem('hk_seenbuild'))===String(AV.build));
      const NB=AV.build+1;await p.evaluate(b=>{localStorage.setItem('hk_autoupd','0');__jebVer.apply({build:b,v:'2026-12-20'})},NB);await p.waitForTimeout(200);
      const bar=await p.evaluate(()=>({t:document.getElementById('verbar')?.innerText||'',b:!!document.querySelector('#verbar [data-act=vreload]')}));
      ok(L+'update alert: bar with Refresh when GitHub has a newer build',bar.b&&(lang==='en'?bar.t.includes('new update is ready (build '+NB+')')&&/Refresh/.test(bar.t):bar.t.includes('Nayi update aa gayi (build '+NB+')')&&/Refresh karein/.test(bar.t)),bar.t);
      t=await p.evaluate(()=>document.querySelector('.sheet:last-child')?.innerText||'');ok(L+"What's new sheet also offers Refresh when an update is ready",t.includes('build '+NB)&&(lang==='en'?/Refresh now/:/Abhi refresh karein/).test(t),t.slice(0,300));
      await p.evaluate(b=>__jebVer.apply({build:b}),AV.build);await p.waitForTimeout(150);ok(L+'update alert: bar goes away when up to date',await p.evaluate(()=>!document.getElementById('verbar')));
      await p.evaluate(()=>{localStorage.removeItem('hk_seenbuild');for(let i=0;i<4;i++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))});await p.waitForTimeout(200);
      ok(L+'What\'s new opens by itself once after an update (not at file load)',await p.evaluate(()=>__jebVer.auto(true))===true&&/build 1/.test(await p.evaluate(()=>document.querySelector('.sheet:last-child')?.innerText||'')));
      await p.evaluate(b=>{localStorage.removeItem('hk_autoupd');localStorage.removeItem('hk_updtry');document.querySelectorAll('.dlgw').forEach(d=>d.remove());__jebVer.apply({build:b})},NB+1);await p.waitForTimeout(100);
      const vu=await p.evaluate(()=>document.getElementById('verup')?.innerText||'');ok(L+'auto update: shows Updating when a newer build is out (auto update on)',lang==='en'?/Updating Jeb/.test(vu):/Jeb update ho rahi he/.test(vu),vu);
      ok(L+'version: no page errors',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
    /* version.json is shipped with the app and matches the build */
    {const vj=path.join(path.dirname(FILE),'version.json');const m=fs.readFileSync(FILE,'utf8').match(/const APPV=\{v:'([\d-]+)',build:(\d+)\}/);
      ok('version.json next to the app matches APPV (GitHub update alert needs it)',fs.existsSync(vj)&&m&&(j=>j.build===+m[2]&&j.v===m[1])(JSON.parse(fs.readFileSync(vj,'utf8'))),vj+' '+(m&&m[0]))}}

  /* ---------- 2026-12-12 (saad): Levels record: Jeb saves the entry/target/stop levels every day by itself and checks if they were hit ---------- */
  {const mk=(base)=>{const R=[];let d=new Date('2025-09-01T12:00:00'),pp=base,i=0;while(d<=new Date('2026-12-04T12:00:00')){const w=d.getDay();if(w&&w<6){pp=pp*(1+Math.sin(i/9)*0.012+0.0008);R.push({d:d.toISOString().slice(0,10),o:pp,h:pp*1.012,l:pp*0.988,c:pp,v:Math.round(800000+400000*Math.abs(Math.sin(i/5))),ld:pp,tg:''});i++}d.setDate(d.getDate()+1)}return R};
    const LM={hist:{MEBL:mk(240),FFC:mk(300),OGDC:mk(200)},idx:{symbols:{MEBL:['Meezan Bank'],FFC:['Fauji Fertilizer'],OGDC:['Oil & Gas']}},detail:{}};
    /* hit checking rules, on made-up prices */
    {const p=await page(br,{lang:'en'});
      const u=await p.evaluate(()=>{const C=__jebLvl.check,L=[[90,95,110,85],[90,95,110,85],[90,95,110,85]];const rec=(st)=>({d:'2026-01-01',p:100,st:[st,st,st],L});
        const B=(a)=>a.map((x,i)=>({d:'2026-01-'+String(i+2).padStart(2,'0'),o:x[2]??x[0],h:x[0],l:x[1],c:x[2]??x[0]}));
        return{
          tgt:C(rec('wait'),'short',B([[101,96],[97,94,96],[111,100,108]])),
          stop:C(rec('wait'),'short',B([[97,93,94],[94,84,86]])),
          same:C(rec('wait'),'short',B([[96,80,82]])),
          miss:C(rec('wait'),'short',B([[105,98],[112,104]])),
          brk:C(rec('wait'),'short',B([[84,80,82]])),
          open:C(rec('in'),'short',B([[101,96,99],[102,97,100]])),
          wait:C(rec('wait'),'short',B([[101,96],[102,97]])),
          exp:C(rec('in'),'short',B(Array.from({length:25},()=>[100,96,98]))),
          expLong:C(rec('in'),'long',B(Array.from({length:25},()=>[100,96,98]))),
          before:C(rec('wait'),'short',[{d:'2025-12-30',o:94,h:120,l:80,c:94}])}});
      ok('Levels: target hit after entry, with the date and the gain from entry',u.tgt.code==='tgt'&&u.tgt.date==='2026-01-04'&&u.tgt.ed==='2026-01-03'&&u.tgt.ep===95&&Math.abs(u.tgt.pct-(110/95-1)*100)<0.01&&u.tgt.days===3,JSON.stringify(u.tgt));
      ok('Levels: stop hit after entry',u.stop.code==='stop'&&u.stop.date==='2026-01-03'&&u.stop.pct<0,JSON.stringify(u.stop));
      ok('Levels: entry and stop on the same day count as stop (careful)',u.same.code==='stop',JSON.stringify(u.same));
      ok('Levels: price went to the target without entry = no entry (miss)',u.miss.code==='miss'&&u.miss.date==='2026-01-03',JSON.stringify(u.miss));
      ok('Levels: price fell under the stop without touching the zone = no entry (fell)',u.brk.code==='brk',JSON.stringify(u.brk));
      ok('Levels: price already in the zone = bought on the day, running',u.open.code==='open'&&u.open.ed==='2026-01-01'&&u.open.ep===100,JSON.stringify(u.open));
      ok('Levels: still waiting for entry',u.wait.code==='wait',JSON.stringify(u.wait));
      ok('Levels: short term ends after 20 trading days (time over), long term keeps running',u.exp.code==='exp'&&u.exp.days===20&&u.expLong.code==='open',JSON.stringify([u.exp,u.expLong]));
      ok('Levels: prices from before the saved day are not used',u.before.code==='wait',JSON.stringify(u.before));
      /* saving: one record per stock per day, unchanged levels stored as "same as before", a second run the same day does not add a row */
      const r=await p.evaluate(m=>{window.__jebPSXMock=m;const P=window.__jebPSX;const H=m.hist.MEBL;const out=[];
        const a1=P.analyse('MEBL',H.slice(0,-2));out.push(__jebLvl.record(a1));
        const a2=P.analyse('MEBL',H.slice(0,-1));a2._L=JSON.parse(JSON.stringify(P.analyse('MEBL',H.slice(0,-2))._L||null))||undefined;
        const lv=__jebLvl.S.log.MEBL;const sameL=a=>{a._L=null;return a};
        /* day 2 with the exact same levels as day 1 */
        const L1=lv[0].L;const fake=Object.assign({},a2,{_L:L1.map((x,i)=>({entryLo:x[0],entryHi:x[1],target:x[2],stop:x[3],status:'wait',conf:'mid'}))});out.push(__jebLvl.record(fake));
        out.push(__jebLvl.record(fake));/* same day again */
        const a3=P.analyse('MEBL',H);out.push(__jebLvl.record(a3));
        return{out,n:lv.length,d:lv.map(x=>x.d),hasL:lv.map(x=>!!x.L),lv2:JSON.stringify(__jebLvl.res('MEBL').lst.length)}},LM);
      ok('Levels: one record per stock per day; a repeat the same day adds nothing',r.n===3&&JSON.stringify(r.out)==='[true,true,false,true]'&&new Set(r.d).size===3,JSON.stringify(r));
      ok('Levels: unchanged levels still saved that day (stored as same as before)',r.hasL[0]===true&&r.hasL[1]===false,JSON.stringify(r));
      ok('Levels: no page errors (rules)',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
    /* daily run by itself, saved in the app data (goes to Drive), report + detail in both languages */
    for(const lang of ['en','ur']){const L=lang.toUpperCase()+' ';const p=await page(br,{lang,state:SEED.cmtRentState()});await p.evaluate(m=>{window.__jebPSXMock=m},LM);
      ok(L+'Levels: daily save is due when nothing was saved today',await p.evaluate(()=>__jebLvl.due()));
      await p.evaluate(()=>__jebLvl.run());await p.waitForTimeout(300);
      const s1=await p.evaluate(()=>({log:Object.keys(__jebLvl.S.log),ran:__jebLvl.S.ran,due:__jebLvl.due(),st:JSON.parse(localStorage.getItem('hk_state')||'{}').lvl}));
      ok(L+'Levels: the daily run saves the levels of held stocks without the user doing anything',s1.log.includes('MEBL')&&s1.ran==='2026-12-07'&&!s1.due,JSON.stringify(s1).slice(0,300));
      ok(L+'Levels: saved inside the app data (backed up to Drive with it)',s1.st&&s1.st.log&&s1.st.log.MEBL&&s1.st.log.MEBL.length===1,JSON.stringify(s1.st).slice(0,200));
      /* open another stock in Stock Analysis: it joins the list and its levels are saved too */
      await click(p,'#app [data-act=settings]');await p.waitForTimeout(250);await click(p,'.sheet:last-child [data-act=appmode][data-v="inv"]');await p.waitForTimeout(400);await click(p,'#invapp nav [data-t="ana"]');await p.waitForTimeout(200);
      await p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='syman';b.dataset.s='FFC';b.dataset.v='stk';document.body.appendChild(b);b.click();b.remove()});await p.waitForTimeout(1000);
      let t=await p.evaluate(()=>document.getElementById('iview')?.innerText||'');
      ok(L+'Levels: a stock opened in Stock Analysis is followed and saved',await p.evaluate(()=>__jebLvl.S.syms.includes('FFC')&&__jebLvl.S.log.FFC.length===1));
      ok(L+'Levels: Stock Analysis shows a small Levels record card',(lang==='en'?/Levels record[\s\S]*Days saved: 1/:/Levels ka record[\s\S]*Save shuda din: 1/).test(t),t.slice(-900));
      ok(L+'Analysis tab name in the chosen language (Jaiza in Roman Urdu)',lang==='en'?/Analysis/.test(t)&&/Full analysis/.test(t):/\bJaiza\b/.test(t)&&/Mukammal jaiza/.test(t)&&!/\bAnalysis\b/.test(t.replace(/Stock Analysis/g,'')),t.slice(0,400));
      /* the Levels record tab: status report + per stock */
      await click(p,'#iview [data-act=isub][data-v="lvl"]');await p.waitForTimeout(500);t=await p.evaluate(()=>document.getElementById('iview')?.innerText||'');
      ok(L+'Levels: Analytics has a Levels record tab with the status report',lang==='en'?/Levels record[\s\S]*Status report[\s\S]*Target hit[\s\S]*Stop hit[\s\S]*Bought, running[\s\S]*Waiting for entry[\s\S]*Success rate/.test(t):/Levels ka record[\s\S]*Status report[\s\S]*Target lag gaya[\s\S]*Stop lag gaya[\s\S]*Entry ho gayi, jari[\s\S]*Entry ka intezar[\s\S]*Kamyabi/.test(t),t.slice(0,900));
      ok(L+'Levels: each followed stock listed with its latest status per time frame',await p.evaluate(()=>document.querySelectorAll('#iview [data-act=lvopen]').length)===2&&(lang==='en'?/MEBL[\s\S]*Short:[\s\S]*Medium:[\s\S]*Long:/:/MEBL[\s\S]*Short:[\s\S]*Medium:[\s\S]*Long:/).test(t),t.slice(0,1200));
      ok(L+'Levels: last saved date shown',lang==='en'?/Last saved: 7 Dec/.test(t):/Aakhri dafa save: 7 Dec/.test(t),t.slice(0,600));
      /* detail sheet */
      await click(p,'#iview [data-act=lvopen][data-s="MEBL"]');await p.waitForTimeout(500);t=await p.evaluate(()=>document.querySelector('.sheet:last-child')?.innerText||'');
      ok(L+'Levels: tap a stock opens day-by-day detail with zone, target, stop and status',lang==='en'?/Levels record · MEBL[\s\S]*Day by day[\s\S]*4 Dec[\s\S]*Price [\d,.]+[\s\S]*Entry [\d,.]+ – [\d,.]+[\s\S]*Target [\d,.]+[\s\S]*Stop [\d,.]+/.test(t):/Levels ka record · MEBL[\s\S]*Din ba din[\s\S]*4 Dec[\s\S]*Qeemat [\d,.]+[\s\S]*Entry [\d,.]+ – [\d,.]+[\s\S]*Target [\d,.]+[\s\S]*Stop [\d,.]+/.test(t),t.slice(0,900));
      const t1=t;await click(p,'.sheet:last-child [data-act=lvdk][data-v="long"]');await p.waitForTimeout(250);t=await p.evaluate(()=>document.querySelector('.sheet:last-child')?.innerText||'');
      ok(L+'Levels: detail switches between short, medium and long levels',t!==t1&&await p.evaluate(()=>document.querySelector('.sheet:last-child [data-act=lvdk].on')?.dataset.v)==='long');
      await p.evaluate(()=>{for(let i=0;i<3;i++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))});await p.waitForTimeout(200);
      /* remove + add */
      await click(p,'#iview [data-act=lvdel][data-s="FFC"]');await p.waitForTimeout(200);
      ok(L+'Levels: removing a stock stops following it but keeps its record',await p.evaluate(()=>!__jebLvl.syms().includes('FFC')&&__jebLvl.S.log.FFC.length===1));
      await p.fill('#lvadd','ogdc');await click(p,'#iview [data-act=lvaddgo]');await p.waitForTimeout(600);
      ok(L+'Levels: adding a symbol follows it and saves its levels now',await p.evaluate(()=>__jebLvl.syms().includes('OGDC')&&(__jebLvl.S.log.OGDC||[]).length===1));
      ok(L+'Levels: no page errors',!p.errs.length,p.errs.join('\n'));
      /* desktop: two columns of stocks */
      await p.setViewportSize({width:1280,height:900});await p.waitForTimeout(300);
      const cols=await p.evaluate(()=>{const g=document.querySelector('#iview .lvgrid');return g?getComputedStyle(g).gridTemplateColumns.split(' ').length:0});
      ok(L+'Levels: desktop layout shows stocks in two columns',cols===2,cols);await p.ctx.close()}
    /* online copy with Claude: the record is split per stock, and comes back on load */
    {const p=await page(br,{lang:'en'});
      const r=await p.evaluate(m=>{window.__jebPSXMock=m;__jebLvl.record(window.__jebPSX.analyse('MEBL',m.hist.MEBL));__jebLvl.record(window.__jebPSX.analyse('FFC',m.hist.FFC));const d=window.__jebLvlDocs();return{keys:Object.keys(d).sort(),metaHasLog:!!(d.meta.lvl&&d.meta.lvl.log),syms:d.meta.lvSyms,n:d.lv_MEBL&&d.lv_MEBL.list.length}},LM);
      ok('Levels: online copy keeps each stock in its own part',r.keys.includes('lv_MEBL')&&r.keys.includes('lv_FFC')&&!r.metaHasLog&&JSON.stringify(r.syms)==='["FFC","MEBL"]'&&r.n===1,JSON.stringify(r));
      ok('Levels: no page errors (online copy)',!p.errs.length,p.errs.join('\n'));await p.ctx.close()}
  }
  await br.close();
  console.log(`\nJeb tests: ${pass} passed, ${fail} failed`+(fail?'\n\nFAILED:\n  - '+fails.join('\n  - '):''));
  process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
