/* ---------- Jeb Travel ---------- */
let TRVOPEN=false,TRES=null,TBUSY=false;const TQ={from:'',to:'',date:'',nights:2,pax:1};
const TRV=()=>{if(!S.travel)S.travel={home:'',recent:[]};return S.travel};
const isoAdd=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
function openTrv(){closePlot();TRVOPEN=true;$('#trvapp').hidden=false;setApp('trv');TRV();if(!TQ.date)TQ.date=isoAdd(today(),7);renderTrv()}
function closeTrv(){TRVOPEN=false;const g=$('#trvapp');if(g)g.hidden=true}
const PKCITY={karachi:'KHI',lahore:'LHE',islamabad:'ISB',rawalpindi:'ISB',peshawar:'PEW',quetta:'UET',multan:'MUX',faisalabad:'LYP',sialkot:'SKT',skardu:'KDU',gilgit:'GIL',hyderabad:'HDD',sukkur:'SKZ','rahim yar khan':'RYK','bahawalpur':'BHV','dera ghazi khan':'DEA',turbat:'TUK',gwadar:'GWD',chitral:'CJL',dubai:'DXB',jeddah:'JED',riyadh:'RUH',doha:'DOH',makkah:'JED',madinah:'MED',istanbul:'IST',london:'LHR',bangkok:'BKK','kuala lumpur':'KUL',baku:'GYD'};
const PKBUS=['karachi','lahore','islamabad','rawalpindi','peshawar','multan','faisalabad','hyderabad','sukkur','quetta','sialkot','bahawalpur','gujranwala','abbottabad','murree','swat','mingora','naran','gilgit','skardu','sargodha','sahiwal','rahim yar khan','dera ghazi khan','mardan','jhelum','gujrat','chitral','muzaffarabad'];
const tKey=c=>String(c||'').trim().toLowerCase();
function trvLinks(q){const enc=encodeURIComponent,fr=q.from.trim(),to=q.to.trim(),d=q.date,out=isoAdd(d,+q.nights||1),pax=+q.pax||1;const fa=PKCITY[tKey(fr)],ta=PKCITY[tKey(to)];const dom=PKBUS.includes(tKey(fr))&&PKBUS.includes(tKey(to));
  const L={fly:[],road:[],hotel:[]};
  L.fly.push({n:'Google Flights',s:'Sab airlines ke kiraye ek jagah',u:`https://www.google.com/travel/flights?q=${enc(`Flights from ${fr} to ${to} on ${d}`)}`});
  L.fly.push({n:'Sastaticket.pk',s:'PIA, Airblue, AirSial, Fly Jinnah, SereneAir',u:'https://www.sastaticket.pk/'});
  L.fly.push({n:'Bookme.pk flights',s:'Pakistan ki domestic flights',u:'https://bookme.pk/flights'});
  if(fa&&ta)L.fly.push({n:'Skyscanner',s:`${fa} → ${ta}`,u:`https://www.skyscanner.com/transport/flights/${fa.toLowerCase()}/${ta.toLowerCase()}/${d.slice(2).replace(/-/g,'')}/?adultsv2=${pax}`});
  if(dom){L.road.push({n:'Bookme.pk bus',s:'Daewoo, Faisal Movers, Skyways, Bilal… sab ke kiraye',u:'https://bookme.pk/bus'});
    L.road.push({n:'Daewoo Express',s:'Seedha Daewoo se ticket',u:'https://daewoo.com.pk/'});
    L.road.push({n:'Faisal Movers',s:'Seedha Faisal Movers se',u:'https://faisalmovers.com/'});
    L.road.push({n:'Pakistan Railways',s:'Train ticket (Rabta app / website)',u:'https://pakrail.gov.pk/'});
    L.road.push({n:'Bookme.pk train',s:'Train ke kiraye',u:'https://bookme.pk/trains'})}
  L.road.push({n:'Google Maps',s:'Car se raasta aur waqt',u:`https://www.google.com/maps/dir/?api=1&origin=${enc(fr)}&destination=${enc(to)}`});
  L.hotel.push({n:'Booking.com',s:`${d} se ${out}, ${pax} log`,u:`https://www.booking.com/searchresults.html?ss=${enc(to)}&checkin=${d}&checkout=${out}&group_adults=${pax}&no_rooms=1`});
  L.hotel.push({n:'Agoda',s:'Hotels aur guest houses',u:`https://www.agoda.com/search?textToSearch=${enc(to)}&checkIn=${d}&checkOut=${out}&adults=${pax}&rooms=1`});
  L.hotel.push({n:'Google Hotels',s:'Kai sites ke rate ek sath',u:`https://www.google.com/travel/hotels/${enc(to)}?q=${enc('hotels in '+to)}&dates=${d},${out}`});
  if(dom)L.hotel.push({n:'Bookme.pk hotels',s:'Pakistan ke hotels',u:'https://bookme.pk/hotels'});
  return L}
