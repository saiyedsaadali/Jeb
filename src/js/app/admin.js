/* ---------- rights / admin ---------- */
const FEATS=[['inv','Jeb Invest'],['gold','Jeb Gold'],['trv','Jeb Travel'],['plot','Jeb Plots'],['cmt','Jeb Committee'],['rent',()=>tr('Jeb Rent','Jeb Kiraya')],['zakat',()=>tr('Zakat calculator','Zakat calculator')],['scan',()=>tr('Receipt scan','Raseed scan')],['ai','Jeb AI'],['file',()=>tr('File upload / download','File upload / download')],['backup',()=>tr('Settings & backup','Settings aur backup')]];
const fName=l=>typeof l==='function'?l():l;
let GACC=null,GOWNER=null,GEML='',UCAP=null,JDB=null;/* GACC: rights given to this Gmail by the admin (null = no limit) */
const isAdminProf=()=>{const a=PROFS.find(p=>p.admin)||PROFS[0];return a&&a.id===PID};
const canAdmin=()=>isAdminProf()&&GOWNER!==false;
function can(k){if(!k||k==='jeb')return true;const r=prof().rights;if(r&&r[k]===false)return false;if(GACC&&GACC[k]===false)return false;return true}
function applyRights(){for(const[k]of FEATS)document.body.classList.toggle('no-'+k,!can(k))}
const ACCDOC='jebadmin/access';
async function accLoad(){if(!JDB)return null;try{const s=await JDB.doc(ACCDOC).get();return s.exists?JSON.parse(JSON.stringify(s.data())):{list:[]}}catch(e){return null}}
async function accSave(o){if(!JDB)throw 0;await JDB.doc(ACCDOC).set(o)}
async function gmailGate(){
  for(let i=0;i<40&&!(window.claude&&window.claude.use);i++)await new Promise(r=>setTimeout(r,250));
  if(!window.claude||!window.claude.use)return;
  try{const [u,db]=await Promise.all([claude.use('user'),claude.use('db')]);UCAP=u;JDB=db;if(!u)return;
    GOWNER=!!(await u.isOwner());try{const me=await u.me();GEML=String(me&&me.email||'').toLowerCase()}catch(e){}
    if(GOWNER){applyRights();refreshSheet();return}
    const A=await accLoad();const hit=A&&(A.list||[]).find(x=>String(x.email).toLowerCase()===GEML);
    if(!hit){const b=$('#jblock');b.innerHTML=`<div style="max-width:340px"><div class="mont" style="font-size:34px;font-weight:700">Jeb<span style="color:var(--brand2)">.</span></div><p style="margin-top:14px;font-size:16px">${tr('You do not have access to Jeb yet.','Aap ko abhi Jeb ki ijazat nahi mili.')}</p><p style="opacity:.8;margin-top:8px;font-size:13.5px">${GEML?tr('Your ID: ','Aap ki ID: ')+'<b>'+esc(GEML)+'</b><br>':''}${tr('Ask the admin to add this Gmail in Jeb > Menu > Admin.','Admin se kahein ke woh Jeb > Menu > Admin mein yeh Gmail add karein.')}</p></div>`;b.hidden=false;return}
    GACC=hit.rights||{};applyRights();render();refreshSheet();
    if(!can(getApp())){closeAll();ACT.appmode({dataset:{v:'jeb'}})}
  }catch(e){}}
