/* ---------- Jeb Invest: Stock Analysis + Dividend Prediction ----------
   History: Google Drive "PSX Rates/history" (hist_<A-Z>.csv.gz, filled by the PC watcher from PSX daily files).
   Live: Supabase psx_rates (sbRows). Everything is calculated here in the page; no Claude needed.
   These are mechanical indicator calculations, not advice. */
const PXH={ids:{},shards:{},idx:null,idxAt:0};
let SA={sym:'',busy:false,err:'',res:null},DP={sym:'',busy:false,err:'',res:null,all:null,allBusy:false};
const NOTE=()=>`<p class="mut sm" style="margin:10px 2px 0">⚠️ ${tr('This is only a <b>machine calculation</b> from past prices (moving average, support/resistance, volatility). It is not a sure prediction or investment advice; the market can turn at any time. Decide with your own research.','Yeh sirf purani prices se nikla <b>mashini hisaab</b> hai (moving average, support/resistance, volatility). Yeh pakki prediction ya investment advice nahi; market kisi bhi waqt ulta ja sakta hai. Faisla apni research se karein.')}</p>`;

function phB64(o,d=0){if(o==null||d>6)return null;if(typeof o==='string'){const t=o.replace(/^data:[^,]*,/,'').trim();return t.length>=8&&/^[A-Za-z0-9+/=_\-\s]+$/.test(t)?t:null}
  if(Array.isArray(o)){for(const x of o){const r=phB64(x,d+1);if(r)return r}return null}
  if(typeof o==='object'){for(const k of ['blob','data','base64','content','text','resource','structuredContent','payload']){if(k in o){const r=phB64(o[k],d+1);if(r)return r}}
    for(const k in o){const r=phB64(o[k],d+1);if(r)return r}}return null}
async function phId(key,query){if(PXH.ids[key])return PXH.ids[key];
  const r=await GM.callTool(DRV,'search_files',{query,pageSize:5,excludeContentSnippets:true},{cache:false});const f=drvFiles(r.payload)[0];if(!f)return '';PXH.ids[key]=f.id;return f.id}
async function phBytes(name){if(!GM)throw{code:'no_gm'};if(GSTAND&&!gReady())throw{code:'g_login'};
  const root=await phId('root',"title = 'PSX Rates' and mimeType = 'application/vnd.google-apps.folder' and trashed = false");if(!root)throw{code:'no_psx'};
  const h=await phId('hist',`parentId = '${root}' and title = 'history' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`);if(!h)throw{code:'no_hist'};
  const id=await phId('f:'+name,`parentId = '${h}' and title = '${name}' and trashed = false`);if(!id)throw{code:'no_file'};
  const r=await GM.callTool(DRV,'download_file_content',{fileId:id},{cache:false});const b=phB64(r.structuredContent)||phB64(r.payload)||phB64(r.content);if(!b)throw{code:'empty'};return b64bytes(b)}
async function gunzip(u8){if(u8[0]!==0x1f||u8[1]!==0x8b)return new TextDecoder().decode(u8);
  return await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).text()}
async function phIndex(){if(window.__jebPSXMock){PXH.idx=window.__jebPSXMock.idx||{symbols:{}};return PXH.idx}if(PXH.idx&&Date.now()-PXH.idxAt<1800000)return PXH.idx;PXH.idx=JSON.parse(new TextDecoder().decode(await phBytes('hist_index.json')));PXH.idxAt=Date.now();return PXH.idx}
const shardOf=s=>{const c=(s||'').charAt(0).toUpperCase();return c>='A'&&c<='Z'?c:'0'};
async function phHist(sym){if(window.__jebPSXMock){const M=window.__jebPSXMock;if(M.fail)throw{code:M.fail};return (M.hist[sym]||[]).filter(r=>r.c>0)}const k=shardOf(sym);let sh=PXH.shards[k];
  if(!sh||Date.now()-sh.at>1800000){const txt=await gunzip(await phBytes('hist_'+k+'.csv.gz'));const m={};
    for(const ln of txt.split('\n').slice(1)){const p=ln.split(',');if(p.length<8)continue;(m[p[1]]=m[p[1]]||[]).push({d:p[0],o:+p[2]||0,h:+p[3]||0,l:+p[4]||0,c:+p[5]||0,v:+p[6]||0,ld:+p[7]||0,tg:(p[8]||'').trim()})}
    sh=PXH.shards[k]={at:Date.now(),m}}
  return(sh.m[sym]||[]).filter(r=>r.c>0).sort((a,b)=>a.d.localeCompare(b.d))}
async function phLive(sym,rows){if(window.__jebPSXMock)return rows;try{const L=await sbRows([sym]);const r=(L||[]).find(x=>String(x.symbol).toUpperCase()===sym);if(!r||!(+r.price>0))return rows;
    const d=new Date(Date.parse(r.fetched_at)+5*3600000).toISOString().slice(0,10);const p=+r.price,last=rows[rows.length-1];if(last&&Math.abs(p/last.c-1)>0.5)return rows;
    if(!last||d>last.d)return rows.concat([{d,o:p,h:p,l:p,c:p,v:+r.volume||0,ld:+r.ldcp||(last?last.c:0),live:true}]);if(last&&d===last.d){last.c=p;if(+r.volume>0)last.v=+r.volume}}catch(e){}return rows}
function phErr(e){const c=e&&e.code;return c==='g_login'?tr('First log in with Google (the bar at the top).','Pehle Google se login karein (upar wali patti).'):c==='no_gm'?tr('Google Drive is not connected. Connect it from Menu → Google Drive.','Google Drive connect nahi. Menu → Google Drive connect karein.'):
  c==='no_psx'||c==='no_hist'||c==='no_file'?tr('PSX history is not on Drive yet. On the PC press "PSX Download" and keep PSX Watcher running.','Drive par PSX history abhi nahi mili. PC par "PSX Download" dabayen aur PSX Watcher chalta rakhein.'):tr('History did not load. Try again in a little while.','History load nahi hui. Thodi der baad dobara try karein.')}

/* ---- maths ---- */
const sma=(a,n,i=a.length-1)=>i+1<n?null:a.slice(i+1-n,i+1).reduce((x,y)=>x+y,0)/n;
function rsi(c,n=14){if(c.length<n+1)return null;let g=0,l=0;for(let i=c.length-n;i<c.length;i++){const d=c[i]-c[i-1];if(d>0)g+=d;else l-=d}if(!l)return 100;const rs=(g/n)/(l/n);return 100-100/(1+rs)}
function atr(R,n=14){if(R.length<2)return null;const tr=[];for(let i=Math.max(1,R.length-n);i<R.length;i++){const r=R[i],pc=R[i-1].c;const h=r.h||r.c,l=r.l||r.c;tr.push(Math.max(h-l,Math.abs(h-pc),Math.abs(l-pc)))}return tr.reduce((a,b)=>a+b,0)/tr.length}
function slope(c,n=30){const a=c.slice(-n).map(Math.log);const k=a.length;if(k<5)return 0;const mx=(k-1)/2,my=a.reduce((x,y)=>x+y,0)/k;let num=0,den=0;a.forEach((y,i)=>{num+=(i-mx)*(y-my);den+=(i-mx)**2});return num/den}
function sigma(c,n=60){const a=c.slice(-n-1);const r=[];for(let i=1;i<a.length;i++)r.push(Math.log(a[i]/a[i-1]));if(r.length<3)return 0.02;const m=r.reduce((x,y)=>x+y,0)/r.length;return Math.sqrt(r.reduce((x,y)=>x+(y-m)**2,0)/(r.length-1))||0.02}
function pivots(R,w=3,look=120){const S=R.slice(-look),lo=[],hi=[];for(let i=w;i<S.length-w;i++){const win=S.slice(i-w,i+w+1);const l=S[i].l||S[i].c,h=S[i].h||S[i].c;if(win.every(x=>(x.l||x.c)>=l))lo.push(l);if(win.every(x=>(x.h||x.c)<=h))hi.push(h)}return{lo,hi}}
function addTD(d,n){const x=new Date(d+'T12:00:00');let k=Math.max(1,Math.round(n));while(k>0){x.setDate(x.getDate()+1);const w=x.getDay();if(w&&w<6)k--}return x.toISOString().slice(0,10)}
function etaDays(price,target,mu,sg){const dist=Math.abs(Math.log(target/price));if(!dist)return 0;const toward=(target>price)===(mu>0);const t=toward&&Math.abs(mu)>1e-5?Math.min(dist/Math.abs(mu),(dist/sg)**2):(dist/sg)**2;return Math.max(1,Math.min(250,t))}
const pxY=d=>dLabel(d)+(d.slice(0,4)!==today().slice(0,4)?' '+d.slice(0,4):'');
const pxW=(d,n)=>n>125?tr('6+ months','6+ mahine'):'~'+pxY(d);
const pxF=v=>v==null?'–':(+v).toLocaleString('en-US',{maximumFractionDigits:2,minimumFractionDigits:2});

