/* ===== row options menu + table/list filter & sort (saad 2026-12-08) ===== */
(()=>{
const T=(e,u)=>tr(e,u);
const syman=(s,v)=>ACT.syman&&ACT.syman({dataset:{s,v}});
const ROWM={
  edittx:el=>{const t=S.txs.find(x=>x.id===el.dataset.id);if(!t)return null;const i=txInfo(t);return{title:i.title+' · '+S.settings.cur+' '+fmn(t.amount),items:[
    ['edit',T('Open / edit','Kholein / badlein'),()=>ACT.edittx(el)],
    ['repeat',T('Copy as new entry','Isi jaisi nayi entry'),()=>{const d=txToD(t);delete d.id;d.date=today();openTx(null,d);SH[SH.length-1].isTx=true}],
    t.cat?['hist',T('All entries of this category','Is category ki saari entries'),()=>openSheet(histSheet({type:t.type,m:'',cat:t.cat}))]:null,
    ['trash',T('Delete','Delete karein'),async()=>{if(!(await confirmDlg(T('Delete transaction?','Entry delete karein?'),T('This cannot be undone.','Yeh wapas nahi hogi.'),T('Delete','Delete karein'))))return;S.txs=S.txs.filter(x=>x.id!==t.id);if(t.receipt)dropReceipt(t.id);save();toast(T('Deleted','Delete ho gayi'))},'d']]}},
  account:el=>{const a=acc(el.dataset.id);if(!a)return null;return{title:a.name,items:[
    ['wallet',T('Open ledger','Ledger kholein'),()=>ACT.account(el)],
    ['edit',T('Edit','Badlein'),()=>ACT.editacc(el)],
    a.kind!=='person'?['plus',T('New entry from this account','Is account se nayi entry'),()=>{openTx(null,{acc:a.id});SH[SH.length-1].isTx=true}]:null]}},
  editcat:el=>{const c=cat(el.dataset.type,el.dataset.id);if(!c)return null;return{title:c.name,items:[
    ['edit',T('Edit','Badlein'),()=>ACT.editcat(el)],
    ['hist',T('All entries of this category','Is category ki saari entries'),()=>openSheet(histSheet({type:el.dataset.type,m:'',cat:c.id}))]]}},
  invsym:el=>{const s=el.dataset.s;return{title:s,items:[
    ['receipt',T('Open stock ledger','Share ka ledger kholein'),()=>ACT.invsym(el)],
    ['chart',T('Chart','Chart'),()=>ACT.pchart({dataset:{s}})],
    ['trend',T('Stock analysis','Share ka analysis'),()=>syman(s,'stk')],
    ['coins',T('Dividend prediction','Dividend ka andaza'),()=>syman(s,'divp')]]}},
  dpone:el=>{const s=el.dataset.s;return{title:s,items:[
    ['coins',T('Dividend details','Dividend ki tafseel'),()=>ACT.dpone(el)],
    ['chart',T('Chart','Chart'),()=>ACT.pchart({dataset:{s}})],
    ['trend',T('Stock analysis','Share ka analysis'),()=>syman(s,'stk')],
    ['receipt',T('Open stock ledger','Share ka ledger kholein'),()=>ACT.invsym({dataset:{s}})]]}},
  invedit:el=>{const t=INV().trades.find(x=>x.id===el.dataset.id);if(!t)return null;return{title:(t.sym||'')+' · '+(t.date||''),items:[
    ['edit',T('Open / edit','Kholein / badlein'),()=>ACT.invedit(el)],
    ['trash',T('Delete','Delete karein'),async()=>{if(!(await confirmDlg(T('Delete this trade?','Yeh trade delete karein?'),'',T('Delete','Delete karein'))))return;const I=INV();I.trades=I.trades.filter(x=>x.id!==t.id);save();toast(T('Deleted','Delete ho gayi'))},'d']]}},
  plotopen:el=>({items:[['home',T('Open','Kholein'),()=>ACT.plotopen(el)],['edit',T('Edit','Badlein'),()=>ACT.plotedit(el)],['plus',T('Add payment','Payment daalein'),()=>ACT.plotpay(el)]]}),
  rentopen:el=>({items:[['house',T('Open','Kholein'),()=>ACT.rentopen(el)],['edit',T('Edit','Badlein'),()=>ACT.rentedit(el)],['plus',T('Add payment','Payment daalein'),()=>ACT.rentpay(el)]]}),
  cmtopen:el=>({items:[['user',T('Open','Kholein'),()=>ACT.cmtopen(el)],['edit',T('Edit','Badlein'),()=>ACT.cmtedit(el)]]}),
  goldedit:el=>({items:[['edit',T('Open / edit','Kholein / badlein'),()=>ACT.goldedit(el)]]})
};
let RMW=null;
const rowTitle=el=>{const t=el.querySelector('.t')||el.querySelector('td');return t?t.textContent.trim():''};
function close(){if(!RMW)return;const {w,el}=RMW;RMW=null;w.remove();setTimeout(()=>el.classList.remove('rowsel'),200)}
function open(el,ev){close();const m=ROWM[el.dataset.act](el);if(!m){ACT[el.dataset.act]?.(el);return}
  const items=m.items.filter(Boolean);
  items.push(['text',T('Copy text','Text copy karein'),()=>{const t=el.innerText.replace(/\s*\n\s*/g,' · ').trim();try{navigator.clipboard.writeText(t).then(()=>toast(T('Copied','Copy ho gaya')),()=>toast(T('Could not copy','Copy nahi hua')))}catch(_){toast(T('Could not copy','Copy nahi hua'))}}]);
  document.querySelectorAll('.rowsel').forEach(x=>x.classList.remove('rowsel'));el.classList.add('rowsel');
  const w=document.createElement('div');w.className='rmw';
  w.innerHTML=`<div class="rm" role="menu"><div class="rmh">${esc(m.title||rowTitle(el))}</div>${items.map((x,i)=>`<button type="button" role="menuitem" data-i="${i}" class="${x[3]||''}">${ic(x[0])}<span>${esc(x[1])}</span></button>`).join('')}<button type="button" class="rmc" data-i="-1">${T('Cancel','Wapas')}</button></div>`;
  document.body.appendChild(w);RMW={w,el,items};
  if(innerWidth>=900&&ev&&ev.clientX){const r=w.firstElementChild,b=r.getBoundingClientRect();r.style.left=Math.max(8,Math.min(innerWidth-b.width-8,ev.clientX))+'px';r.style.top=Math.max(8,Math.min(innerHeight-b.height-8,ev.clientY))+'px'}
  w.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b&&e.target!==w)return;const i=b?+b.dataset.i:-1;close();if(i>=0)items[i][2]()});
  const f=w.querySelector('button[data-i="0"]');try{f&&f.focus({preventScroll:true})}catch(_){}}