const tLink=x=>`<a class="tlink" href="${esc(x.u)}" target="_blank" rel="noopener"><span class="grow"><b>${esc(x.n)}</b><div class="s">${esc(x.s)}</div></span>${ic('next')}</a>`;
function renderTrv(){if(!TRVOPEN)return;const T=TRV(),q=TQ;
  const rec=(T.recent||[]).slice(0,4);
  let h=`<form class="tq" id="tqf"><div class="tq2"><label class="field"><span>Kahan se</span><input class="inp" name="from" value="${esc(q.from)}" placeholder="Karachi" required></label><label class="field"><span>Kahan jana he</span><input class="inp" name="to" value="${esc(q.to)}" placeholder="Lahore, Dubai…" required></label></div>
   <div class="row" style="justify-content:flex-end;margin:-4px 0 2px"><button type="button" class="icb" data-act="trvswap" aria-label="Swap" style="color:#fff">${ic('swap')}</button></div>
   <div class="tq2" style="grid-template-columns:1.4fr 1fr 1fr"><label class="field"><span>Tareekh</span><input class="inp" type="date" name="date" value="${esc(q.date)}" required></label><label class="field"><span>Raatein</span><input class="inp" name="nights" inputmode="numeric" value="${+q.nights||1}"></label><label class="field"><span>Log</span><input class="inp" name="pax" inputmode="numeric" value="${+q.pax||1}"></label></div>
   <div class="btns" style="margin-top:6px"><button class="btn" ${TBUSY?'disabled':''}>${ic('search')} ${TBUSY?'Dhoond raha hun…':'Kiraye aur hotels dekhein'}</button></div></form>`;
  if(rec.length&&!q.to)h+=`<div class="dh">Pichli searches</div><div class="list" style="margin-top:8px">${rec.map((r,i)=>`<button class="li" data-act="trvrec" data-i="${i}">${ic('pin')}<span class="grow"><div class="t">${esc(r.from)} → ${esc(r.to)}</div><div class="s">${esc(r.date)} · ${+r.nights} raat · ${+r.pax} log</div></span></button>`).join('')}</div>`;
  if(TRES)h+=trvResults(TRES);
  $('#tview').innerHTML=h;
  $('#tqf').addEventListener('submit',e=>{e.preventDefault();trvSearch()})}
function trvRead(){const f=$('#tqf');if(!f)return;TQ.from=f.from.value.trim();TQ.to=f.to.value.trim();TQ.date=f.date.value;TQ.nights=Math.max(1,parseInt(f.nights.value)||1);TQ.pax=Math.max(1,parseInt(f.pax.value)||1)}
async function trvSearch(){trvRead();const q={...TQ};if(!q.from||!q.to||!q.date)return toast('Kahan se, kahan aur tareekh likhein');
  const T=TRV();T.recent=[q,...(T.recent||[]).filter(r=>!(tKey(r.from)===tKey(q.from)&&tKey(r.to)===tKey(q.to)))].slice(0,6);save();
  TRES={q,links:trvLinks(q),fl:null,ho:null,err:{}};TBUSY=true;renderTrv();
  await Promise.all([trvLive(q,'fl'),trvLive(q,'ho')]);TBUSY=false;renderTrv()}
