/* ---------- Jeb AI: understand typos and "sirf <category>" questions ---------- */
/* common misspellings in questions -> the word the routes look for */
const QFIX=[[/\b(expanses|expances|expences|expensis|expensess|expenes|expnses|expneses|exspenses|xpenses|expensees|expanses)\b/gi,'expenses'],
  [/\b(expanse|expence|expanc|expens|exspense|xpense)\b/gi,'expense'],
  [/\b(compensation|compansation|comparision|comparisan|comparisson|comparission|compairson|comprison|camparison|comparsion|comparisn|compersion|comparizon|comparition|compersation|comparesion|compareson)\b/gi,'comparison'],
  [/\b(compair|compere|campare|comapre|compar)\b/gi,'compare'],
  [/\b(summery|sumary|summry|samri|summari|sammary)\b/gi,'summary'],
  [/\b(catagory|catogery|categry|cetegory|categroy|catgory|ctegory|catagry|catigory|categori|katagory|kategory)\b/gi,'category'],
  [/\b(catagories|catogeries|categries|cetegories|catgories|catigories|kategories|catagorys|categorys)\b/gi,'categories'],
  [/\b(monthy|montly|monhtly|mothly|monthely|monthlly|mnthly)\b/gi,'monthly'],
  [/\b(avrage|averge|avarage|averag|everage)\b/gi,'average'],
  [/\b(breakdwon|brakedown|breakdon)\b/gi,'breakdown'],
  [/\b(grocries|grocerys|grocceries|grosries)\b/gi,'groceries']];
const QVOC=['comparison','expenses','expense','summary','category','categories','monthly','average','breakdown','groceries','quarterly'];
function chNorm(raw){let s=String(raw||'');if(/[؀-ۿ]/.test(s))return s;for(const [re,w] of QFIX)s=s.replace(re,w);
  return s.replace(/[a-z]{6,}/gi,w=>{const l=w.toLowerCase();if(QVOC.includes(l))return w;const v=QVOC.find(x=>x[0]===l[0]&&Math.abs(x.length-l.length)<=1&&lev(l,x)<=1);return v||w})}
/* phrase form used to compare a question with category names: lower case, & = and, simple plural/singular */
const cStem=w=>w.length>4?w.replace(/s$/,'').replace(/e$/,''):w;
const cPhrase=s=>' '+String(s||'').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(Boolean).map(cStem).join(' ')+' ';
/* "sirf/only <category>": keep the new category, take the rest of the last question (comparison, month wise, period) */
const CHONLY=/ (sirf|srf|sirif|serf|sirff|only|faqat|bas) /;
const CHSHAPE=/\b(compare|comparison|vs|muqabla|mukabla|month ?wise|mahine ?wise|monthwise|category ?wise|har category|summary|grid|table|pivot|chart|graph|weekly|hafte|hafton|quarter|quarterly|yearly|average|avg|ausat|breakdown|trend|detail|details)\b/g;
function chOnly(raw){if(!CH.lastQ)return raw;const q=' '+raw.toLowerCase().replace(/[?!.,]/g,' ')+' ';if(!CHONLY.test(q)||!chHasSubj(q))return raw;
  if((q.match(CHSHAPE)||[]).length||chPerTok(q))return raw;
  const shape=[...new Set(CH.lastQ.match(CHSHAPE)||[])],per=chPerTok(CH.lastQ);if(!shape.length&&!per)return raw;
  return [raw,...shape,per].filter(Boolean).join(' ')}