const rowOf=t=>{const el=t&&t.closest&&t.closest('[data-act]');return el&&ROWM[el.dataset.act]&&!el.closest('.swghost,.rmw')?el:null};
/* real taps/clicks only: code that calls el.click() (tests, swipe, Jeb AI) still opens directly */
document.addEventListener('click',e=>{if(!e.isTrusted||e.button)return;if(e.target.closest('.rmw'))return;const el=rowOf(e.target);if(!el)return;e.preventDefault();e.stopImmediatePropagation();open(el,e)},true);
document.addEventListener('contextmenu',e=>{const el=rowOf(e.target);if(!el)return;e.preventDefault();open(el,e)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&RMW){e.stopImmediatePropagation();close()}},true);
window.__jebRowMenu={open:(el)=>open(el),close,items:()=>RMW?RMW.items.map(x=>x[1]):null,txIds:()=>S.txs.map(t=>t.id),hist:()=>openSheet(histSheet({type:'',m:''}))};

/* ---- tables: tap a header to sort (↑ ↓ off), filter box above long tables; lists of entries: filter + sort ---- */
const GXS={};
const keyOf=(el,k)=>{const h=el.closest('[id]');const sh=el.closest('.sheet');return (sh?'sheet:'+(sh.querySelector('.shead h2,.shead h1')?.textContent||''):'')+'|'+(h?h.id:'')+'|'+k};
const num=s=>{const m=String(s).replace(/[,\s]/g,'').replace(/^(PKR|Rs\.?|Rs)/i,'').replace(/[−–]/g,'-').match(/^-?(PKR|Rs\.?)?-?\d+(\.\d+)?%?$/i);return m?parseFloat(String(s).replace(/[^\d.\-−–]/g,'').replace(/[−–]/g,'-')):null};
const cellV=td=>{if(!td)return '';if(td.dataset.v!=null)return td.dataset.v;const t=td.textContent.trim();const n=num(t);return n==null?t.toLowerCase():n};
const cmp=(a,b)=>typeof a==='number'&&typeof b==='number'?a-b:typeof a==='number'?-1:typeof b==='number'?1:String(a).localeCompare(String(b));
function tblApply(t){const st=GXS[t.dataset.gxk]||{};const tb=t.tBodies[0];if(!tb)return;const rows=[...tb.rows];
  const ths=[...t.tHead.rows[0].cells];ths.forEach((th,i)=>{if(st.i===i&&st.dir)th.dataset.dir=st.dir;else delete th.dataset.dir});
  let order=rows.slice().sort((a,b)=>a.dataset.gxo-b.dataset.gxo);
  if(st.dir&&st.i!=null){order.sort((a,b)=>{const r=cmp(cellV(a.cells[st.i]),cellV(b.cells[st.i]));return st.dir==='asc'?r:-r})}
  order.forEach(r=>tb.appendChild(r));
  const q=(st.q||'').toLowerCase();let n=0;rows.forEach(r=>{const hit=!q||r.textContent.toLowerCase().includes(q);r.classList.toggle('gxhide',!hit);if(hit)n++});
  const bar=t.closest('.tw')?.previousElementSibling;if(bar&&bar.classList.contains('gxbar')){const c=bar.querySelector('.gxn');if(c)c.textContent=q?n+' / '+rows.length:String(rows.length)}}
