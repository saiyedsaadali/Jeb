/* ---------- Standalone (GitHub Pages): Google login -> Drive + Gmail via Google APIs ---------- */
const GCID='23050720556-6jehhsii1tmkv5anr4vf720ld29m54p2.apps.googleusercontent.com';
const GSCOPE='openid email https://www.googleapis.com/auth/drive https://www.googleapis.com/auth/gmail.readonly';
const GAPI='https://www.googleapis.com/';
let GSTAND=false,GTOK=null,GTEXP=0,GEMAIL='',GTC=null,GAFTER=null,GSKIP=false;
try{const t=JSON.parse(localStorage.getItem('hk_gtok2')||'null');if(t){GTOK=t.t;GTEXP=+t.e||0;GEMAIL=t.m||''}}catch(e){}
const locEmpty=()=>!(S.txs&&S.txs.length)&&!(S.inv&&S.inv.trades&&S.inv.trades.length)&&!(S.gold&&S.gold.items&&S.gold.items.length);
const gReady=()=>!!GTOK&&Date.now()<GTEXP-60000;
const gOn=()=>/apps\.googleusercontent\.com$/.test(GCID);
function gLib(){return new Promise((res,rej)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return res();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>res();s.onerror=rej;document.head.appendChild(s)})}
function gClient(){if(GTC||!(window.google&&google.accounts&&google.accounts.oauth2))return;
  GTC=google.accounts.oauth2.initTokenClient({client_id:GCID,scope:GSCOPE,include_granted_scopes:true,
    callback:async r=>{if(!r||!r.access_token){GAFTER=null;toast('Google login nahi hua');return}
      GTOK=r.access_token;GTEXP=Date.now()+(+r.expires_in||3600)*1000;
      try{const u=await(await fetch(GAPI+'oauth2/v3/userinfo',{headers:{Authorization:'Bearer '+GTOK}})).json();if(u&&u.email)GEMAIL=u.email}catch(e){}
      try{localStorage.setItem('hk_gtok2',JSON.stringify({t:GTOK,e:GTEXP,m:GEMAIL}))}catch(e){}
      DRVMSG='';gBar();render();renderInv();refreshSheet();
      const f=GAFTER;GAFTER=null;if(f)f();else drvLoad()},
    error_callback:e=>{GAFTER=null;gBar();if(e&&e.type==='popup_closed'&&!gReady())accAsk(true)}})}
function gLogin(after){if(after)GAFTER=after;if(!GTC){gLib().then(gClient).catch(()=>{});toast('Google load ho raha hai, ek second baad dobara tap karein');return}
  GTC.requestAccessToken(GEMAIL?{prompt:'',login_hint:GEMAIL}:{prompt:'select_account'})}
function gLogout(){try{GTOK&&google.accounts.oauth2.revoke(GTOK,()=>{})}catch(e){}GTOK=null;GTEXP=0;GEMAIL='';try{localStorage.removeItem('hk_gtok2')}catch(e){}DRVMSG='';gBar();render();refreshSheet();toast('Google se logout ho gaya')}
function gNeed(after){if(!GSTAND||gReady())return false;gLogin(after);return true}
function gBar(){let b=document.getElementById('gbar');const show=GSTAND&&!gReady()&&!GSKIP;
  if(!show){b&&b.remove();return}
  if(!b){b=document.createElement('div');b.id='gbar';b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 8px);z-index:90;background:light-dark(#fff,#1d2626);color:light-dark(#16201f,#e6eeee);box-shadow:0 6px 24px rgba(0,0,0,.25);border-radius:14px;padding:10px 12px;display:flex;gap:10px;align-items:center;width:min(380px,94vw);font-size:14px';document.body.appendChild(b)}
  b.innerHTML=`<span style="flex:1">${GEMAIL?'Google ('+esc(GEMAIL)+') se dobara connect karein, taake Drive mein save ho':'Google se login karein: data aap ki Google Drive mein save hoga, Gmail se trades aayenge'}</span><button class="btn" id="gbgo" style="padding:8px 14px;width:auto;flex:none;margin:0">${GEMAIL?'Connect':'Login'}</button><button id="gbreq" style="background:none;border:0;color:inherit;text-decoration:underline;font-size:12px;padding:2px;flex:none">${tr('Blocked?','Blocked?')}</button><button id="gbx" style="background:none;border:0;color:inherit;font-size:20px;padding:4px" aria-label="Close">×</button>`;
  b.querySelector('#gbgo').onclick=()=>gLogin();b.querySelector('#gbreq').onclick=()=>accAsk(false);b.querySelector('#gbx').onclick=()=>{GSKIP=true;gBar()}}
function gStart(){if(!gOn())return false;GSTAND=true;GM=GSHIM;gLib().then(gClient).catch(()=>{});gBar();
  setInterval(()=>{if(!gReady()&&!document.getElementById('gbar')&&!GSKIP)gBar()},60000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){GSKIP=false;gBar();if(gReady())drvLoad()}});return true}