function analyse(sym,R){const c=R.map(r=>r.c);const n=c.length,last=R[n-1],price=last.c;
  const s20=sma(c,20),s50=sma(c,50),s200=sma(c,200),r14=rsi(c),a14=atr(R)||price*0.02,mu=slope(c,Math.min(30,n)),sg=sigma(c);
  const hi=Math.max(...R.slice(-250).map(r=>r.h||r.c)),lo=Math.min(...R.slice(-250).map(r=>r.l||r.c));
  const pv=pivots(R);const sup=pv.lo.filter(x=>x<price).sort((a,b)=>b-a)[0]??(lo<price?lo:price-2*a14);const res=pv.hi.filter(x=>x>price).sort((a,b)=>a-b)[0]??(hi>price*1.005?hi:price+2*a14);
  let trend=tr('Sideways','Side-ways (barabar)'),tcls='mut';const up=(s20&&price>s20)+(s50&&s20&&s20>s50)+(mu>0.0005),dn=(s20&&price<s20)+(s50&&s20&&s20<s50)+(mu<-0.0005);
  if(up>=2&&up>dn){trend=tr('Up (uptrend)','Upar (uptrend)');tcls='grn'}else if(dn>=2&&dn>up){trend=tr('Down (downtrend)','Neeche (downtrend)');tcls='red'}
  const entryLo=Math.max(sup,price-3*a14),entryHi=Math.min(price,entryLo+0.6*a14);const inZone=price<=entryHi+0.15*a14;
  const target=Math.max(res,entryHi+1.5*a14),stop=entryLo-a14;const rr=(target-entryHi)/Math.max(0.01,entryHi-stop);
  const dEntry=inZone?0:etaDays(price,(entryLo+entryHi)/2,mu,sg),dTarget=Math.min(250,etaDays(inZone?price:(entryLo+entryHi)/2,target,mu,sg)+dEntry);
  const mom=r14==null?'–':(r14>70?tr('Risen a lot','Bohat chadh chuka'):r14<30?tr('Fallen a lot','Bohat gir chuka'):tr('Normal','Normal'))+' (RSI '+r14.toFixed(0)+')';
  return{sym,R,n,price,last,s20,s50,s200,r14,a14,mu,sg,hi,lo,sup,res,trend,tcls,mom,entryLo,entryHi,inZone,target,stop,rr,
    dEntry,dTarget,entryDate:inZone?last.d:addTD(last.d,dEntry),exitDate:addTD(last.d,dTarget),stopPct:(stop/price-1)*100,tgtPct:(target/price-1)*100}}

/* ---- saad 2026-12-09: volume, 3 time frames, circuit watch, ranges, stock type, what to do with shares you hold ---- */
const SBD={};
async function sbDetail(sym){sym=String(sym||'').toUpperCase();if(window.__jebPSXMock){const M=window.__jebPSXMock;return (M.detail&&M.detail[sym])||null}
  if(!/^[A-Z0-9.\-]{1,15}$/.test(sym))return null;const c=SBD[sym];if(c&&Date.now()-c.at<60000)return c.d;let rows=[];
  if(window.claude&&window.claude.use){if(!MCP||!MCP.callTool)return null;const q="select * from psx_rates where symbol='"+sym+"' and fetched_at > now() - interval '4 days' order by fetched_at desc limit 40";
    const r=await MCP.callTool('Supabase','execute_sql',{project_id:SB_PID,query:q},{cache:false});let t=r&&r.payload;if(t&&typeof t==='object'&&!Array.isArray(t))t=t.result??t.content?.[0]?.text??JSON.stringify(t);
    if(Array.isArray(t))rows=t;else{t=String(t||'');try{const j=JSON.parse(t);if(j&&j.result)t=String(j.result)}catch(e){}const m=t.match(/\[\s*\{[\s\S]*\}\s*\]/);rows=m?JSON.parse(m[0]):[]}}
  else{const since=new Date(Date.now()-4*86400000).toISOString();const r=await fetch(SB_URL+'/rest/v1/psx_rates?select=*&symbol=eq.'+encodeURIComponent(sym)+'&fetched_at=gte.'+encodeURIComponent(since)+'&order=fetched_at.desc&limit=40',{headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY},cache:'no-store'});if(!r.ok)return null;rows=await r.json()}
  let d=null;if(rows&&rows.length){d={at:rows[0].fetched_at};for(const k of ['price','ldcp','open','high','low','volume','bid','ask','bid_volume','ask_volume','circuit_low','circuit_high','week52_low','week52_high','pe_ratio','shares','market_cap']){const r=rows.find(x=>x[k]!=null&&x[k]!=='');d[k]=r?+r[k]:null}const sr=rows.find(x=>x.sector);d.sector=sr?sr.sector:'';const nr=rows.find(x=>x.name);d.name=nr?nr.name:''}
  SBD[sym]={at:Date.now(),d};return d}
const fmV=v=>Math.round(+v||0).toLocaleString('en-US');
const fmRs=v=>{v=+v||0;return v>=1e12?(v/1e12).toFixed(2)+tr(' T',' kharab'):v>=1e9?(v/1e9).toFixed(1)+tr(' B',' arab'):v>=1e6?(v/1e6).toFixed(1)+tr(' M',' million'):Math.round(v).toLocaleString('en-US')};
function volStats(a){const Rv=a.R.filter(r=>!r.live),vs=Rv.map(r=>r.v||0);const av=k=>{const x=vs.slice(-k).filter(q=>q>0);return x.length?x.reduce((p,q)=>p+q,0)/x.length:0};
  const v5=av(5),v30=av(30),D=a.D,today=D&&D.volume>0?D.volume:(a.last.live&&a.last.v>0?a.last.v:0);
  return{has:vs.some(q=>q>0),v5,v30,vr:v30?v5/v30:null,today,tr_:v30&&today?today/v30:null,turn:v30*a.price}}
function volNodes(R,days,price){const S=R.slice(-days);if(S.length<5)return{sup:[],res:[],poc:null};const lo=Math.min(...S.map(r=>r.l||r.c)),hi=Math.max(...S.map(r=>r.h||r.c));const nb=24,bw=(hi-lo)/nb||1,b=new Array(nb).fill(0);
  for(const r of S){const tp=((r.h||r.c)+(r.l||r.c)+r.c)/3;b[Math.min(nb-1,Math.max(0,Math.floor((tp-lo)/bw)))]+=(r.v||1)}
  const avg=b.reduce((x,y)=>x+y,0)/nb,nodes=[];for(let i=0;i<nb;i++){if(b[i]>=avg*1.25&&b[i]>=(b[i-1]||0)&&b[i]>=(b[i+1]||0))nodes.push({p:lo+bw*(i+.5),v:b[i]})}
  return{sup:nodes.filter(x=>x.p<price*0.995).sort((p,q)=>q.p-p.p),res:nodes.filter(x=>x.p>price*1.005).sort((p,q)=>p.p-q.p),poc:nodes.slice().sort((p,q)=>q.v-p.v)[0]||null}}
