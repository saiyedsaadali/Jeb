/* ---------- Saal ke events (annual planner): Ramzan, Eid ul Fitr, Bakra Eid and your own yearly events ----------
   S.plan = {list:[{id,key,name,icon,hm,hd,date,days,items:[{id,n,est,act}],aside,goal,hidden,yr,hist:[]}]}
   key ramzan/eidf/eida use the Hijri calendar (hm/hd), custom events use a Gregorian date that repeats every year. */
const PLDEF=[
 {key:'ramzan',icon:'moon',hm:9,hd:1,days:30,n:['Ramzan','Ramzan'],items:[['Extra groceries (sehri, iftar)','Extra rashan (sehri, iftar)',15000],['Fruit and dates','Fruit aur khajoor',8000],['Iftar dawat','Iftar dawat',10000],['Fitrana','Fitrana',3000],['Small extras','Choti moti cheezein',4000]]},
 {key:'eidf',icon:'eid',hm:10,hd:1,days:3,n:['Eid ul Fitr','Eid ul Fitr'],items:[['Eid shopping (clothes)','Eid ki shopping (kapre)',25000],['Shoes','Joote',8000],['Eidi','Eidi',15000],['Mehndi, bangles','Mehndi, chooriyan',3000],['Home preparation','Ghar ki tayyari',5000],['Guests and food','Mehmaan aur khana',8000]]},
 {key:'eida',icon:'goat',hm:12,hd:10,days:3,n:['Bakra Eid','Bakra Eid'],items:[['Qurbani share','Qurbani ka hissa',35000],['Shopping','Shopping',15000],['Butcher and fodder','Qasai aur chaara',6000],['Spices and food','Masale aur khana',5000],['Eidi','Eidi',5000],['Extras (bags, freezer)','Extra (thaile, freezer)',2000]]}];
function plMk(def){return{id:'pl_'+def.key,key:def.key,name:'',icon:def.icon,hm:def.hm,hd:def.hd,days:def.days,items:def.items.map((x,i)=>({id:'i'+i,n:'',d:i,est:x[2],act:0})),aside:0,goal:'',hidden:false,yr:0,hist:[]}}
function PLAN(){if(!S.plan||!Array.isArray(S.plan.list))S.plan={list:PLDEF.map(plMk)};for(const d of PLDEF)if(!S.plan.list.some(e=>e.key===d.key))S.plan.list.push(plMk(d));return S.plan}
function plDef(e){return PLDEF.find(d=>d.key===e.key)}
function plName(e){const d=plDef(e);return e.name||(d?tr(d.n[0],d.n[1]):'Event')}
function plItemName(e,it){if(it.n)return it.n;const d=plDef(e);const x=d&&d.items[it.d];return x?tr(x[0],x[1]):'Item'}
/* next start date (or the running one) of an event, as yyyy-mm-dd */
const PLDC={};
function plNext(e){const t=today();const k=e.key+'|'+(e.date||'')+'|'+e.hm+'|'+e.hd+'|'+t;if(PLDC[k])return PLDC[k];let out='';
  if(e.date){const d=pd(e.date),T=pd(t);let y=T.getFullYear();for(let i=0;i<3&&!out;i++,y++){const c=ymd(new Date(y,d.getMonth(),d.getDate()));if(addDays(c,(e.days||1)-1)>=t)out=c}}
  else{const start=addDays(t,-((e.days||1)-1));for(let i=0;i<420;i++){const c=addDays(start,i);const h=hijri(c);if(h&&h.m===e.hm&&h.d===e.hd){out=c;break}}}
  return PLDC[k]=out}
function plHy(e){const n=plNext(e);if(!n)return 0;if(e.date)return +n.slice(0,4);const h=hijri(n);return h?h.y:0}
/* when the occurrence moves on to next year, keep last year's numbers and start fresh */
function plRoll(e){const y=plHy(e);if(!y)return;if(!e.yr){e.yr=y;return}if(y===e.yr)return;
  (e.hist=e.hist||[]).push({yr:e.yr,est:plEst(e),act:plAct(e)});e.hist=e.hist.slice(-5);e.items.forEach(i=>i.act=0);e.aside=0;e.yr=y}
