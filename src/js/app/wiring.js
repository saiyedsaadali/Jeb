/* ---------- wiring ---------- */
Object.assign(ACT,{
  admin:()=>openSheet(adminSheet()),
  admmake:async b=>{const p=PROFS.find(x=>x.id===b.dataset.id);if(!p||!(await confirmDlg(tr('Make "'+(p.name||'Me')+'" the admin?','"'+(p.name||'Me')+'" ko admin banayein?'),tr('Your admin rights will move to them.','Aap ka admin haq us ke paas chala jayega.'),tr('Yes','Haan'))))return;PROFS.forEach(x=>delete x.admin);p.admin=true;delete p.rights;saveProfs();closeAll();applyRights();toast(tr('Admin changed','Admin badal gaya'))},
  cmtadd:()=>openSheet(cmtForm()),
  cmtopen:b=>{const c=CMTS().find(x=>x.id===b.dataset.id);if(c)openSheet(cmtDetail(c))},
  cmtedit:b=>{const c=CMTS().find(x=>x.id===b.dataset.id);if(c)openSheet(cmtForm(c))},
  cmtround:b=>{const c=CMTS().find(x=>x.id===b.dataset.id);if(c)openSheet(cmtRound(c,+b.dataset.r))},
  cmtpay:async b=>{const c=CMTS().find(x=>x.id===b.dataset.id);if(!c)return;const r=+b.dataset.r,m=c.members.find(x=>x.id===b.dataset.m);if(!m)return;const k=r+'_'+m.id;c.paid=c.paid||{};
    if(c.paid[k]){if(!(await confirmDlg(tr('Mark this instalment as unpaid again?','Qist wapas "baqi" karein?'),m.name,tr('Yes','Haan'))))return;delete c.paid[k];save();return}
    if(m.me){const v=await dlg({title:tr('My instalment ','Meri qist ')+f0(c.amt),body:`<label class="field" style="margin-top:10px"><span>${tr('Take it from a wallet?','Wallet se kaatein?')}</span><select class="inp" name="acc"><option value="">${tr('No, just tick it','Nahi, sirf tick')}</option>${walletOpts()}</select></label>`,ok:'Save'});if(!v)return;
      if(v.acc)addTx('expense',+c.amt,v.acc,needCat('expense',/committee|bc\b/i,'Committee','coins','#6a2d8c'),(c.name||'Committee')+' · '+tr('instalment','qist')+' '+monthLabel(cRoundM(c,r)),today(),{cmt:c.id})}
    c.paid[k]=today();save()},
  cmtdraw:async b=>{const c=CMTS().find(x=>x.id===b.dataset.id);if(!c)return;const r=+b.dataset.r;const taken=new Set(Object.values(c.order||{}));const pool=c.members.filter(m=>!taken.has(m.id));if(!pool.length)return toast(tr('Everyone already has a turn','Sab ki baari tay ho chuki'));
    const w=pool[Math.floor(Math.random()*pool.length)];if(!(await dlg({title:tr('Lucky draw','Qurra andazi'),body:`<div style="text-align:center;margin-top:14px"><div class="mut sm">${tr('from '+pool.length+' names',pool.length+' naamon mein se')}</div><div style="font:700 28px/1.2 Sora,sans-serif;margin-top:8px">${esc(w.name)}</div><div class="mut sm" style="margin-top:6px">${tr('committee for ','')}${esc(monthLabel(cRoundM(c,r)))}${tr('',' ki committee')}</div></div>`,ok:tr('Confirm','Pakka karein')})))return;
    c.order=c.order||{};c.order[r]=w.id;save()},
  cmtpick:async b=>{const c=CMTS().find(x=>x.id===b.dataset.id);if(!c)return;const r=+b.dataset.r;const taken=new Set(Object.values(c.order||{}));const pool=c.members.filter(m=>!taken.has(m.id));
    const v=await dlg({title:tr('Whose committee?','Kis ki committee?'),body:`<div class="list" style="box-shadow:none;margin-top:10px">${pool.map((m,i)=>`<label class="li"><input type="radio" name="m" value="${esc(m.id)}" ${i?'':'checked'}><span>${esc(m.name)}</span></label>`).join('')}</div>`,ok:'Save'});if(!v||!v.m)return;c.order=c.order||{};c.order[r]=v.m;save()},
  cmtgot:async b=>{const c=CMTS().find(x=>x.id===b.dataset.id);if(!c)return;const r=+b.dataset.r;const m=c.members.find(x=>x.id===(c.order||{})[r]);const pot=c.members.length*(+c.amt||0);
    let v={};if(m&&m.me){v=await dlg({title:tr('Committee received ','Committee mili ')+f0(pot),body:`<label class="field" style="margin-top:10px"><span>${tr('Which wallet did it go into?','Kis wallet mein aayi?')}</span><select class="inp" name="acc"><option value="">${tr("Don't add to a wallet",'Wallet mein na daalein')}</option>${walletOpts()}</select></label>`,ok:'Save'});if(!v)return;
      if(v.acc)addTx('income',pot,v.acc,needCat('income',/committee|bc\b/i,'Committee','coins','#6a2d8c'),(c.name||'Committee')+' '+tr('received','mili'),today(),{cmt:c.id})}
    c.got=c.got||{};c.got[r]=today();save();toast(tr('Recorded','Likh diya'))},
  rentadd:()=>openSheet(rentForm()),
  rentopen:b=>{const p=RENTS().find(x=>x.id===b.dataset.id);if(p)openSheet(rentDetail(p))},
  rentedit:b=>{const p=RENTS().find(x=>x.id===b.dataset.id);if(p)openSheet(rentForm(p))},
  rentpay:b=>{const p=RENTS().find(x=>x.id===b.dataset.id);if(p)openSheet(rentPayForm(p))},
  rentpaydel:async b=>{const p=RENTS().find(x=>x.id===b.dataset.id);if(!p||!(await confirmDlg(tr('Delete payment?','Payment delete karein?'),tr('Any wallet entry has to be deleted separately.','Wallet wali entry alag se delete karni hogi.'))))return;p.pays=(p.pays||[]).filter(x=>x.id!==b.dataset.p);save();renderRent()},
  zakat:()=>{closeAll();openSheet(zakatSheet())},
  zknisab:b=>{ZK().nisab=b.dataset.v;save()},
  zakatpay:()=>{const z=zakatCalc();const c=needCat('expense',/charity|sadq|zakat|khair|give|donat/i,'Zakat / Sadqa','heart','#2f8f5b');closeAll();openTx(null,{type:'expense',amount:String(Math.round(z.left||z.due)),cat:c.id,desc:'Zakat'});SH[SH.length-1].isTx=true},
  scanset:()=>openSheet(scanSetSheet()),
  stsset:()=>openSheet(stsSheet()),stsinfo:()=>openSheet(stsSheet()),
  ifiler:b=>{ITX().filer=b.dataset.v==='1';save()},
  ifset:async()=>{const T=ITX();const v=await dlg({title:tr('Tax rates (%)','Tax rates (%)'),msg:tr('If the budget changes, update the rates here.','Budget badle to yahan rate badlein.'),body:['cgtF:CGT filer','cgtN:CGT non-filer','divF:Dividend filer','divN:Dividend non-filer'].map(x=>{const[k,l]=x.split(':');return `<label class="field" style="margin-top:8px"><span>${l}</span><input class="inp" name="${k}" inputmode="decimal" value="${T[k]}"></label>`}).join(''),ok:'Save'});
    if(v){for(const k of ['cgtF','cgtN','divF','divN']){const n=calc(v[k]);if(n>=0&&n<=100)T[k]=n}save()}},
});
Object.assign(CHG,{scanrc:i=>{const f=i.files[0];i.value='';if(!can('scan'))return;scanReceipt(f)}});
/* guard actions by rights */
const GUARD={chat:'ai',settings2:'backup',export:'file',zakat:'zakat',zakatpay:'zakat',admin:'#admin'};
for(const k in GUARD){const f=ACT[k];if(!f)continue;ACT[k]=(b,e)=>{const r=GUARD[k];if(r==='#admin'?!canAdmin():!can(r))return toast(NOPERM());return f(b,e)}}
{const am=ACT.appmode;ACT.appmode=(b,e)=>{const v=b.dataset.v;if(!can(v))return toast(NOPERM());if(v==='cmt'){closeAll();closeTrv();closePlot();return openCmt()}if(v==='rent'){closeAll();closeTrv();closePlot();return openRent()}return am(b,e)}}
{const imp=CHG.import;if(imp)CHG.import=(i,e)=>{if(!can('file')){i.value='';return toast(NOPERM())}return imp(i,e)}}
/* wrap existing views */
{const _iss=invSymSheet;invSymSheet=function(sym){const sh=_iss(sym);const h=sh.html;sh.html=()=>{let out=h();try{const p=invCalc().pos[sym];if(p&&p.qty>0){const i=out.indexOf('<div class="sec">');const add=sellCalcHtml(p);out=i>=0?out.slice(0,i)+add+out.slice(i):out+add}}catch(e){}return out};const af=sh.after;sh.after=el=>{af&&af(el);sellCalcWire(el)};return sh}}
{const _dv=divV;divV=function(c){const h=_dv(c);try{const k=h.indexOf('<p class="mut sm"');const k2=k>=0?h.indexOf('</p>',k)+4:-1;return k2>3?h.slice(0,k2)+divCalHtml(c)+h.slice(k2):divCalHtml(c)+h}catch(e){return h}}}
{const _tx=taxSheet;taxSheet=function(){const sh=_tx();const h=sh.html;sh.live=true;sh.html=()=>{const T=ITX();let c=null;try{c=invCalc()}catch(e){}
  const extra=`<div class="dh">${tr('Filer or non-filer','Filer ya non-filer')}</div>${filerSeg()}<div class="card" style="margin-top:8px"><div class="row"><span class="grow">${tr('CGT (profit on shares)','CGT (shares ka munafa)')}</span><b>${Math.round(cgtRate()*100)}%</b></div><div class="row"><span class="grow">${tr('Dividend tax','Dividend tax')}</span><b>${Math.round(divRate()*100)}%</b></div>
   ${c&&!T.filer?`<div class="mut sm" style="margin-top:6px">${tr('As a filer, so far you would have paid '+f0(c.divTax*(1-(+T.divF)/(+T.divN||1)))+' less tax on dividends.','Filer hote to dividend par ab tak '+f0(c.divTax*(1-(+T.divF)/(+T.divN||1)))+' kam tax katta.')}</div>`:''}<div class="btns"><button class="btn o" data-act="ifset">${ic('edit')} ${tr('Change rates','Rates badlein')}</button></div>
   <p class="mut sm">${tr('Rates under Finance Act 2026: filer CGT and dividend 15%. The non-filer rate is higher (set to 30% here); confirm it from your NCCPL / broker report.','Rates Finance Act 2026 ke mutabiq: filer CGT aur dividend 15%. Non-filer ka rate zyada he (yahan 30% rakha); apni NCCPL / broker report se pakka kar lein.')}</p></div>`;return h()+extra};return sh}}