const HZ=[['short',15,45,['Short term (2-4 weeks)','Short term (2-4 hafte)']],['med',60,120,['Medium term (1-3 months)','Medium term (1-3 mahine)']],['long',180,250,['Long term (6-12 months)','Long term (6-12 mahine)']]];
function levelsFor(a){const R=a.R,n=R.length,price=a.price,c=R.map(r=>r.c),V=volStats(a);
  return HZ.map(([k,days,win,lb])=>{const w=Math.min(n,win),m=Math.min(price*0.6,price*a.sg*Math.sqrt(days)),vn=volNodes(R,w,price),pv=pivots(R,k==='short'?2:3,w);
    const supC=[...pv.lo.map(p=>({p,v:0})),...vn.sup.map(x=>({p:x.p,v:1}))].filter(x=>x.p<price*0.995).sort((x,y)=>y.p-x.p);const sup=supC[0]||{p:price-0.8*m,v:0};
    let entryLo=Math.max(sup.p-0.1*m,price-1.6*m,price*0.05),entryHi=Math.min(price,sup.p+0.3*m);if(entryHi<=entryLo)entryHi=Math.min(price,entryLo+0.25*m);
    const resC=[...pv.hi,...vn.res.map(x=>x.p)].filter(x=>x>=entryHi+0.7*m).sort((x,y)=>x-y);const target=Math.min(entryHi+3*m,resC[0]??entryHi+1.4*m);
    const stop=Math.max(entryLo*0.5,entryLo-0.45*m),rr=(target-entryHi)/Math.max(0.01,entryHi-stop);
    const status=price>entryHi*1.01?'wait':price<entryLo*0.99?'below':'in';
    const mu=slope(c,Math.min(n,k==='long'?120:k==='med'?60:30)),dE=status==='in'?0:etaDays(price,(entryLo+entryHi)/2,mu,a.sg),dT=Math.min(250,etaDays(status==='in'?price:(entryLo+entryHi)/2,target,mu,a.sg)+dE);
    const score=(sup.v?1:0)+(V.vr!=null&&V.vr>=1?1:0)+(a.tcls==='grn'?1:0)-(a.tcls==='red'?1:0)-(V.vr!=null&&V.vr<0.6?1:0);
    return{k,days,label:lb,entryLo,entryHi,target,stop,rr,status,dEntry:dE,dTarget:dT,entryDate:status==='in'?R[n-1].d:addTD(R[n-1].d,dE),exitDate:addTD(R[n-1].d,dT),tgtPct:(target/price-1)*100,stopPct:(stop/price-1)*100,volSup:!!sup.v,poc:vn.poc,conf:score>=2?'hi':score<=-1?'lo':'mid'}})}
const anaL=a=>a._L||(a._L=levelsFor(a));
function volNotes(a){const V=volStats(a),L=[];if(!V.has)return [['Volume is not in the saved history yet, so levels use price only. The PSX Watcher on the PC must save volume.','History mein volume abhi save nahi hua, is liye levels sirf qeemat par hain. PC ka PSX Watcher volume save kare.']];
  const R=a.R,n=R.length,upDay=n>1&&R[n-1].c>=R[n-2].c;
  if(V.today&&V.v30)L.push([`Volume so far today ${fmV(V.today)} shares; the 30-day daily average is ${fmV(V.v30)} (${V.tr_.toFixed(1)}x).`,`Aaj ab tak ${fmV(V.today)} shares bike; pichle 30 din ka roz ka average ${fmV(V.v30)} (${V.tr_.toFixed(1)} guna).`]);
  else if(V.v30)L.push([`The 30-day daily average volume is ${fmV(V.v30)} shares.`,`Pichle 30 din ka roz ka average volume ${fmV(V.v30)} shares he.`]);
  if(V.vr!=null){if(V.vr>1.5&&upDay)L.push(['Last 5 days traded much more than usual while the price rose: buyers are active, which supports the move.','Pichle 5 din normal se bohat zyada volume aur qeemat upar: khareedar sargarm hain, yeh chaal ko sahara deta he.']);
    else if(V.vr>1.5)L.push(['Last 5 days traded much more than usual while the price fell: sellers are heavy, be careful.','Pichle 5 din normal se bohat zyada volume magar qeemat neeche: bechne wale zyada hain, ehtiyat karein.']);
    else if(V.vr<0.6)L.push(['Volume has dried up lately: the move is weak and signals are less reliable.','Volume pichle dino mein kam ho gaya: chaal kamzor he aur ishare kam bharosemand hain.']);
    else L.push(['Volume is normal compared with the last 30 days.','Volume pichle 30 din ke muqable normal he.'])}
  const lg=anaL(a)[1];if(lg.poc)L.push([`Most shares changed hands near Rs ${pxF(lg.poc.p)} in the last 60 days: that price works like a magnet and a floor or ceiling.`,`Pichle 60 din mein sab se zyada shares Rs ${pxF(lg.poc.p)} ke aas paas bike: yeh qeemat sahara ya rukawat ban sakti he.`]);
  if(V.turn)L.push(V.turn<5e6?[`Daily traded value is only about Rs ${fmRs(V.turn)}: thin trading, selling in size can be hard.`,`Roz ka kaarobar sirf takreeban Rs ${fmRs(V.turn)}: kam trading, ziada shares bechna mushkil ho sakta he.`]:[`Daily traded value is about Rs ${fmRs(V.turn)}: easy to buy and sell.`,`Roz ka kaarobar takreeban Rs ${fmRs(V.turn)}: khareedna bechna aasan.`]);
  return L}
function anaRanges(a){const D=a.D||{},R=a.R,last=a.last,R250=R.slice(-250);
  const dl=D.low>0?D.low:(last.l||last.c),dh=D.high>0?D.high:(last.h||last.c);
  return{day:dh>dl?[dl,dh]:null,w52:[D.week52_low>0?D.week52_low:Math.min(...R250.map(r=>r.l||r.c)),D.week52_high>0?D.week52_high:Math.max(...R250.map(r=>r.h||r.c))],circ:D.circuit_low>0&&D.circuit_high>0?[D.circuit_low,D.circuit_high]:null}}
function rangeRow(label,r,price){if(!r||!(r[1]>r[0]))return '';const pos=Math.max(0,Math.min(100,(price-r[0])/(r[1]-r[0])*100));
  return `<div class="rgb"><div class="rgl"><span>${label}</span><b>${pxF(r[0])} – ${pxF(r[1])}</b></div><div class="rgt"><i style="left:${pos.toFixed(1)}%"></i></div><div class="rgs">${tr(`Price is ${pos.toFixed(0)}% of the way up · ${((price/r[1]-1)*100).toFixed(1)}% from the high · +${((price/r[0]-1)*100).toFixed(1)}% above the low`,`Qeemat range ke ${pos.toFixed(0)}% par · high se ${((price/r[1]-1)*100).toFixed(1)}% · low se +${((price/r[0]-1)*100).toFixed(1)}% upar`)}</div></div>`}
function circuitCall(a){const D=a.D;if(!D||!(D.circuit_high>0)||!(D.circuit_low>0))return null;const p=D.price>0?D.price:a.price,ld=D.ldcp>0?D.ldcp:(a.last.ld||a.price);
  const up=D.circuit_high,lo=D.circuit_low,toUp=(up/p-1)*100,toLo=(1-lo/p)*100,chg=(p/ld-1)*100,lim=(up/ld-1)*100,V=volStats(a);let su=0,sl=0;const rs=[];
  if(toUp<=1){su+=3;rs.push([`Price is only ${toUp.toFixed(1)}% below the upper circuit.`,`Qeemat upper circuit se sirf ${toUp.toFixed(1)}% neeche he.`])}else if(toUp<=3){su+=1;rs.push([`Price is ${toUp.toFixed(1)}% below the upper circuit.`,`Qeemat upper circuit se ${toUp.toFixed(1)}% neeche he.`])}
  if(toLo<=1){sl+=3;rs.push([`Price is only ${toLo.toFixed(1)}% above the lower circuit.`,`Qeemat lower circuit se sirf ${toLo.toFixed(1)}% upar he.`])}else if(toLo<=3){sl+=1;rs.push([`Price is ${toLo.toFixed(1)}% above the lower circuit.`,`Qeemat lower circuit se ${toLo.toFixed(1)}% upar he.`])}
  if(chg>=0.6*lim){su+=2;rs.push([`Already up ${chg.toFixed(1)}% today.`,`Aaj pehle hi ${chg.toFixed(1)}% chadh chuka he.`])}
  if(chg<=-0.6*lim){sl+=2;rs.push([`Already down ${Math.abs(chg).toFixed(1)}% today.`,`Aaj pehle hi ${Math.abs(chg).toFixed(1)}% gir chuka he.`])}
  const bv=D.bid_volume||0,av=D.ask_volume||0;
  if(chg>0&&bv>0&&!(D.ask>0)&&!(av>0)){su+=3;rs.push(['Nobody is selling right now, only buyers are in the queue.','Abhi koi bech nahi raha, sirf khareedar qatar mein hain.'])}
  else if(chg<0&&av>0&&!(D.bid>0)&&!(bv>0)){sl+=3;rs.push(['Nobody is buying right now, only sellers are in the queue.','Abhi koi kharid nahi raha, sirf bechne wale qatar mein hain.'])}
  else if(bv>0&&av>0){if(bv>3*av&&chg>0){su+=1;rs.push(['Buy orders are much bigger than sell orders.','Khareed ke orders bechne walon se kaafi bade hain.'])}else if(av>3*bv&&chg<0){sl+=1;rs.push(['Sell orders are much bigger than buy orders.','Bechne ke orders khareedne walon se kaafi bade hain.'])}}
  if(V.tr_&&V.tr_>2){if(chg>0){su+=1;rs.push(['Volume is already much higher than usual while rising.','Volume normal se bohat zyada aur qeemat upar.'])}else if(chg<0){sl+=1;rs.push(['Volume is already much higher than usual while falling.','Volume normal se bohat zyada aur qeemat neeche.'])}}
  const hits=a.R.slice(-250).filter(r=>r.ld>0&&Math.abs(r.c/r.ld-1)*100>=0.8*lim).length;
  const verdict=su>=sl?(su>=3?'up':'none'):(sl>=3?'down':'none'),sc=Math.max(su,sl);
  return{verdict,level:sc>=6?'hi':sc>=4?'mid':'lo',up,lo,toUp,toLo,chg,lim,reasons:rs,hits}}
