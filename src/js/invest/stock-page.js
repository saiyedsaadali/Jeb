/* ---------- saad 2026-12-11 v4: one stock page with Analysis, Company, Financials, Dividends, Announcements; all of it saved in the phone for offline ---------- */
const SKT={tab:'ana',per:'year'};const CO={};const OFF={db:null,mem:{}};
function offDb(){if(OFF.db)return OFF.db;OFF.db=new Promise(res=>{try{if(!window.indexedDB)return res(null);const q=indexedDB.open('jeb_off',1);q.onupgradeneeded=()=>{try{q.result.createObjectStore('kv')}catch(e){}};q.onsuccess=()=>res(q.result);q.onerror=()=>res(null)}catch(e){res(null)}});return OFF.db}
async function offGet(k){if(OFF.mem[k])return OFF.mem[k];const db=await offDb();if(!db){try{const v=localStorage.getItem('jo_'+k);return v?JSON.parse(v):null}catch(e){return null}}
  return new Promise(res=>{try{const r=db.transaction('kv').objectStore('kv').get(k);r.onsuccess=()=>res(r.result||null);r.onerror=()=>res(null)}catch(e){res(null)}})}
async function offSet(k,v){OFF.mem[k]=v;const db=await offDb();if(!db){try{localStorage.setItem('jo_'+k,JSON.stringify(v))}catch(e){}return true}
  return new Promise(res=>{try{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>res(true);t.onerror=()=>res(false)}catch(e){res(false)}})}
async function offSetMany(o){Object.assign(OFF.mem,o);const db=await offDb();if(!db){for(const k in o)try{localStorage.setItem('jo_'+k,JSON.stringify(o[k]))}catch(e){}return true}
  return new Promise(res=>{try{const t=db.transaction('kv','readwrite'),st=t.objectStore('kv');for(const k in o)st.put(o[k],k);t.oncomplete=()=>res(true);t.onerror=()=>res(false)}catch(e){res(false)}})}
/* price history: Drive first, the saved copy when offline */
async function skHist(sym){let R;try{R=await phHist(sym);R=await phLive(sym,R)}catch(e){const c=await offGet('ph:'+sym);if(c&&c.R&&c.R.length){R=c.R.slice();R.off=c.at;return R}throw e}
  if(!R||!R.length){const c=await offGet('ph:'+sym);if(c&&c.R&&c.R.length){R=c.R.slice();R.off=c.at;return R}throw{code:'nosym'}}
  offSet('ph:'+sym,{at:Date.now(),R:R.slice(-1300).map(r=>({d:r.d,o:r.o,h:r.h,l:r.l,c:r.c,v:r.v,ld:r.ld,tg:r.tg}))}).catch(()=>{});return R}
const CO_SQL={co:s=>`select * from public.psx_company where symbol='${s}'`,fin:s=>`select * from public.psx_financials where symbol='${s}' order by period_end desc nulls last limit 120`,
  div:s=>`select * from public.psx_dividends where symbol='${s}' order by coalesce(ex_date,announced) desc nulls last limit 200`,ann:s=>`select * from public.psx_announcements where symbol='${s}' order by ann_date desc nulls last limit 200`};
const CO_REST={co:'psx_company?select=*',fin:'psx_financials?select=*&order=period_end.desc.nullslast&limit=120',div:'psx_dividends?select=*&order=ex_date.desc.nullslast&limit=200',ann:'psx_announcements?select=*&order=ann_date.desc.nullslast&limit=200'};
async function coFetch(sym){const out={},bad=[];
  for(const k of ['co','fin','div','ann']){try{let rows;
    if(window.claude&&window.claude.use){if(typeof MCP==='undefined'||!MCP||!MCP.callTool)throw{code:'no_mcp'};const r=await MCP.callTool('Supabase','execute_sql',{project_id:SB_PID,query:CO_SQL[k](sym)},{cache:false});rows=mktParse(r&&r.payload)}
    else{const r=await fetch(SB_URL+'/rest/v1/'+CO_REST[k]+'&symbol=eq.'+encodeURIComponent(sym),{headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY},cache:'no-store'});if(!r.ok)throw{code:'http_'+r.status};rows=await r.json()}
    out[k]=k==='co'?(rows&&rows[0])||null:(rows||[])}catch(e){bad.push(k);out[k]=k==='co'?null:[]}}
  if(bad.length===4)throw{code:'offline'};return out}
