/* ---------- state ---------- */
/* users: each person on this phone has their own data, opened with their own PIN */
const PH=x=>{let h=5381;for(const c of 'jeb:'+x)h=((h<<5)+h+c.charCodeAt(0))|0;return (h>>>0).toString(36)};
let PROFS=[];try{PROFS=JSON.parse(localStorage.getItem('hk_profiles'))||[]}catch(e){}
const saveProfs=()=>{try{localStorage.setItem('hk_profiles',JSON.stringify(PROFS))}catch(e){}};
if(!PROFS.length){let old=null;try{old=JSON.parse(localStorage.getItem('hk_state'))}catch(e){}PROFS=[{id:'p0',name:(old&&old.profile&&old.profile.name)||'',pin:old&&old.settings&&old.settings.pin?PH(old.settings.pin):''}];saveProfs()}
let PID='p0';
const skey=k=>PID==='p0'?k:k+'_'+PID;
const docId=k=>PID==='p0'?k:PID+'__'+k;
const prof=()=>PROFS.find(p=>p.id===PID)||{};
let S=fresh(),R={};
function loadProfile(pid){PID=pid;let st=null;try{st=JSON.parse(localStorage.getItem(skey('hk_state')))}catch(e){}S=st&&st.v?st:fresh();
  try{R=JSON.parse(localStorage.getItem(skey('hk_r')))||{}}catch(e){R={}}
  if(typeof synced!=='undefined')synced={};try{localStorage.setItem('hk_cur',pid)}catch(e){}}
let TAB='money',M=curMonth(),SAVTAB='run';
try{TAB=localStorage.getItem('hk_tab')||'money'}catch(e){}
let DB=null,SAMPLE=null,DICT=null,DL=null;

const acc=id=>S.accounts.find(a=>a.id===id);
const accName=id=>acc(id)?.name||'—';
const cat=(type,id)=>(S.cats[type]||[]).find(c=>c.id===id);
const visAcc=kind=>S.accounts.filter(a=>!a.hidden&&(kind==='person'?a.kind==='person':kind==='money'?a.kind!=='person':true));
const defAcc=()=>visAcc('money').find(a=>a.kind==='cash')||visAcc('money')[0]||S.accounts[0];
const sortTx=(a,b)=>b.date.localeCompare(a.date)||(b.time||'').localeCompare(a.time||'')||(b.created||0)-(a.created||0);
const nowTime=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())};
const monthTx=M=>S.txs.filter(t=>t.date.startsWith(M));
function fm(v,showPlus){const d=S.settings.dec||0;const n=Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});return S.settings.cur+' '+(v<0?'-':showPlus&&v>0?'+':'')+n}
const fmn=v=>Math.abs(v).toLocaleString('en-US',{maximumFractionDigits:S.settings.dec||0});

function bal(upto){
  const b={};const add=(id,v)=>{if(id)b[id]=(b[id]||0)+v};
  for(const a of S.accounts)add(a.id,+a.opening||0);
  for(const t of S.txs){if(upto&&t.date>upto)continue;const v=+t.amount||0;
    if(t.type==='expense')add(t.acc,-v);else if(t.type==='income')add(t.acc,v);
    else if(t.type==='transfer'){add(t.acc,-v);add(t.to,v)}
    else if(t.type==='person'){const s=(t.sub==='lend'||t.sub==='pay')?1:-1;add(t.acc,-s*v);add(t.person,s*v)}}
  return b}

function txInfo(t){
  if(t.type==='expense'||t.type==='income'){const c=cat(t.type,t.cat);return{title:c?.name||'Uncategorised',sub:accName(t.acc),icon:c?.icon||'other',sign:t.type==='expense'?-1:1}}
  if(t.type==='transfer')return{title:'Transfer',sub:accName(t.acc)+' → '+accName(t.to)+(t.guess?' (guessed)':''),icon:'swap',sign:0};
  return{title:SUBL[t.sub]+' · '+accName(t.person),sub:accName(t.acc),icon:'user',sign:(t.sub==='lend'||t.sub==='pay')?-1:1}}

function txRow(t){const i=txInfo(t);
  return `<button class="tx ${i.sign<0?'m':i.sign>0?'p':''}" data-act="edittx" data-id="${esc(t.id)}"><span class="av">${ic(i.icon)}</span><span class="grow"><div class="t">${esc(i.title)}</div><div class="s">${esc(i.sub)}${t.desc?' · '+esc(t.desc):''}</div></span><span class="r"><div class="a num ${i.sign<0?'':i.sign>0?'grn':''}">${S.settings.cur} ${i.sign<0?'-':''}${fmn(t.amount)}</div><div class="s">${esc(dLabel(t.date))}</div></span></button>`}

function accAv(a){
  if(!a)return `<span class="av">${ic('other')}</span>`;
  if(a.kind==='person')return `<span class="av">${ic('user')}</span>`;
  if(a.kind==='bank'){const ini=a.name.replace(/[^A-Za-z ]/g,'').split(/\s+/).filter(w=>!/^(bank|limited|of)$/i.test(w)).map(w=>w[0]).join('').slice(0,3).toUpperCase()||'B';let h=0;for(const c of a.name)h=(h*31+c.charCodeAt(0))|0;return `<span class="av b" style="background:${BCOL[Math.abs(h)%BCOL.length]}">${esc(ini)}</span>`}
  return `<span class="av">${ic(/saving/i.test(a.name)?'coins':'wallet')}</span>`}