function tblInit(t){if(t.classList.contains('gxdone')||t.closest('.swghost'))return;const tb=t.tBodies[0];if(!t.tHead||!tb||!t.tHead.rows[0])return;t.classList.add('gxdone');
  [...tb.rows].forEach((r,i)=>r.dataset.gxo=i);
  t.dataset.gxk=keyOf(t,'t:'+t.className.replace(/\s*gxdone/,'')+':'+[...t.tHead.rows[0].cells].map(c=>c.textContent).join('/'));
  if(!t.parentElement.classList.contains('tw')){const w=document.createElement('div');w.className='tw';t.parentNode.insertBefore(w,t);w.appendChild(t)}
  if(tb.rows.length>=3)[...t.tHead.rows[0].cells].forEach((th,i)=>{if(th.textContent.trim()){th.classList.add('gxs');th.dataset.gxi=i;th.title=T('Tap to sort','Tarteeb ke liye tap karein')}});
  if(tb.rows.length>=6){const b=document.createElement('div');b.className='gxbar';b.innerHTML=`<input type="search" data-gxq placeholder="${esc(T('Filter rows…','Rows filter karein…'))}" aria-label="${esc(T('Filter rows','Rows filter karein'))}"><span class="gxn"></span>`;
    const w=t.parentElement;w.parentNode.insertBefore(b,w);b.querySelector('input').value=(GXS[t.dataset.gxk]||{}).q||''}
  tblApply(t)}