function skRedraw(){try{refreshSheet()}catch(e){}try{if(typeof ITAB!=='undefined'&&ITAB==='ana'&&!SH.length)renderInv()}catch(e){}}
function coLoad(sym,force){sym=String(sym||'').toUpperCase();if(!/^[A-Z0-9.\-]{1,15}$/.test(sym))return;const o=CO[sym];if(o&&(o.busy||(!force&&Date.now()-o.t<600000)))return;
  CO[sym]=Object.assign({},o||{},{busy:true,t:Date.now()});
  (async()=>{const c=o&&o.data?null:await offGet('co:'+sym);if(c&&c.data){CO[sym]=Object.assign(CO[sym],{data:c.data,at:c.at,off:true});skRedraw()}
    try{const d=await coFetch(sym);const at=Date.now();CO[sym]=Object.assign(CO[sym],{data:d,at,off:false,err:''});await offSet('co:'+sym,{at,data:d})}
    catch(e){CO[sym].err=(e&&e.code)||'err'}finally{CO[sym].busy=false;CO[sym].t=Date.now()}skRedraw()})()}
/* download every company for offline (GitHub version: all stocks; inside Claude: the ones you hold) */
const COALL={busy:false,n:0,err:'',at:0};
async function coSaveAll(quiet){if(COALL.busy)return;COALL.busy=true;COALL.err='';COALL.n=0;if(!quiet)skRedraw();
  try{const by={};const add=(k,rows)=>{for(const r of rows||[]){const s=String(r.symbol||'').toUpperCase();if(!s)continue;const b=by[s]||(by[s]={co:null,fin:[],div:[],ann:[]});if(k==='co')b.co=r;else b[k].push(r)}};
    if(window.claude&&window.claude.use){let held=[];try{held=invCalc().hold.map(h=>h.sym)}catch(e){}for(const s of held){const d=await coFetch(s).catch(()=>null);if(d)by[s]=d}}
    else{const H={apikey:SB_KEY,Authorization:'Bearer '+SB_KEY};const T={co:'psx_company',fin:'psx_financials',div:'psx_dividends',ann:'psx_announcements'};
      for(const k in T){for(let off=0;off<60000;off+=1000){const r=await fetch(SB_URL+'/rest/v1/'+T[k]+'?select=*&order=symbol&limit=1000&offset='+off,{headers:H,cache:'no-store'});if(!r.ok){if(k==='ann')break;throw{code:'http_'+r.status}}const rows=await r.json();add(k,rows);if(rows.length<1000)break}}}
    const at=Date.now(),put={};for(const s in by){put['co:'+s]={at,data:by[s]};CO[s]=Object.assign(CO[s]||{},{data:by[s],at,off:false,t:at,busy:false})}
    await offSetMany(put);COALL.n=Object.keys(by).length;COALL.at=at;try{localStorage.setItem('jeb_coall',String(at))}catch(e){}if(!quiet)toast(tr(`${COALL.n} companies saved in this phone`,`${COALL.n} companies is phone mein save ho gayin`))}
  catch(e){COALL.err=(e&&e.code)||'err';if(!quiet)toast(tr('Could not download now. Check the internet.','Abhi download nahi hua. Internet check karein.'))}finally{COALL.busy=false}skRedraw()}
function coAuto(){try{if(navigator.onLine===false)return;const last=+localStorage.getItem('jeb_coall')||0;if(Date.now()-last>20*3600000)coSaveAll(true)}catch(e){}}
setTimeout(()=>{try{if(typeof INV==='function'&&INV().trades&&INV().trades.length)coAuto()}catch(e){}},9000);

