/* Fixed test data: an existing user (English category names from the old app, no groups set), Jun–Dec 2026. */
const C={grocery:'Grocery',food:'Food & Drink',milk:'Milk',veg:'vegetables',meat:'meat',bills:'Bills & Utilities',fuel:'Fuel & Maintenance',other:'Other'};
const FOOD=['grocery','food','milk','veg','meat'];
const MONTHS=['2026-06','2026-07','2026-08','2026-09','2026-10','2026-11','2026-12'];
function rows(){const out=[];MONTHS.forEach((M,i)=>{const k=i+1;
  const add=(c,d,a)=>out.push({c,d:M+'-'+d,a});
  add('grocery','03',20000+k*1000);add('grocery','18',5000+k*100);add('food','05',3000+k*250);add('milk','01',4000+k*10);
  if(i%2===0)add('veg','10',2500+k*50);if(i!==3)add('meat','12',6000+k*30);
  add('bills','06',9000+k*400);add('fuel','04',7000+k*200);add('other','07',1500)});return out}
function state(){let n=0;const id=()=>'t'+(++n);
  const txs=rows().map(r=>({id:id(),date:r.d,time:'10:00:00',type:'expense',amount:r.a,cat:r.c,acc:'cash',note:'',created:n}));
  MONTHS.forEach(M=>txs.push({id:id(),date:M+'-01',time:'09:00:00',type:'income',amount:150000,cat:'salary',acc:'mcb',note:'',created:++n}));
  txs.push({id:id(),date:'2026-12-05',time:'11:00:00',type:'person',amount:2000,acc:'cash',person:'ali',sub:'lend',note:'',created:++n});
  return{v:1,rev:1,profile:{name:'Test'},settings:{cur:'PKR',dec:0,pin:''},
    accounts:[{id:'cash',name:'Cash',kind:'cash',opening:500000},{id:'mcb',name:'MCB Bank',kind:'bank',opening:100000},{id:'ali',name:'Ali',kind:'person',opening:0}],
    cats:{expense:Object.entries(C).map(([id,name])=>({id,name,icon:'other',color:'#888'})),income:[{id:'salary',name:'Salary',icon:'brief',color:'#f80'}]},
    txs,rec:[],goals:[],budgets:{},events:[],
    inv:{trades:[{id:'i1',type:'buy',date:'2026-11-01',sym:'MEBL',qty:100,rate:250,amount:25000,charges:50,tax:0},{id:'i2',type:'sell',date:'2026-12-01',sym:'MEBL',qty:50,rate:300,amount:15000,charges:30,tax:0}],prices:{MEBL:310}},
    gold:{rate24:397500,tolaG:11.66,at:'2026-12-05',items:[{id:'g1',k:22,name:'Ring',g:5}],rates:{}},
    plots:[{id:'p1',name:'DHA plot',place:'Lahore',size:'5 marla',total:3000000,advance:500000,advDate:'2026-01-01',n:24,inst:100000,every:1,start:'2026-02',day:10,extra:[],pays:[]}]}}
function sums(){const R=rows();const s=(f)=>R.filter(f).reduce((a,r)=>a+r.a,0);const inM=(r,ms)=>ms.includes(r.d.slice(0,7));const six=MONTHS.slice(0,6);
  return{food6:s(r=>FOOD.includes(r.c)&&inM(r,six)),cat6:{grocery:s(r=>r.c==='grocery'&&inM(r,six))},
    foodDec:s(r=>FOOD.includes(r.c)&&r.d.startsWith('2026-12')),foodNov:s(r=>FOOD.includes(r.c)&&r.d.startsWith('2026-11')),
    billsDec:s(r=>r.c==='bills'&&r.d.startsWith('2026-12')),fuelDec:s(r=>r.c==='fuel'&&r.d.startsWith('2026-12')),
    expDec:s(r=>r.d.startsWith('2026-12')),expNov:s(r=>r.d.startsWith('2026-11')),exp3:s(r=>inM(r,['2026-09','2026-10','2026-11'])),incDec:150000,expYear:s(r=>r.d.startsWith('2026'))}}
/* Transfer-fix scenario (like saad's Rafay case, 2026-12-07): guessed transfers with wrong destinations. */
function fixState(){const st=state();
  st.accounts.push({id:'meezan',name:'Meezan Bank',kind:'bank',opening:300000},{id:'hmb',name:'HMB',kind:'bank',opening:500000},{id:'rafay',name:'Rafay Invested',kind:'cash',opening:0});
  const T=(id,date,acc,to,amount)=>({id,date,time:'12:00:00',type:'transfer',amount,acc,to,guess:true,note:'',created:900});
  st.txs.push(T('x1','2026-11-12','hmb','meezan',200000),T('x2','2025-04-05','meezan','rafay',50000),T('x3','2025-04-09','meezan','rafay',50000),
    T('x4','2026-01-23','meezan','rafay',40000),T('x5','2026-11-05','meezan','rafay',35000),T('x6','2026-11-17','meezan','rafay',25000),T('x7','2026-11-09','hmb','meezan',50000));
  return st}
/* saad 2026-12-07: "Other Expenses" + "Other Income" categories, Dec entries that belong to Nov */
function moveState(){const st=state();st.cats.expense.find(c=>c.id==='other').name='Other Expenses';st.cats.income.push({id:'oinc',name:'Other Income',icon:'other',color:'#888'});
  st.txs.push({id:'m1',date:'2026-12-02',time:'10:00:00',type:'expense',amount:800,cat:'other',acc:'cash',note:'',created:950},{id:'m2',date:'2026-12-03',time:'10:00:00',type:'income',amount:1000,cat:'oinc',acc:'cash',note:'',created:951});
  return st}
/* Committee + Rent basics (features from saad's own chat, synced 2026-12-07) */
function cmtRentState(){const st=state();
  st.cmts=[{id:'c1',name:'Office BC',amt:10000,every:1,start:'2026-10',day:5,members:[{id:'me',name:'Saad',me:true},{id:'b',name:'Bilal'},{id:'c',name:'Kamran'},{id:'d',name:'Danish'},{id:'e',name:'Ehsan'}],paid:{'0_me':true,'1_me':true,'0_b':true,'1_b':true,'0_c':true,'1_c':true,'0_d':true,'1_d':true,'0_e':true,'1_e':true},order:{'0':'b','1':'c','2':'me'},note:''}];
  st.rents=[{id:'r1',name:'Flat A',tenant:'Hamid',rent:40000,inc:10,incEvery:12,start:'2026-10',day:5,pays:[{id:'rp1',date:'2026-11-05',amt:80000}]}];
  return st}
module.exports={state,sums,fixState,moveState,cmtRentState};