function plEst(e){return e.items.reduce((a,i)=>a+(+i.est||0),0)}
function plTxs(e){const id=e.ev;return id?S.txs.filter(t=>t.event===id):[]}
function plActItems(e){return e.items.reduce((a,i)=>a+(+i.act||0),0)}
function plAct(e){const l=plTxs(e).filter(t=>t.type==='expense').reduce((a,t)=>a+t.amount,0);return Math.max(l,plActItems(e))}
function plAside(e){const g=e.goal&&(S.goals||[]).find(x=>x.id===e.goal);return g?goalSaved(g):(+e.aside||0)}
function plDays(e){const n=plNext(e);return n?Math.round((pd(n)-pd(today()))/864e5):null}
function plMonthsLeft(e){const d=plDays(e);return d==null?0:Math.max(d/30.44,0)}
/* average money left over each month (income - expense) over the last 3 complete months */
function plSurplus(){const cm=curMonth();let tot=0,n=0;for(let k=1;k<=3;k++){const d=new Date(+cm.slice(0,4),+cm.slice(5,7)-1-k,1);const M=d.getFullYear()+'-'+pad(d.getMonth()+1);const L=monthTx(M);if(!L.length)continue;n++;tot+=L.reduce((a,t)=>a+(t.type==='income'?t.amount:t.type==='expense'?-t.amount:0),0)}return n?tot/n:null}
function plCash(){const b=bal();return visAcc('money').reduce((a,x)=>a+(b[x.id]||0),0)}
function plInfo(e){plRoll(e);const est=plEst(e),act=plAct(e),aside=plAside(e),d=plDays(e),ml=plMonthsLeft(e);const left=Math.max(0,est-act);const gap=Math.max(0,left-aside);const per=gap>0?(ml>=1?gap/ml:gap):0;
  const live=d!=null&&d<=0;const sur=plSurplus();let st='ok';if(gap>0){if(sur==null)st='unk';else if(per<=sur*0.6)st='ok';else if(per<=sur)st='tight';else st='short'}
  return{est,act,aside,left,gap,per,d,ml,live,st,next:plNext(e),sur}}
function plUpcoming(){return PLAN().list.filter(e=>!e.hidden&&plNext(e)).map(e=>({e,i:plInfo(e)})).sort((a,b)=>a.i.d-b.i.d)}
const PLST={ok:['On track','Theek chal raha','grn'],tight:['Tight','Thora mushkil','amb'],short:['Short','Kam par raha','red'],unk:['Add income to check','Check ke liye kamai daalein','mut']};
function plRing(d,max,cls){const p=Math.max(0,Math.min(1,d==null?0:1-d/max));const r=22,c=2*Math.PI*r;return `<svg class="plring ${cls||''}" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="${r}" class="bg"/><circle cx="27" cy="27" r="${r}" class="fg" stroke-dasharray="${(c*p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 27 27)"/></svg>`}
function plWhen(i){if(i.d==null)return '';if(i.live)return tr('Running now','Abhi chal raha he');if(i.d===0)return tr('Today','Aaj');if(i.d===1)return tr('Tomorrow','Kal');return tr(`in ${i.d} days`,`${i.d} din baqi`)}
function plCard(x){const{e,i}=x;const st=PLST[i.st];const p=i.est?Math.min(100,(i.act+i.aside)/i.est*100):0;
  return `<button class="card plcard" data-act="plopen" data-id="${esc(e.id)}"><div class="row"><span class="plic">${plRing(i.d,365)}<svg class="ic"><use href="#i-${esc(e.icon||'star')}"/></svg></span><span class="grow" style="min-width:0"><b class="mont">${esc(plName(e))}</b><div class="mut sm">${esc(dLong(i.next))} · ${esc(plWhen(i))}</div></span><span class="plst ${st[2]}">${esc(tr(st[0],st[1]))}</span></div>
   <div class="plnums"><div><span class="mut sm">${tr('Needed','Chahiye')}</span><b class="num">${fm(i.est)}</b></div><div><span class="mut sm">${tr('Set aside','Alag rakha')}</span><b class="num grn">${fm(i.aside)}</b></div><div><span class="mut sm">${tr('Gap','Kami')}</span><b class="num ${i.gap?'red':'grn'}">${fm(i.gap)}</b></div></div>
   <div class="prog" style="margin-top:10px"><i style="width:${p}%"></i></div>${i.gap&&!i.live?`<div class="sm" style="margin-top:6px">${tr(`Save ${fm(Math.ceil(i.per))} a month to be ready`,`Tayyar hone ke liye har mahine ${fm(Math.ceil(i.per))} bachayein`)}</div>`:''}</button>`}
