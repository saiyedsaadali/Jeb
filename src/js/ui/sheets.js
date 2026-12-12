/* ---------- sheets & dialogs ---------- */
const SH=[];
function openSheet(sh){const el=document.createElement('section');el.className='sheet'+(sh.wide?' wide':'');sh.el=el;SH.push(sh);$('#sheets').appendChild(el);drawSheet(sh)}
function drawSheet(sh){const el=sh.el;const top=sh.head?sh.head():'';const back=SH.length>1||sh.backBtn;
  el.innerHTML=`<div class="shead"><div class="topbar"><button class="icb" data-act="close" aria-label="${back?'Back':'Close'}">${ic(back?'back':'x')}</button><h1>${esc(sh.title)}</h1><span class="ph">${sh.right?sh.right():''}</span></div>${top}</div><div class="sbody">${sh.html()}</div>`;
  sh.after&&sh.after(el)}
function refreshSheet(){try{if(typeof CH!=='undefined'&&CH.msgs&&CH.msgs.length&&!CH.busy)chSave()}catch(e){}const sh=SH[SH.length-1];if(sh&&sh.live){const y=sh.el.scrollTop;drawSheet(sh);sh.el.scrollTop=y}}
function closeSheet(){const sh=SH.pop();sh&&sh.el.remove()}
document.addEventListener('click',e=>{if(e.target&&e.target.id==='sheets'&&SH.length&&!$('.dlgw'))closeSheet()});
function closeAll(){while(SH.length)closeSheet()}
function toast(msg){const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=msgL(msg);document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}
function dlg({title,msg='',body='',ok='OK',cancel='Cancel',danger=false}){title=msgL(title);msg=msg&&msgL(msg);ok=msgL(ok);cancel=cancel&&msgL(cancel);
  return new Promise(res=>{const w=document.createElement('div');w.className='dlgw';
    w.innerHTML=`<form class="dlg"><h3>${esc(title)}</h3>${msg?`<p class="mut" style="margin:6px 0 0">${esc(msg)}</p>`:''}${body}<div class="acts">${cancel?`<button type="button" class="btn o" data-x>${esc(cancel)}</button>`:''}<button class="btn" ${danger?'style="background:var(--red)"':''}>${esc(ok)}</button></div></form>`;
    $('#dlgs').appendChild(w);const f=w.querySelector('form');const first=f.querySelector('input,select');first&&setTimeout(()=>first.focus(),50);
    const done=v=>{w.remove();res(v)};
    w.querySelector('[data-x]')?.addEventListener('click',()=>done(null));
    w.addEventListener('click',e=>{if(e.target===w)done(null)});
    f.addEventListener('submit',e=>{e.preventDefault();const o={};f.querySelectorAll('[name]').forEach(i=>{if(i.type==='radio'){if(i.checked)o[i.name]=i.value}else if(i.type==='checkbox')o[i.name]=i.checked?'1':'';else o[i.name]=i.value});done(o)})})}
const confirmDlg=(title,msg,ok='Delete')=>dlg({title,msg,ok,danger:true}).then(v=>!!v);