function anaTags(a){const D=a.D||{},price=a.price,V=volStats(a),t=[];const mc=D.market_cap>0?D.market_cap:(D.shares>0?D.shares*price:0);
  if(price<20)t.push(['r','Penny stock','Penny stock','Price is under Rs 20: cheap per share, but it swings hard and is riskier.','Qeemat Rs 20 se kam: share sasta magar utaar-charhao bohat aur risk zyada.']);
  if(mc>=150e9)t.push(['g','Blue chip','Blue chip',`Very large, well-known company (market cap Rs ${fmRs(mc)}). Usually steadier.`,`Bohat bari, mashhoor company (market cap Rs ${fmRs(mc)}). Aam taur par zyada mustahkam.`]);
  else if(mc>=30e9)t.push(['','Mid cap','Mid cap',`Medium-size company (market cap Rs ${fmRs(mc)}). Room to grow, but swings more than blue chips.`,`Darmiyani company (market cap Rs ${fmRs(mc)}). Barhne ki gunjaish, magar blue chip se zyada utaar-charhao.`]);
  else if(mc>0)t.push(['','Small cap','Small cap',`Small company (market cap Rs ${fmRs(mc)}). Can move fast both ways.`,`Chhoti company (market cap Rs ${fmRs(mc)}). Dono taraf tezi se chal sakti he.`]);
  const pe=D.pe_ratio;
  if(pe>0&&pe<8)t.push(['g','Value (low PE)','Sasta (low PE)',`Price is low compared with earnings (PE ${pe.toFixed(1)}). It can be cheap, or the market may expect weaker profits.`,`Kamai ke muqable qeemat kam (PE ${pe.toFixed(1)}). Sasta ho sakta he, ya market ko kam munafe ki umeed ho.`]);
  else if(pe>25)t.push(['','Growth / expensive','Mehnga / growth',`Market pays a lot for each rupee of earnings (PE ${pe.toFixed(1)}). Needs strong growth to justify it.`,`Market kamai ke muqable bohat zyada qeemat de raha he (PE ${pe.toFixed(1)}). Ise sahi saabit karne ke liye mazboot growth chahiye.`]);
  else if(pe>0)t.push(['','Fairly priced (PE '+pe.toFixed(1)+')','Munasib qeemat (PE '+pe.toFixed(1)+')','Price is in a normal range compared with earnings.','Qeemat kamai ke muqable aam hadd mein he.']);
  else t.push(['','No PE','PE nahi','No PE ratio: the company may be making a loss, or the data is missing.','PE nahi mila: company nuqsan mein ho sakti he, ya data maujood nahi.']);
  try{const ev=divEvents(a.sym,a.R),p=predictDiv(ev,price);if(p&&p.yld>=5)t.push(['g','Dividend stock','Dividend wala share',`Paid about ${p.yld.toFixed(1)}% of the price as dividend in the last 12 months.`,`Pichle 12 mahine mein qeemat ka takreeban ${p.yld.toFixed(1)}% dividend diya.`])}catch(e){}
  if(a.sg>0.035)t.push(['r','Speculative','Speculative',`Daily swing is about ${(a.sg*100).toFixed(1)}%: the price can jump or drop fast. Only for people who accept high risk.`,`Roz ka utaar-charhao takreeban ${(a.sg*100).toFixed(1)}%: qeemat tezi se upar neeche ho sakti he. Sirf risk lene walon ke liye.`]);
  if(V.turn&&V.turn<5e6)t.push(['r','Thin trading','Kam trading','Few shares trade each day, so selling a large amount can be hard.','Roz kam shares bikte hain, is liye ziada shares bechna mushkil ho sakta he.']);
  else if(V.turn>=1e8)t.push(['g','Heavily traded','Zyada trading','Lots of shares trade every day, so it is easy to buy and sell.','Roz bohat shares bikte hain, is liye khareedna bechna aasan he.']);
  if(D.sector)t.push(['','Sector: '+D.sector,'Sector: '+D.sector,'The industry this company is in.','Company jis sanat se judi he.']);
  return t}
function holdAdvice(a,L,C){let h=null;try{h=invCalc().hold.find(x=>x.sym===a.sym)}catch(e){}if(!h)return '';
  const sh=L[0],md=L[1],lg=L[2],unr=(a.price/h.avg-1)*100,rsi=a.r14||50;let act,why;
  if(a.price<=md.stop){act='exit';why=[`Price is under the medium-term stop (${pxF(md.stop)}). The trend may be breaking; limiting the loss is an option.`,`Qeemat medium muddat ke stop (${pxF(md.stop)}) se neeche he. Trend toot sakta he; nuqsan rokna ek raasta he.`]}
  else if(a.price>=sh.target*0.985||(rsi>72&&unr>5)){act='trim';why=[`Price is near the short-term target (${pxF(sh.target)}) or very stretched (RSI ${rsi.toFixed(0)}). Booking part of the profit is an option; keep the rest for the medium target ${pxF(md.target)}.`,`Qeemat short muddat ke target (${pxF(sh.target)}) ke qareeb he ya bohat chadh chuki (RSI ${rsi.toFixed(0)}). Kuch munafa utha lena ek raasta he; baqi medium target ${pxF(md.target)} ke liye rakhein.`]}
  else if(a.tcls==='red'){act='hold';why=[`The trend is down. Avoid adding more for now; if it falls below ${pxF(md.stop)}, think about exiting.`,`Trend neeche he. Abhi mazeed na khareedein; agar ${pxF(md.stop)} se neeche gaya to nikalne par ghaur karein.`]}
  else if(a.tcls==='grn'&&md.status!=='wait'){act='add';why=[`The trend is up and the price is in or under the medium entry zone (${pxF(md.entryLo)} – ${pxF(md.entryHi)}). Adding a small amount is an option; stop ${pxF(md.stop)}.`,`Trend upar he aur qeemat medium entry zone (${pxF(md.entryLo)} – ${pxF(md.entryHi)}) mein ya us se neeche he. Thora sa mazeed khareedna ek raasta he; stop ${pxF(md.stop)}.`]}
  else{act='hold';why=[`No strong reason to change. Keep it and watch ${pxF(md.stop)} (stop) and ${pxF(md.target)} (target).`,`Badalne ki koi mazboot wajah nahi. Rakhein aur ${pxF(md.stop)} (stop) aur ${pxF(md.target)} (target) dekhte rahein.`]}
  const lab={exit:['EXIT','NIKAL JAYEIN (Exit)'],trim:['TRIM (sell some)','THORA BECHEIN (Trim)'],add:['ADD a little','AUR KHAREEDEIN (Add)'],hold:['HOLD','RAKHEIN (Hold)']}[act];
  const ex=[];if(C&&C.verdict==='up'&&C.level!=='lo')ex.push(['Upper circuit signal today: avoid selling in a hurry.','Aaj upper circuit ka ishara: jaldbazi mein na bechein.']);if(C&&C.verdict==='down'&&C.level!=='lo')ex.push(['Lower circuit risk today: be careful with new buying.','Aaj lower circuit ka khatra: naya khareedne mein ehtiyat karein.']);
  ex.push([`Long term view: target ${pxF(lg.target)} (${pxW(lg.exitDate,lg.dTarget)}), stop ${pxF(lg.stop)}.`,`Lambi muddat ka nazariya: target ${pxF(lg.target)} (${pxW(lg.exitDate,lg.dTarget)}), stop ${pxF(lg.stop)}.`]);
  return `<div class="card advc" style="margin-top:12px"><b class="mont">${tr('If you hold this share','Agar yeh share aap ke paas he')}</b><div class="mut sm" style="margin-top:4px">${tr(`You hold ${Math.round(h.qty*100)/100} shares at average ${pxF(h.avg)}; now ${pxF(a.price)} (${unr>=0?'+':''}${unr.toFixed(1)}%).`,`Aap ke paas ${Math.round(h.qty*100)/100} shares hain, average ${pxF(h.avg)}; abhi ${pxF(a.price)} (${unr>=0?'+':''}${unr.toFixed(1)}%).`)}</div>
   <div class="cvd ${act==='exit'?'r':act==='hold'?'':'g'}">${tr(lab[0],lab[1])}</div><p class="sm" style="margin:6px 0 0">${tr(why[0],why[1])}</p><ul class="vlist">${ex.map(e=>`<li>${tr(e[0],e[1])}</li>`).join('')}</ul>
   <p class="mut sm" style="margin:8px 0 0">${tr('This is an estimate from past prices and volume, not advice. Decide with your own research.','Yeh purani qeemat aur volume se andaza he, mashwara nahi. Faisla apni research se karein.')}</p></div>`}
