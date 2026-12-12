// deterministic sample ledger used by every test. today = 2026-12-11
function gen(){const tx=[];let n=0;const add=(type,amount,cat,date,extra={})=>tx.push({id:'t'+(++n),type,amount,acc:'bank',cat,date,time:'10:00',tags:[],desc:'',loc:'',event:'',created:1,...extra});
  const months=['2026-03','2026-04','2026-05','2026-06','2026-07','2026-08','2026-09','2026-10','2026-11','2026-12'];
  months.forEach((M,i)=>{
    add('income',150000,'salary',M+'-01');
    if(i%2===0)add('income',5000+i*100,'profit',M+'-15');
    add('expense',8000+i*100,'bills-utilities',M+'-03');
    add('expense',20000+i*1000,'groceries',M+'-05');
    if(M!=='2026-12'){add('expense',15000,'rent',M+'-07');add('expense',4000+i*500,'food-drink',M+'-18');add('expense',2500,'medical',M+'-25')}
    for(const d of ['02','09','16','23'])add('expense',3000,'fuel-maintenance',M+'-'+d);
    add('transfer',10000,'',M+'-04',{to:'cash'});
    add('person',7000,'',M+'-06',{sub:'lend',person:'ahmed'});
  });
  // November spikes in shopping
  add('expense',30000,'shopping','2026-11-12');
  // this week (Mon 2026-12-07 .. today 12-11) and last week (11-30 .. 12-06)
  add('expense',1200,'food-drink','2026-12-08');add('expense',800,'food-drink','2026-12-10');
  add('expense',2200,'food-drink','2026-12-01');
  return tx}
module.exports={gen,TODAY:'2026-12-11'};
