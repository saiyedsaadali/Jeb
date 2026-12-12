/* ---------- PSX rates: saved by the daily cloud task into db doc psx/prices ---------- */
const PSX_TRIG='trig_012S35W1m3NuoVN5fuU5tTyn';let PSXDB=null,PSXDOC=null,PSXLAST=0,PSXBUSY=false,MCP=null;
function parsePsxText(txt,names){const want=new Set(names.map(x=>x.toUpperCase()));const out={};
  if(/data-search=/.test(txt||'')){for(const row of String(txt).split(/<tr[\s>]/)){const m=row.match(/data-search="([A-Z0-9\-]+)"/);if(!m||!want.has(m[1]))continue;const v=[...row.matchAll(/class="right[^"]*" data-order="(-?[\d.]+)"/g)].map(x=>+x[1]);if(v.length>=5&&v[4]>0)out[m[1]]=[v[4],v[0]>0?v[0]:0]}return out}const toks=String(txt||'').replace(/[▲▼]/g,' ').split(/[\s\t]+/).filter(Boolean);
  const num=t=>{const c=t.replace(/[(),%]/g,'').replace(/,/g,'');return /^[-+]?\d*\.?\d+$/.test(c)?+c:null};
  for(let i=0;i<toks.length;i++){const sym=toks[i].replace(/[^A-Za-z0-9\-]/g,'').toUpperCase();if(!want.has(sym)||out[sym])continue;
    const ns=[],raw=[];for(let j=i+1;j<toks.length&&ns.length<9;j++){const t=toks[j];const n=num(t);if(n==null){if(/^[A-Z][A-Z0-9,\-]*$/i.test(t)&&/,/.test(t))continue;if(ns.length)break;if(/^[A-Za-z]/.test(t)&&want.has(t.replace(/[^A-Za-z0-9\-]/g,'').toUpperCase()))break;if(j-i>3)break;continue}if(!ns.length&&/^\d{4}$/.test(t))continue;ns.push(n);raw.push(t)}
    if(!ns.length)continue;let cur=ns[0],ld=0;
    if(ns.length>=7&&Math.abs(ns[4]-ns[0]-ns[5])<0.06){ld=ns[0];cur=ns[4]}
    else if(ns.length>=3&&/%/.test(raw[2]||'')){ld=+(ns[0]-ns[1]).toFixed(2)}
    if(cur>0)out[sym]=[cur,ld>0?ld:0]}
  return out}
