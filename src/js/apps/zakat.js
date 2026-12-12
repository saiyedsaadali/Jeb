/* ---------- Zakat ---------- */
const HM=['Muharram','Safar','Rabi ul Awwal','Rabi us Sani','Jamadi ul Awwal','Jamadi us Sani','Rajab','Shaban','Ramzan','Shawwal','Zul Qada','Zul Hijja'];
function hijri(s){try{const o={};for(const x of new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'}).formatToParts(pd(s)))o[x.type]=x.value;return{d:+o.day,m:+o.month,y:parseInt(o.year)}}catch(e){return null}}
const hLabel=h=>h?h.d+' '+HM[h.m-1]+' '+h.y:'';
function zakatNext(){const Z=ZK();if(!Z.hm)return null;for(let i=0;i<400;i++){const s=addDays(today(),i);const h=hijri(s);if(h&&h.m===+Z.hm&&h.d>=+Z.hd)return{date:s,days:i}}return null}
const ZK=()=>{if(!S.zakat)S.zakat={silver:'',nisab:'silver',owed:true,shares:true,gold:true,plots:false,extra:{},hm:9,hd:1};return S.zakat};
function zakatCalc(){const Z=ZK();const b=bal();const money=S.accounts.filter(a=>a.kind!=='person').reduce((x,a)=>x+Math.max(0,b[a.id]||0),0);
  const owed=S.accounts.filter(a=>a.kind==='person').reduce((x,a)=>x+Math.max(0,b[a.id]||0),0),owe=Math.max(0,-S.accounts.filter(a=>a.kind==='person').reduce((x,a)=>x+Math.min(0,b[a.id]||0),0));
  let gold=0;try{gold=(S.gold&&S.gold.items||[]).reduce((a,x)=>a+gVal(x),0)}catch(e){}
  let shares=0;try{if(INV().trades.length){const c=invCalc();shares=c.holdVal+(c.cbOn||c.dep>0?Math.max(0,c.cash):0)}}catch(e){}
  let plots=0;try{plots=PLOTS().reduce((a,p)=>a+plotStat(p).paid,0)}catch(e){}
  const X=Z.extra||{};const ex=['silverV','biz','other'].reduce((a,k)=>a+(+X[k]||0),0),dues=+X.dues||0;
  const assets=money+(Z.owed?owed:0)+(Z.gold?gold:0)+(Z.shares?shares:0)+(Z.plots?plots:0)+ex;const liab=owe+dues;const net=Math.max(0,assets-liab);
  const goldTola=(()=>{try{return +GOLD().rate24||0}catch(e){return 0}})();const nGold=goldTola*7.5,nSilver=(+Z.silver||0)*52.5;
  const nisab=Z.nisab==='gold'||!nSilver?nGold:nSilver;const due=nisab>0&&net>=nisab?net*0.025:0;
  const y354=addDays(today(),-354);const paid=S.txs.filter(t=>t.type==='expense'&&t.date>=y354&&(t.zakat||/zakat|zakaat|زکوٰۃ|زکوة/i.test(t.desc||''))).reduce((a,t)=>a+t.amount,0);
  return{money,owed,owe,gold,shares,plots,ex,dues,assets,liab,net,nGold,nSilver,nisab,due,paid,left:Math.max(0,due-paid),useSilver:Z.nisab!=='gold'&&!!nSilver}}
function zakatSheet(){return{title:tr('Zakat calculator','Zakat calculator'),live:true,html:()=>{const Z=ZK(),z=zakatCalc();const X=Z.extra||{};const nx=zakatNext();const h=hijri(today());
  const chk=(k,l,v)=>`<label class="zrow"><input type="checkbox" data-zk="${k}" ${Z[k]?'checked':''}><span class="grow">${l}</span><b class="num">${f0(v)}</b></label>`;
  const inp=(k,l)=>`<label class="zrow"><span class="grow">${l}</span><input class="inp" style="width:120px;min-height:40px" inputmode="decimal" data-zx="${k}" value="${X[k]||''}" placeholder="0"></label>`;
  return `<div class="ph" style="margin-top:14px"><div class="mut2">${tr('Your zakat','Aap par zakat')}</div><b class="num" style="display:block;color:#fff;font:700 32px/1.15 Sora,sans-serif;margin-top:4px">${f0(z.due)}</b><div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap"><span><b class="num">${f0(z.net)}</b><div class="mut2">${tr('Zakatable wealth','Zakat wala maal')}</div></span><span><b class="num">${f0(z.nisab)}</b><div class="mut2">Nisab (${z.useSilver?tr('silver','chandi'):tr('gold','sona')})</div></span>${z.paid?`<span><b class="num">${f0(z.paid)}</b><div class="mut2">${tr('Given this year','Is saal di')}</div></span>`:''}</div></div>
   ${z.nisab&&z.net<z.nisab?`<div class="card" style="margin-top:10px">${tr('Your wealth is below the nisab, so zakat is not due.','Aap ka maal nisab se kam he, is liye zakat farz nahi banti.')}</div>`:''}
   ${z.due>0?`<div class="btns"><button class="btn" data-act="zakatpay">${ic('heart')} ${tr('I gave zakat','Zakat di')} (${f0(z.left||z.due)})</button></div>`:''}
   <div class="dh">${tr('Wealth (tick = included)','Maal (tick = shamil)')}</div><div class="card">
    <div class="zrow"><span class="grow">${tr('Cash and bank','Cash aur bank')}</span><b class="num">${f0(z.money)}</b></div>
    ${chk('owed',tr('Money people owe you (will come back)','Logon pe udhaar (wapas milna he)'),z.owed)}${chk('gold',tr('Gold (Jeb Gold)','Sona (Jeb Gold)'),z.gold)}${chk('shares',tr('Shares + broker cash (Jeb Invest)','Shares + broker cash (Jeb Invest)'),z.shares)}${chk('plots',tr('Plots bought to sell (amount paid)','Plots jo bechne ki niyat se liye (diya hua)'),z.plots)}
    ${inp('silverV',tr('Value of silver','Chandi ki qeemat'))}${inp('biz',tr('Business goods / stock','Karobar ka maal / stock'))}${inp('other',tr('Other (dollars, money in a committee, etc.)','Baqi (dollar, committee mein jama, waghera)'))}</div>
   <div class="dh">${tr('Minus','Minus')}</div><div class="card"><div class="zrow"><span class="grow">${tr('Money you owe people','Aap pe udhaar')}</span><b class="num">${f0(z.owe)}</b></div>${inp('dues',tr('Bills / loans due now','Abhi dene wale bill / qarz'))}</div>
   <div class="dh">Nisab</div><div class="card">
    <div class="zrow"><span class="grow">${tr('Gold 7.5 tola','Sona 7.5 tola')} (rate ${f0(z.nGold/7.5)})</span><b class="num">${f0(z.nGold)}</b></div>
    <label class="zrow"><span class="grow">${tr('Silver rate (1 tola)','Chandi ka rate (1 tola)')}</span><input class="inp" style="width:120px;min-height:40px" inputmode="decimal" data-zs="1" value="${Z.silver||''}" placeholder="${tr('enter','likhein')}"></label>
    <div class="zrow"><span class="grow">${tr('Silver 52.5 tola','Chandi 52.5 tola')}</span><b class="num">${z.nSilver?f0(z.nSilver):'—'}</b></div>
    <div class="fseg" style="margin-top:8px"><button data-act="zknisab" data-v="silver" class="${Z.nisab!=='gold'?'on':''}">${tr('By silver','Chandi se')}</button><button data-act="zknisab" data-v="gold" class="${Z.nisab==='gold'?'on':''}">${tr('By gold','Sona se')}</button></div>
    <p class="mut sm" style="margin-top:8px">${tr('Most scholars advise using the silver nisab (the lower one). The gold rate comes from Jeb Gold.','Zyada tar ulama chandi ka nisab (kam wala) lene ko kehte hain. Sone ka rate Jeb Gold se aata he.')}</p></div>
   <div class="dh">${tr('Zakat date','Zakat ki tareekh')}</div><div class="card"><div class="mut sm">${tr('Today','Aaj')}: ${esc(hLabel(h))}</div>
    <div class="row" style="gap:8px;margin-top:8px"><select class="inp" style="width:30%" data-zh="hd">${Array.from({length:30},(_,i)=>`<option ${+Z.hd===i+1?'selected':''}>${i+1}</option>`).join('')}</select><select class="inp grow" data-zh="hm">${HM.map((m,i)=>`<option value="${i+1}" ${+Z.hm===i+1?'selected':''}>${m}</option>`).join('')}</select></div>
    ${nx?`<div style="margin-top:8px">${tr('Next zakat','Agli zakat')}: <b>${esc(dLong(nx.date))}</b> (${nx.days} ${tr('days','din')})</div>`:''}</div>
   <p class="mut sm" style="margin:10px 2px 24px">${tr('This is an estimate: 2.5% of wealth above the nisab that you have held for a year. Your home, car and things you use are not included. If unsure, ask a scholar.','Yeh hisaab andaza he: 2.5% us maal par jo nisab se zyada ho aur saal guzar chuka ho. Ghar, gaari, istemal ki cheezein shamil nahi. Shak ho to apne aalim se poochein.')}</p>`},
  after:el=>{const Z=ZK();const re=()=>{save()};
   el.querySelectorAll('[data-zk]').forEach(i=>i.addEventListener('change',()=>{Z[i.dataset.zk]=i.checked;re()}));
   el.querySelectorAll('[data-zx]').forEach(i=>i.addEventListener('change',()=>{Z.extra=Z.extra||{};Z.extra[i.dataset.zx]=calc(i.value)||0;re()}));
   el.querySelectorAll('[data-zs]').forEach(i=>i.addEventListener('change',()=>{Z.silver=calc(i.value)||'';re()}));
   el.querySelectorAll('[data-zh]').forEach(i=>i.addEventListener('change',()=>{Z[i.dataset.zh]=+i.value;re()}))}}}

