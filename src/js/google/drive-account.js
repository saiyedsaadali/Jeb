/* ---------- Google Drive in another Gmail (GitHub app): you log in with one Gmail, your data is saved in a different Gmail's Drive ----------
   Gmail reading (bank and broker emails) stays on the login Gmail. Only Drive calls use the second account's token. */
const D2={t:null,e:0,m:'',on:false,folder:'Jeb',fid:'',tc:null,after:null};
try{const o=JSON.parse(localStorage.getItem('hk_drv2')||'null');if(o){D2.on=!!o.on;D2.m=o.m||'';D2.folder=o.folder||'Jeb';D2.fid=o.fid||''}const t=JSON.parse(localStorage.getItem('hk_gtokd2')||'null');if(t){D2.t=t.t;D2.e=+t.e||0}}catch(e){}
function d2Store(){try{localStorage.setItem('hk_drv2',JSON.stringify({on:D2.on,m:D2.m,folder:D2.folder,fid:D2.fid}))}catch(e){}}
const d2On=()=>!!(GSTAND&&D2.on&&D2.m);
const d2Ready=()=>!!D2.t&&Date.now()<D2.e-60000;
function d2Client(){if(D2.tc||!(window.google&&google.accounts&&google.accounts.oauth2))return;
  D2.tc=google.accounts.oauth2.initTokenClient({client_id:GCID,scope:'openid email https://www.googleapis.com/auth/drive',include_granted_scopes:true,
    callback:async r=>{if(!r||!r.access_token){D2.after=null;toast(tr('Google login did not finish','Google login nahi hua'));return}
      D2.t=r.access_token;D2.e=Date.now()+(+r.expires_in||3600)*1000;let m='';
      try{const u=await(await fetch(GAPI+'oauth2/v3/userinfo',{headers:{Authorization:'Bearer '+D2.t}})).json();m=u&&u.email||''}catch(e){}
      if(m&&m!==D2.m){D2.m=m;D2.fid=''}try{localStorage.setItem('hk_gtokd2',JSON.stringify({t:D2.t,e:D2.e}))}catch(e){}d2Store();DRVMSG='';refreshSheet();
      const f=D2.after;D2.after=null;if(f)f();else if(d2On())drvLoad()},
    error_callback:()=>{D2.after=null}})}
function d2Login(after,pick){if(after)D2.after=after;if(!D2.tc){gLib().then(d2Client).catch(()=>{});toast(tr('Google is loading, tap again in a second','Google load ho raha hai, ek second baad dobara tap karein'));return}
  D2.tc.requestAccessToken(pick||!D2.m?{prompt:'select_account'}:{prompt:'',login_hint:D2.m})}
async function gFetchD(url,opt={}){if(!d2On())return gFetch(url,opt);if(!d2Ready())throw{code:'g_login2'};
  const r=await fetch(url,{...opt,headers:{...(opt.headers||{}),Authorization:'Bearer '+D2.t}});if(r.status===401){D2.t=null;throw{code:'g_login2'}}if(!r.ok)throw{code:'g_http',status:r.status};return r}
async function d2Folders(){const u=new URL(GAPI+'drive/v3/files');u.searchParams.set('q',"mimeType = 'application/vnd.google-apps.folder' and trashed = false and 'root' in parents");u.searchParams.set('pageSize','60');u.searchParams.set('orderBy','name');u.searchParams.set('fields','files(id,name)');
  const j=await(await gFetchD(u)).json();return (j.files||[]).map(f=>({id:f.id,name:f.name}))}
