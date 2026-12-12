/* ---------- Google Drive: one new "Jeb data <profile> <rev>.json" per save in folder "Jeb"; load the newest if newer than this phone ---------- */
const DRV='Google Drive';let DRVT=null,DRVBUSY=false,DRVLAST=0,DRVMSG='';
const drvKey=()=>'Jeb data '+PID+' ';
function drvStatus(){if(d2On()&&!d2Ready()&&!DRVMSG)return tr('Connect '+D2.m+' again · tap','Drive wali Gmail ('+D2.m+') dobara connect karein · tap');if(GSTAND&&!gReady()&&!DRVMSG)return 'Google se login karein · tap karein';let t=0;try{t=+localStorage.getItem(skey('hk_drvat'))||0}catch(e){}return DRVMSG||(t?'Saved '+dLabel(ymd(new Date(t)))+', '+new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+' · tap to save now':'Data Drive mein save hota hai · tap to save now')}
function drvFiles(p){const a=(p&&(p.files||p.items||p.results))||(Array.isArray(p)?p:[]);return a.map(f=>({id:String(f.id||f.fileId||''),title:String(f.title||f.name||'')})).filter(f=>f.id)}
async function drvDir(){if(d2On()&&D2.fid)return D2.fid;const fn=d2On()?D2.folder.replace(/'/g,"\\'"):'Jeb';const dk=d2On()?'hk_drvdir2_'+D2.m:GSTAND?'hk_drvdir2_'+GEMAIL:'hk_drvdir';let id='';try{id=localStorage.getItem(dk)||''}catch(e){}if(id)return id;
  const r=await GM.callTool(DRV,'search_files',{query:"title = '"+fn+"' and mimeType = 'application/vnd.google-apps.folder' and trashed = false",pageSize:5,excludeContentSnippets:true,...(GSTAND?{orderBy:'createdTime'}:{})},{cache:false});
  let f=drvFiles(r.payload)[0];if(!f){const c=await GM.callTool(DRV,'create_file',{title:d2On()?D2.folder:'Jeb',contentMimeType:'application/vnd.google-apps.folder'},{cache:false});const p=c.payload||{};f={id:String(p.id||p.fileId||(p.file&&p.file.id)||'')}}
  if(!f.id)throw new Error('no folder');try{localStorage.setItem(dk,f.id)}catch(e){}if(d2On()){D2.fid=f.id;d2Store()}return f.id}
async function drvList(){const dir=await drvDir();const r=await GM.callTool(DRV,'search_files',{query:`parentId = '${dir}' and title contains '${drvKey()}' and trashed = false`,orderBy:'modifiedTime desc',pageSize:20,excludeContentSnippets:true},{cache:false});
  return drvFiles(r.payload).map(f=>({...f,rev:+((f.title.match(/(\d{12,})/)||[])[1]||0)})).filter(f=>f.title.startsWith(drvKey())).sort((a,b)=>b.rev-a.rev)}
async function drvLoad(){if(!GM||!LOGGED||DRVBUSY)return;DRVBUSY=true;const pid=PID;
  try{const L=await drvList();if(pid!==PID)return;const top=L[0];
    if(top&&(top.rev>(S.rev||0)||(GSTAND&&locEmpty()))){const r=await GM.callTool(DRV,'download_file_content',{fileId:top.id},{cache:false});const b=b64find(r.structuredContent)||b64find(r.content)||b64find(r.payload);
      if(b){const d=JSON.parse(new TextDecoder().decode(b64bytes(b)));if(d&&d.v&&((d.rev||0)>(S.rev||0)||(GSTAND&&locEmpty()))&&pid===PID){S={...fresh(),...d};persist();queueSync();runRecurring();render();renderInv();renderGold();refreshSheet();toast('Google Drive se naya data aa gaya')}}}
    else if(!top||top.rev<(S.rev||0)){DRVBUSY=false;return drvSave(false)}
    DRVMSG='';}catch(e){drvErr(e)}finally{DRVBUSY=false;setTimeout(bkAuto,2500)}}
function drvQueue(){if(!GM)return;clearTimeout(DRVT);DRVT=setTimeout(()=>drvSave(false),d2On()||Date.now()-DRVLAST>600000?20000:120000)}
async function drvSave(manual){if(!GM||!LOGGED||!S.rev)return;if(DRVBUSY){if(manual)toast('Save ho raha hai…');return}DRVBUSY=true;clearTimeout(DRVT);const pid=PID;
  try{const L=await drvList();if(pid!==PID)return;
    if(L[0]&&(L[0].rev>S.rev||(GSTAND&&locEmpty()))){DRVBUSY=false;toast('Drive mein naya data hai, wahi load kar raha hoon');return drvLoad()}
    if(!(L[0]&&L[0].rev===S.rev)){const dir=await drvDir();const txt=JSON.stringify(S);const title=drvKey()+S.rev+'.json';
      let input={title,parentId:dir,contentMimeType:'application/json',disableConversionToGoogleType:true};
      if(txt.length<900000)input.textContent=txt;else{const lt=await GM.listTools().catch(()=>({}));if(!lt.fileArgs)throw{code:'too_big'};input.base64Content={$file:{data:new Blob([txt],{type:'application/json'}),name:'jeb.json',type:'application/json'}}}
      await GM.callTool(DRV,'create_file',input,{cache:false});
      for(const f of L.slice(4))GM.callTool(DRV,'trash_file',{fileId:f.id},{cache:false}).catch(()=>{})}
    DRVLAST=Date.now();try{localStorage.setItem(skey('hk_drvat'),DRVLAST)}catch(e){}DRVMSG='';if(manual)toast('Google Drive mein save ho gaya');refreshSheet()}
  catch(e){drvErr(e,manual)}finally{DRVBUSY=false}}
function drvErr(e,manual){const c=e&&e.code;DRVMSG=c==='g_login2'?tr('Connect '+D2.m+' again · tap','Drive wali Gmail ('+D2.m+') dobara connect karein · tap'):c==='g_login'?'Google se login karein · tap karein':c==='needs_reauth'?'Drive dobara connect karein (Settings → Connectors)':c==='server_not_connected'?'Google Drive connector add karein':c==='not_in_manifest'||c==='approval_required'?'Drive ki ijazat nahi mili · tap karke dobara':c==='too_big'?'Data bohat bara hai Drive ke liye':'Drive save nahi hua · tap karke dobara';if(manual)toast(DRVMSG);refreshSheet()}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&DRVT){drvSave(false)}});
function psxSyms(){const I=INV();return [...new Set(I.trades.map(t=>t.sym).filter(Boolean).map(x=>String(x).toUpperCase()))].sort()}
function psxApply(d){if(!d||!d.p||!d.at)return false;const at=Date.parse(d.at)||0;const I=INV(),P=I.prices;const prev=I.prev||(I.prev={});
  if(at<=(+P._auto||0)||at<=(+P._t||0))return false;const syms=psxSyms();let n=0;
  for(const s of syms){const v=d.p[s];if(Array.isArray(v)&&+v[0]>0){P[s]=+v[0];if(+v[1]>0)prev[s]=+v[1];n++}}
  if(!n)return false;P._at=d.date||today();P._auto=at;P._src='psx';return true}