function adminSheet(){return{title:'Admin',live:true,html:()=>{if(!canAdmin())return `<div class="card empty" style="margin-top:12px">${tr('This page is only for the admin.','Yeh page sirf admin ke liye he.')}</div>`;
  const rg=(pfx,r)=>`<div class="rgt">${FEATS.map(([k,l])=>`<label><input type="checkbox" name="${pfx}${k}" ${!r||r[k]!==false?'checked':''}>${esc(fName(l))}</label>`).join('')}</div>`;
  const adm=(PROFS.find(x=>x.admin)||PROFS[0]).id;
  return `<p class="mut sm" style="margin-top:12px">${tr('Choose which parts of Jeb each person can see. Everyone gets wallets and entries, and each user only sees their own data.','Yahan se tay karein ke kis ko Jeb ke kaun se hisse nazar aayein. Wallets aur entries sab ko milti hain; har user sirf apna data dekhta he.')}</p>
  <div class="dh">${tr('Users on this phone','Is phone ke users')}</div>
  ${PROFS.map(p=>`<div class="card" style="margin-top:10px"><div class="row"><span class="av">${esc((p.name||'Me')[0].toUpperCase())}</span><b class="grow">${esc(p.name||'Me')}</b>${adm===p.id?'<span class="pst ok">Admin</span>':`<button class="btn o" style="${BTNS}" data-act="admmake" data-id="${esc(p.id)}">${tr('Make admin','Admin banayein')}</button>`}</div>
    ${adm===p.id?`<div class="mut sm" style="margin-top:6px">${tr('The admin can always see everything.','Admin ke paas sab kuch khula rehta he.')}</div>`:`<form data-prf="${esc(p.id)}">${rg('r_',p.rights)}<div class="btns"><button class="btn">Save</button></div></form>`}</div>`).join('')}
  ${jarqHtml()}
  <div class="dh">${tr('Access by Gmail (Claude link)','Gmail se access (Claude link)')}</div>
  ${GOWNER===null?`<div class="card empty">${tr('Gmail access only works on the Claude link of Jeb. Jeb is not open there right now.','Gmail access sirf Claude wale Jeb link par chalta he. Yeh link abhi wahan nahi khula.')}</div>`:`
  <div class="card" style="margin-top:10px"><p class="mut sm">${tr('Add a Gmail ID and choose its rights. Jeb stays closed for any ID that is not on this list. Only you (admin) can change the list.','Gmail ID add karein aur us ke rights chunein. Jo ID is list mein nahi, us ke liye Jeb band rahega. List sirf aap (admin) badal sakte hain.')}</p>
   <form id="gaf"><label class="field"><span>Gmail ID</span><input class="inp" name="email" type="email" required placeholder="name@gmail.com"></label>
   <label class="field"><span>${tr('Name (only for you)','Naam (sirf aap ke liye)')}</span><input class="inp" name="name" placeholder="${tr('e.g. Brother','misaal: Bhai')}"></label>${rg('g_',null)}
   <div class="btns"><button class="btn">${ic('plus')} ${tr('Add','Add karein')}</button></div></form>
   <p class="mut sm" style="margin-top:10px"><b>${tr('Important:','Zaroori:')}</b> ${tr('to open the link, the same Gmail must also be added in Claude (the Share button on Jeb). The link cannot be shared from inside Jeb; this list decides what the person can see once the link opens.','link khud kholne ke liye Claude mein bhi yahi Gmail share karni hogi (Jeb ke upar Share button). Jeb ke andar se link share nahi ho sakta; yeh list tay karti he ke link khulne ke baad woh kya dekh sakta he.')}</p></div>
  <div id="galist"><div class="card empty" style="margin-top:10px">${tr('Loading…','Load ho raha he…')}</div></div>`}`},
  after:el=>{
    el.querySelectorAll('form[data-prf]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const p=PROFS.find(x=>x.id===f.dataset.prf);if(!p)return;p.rights={};for(const[k]of FEATS)p.rights[k]=!!f['r_'+k].checked;saveProfs();toast(tr('Rights saved','Rights save ho gaye'))}));
    jarqInit(el);
    const box=el.querySelector('#galist');if(!box)return;
    const draw=async()=>{const A=await accLoad();if(!A){box.innerHTML=`<div class="card empty" style="margin-top:10px">${tr('Could not load the list. Check the internet.','List load nahi hui. Internet check karein.')}</div>`;return}
      box.innerHTML=(A.list||[]).length?`<div class="list" style="margin-top:10px">${A.list.map((x,i)=>`<div class="li"><span class="av">${ic('user')}</span><span class="grow"><div class="t">${esc(x.name||x.email)}</div><div class="s">${esc(x.email)} · ${FEATS.filter(([k])=>!x.rights||x.rights[k]!==false).length}/${FEATS.length} rights</div></span><button class="icb" data-gax="${i}" aria-label="${tr('Remove','Hatayein')}">${ic('trash','red')}</button></div>`).join('')}</div>`:`<div class="card empty" style="margin-top:10px">${tr('No Gmail added yet.','Abhi koi Gmail add nahi.')}</div>`;
      box.querySelectorAll('[data-gax]').forEach(b=>b.addEventListener('click',async()=>{const x=A.list[+b.dataset.gax];if(!(await confirmDlg(tr('Remove access?','Access hatayein?'),x.email,tr('Remove','Hatayein'))))return;A.list.splice(+b.dataset.gax,1);try{await accSave(A);toast(tr('Removed','Hata diya'));draw()}catch(e){toast(tr('Could not save','Save nahi hua'))}}))};
    draw();
    const f=el.querySelector('#gaf');f&&f.addEventListener('submit',async e=>{e.preventDefault();const em=f.email.value.trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(em))return toast(tr('Enter a valid Gmail','Sahi Gmail likhein'));
      const A=await accLoad()||{list:[]};const rights={};for(const[k]of FEATS)rights[k]=!!f['g_'+k].checked;const o={email:em,name:f.name.value.trim(),rights,added:today()};
      const i=A.list.findIndex(x=>x.email===em);if(i>=0)A.list[i]=o;else A.list.push(o);
      try{await accSave(A);f.reset();toast(tr('Access given','Access de diya'));draw()}catch(e){toast(tr('Could not save. Only the owner can add people.','Save nahi hua. Sirf owner add kar sakta he.'))}})}}}

