/* ---------- Login requests: people Google blocked ("Access blocked / 403 access_denied") ----------
   Google never sends them back to Jeb, so the person types their Gmail; it is saved in saad's Supabase
   (edge function jeb-access). Admin sees the list in Menu > Admin with Copy + Google Audience link. */
const JACC_URL='https://pfpyqqumiecbkdrleeyb.supabase.co/functions/v1/jeb-access';
const JACC_AUD='https://console.cloud.google.com/auth/audience';
let JARQ_ASKED=0;
async function jaccCall(o){const r=await fetch(JACC_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o),cache:'no-store'});let j={};try{j=await r.json()}catch(e){}if(!r.ok||!j.ok)throw{code:j.error||('http_'+r.status),me:j.me};return j}
async function jaccSql(q){if(!MCP||!MCP.callTool)throw{code:'no_mcp'};const r=await MCP.callTool('Supabase','execute_sql',{project_id:SB_PID,query:q},{cache:false});let t=r&&r.payload;if(t&&typeof t==='object'&&!Array.isArray(t))t=t.result??t.content?.[0]?.text??JSON.stringify(t);if(Array.isArray(t))return t;
  t=String(t||'');try{const j=JSON.parse(t);if(j&&j.result)t=String(j.result)}catch(e){}const m=t.match(/\[\s*\{[\s\S]*\}\s*\]/);return m?JSON.parse(m[0]):[]}
async function accAsk(auto){if($('.dlgw'))return;if(auto){if(Date.now()-JARQ_ASKED<20000)return;JARQ_ASKED=Date.now()}
  const v=await dlg({title:auto?tr('Login did not finish?','Login mukammal nahi hua?'):tr('Ask for access','Access mangein'),
    body:`<p class="mut" style="margin:6px 0 0">${tr('If Google showed "Access blocked" or "Error 403: access_denied", the admin has not added your Gmail yet. Send your Gmail here and the admin will add it.','Agar Google ne "Access blocked" ya "Error 403: access_denied" dikhaya, to admin ne abhi aap ki Gmail add nahi ki. Apni Gmail yahan bhejein, admin add kar dega.')}</p>
    <label class="field" style="margin-top:12px"><span>Gmail</span><input class="inp" name="email" type="email" autocomplete="email" placeholder="name@gmail.com"></label>
    <label class="field"><span>${tr('Your name (optional)','Aap ka naam (zaroori nahi)')}</span><input class="inp" name="name" maxlength="60"></label>
    <p class="mut sm" style="margin-top:8px">${tr('After the admin adds you, tap Login again.','Admin ke add karne ke baad dobara Login karein.')}</p>`,
    ok:tr('Send request','Request bhejein'),cancel:tr('Close','Band karein')});
  if(!v)return;const em=String(v.email||'').trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(em)){toast(tr('Enter a valid Gmail','Sahi Gmail likhein'));return accAsk(false)}
  try{await jaccCall({a:'req',email:em,name:String(v.name||'').trim().slice(0,60),lang:LANG||'en'});toast(tr('Request sent. The admin will add you.','Request chali gayi. Admin aap ko add kar dega.'))}
  catch(e){toast(tr('Could not send. Check the internet and try again.','Request nahi gayi. Internet check kar ke dobara koshish karein.'))}}
function jarqHtml(){return `<div class="dh">${tr('Login requests (Access blocked)','Login requests (Access blocked)')}</div>
  <div class="card" style="margin-top:10px"><p class="mut sm">${tr('People whom Google blocked with "Access blocked / 403 access_denied" and who sent their Gmail. To let someone in: 1) Copy the Gmail, 2) open the Google page, Add users, paste, Save, 3) tap Done here.','Jin logon ko Google ne "Access blocked / 403 access_denied" dikhaya aur unhon ne apni Gmail bheji. Kisi ko andar aane dene ke liye: 1) Gmail Copy karein, 2) Google wala page kholein, Add users, paste, Save, 3) yahan Done dabayein.')}</p>
   <div class="btns"><a class="btn" id="jaudl" href="${JACC_AUD}" target="_blank" rel="noopener">${tr('Open Google test users page','Google test users page kholein')}</a></div>
   <p class="mut sm" style="margin-top:8px">${tr('Google does not tell Jeb who was blocked, so only people who sent the request show here.','Google Jeb ko nahi batata ke kis ko roka gaya, is liye sirf woh log yahan aate hain jinhon ne request bheji.')}</p></div>
  <div id="jarq"><div class="card empty" style="margin-top:10px">${tr('Loading…','Load ho raha he…')}</div></div>`}
