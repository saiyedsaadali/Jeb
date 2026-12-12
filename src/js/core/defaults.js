/* ---------- defaults ---------- */
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||uid();
const mk=([name,icon,color,ur,g])=>({id:slug(name),name:LANG==='ur'&&ur?ur:name,en:name,icon,color,...(g?{g}:{})});
const EXP=[['Food & Drink','food','#e07a5f','Khana Peena','food'],['Groceries','cart','#4caf7a','Rashan / Sauda','food'],['Vegetables & Fruit','food','#7cb342','Sabzi aur Phal','food'],['Meat','food','#c0504d','Gosht','food'],['Milk','milk','#90a4ae','Doodh','food'],
  ['Bills & Utilities','receipt','#5b8def','Bills (Bijli, Gas, Pani)','home'],['Rent','house','#26a69a','Ghar ka Kiraya','home'],['Mobile & Internet','phone','#3f6fd8','Mobile aur Internet','home'],['Household Items','house','#8d6e63','Ghar ka Saman','home'],
  ['Fuel & Maintenance','fuel','#8d6e63','Petrol aur Gari','trans'],['Transport','car','#546e7a','Sawari (Rickshaw, Careem)','trans'],['Travel','plane','#29b6f6','Safar','trans'],
  ['Medical','med','#d64545','Ilaj aur Dawai','health'],['Education','book','#7e57c2','Taleem aur Fees','health'],
  ['Personal','user','#e23d63','Zaati','shop'],['Shopping','bag','#8fb8b3','Shopping (Kapre waghera)','shop'],['Entertainment','film','#f59f4c','Tafreeh','shop'],
  ['Family','heart','#ec407a','Ghar Walay','give'],['Gifts','gift','#ab47bc','Tohfe','give'],['Charity','heart','#66bb6a','Sadqa aur Khairat','give'],['Other','other','#9e9e9e','Deegar','other']];
const INC=[['Salary','brief','#ff8a65','Tankhwah','work'],['Business Income','brief','#26a69a','Karobar ki Kamai','work'],['Commission','coins','#f9a825','Commission','work'],['Allowance','wallet','#5c6bc0','Allowance','work'],['Pension','coins','#8d6e63','Pension','work'],
  ['Investment','trend','#4a3f7a','Sarmaya Kari','inv'],['Profit','trend','#43a047','Munafa','inv'],['Rental Income','house','#00897b','Kiraye ki Kamai','inv'],['Gift Received','gift','#ec407a','Tohfa Mila','other'],['Other Income','other','#e91ee0','Deegar Kamai','other']];
const DEFACC=[['cash','Cash','Cash','cash'],['bank','Bank','Bank','bank'],['mwallet','JazzCash / Easypaisa','JazzCash / Easypaisa','cash']];
const freshAccs=()=>DEFACC.map(([id,en,ur,kind])=>({id,name:LANG==='ur'?ur:en,kind,opening:0}));
/* a new user (no entries yet) gets default names in the chosen language; names the user changed stay */
function locDefaults(st){if(!st||!st.cats||(st.txs&&st.txs.length)||(st.inv&&st.inv.trades&&st.inv.trades.length))return false;let ch=false;
  for(const [type,L] of [['expense',EXP],['income',INC]])for(const r of L){const c=(st.cats[type]||[]).find(x=>x.id===slug(r[0]));if(!c)continue;const want=LANG==='ur'?r[3]:r[0];if((c.name===r[0]||c.name===r[3])&&c.name!==want){c.name=want;ch=true}if(!c.en){c.en=r[0];ch=true}if(!c.g&&r[4]){c.g=r[4];ch=true}}
  return ch}
const BANKS=['Allied Bank','Askari Bank','Bank Al-Habib','Bank Alfalah','BankIslami','Dubai Islamic Bank','Faysal Bank','Habib Bank Limited','Habib Metropolitan Bank','JS Bank','MCB Bank','Meezan Bank','National Bank of Pakistan','Samba Bank','Soneri Bank','Standard Chartered Bank','United Bank Limited','Easypaisa','JazzCash','SadaPay','NayaPay','Other Bank'];
const BCOL=['#5a2a82','#e8792b','#0b7a4b','#c8102e','#1f4e9c','#0e8a5f','#b5121b','#007a6e','#2e6f40','#f2a900','#1d4f91','#6a1b9a'];
const SUBL={lend:'Gave',borrow:'Took',pay:'Repaid',receive:'Got back'};
const fresh=()=>({inv:{trades:[],prices:{}},v:1,rev:0,profile:{name:''},settings:{cur:'PKR',dec:0,pin:''},accounts:freshAccs(),cats:{expense:EXP.map(mk),income:INC.map(mk)},txs:[],rec:[],goals:[],budgets:{},events:[]});