async function psxPull(force){if(!PSXDB||PSXBUSY)return;if(!force&&Date.now()-PSXLAST<60000)return;PSXLAST=Date.now();
  try{const snap=await PSXDB.collection('psx').doc('prices').get();if(snap.exists){PSXDOC=snap.data();if(psxApply(PSXDOC)){save();toast('PSX rates aa gaye')}else refreshSheet()}}catch(e){}
  psxWatch()}
async function psxWatch(){if(!PSXDB||!LOGGED)return;const syms=psxSyms();if(!syms.length)return;
  try{const ref=PSXDB.collection('psx').doc('watch');const s=await ref.get();const old=s.exists&&Array.isArray(s.data().syms)?s.data().syms:[];const all=[...new Set(old.concat(syms))].sort();if(all.length!==old.length)await ref.set({syms:all,at:new Date().toISOString()})}catch(e){}}
async function psxRefresh(){if(!MCP)return toast('Refresh yahan available nahi. Rates din mein 2 baar khud aate hain.');PSXBUSY=true;refreshSheet();
  try{await psxWatch();const srv=await MCP.server('Claude Code Remote');await srv.fire_trigger({trigger_id:PSX_TRIG});toast('PSX se rates mangwa liye. 2-4 minute mein aa jayenge.');
    const t0=Date.now();const tick=async()=>{if(Date.now()-t0>8*60000){PSXBUSY=false;refreshSheet();return}PSXBUSY=false;await psxPull(true);PSXBUSY=true;if(PSXDOC&&Date.parse(PSXDOC.at)>t0){PSXBUSY=false;refreshSheet();return}setTimeout(tick,30000)};setTimeout(tick,60000)}
  catch(e){PSXBUSY=false;refreshSheet();toast(e&&e.code==='not_granted'?'Ijazat nahi mili. Rates phir bhi din mein 2 baar khud aayenge.':'Refresh nahi hua. Thodi der baad try karein.')}}