function jarqInit(el){const box=el.querySelector('#jarq');if(!box)return;
  const inClaude=!!(window.claude&&window.claude.use);
  const msg=(t,btn)=>{box.innerHTML=`<div class="card empty" style="margin-top:10px">${t}${btn||''}</div>`};
  const dt=s=>{const d=new Date(s);return isNaN(d)?'':d.toLocaleDateString(LANG==='ur'?'en-GB':'en-GB',{day:'numeric',month:'short'})+' '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})};
  const api={
    list:async()=>inClaude?await jaccSql('select id,email,name,tries,last_at,done from public.jeb_access_requests order by done, last_at desc limit 300'):(await jaccCall({a:'list',gt:GTOK})).rows||[],
    done:async(id,d)=>inClaude?await jaccSql('update public.jeb_access_requests set done='+(d?'true':'false')+', done_at='+(d?'now()':'null')+' where id='+(+id)+' returning id'):await jaccCall({a:'done',id:+id,done:d,gt:GTOK}),
    del:async id=>inClaude?await jaccSql('delete from public.jeb_access_requests where id='+(+id)+' returning id'):await jaccCall({a:'del',id:+id,gt:GTOK})};
  const row=x=>`<div class="li" data-jr="${+x.id}"><span class="av">${ic('user')}</span><span class="grow"><div class="t" style="word-break:break-all">${esc(x.email)}</div><div class="s">${x.name?esc(x.name)+' · ':''}${dt(x.last_at)}${+x.tries>1?' · '+(+x.tries)+tr(' tries',' dafa'):''}</div></span>
    <button class="btn o" style="${BTNS}" data-jcp="${esc(x.email)}">${tr('Copy','Copy')}</button>
    ${x.done?`<button class="btn o" style="${BTNS}" data-jdn="0">${tr('Undo','Wapas')}</button><button class="icb" data-jdl aria-label="${tr('Remove','Hatayein')}">${ic('trash','red')}</button>`:`<button class="btn" style="${BTNS}" data-jdn="1">${tr('Done','Done')}</button>`}</div>`;
  const draw=async()=>{
    if(!inClaude){if(!GSTAND){msg(tr('This list works on the Jeb app link (GitHub) or the Claude link.','Yeh list Jeb app link (GitHub) ya Claude link par chalti he.'));return}
      if(!gReady()){msg(tr('Login with Google to see the requests.','Requests dekhne ke liye Google se login karein.'),`<div class="btns"><button class="btn" data-jlg>${tr('Login','Login karein')}</button></div>`);box.querySelector('[data-jlg]').onclick=()=>gLogin(()=>refreshSheet());return}}
    else if(GOWNER===false){msg(tr('Only the owner can see this list.','Yeh list sirf owner dekh sakta he.'));return}
    let L;try{L=await api.list()}catch(e){
      if(e&&e.code==='noadmin'){msg(tr('No admin is set for this list yet. Make yourself (','Is list ka abhi koi admin nahi. Khud ko (')+esc(GEMAIL)+tr(') the admin? After this only this Gmail can see the requests.',') admin banayein? Is ke baad sirf yeh Gmail requests dekh sakegi.'),`<div class="btns"><button class="btn" data-jcl>${tr('Make me admin','Mujhe admin banayein')}</button></div>`);
        box.querySelector('[data-jcl]').onclick=async()=>{try{await jaccCall({a:'claim',gt:GTOK});toast(tr('You are now the admin of this list','Ab aap is list ke admin hain'));draw()}catch(e){toast(tr('Could not do it. Try again.','Nahi hua. Dobara koshish karein.'))}};return}
      if(e&&e.code==='notadmin'){msg(tr('Only the Jeb owner can see this list. You are logged in as ','Yeh list sirf Jeb ka owner dekh sakta he. Aap is Gmail se login hain: ')+esc(GEMAIL));return}
      if(e&&e.code==='login'){msg(tr('Google login expired. Login again.','Google login khatam ho gaya. Dobara login karein.'),`<div class="btns"><button class="btn" data-jlg>${tr('Login','Login karein')}</button></div>`);box.querySelector('[data-jlg]').onclick=()=>gLogin(()=>refreshSheet());return}
      msg(tr('Could not load the list. Check the internet.','List load nahi hui. Internet check karein.'));return}
    const P=L.filter(x=>!x.done),D=L.filter(x=>x.done);
    box.innerHTML=(P.length?`<div class="list" style="margin-top:10px">${P.map(row).join('')}</div>`:`<div class="card empty" style="margin-top:10px">${tr('No new requests.','Koi nayi request nahi.')}</div>`)
      +(D.length?`<details style="margin-top:10px"><summary class="mut sm">${tr('Done','Done')} (${D.length})</summary><div class="list" style="margin-top:8px">${D.map(row).join('')}</div></details>`:'');
    box.querySelectorAll('[data-jcp]').forEach(b=>b.onclick=()=>{const t=b.dataset.jcp;const ok=()=>{b.textContent=tr('Copied','Copy ho gaya');toast(tr('Copied: ','Copy ho gaya: ')+t)};
      try{navigator.clipboard.writeText(t).then(ok,()=>toast(tr('Could not copy','Copy nahi hua')))}catch(_){toast(tr('Could not copy','Copy nahi hua'))}});
    box.querySelectorAll('[data-jdn]').forEach(b=>b.onclick=async()=>{const id=b.closest('[data-jr]').dataset.jr;try{await api.done(id,b.dataset.jdn==='1');draw()}catch(e){toast(tr('Could not save','Save nahi hua'))}});
    box.querySelectorAll('[data-jdl]').forEach(b=>b.onclick=async()=>{const id=b.closest('[data-jr]').dataset.jr;if(!(await confirmDlg(tr('Remove this request?','Yeh request hatayein?'),'',tr('Remove','Hatayein'))))return;try{await api.del(id);draw()}catch(e){toast(tr('Could not save','Save nahi hua'))}})};
  draw()}
window.__jebAcc={ask:a=>accAsk(a),open:()=>openSheet(adminSheet()),client:()=>{GTC=null;gClient()},bar:()=>{GSKIP=false;gBar()},
  set GSTAND(v){GSTAND=v},set MCP(v){MCP=v},tok:(t,e,m)=>{GTOK=t;GTEXP=e;GEMAIL=m}};


