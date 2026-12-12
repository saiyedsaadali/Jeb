/* ---------- login ---------- */
let LOGGED=false;
function enter(pid){loadProfile(pid);LOGGED=true;const w=$('.lock');w&&w.remove();closeAll();TAB='home';render();setTimeout(drvLoad,300);{const a=getApp();closeTrv();if(a==='inv'){closeGold();openInv()}else if(a==='gold'){closeInv();openGold()}else if(a==='trv'){closeGold();closeInv();openTrv()}else if(a==='plot'){openPlot()}else{closeGold();closeInv();closePlot()}}runRecurring();if(DB)syncLoad();else setSync(syncState);runSay();if(JASMSQ.v)jaSmsStart();else showWelcome()}
function loginScreen(sel){const old=$('.lock');old&&old.remove();let pick=sel||null,typed='';
  const w=document.createElement('div');w.className='lock';
  const draw=()=>{const p=PROFS.find(x=>x.id===pick);
    w.innerHTML=`<div style="width:min(340px,92vw)"><div class="mont" style="font-size:34px;font-weight:700;letter-spacing:-.02em">Jeb<span style="color:var(--brand2)">.</span></div><div style="opacity:.75;margin-bottom:22px">Apna hisaab, apne paas</div>
    ${p?`<div class="av" style="margin:0 auto;width:64px;height:64px;background:rgba(255,255,255,.18);color:#fff;font-size:22px">${esc((p.name||'Me')[0].toUpperCase())}</div><h2 style="margin-top:10px;font-size:20px">${esc(p.name||'Me')}</h2>
      <div class="pins">${[0,1,2,3].map(i=>`<i class="${i<typed.length?'f':''}"></i>`).join('')}</div><div class="kp" style="margin:0 auto;width:max-content">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>k===''?'<span></span>':`<button data-k="${k}">${k}</button>`).join('')}</div>
      ${PROFS.length>1?`<button data-sw="1" style="color:#fff;opacity:.8;margin-top:18px;min-height:44px">Switch user</button>`:''}`
    :`<h2 style="font-size:18px;margin-bottom:12px">Who is using Jeb?</h2><div style="display:grid;gap:10px">${PROFS.map(x=>`<button data-p="${esc(x.id)}" style="display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.12);color:#fff;border-radius:16px;padding:12px 14px;min-height:56px;text-align:start"><span class="av" style="background:rgba(255,255,255,.2);color:#fff">${esc((x.name||'Me')[0].toUpperCase())}</span><b class="grow">${esc(x.name||'Me')}</b>${x.pin?ic('lock'):''}</button>`).join('')}
      <button data-new="1" style="color:#fff;border:1.5px dashed rgba(255,255,255,.5);border-radius:16px;min-height:52px">+ New user</button></div>`}</div>`};
  draw();document.body.appendChild(w);
  w.addEventListener('click',async e=>{const t=e.target;
    const pb=t.closest('[data-p]');if(pb){const x=PROFS.find(y=>y.id===pb.dataset.p);if(!x.pin)return enter(x.id);pick=x.id;typed='';draw();return}
    if(t.closest('[data-sw]')){pick=null;draw();return}
    if(t.closest('[data-new]')){const np=await newUserDlg();if(np)enter(np.id);return}
    const b=t.closest('[data-k]');if(!b||!pick)return;const k=b.dataset.k;if(k==='⌫')typed=typed.slice(0,-1);else if(typed.length<4)typed+=k;draw();
    if(typed.length===4){const x=PROFS.find(y=>y.id===pick);if(PH(typed)===x.pin)enter(x.id);else{w.classList.add('shake');setTimeout(()=>{w.classList.remove('shake');typed='';draw()},400)}}})}
async function newUserDlg(){const v=await dlg({title:'New user',msg:'Each user sees only their own wallets and entries on this phone.',body:`<input class="inp" name="n" placeholder="Name" style="margin-top:12px" required><input class="inp" name="a" type="password" inputmode="numeric" maxlength="4" placeholder="4 digit PIN" style="margin-top:10px" required><input class="inp" name="b" type="password" inputmode="numeric" maxlength="4" placeholder="Repeat PIN" style="margin-top:10px" required>`,ok:'Create'});
  if(!v)return null;if(!v.n.trim())return toast('Enter a name'),null;if(!/^\d{4}$/.test(v.a)||v.a!==v.b)return toast('PIN must be 4 digits and match'),null;
  const np={id:'p'+uid(),name:v.n.trim(),pin:PH(v.a)};PROFS.push(np);saveProfs();return np}
function startLogin(){let cur=null;try{cur=localStorage.getItem('hk_cur')}catch(e){}const c=PROFS.find(x=>x.id===cur)||PROFS[0];
  if(PROFS.length===1&&!c.pin)return enter(c.id);
  if(c&&!c.pin)return enter(c.id);
  loginScreen(c&&c.pin?c.id:null)}
function usersSheet(){return{title:'Users & PIN',live:true,html:()=>`<div class="card row" style="margin-top:12px"><span class="av" style="background:var(--brand);color:#fff">${esc((prof().name||'Me')[0].toUpperCase())}</span><span class="grow"><b>${esc(prof().name||'Me')}</b><div class="mut sm">Logged in now${prof().pin?' · PIN on':' · no PIN'}</div></span></div>
  <div class="list">
   <button class="li" data-act="uname">${ic('edit','mut')}<span class="grow"><div class="t">Change name</div></span></button>
   <button class="li" data-act="upin">${ic('lock','mut')}<span class="grow"><div class="t">${prof().pin?'Change or remove PIN':'Set a PIN'}</div><div class="s">Asked every time Jeb opens</div></span></button>
   <button class="li" data-act="ulogout">${ic('back','mut')}<span class="grow"><div class="t">Log out / switch user</div></span></button>
  </div>
  <div class="list"><button class="li" data-act="unew">${ic('plus','mut')}<span class="grow"><div class="t">Add another user</div><div class="s">Wife, brother… each gets separate data</div></span></button>
   ${PROFS.filter(x=>x.id!==PID).map(x=>`<div class="li"><span class="av">${esc((x.name||'Me')[0].toUpperCase())}</span><span class="grow t">${esc(x.name||'Me')}</span></div>`).join('')}</div>
  <div class="list"><button class="li" data-act="udel">${ic('trash','red')}<span class="grow"><div class="t red">Delete this user</div><div class="s">Removes this user and all their data from this phone</div></span></button></div>
  <p class="mut sm" style="margin-top:14px">The PIN keeps others on this phone out of your data. It is a simple lock, not bank-level security.</p>`}}