function plSheet(){return{title:tr('Yearly events','Saal ke events'),wide:1,live:true,lang:1,html:()=>{const L=plUpcoming();const y12=L.filter(x=>x.i.d!=null&&x.i.d<=366);const need=y12.reduce((a,x)=>a+x.i.gap,0);const per=y12.reduce((a,x)=>a+x.i.per,0);const sur=plSurplus();const cash=plCash();
  const ok=sur!=null&&per<=sur;
  return `<div class="card plhero" style="margin-top:12px"><div class="row"><svg class="ic plhic"><use href="#i-target"/></svg><span class="grow"><b class="mont">${tr('Next 12 months','Agle 12 mahine')}</b><div class="mut sm">${tr(`${y12.length} events`,`${y12.length} events`)}</div></span></div>
   <div class="plnums"><div><span class="mut sm">${tr('Still needed','Abhi chahiye')}</span><b class="num">${fm(need)}</b></div><div><span class="mut sm">${tr('Your balance','Aap ka balance')}</span><b class="num">${fm(cash)}</b></div><div><span class="mut sm">${tr('Per month','Har mahine')}</span><b class="num">${fm(Math.ceil(per))}</b></div></div>
   <p class="sm" style="margin:10px 0 0">${need<=0?tr('Everything is covered. Well done.','Sab ka intezam ho gaya. Shabash.'):sur==null?tr('Add a few months of income and expenses to see if this is achievable.','Kuch mahine ki kamai aur kharcha daalein, phir pata chalega ke yeh mumkin he ya nahi.'):ok?tr(`Achievable: you save about ${fm(Math.round(sur))} a month.`,`Mumkin he: aap har mahine taqreeban ${fm(Math.round(sur))} bachate hain.`):tr(`Hard: you save about ${fm(Math.round(Math.max(0,sur)))} a month, so cut some items or start early.`,`Mushkil: aap har mahine taqreeban ${fm(Math.round(Math.max(0,sur)))} bachate hain, kuch cheezein kam karein ya jaldi shuru karein.`)}</p></div>
   ${L.length?`<div class="plgrid">${L.map(plCard).join('')}</div>`:`<div class="card empty">${tr('No events.','Koi event nahi.')}</div>`}
   <div class="btns"><button class="btn o s" data-act="pladd">${ic('plus')} ${tr('Add my own event','Apna event banayein')}</button></div>
   ${PLAN().list.some(e=>e.hidden)?`<div class="btns"><button class="btn o s" data-act="plshowall">${tr('Show hidden events','Chhupe events dikhayein')}</button></div>`:''}
   <p class="mut sm" style="margin-top:10px">${tr('Eid and Ramzan dates come from the Hijri calendar and can move a day or two with the moon.','Eid aur Ramzan ki tareekhen Hijri calendar se hain, chand ke hisaab se ek do din aage peeche ho sakti hain.')}</p>`}}}