const D2UI={busy:false,list:null,err:''};
function d2Sheet(){return{title:tr('Where your data is saved','Data kahan save hota he'),live:true,lang:1,html:()=>{
  if(!GSTAND)return `<div class="card" style="margin-top:12px"><p class="sm" style="margin:0">${tr('Choosing another Gmail for Drive works in the GitHub app. Here, Drive uses the Google account connected to Claude.','Drive ke liye doosri Gmail GitHub app mein chunein. Yahan Drive wahi Google account use karta he jo Claude se connected he.')}</p></div>`;
  const on=d2On();const who=on?D2.m:GEMAIL;const L=D2UI.list;
  return `<div class="card plhero" style="margin-top:12px"><div class="row"><svg class="ic plhic"><use href="#i-cloud"/></svg><span class="grow"><b class="mont">${esc(who||tr('Not logged in','Login nahi'))}</b><div class="mut sm">${tr('Folder','Folder')}: ${esc(on?D2.folder:'Jeb')} · ${esc(drvStatus())}</div></span></div>
   <p class="sm" style="margin:10px 0 0">${tr('Every change is saved to this Drive within about 20 seconds, along with backups.','Har tabdeeli taqreeban 20 second mein is Drive mein save hoti he, backup ke saath.')}</p></div>
   <div class="list" style="margin-top:12px">
    <button class="li" data-act="d2mode" data-v="0"><span class="av">${ic('user')}</span><span class="grow"><div class="t">${tr('Login Gmail','Login wali Gmail')}${!on?' ✓':''}</div><div class="s">${esc(GEMAIL||tr('Log in with Google first','Pehle Google se login karein'))}</div></span></button>
    <button class="li" data-act="d2pick"><span class="av">${ic('swap')}</span><span class="grow"><div class="t">${tr('Another Gmail','Doosri Gmail')}${on?' ✓':''}</div><div class="s">${esc(D2.m||tr('Choose an account','Account chunein'))}</div></span></button></div>
   ${on?`<div class="sec" style="margin-top:14px"><h2>${tr('Folder in','Folder')} ${esc(D2.m)}</h2></div><div class="card" style="margin-top:8px">
     ${D2UI.busy?`<div class="mut sm">${tr('Loading folders…','Folders aa rahe hain…')}</div>`:L?`<div class="mfrow">${L.map(f=>`<button class="chipx ${f.id===D2.fid||(!D2.fid&&f.name===D2.folder)?'on':''}" data-act="d2folder" data-id="${esc(f.id)}" data-n="${esc(f.name)}">${esc(f.name)}</button>`).join('')||`<span class="mut sm">${tr('No folders yet.','Abhi koi folder nahi.')}</span>`}</div>`:`<button class="btn o s" data-act="d2list">${tr('Show my folders','Mere folders dikhayein')}</button>`}
     ${D2UI.err?`<p class="red sm">${esc(D2UI.err)}</p>`:''}
     <button class="btn o s" data-act="d2new" style="margin-top:10px">${ic('plus')} ${tr('New folder','Naya folder')}</button></div>`:''}
   <p class="mut sm" style="margin-top:12px">${tr('Bank and broker emails are still read from the login Gmail.','Bank aur broker ki emails ab bhi login wali Gmail se parhi jati hain.')}</p>`}}}
async function d2Use(fid,name){D2.fid=fid||'';D2.folder=name||'Jeb';D2.on=true;d2Store();try{localStorage.removeItem('hk_drvdir2_'+D2.m)}catch(e){}refreshSheet();
  try{const L=await drvList();const top=L[0];
    if(top&&top.rev>(S.rev||0)){const ch=await dlg({title:tr('This folder has newer Jeb data','Is folder mein naya Jeb data he'),msg:tr(`Saved ${dLong(ymd(new Date(top.rev)))}. Load it here, or save this phone's data over it?`,`${dLong(ymd(new Date(top.rev)))} ka save he. Use yahan load karein, ya is phone ka data wahan save karein?`),ok:tr('Load it','Load karein'),cancel:tr("Save this phone's data","Is phone ka data save karein")});
      if(ch){drvLoad();return}S.rev=Date.now();persist()}
    await drvSave(true)}catch(e){drvErr(e,true)}}
Object.assign(ACT,{
 d2open:()=>{D2UI.list=null;D2UI.err='';openSheet(d2Sheet())},
 d2mode:()=>{D2.on=false;d2Store();DRVMSG='';refreshSheet();toast(tr('Saving to the login Gmail Drive','Ab login wali Gmail ki Drive mein save hoga'));if(gReady())drvLoad()},
 d2pick:()=>d2Login(()=>{D2.on=true;d2Store();ACT.d2list()},true),
 d2list:async()=>{if(!d2Ready()){d2Login(()=>ACT.d2list());return}D2UI.busy=true;D2UI.err='';refreshSheet();try{D2UI.list=await d2Folders()}catch(e){D2UI.err=tr('Could not load folders.','Folders nahi aaye.')}finally{D2UI.busy=false}refreshSheet()},
 d2folder:b=>d2Use(b.dataset.id,b.dataset.n),
 d2new:async()=>{const v=await dlg({title:tr('New folder','Naya folder'),body:`<input class="inp" name="n" value="Jeb" style="margin-top:12px" required>`,ok:tr('Create','Banayein')});if(!v||!v.n.trim())return;
   try{const j=await(await gFetchD(GAPI+'drive/v3/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:v.n.trim(),mimeType:'application/vnd.google-apps.folder'})})).json();D2UI.list=null;await d2Use(j.id,v.n.trim());ACT.d2list()}catch(e){drvErr(e,true)}}});