async function gFetch(url,opt={}){if(!gReady())throw{code:'g_login'};const r=await fetch(url,{...opt,headers:{...(opt.headers||{}),Authorization:'Bearer '+GTOK}});
  if(r.status===401){GTOK=null;gBar();throw{code:'g_login'}}if(!r.ok)throw{code:'g_http',status:r.status};return r}
function bytesB64(u){let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
const gQ=q=>String(q||'').replace(/\btitle\b/g,'name').replace(/parentId = '([^']+)'/g,"'$1' in parents");
const GSHIM={
  async listTools(){return{fileArgs:true}},
  async callTool(server,tool,inp){inp=inp||{};
    if(server===DRV){
      if(tool==='search_files'){const u=new URL(GAPI+'drive/v3/files');u.searchParams.set('q',gQ(inp.query));u.searchParams.set('pageSize',String(inp.pageSize||20));u.searchParams.set('fields','files(id,name)');u.searchParams.set('spaces','drive');if(inp.orderBy)u.searchParams.set('orderBy',inp.orderBy);
        const j=await(await gFetchD(u)).json();return{payload:{files:(j.files||[]).map(f=>({id:f.id,title:f.name}))}}}
      if(tool==='create_file'){const meta={name:inp.title,mimeType:inp.contentMimeType,...(inp.parentId?{parents:[inp.parentId]}:{})};
        if(inp.contentMimeType==='application/vnd.google-apps.folder'){const j=await(await gFetchD(GAPI+'drive/v3/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(meta)})).json();return{payload:{id:j.id}}}
        let body=inp.textContent;if(body==null&&inp.base64Content&&inp.base64Content.$file)body=inp.base64Content.$file.data;
        const fd=new FormData();fd.append('metadata',new Blob([JSON.stringify(meta)],{type:'application/json'}));fd.append('file',body instanceof Blob?body:new Blob([String(body??'')],{type:inp.contentMimeType||'application/json'}));
        const j=await(await gFetchD(GAPI+'upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',body:fd})).json();return{payload:{id:j.id}}}
      if(tool==='download_file_content'){const b=await(await gFetchD(GAPI+'drive/v3/files/'+encodeURIComponent(inp.fileId)+'?alt=media')).arrayBuffer();return{payload:{blob:bytesB64(new Uint8Array(b))}}}
      if(tool==='trash_file'){await gFetchD(GAPI+'drive/v3/files/'+encodeURIComponent(inp.fileId),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({trashed:true})});return{payload:{}}}}
    if(server==='Gmail'){
      if(tool==='search_threads'){const u=new URL(GAPI+'gmail/v1/users/me/messages');u.searchParams.set('q',inp.query||'');u.searchParams.set('maxResults',String(inp.pageSize||50));if(inp.pageToken)u.searchParams.set('pageToken',inp.pageToken);
        const j=await(await gFetch(u)).json();return{payload:{threads:(j.messages||[]).map(m=>({messages:[{id:m.id}]})),nextPageToken:j.nextPageToken}}}
      if(tool==='get_message'){const j=await(await gFetch(GAPI+'gmail/v1/users/me/messages/'+encodeURIComponent(inp.messageId)+'?format=raw')).json();return{payload:{raw:j.raw}}}}
    throw{code:'not_in_manifest'}}};
