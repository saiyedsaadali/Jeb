/* ---------- category groups ---------- */
const CGRP={expense:[['food','Food & Groceries','Khana aur Rashan'],['home','Home & Bills','Ghar aur Bills'],['trans','Transport & Travel','Safar aur Sawari'],['health','Health & Education','Sehat aur Taleem'],['shop','Personal & Shopping','Zaati aur Shopping'],['give','Family & Giving','Ghar walay aur Sadqa'],['other','Other','Deegar']],
  income:[['work','Work income','Kaam ki kamai'],['inv','Investments & Rent','Sarmaya aur Kiraya'],['other','Other income','Deegar kamai']]};
/* words that mean a whole group, in English and Roman Urdu */
const GRPW={food:/ (grocery|groceries|grocry|grocary|grosry|grosery|grossery|grosri|grocer|ration|rashan|raashan|kiryana|kiriyana|karyana|sauda|food|foods|khana|khane|khaana|khaane|khanay|peena|peene|pina|pine|piney|pinay|eating|drink|drinks|sabzi|sabziyan|doodh|dudh|milk|gosht|meat|fruit|fruits|phal|chai|nashta|restaurant|biryani|lunch|dinner) /,
  home:/ (bill|bills|utility|utilities|utilites|bijli|electricity|gas|pani|water|ghar ka kharcha|ghar ke kharche|gharelu|household|home|house|kiraya|kiraye|rent|mobile|internet|wifi|ptcl|load|package) /,
  trans:/ (safar|travel|travelling|transport|sawari|sawaari|aana jana|ana jana|commute|gari|gaari|car|bike|petrol|diesel|fuel|cng|careem|uber|indrive|rickshaw|taxi|bus|parking|toll) /,
  health:/ (sehat|sehet|health|medical|ilaj|ilaaj|dawai|dawa|dawaai|medicine|doctor|hospital|clinic|taleem|taaleem|education|school|college|university|fees|fee|tuition|parhai|parhayi|kitab|kitaben|books) /,
  shop:/ (shopping|kapre|kapray|kapde|clothes|kapra|joote|jootay|shoes|personal|zaati|shauq|tafreeh|entertainment|movie|salon|parlour|cosmetics) /,
  give:/ (family|ghar wale|ghar walay|ghar walon|sadqa|sadqah|zakat|khairat|charity|donation|gift|gifts|tohfa|tohfe|eidi|salami|qurbani|shaadi|wedding) /,
  work:/ (salary|tankhwah|tankhah|naukri|job|business|karobar|commission|allowance|pension) /,
  inv:/ (investment|invest|sarmaya|profit|munafa|dividend|rental|kiraye ki kamai) /};
/* how to tell a category's group from its name (English or Roman Urdu) */
const GRPC=[['food',/food|drink|grocer|milk|doodh|dudh|meat|gosht|vegetable|sabzi|fruit|phal|aata|flour|rice|chawal|ghee|\boil\b|\bdal|masal|bakery|restaurant|khana|peena|rashan|ration|kiryana|karyana|sauda|snack|\btea\b|chai|nashta/i],
  ['home',/bill|utilit|electric|bijli|\bgas\b|water|pani|rent|kiraya(?! ki kamai)|house ?hold|ghar ka|ghar ki|home|mobile|internet|maid|naukar|servant|furniture|repair/i],
  ['trans',/fuel|petrol|transport|travel|safar|sawari|car\b|gari|bike|taxi|parking|toll|mainten/i],
  ['health',/medic|health|sehat|doctor|hospital|ilaj|dawai|pharma|clinic/i],
  ['health',/educat|taleem|school|fees|tuition|book|kitab|college|universit/i],
  ['shop',/personal|zaati|shop|cloth|kapr|shoe|joot|entertain|tafreeh|beauty|salon|cosmetic|hobby/i],
  ['give',/family|ghar walay|ghar wale|gift|tohf|charity|donat|sadq|zakat|khair|qurbani|wedding|shaadi|eid/i],
  ['work',/salary|tankh|business|karobar|commission|allowance|pension|bonus|wage|naukri/i],
  ['inv',/invest|sarmaya|profit|munafa|rental|kiraye ki|dividend/i]];
const cnm=c=>((c&&c.name||'')+' '+(c&&c.en||'')).toLowerCase();
function catGroup(c,type){const ids=(CGRP[type]||CGRP.expense).map(g=>g[0]);const cg=c.g==='edu'?'health':c.g;if(cg&&ids.includes(cg))return cg;const n=cnm(c);if(/^(other|deegar)/.test(n))return 'other';for(const [g,re] of GRPC)if(ids.includes(g)&&re.test(n))return g;return 'other'}
const grpName=(type,g)=>{const x=(CGRP[type]||[]).find(r=>r[0]===g);return x?tr(x[1],x[2]):g};
/* categories that a question is about: group words (grocery, khane peene, bills, safar…) + names + keywords */
const CATKW={fuel:/ (petrol|diesel|fuel|cng|gari|bike) /,bill:/ (bijli|bill|bills|gas bill|pani|electric|k-electric|wapda) /,food:/ (khana|khane|chai|nashta|restaurant|food|lunch|dinner|biryani) /,grocer:/ (sabzi|ration|rashan|grocery|groceries|doodh) /,mobile:/ (mobile|internet|load|package|ptcl|wifi) /,rent:/ (kiraya|kiraye|rent) /,medic:/ (dawai|dawa|doctor|medical|hospital) /,educat:/ (school|fees|fee|tuition|education) /,transport:/ (careem|uber|rickshaw|bus|transport|indrive) /,shop:/ (shopping|kapre|kapray|clothes) /};
const CATSTOP=/^(other|others|expense|expenses|expence|income|incomes|kharcha|kharche|kamai|total|month|monthly|current|spent|spend|items|item|general|misc|miscellaneous|deegar|baqi|mutafarriq|money|paise|cost|costs|daily|ka|ki|ke)$/;
function catMatch(q,T){const cs=S.cats[T]||[];const gs=Object.entries(GRPW).filter(([g,re])=>re.test(q)).map(([g])=>g);const qp=cPhrase(q);const qw=qp.trim().split(' ').filter(w=>w.length>=5);
  /* score: length of the category's whole name found in the question; 1 = found by group, word or keyword */
  const hit=[];for(const c of cs){let m=0,ph='';for(const x of [c.name,c.en]){const p=cPhrase(x);if(p.trim()&&qp.includes(p)&&p.length>m){m=p.length;ph=p}}
    const nm=cnm(c);if(!m&&(gs.includes(catGroup(c,T))||nm.split(/[ &\/()]+/).filter(x=>x.length>3&&!CATSTOP.test(x)).some(x=>q.includes(' '+x))||Object.entries(CATKW).some(([k,re])=>nm.includes(k)&&re.test(q))))m=1;
    if(!m){const nw=nm.split(/[^a-z]+/).filter(x=>x.length>=5&&!CATSTOP.test(x)).map(cStem);if(nw.some(x=>qw.some(w=>w[0]===x[0]&&lev(w,x)<=1)))m=1}
    if(m)hit.push({c,m,ph})}
  /* "other expenses" means the category Other Expenses, not also the shorter Other */
  const H=CHONLY.test(q)&&hit.some(h=>h.ph)?hit.filter(h=>h.ph):hit;
  return H.filter(h=>!(h.ph&&hit.some(o=>o!==h&&o.ph&&o.ph.length>h.ph.length&&o.ph.includes(h.ph)))).map(h=>h.c)}