/* ---- shared formatters ---- */
const skN=v=>v==null||v===''||!isFinite(+v)?null:+v;
const skRs=v=>{v=skN(v);return v==null?'–':(v<0?'-':'')+'Rs '+fmRs(Math.abs(v))};
const skPc=(v,d=1)=>{v=skN(v);return v==null?'–':(v>=0&&d<9?'':'')+v.toFixed(d)+'%'};
const skX=(v,d=2)=>{v=skN(v);return v==null?'–':v.toFixed(d)};
const skDt=d=>d?jD(String(d).slice(0,10)):'–';
const skFacts=sym=>{const o=CO[sym];return (o&&o.data&&o.data.co&&o.data.co.facts)||{}};
function skState(sym){const o=CO[sym];if(!o||(!o.data&&o.busy))return `<div class="card mut sm" style="margin-top:10px">${tr('Loading company data…','Company ka data aa raha he…')}</div>`;
  if(!o.data)return `<div class="card sm" style="margin-top:10px">${tr('Could not load company data. Check the internet; once it loads once, it stays in the phone for offline use.','Company ka data nahi aaya. Internet check karein; ek dafa aa jaye to phone mein offline ke liye save rehta he.')}</div>`;return ''}
function skSaved(sym){const o=CO[sym];if(!o||!o.at)return '';return `<p class="mut sm" style="margin:8px 2px 0">${o.off?tr('Offline: showing the copy saved in this phone','Offline: phone mein save copy dikh rahi he'):tr('Saved in this phone for offline too','Offline ke liye phone mein bhi save he')} · ${new Date(o.at).toLocaleString(LANG==='en'?'en-GB':'en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</p>`}

/* ---- tabs ---- */
const SKTL=()=>[['ana',tr('Analysis','Analysis')],['co',tr('Company','Company')],['fin',tr('Financials','Financials')],['div',tr('Dividends','Dividends')],['ann',tr('Announcements','Announcements')]];
function skBar(sym){return `<div class="sktabs" data-noswipe="1">${SKTL().map(([k,l])=>`<button class="${SKT.tab===k?'on':''}" data-act="sktab" data-v="${k}" data-s="${esc(sym)}">${l}</button>`).join('')}</div>`}
function skPanel(sym,ana){sym=String(sym||'').toUpperCase();coLoad(sym);const t=SKT.tab;
  return `<div class="skp">${skBar(sym)}${t==='ana'?ana():t==='co'?skCo(sym):t==='fin'?skFin(sym):t==='div'?skDiv(sym):skAnn(sym)}</div>`}

