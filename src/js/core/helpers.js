/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,(b||1)-1,c||1)};
const today=()=>ymd(new Date());
const addDays=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAY=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const ic=(n,cls='')=>`<svg class="ic ${cls}"><use href="#i-${esc(n)}"/></svg>`;
const curMonth=()=>today().slice(0,7);
const monthEnd=M=>{const[y,m]=M.split('-').map(Number);return ymd(new Date(y,m,0))};
const monthLabel=M=>{const[y,m]=M.split('-').map(Number);return MON[m-1]+' '+y};
const shiftMonth=(M,n)=>{const[y,m]=M.split('-').map(Number);const d=new Date(y,m-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const dLabel=s=>{const d=pd(s);return d.getDate()+' '+MON[d.getMonth()]+', '+DAY[d.getDay()]};
const dLong=s=>{const d=pd(s);return pad(d.getDate())+' '+MON[d.getMonth()]+' '+d.getFullYear()};

/* safe arithmetic for the amount box: 1200+350, 3*500 */
function calc(str){
  const s=String(str||'').replace(/[,\s]/g,'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  if(!s)return 0; if(!/^[\d+\-*/.()]+$/.test(s))return NaN;
  let i=0;const peek=()=>s[i];
  const num=()=>{if(peek()==='('){i++;const v=expr();i++;return v}if(peek()==='-'){i++;return -num()}const m=s.slice(i).match(/^\d*\.?\d+/);if(!m)throw 0;i+=m[0].length;return +m[0]};
  const term=()=>{let v=num();while(peek()==='*'||peek()==='/'){const o=s[i++];const r=num();v=o==='*'?v*r:v/r}return v};
  const expr=()=>{let v=term();while(peek()==='+'||peek()==='-'){const o=s[i++];const r=term();v=o==='+'?v+r:v-r}return v};
  try{const v=expr();return i===s.length&&isFinite(v)?v:NaN}catch(e){return NaN}
}