function anaExtra(a){const L=anaL(a),T=anaTags(a),Rg=anaRanges(a),C=circuitCall(a),VN=volNotes(a);let h='';
  h+=`<div class="card" style="margin-top:12px"><b class="mont">${tr('Type of stock','Stock ki qisam')}</b><div class="tgs">${T.map(x=>`<div><span class="tg ${x[0]}">${esc(tr(x[1],x[2]))}</span><span>${esc(tr(x[3],x[4]))}</span></div>`).join('')}</div><p class="mut sm" style="margin:8px 0 0">${esc(skFundNote(a))}</p></div>`;
  h+=`<div class="card" style="margin-top:12px"><b class="mont">${tr('Price ranges','Qeemat ki ranges')}</b>${rangeRow(tr('Day range (low – high)','Aaj ki range (low – high)'),Rg.day,a.price)}${rangeRow(tr('52-week range','52 hafte ki range'),Rg.w52,a.price)}${rangeRow(tr('Circuit range (lower – upper)','Circuit range (lower – upper)'),Rg.circ,a.price)}${Rg.day&&Rg.circ?'':`<p class="mut sm" style="margin:8px 0 0">${tr('Live day and circuit numbers are not available right now.','Aaj aur circuit ke live number abhi nahi mil rahe.')}</p>`}</div>`;
  h+=`<div class="card" style="margin-top:12px"><b class="mont">${tr('Circuit watch (estimate)','Circuit ka andaza')}</b>`;
  if(!C)h+=`<p class="mut sm" style="margin:6px 0 0">${tr('Live circuit data is not available right now.','Circuit ka live data abhi nahi mil raha.')}</p>`;
  else{const lv={hi:['strong signal','mazboot ishara'],mid:['some signal','kuch ishara'],lo:['weak signal','kamzor ishara']}[C.level];
    h+=`<div class="sl"><span class="grow">${tr('Upper circuit','Upper circuit')}</span><b class="num grn">${pxF(C.up)}</b><span class="mut">+${C.toUp.toFixed(1)}%</span></div><div class="sl"><span class="grow">${tr('Lower circuit','Lower circuit')}</span><b class="num red">${pxF(C.lo)}</b><span class="mut">-${C.toLo.toFixed(1)}%</span></div>
     <div class="cvd ${C.verdict==='up'?'g':C.verdict==='down'?'r':''}">${C.verdict==='up'?tr('May hit the UPPER circuit','UPPER circuit lag sakta he'):C.verdict==='down'?tr('May hit the LOWER circuit','LOWER circuit lag sakta he'):tr('No circuit signal right now','Abhi circuit ka koi ishara nahi')}${C.verdict!=='none'?' <span class="mut sm">· '+tr(lv[0],lv[1])+'</span>':''}</div>
     <ul class="vlist">${C.reasons.length?C.reasons.map(r=>`<li>${tr(r[0],r[1])}</li>`).join(''):`<li>${tr('Price is far from both circuits and there is no unusual rush.','Qeemat dono circuits se door he aur koi ghair mamooli hujoom nahi.')}</li>`}${C.hits?`<li>${tr(`In the last year it moved ${C.lim.toFixed(1)}% or more in a day ${C.hits} times.`,`Pichle saal yeh ek din mein ${C.lim.toFixed(1)}% ya zyada ${C.hits} baar chala.`)}</li>`:''}</ul>
     <p class="mut sm" style="margin:8px 0 0">${tr('Based on today\'s price, volume so far and the buy/sell queue. It can change within minutes.','Aaj ki qeemat, ab tak ke volume aur khareed/bech ki qatar par. Chand minutes mein badal sakta he.')}</p>`}
  h+=`</div>`;
  h+=`<div class="card" style="margin-top:12px"><b class="mont">${tr('Volume reading','Volume ka jaiza')}</b><ul class="vlist">${VN.map(x=>`<li>${tr(x[0],x[1])}</li>`).join('')}</ul></div>`;
  h+=`<div class="sec" style="margin-top:14px"><h2>${tr('Entry / exit levels (with volume)','Entry / exit levels (volume ke saath)')}</h2></div><p class="mut sm" style="margin:4px 2px 0">${tr('Levels sit where many shares changed hands before (strong floors and ceilings), sized to each time frame.','Levels wahan hain jahan pehle bohat shares bike (mazboot sahara aur rukawat), har muddat ke hisaab se.')}</p>`;
  for(const x of L){const stT={in:tr('Price is in the entry zone now.','Qeemat abhi entry zone mein he.'),wait:tr('Price is above the zone: wait for a dip.','Qeemat zone se upar he: girne ka intezar karein.'),below:tr('Price is under the zone: support may be breaking, wait for it to turn up.','Qeemat zone se neeche he: sahara toot sakta he, upar mudne ka intezar karein.')}[x.status];
    h+=`<div class="card hz-${x.k}" style="margin-top:10px"><div class="row"><b class="mont grow">${tr(x.label[0],x.label[1])}</b><span class="tagx">${tr('Confidence','Bharosa')}: ${confL(x.conf)}</span></div>
     <div class="sl"><span class="grow">${tr('Entry zone','Entry zone (khareed ki jagah)')}</span><b class="num grn">${pxF(x.entryLo)} – ${pxF(x.entryHi)}</b><span class="mut">${x.status==='in'?tr('now','abhi'):pxW(x.entryDate,x.dEntry)}</span></div>
     <div class="sl"><span class="grow">${tr('Exit / target','Exit / target')}</span><b class="num grn">${pxF(x.target)}</b><span class="mut">${x.tgtPct>=0?'+':''}${x.tgtPct.toFixed(1)}% · ${pxW(x.exitDate,x.dTarget)}</span></div>
     <div class="sl"><span class="grow">${tr('Stop-loss','Stop-loss (nuqsan rokne ki hadd)')}</span><b class="num red">${pxF(x.stop)}</b><span class="mut">${x.stopPct.toFixed(1)}%</span></div>
     <div class="sl"><span class="grow">Reward : Risk</span><b class="num">${x.rr.toFixed(1)} : 1</b><span class="mut">${x.rr>=2?tr('good ratio','achha tanasub'):x.rr>=1?tr('fair','theek'):tr('weak','kamzor')}</span></div>
     <p class="mut sm" style="margin:6px 0 0">${stT}${x.volSup?' '+tr('Heavy past trading supports this floor.','Is jagah pehle bohat trading hui, is liye sahara mazboot he.'):''}</p></div>`}
  h+=holdAdvice(a,L,C);return h}
