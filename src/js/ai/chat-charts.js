/* chat charts + comparisons (built here from app data, free) */
const CHALL=/ (sab|saara|sara|sare|saare|all|shuru|poora|pura|puri|poori|total history|ab tak) /;
const chFirst=()=>S.txs.reduce((a,t)=>(!a||t.date<a)?t.date:a,'').slice(0,7);
const chK=v=>{const a=Math.abs(v);return (v<0?'-':'')+(a>=1e6?(a/1e6).toFixed(a>=1e7?0:1)+'M':a>=1e3?(a/1e3).toFixed(a>=1e5?0:a>=1e4?0:1)+'k':Math.round(a))};
let CHLASTC=null,CHXH='';
const chMonths=(n,inclCur)=>{const cm=curMonth(),out=[];for(let k=inclCur?0:1;out.length<n;k++){const d=new Date(+cm.slice(0,4),+cm.slice(5,7)-1-k,1);out.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'))}return out.reverse()};
const CHKW={fuel:/ (petrol|diesel|fuel|cng|gari) /,bills:/ (bijli|bill|bills) /,food:/ (khana|khane|chai|food|nashta) /,groceries:/ (sabzi|ration|grocery|groceries|doodh) /,mobile:/ (mobile|internet|load) /,rent:/ (kiraya|kiraye|rent) /,medical:/ (dawai|doctor|medical) /,education:/ (school|fees|tuition) /,transport:/ (careem|uber|rickshaw|transport) /,shopping:/ (shopping|kapre|clothes) /};
const chCats=(q,T)=>catMatch(q,T);
const chSum=(L,T,ids)=>L.filter(t=>t.type===T&&(!ids||ids.has(t.cat))).reduce((a,t)=>a+t.amount,0);
const chMonIn=q=>{const names=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];const cm=curMonth(),y=+cm.slice(0,4),mo=+cm.slice(5,7);const out=[];const re=/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b(?: (20\d\d))?/g;let m;while((m=re.exec(q))){const i=names.indexOf(m[1]);let yy=m[2]?+m[2]:(i+1>mo?y-1:y);out.push(yy+'-'+String(i+1).padStart(2,'0'))}return out};
function chVisual(q){const chart=/ (chart|graph|graf|grafh|bar) /.test(q),cmp=/ (compare|comparison|muqabla|mukabla|vs|versus|banam|farq|fark) /.test(q);if(!chart&&!cmp)return null;
  const T=/ (kamai|income|salary|aamdani)/.test(q)&&!/ (kharch|expense)/.test(q)?'income':'expense';const both=/ (kamai|income)/.test(q)&&/ (kharch|expense)/.test(q);
  const cs=chCats(q,T),ids=cs.length?new Set(cs.map(c=>c.id)):null,what=cs.length?cs.map(c=>c.name).join(', '):(T==='income'?'Kamai':'Kharcha');
  const yr=/ (saal|year|sal) /.test(q);
  if(cmp){let A,B,la,lb,PM='';
    if(yr){const y=+curMonth().slice(0,4);const ys=(q.match(/20\d\d/g)||[]).map(Number);const y2=ys[1]||ys[0]&&ys[0]-1||y-1,y1=ys[1]?ys[0]:ys[0]||y;A=S.txs.filter(t=>t.date.startsWith(y2+''));B=S.txs.filter(t=>t.date.startsWith(y1+''));la=String(y2);lb=String(y1)+(y1===y?' (ab tak)':'')}
    else{const ms=chMonIn(q);let m1,m2;if(ms.length>=2){m1=ms[0];m2=ms[1]}else if(ms.length===1){m2=ms[0];const d=new Date(+m2.slice(0,4),+m2.slice(5,7)-2,1);m1=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}else{m2=curMonth();m1=chMonths(1)[0]}
      if(m1>m2)[m1,m2]=[m2,m1];A=monthTx(m1);B=monthTx(m2);la=monthLabel(m1);lb=monthLabel(m2)+(m2===curMonth()?tr(' (so far)',' (ab tak)'):'');PM=m2}
    const by=L=>{const o={};for(const t of L)if(t.type===T&&(!ids||ids.has(t.cat)))o[t.cat]=(o[t.cat]||0)+t.amount;return o};const a=by(A),b=by(B);const keys=[...new Set([...Object.keys(a),...Object.keys(b)])].sort((x,y)=>((b[y]||0)+(a[y]||0))-((b[x]||0)+(a[x]||0)));
    const ta=Object.values(a).reduce((s,v)=>s+v,0),tb=Object.values(b).reduce((s,v)=>s+v,0);if(!keys.length)return{t:`${la} aur ${lb} mein ${what.toLowerCase()} ka koi record nahi.`};
    const nm=k=>(cat(T,k)||{}).name||'Baqi';const top=keys.slice(0,8);const diff=v=>`<span style="color:var(${(T==='expense'?v>0:v<0)?'--red':'--grn'})">${v>0?'+':''}${esc(f0(v))}</span>`;
    const tbl=`<table class="tt"><thead><tr><th>${T==='income'?'Kamai':'Category'}</th><th class="r">${esc(la)}</th><th class="r">${esc(lb)}</th><th class="r">Farq</th></tr></thead><tbody>${keys.map(k=>`<tr><td>${esc(nm(k))}</td><td class="r num">${esc(f0(a[k]||0))}</td><td class="r num">${esc(f0(b[k]||0))}</td><td class="r num">${diff((b[k]||0)-(a[k]||0))}</td></tr>`).join('')}<tr><td><b>Kul</b></td><td class="r num"><b>${esc(f0(ta))}</b></td><td class="r num"><b>${esc(f0(tb))}</b></td><td class="r num"><b>${diff(tb-ta)}</b></td></tr></tbody></table>`;
    const pct=ta?Math.round((tb-ta)/ta*100):0;
    return{t:`${what}: ${la} ${chMoney(ta)}, ${lb} ${chMoney(tb)}. `+(PM&&PM===curMonth()?'\n'+jaSoFarTxt('month',T,ids):ta?`${lb} mein ${Math.abs(pct)}% ${tb>=ta?'zyada':'kam'}.`:''),html:chChart(top.map(k=>nm(k).split(/[ &]/)[0]),[{name:la,vals:top.map(k=>a[k]||0)},{name:lb,vals:top.map(k=>b[k]||0)}])+`<div class="chx">${tbl}</div>`}}
  const nm2=q.match(/ (\d{1,2}) ?(mah[iy]n[ey]?|months?|mhine) /);const all=CHALL.test(q)||!nm2&&!yr;
  if(all){const f=chFirst();if(f){const ms=[];let [y,m]=f.split('-').map(Number);const cm=curMonth();while(true){const M=y+'-'+String(m).padStart(2,'0');ms.push(M);if(M>=cm)break;m++;if(m>12){m=1;y++}}
    const grp=ms.length>24;const keys=grp?[...new Set(ms.map(M=>M.slice(0,4)))]:ms;const sel=k=>S.txs.filter(t=>t.date.startsWith(k));const lab=k=>grp?k:MON[+k.slice(5)-1]+(ms.length>12?"'"+k.slice(2,4):'');
    if(both)return{t:`Shuru (${monthLabel(ms[0])}) se ab tak: kamai aur kharcha${grp?', saal ke hisaab se':''}.`,html:chChart(keys.map(lab),[{name:'Kamai',vals:keys.map(k=>chSum(sel(k),'income',null))},{name:'Kharcha',vals:keys.map(k=>chSum(sel(k),'expense',null))}])};
    const vals=keys.map(k=>chSum(sel(k),T,ids));const tot=vals.reduce((a,v)=>a+v,0);
    return{t:`${what}, shuru (${monthLabel(ms[0])}) se ab tak, ${ms.length} mahine. Kul ${chMoney(tot)}, average ${chMoney(tot/ms.length)} har mahine.`,html:chChart(keys.map(lab),[{name:what,vals}])}}}
  const n=yr?12:Math.min(36,nm2?+nm2[1]:6);const ms=chMonths(n,true);
  if(both){const inc=ms.map(M=>chSum(monthTx(M),'income',null)),ex=ms.map(M=>chSum(monthTx(M),'expense',null));return{t:`Pichle ${n} mahine: kamai aur kharcha.`,html:chChart(ms.map(M=>MON[+M.slice(5)-1]),[{name:'Kamai',vals:inc},{name:'Kharcha',vals:ex}])}}
  const vals=ms.map(M=>chSum(monthTx(M),T,ids));const tot=vals.reduce((a,v)=>a+v,0);
  return{t:`${what}, pichle ${n} mahine (${monthLabel(ms[0])} se ${monthLabel(ms[n-1])}). Kul ${chMoney(tot)}, average ${chMoney(tot/n)}.`,html:chChart(ms.map(M=>MON[+M.slice(5)-1]),[{name:what,vals}])}}
