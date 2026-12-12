/* ---------- Delete account (saad 2026-12-08): user deletes their account and every link of it ends:
   Google Drive data files (+ empty Jeb folder), Claude online copy (db), Google sign-in (token revoked),
   everything on this phone (data, receipts, chat memory, caches). Strong confirm: type DELETE (+ PIN if set). ---------- */
let ACCGONE=false,ACCLOG=[],ACCNORELOAD=false;
{const _p=persist;persist=function(){if(!ACCGONE)_p()}}
{const _q=queueSync;queueSync=function(){if(!ACCGONE)_q()}}
{const _d=drvQueue;drvQueue=function(){if(!ACCGONE)_d()}}
function accDelSheet(){return{title:tr('Delete account','Account delete karein'),html:()=>{const n=esc(prof().name||'Me');
  const li=t=>`<li style="margin:4px 0">${t}</li>`;
  return `<div class="card" style="margin-top:12px;border:1.5px solid var(--red)"><b class="red">${tr('This cannot be undone.','Yeh wapas nahi ho sakta.')}</b>
   <p class="mut sm" style="margin-top:6px">${tr('Deleting the account of','Is user ka account delete hoga:')} <b>${n}</b></p>
   <ul class="sm" style="margin:8px 0 0 18px;padding:0">
    ${li(tr('All wallets, entries, Invest, Gold, Plots, Travel, Committee and Rent data on this phone','Is phone se tamam wallets, entries, Invest, Gold, Plots, Travel, Committee aur Kiraya ka data'))}
    ${GM?li(tr('Your Jeb data files in Google Drive (and the Jeb folder, if nothing else is in it)','Google Drive mein aap ki Jeb data files (aur Jeb folder, agar us mein kuch aur na ho)')):''}
    ${DB?li(tr('Your online copy saved with Claude','Claude ke saath save hui online copy')):''}
    ${GSTAND?li(tr('Google sign-in: Jeb\'s access to your Drive and Gmail is revoked','Google login: Jeb ki aap ki Drive aur Gmail tak rasai khatam (revoke)')):''}
    ${li(tr('Receipts, Jeb AI memory, Gmail/bank sync settings, PIN and this user','Raseedein, Jeb AI memory, Gmail/bank sync settings, PIN aur yeh user'))}
   </ul></div>
  <p class="mut sm" style="margin-top:12px">${tr('Want a copy first? Download a backup, then delete.','Pehle copy chahiye? Backup download kar lein, phir delete karein.')}</p>
  <div class="btns" style="margin-top:8px"><button class="btn o" data-act="backup">${ic('down')} ${tr('Download backup','Backup download')}</button></div>
  <div class="btns" style="margin-top:10px"><button class="btn" style="background:var(--red)" data-act="accdelgo">${ic('trash')} ${tr('Delete my account','Mera account delete karein')}</button></div>`}}}
async function accDelAsk(){const p=prof();
  const v=await dlg({title:tr('Delete account for good?','Account hamesha ke liye delete?'),msg:tr('Type DELETE to confirm.','Tasdeeq ke liye DELETE likhein.'),danger:true,ok:tr('Delete','Delete'),
    body:`${GM?`<label class="row" style="gap:8px;margin-top:12px;font-size:14px"><input type="checkbox" name="drv" checked> ${tr('Also delete my Jeb data in Google Drive','Google Drive se bhi Jeb data mitayein')}</label>`:''}
    ${p.pin?`<input class="inp" name="pin" type="password" inputmode="numeric" maxlength="4" placeholder="${tr('Your PIN','Apna PIN')}" style="margin-top:12px" autocomplete="off">`:''}
    <input class="inp" name="c" placeholder="DELETE" style="margin-top:12px" autocomplete="off">`});
  if(!v)return null;
  if(String(v.c||'').trim().toUpperCase()!=='DELETE'){toast(tr('Not deleted: type DELETE','Delete nahi hua: DELETE likhein'));return null}
  if(p.pin&&PH(String(v.pin||''))!==p.pin){toast(tr('Wrong PIN, not deleted','PIN ghalat, delete nahi hua'));return null}
  return{drive:!!GM&&v.drv==='1'}}