function chartSvg(a){const R=jRange(a.R);const c=R.map(r=>r.c);const all=a.R.map(r=>r.c),off=a.R.indexOf(R[0]);
  const m20=R.map((_,i)=>sma(all,20,off+i)),m50=R.map((_,i)=>sma(all,50,off+i));
  return jRangeBar()+jLine({id:'sa_'+a.sym,dates:R.map(r=>r.d),label:a.sym,
    vol:R.some(r=>r.v>0)?R.map(r=>r.v||0):null,series:[{name:tr('Price','Qeemat'),col:'var(--ch1)',w:2,vals:c},{name:tr('20-day avg','20-din avg'),col:'var(--ch2)',w:1.3,vals:m20},{name:tr('50-day avg','50-din avg'),col:'var(--ch3)',w:1,dash:'3 3',vals:m50}],
    hl:[{v:anaL(a)[1].target,col:'var(--grn)',t:tr('Target','Target')},{v:anaL(a)[1].stop,col:'var(--red)',t:tr('Stop','Stop')}],zone:[anaL(a)[1].entryLo,anaL(a)[1].entryHi]})+jRangeStats(R)+
   `<div class="lgd2">${[['var(--ch1)','',tr('Price','Qeemat'),tr('closing price of the share each day','har din share ki closing qeemat')],
     ['var(--ch2)','',tr('20-day avg','20-din avg'),tr('average of the last 20 days. Price above it = short-term strength, below it = weakness','pichle 20 din ki average. Qeemat is se upar = chhote waqt ki taqat, neeche = kamzori')],
     ['var(--ch3)','dash',tr('50-day avg','50-din avg'),tr('average of the last 50 days, shows the longer trend','pichle 50 din ki average, lamba trend dikhati hai')],
     ['var(--grn)','z',tr('Entry zone','Entry zone'),tr('green band: suggested price area to buy (medium term)','hara hissa: khareedne ke liye munasib qeemat (medium muddat)')],
     ['var(--grn)','dash',tr('Target','Target'),tr('price where you may take profit (medium term)','jahan munafa le sakte hain (medium muddat)')],
     ['var(--red)','dash',tr('Stop','Stop'),tr('if price falls below this, exit to limit the loss','agar qeemat is se neeche jaye to nuqsan rokne ke liye nikal jayen')]].concat(R.some(r=>r.v>0)?[['var(--mut)','',tr('Volume','Volume'),tr('bars at the bottom: shares traded each day (green = price rose, red = fell). Tall bars mean more interest','neeche ke bars: har din kitne shares bike (hara = qeemat upar, laal = neeche). Ooncha bar yaani zyada dilchaspi')]]:[]).map(([c,k,n,d])=>`<div><i class="k ${k}" style="${k==='z'?'background:color-mix(in srgb,'+c+' 30%,transparent)':'border-color:'+c}"></i><div><b>${n}</b> <span>· ${d}</span></div></div>`).join('')}
    <div class="mut" style="font-size:11px">${tr('Tap or drag on the chart to see the date and values.','Chart par tap karein ya ungli chalayen, tareekh aur qeemat nazar aayegi.')}</div></div>`}

const symList=()=>{const s=new Set(INV().trades.map(t=>t.sym).filter(Boolean));if(PXH.idx)Object.keys(PXH.idx.symbols||{}).forEach(x=>s.add(x));return [...s].sort()};
const symBox=(id,val,act)=>`<div class="chf"><input class="inp" id="${id}" list="${id}l" value="${esc(val)}" placeholder="${tr('Symbol, e.g. FFC','Symbol, jaise FFC')}" autocapitalize="characters"><datalist id="${id}l">${symList().map(x=>`<option value="${esc(x)}">`).join('')}</datalist><button class="btn" data-act="${act}">${ic('search')} ${tr('Show','Dekhein')}</button></div>`;
const heldSyms=()=>{try{return invCalc().hold.map(h=>h.sym)}catch(e){return []}};

function saV(){if(!SA.sym){SA.sym=heldSyms()[0]||'';if(SA.sym&&!SA.busy)setTimeout(()=>saRun(),0)}const a=SA.res;
  let h=`<div class="card" style="margin-top:12px"><b class="mont">${tr('Stock Analysis','Stock ka jaiza')}</b><div class="mut sm">${tr('History from Drive + live rate from Supabase. All the working is done here.','Drive ki history + Supabase ka live rate. Sab hisaab yahin hota hai.')}</div>${symBox('sasym',SA.sym,'sago')}</div>`;
  if(SA.busy)return h+`<div class="card mut" style="margin-top:12px">${esc(tr(`Loading ${SA.sym} history…`,`${SA.sym} ki history aa rahi hai…`))}</div>`;
  if(SA.err)return h+`<div class="card" style="margin-top:12px">${esc(SA.err)}</div>`;
  if(!a)return h;
  return h+skPanel(a.sym,()=>skVerdict(a)+saBody(a)+lvMini(a.sym))+NOTE()}
function saBody(a,mini){
  if(a.n<15)return `<div class="card" style="margin-top:12px"><b>${esc(a.sym)}</b>: ${tr(`only ${a.n} days of history so far. A good calculation needs at least 30 days (better 200). On the PC, download older dates with <b>PSX Download</b>.`,`abhi sirf ${a.n} din ki history hai. Achhe hisaab ke liye kam az kam 30 din (behtar 200) chahiye. PC par <b>PSX Download</b> se purani dates ki files bhi download kar lein.`)}</div>`;
  const nm=PXH.idx&&PXH.idx.symbols&&PXH.idx.symbols[a.sym]?PXH.idx.symbols[a.sym][0]:'';
  let h=`<div class="card" style="margin-top:12px"><div class="row">${symBadge(a.sym)}<span class="grow"><b class="mont">${esc(a.sym)}</b> <span class="mut sm">${esc(nm)}</span><div class="mut sm">${tr(`${a.n} days of history · last ${dLabel(a.last.d)}`,`${a.n} din ki history · aakhri ${dLabel(a.last.d)}`)}${a.last.live?' (live)':''}</div></span><b class="num" style="font:700 20px Sora,sans-serif">${pxF(a.price)}</b></div>${chartSvg(a)}</div>
  <div class="g2" style="margin-top:12px"><div class="card kp"><span>Trend</span><b class="${a.tcls}" style="font-size:15px">${a.trend}</b><i>${tr('20-day avg','20-din avg')} ${pxF(a.s20)}${a.s50?' · '+tr('50-day','50-din')+' '+pxF(a.s50):''}</i></div>
   <div class="card kp"><span>Momentum</span><b style="font-size:15px">${esc(a.mom)}</b><i>${tr('Daily swing','Roz ka utaar-charhao')} ~${(a.sg*100).toFixed(1)}%</i></div>
   <div class="card kp"><span>${tr('Support (floor below)','Support (neeche sahara)')}</span><b class="num">${pxF(a.sup)}</b><i>${((a.sup/a.price-1)*100).toFixed(1)}% ${tr('below','neeche')}</i></div>
   <div class="card kp"><span>${tr('Resistance (ceiling above)','Resistance (upar rukawat)')}</span><b class="num">${pxF(a.res)}</b><i>${((a.res/a.price-1)*100).toFixed(1)}% ${tr('above','upar')}</i></div></div>`;
  h+=anaExtra(a);
  return h}
async function saRun(sym){sym=(sym||SA.sym||'').toUpperCase().trim();if(!sym)return toast(tr('Type a symbol','Symbol likhein'));SA={sym,busy:true,err:'',res:null};renderInv();
  try{phIndex().catch(()=>{});let R=await skHist(sym);SA.res=R.length?analyse(sym,R):null;if(SA.res)SA.res.D=await sbDetail(sym).catch(()=>null);try{lvSeen(SA.res)}catch(e){}}
  catch(e){SA.err=e&&e.code==='nosym'?tr(`No history for ${sym} on Drive. Check the symbol (e.g. FFC, OGDC).`,`${sym} ki history Drive par nahi mili. Symbol theek likhein (jaise FFC, OGDC).`):phErr(e);if(e&&e.code==='g_login')gLogin(()=>saRun(sym))}
  SA.busy=false;if(ITAB==='ana'&&ASUB==='stk')renderInv()}

/* ---- dividends ---- */
function heldQtyAt(sym,date){let q=0;for(const t of [...INV().trades].sort((a,b)=>a.date.localeCompare(b.date))){if(t.date>date)break;
  if(t.sym===sym){if(t.type==='buy'||t.type==='bonus')q+=+t.qty||0;else if(t.type==='sell')q-=+t.qty||0;else if(t.type==='merge')q-=+t.qty||0}
  if(t.type==='merge'&&t.sym2===sym)q+=+t.qty2||0}return q}
function divEvents(sym,R){const ev=[];const hasTags=R.some(r=>r.tg);
  for(let i=1;i<R.length;i++){const pc=R[i-1].c,ld=R[i].ld,tg=R[i].tg||'',ptg=R[i-1].tg||'';const gap=(Date.parse(R[i].d)-Date.parse(R[i-1].d))/864e5;const drop=pc>0&&ld>0&&gap<=5?(pc-ld)/pc:0;
    if(tg){if(!ptg&&gap<=5&&/XD/.test(tg))ev.push({d:R[i].d,ps:drop>0.003?pc-ld:null,src:'ex',pct:drop>0.003?drop*100:null,tag:tg});continue}
    if(!hasTags&&drop>0.003&&drop<0.15)ev.push({d:R[i].d,ps:pc-ld,src:'ex',pct:drop*100,guess:true})}
  for(const t of INV().trades.filter(t=>t.type==='dividend'&&t.sym===sym&&+t.amount>0)){const q=heldQtyAt(sym,addDays(t.date,-20))||heldQtyAt(sym,t.date);const ps=q>0?(+t.amount)/q:null;
    const m=ev.find(e=>e.src==='ex'&&!e.paid&&t.date>=e.d&&t.date<=addDays(e.d,75)&&(ps==null||e.ps==null||Math.abs(ps/e.ps-1)<0.25));
    if(m){m.paid=t.date;m.mine=+t.amount;if(m.ps==null&&ps)m.ps=ps}else if(ps)ev.push({d:t.date,ps,src:'mine',paid:t.date,mine:+t.amount})}
  return ev.sort((a,b)=>a.d.localeCompare(b.d))}
