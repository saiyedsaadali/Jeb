/* Broker contract notes (KTrade "PURCHASE / SALE CONFIRMATION" PDF from email). SST/FED and WHT/CVT are given once per note: split over its trades. */
let PDFP=null;
function loadPDF(){if(PDFP)return PDFP;const base='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/';
  PDFP=import(base+'pdf.min.mjs').then(m=>{m.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs';return m}).catch(e=>{PDFP=null;throw e});return PDFP}
async function pdfLines(buf){const pdf=await (await loadPDF()).getDocument({data:new Uint8Array(buf)}).promise;const out=[];
  for(let n=1;n<=pdf.numPages;n++){const tc=await (await pdf.getPage(n)).getTextContent();const rows=[];
    for(const it of tc.items){const s=String(it.str||'');if(!s.trim())continue;const y=it.transform[5],x=it.transform[4];let r=rows.find(r=>Math.abs(r.y-y)<2.5);if(!r)rows.push(r={y,its:[]});r.its.push({x,s})}
    rows.sort((a,b)=>b.y-a.y);for(const r of rows)out.push(r.its.sort((a,b)=>a.x-b.x).map(i=>i.s.trim()).join(' ').replace(/\s+/g,' ').trim())}
  return out}
const CNROW=/^([A-Z][A-Z0-9]{0,11})\s*-\s*.*?\s([\d,]+)\s+([\d,]*\.?\d+)\s+([\d,]*\.\d+)\s+([\d.]+)\s+([\d,]*\.?\d+)\s+([\d,]*\.\d+)\s+([\d,]*\.\d+)$/;
function parseContract(lines){const out=[];let note=null;
  const close=()=>{if(!note)return;const R=note.rows;if(R.length){const bt=R.reduce((x,r)=>x+r.brk,0)||1,gt=R.reduce((x,r)=>x+r.amount,0)||1;
      const split=(tot,key,w)=>{let left=r2(tot);R.forEach((r,i)=>{const v=i===R.length-1?r2(left):r2(tot*w(r));r[key]=v;left-=v})};
      split(note.sst,'fed',r=>r.brk/bt);split(note.wht,'wht',r=>r.amount/gt);split(note.cvt,'cvt',r=>r.amount/gt);
      for(const r of R){r.charges=r2(r.brk+r.fed);r.tax=r2(r.cvt+r.wht);out.push(r)}}note=null};
  for(const raw of lines){const l=String(raw).replace(/\s+/g,' ').trim();if(!l)continue;
    const c=l.match(/\b(PURCHASE|SALE|SELL|BUY)\s+CONFIRMATION\b(?:\s+(\d+))?/i);if(c){close();note={type:/PURCHASE|BUY/i.test(c[1])?'buy':'sell',no:c[2]||'',date:'',rows:[],sst:0,wht:0,cvt:0};continue}
    if(!note)continue;
    const d=l.match(/Trade Date:?\s*(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})/i);if(d){const p=parseDT(d[1]);if(p)note.date=p[0]}
    const m=l.match(CNROW);if(m){const qty=nn(m[2]),rate=nn(m[3]),brk=nn(m[7]);note.rows.push({type:note.type,date:note.date||today(),sym:m[1].toUpperCase(),qty,rate,amount:nn(m[4])||r2(qty*rate),brk,fed:0,cvt:0,wht:0,note:'Contract '+note.no+' · '+l.split(' - ')[1].replace(/\s[\d,.\s]+$/,'').trim().slice(0,40)});continue}
    let t;if((t=l.match(/\b(?:SST|FED)\s+([\d,]*\.?\d+)\s*$/i)))note.sst+=nn(t[1]);else if((t=l.match(/\bWHT\s+([\d,]*\.?\d+)\s*$/i)))note.wht+=nn(t[1]);else if((t=l.match(/\bCVT\s+([\d,]*\.?\d+)\s*$/i)))note.cvt+=nn(t[1]);
    if(/GRAND TOTAL/i.test(l))close()}
  close();return out}