const EXPS='Expedia';
/* walk a connector answer, collect objects that look like offers */
function tWalk(v,out,d){if(d>7||!v)return;if(Array.isArray(v)){for(const x of v)tWalk(x,out,d+1);return}if(typeof v!=='object')return;if(tPrice(v)!=null&&tName(v))out.push(v);else for(const k in v)tWalk(v[k],out,d+1)}
function tNum(x){if(x==null)return null;if(typeof x==='number')return x;if(typeof x==='string'){const m=x.replace(/,/g,'').match(/-?\d+(\.\d+)?/);return m?+m[0]:null}if(typeof x==='object')return tNum(x.amount??x.value??x.total??x.formatted??x.displayPrice);return null}
function tCur(v){const s=JSON.stringify(v.price||v.totalPrice||v.fare||v.currency||'');const m=s.match(/\b([A-Z]{3})\b/)||String(v.currency||'').match(/([A-Z]{3})/);return m?m[1]:(/Rs|PKR/.test(s)?'PKR':(/\$/.test(s)?'USD':''))}
function tPrice(v){for(const k of ['totalPrice','price','fare','lowestPrice','pricePerNight','nightlyPrice','amount','total','displayPrice'])if(v[k]!=null){const n=tNum(v[k]);if(n>0)return n}return null}
function tName(v){for(const k of ['airline','airlineName','carrier','carrierName','name','hotelName','title','marketingCarrier'])if(v[k]){const x=v[k];return typeof x==='string'?x:(x.name||x.displayName||'')}const s=v.segments||v.legs;if(Array.isArray(s)&&s[0])return tName(s[0]);return ''}
function tUrl(v){for(const k of ['url','link','deeplink','deepLink','bookingUrl','detailsUrl','pdpUrl','hotelUrl','webUrl'])if(typeof v[k]==='string'&&/^https:\/\//.test(v[k]))return v[k];return ''}
const tGet=(v,ks)=>{for(const k of ks)if(v[k]!=null&&v[k]!=='')return v[k];return ''};
async function trvLive(q,kind){try{if(!MCP)throw{code:'nomcp'};const tool=kind==='fl'?'search_flights':'search_hotels';
    const out=isoAdd(q.date,+q.nights||1);
    const input=kind==='fl'?expFlightInput(q):expHotelInput(q,out);
    const r=await MCP.callTool(EXPS,tool,input,{cache:false});const items=[];tWalk(r.structuredContent||r.payload,items,0);
    if(!items.length&&Array.isArray(r.content))for(const c of r.content){if(c.type==='text'){try{tWalk(JSON.parse(c.text),items,0)}catch(e){}}}
    const rows=items.map(v=>({n:tName(v),p:tPrice(v),c:tCur(v),u:tUrl(v),v})).filter(x=>x.p>0).sort((a,b)=>a.p-b.p).slice(0,15);
    TRES[kind]=rows}catch(e){TRES.err[kind]=(e&&e.code)||(e&&e.message)||'err';TRES[kind]=null}}
function expFlightInput(q){return{origin:q.from,destination:q.to,departureDate:q.date,adults:+q.pax||1}}
function expHotelInput(q,out){return{destination:q.to,checkIn:q.date,checkOut:out,adults:+q.pax||1,rooms:1}}
function tMoney(x){return (x.c&&x.c!=='PKR'?x.c+' ':'Rs ')+f0(x.p)}
function tFlightInfo(v){const s=v.segments||v.legs||[];const dep=tGet(v,['departureTime','departure','departs','departureDateTime'])||(s[0]&&tGet(s[0],['departureTime','departure','departureDateTime']));const arr=tGet(v,['arrivalTime','arrival','arrives','arrivalDateTime'])||(s.length&&tGet(s[s.length-1],['arrivalTime','arrival','arrivalDateTime']));const st=tGet(v,['stops','numberOfStops','stopCount']);const du=tGet(v,['duration','totalDuration','travelDuration']);
  const t=x=>{const m=String(x||'').match(/(\d{1,2}:\d{2})/);return m?m[1]:''};return [t(dep)&&t(arr)?t(dep)+'–'+t(arr):'',du?String(du).replace(/^PT/,'').toLowerCase():'',st===''?'':(+st===0?'Non-stop':st+' stop')].filter(Boolean).join(' · ')}
function tHotelInfo(v){const st=tGet(v,['starRating','stars','star']);const rt=tGet(v,['guestRating','reviewScore','rating']);const ar=tGet(v,['neighborhood','area','location','address']);return [st?esc(String(tNum(st)))+'★':'',rt?'Rating '+esc(String(typeof rt==='object'?tNum(rt):rt)):'',ar&&typeof ar==='string'?esc(ar):''].filter(Boolean).join(' · ')}
function trvErr(k){const e=TRES.err[k];if(true)return `<div class="card mut sm" style="margin-top:8px">Live ${k==='fl'?'flight':'hotel'} rate ke liye Expedia connect karna hai. Tab tak neeche wali sites se dekhein.</div>`;return `<div class="card mut sm" style="margin-top:8px">Expedia se ${k==='fl'?'flights':'hotels'} nahi mile${e&&e!=='err'?' ('+esc(String(e).slice(0,80))+')':''}. Neeche wali sites se dekhein.</div>`}
function trvResults(R){const q=R.q,L=R.links;let h=`<div class="dh">${esc(q.from)} → ${esc(q.to)} · ${esc(q.date)}</div>`;
  h+=`<div class="card" style="margin-top:8px"><div class="row"><span class="grow mont" style="font-weight:700">${ic('plane')} Flights</span><span class="tbadge">Live · Expedia</span></div>`;
  if(TBUSY&&!R.fl&&!R.err.fl)h+=`<p class="mut sm">Kiraye dhoond raha hun…</p>`;
  else if(R.fl&&R.fl.length){const lo=R.fl[0].p;h+=`<table class="tt" style="margin-top:6px"><thead><tr><th>Airline</th><th>Waqt</th><th class="r">Kiraya</th></tr></thead><tbody>${R.fl.map(x=>`<tr><td><b>${esc(x.n)}</b>${x.p===lo?' <span class="tbadge tcheap">Sasta</span>':''}</td><td class="mut sm">${esc(tFlightInfo(x.v))}</td><td class="r num">${x.u?`<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(tMoney(x))}</a>`:esc(tMoney(x))}</td></tr>`).join('')}</tbody></table><p class="mut sm" style="margin:6px 0 0">${+q.pax>1?'Kiraya Expedia ke hisaab se, '+(+q.pax)+' logon ka ho sakta he. ':''}Book karne se pehle site pe final rate check karein.</p>`}
  else if(R.fl)h+=`<p class="mut sm">Is route pe Expedia pe koi flight nahi mili.</p>`;
  h+=`</div>`;if(R.err.fl)h+=trvErr('fl');
  h+=`<div class="mut sm" style="margin:10px 4px 0">Flights doosri sites pe compare karein</div>${L.fly.map(tLink).join('')}`;
  h+=`<div class="dh">${ic('car')} Bus, train, car</div>${L.road.length>1?'<p class="mut sm" style="margin:4px 4px 0">Bus aur train ke live kiraye kisi connector se nahi milte. Yeh sites aapke route ke sab kiraye dikhati hain.</p>':''}${L.road.map(tLink).join('')}`;
  h+=`<div class="card" style="margin-top:16px"><div class="row"><span class="grow mont" style="font-weight:700">${ic('house')} Hotels in ${esc(q.to)}</span><span class="tbadge">Live · Expedia</span></div>`;
  if(TBUSY&&!R.ho&&!R.err.ho)h+=`<p class="mut sm">Hotels dhoond raha hun…</p>`;
  else if(R.ho&&R.ho.length){const lo=R.ho[0].p;h+=`<table class="tt" style="margin-top:6px"><thead><tr><th>Hotel</th><th class="r">Rate</th></tr></thead><tbody>${R.ho.map(x=>`<tr><td><b>${esc(x.n)}</b>${x.p===lo?' <span class="tbadge tcheap">Sasta</span>':''}<div class="mut sm">${tHotelInfo(x.v)}</div></td><td class="r num">${x.u?`<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(tMoney(x))}</a>`:esc(tMoney(x))}</td></tr>`).join('')}</tbody></table><p class="mut sm" style="margin:6px 0 0">${esc(q.date)} se ${+q.nights} raat. Rate Expedia ka he, site pe final check karein.</p>`}
  else if(R.ho)h+=`<p class="mut sm">Expedia pe yahan koi hotel nahi mila.</p>`;
  h+=`</div>`;if(R.err.ho)h+=trvErr('ho');
  h+=`<div class="mut sm" style="margin:10px 4px 0">Hotels doosri sites pe compare karein</div>${L.hotel.map(tLink).join('')}<div style="height:28px"></div>`;
  return h}
function trvHomeSheet(){return{title:'Mera shehar',html:()=>`<form id="thf" style="margin-top:12px"><label class="field"><span>Aap aam taur pe kahan se safar karte hain?</span><input class="inp" name="home" value="${esc(TRV().home||'')}" placeholder="Karachi"></label><div class="btns"><button class="btn">Save</button></div></form>`,
  after:el=>el.querySelector('#thf').addEventListener('submit',e=>{e.preventDefault();const v=e.target.home.value.trim();TRV().home=v;TQ.from=v;closeSheet();save();renderTrv();toast('Saved')})}}

function renderGold(){if(!GOLDOPEN)return;const G=GOLD();const it=G.items;const tot=it.reduce((a,x)=>a+gVal(x),0),gr=it.reduce((a,x)=>a+(+x.g||0),0);
  const pure=it.reduce((a,x)=>a+(+x.g||0)*(+x.k||24)/24,0);const ks=KARATS.filter(k=>k===24||k===21||it.some(x=>+x.k===k));
  const byK=KARATS.map(k=>{const l=it.filter(x=>+x.k===k);return{k,n:l.length,g:l.reduce((a,x)=>a+(+x.g||0),0),v:l.reduce((a,x)=>a+gVal(x),0)}}).filter(x=>x.n);
  $('#gview').innerHTML=`<div class="gh"><div class="mut2">Kul sona ki value</div><b class="big num">${f0(tot)}</b><div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap"><span><b class="num">${f2(gr)} g</b><div class="mut2">${f2(gr/G.tolaG)} tola</div></span><span><b class="num">${f2(pure)} g</b><div class="mut2">24K ke barabar</div></span><span><b class="num">${it.length}</b><div class="mut2">${tr('items','cheezein')}</div></span></div></div>
  <div class="card" style="margin-top:12px"><div class="row"><span class="grow mont" style="font-weight:700">Aaj ka rate</span><span class="mut sm">${G.at?esc(dLabel(G.at)):''}</span></div>
   <table class="gt" style="margin-top:6px"><thead><tr><th></th>${ks.map(k=>`<th>${k}K</th>`).join('')}</tr></thead><tbody><tr><td>1 Tola</td>${ks.map(k=>`<td class="num">${f0(gTola(k))}</td>`).join('')}</tr><tr><td>1 Gram</td>${ks.map(k=>`<td class="num">${f2(Math.round(gGram(k)*100)/100)}</td>`).join('')}</tr></tbody></table>
   <div class="btns" style="margin-top:10px"><button class="btn o" data-act="goldrate">${ic('edit')} Rate badlein</button></div></div>
  ${byK.length>1?`<div class="card" style="margin-top:12px">${byK.map(x=>`<div class="row" style="padding:6px 0"><span class="kpill kp${x.k}">${x.k}K</span><span class="grow"><b class="num">${f2(x.g)} g</b> <span class="mut sm">${x.n} cheez</span></span><b class="num">${f0(x.v)}</b></div>`).join('')}</div>`:''}
  <div class="dh">Mera sona</div>
  <div class="list" style="margin-top:8px">${it.length?it.map(x=>`<button class="li" data-act="goldedit" data-id="${esc(x.id)}"><span class="kpill kp${+x.k}">${+x.k}K</span><span class="grow"><div class="t">${esc(x.name||'Gold')}</div><div class="s">${f2(x.g)} g · ${f2((+x.g||0)/G.tolaG)} tola${x.note?' · '+esc(x.note):''}</div></span><b class="num">${f0(gVal(x))}</b></button>`).join(''):'<div class="card empty">Abhi koi cheez nahi. Neeche se add karein.</div>'}</div>
  <div class="btns" style="margin-top:12px;margin-bottom:24px"><button class="btn" data-act="goldadd">${ic('plus')} Gold add karein</button></div>`}
function goldRateSheet(){return{title:'Gold rate',html:()=>{const G=GOLD();return `<p class="mut sm" style="margin-top:12px">24K ka 1 tola rate daalein. Baqi karat khud ban jate hain (21K = 87.5%). Kisi karat ka apna rate ho to wahan likhein.</p><form id="grf">
   <label class="field"><span>24K · 1 tola rate</span><input class="inp" name="rate24" inputmode="decimal" required value="${+G.rate24||''}"></label>
   ${[22,21,18].map(k=>`<label class="field"><span>${k}K · 1 tola (khali = ${f0((+G.rate24||0)*k/24)})</span><input class="inp" name="r${k}" inputmode="decimal" value="${+G.rates[k]||''}" placeholder="Auto"></label>`).join('')}
   <label class="field"><span>1 tola mein gram</span><input class="inp" name="tolaG" inputmode="decimal" value="${G.tolaG}"></label><p class="mut sm" style="margin:2px 0 0">Aapki sheet 11.66 use karti hai. Sahi naap 11.664 hai.</p>
   <div class="btns"><button class="btn">Save rate</button></div></form>`},
  after:el=>el.querySelector('#grf').addEventListener('submit',e=>{e.preventDefault();const f=e.target,G=GOLD();const r=calc(f.rate24.value);if(!(r>0))return toast('Rate likhein');G.rate24=r;for(const k of [22,21,18]){const v=calc(f['r'+k].value);if(v>0)G.rates[k]=v;else delete G.rates[k]}const t=calc(f.tolaG.value);if(t>0)G.tolaG=t;G.at=today();closeSheet();save();toast('Rate saved')})}}
function goldItemSheet(x){const ed=!!x;const d=x||{k:21,name:'',g:'',note:''};return{title:ed?'Edit gold':'Gold add karein',html:()=>`<form id="gif" style="margin-top:12px">
   <label class="field"><span>Karat</span><select class="inp" name="k">${KARATS.map(k=>`<option value="${k}" ${+d.k===k?'selected':''}>${k}K</option>`).join('')}</select></label>
   <label class="field"><span>Cheez</span><input class="inp" name="name" value="${esc(d.name||'')}" placeholder="Gold Set, Bar, Kangan…" required></label>
   <label class="field"><span>Wazan (gram)</span><input class="inp" name="g" inputmode="decimal" value="${d.g||''}" required></label>
   <label class="field"><span>Note (optional)</span><input class="inp" name="note" value="${esc(d.note||'')}"></label>
   <div class="mut sm" id="gv"></div>
   <div class="btns"><button class="btn">${ed?'Save':'Add'}</button>${ed?`<button type="button" class="btn o" id="gdel" style="color:var(--red)">${ic('trash')} Delete</button>`:''}</div></form>`,
  after:el=>{const f=el.querySelector('#gif');const upd=()=>{const g=calc(f.g.value);el.querySelector('#gv').textContent=g>0?tr('Value: ','Qeemat: ')+f0(g*gGram(+f.k.value)):''};f.addEventListener('input',upd);upd();
   f.addEventListener('submit',e=>{e.preventDefault();const g=calc(f.g.value);if(!(g>0))return toast('Gram likhein');const G=GOLD();const o={k:+f.k.value,name:f.name.value.trim()||'Gold',g,note:f.note.value.trim()};if(ed)Object.assign(x,o);else G.items.push({id:'g'+Date.now().toString(36),...o});closeSheet();save();toast(ed?'Saved':'Added')});
   const del=el.querySelector('#gdel');del&&del.addEventListener('click',async()=>{if(await confirmDlg('Delete '+(x.name||'item')+'?','')){GOLD().items=GOLD().items.filter(y=>y!==x);closeSheet();save()}})}}}
