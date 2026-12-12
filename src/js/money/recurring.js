/* ---------- recurring ---------- */
function adv(s,f){const d=pd(s);if(f==='daily')d.setDate(d.getDate()+1);else if(f==='weekly')d.setDate(d.getDate()+7);else if(f==='monthly')d.setMonth(d.getMonth()+1);else d.setFullYear(d.getFullYear()+1);return ymd(d)}
function runRecurring(){let ch=false;const t0=today();
  for(const r of S.rec||[]){let guard=0;while(r.next<=t0&&guard++<400){S.txs.push({...r.tpl,id:uid(),date:r.next,recId:r.id,created:Date.now()});r.next=adv(r.next,r.freq);ch=true}}
  if(ch)save()}