/* ---- Company ---- */
function skCo(sym){const st=skState(sym);if(st)return st;const D=CO[sym].data,c=D.co||{},F=c.facts||{};
  const kv=(l,v)=>v==null||v==='–'?'':`<div class="sl"><span class="grow">${l}</span><b class="num">${v}</b></div>`;
  const kp=Array.isArray(c.key_people)?c.key_people:[];
  let h=`<div class="card" style="margin-top:10px"><div class="row">${symBadge(sym)}<span class="grow"><b class="mont">${esc(c.name||sym)}</b><div class="mut sm">${esc([c.sector,c.industry].filter(Boolean).join(' · '))}</div></span></div>
   ${c.profile?`<p class="sm" style="margin:10px 0 0">${esc(c.profile)}</p>`:''}
   ${kv(tr('Market cap','Market cap'),c.market_cap?skRs(c.market_cap):null)}${kv(tr('Total shares','Kul shares'),c.shares?fmV(c.shares):null)}${kv(tr('Free float (shares that trade)','Free float (jo shares market mein bikte hain)'),c.free_float?fmV(c.free_float)+(c.free_float_pct?' · '+skPc(c.free_float_pct):''):null)}
   ${kv(tr('Employees','Mulazim'),c.employees?fmV(c.employees):null)}${kv(tr('Year end','Saal ka khatma'),c.fy_end||null)}${kv(tr('Auditor','Auditor'),c.auditor?esc(c.auditor):null)}${kv(tr('Registrar','Registrar'),c.registrar?esc(c.registrar):null)}
   ${c.address?kv(tr('Address','Pata'),`<span style="font-weight:400">${esc(c.address)}</span>`):''}${c.website&&/^https?:\/\/[^\s"<>]+$/.test(c.website)?kv(tr('Website','Website'),`<span style="font-weight:400">${esc(c.website.replace(/^https?:\/\//,''))}</span>`):''}
   ${kp.length?`<div class="mut sm" style="margin-top:10px">${tr('Key people','Ahem log')}</div>${kp.slice(0,8).map(p=>`<div class="sl"><span class="grow">${esc(p.name||p[0]||'')}</span><span class="mut sm">${esc(p.role||p[1]||'')}</span></div>`).join('')}`:''}</div>`;
  const rows=[[tr('P/E (price ÷ yearly earnings)','P/E (qeemat ÷ saal ki kamai)'),skX(F.price_earnings_ttm,1)],[tr('EPS (earning per share, last 12 months)','EPS (fi share kamai, pichle 12 mahine)'),F.earnings_per_share_basic_ttm!=null?'Rs '+skX(F.earnings_per_share_basic_ttm):'–'],
    [tr('Price ÷ book value','Qeemat ÷ book value'),skX(F.price_book_fq)],[tr('Book value per share','Fi share book value'),F.book_value_per_share_fq!=null?'Rs '+skX(F.book_value_per_share_fq):'–'],
    [tr('Dividend yield','Dividend yield'),skPc(F.dividends_yield_current??F.dividends_yield)],[tr('Part of profit paid as dividend','Munafe ka kitna hissa dividend'),skPc(F.dividend_payout_ratio_ttm)],
    [tr('Sales (last 12 months)','Sales (pichle 12 mahine)'),skRs(F.total_revenue_ttm)],[tr('Net profit (last 12 months)','Khalis munafa (pichle 12 mahine)'),skRs(F.net_income_ttm)],
    [tr('Sales growth vs last year','Sales pichle saal se'),skPc(F.total_revenue_yoy_growth_ttm)],[tr('Profit growth vs last year','Munafa pichle saal se'),skPc(F.net_income_yoy_growth_ttm)],
    [tr('Gross margin','Gross margin'),skPc(F.gross_margin_ttm)],[tr('Operating margin','Operating margin'),skPc(F.operating_margin_ttm)],[tr('Net margin','Net margin'),skPc(F.net_margin_ttm)],
    [tr('Return on equity (ROE)','Malikon ke paise par munafa (ROE)'),skPc(F.return_on_equity_fq)],[tr('Return on assets','Assets par munafa'),skPc(F.return_on_assets_fq)],
    [tr('Debt ÷ equity','Qarz ÷ equity'),skX(F.debt_to_equity_fq)],[tr('Current ratio','Current ratio'),skX(F.current_ratio_fq)],[tr('Total debt','Kul qarz'),skRs(F.total_debt_fq)],[tr('Cash','Cash'),skRs(F.cash_n_short_term_invest_fq)],
    [tr('Total assets','Kul assets'),skRs(F.total_assets_fq)],[tr('Equity','Equity'),skRs(F.total_equity_fq)],[tr('Beta (swing vs market)','Beta (market ke muqable utaar-charhao)'),skX(F.beta_1_year)],
    [tr('Last results','Pichla result'),F.earnings_release_date?skDt(new Date(F.earnings_release_date*1000).toISOString()):'–'],[tr('Next results (expected)','Agla result (andaza)'),F.earnings_release_next_date?skDt(new Date(F.earnings_release_next_date*1000).toISOString()):'–']].filter(x=>x[1]&&x[1]!=='–');
  h+=rows.length?`<div class="card" style="margin-top:10px"><b class="mont">${tr('Key numbers','Ahem number')}</b>${rows.map(x=>kv(x[0],x[1])).join('')}</div>`:`<div class="card mut sm" style="margin-top:10px">${tr('Numbers for this company have not been collected yet. They fill in by themselves every day.','Is company ke number abhi jama nahi hue. Yeh roz khud bharte hain.')}</div>`;
  h+=`<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn o s" style="width:auto" data-act="skall">${COALL.busy?tr('Saving…','Save ho raha he…'):tr('Save all companies for offline','Sab companies offline ke liye save karein')}</button></div>`;
  return h+skSaved(sym)}

/* ---- Financials ---- */
const skSh=v=>{v=skN(v);if(v==null)return '–';const a=Math.abs(v),g=v<0?'-':'';return a>=1e9?g+(a/1e9).toFixed(a>=1e11?0:1)+'B':a>=1e6?g+(a/1e6).toFixed(a>=1e8?0:1)+'M':a>=1e3?g+(a/1e3).toFixed(0)+'K':g+a.toFixed(2)};
function skBars(rows,key,o){o=o||{};const v=rows.map(r=>skN(r[key])).reverse(),lab=rows.map(r=>r.period).reverse();if(v.filter(x=>x!=null).length<2)return '';
  const fmt=o.fmt||skRs,W=340,H=164,T=22,B=20,mx=Math.max(0,...v.map(x=>x||0)),mn=Math.min(0,...v.map(x=>x||0)),sp=(mx-mn)||1,n=v.length,bw=(W-12)/n;const Y=x=>T+(H-T-B)*(1-(x-mn)/sp);
  const col=x=>o.color||(x>=0?'var(--grn)':'var(--red)');
  return `<svg class="jfit" viewBox="0 0 ${W} ${H}" style="width:100%;margin-top:8px" role="img" aria-label="${esc(o.label||tr('Net profit chart','Munafe ka chart'))}"><line x1="6" x2="${W-6}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" style="stroke:var(--line)"/>${v.map((x,i)=>x==null?'':`<rect x="${(6+i*bw+bw*0.15).toFixed(1)}" y="${Math.min(Y(x),Y(0)).toFixed(1)}" width="${(bw*0.7).toFixed(1)}" height="${Math.max(1,Math.abs(Y(x)-Y(0))).toFixed(1)}" rx="2" style="fill:${col(x)}" opacity=".78"><title>${esc(lab[i])}: ${fmt(x)}</title></rect>`).join('')}
   ${n<=12?v.map((x,i)=>x==null?'':`<text x="${(6+i*bw+bw/2).toFixed(1)}" y="${(x>=0?Y(x)-3:Y(x)+9).toFixed(1)}" font-size="7.5" text-anchor="middle" style="fill:var(--ink)">${esc(skSh(x))}</text>`).join(''):''}
   ${v.map((x,i)=>n<=12||i%2===0?`<text x="${(6+i*bw+bw/2).toFixed(1)}" y="${H-5}" font-size="8.5" text-anchor="middle" style="fill:var(--mut)">${esc(String(lab[i]).replace(/^(\d{4})-/,'$1 ').slice(0,8))}</text>`:'').join('')}</svg>`}
/* same quarter (or year) one year back, for "vs last year" */
function skYoY(rows,r){if(!r)return null;const m=String(r.period).match(/^(\d{4})(-Q[1-4])?$/);if(!m)return null;const want=(+m[1]-1)+(m[2]||'');return rows.find(x=>x.period===want)||null}
function skFinTop(rows,per){const r=rows[0];if(!r)return '';const p=skYoY(rows,r),ch=(k)=>{const a=skN(r[k]),b=p?skN(p[k]):null;if(a==null||b==null||!b)return '';const c=(a/Math.abs(b)-1)*100;return ` <span class="${c>=0?'grn':'red'}" style="font-size:11px">${c>=0?'▲':'▼'}${Math.abs(c).toFixed(0)}%</span>`};
  const np=skN(r.net_profit);
  return `<div class="card" style="margin-top:10px"><b class="mont">${tr('Latest','Sab se naya')} ${per==='year'?tr('year','saal'):tr('quarter','quarter')}: ${esc(r.period)}</b>${r.period_end?` <span class="mut sm">(${skDt(r.period_end)} ${tr('end','tak')})</span>`:''}
   <div class="kp3" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px">
   <div><div class="mut sm">${np!=null&&np<0?tr('Loss','Nuqsan'):tr('Profit','Munafa')}</div><b class="${np!=null&&np<0?'red':'grn'}">${skRs(r.net_profit)}</b>${ch('net_profit')}</div>
   <div><div class="mut sm">EPS</div><b>${skX(r.eps)}</b>${ch('eps')}</div>
   <div><div class="mut sm">${tr('Sales','Sales')}</div><b>${skRs(r.revenue)}</b>${ch('revenue')}</div></div>
   ${p?`<div class="mut sm" style="margin-top:6px">${tr('Arrows compare with','Teer muqabla karte hain')} ${esc(p.period)} ${tr('(same period last year)','(pichle saal yahi muddat)')}</div>`:''}</div>`}
function skFin(sym){const st=skState(sym);if(st)return st;const all=CO[sym].data.fin||[];const per=SKT.per;
  const rows=all.filter(r=>r.period_type===per).sort((a,b)=>String(b.period_end||b.period).localeCompare(String(a.period_end||a.period))).slice(0,per==='year'?10:12);
  let h=`<div class="seg3"><button data-act="skper" data-v="year" class="${per==='year'?'on':''}">${tr('Yearly','Saalana')}</button><button data-act="skper" data-v="quarter" class="${per==='quarter'?'on':''}">${tr('Quarterly','Quarterly')}</button></div>`;
  if(!rows.length)return h+`<div class="card mut sm" style="margin-top:10px">${tr('No results saved for this company yet. They are collected every day; PSX results come from your PC.','Is company ke results abhi save nahi. Yeh roz jama hote hain; PSX ke results aap ke PC se aate hain.')}</div>`+skSaved(sym);
  const g=(i,k)=>{const a=skN(rows[i][k]),b=rows[i+1]?skN(rows[i+1][k]):null;if(a==null||b==null||!b)return '';const p=(a/Math.abs(b)-1)*100;return `<div class="${p>=0?'grn':'red'}" style="font-size:10.5px">${p>=0?'▲':'▼'}${Math.abs(p).toFixed(0)}%</div>`};
  h+=skFinTop(rows,per)+`<div class="card" style="margin-top:10px"><b class="mont">${tr('Profit / loss','Munafa / nuqsan')} · ${per==='year'?tr('by year','saal ba saal'):tr('by quarter','quarter ba quarter')}</b>${skBars(rows,'net_profit',{label:tr('Profit and loss chart','Munafe aur nuqsan ka chart')})}</div>
   <div class="card" style="margin-top:10px"><b class="mont">EPS · ${per==='year'?tr('by year','saal ba saal'):tr('by quarter','quarter ba quarter')}</b>${skBars(rows,'eps',{fmt:v=>'Rs '+skX(v),label:tr('EPS chart','EPS ka chart')})}</div>
   <div class="card" style="margin-top:10px"><b class="mont">${tr('Sales','Sales')} · ${per==='year'?tr('by year','saal ba saal'):tr('by quarter','quarter ba quarter')}</b>${skBars(rows,'revenue',{color:'var(--brand)',label:tr('Sales chart','Sales ka chart')})}</div>
   <div class="card" style="margin-top:10px;overflow-x:auto"><table class="sktbl"><thead><tr><th>${tr('Period','Muddat')}</th><th>${tr('Sales','Sales')}</th><th>${tr('Net profit','Munafa')}</th><th>EPS</th>${per==='year'?`<th>${tr('Dividend / share','Dividend / share')}</th>`:''}</tr></thead><tbody>
   ${rows.map((r,i)=>`<tr><td>${esc(r.period)}${r.period_end?`<div class="mut" style="font-size:10.5px">${skDt(r.period_end)}</div>`:''}</td><td class="num">${skRs(r.revenue)}${g(i,'revenue')}</td><td class="num ${skN(r.net_profit)<0?'red':''}">${skRs(r.net_profit)}${g(i,'net_profit')}</td><td class="num">${skX(r.eps)}${g(i,'eps')}</td>${per==='year'?`<td class="num">${r.extra&&r.extra.dps!=null?'Rs '+skX(r.extra.dps):'–'}</td>`:''}</tr>`).join('')}</tbody></table></div>`;
  const bs=rows.filter(r=>skN(r.total_assets)!=null||skN(r.equity)!=null);
  if(bs.length)h+=`<div class="card" style="margin-top:10px;overflow-x:auto"><b class="mont">${tr('Balance sheet','Balance sheet')}</b><table class="sktbl" style="margin-top:6px"><thead><tr><th>${tr('Period','Muddat')}</th><th>${tr('Assets','Assets')}</th><th>${tr('Liabilities','Liabilities')}</th><th>${tr('Debt','Qarz')}</th><th>${tr('Equity','Equity')}</th></tr></thead><tbody>
   ${bs.map(r=>`<tr><td>${esc(r.period)}</td><td class="num">${skRs(r.total_assets)}</td><td class="num">${skRs(r.total_liabilities)}</td><td class="num">${skRs(r.total_debt)}</td><td class="num">${skRs(r.equity)}</td></tr>`).join('')}</tbody></table></div>`;
  return h+skSaved(sym)}

/* ---- Dividends ---- */
function skDiv(sym){const st=skState(sym);if(st)return st;const D=CO[sym].data,L=(D.div||[]).slice().sort((a,b)=>String(b.ex_date||b.announced||'').localeCompare(String(a.ex_date||a.announced||'')));
  const yr=(D.fin||[]).filter(r=>r.period_type==='year'&&r.extra&&r.extra.dps!=null).sort((a,b)=>String(b.period).localeCompare(String(a.period))).slice(0,8);
  const F=(D.co&&D.co.facts)||{};const kind=k=>({cash:tr('Cash','Naqad'),bonus:tr('Bonus shares','Bonus shares'),right:tr('Right shares','Right shares')})[k]||esc(k||'');
  let h=`<div class="card" style="margin-top:10px"><b class="mont">${tr('Dividend history','Dividend ki history')}</b>${F.dividends_yield_current!=null?`<div class="mut sm" style="margin-top:4px">${tr('Yield now','Abhi ka yield')}: <b>${skPc(F.dividends_yield_current)}</b></div>`:''}
   ${L.length?L.map(r=>`<div class="sl"><span class="grow"><b>${r.per_share!=null?'Rs '+skX(r.per_share):r.percent!=null?skX(r.percent,0)+'%':esc(r.details||'')}</b> <span class="tagx">${kind(r.kind)}</span>${r.period?` <span class="mut sm">${esc(r.period)}</span>`:''}<div class="mut sm">${r.ex_date?tr('Ex date','Ex date')+' '+skDt(r.ex_date):''}${r.book_from?' · '+tr('Book closure','Book closure')+' '+skDt(r.book_from)+(r.book_to?' – '+skDt(r.book_to):''):''}${!r.ex_date&&r.announced?tr('Announced','Elaan')+' '+skDt(r.announced):''}</div>${r.details&&r.per_share!=null?`<div class="mut sm">${esc(r.details)}</div>`:''}</span></div>`).join(''):`<p class="mut sm" style="margin:8px 0 0">${tr('No dividend records saved yet for this company.','Is company ke dividend record abhi save nahi.')}</p>`}</div>`;
  if(yr.length)h+=`<div class="card" style="margin-top:10px"><b class="mont">${tr('Dividend per share by year','Saal ba saal fi share dividend')}</b>${yr.map(r=>`<div class="sl"><span class="grow">${esc(r.period)}</span><b class="num">Rs ${skX(r.extra.dps)}</b></div>`).join('')}</div>`;
  h+=`<div class="row" style="gap:8px;margin-top:10px"><button class="btn o s" style="width:auto" data-act="syman" data-v="divp" data-s="${esc(sym)}">${tr('Next dividend estimate','Agle dividend ka andaza')}</button></div>`;
  return h+skSaved(sym)}

/* ---- Announcements ---- */
function skAnn(sym){const st=skState(sym);if(st)return st;const L=(CO[sym].data.ann||[]).slice().sort((a,b)=>String(b.ann_date||'').localeCompare(String(a.ann_date||''))||String(b.ann_time||'').localeCompare(String(a.ann_time||'')));
  const ok=u=>/^https:\/\/dps\.psx\.com\.pk\/[^\s"<>]*$/.test(String(u||''));
  return `<div class="card" style="margin-top:10px"><b class="mont">${tr('Company announcements','Company ke elaanat')}</b><div class="mut sm" style="margin-top:2px">${tr('From PSX, refreshed every day.','PSX se, roz naye aate hain.')}</div>
   ${L.length?L.slice(0,80).map(r=>`<div class="sl" style="align-items:flex-start"><span class="grow"><b class="sm">${esc(r.title)}</b><div class="mut sm">${skDt(r.ann_date)}${r.ann_time?' · '+esc(r.ann_time):''}${r.category?` · <span class="tagx">${esc(r.category)}</span>`:''}</div></span>${ok(r.url)?`<a class="btn o s" style="width:auto" href="${esc(r.url)}" target="_blank" rel="noopener">${tr('Open','Kholein')}</a>`:''}</div>`).join(''):`<p class="mut sm" style="margin:8px 0 0">${tr('No announcements saved yet. They come from PSX through your PC every day.','Abhi koi elaan save nahi. Yeh roz aap ke PC ke zariye PSX se aate hain.')}</p>`}</div>`+skSaved(sym)}

