/* ---------- add / edit transaction ---------- */
let D=null;
function blankD(type='expense'){return{type,sub:'lend',amount:'',cat:'',acc:defAcc()?.id||'',to:'',person:'',date:today(),tags:'',desc:'',loc:'',event:'',recur:'none',rcpt:null}}
function txToD(t){const r=(S.rec||[]).find(r=>r.id===t.recId);return{...blankD(t.type),...t,amount:String(t.amount),tags:(t.tags||[]).join(', '),recur:r?r.freq:'none',rcpt:null}}
function catPages(type){const cs=S.cats[type]||[];const card=c=>`<button class="cat ${D.cat===c.id?'on':''}" data-act="pickcat" data-id="${esc(c.id)}"><span class="av" style="${D.cat===c.id?'':`color:${esc(c.color)}`}">${ic(c.icon)}</span><span>${esc(c.name)}</span></button>`;
  const pages=[];for(const [g] of (CGRP[type]||CGRP.expense)){const l=cs.filter(c=>catGroup(c,type)===g);for(let i=0;i<l.length;i+=6)pages.push({g,items:l.slice(i,i+6).map(card)})}
  const nb=`<button class="cat" data-act="newcat"><span class="av">${ic('plus')}</span><span>New</span></button>`;
  if(!pages.length||pages[pages.length-1].items.length>=6)pages.push({g:'',items:[nb]});else pages[pages.length-1].items.push(nb);
  const firsts=[];pages.forEach((p,i)=>{if(p.g&&!firsts.some(f=>f.g===p.g))firsts.push({g:p.g,i})});
  return `<div class="chips cgch">${firsts.map(f=>`<button type="button" data-act="cgjump" data-i="${f.i}">${esc(grpName(type,f.g))}</button>`).join('')}</div><div class="pages" id="pages">${pages.map(p=>`<div class="page"><div class="pgh">${p.g?esc(grpName(type,p.g)):'&nbsp;'}</div>${p.items.join('')}</div>`).join('')}</div><div class="dots" id="dots">${pages.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`}
const grpSel=(type,cur)=>`<label class="field" style="margin-top:12px"><span>Group</span><select class="inp" name="g"><option value="">${tr('Auto (from name)','Khud pehchano (naam se)')}</option>${(CGRP[type]||CGRP.expense).map(([g])=>`<option value="${g}" ${cur===g?'selected':''}>${esc(grpName(type,g))}</option>`).join('')}</select></label>`;
function accPick(field,list,addAct){return `<div class="pick">${list.map(a=>`<button class="${D[field]===a.id?'on':''}" data-act="pickacc" data-f="${field}" data-id="${esc(a.id)}">${accAv(a)}<span class="nm">${esc(a.name)}</span></button>`).join('')}${addAct?`<button data-act="${addAct}"><span class="av">${ic('plus')}</span><span class="nm">Add new</span></button>`:''}</div>`}
function txSheet(editing){
  return{title:editing?'Edit Entry':'New Entry',
    head:()=>`<div class="tabs4">${['expense','income','transfer','person'].map(t=>`<button data-act="ttype" data-t="${t}" class="${D.type===t?'on':''}">${{expense:'Spent',income:'Received',transfer:'Move',person:'Udhaar'}[t]}</button>`).join('')}</div>
      <div class="amt"><span>${esc(S.settings.cur)}</span><input id="amt" inputmode="decimal" placeholder="0" value="${esc(D.amount)}" data-in="amount" aria-label="Amount" autocomplete="off"></div>
      ${D.type==='person'?`<div class="radios">${['lend','borrow','pay','receive'].map(s=>`<label><input type="radio" name="sub" value="${s}" data-chg="sub" ${D.sub===s?'checked':''}>${SUBL[s]}</label>`).join('')}</div>`:''}`,
    html:()=>{const money=visAcc('money');
      if(D.type==='expense'||D.type==='income')return `<div class="lbl">Category</div>${catPages(D.type)}<div class="lbl">${D.type==='income'?'Received in':'Paid from'}</div>${accPick('acc',money)}${txBtns(editing)}`;
      if(D.type==='transfer')return `<div class="lbl">From Account</div>${accPick('acc',money)}<div class="lbl">To Account</div>${accPick('to',money)}${txBtns(editing)}`;
      const out=D.sub==='lend'||D.sub==='pay';const pl={lend:'Given to',borrow:'Taken from',pay:'Repaid to',receive:'Got back from'}[D.sub];
      return `<div class="lbl">${out?'From Account':'To Account'}</div>${accPick('acc',money)}<div class="lbl">${pl}</div>${accPick('person',visAcc('person'),'newperson')}${txBtns(editing)}`},
    after:el=>{const p=el.querySelector('#pages');if(p){const sel=p.querySelector('.cat.on');if(sel){const pg=sel.closest('.page');p.scrollLeft=pg.offsetLeft}p.addEventListener('scroll',()=>{const i=Math.round(p.scrollLeft/p.clientWidth);el.querySelectorAll('#dots i').forEach((d,j)=>d.classList.toggle('on',i===j))},{passive:true})}
      if(!editing&&!D.amount){const a=el.querySelector('#amt');a&&setTimeout(()=>a.focus(),60)}}}}