async function accDrvDel(id){if(GSTAND){await gFetch(GAPI+'drive/v3/files/'+encodeURIComponent(id),{method:'DELETE'});return}
  await GM.callTool(DRV,'trash_file',{fileId:id},{cache:false})}
async function accDrvWipe(){const dirs=new Set();
  for(const k of ['hk_drvdir','hk_drvdir2_'+GEMAIL]){try{const x=localStorage.getItem(k);if(x)dirs.add(x)}catch(e){}}
  try{const r=await GM.callTool(DRV,'search_files',{query:"title = 'Jeb' and mimeType = 'application/vnd.google-apps.folder' and trashed = false",pageSize:10,excludeContentSnippets:true},{cache:false});drvFiles(r.payload).forEach(f=>dirs.add(f.id))}catch(e){if(e&&e.code==='g_login')throw e}
  let files=0,folders=0;const key=drvKey();
  for(const dir of dirs){let seen=new Set();
    for(let round=0;round<20;round++){const r=await GM.callTool(DRV,'search_files',{query:`parentId = '${dir}' and title contains '${key}' and trashed = false`,pageSize:50,excludeContentSnippets:true},{cache:false});
      const L=drvFiles(r.payload).filter(f=>f.title.startsWith(key)&&!seen.has(f.id));if(!L.length)break;
      for(const f of L){seen.add(f.id);await accDrvDel(f.id);files++}}
    try{const r=await GM.callTool(DRV,'search_files',{query:`parentId = '${dir}' and trashed = false`,pageSize:5,excludeContentSnippets:true},{cache:false});
      if(!drvFiles(r.payload).filter(f=>!seen.has(f.id)).length){await accDrvDel(dir);folders++}}catch(e){}}
  return{files,folders}}
async function accDbWipe(){if(!DB)return 0;const ids=new Set(),pre=PID==='p0'?null:PID+'__';
  try{const snap=await col().get();(snap.docs||[]).forEach(d=>{const id=String(d.id);if(pre?id.startsWith(pre):!id.includes('__'))ids.add(id)})}catch(e){}
  ['meta'].concat(Object.keys(synced),[...new Set((S.txs||[]).map(t=>'tx_'+String(t.date).slice(0,7)))],Object.keys(R).map(x=>'rc_'+x),Object.keys((S.lvl&&S.lvl.log)||{}).map(x=>'lv_'+x)).forEach(k=>ids.add(docId(k)));
  let n=0;for(const id of ids){try{await col().doc(id).delete();n++}catch(e){}}return n}
async function accRevoke(){const t=GTOK;if(!t)return false;
  await new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res()}};setTimeout(fin,4000);
    try{if(window.google&&google.accounts&&google.accounts.oauth2){google.accounts.oauth2.revoke(t,fin);return}}catch(e){}
    fetch('https://oauth2.googleapis.com/revoke?token='+encodeURIComponent(t),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'}}).then(fin,fin)});
  return true}
function accLocalWipe(){const last=PROFS.length<=1,pid=PID;const ks=[];
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!/^hk_/.test(k))continue;
      if(last||(pid==='p0'?['hk_state','hk_r','hk_chmem','hk_drvat','hk_bkat'].includes(k):k.endsWith('_'+pid))||/^hk_(gtok2|drvdir)/.test(k))ks.push(k)}
    ks.forEach(k=>localStorage.removeItem(k))}catch(e){}
  try{sessionStorage.clear()}catch(e){}
  if(!last){const wasAdm=!!prof().admin;PROFS=PROFS.filter(x=>x.id!==pid);if(!PROFS.some(x=>x.admin)&&PROFS[0]&&wasAdm)PROFS[0].admin=true;saveProfs();try{localStorage.setItem('hk_cur',PROFS[0].id)}catch(e){}}
  S=fresh();R={};return{last,keys:ks.length}}