function plOne(id){return{title:'',wide:1,live:true,lang:1,pl:id,html:()=>{const e=PLAN().list.find(x=>x.id===id);if(!e)return '';const i=plInfo(e);const st=PLST[i.st];const L=plTxs(e);
  return `<div class="card plhero" style="margin-top:12px"><div class="row"><span class="plic big">${plRing(i.d,365)}<svg class="ic"><use href="#i-${esc(e.icon||'star')}"/></svg></span><span class="grow"><b class="mont" style="font-size:18px">${esc(plName(e))}</b><div class="mut sm">${esc(dLong(i.next))} · ${esc(plWhen(i))}</div></span><span class="plst ${st[2]}">${esc(tr(st[0],st[1]))}</span></div>
   <div class="plnums"><div><span class="mut sm">${tr('Estimate','Andaza')}</span><b class="num">${fm(i.est)}</b></div><div><span class="mut sm">${tr('Spent','Kharch hua')}</span><b class="num">${fm(i.act)}</b></div><div><span class="mut sm">${tr('Gap','Kami')}</span><b class="num ${i.gap?'red':'grn'}">${fm(i.gap)}</b></div></div>
   ${i.gap&&!i.live?`<p class="sm" style="margin:8px 0 0">${tr(`Save ${fm(Math.ceil(i.per))} a month for ${Math.max(1,Math.round(i.ml))} months.`,`${Math.max(1,Math.round(i.ml))} mahine tak har mahine ${fm(Math.ceil(i.per))} bachayein.`)}</p>`:''}</div>
   <div class="sec" style="margin-top:14px"><h2>${tr('Items','Cheezein')}</h2></div><div class="card" style="margin-top:8px">
   <div class="plit hd mut sm"><span class="grow">${tr('Item','Cheez')}</span><span>${tr('Estimate','Andaza')}</span><span>${tr('Actual','Asal')}</span><span></span></div>
   ${e.items.map(it=>`<div class="plit"><input class="inp grow" value="${esc(plItemName(e,it))}" data-chg="plit" data-id="${esc(e.id)}" data-i="${esc(it.id)}" data-k="n" aria-label="${esc(tr('Item name','Cheez ka naam'))}"><input class="inp num" inputmode="decimal" value="${it.est||''}" placeholder="0" data-chg="plit" data-id="${esc(e.id)}" data-i="${esc(it.id)}" data-k="est" aria-label="${esc(tr('Estimate','Andaza'))}"><input class="inp num" inputmode="decimal" value="${it.act||''}" placeholder="0" data-chg="plit" data-id="${esc(e.id)}" data-i="${esc(it.id)}" data-k="act" aria-label="${esc(tr('Actual','Asal'))}"><button class="icb mut" data-act="plitdel" data-id="${esc(e.id)}" data-i="${esc(it.id)}" aria-label="${esc(tr('Remove','Hatayein'))}">${ic('x')}</button></div>`).join('')}
   <button class="btn o s" data-act="plitadd" data-id="${esc(e.id)}" style="margin-top:8px">${ic('plus')} ${tr('Add item','Cheez add karein')}</button></div>
   <div class="sec" style="margin-top:14px"><h2>${tr('Money for it','Is ke liye paise')}</h2></div><div class="card" style="margin-top:8px">
   ${e.goal&&(S.goals||[]).some(g=>g.id===e.goal)?`<div class="row"><span class="grow">${tr('Saving goal','Saving goal')}: <b>${esc((S.goals.find(g=>g.id===e.goal)||{}).name||'')}</b></span><b class="num grn">${fm(i.aside)}</b></div>`
     :`<label class="field" style="margin:0"><span>${tr('Already set aside','Pehle se alag rakha')}</span><input class="inp" inputmode="decimal" value="${e.aside||''}" placeholder="0" data-chg="plaside" data-id="${esc(e.id)}"></label><button class="btn o s" data-act="plgoal" data-id="${esc(e.id)}" style="margin-top:8px">${ic('target')} ${tr('Make it a saving goal','Saving goal bana dein')}</button>`}
   <div class="row" style="margin-top:10px"><span class="grow mut sm">${tr('Entries linked to this event','Is event se jurri entries')}: ${L.length}</span><button class="btn o s" data-act="plhist" data-id="${esc(e.id)}" style="width:auto">${tr('Link entries','Entries jorein')}</button></div></div>
   ${(e.hist||[]).length?`<div class="sec" style="margin-top:14px"><h2>${tr('Past years','Pichle saal')}</h2></div><div class="card" style="margin-top:8px">${e.hist.slice().reverse().map(h=>`<div class="row sm" style="padding:4px 0"><span class="grow">${h.yr}</span><span class="mut">${tr('estimate','andaza')} ${fm(h.est)}</span>&nbsp;·&nbsp;<b class="num">${fm(h.act)}</b></div>`).join('')}</div>`:''}
   <div class="btns"><button class="btn o s" data-act="plhide" data-id="${esc(e.id)}">${e.key==='custom'?tr('Delete event','Event delete karein'):tr('Hide this event','Yeh event chhupayein')}</button></div>`},
  get titleL(){const e=PLAN().list.find(x=>x.id===id);return e?plName(e):''}}}