const txBtns=editing=>`<div class="btns"><button class="btn o" data-act="txnext">More details</button><button class="btn" data-act="txfinish">Save</button>${editing?`<button class="btn d" data-act="txdel">${ic('trash')} DELETE</button>`:''}</div>`;
function openTx(t,preset){D=t?txToD(t):{...blankD(),...(preset||{})};openSheet(txSheet(!!t))}
function checkD(){
  const a=calc(D.amount);if(!(a>0)){toast('Enter an amount');return null}
  if((D.type==='expense'||D.type==='income')&&!D.cat){toast('Category chunein');return null}
  if(!D.acc){toast('Account chunein');return null}
  if(D.type==='transfer'&&(!D.to||D.to===D.acc)){toast('Transfer ke liye doosra account chunein');return null}
  if(D.type==='person'&&!D.person){toast('Banda chunein');return null}
  return a}
function detailSheet(){const ex=!!D.id;
  return{title:'More details',head:()=>`<div style="max-width:560px;margin:14px auto 0;padding:0 6px" class="mont">This entry</div>`,
    html:()=>{const a=calc(D.amount)||0;const i=txInfo({...D,amount:a});const evs=S.events||[];
      return `<div class="card row" style="margin-top:14px">${'<span class="av">'+ic(i.icon)+'</span>'}<span class="grow"><div class="mont" style="font-weight:700;font-size:18px">${esc(i.title)}</div><div class="mut">${esc(i.sub)}</div></span><b class="mont num ${i.sign<0?'red':'grn'}" style="font-size:20px">${i.sign<0?'- ':i.sign>0?'+ ':''}${esc(S.settings.cur)} ${fmn(a)}</b></div>
      <div class="lbl">Optional</div>
      <label class="drow"><span class="av">${ic('cal')}</span><input type="date" value="${esc(D.date)}" data-in="date" required></label>
      <label class="drow"><span class="av">${ic('tag')}</span><input placeholder="Add Tags (comma separated)" value="${esc(D.tags)}" data-in="tags"></label>
      <label class="drow"><span class="av">${ic('text')}</span><textarea rows="1" placeholder="Add description" data-in="desc">${esc(D.desc)}</textarea></label>
      <label class="drow"><span class="av">${ic('pin')}</span><input placeholder="Enter location" value="${esc(D.loc)}" data-in="loc"></label>
      <label class="drow"><span class="av">${ic('camera')}</span><span class="grow">${D.rcpt||D.receipt?'Receipt attached · tap to change':'Attach receipt'}</span><input type="file" accept="image/*" data-chg="rcpt" style="position:absolute;opacity:0;width:1px;height:1px"></label>
      ${D.receipt&&D.id?`<button class="btn o" style="margin-top:10px;min-height:44px" data-act="showrcpt">View receipt</button>`:''}
      <label class="drow"><span class="av">${ic('star')}</span><select data-in="event"><option value="">Occasion (none)</option>${evs.map(e=>`<option value="${esc(e.id)}" ${D.event===e.id?'selected':''}>${esc(e.name)}</option>`).join('')}</select></label>
      <label class="drow"><span class="av">${ic('repeat')}</span><select data-in="recur">${[['none','Does not repeat'],['daily','Repeats daily'],['weekly','Repeats weekly'],['monthly','Repeats monthly'],['yearly','Repeats yearly']].map(([v,l])=>`<option value="${v}" ${D.recur===v?'selected':''}>${l}</option>`).join('')}</select></label>
      <div class="btns"><button class="btn" data-act="txfinish">Save</button>${ex?`<button class="btn d" data-act="txdel">${ic('trash')} DELETE</button>`:''}</div>`}}}
async function commitTx(){
  const amount=checkD();if(amount==null)return;
  const ex=D.id?S.txs.find(t=>t.id===D.id):null;
  const t={id:D.id||uid(),type:D.type,amount:Math.round(amount*100)/100,acc:D.acc,date:D.date||today(),time:ex?.time||nowTime(),tags:String(D.tags||'').split(',').map(s=>s.trim()).filter(Boolean),desc:(D.desc||'').trim(),loc:(D.loc||'').trim(),event:D.event||'',created:ex?.created||Date.now()};
  if(t.type==='expense'||t.type==='income')t.cat=D.cat;
  if(t.type==='transfer')t.to=D.to;
  if(t.type==='person'){t.sub=D.sub;t.person=D.person}
  if(ex?.receipt||D.rcpt)t.receipt=true;
  // recurring
  S.rec=S.rec||[];let r=ex?.recId?S.rec.find(x=>x.id===ex.recId):null;
  const tpl={...t};delete tpl.id;delete tpl.date;delete tpl.receipt;delete tpl.created;delete tpl.recId;
  if(D.recur&&D.recur!=='none'){if(r){r.freq=D.recur;r.tpl=tpl}else{r={id:uid(),freq:D.recur,tpl,next:adv(t.date,D.recur)};S.rec.push(r)}t.recId=r.id}
  else if(r){S.rec=S.rec.filter(x=>x!==r)}
  if(ex)Object.keys(ex).forEach(k=>delete ex[k]),Object.assign(ex,t);else S.txs.push(t);
  if(D.rcpt)saveReceipt(t.id,D.rcpt);
  closeAll();save();runRecurring();toast(ex?'Updated':'Saved')}

function compress(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file);const im=new Image();im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.6))};im.onerror=rej;im.src=u})}