function predictDiv(ev,price){if(!ev.length)return null;const now=today();const last=ev[ev.length-1];
  const yr=ev.filter(e=>e.d>=addDays(now,-365));const ttm=yr.reduce((s,e)=>s+(e.ps||0),0);const known=[...ev].reverse().find(e=>e.ps>0);
  const cl=[];for(const e of ev){const m=+e.d.slice(5,7);let c=cl.find(c=>Math.min(Math.abs(c.m-m),12-Math.abs(c.m-m))<=1);if(!c)cl.push(c={m,ev:[]});c.ev.push(e)}
  let best=null;for(const c of cl){const years=new Set(c.ev.map(e=>e.d.slice(0,4))).size;const L=c.ev[c.ev.length-1];let nd=L.d;while(nd<=now)nd=addDays(nd,365);
    const pe=[...c.ev].reverse().find(e=>e.d.slice(0,4)!==L.d.slice(0,4)&&e.ps>0);const prev=pe?pe.ps:null;const lps=L.ps||(known&&known.ps)||null;const g=prev&&L.ps?Math.min(1.5,Math.max(0.7,L.ps/prev)):1;const cand={date:nd,ps:lps?lps*g:null,conf:years>=3?'hi':years===2?'mid':'lo',years,basis:years>1?tr(`around ${MON[+L.d.slice(5,7)-1]} for ${years} years`,`${years} saal se ${MON[+L.d.slice(5,7)-1]} ke aas paas`):tr(`last time ${dLabel(L.d)}`,`pichli dafa ${dLabel(L.d)}`)};
    if(!best||cand.date<best.date)best=cand}
  if(ev.length>=3&&best&&best.conf==='lo'){const gaps=[];for(let i=1;i<ev.length;i++)gaps.push((Date.parse(ev[i].d)-Date.parse(ev[i-1].d))/864e5);gaps.sort((a,b)=>a-b);const gm=gaps[gaps.length>>1];
    if(gm>=60){let nd=addDays(last.d,Math.round(gm));while(nd<=now)nd=addDays(nd,Math.round(gm));best={date:nd,ps:last.ps||(known&&known.ps)||null,conf:'lo',basis:tr(`usually every ~${Math.round(gm/30)} months`,`aam taur par har ~${Math.round(gm/30)} mahine`)}}}
  return{...best,ttm,yld:price?ttm/price*100:null,last}}
const confL=c=>c==='hi'?tr('High','Zyada'):c==='mid'?tr('Medium','Darmiyana'):tr('Low','Kam');
function dpPredCards(p){return `<div class="g2" style="margin-top:10px"><div class="card kp"><span>${tr('Next dividend (estimate)','Agla dividend (andaza)')}</span><b>${pxY(p.date)}</b><i>${esc(p.basis)}</i></div><div class="card kp"><span>${tr('Per share (estimate)','Fi share (andaza)')}</span><b class="num grn">${p.ps?'Rs '+pxF(p.ps):tr('Amount not known yet','Raqam abhi maloom nahi')}</b><i>${tr('Confidence','Bharosa')}: ${confL(p.conf)}</i></div>
      <div class="card kp"><span>${tr('Last 12 months','Pichle 12 mahine')}</span><b class="num">Rs ${pxF(p.ttm)}</b><i>${tr('per share','fi share')}</i></div><div class="card kp"><span>Dividend yield</span><b class="num">${p.yld!=null?p.yld.toFixed(1)+'%':'–'}</b><i>${tr('12 months ÷ price','12 mahine ÷ price')}</i></div></div>`}
function dpV(){if(!DP.sym){DP.sym=heldSyms()[0]||'';if(DP.sym&&!DP.busy)setTimeout(()=>dpRun(),0)}const r=DP.res;
  let h=`<div class="card" style="margin-top:12px"><b class="mont">${tr('Dividend Prediction','Dividend ka andaza')}</b><div class="mut sm">${tr('Estimates the next dividend from the ex-date price drop (LDCP) in PSX history plus the dividends you received.','PSX history mein ex-date ke din price ka adjust hona (LDCP) + aap ke apne mile dividends dekh kar agla dividend ka andaza.')}</div>${symBox('dpsym',DP.sym,'dpgo')}</div>`;
  if(DP.busy)h+=`<div class="card mut" style="margin-top:12px">${esc(tr(`Loading ${DP.sym} data…`,`${DP.sym} ka data aa raha hai…`))}</div>`;else if(DP.err)h+=`<div class="card" style="margin-top:12px">${esc(DP.err)}</div>`;
  else if(r){const p=r.pred;h+=`<div class="card" style="margin-top:12px"><div class="row">${symBadge(r.sym)}<span class="grow"><b class="mont">${esc(r.sym)}</b><div class="mut sm">${tr(`${r.n} days of history · price ${pxF(r.price)}`,`${r.n} din ki history · price ${pxF(r.price)}`)}</div></span></div>`;
    if(!p)h+=`<p class="sm" style="margin:10px 0 0">${tr('No dividend record found yet. The longer the history (download older PSX files), the better the estimate. Keep adding a "Dividend" entry in Jeb Invest for dividends you receive.','Abhi koi dividend record nahi mila. History jitni lambi hogi (purani PSX files download karein), utna behtar andaza. Jo dividend aap ko mile, Jeb Invest mein "Dividend" entry bhi daalte rahein.')}</p>`;
    else h+=dpPredCards(p);
    if(r.ev.length)h+=`<div class="lbl" style="margin-top:12px">${tr('Past dividends','Pichle dividends')}</div><table class="stbl"><thead><tr><th>Ex-date</th><th>${tr('Per share','Fi share')}</th><th>%</th><th>${tr('You got','Aap ko mila')}</th></tr></thead><tbody>${r.ev.slice().reverse().map(e=>`<tr><td>${esc(e.d)}${e.src==='mine'?` <span class="tagx">${tr('your entry','aap ki entry')}</span>`:e.tag?' <span class="tagx">PSX XD</span>':e.guess?` <span class="tagx">${tr('estimate','andaza')}</span>`:''}</td><td>${pxF(e.ps)}</td><td>${e.pct?e.pct.toFixed(1)+'%':'–'}</td><td>${e.mine?f0(e.mine):'–'}</td></tr>`).join('')}</tbody></table>
      <p class="mut sm" style="margin:6px 2px 0">${tr('"PSX XD" = PSX itself marked ex-dividend that day. "estimate" = guessed only from the price gap (it can also be a bonus/right). If the amount is unknown, add the dividend entry you received and Jeb adds it in.','"PSX XD" = PSX ne khud us din ex-dividend likha. "andaza" = sirf price ke farq se andaza (kabhi bonus/right bhi ho sakta hai). Raqam maloom na ho to apni mili hui dividend entry daalein, Jeb khud jor dega.')}</p>`;
    h+='</div>'}
  /* calendar of ALL PSX stocks (held or not), nearest date first, with a filter (saad 2026-12-08) */
  const held=new Set(heldSyms());const F=DP.f||'all';
  h+=`<div class="card" style="margin-top:12px" id="dpcal"><div class="row"><b class="mont grow">${tr('Dividend calendar · all PSX stocks','Dividend calendar · saare PSX stocks')}</b><button class="btn o" style="width:auto;padding:6px 12px" data-act="dpall" ${DP.allBusy?'disabled':''}>${DP.allBusy?tr('Making…','Ban raha hai…'):DP.all?tr('Refresh','Taaza karein'):tr('Make','Banayein')}</button></div>
   <div class="chips" style="margin-top:10px" data-swipe-no>${[['all',tr('All','Sab')],['held',tr('Mine','Mere paas')],['not',tr('Not mine','Mere paas nahi')]].map(([v,l])=>`<button data-act="dpf" data-v="${v}" class="${F===v?'on':''}">${l}</button>`).join('')}</div>`;
  if(DP.allBusy&&DP.prog)h+=`<div class="mut sm" style="margin-top:8px">${tr(`Checking ${DP.prog[0]} of ${DP.prog[1]} stocks…`,`${DP.prog[1]} mein se ${DP.prog[0]} stocks dekh liye…`)}</div>`;
  if(DP.all){const now=today();const L=DP.all.filter(x=>x.p&&x.p.date>=now&&(F==='all'||(F==='held')===held.has(x.sym))).sort((a,b)=>a.p.date.localeCompare(b.p.date)||a.sym.localeCompare(b.sym));
    h+=L.length?`<table class="stbl dpt"><thead><tr><th>Share</th><th>${tr('Next (estimate)','Agla (andaza)')}</th><th>${tr('Per share','Fi share')}</th><th>${tr('You (estimate)','Aap ko (andaza)')}</th></tr></thead><tbody>${L.map(x=>{const q=held.has(x.sym)?x.q:0;return `<tr data-act="dpone" data-s="${esc(x.sym)}" data-d="${esc(x.p.date)}"><td><span class="row" style="gap:8px">${symBadge(x.sym)}<span>${esc(x.sym)}${q?` <span class="tagx">${tr('mine','mere')}</span>`:''}</span></span></td><td data-v="${esc(x.p.date)}">${esc(dLabel(x.p.date).replace(/,.*$/,''))}${x.p.date.slice(0,4)!==today().slice(0,4)?`<small>${x.p.date.slice(0,4)}</small>`:''}</td><td>${x.p.ps?pxF(x.p.ps):'–'}</td><td>${q&&x.p.ps?f0(x.p.ps*q):'–'}</td></tr>`}).join('')}</tbody></table><p class="mut sm" style="margin:6px 2px 0">${tr(`${L.length} stocks · before tax · nearest date on top. Tap a row for details.`,`${L.length} stocks · tax se pehle · jo date qareeb he woh upar. Tafseel ke liye row par tap karein.`)}</p>`
      :`<div class="mut" style="margin-top:10px">${tr('No upcoming dividend found for this filter.','Is filter mein koi aane wala dividend nahi mila.')}</div>`}
  else if(!DP.allBusy)h+=`<p class="mut sm" style="margin:8px 0 0">${tr('Press "Make" to check every PSX stock (it reads the history from Drive, so it can take a minute).','"Banayein" dabayein, Jeb har PSX stock dekhega (Drive se history parhta he, is liye ek minute lag sakta he).')}</p>`;
  h+='</div>';
  return h+NOTE()}