/* the event's link to S.events (so entries can be tagged from the entry screen) */
function plEvId(e){let ev=e.ev&&(S.events||[]).find(x=>x.id===e.ev);const nm=plName(e)+' '+(e.date?plNext(e).slice(0,4):(plHy(e)||''));if(!ev){ev={id:uid(),name:nm.trim(),start:plNext(e)};S.events.push(ev);e.ev=ev.id}else if(ev.start!==plNext(e)){ev.name=nm.trim();ev.start=plNext(e)}return ev.id}
function plHomeCard(){try{const x=plUpcoming().find(x=>x.i.d!=null&&x.i.d<=60);if(!x)return '';const{e,i}=x;
  return `<button class="card plmini" data-act="plopen" data-id="${esc(e.id)}"><span class="plic">${plRing(i.d,60)}<svg class="ic"><use href="#i-${esc(e.icon||'star')}"/></svg></span><span class="grow" style="min-width:0"><b>${esc(plName(e))} · ${esc(plWhen(i))}</b><div class="mut sm">${i.gap?tr(`${fm(i.gap)} still needed`,`${fm(i.gap)} abhi chahiye`):tr('All set','Sab tayyar')}</div></span><svg class="ic mut"><use href="#i-next"/></svg></button>`}catch(e){return ''}}
Object.assign(ACT,{
 planner:()=>{PLAN();openSheet(plSheet());tipCtx('planner')},
 plopen:b=>{PLAN();const sh=plOne(b.dataset.id);sh.title=sh.titleL;openSheet(sh)},
 plitadd:b=>{const e=PLAN().list.find(x=>x.id===b.dataset.id);if(!e)return;e.items.push({id:'u'+uid(),n:tr('New item','Nayi cheez'),est:0,act:0});save();refreshSheet()},
 plitdel:b=>{const e=PLAN().list.find(x=>x.id===b.dataset.id);if(!e)return;e.items=e.items.filter(i=>i.id!==b.dataset.i);save();refreshSheet()},
 plgoal:b=>{const e=PLAN().list.find(x=>x.id===b.dataset.id);if(!e)return;const i=plInfo(e);const g={id:uid(),name:plName(e),icon:'gift',target:Math.max(1,i.est-i.act),date:i.next,acc:'',saved:+e.aside||0,plan:e.id};S.goals.push(g);e.goal=g.id;save();refreshSheet();toast(tr('Saving goal made','Saving goal ban gaya'))},
 plhist:b=>{const e=PLAN().list.find(x=>x.id===b.dataset.id);if(!e)return;plEvId(e);save();toast(tr('When you add an entry, pick this event in its details.','Entry daalte waqt us ki details mein yeh event chunein.'));closeAll();ACT.hist({dataset:{event:e.ev}})},
 plhide:async b=>{const e=PLAN().list.find(x=>x.id===b.dataset.id);if(!e)return;if(e.key==='custom'){if(!(await confirmDlg(tr('Delete event?','Event delete karein?'),'')))return;S.plan.list=S.plan.list.filter(x=>x!==e)}else e.hidden=true;save();closeAll();ACT.planner()},
 plshowall:()=>{PLAN().list.forEach(e=>e.hidden=false);save();refreshSheet()},
 pladd:async()=>{const v=await dlg({title:tr('New yearly event','Naya saalana event'),body:`<input class="inp" name="n" placeholder="${esc(tr('Name (e.g. School fees, Wedding)','Naam (jaise School fees, Shaadi)'))}" style="margin-top:12px" required><input class="inp" type="date" name="d" style="margin-top:10px" value="${addDays(today(),30)}"><input class="inp" name="a" inputmode="decimal" placeholder="${esc(tr('Estimated cost','Andazan kharcha'))}" style="margin-top:10px">`,ok:tr('Create','Banayein')});
  if(!v||!v.n.trim())return;const e={id:'pl_'+uid(),key:'custom',name:v.n.trim(),icon:'star',date:v.d||today(),days:1,items:[{id:'u'+uid(),n:v.n.trim(),est:calc(v.a)||0,act:0}],aside:0,goal:'',hidden:false,yr:0,hist:[]};PLAN().list.push(e);save();refreshSheet();ACT.plopen({dataset:{id:e.id}})}});