async function accDelRun(o){o=o||{};const L=ACCLOG=[];const ok=t=>L.push({ok:true,t}),bad=t=>L.push({ok:false,t});
  ACCGONE=true;LOGGED=false;clearTimeout(DRVT);clearTimeout(stimer);toast(tr('Deleting…','Delete ho raha he…'));
  if(o.drive&&GM){try{const r=await accDrvWipe();ok(tr(`Google Drive: ${r.files} Jeb data file(s) deleted`,`Google Drive: ${r.files} Jeb data file(s) mita di gayin`)+(r.folders?tr(', empty Jeb folder removed',', khaali Jeb folder bhi hata diya'):'')+(GSTAND?'':tr(' (in Drive trash, gone for good after 30 days)',' (Drive ke trash mein, 30 din baad khud mit jayengi)')))}
    catch(e){bad(tr('Google Drive could not be cleaned. Delete the "Jeb data" files in the Jeb folder of your Drive yourself.','Google Drive saaf nahi hui. Apni Drive ke Jeb folder mein "Jeb data" files khud delete karein.'))}}
  else if(GM)ok(tr('Google Drive data kept (you chose this)','Google Drive ka data rakha gaya (aap ki marzi)'));
  if(DB){const n=await accDbWipe();ok(tr(`Online copy with Claude deleted (${n} parts)`,`Claude wali online copy mita di (${n} hisse)`));DB=null}
  if(GSTAND&&GTOK){await accRevoke();ok(tr('Google sign-in revoked: Jeb can no longer open your Drive or Gmail','Google login revoke: Jeb ab aap ki Drive ya Gmail nahi khol sakti'))}
  GTOK=null;GTEXP=0;GEMAIL='';
  if(window.claude&&window.claude.use&&!GSTAND){L.push({ok:false,t:tr('Claude connectors (Google Drive, Gmail) belong to your Claude account. To remove them: claude.ai → Settings → Connectors → Disconnect.','Claude ke connectors (Google Drive, Gmail) aap ke Claude account ke hain. Hatane ke liye: claude.ai → Settings → Connectors → Disconnect.')})}
  if(UCAP&&GOWNER===false&&GACC)L.push({ok:false,t:tr('Ask the admin to remove your Gmail in Jeb → Menu → Admin.','Admin se kahein Jeb → Menu → Admin se aap ki Gmail hata dein.')});
  const w=accLocalWipe();ok(w.last?tr('Everything on this phone deleted','Is phone se sab kuch mita diya'):tr('This user and their data deleted from this phone','Yeh user aur us ka data is phone se mita diya'));
  if(GSTAND)L.push({ok:true,t:tr('Check: myaccount.google.com/connections should no longer list Jeb.','Check: myaccount.google.com/connections mein ab Jeb nahi hona chahiye.')});
  closeAll();
  const v=dlg({title:tr('Account deleted','Account delete ho gaya'),cancel:'',ok:'OK',body:`<div id="accdone" class="sm" style="margin-top:10px">${L.map(x=>`<div style="margin:6px 0">${x.ok?'✓':'!'} ${esc(x.t)}</div>`).join('')}</div>`});
  if(!ACCNORELOAD)v.then(()=>location.reload());
  return L}
{const _ms=menuSheet;menuSheet=function(){const sh=_ms();const h=sh.html;sh.html=()=>h()+`<div class="list"><button class="li" data-act="accdel">${ic('trash','red')}<span class="grow"><div class="t red">${tr('Delete account','Account delete karein')}</div><div class="s">${tr('Removes your data and ends Google/Drive links','Aap ka data mitaye, Google/Drive ke links khatam')}</div></span>${ic('next','mut')}</button></div>`;return sh}}
Object.assign(ACT,{accdel:()=>openSheet(accDelSheet()),
  accdelgo:async()=>{const o=await accDelAsk();if(!o)return;
    if(GSTAND&&o.drive&&!gReady()){toast(tr('Log in with Google once, so Jeb can delete your Drive data','Ek dafa Google login karein, taake Jeb Drive ka data mita sake'));gLogin(()=>accDelRun(o));return}
    accDelRun(o)}});
window.__jebDel={run:o=>accDelRun(o),ask:()=>accDelAsk(),get log(){return ACCLOG},get gone(){return ACCGONE},get S(){return S},get PROFS(){return PROFS},get PID(){return PID},
  set noReload(v){ACCNORELOAD=v},set GM(v){GM=v},set DB(v){DB=v},set GSTAND(v){GSTAND=v},tok:(t,e,m)=>{GTOK=t;GTEXP=e;GEMAIL=m},save:()=>save()};

applyZoom();applyTheme();i18Start();startLogin();connect();