/* entry lists (.tx rows): sort + filter */
const SORTS=[['new',()=>T('Newest first','Naye pehle')],['old',()=>T('Oldest first','Purane pehle')],['hi',()=>T('Amount: high to low','Raqam: zyada se kam')],['lo',()=>T('Amount: low to high','Raqam: kam se zyada')],['az',()=>T('Name A–Z','Naam A–Z')]];
const txAmt=b=>{const a=b.querySelector('.a');return a?Math.abs(parseFloat(a.textContent.replace(/[^\d.]/g,''))||0):0};
function listApply(c){const st=GXS[c.dataset.gxk]||{};const kids=[...c.children].filter(e=>e.dataset.gxo!=null);const txs=kids.filter(e=>e.classList.contains('tx'));const mark=c.querySelector(':scope > .gxbar');if(!mark)return;
  let order=kids.slice().sort((a,b)=>a.dataset.gxo-b.dataset.gxo);const s=st.s||'new';
  if(s!=='new'){let L=txs.slice().sort((a,b)=>a.dataset.gxo-b.dataset.gxo);if(s==='old')L.reverse();else if(s==='hi')L.sort((a,b)=>txAmt(b)-txAmt(a));else if(s==='lo')L.sort((a,b)=>txAmt(a)-txAmt(b));else if(s==='az')L.sort((a,b)=>(a.querySelector('.t')?.textContent||'').localeCompare(b.querySelector('.t')?.textContent||''));
    order=L.concat(kids.filter(e=>!e.classList.contains('tx')))}
  let after=mark;order.forEach(e=>{after.after(e);after=e});
  const q=(st.q||'').toLowerCase();txs.forEach(b=>b.classList.toggle('gxhide',!!q&&!b.textContent.toLowerCase().includes(q)));
  kids.filter(e=>!e.classList.contains('tx')).forEach(h=>{if(s!=='new'){h.classList.add('gxhide');return}let n=h.nextElementSibling,any=false;while(n&&!n.classList.contains('dh')&&n.dataset.gxo!=null){if(n.classList.contains('tx')&&!n.classList.contains('gxhide')){any=true;break}n=n.nextElementSibling}h.classList.toggle('gxhide',!any)})}
function listInit(c){if(c.classList.contains('gxl')||c.closest('.swghost,#chm,.rmw')||c.closest('#view[data-tab="home"]'))return;const txs=[...c.children].filter(e=>e.classList.contains('tx'));if(txs.length<6)return;c.classList.add('gxl');
  const first=[...c.children].find(e=>e.classList.contains('tx')||e.classList.contains('dh'));let i=0;for(let e=first;e;e=e.nextElementSibling){if(e.classList.contains('tx')||e.classList.contains('dh'))e.dataset.gxo=i++;else break}
  c.dataset.gxk=keyOf(c,'l');const st=GXS[c.dataset.gxk]||{};const hasQ=!!c.querySelector('[data-hq]');
  const b=document.createElement('div');b.className='gxbar';b.innerHTML=(hasQ?'':`<input type="search" data-gxlq placeholder="${esc(T('Filter entries…','Entries filter karein…'))}" aria-label="${esc(T('Filter entries','Entries filter karein'))}">`)+`<select data-gxls aria-label="${esc(T('Sort','Tarteeb'))}" ${hasQ?'style="max-width:none;flex:1"':''}>${SORTS.map(([v,l])=>`<option value="${v}" ${(st.s||'new')===v?'selected':''}>${esc(l())}</option>`).join('')}</select>`;
  c.insertBefore(b,first);const inp=b.querySelector('input');if(inp)inp.value=st.q||'';listApply(c)}
function scan(){document.querySelectorAll('table.stbl:not(.gxdone),table.tt:not(.gxdone),table.gt:not(.gxdone),table.psch:not(.gxdone)').forEach(t=>{try{tblInit(t)}catch(e){}});
  const seen=new Set();document.querySelectorAll('.tx').forEach(b=>{const c=b.parentElement;if(c&&!seen.has(c)){seen.add(c);try{listInit(c)}catch(e){}}})}