/* sub-app switching */
{const _cp=closePlot;closePlot=function(){_cp();closeCmt();closeRent()}}
{const _op=openPlot;openPlot=function(){closeCmt();closeRent();_op()}}
{const _r=render;render=function(){_r();renderCmt();renderRent();applyRights()}}
{const _hv=homeV;homeV=function(){let h=_hv();try{const i=h.indexOf('<div class="card ie"');if(i>=0)h=h.slice(0,i)+stsCard()+h.slice(i);
  h=h.replace('<div class="card ie"',(()=>{const nx=can('zakat')?zakatNext():null;return (nx&&nx.days<=15?`<button class="card row" data-act="zakat" style="margin-top:12px;width:100%;text-align:start"><span class="av" style="background:#2f8f5b;color:#fff">${ic('heart')}</span><span class="grow"><b>Zakat ${nx.days?tr('in '+nx.days+' days',nx.days+' din mein'):tr('today','aaj')}</b><div class="mut sm">${esc(dLong(nx.date))} · ${tr('see the calculation','hisaab dekhein')}</div></span>${ic('next','mut')}</button>`:'')+'<div class="card ie"'})());}catch(e){}
  const k=h.indexOf('data-act="chat"',h.indexOf('class="qrow"'));const e2=k>0?h.indexOf('</button>',k):-1;return e2>0?h.slice(0,e2+9)+scanBtn()+h.slice(e2+9):h}}
{const _ms=menuSheet;menuSheet=function(){const sh=_ms();const h=sh.html;sh.html=()=>{let o=h();
  o=o.replace('</div><p class="mut sm" style="margin:6px 4px 0">',`<button data-act="appmode" data-v="cmt" class="${CMTOPEN?'on':''}">${ic('star')}<span><b>Jeb Committee</b><i>${tr('BC, instalments, draw','BC, qistein, qurra')}</i></span></button><button data-act="appmode" data-v="rent" class="${RENTOPEN?'on':''}">${ic('house')}<span><b>${tr('Jeb Rent','Jeb Kiraya')}</b><i>${tr('Tenants, houses','Kirayedar, makaan')}</i></span></button></div><p class="mut sm" style="margin:6px 4px 0">`);
  o=o.replace('data-v="jeb" class="on"',CMTOPEN||RENTOPEN?'data-v="jeb" class=""':'data-v="jeb" class="on"');
  o=o.replace(/(<button class="li" data-act="chat")/,`${mrow('zakat','heart',tr('Zakat calculator','Zakat calculator'),tr('Add up all your wealth and work out zakat','Sab maal jor kar zakat nikalein'))}${mrow('stsset','budget',tr("Today's limit",'Aaj ki hadd'),tr('Daily spending from salary and savings','Tankhwah aur bachat se roz ka kharch'))}${can('scan')?mrow('scanset','camera',tr('Receipt scan','Raseed scan'),tr('Who reads receipts: phone or Gemini','Raseed kaun parhe: phone ya Gemini')):''}$1`);
  o=o.replace('<label class="li" style="cursor:pointer">','<label class="li" data-need="file" style="cursor:pointer">').replace('<button class="li" data-act="export">','<button class="li" data-need="file" data-act="export">');
  if(canAdmin())o=o.replace('<div class="list"><label',`<div class="list">${mrow('admin','lock','Admin',tr('Who sees what, Gmail access','Kis ko kya dikhe, Gmail access'))}</div><div class="list"><label`);
  return o};return sh}}
