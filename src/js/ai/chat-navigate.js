/* chat: navigate any section */
const CHSCR={planner:['Yearly events planner (Ramzan, Eid, Bakra Eid)','sheet','planner'],home:['Jeb home','jeb','home'],wallets:['Wallets','jeb','money'],reports:['Reports','jeb','insights'],savings:['Savings/goals','jeb','savings'],history:['History','sheet','hist'],categories:['Categories','sheet','cats'],accounts:['Wallets list','sheet','accounts'],settings:['Settings','sheet','settings2'],menu:['Menu','sheet','settings'],theme:['Theme (Menu)','sheet','settings'],drive:['Google Drive (Menu)','sheet','settings'],invest:['Jeb Invest','inv','port'],invest_analytics:['Invest analytics','inv','ana'],invest_hisaab:['Invest hisaab','inv','dash'],trades:['Invest trades','inv','trades'],gold:['Jeb Gold','gold'],gold_rate:['Gold rate','gold','rate'],travel:['Jeb Travel','trv']};
function chOpen(o){o=o||{};const s=CHSCR[o.screen];if(!s)throw new Error('Unknown screen. Use one of: '+Object.keys(CHSCR).join(', '));closeAll();
  const fake=d=>({dataset:d||{}});
  if(s[1]==='jeb'){closeInv();closeGold();closeTrv();render();ACT.tab(fake({t:s[2]}))}
  else if(s[1]==='sheet'){ACT[s[2]](fake({m:'',type:''}))}
  else if(s[1]==='inv'){closeGold();closeTrv();openInv();ACT.itab(fake({t:s[2]}))}
  else if(s[1]==='gold'){closeInv();closeTrv();openGold();if(s[2]==='rate')ACT.goldrate()}
  else if(s[1]==='trv'){closeInv();closeGold();if(o.from)TQ.from=String(o.from);if(o.to)TQ.to=String(o.to);if(o.date&&/^\d{4}-\d{2}-\d{2}$/.test(o.date))TQ.date=o.date;openTrv();if(TQ.from&&TQ.to&&o.search)setTimeout(trvSearch,200)}
  return 'Opened '+s[0]}
function chOpenLater(o){const s=CHSCR[o&&o.screen];if(!s)throw new Error('Unknown screen. Use one of: '+Object.keys(CHSCR).join(', '));CHGO=o;return 'The app will open '+s[0]+' right after your answer.'}
let CHGO=null;
function chTrades(o){o=o||{};const I=INV();const sym=String(o.symbol||'').toUpperCase(),ty=String(o.type||''),from=String(o.from||'0000'),to=String(o.to||'9999');
  const L=I.trades.filter(t=>(!sym||t.sym===sym||t.sym2===sym)&&(!ty||t.type===ty)&&t.date>=from&&t.date<=to).sort((a,b)=>b.date.localeCompare(a.date));
  return{count:L.length,trades:L.slice(0,50).map(t=>['id:'+t.id,t.date,t.type,t.sym||'',t.qty!=null?'qty '+t.qty:'',t.rate!=null?'@ '+t.rate:'',t.amount!=null?'amount '+Math.round(t.amount):'',t.tax?'tax '+t.tax:'',t.note||''].filter(Boolean).join(' | ')),more:Math.max(0,L.length-50)}}
function chTheme(o){o=o||{};const p={};if(o.theme){const t=THEMES.find(x=>x[0]===String(o.theme).toLowerCase()||x[1].toLowerCase()===String(o.theme).toLowerCase());if(!t)throw new Error('Themes: '+THEMES.map(x=>x[1]).join(', '));Object.assign(p,{id:t[0],main:t[2],acc:t[3]})}
  if(o.main&&/^#[0-9a-f]{6}$/i.test(o.main))Object.assign(p,{id:'custom',main:o.main});if(o.accent&&/^#[0-9a-f]{6}$/i.test(o.accent))Object.assign(p,{id:'custom',acc:o.accent});
  if(['auto','light','dark'].includes(o.mode))p.mode=o.mode;if(o.background){const b=BGS.find(x=>x[0]===String(o.background).toLowerCase()||x[1].toLowerCase()===String(o.background).toLowerCase());if(b)p.bg=b[0]}
  if(!Object.keys(p).length)throw new Error('Nothing to change');setTheme(p);return 'Theme changed (the user can change it back in Menu > Theme)'}
function chGoldRate(o){const r=+(o&&o.rate24);if(!(r>1000))throw new Error('rate24 = 24K price per tola');const G=GOLD();const k='p'+(++CHPN);
  CHP[k]={state:'wait',label:`24K gold rate: ${f0(G.rate24)} → ${f0(r)} per tola`,apply:()=>{const old=G.rate24;G.rate24=r;G.at=today();save();renderGold();return()=>{G.rate24=old;save();renderGold()}}};CHPEND=k;return 'Preview shown; the user must tap confirm.'}
