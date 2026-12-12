/* ---------- persistence + sync ---------- */
const col=()=>DB.collection('data/users/'+DB._uid);
let synced={},flushing=false,stimer=null,syncState='local';
function setSync(s){syncState=s;const el=$('#syncdot');if(el){el.innerHTML=s==='err'?ic('cloud','red'):s==='ok'?ic('cloud'):s==='saving'||s==='loading'?ic('cloud','mut'):'';el.title={ok:'Claude account mein saved',saving:'Saving…',loading:'Loading…',err:'Could not save online, kept on this phone',local:'Sirf is phone pe saved',slow:'Still connecting…'}[s]||''}}
function docsOf(){
  const meta=JSON.parse(JSON.stringify(S));delete meta.txs;const months={};
  for(const t of S.txs){const m=t.date.slice(0,7);(months[m]=months[m]||[]).push(t)}
  meta.months=Object.keys(months).sort();const out={};
  for(const k in synced)if(k.startsWith('tx_')||k.startsWith('lv_'))out[k]={list:[]};
  /* levels record: one online part per stock so no part gets too big */
  if(meta.lvl&&meta.lvl.log){const lg=meta.lvl.log;meta.lvl=Object.assign({},meta.lvl);delete meta.lvl.log;meta.lvSyms=Object.keys(lg).sort();for(const k of meta.lvSyms)out['lv_'+k]={list:lg[k]}}
  for(const m in months)out['tx_'+m]={list:months[m]};
  out.meta=meta;return out}
function persist(){try{localStorage.setItem(skey('hk_state'),JSON.stringify(S))}catch(e){}}
function save(){S.rev=Date.now();persist();queueSync();drvQueue();render();renderInv();refreshSheet()}
function queueSync(){if(!DB)return;clearTimeout(stimer);stimer=setTimeout(flush,800)}
async function flush(){
  if(!DB)return;if(flushing){queueSync();return}flushing=true;setSync('saving');
  try{const d=docsOf();const keys=Object.keys(d).filter(k=>k!=='meta').concat('meta');
    for(const k of keys){const j=JSON.stringify(d[k]);if(synced[k]===j)continue;await col().doc(docId(k)).set(d[k]);synced[k]=j}
    setSync('ok')}catch(e){setSync('err');if(e&&e.code==='quota_exceeded')toast('Online jagah bhar gayi. Data is phone pe mehfooz he.')}
  flushing=false}
async function connect(){
  for(let i=0;i<20&&!(window.claude&&window.claude.use);i++)await new Promise(r=>setTimeout(r,250));
  if(!window.claude||!window.claude.use){setSync('local');if(window.top===window&&gStart()){renderInv();refreshSheet();render()}return}
  try{
    const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
    claude.use('sample').then(s=>{SAMPLE=s}).catch(()=>{});
    claude.use('dictation').then(d=>{DICT=d;refreshSheet()}).catch(()=>{});
    claude.use('downloads').then(d=>{DL=d}).catch(()=>{});
    const id=user&&await user.id();
    if(!db||!id){setSync('local');return}
    DB={collection:p=>db.collection(p),_uid:id};PSXDB=db;claude.use('mcp').then(m=>{MCP=m;GM=m;renderInv();refreshSheet();setTimeout(bkAuto,6000)}).catch(()=>{});if(LOGGED)await syncLoad();psxPull(true);drvLoad();
  }catch(e){setSync('err')}}
async function syncLoad(){if(!DB)return;const pid=PID;setSync('loading');
  try{
    const slow=setTimeout(()=>setSync('slow'),10000);
    const m=await col().doc(docId('meta')).get();clearTimeout(slow);if(pid!==PID)return;
    if(m.exists){const meta=JSON.parse(JSON.stringify(m.data()));
      if((meta.rev||0)>(S.rev||0)){const txs=[];
        for(const mo of meta.months||[]){const s=await col().doc(docId('tx_'+mo)).get();if(s.exists)txs.push(...JSON.parse(JSON.stringify(s.data().list||[])))}if(pid!==PID)return;
        if(meta.lvSyms){const lg={};for(const k of meta.lvSyms){try{const s=await col().doc(docId('lv_'+k)).get();if(s.exists)lg[k]=JSON.parse(JSON.stringify(s.data().list||[]))}catch(e){}}if(pid!==PID)return;meta.lvl=Object.assign({},meta.lvl||{},{log:lg})}
        delete meta.lvSyms;delete meta.months;S={...fresh(),...meta,txs};persist();synced={};
        const d=docsOf();for(const k in d)synced[k]=JSON.stringify(d[k]);
        setSync('ok');runRecurring();render();refreshSheet();return}
      for(const mo of meta.months||[])synced['tx_'+mo]='?';for(const k of meta.lvSyms||[])synced['lv_'+k]='?'}
    if(S.rev)flush();else setSync('ok');
  }catch(e){setSync('err')}}
async function saveReceipt(id,data){R[id]=data;try{localStorage.setItem(skey('hk_r'),JSON.stringify(R))}catch(e){}
  if(DB){try{await col().doc(docId('rc_'+id)).set({d:data})}catch(e){}}}
async function getReceipt(id){if(R[id])return R[id];if(DB){try{const s=await col().doc(docId('rc_'+id)).get();if(s.exists)return s.data().d}catch(e){}}return null}
async function dropReceipt(id){delete R[id];try{localStorage.setItem(skey('hk_r'),JSON.stringify(R))}catch(e){}if(DB){try{await col().doc(docId('rc_'+id)).delete()}catch(e){}}}