/* chat: answer committee / rent / zakat questions locally */
{const _cl=chLocal;chLocal=function(q,...a){const s=' '+String(q||'').toLowerCase()+' ';
  if(/ (zakat|zakaat|zakaa) /.test(s)&&/kitn|kya|batao|bata |hisaab|hisab|calcul|nikal|how much|what|\?/.test(s)){const z=zakatCalc();setTimeout(()=>{try{ACT.zakat()}catch(e){}},900);return tr(`Zakatable wealth ${chMoney(z.net)}, nisab ${chMoney(z.nisab)}. `,`Zakat wala maal ${chMoney(z.net)}, nisab ${chMoney(z.nisab)}. `)+(z.due?`Zakat ${chMoney(z.due)}${z.paid?tr(', given this year ',', is saal di ')+chMoney(z.paid):''}.`:tr('Below the nisab, zakat is not due.','Nisab se kam, zakat farz nahi.'))}
  if(/ (committee|committe|kameti|bc|bisi) /.test(s)&&CMTS().length)return CMTS().map(c=>{const t=cStat(c);return `• ${c.name}: ${t.n} members, ${tr('instalment','qist')} ${chMoney(+c.amt)}. Round ${t.cur+1}/${t.n}.`+(t.me?` ${tr('I paid','Maine diya')} ${t.myPaid}/${t.n}. ${tr('My turn','Meri baari')}: ${t.myTurn!=null?monthLabel(cRoundM(c,t.myTurn)):tr('not decided','tay nahi')}.`:'')}).join('\n');
  if(/ (kiraya|kiraye|kirayedar|rent|tenant) /.test(s)&&RENTS().length)return RENTS().filter(p=>!p.end).map(p=>{const t=rentStat(p);return `• ${p.name} (${p.tenant||''}): ${chMoney(t.cur)} ${tr('monthly','mahana')}`+(t.late?`, late ${chMoney(t.late)}`:', '+tr('all received','sab mil gaya'))+'.'}).join('\n');
  return _cl(q,...a)}}
/* restore sub-app on login + rights */
{const _en=enter;enter=function(pid){const a=getApp();_en(pid);applyRights();if(!can(a)){closeInv();closeGold();closeTrv();closePlot();render()}else if(a==='cmt')openCmt();else if(a==='rent')openRent()}}
/* language switch: redraw the new parts too */
{const _sl=setLang;setLang=function(...a){const r=_sl(...a);try{renderCmt();renderRent()}catch(e){}return r}}
gmailGate();

/* dictation wiring */
let dictWired=false;
function wireDict(){if(!DICT||dictWired)return;dictWired=true;try{DICT.onFinal(({text})=>{V.text=(V.text?V.text.trim()+' ':'')+text;const t=document.getElementById('vtext');if(t)t.value=V.text});DICT.onState(({state})=>{V.listening=state==='listening';if(SH.length)refreshSheet()})}catch(e){}}
setInterval(wireDict,1500);

