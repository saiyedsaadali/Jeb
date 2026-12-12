/* web / news / today's-rate questions skip the local answers and go to the AI (saad 2026-12-08) */
function chWebQ(q){const s=' '+String(q).toLowerCase()+' ';return /(net se|internet|online|search|google|\bweb\b|news|khabar|khabrein|khabren|headline|aaj k[aei]? .*(rate|rates|bhao|bhaao|qeemat|price)|aj k[aei]? .*(rate|rates|bhao|qeemat|price)|today'?s? .*(rate|price)|market rate|dollar rate|open market|interbank|weather|mausam|latest|taza tareen|abhi ka rate|kitne ka chal raha)/.test(s)}
/* chat memory survives closing the app (last 30 messages, this phone) */
const CHKEY=()=>'hk_chat_'+(typeof PID!=='undefined'?PID:'');
function chSave(){try{localStorage.setItem(CHKEY(),JSON.stringify(CH.msgs.slice(-30).map(x=>({r:x.r,t:String(x.t||'').slice(0,1500),src:x.src||''}))))}catch(e){}}
function chLoad(){if(CH.msgs.length)return;try{const a=JSON.parse(localStorage.getItem(CHKEY())||'[]');if(Array.isArray(a))CH.msgs=a.filter(x=>x&&x.t&&(x.r==='u'||x.r==='a'))}catch(e){}}
/* mic in the chat box: speech becomes text live (English or Urdu, as the app language) */
let CHREC=null;
function chMic(){const f=document.getElementById('chf');if(!f)return;if(CHREC){try{CHREC.stop()}catch(e){}return}
  if(!SRec){toast(tr('Tap the box and use the keyboard mic','Box par tap kar ke keyboard ka mic dabayein'));try{f.q.focus()}catch(e){}return}
  let r;try{r=new SRec()}catch(e){return}CHREC=r;r.lang=LANG==='ur'?VLANG:'en-US';r.interimResults=true;r.continuous=false;const base=(f.q.value||'').trim();
  const b=f.querySelector('[data-act=chmic]');b&&b.classList.add('rec');
  r.onresult=e=>{let t='';for(const x of e.results)t+=x[0].transcript;const v=(base?base+' ':'')+t.trim();const ff=document.getElementById('chf');if(ff){ff.q.value=v;CH.draft=v}};
  r.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed')openSheet(micHelp());else if(e.error==='language-not-supported'&&r.lang!=='en-IN'){VLANG='en-IN';try{localStorage.setItem('hk_vlang',VLANG)}catch(_){}}};
  r.onend=()=>{CHREC=null;const ff=document.getElementById('chf');ff&&ff.querySelector('[data-act=chmic]')?.classList.remove('rec');try{ff&&ff.q.focus()}catch(e){}};
  try{r.start()}catch(e){CHREC=null;b&&b.classList.remove('rec')}}
Object.assign(ACT,{chmic:()=>chMic(),chnew:()=>{CH.msgs=[];CH.lastQ='';chSave();refreshSheet()}});