let raf=0;new MutationObserver(()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;scan()})}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',e=>{const th=e.target.closest&&e.target.closest('th.gxs');if(!th)return;const t=th.closest('table');const k=t.dataset.gxk;const st=GXS[k]=GXS[k]||{};const i=+th.dataset.gxi;
  if(st.i!==i){st.i=i;st.dir='asc'}else st.dir=st.dir==='asc'?'desc':st.dir==='desc'?'':'asc';tblApply(t)});
document.addEventListener('input',e=>{const el=e.target;if(el.matches&&el.matches('[data-gxq]')){const t=el.parentElement.nextElementSibling?.querySelector('table');if(!t)return;(GXS[t.dataset.gxk]=GXS[t.dataset.gxk]||{}).q=el.value;tblApply(t)}
  else if(el.matches&&el.matches('[data-gxlq]')){const c=el.closest('.gxl');(GXS[c.dataset.gxk]=GXS[c.dataset.gxk]||{}).q=el.value;listApply(c)}});
document.addEventListener('change',e=>{const el=e.target;if(el.matches&&el.matches('[data-gxls]')){const c=el.closest('.gxl');(GXS[c.dataset.gxk]=GXS[c.dataset.gxk]||{}).s=el.value;listApply(c)}});
scan();window.__jebGX={scan,state:GXS};
})();


document.addEventListener('change',e=>{const el=e.target.closest('[data-chg]');if(el&&CHG[el.dataset.chg])CHG[el.dataset.chg](el,e)});
document.addEventListener('input',e=>{const el=e.target;
  if(el.dataset.in&&D){D[el.dataset.in]=el.value}
  if(el.dataset.zoom){const v=document.getElementById('zv');if(v)v.textContent=el.value+'%'}
  if(el.dataset.inBank){BQ=el.value;const l=document.getElementById('banks');if(l)l.innerHTML=bankItems()}
  if(el.dataset.hq){HF.q=el.value;const sh=SH[SH.length-1];clearTimeout(sh._t);sh._t=setTimeout(()=>{const pos=el.selectionStart;drawSheet(sh);const n=sh.el.querySelector('[data-hq]');if(n){n.focus();n.setSelectionRange(pos,pos)}},250)}});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.zoom)setZoom(e.target.value/100);if(e.target.dataset&&e.target.dataset.tc)setTheme({id:'custom',[e.target.dataset.tc]:e.target.value})});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.tc){THEME[t.dataset.tc]=t.value;applyTheme()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&SH.length&&!$('.dlgw'))closeSheet()});


/* =====================================================================
   NEW: Admin rights, Committee, Kiraya (rent), Zakat, Receipt scan,
        Today's limit, Invest tax / dividend calendar / sell preview
   Every visible text goes through tr(English, Roman Urdu) so it follows the language setting.
   ===================================================================== */
const wa=(phone,text)=>{let p=String(phone||'').replace(/\D/g,'');if(p.startsWith('0'))p='92'+p.slice(1);return 'https://wa.me/'+(p.length>=10?p:'')+'?text='+encodeURIComponent(text)};
const monthsBetween=(a,b)=>{const[y1,m1]=a.split('-').map(Number),[y2,m2]=b.split('-').map(Number);return (y2-y1)*12+(m2-m1)};
const needCat=(type,re,name,icon,color)=>{let c=(S.cats[type]||[]).find(c=>re.test(c.name));if(!c){c={id:slug(name)+uid().slice(-3),name,icon,color};(S.cats[type]=S.cats[type]||[]).push(c)}return c};
const walletOpts=()=>visAcc('money').map(a=>`<option value="${esc(a.id)}">${esc(a.name)}</option>`).join('');
const addTx=(type,amt,acc,c,desc,date,extra={})=>S.txs.push({id:uid(),type,amount:amt,acc,cat:c.id,date:date||today(),time:nowTime(),tags:[],desc,loc:'',event:'',created:Date.now(),...extra});
const NOPERM=()=>tr('You do not have permission for this','Is ki ijazat nahi');
const BTNS='min-height:34px;padding:0 10px;font-size:12px;width:auto;flex:none';

