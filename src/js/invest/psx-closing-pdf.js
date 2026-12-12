/* PSX "CLOSING RATE SUMMARY" PDF (daily, from psx.com.pk): SYMBOL name turnover prev open high low last diff */
function parseClosing(L){const MN=['january','february','march','april','may','june','july','august','september','october','november','december'];let date='';const p={};
  for(const l of L){if(!date){const m=l.match(/([A-Za-z]+)\s+(\d{1,2})\s*,\s*(\d{4})/);if(m&&MN.includes(m[1].toLowerCase()))date=m[3]+'-'+pad(MN.indexOf(m[1].toLowerCase())+1)+'-'+pad(+m[2])}
    const m=l.match(/^([A-Z][A-Z0-9\-]*)\s.*?\s(\d[\d,]*)\s+(\d*\.?\d+)\s+(\d*\.?\d+|-)\s+(\d*\.?\d+)\s+(\d*\.?\d+)\s+(\d*\.?\d+)\s+(-?\d*\.?\d+)$/);
    if(!m)continue;const prv=+m[3],last=+m[7],diff=+m[8];if(!(last>0)||Math.abs(last-prv-diff)>0.06)continue;if(!p[m[1]])p[m[1]]=[last,prv]}
  return{date,p}}
async function importClosing(L){const R=parseClosing(L);const syms=psxSyms();const I=INV(),P=I.prices;const prev=I.prev||(I.prev={});let n=0;const miss=[];
  const held=new Set(invCalc().hold.map(h=>h.sym));
  for(const s of syms){const v=R.p[s];if(v){P[s]=v[0];if(v[1]>0)prev[s]=v[1];n++}else if(held.has(s))miss.push(s)}
  if(!n)return toast('Is PDF mein aapke shares ke rate nahi mile');
  P._at=R.date||today();P._t=Date.now();P._src='pdf';closeAll();if(!INVOPEN)openInv();save();
  toast(n+' shares ke rate lag gaye'+(R.date?' ('+dLabel(R.date)+')':'')+(miss.length?' · nahi mile: '+miss.slice(0,4).join(', '):''))}