Object.assign(CHG,{
 plit:el=>{const e=PLAN().list.find(x=>x.id===el.dataset.id);const it=e&&e.items.find(i=>i.id===el.dataset.i);if(!it)return;const k=el.dataset.k;if(k==='n'){const v=el.value.trim();if(v)it.n=v}else it[k]=calc(el.value)||0;save();refreshSheet()},
 plaside:el=>{const e=PLAN().list.find(x=>x.id===el.dataset.id);if(!e)return;e.aside=calc(el.value)||0;save();refreshSheet()}});

/* ---------- Jeb AI: questions and changes about the yearly events ---------- */
const PLWORD=[[/ (ramzan|ramazan|ramadan|ramzaan|roz[ae]y?) /,'ramzan'],[/ (bakra ?eid|bakri ?eid|eid ul adha|eid ul azha|eid al adha|eid ?ul ?zuha|qurbani|qurbaani) /,'eida'],[/ (eid ul fitr|eid al fitr|meethi eid|choti eid|eid) /,'eidf']];
function plFind(q){for(const[re,k]of PLWORD)if(re.test(q))return PLAN().list.find(e=>e.key===k);const c=PLAN().list.filter(e=>e.key==='custom'&&q.includes(' '+String(e.name).toLowerCase()+' '));return c[0]||null}
function chPlanner(q){const plan=/ (planner|saal ke events|yearly events|annual) /.test(q);const e=plan?null:plFind(q);if(!plan&&!e)return null;
  const amt=(q.match(/ (\d[\d,]*(?:\.\d+)?) ?(k|hazar|hazaar|thousand)? /)||[]);const num=amt[1]?+amt[1].replace(/,/g,'')*(amt[2]?1000:1):0;
  const setV=/ (kar do|kardo|krdo|kar dein|rakh do|rakho|set|add|daal do|dal do|daalo|likh do|change|badal|badlo|update|banao|bana do|hata do|hatao|remove|delete) /.test(q);
  const askV=/ (kitn[aei]|chahiye|chahye|chaiye|chahiay|need|lagega|lagenge|lag[ae]ga|plan|tayyari|tayari|ready|kab|kitne din|bachana|bachaun|bachat|save|mumkin|achievable|possible|hoga|ho jayega|gap|kami|estimate|andaza) /.test(q);
  if(e&&setV){const rm=/ (hata do|hatao|remove|delete) /.test(q);const words=q.replace(/ \d[\d,]*(\.\d+)? ?(k|hazar|hazaar|thousand)? /g,' ').split(/\s+/).filter(w=>w.length>2&&!/^(ramzan|ramazan|ramadan|eid|bakra|bakri|ul|fitr|adha|azha|meethi|choti|ki|ka|ke|mein|me|main|kar|do|dein|kardo|krdo|set|add|daal|dal|daalo|likh|change|badal|badlo|update|rakh|rakho|wala|wali|hata|hatao|remove|delete|liye|lye|par|pe|ko|aur|bhi|banao|bana|the|for|to|item|cheez|budget|estimate|andaza)$/.test(w));
    const it=e.items.find(i=>{const n=' '+plItemName(e,i).toLowerCase()+' ';return words.some(w=>n.includes(w.slice(0,Math.max(4,w.length-1))))});
    if(rm){if(!it)return `${plName(e)} mein yeh cheez nahi mili. Planner khol kar dekhein.`;e.items=e.items.filter(i=>i!==it);save();refreshSheet();return `${plName(e)} se "${plItemName(e,it)}" hata diya. Ab andaza ${chMoney(plEst(e))}.`}
    if(!num)return null;
    if(it){it.est=num;save();refreshSheet();return `${plName(e)}: "${plItemName(e,it)}" ka andaza ${chMoney(num)} kar diya. Kul andaza ab ${chMoney(plEst(e))}.`}
    const nm=words.join(' ').trim();if(!nm)return null;const n=nm.charAt(0).toUpperCase()+nm.slice(1);e.items.push({id:'u'+uid(),n,est:num,act:0});save();refreshSheet();return `${plName(e)} mein "${n}" ${chMoney(num)} add kar diya. Kul andaza ab ${chMoney(plEst(e))}.`}
  if(!askV&&!plan)return null;
  if(/ (hua|hue|hui|huwe|kiya|kia|tha|thi|thay|pichl[ei]|last|guzr[ai]|spent|spend|kharch hua) /.test(q)&&!/ (chahiye|chahye|chaiye|need|plan|tayyari|tayari|lagega|lagenge|bachana|bachat|kab|mumkin|achievable|gap|kami|andaza|estimate) /.test(q))return null;
  setTimeout(()=>{try{if(!SH.some(s=>s.pl||s.title===tr('Yearly events','Saal ke events')))ACT[e?'plopen':'planner'](e?{dataset:{id:e.id}}:undefined)}catch(x){}},700);
  if(e){const i=plInfo(e);let s=`${plName(e)} ${dLong(i.next)} ko he (${plWhen(i).toLowerCase()}). Andaza ${chMoney(i.est)}`+(i.act?`, kharch ho chuka ${chMoney(i.act)}`:'')+(i.aside?`, alag rakha ${chMoney(i.aside)}`:'')+'.';
    s+=i.gap?`\nAbhi ${chMoney(i.gap)} chahiye`+(i.live?'.':`: har mahine ${chMoney(Math.ceil(i.per))} bachayein.`):'\nIs ka intezam ho chuka he.';
    if(i.sur!=null&&i.gap&&!i.live)s+=i.per<=i.sur?` Aap har mahine taqreeban ${chMoney(Math.round(i.sur))} bachate hain, to yeh mumkin he.`:` Aap har mahine taqreeban ${chMoney(Math.round(Math.max(0,i.sur)))} bachate hain, to yeh mushkil he.`;
    s+='\n'+e.items.slice(0,8).map(it=>`• ${plItemName(e,it)}: ${chMoney(+it.est||0)}`).join('\n');return s}
  const L=plUpcoming().filter(x=>x.i.d!=null&&x.i.d<=366);return 'Agle 12 mahine ke events:\n'+L.map(x=>`• ${plName(x.e)} (${dLong(x.i.next)}): andaza ${chMoney(x.i.est)}, kami ${chMoney(x.i.gap)}`).join('\n')+`\nKul kami ${chMoney(L.reduce((a,x)=>a+x.i.gap,0))}.`}