async function dpRun(sym){sym=(sym||DP.sym||'').toUpperCase().trim();if(!sym)return toast(tr('Type a symbol','Symbol likhein'));DP={...DP,sym,busy:true,err:'',res:null};renderInv();
  try{let R=await phHist(sym);R=await phLive(sym,R);const price=R.length?R[R.length-1].c:0;const ev=divEvents(sym,R);DP.res={sym,n:R.length,price,ev,pred:predictDiv(ev,price)}}
  catch(e){DP.err=phErr(e);if(e&&e.code==='g_login')gLogin(()=>dpRun(sym))}DP.busy=false;if(ITAB==='ana'&&ASUB==='divp')renderInv()}
function dpUniverse(){const s=new Set(heldSyms());if(PXH.idx&&PXH.idx.symbols)Object.keys(PXH.idx.symbols).forEach(x=>s.add(x));else Object.keys(PSXLOGO).forEach(x=>s.add(x));return [...s].sort()}
async function dpAll(){DP.allBusy=true;DP.prog=null;renderInv();const out=[];const hq={};try{invCalc().hold.forEach(h=>hq[h.sym]=h)}catch(e){}
  try{try{await phIndex()}catch(e){if(e&&e.code==='g_login'){gLogin(dpAll);throw e}}
    const U=dpUniverse();let i=0;
    for(const sym of U){i++;if(i%25===0){DP.prog=[i,U.length];if(ITAB==='ana'&&ASUB==='divp')renderInv()}
      let R=[];try{R=await phHist(sym)}catch(e){if(e&&e.code==='g_login'){gLogin(dpAll);throw e}if(e&&/no_/.test(e.code||'')&&!hq[sym])continue}
      const h=hq[sym];const price=R.length?R[R.length-1].c:(h&&h.price||0);const p=predictDiv(divEvents(sym,R),price);if(p||h)out.push({sym,q:h?h.qty:0,p})}
    DP.all=out}catch(e){toast(phErr(e))}DP.allBusy=false;DP.prog=null;if(ITAB==='ana'&&ASUB==='divp')renderInv()}

/* hook into Analytics tab */
const _anaV0=anaV;
anaV=function(){const two=`<div class="seg3" style="margin-top:8px">${[['stk',tr('Stock Analysis','Stock ka jaiza')],['divp',tr('Dividend Prediction','Dividend ka andaza')],['lvl',tr('Levels record','Levels ka record')]].map(([v,l])=>`<button data-act="isub" data-k="a" data-v="${v}" class="${ASUB===v?'on':''}">${l}</button>`).join('')}</div>`;
  const top=seg('a',[['perf','Performance'],['inc','Income'],['alloc','Allocation']],ASUB);
  if(ASUB==='stk')return top+two+saV();if(ASUB==='divp')return top+two+dpV();if(ASUB==='lvl')return top+two+lvV();
  const b=_anaV0();return b.includes(top)?b.replace(top,top+two):two+b};
Object.assign(ACT,{dpf:b=>{DP.f=b.dataset.v;renderInv()},sago:()=>saRun(($('#sasym')||{}).value),dpgo:()=>dpRun(($('#dpsym')||{}).value),dpall:()=>dpAll(),
  dpone:b=>{DP.sym=b.dataset.s;dpRun(b.dataset.s);$('#iscroll').scrollTop=0},syman:b=>{closeAll();ITAB='ana';ASUB=b.dataset.v||'stk';if(ASUB==='stk'){SA.sym=b.dataset.s;saRun(b.dataset.s)}else{DP.sym=b.dataset.s;dpRun(b.dataset.s)}renderInv()}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const id=e.target&&e.target.id;if(id==='sasym'){e.preventDefault();saRun(e.target.value)}else if(id==='dpsym'){e.preventDefault();dpRun(e.target.value)}});
/* tapping a stock (saad 2026-12-08): its Analysis + Dividend estimate show above the ledger */
const SYMI={};
function symInfoLoad(sym){const o=SYMI[sym];if(o&&(o.busy||Date.now()-o.at<600000))return;SYMI[sym]={busy:true,at:Date.now()};
  (async()=>{const r={busy:false,at:Date.now()};try{let R=await skHist(sym);r.a=analyse(sym,R);r.a.D=await sbDetail(sym).catch(()=>null);try{lvSeen(r.a)}catch(e){}const ev=divEvents(sym,R);r.ev=ev;r.p=predictDiv(ev,R[R.length-1].c)}
    catch(e){r.err=e&&e.code==='nosym'?tr(`No price history for ${sym} on Drive yet.`,`${sym} ki price history Drive par abhi nahi.`):phErr(e);r.code=e&&e.code}SYMI[sym]=r;if(SH.length)refreshSheet()})()}
function symInfoHtmlA(sym){const o=SYMI[sym];if(!o||o.busy){symInfoLoad(sym);return `<div class="card mut syminfo" style="margin-top:12px">${esc(tr(`Loading ${sym} analysis and dividend…`,`${sym} ka jaiza aur dividend aa raha hai…`))}</div>`}
  if(o.err)return `<div class="card syminfo" style="margin-top:12px"><b class="mont">${tr('Analysis & dividend','Jaiza aur dividend')}</b><div class="mut sm" style="margin-top:4px">${esc(o.err)}</div></div>`;
  return `<div class="syminfo"><div class="sec" style="margin-top:14px"><h2>${tr('Analysis','Jaiza')}</h2></div>${saBody(o.a,true)}
   <div class="sec" style="margin-top:14px"><h2>${tr('Dividend','Dividend')}</h2></div><div class="card" style="margin-top:8px">${o.p?dpPredCards(o.p):`<div class="mut sm">${tr('No dividend record found yet.','Abhi koi dividend record nahi mila.')}</div>`}
   <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn o s" style="width:auto" data-act="pchart" data-s="${esc(sym)}">${ic('chart')} ${tr('Chart','Chart')}</button><button class="btn o s" style="width:auto" data-act="syman" data-v="stk" data-s="${esc(sym)}">${tr('Full analysis','Poora jaiza')}</button><button class="btn o s" style="width:auto" data-act="syman" data-v="divp" data-s="${esc(sym)}">${tr('Dividend details','Dividend ki tafseel')}</button></div></div>${NOTE()}</div>`}
window.__jebPSX={analyse,symInfoHtml,SYMI,predictDiv,divEvents,addTD,phHist,get SA(){return SA},get DP(){return DP}};

