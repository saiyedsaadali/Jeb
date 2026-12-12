/* Live PSX rates from saad's Supabase (table psx_rates, filled every minute). GitHub: REST with the public key (read-only RLS policy). Claude: Supabase connector (CSP blocks other hosts). */
const SB_URL='https://pfpyqqumiecbkdrleeyb.supabase.co',SB_KEY='sb_publishable_dc7VGY6FVrM8uWZVGAwLjw_OAkJfZ28',SB_PID='pfpyqqumiecbkdrleeyb';let SBLAST=0,SBBUSY=false,SBERR='',SBAT=0;
function sbDoc(rows,syms){const want=new Set(syms);const p={};let at='';for(const r of rows||[]){const s=String(r.symbol||'').toUpperCase();if(!want.has(s)||p[s])continue;const v=+r.price;if(!(v>0))continue;p[s]=[v,+r.ldcp>0?+r.ldcp:0];const t=String(r.fetched_at||'');if(Date.parse(t)>Date.parse(at||0))at=t}
  if(!at)return null;const d=new Date(Date.parse(at)+5*3600000);return{at:new Date(Date.parse(at)).toISOString(),date:d.toISOString().slice(0,10),p,src:'supabase'}}
async function sbRows(syms){const ok=syms.filter(s=>/^[A-Z0-9.\-]{1,15}$/.test(s));if(!ok.length)return[];
  if(window.claude&&window.claude.use){if(!MCP||!MCP.callTool)throw{code:'no_mcp'};const q="select distinct on (symbol) symbol, price, ldcp, volume, fetched_at from psx_rates where symbol in ("+ok.map(s=>"'"+s+"'").join(',')+") order by symbol, fetched_at desc";
    const r=await MCP.callTool('Supabase','execute_sql',{project_id:SB_PID,query:q},{cache:false});let t=r&&r.payload;if(t&&typeof t==='object'&&!Array.isArray(t))t=t.result??t.content?.[0]?.text??JSON.stringify(t);if(Array.isArray(t))return t;
    t=String(t||'');try{const j=JSON.parse(t);if(j&&j.result)t=String(j.result)}catch(e){}const m=t.match(/\[\s*\{[\s\S]*\}\s*\]/);return m?JSON.parse(m[0]):[]}
  const since=new Date(Date.now()-10*86400000).toISOString();const H={apikey:SB_KEY,Authorization:'Bearer '+SB_KEY};
  const u=n=>SB_URL+'/rest/v1/psx_rates?select=symbol,price,ldcp,volume,fetched_at&fetched_at=gte.'+encodeURIComponent(since)+'&order=fetched_at.desc&limit='+n+'&symbol=in.('+n2.join(',')+')';let n2=ok;
  const get=async url=>{const r=await fetch(url,{headers:H,cache:'no-store'});if(!r.ok)throw{code:'http_'+r.status};return r.json()};
  let rows=await get(u(ok.length*4));const have=new Set(rows.map(r=>String(r.symbol).toUpperCase()));const miss=ok.filter(s=>!have.has(s));
  for(const s of miss.slice(0,40)){n2=[s];rows=rows.concat(await get(u(1)).catch(()=>[]))}return rows}
async function sbPull(force){if(SBBUSY)return false;if(!force&&Date.now()-SBLAST<55000)return false;if(document.visibilityState==='hidden'&&!force)return false;const syms=psxSyms();if(!syms.length)return false;
  SBBUSY=true;SBLAST=Date.now();let got=false;
  try{const d=sbDoc(await sbRows(syms),syms);SBERR='';if(d){SBAT=Date.parse(d.at);PSXDOC=d;if(psxApply(d)){got=true;persist();render();renderInv();refreshSheet()}else refreshSheet()}}
  catch(e){SBERR=(e&&e.code)||'err'}finally{SBBUSY=false}if(force&&!got)toast(SBERR?'Supabase se rates nahi aaye':'Rates pehle se taaza hain');return got}
setInterval(()=>sbPull(false),60000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sbPull(false)});setTimeout(()=>sbPull(false),2500);
window.__jebSB={get S(){return S},set MCP(v){MCP=v},pull:async f=>{for(let i=0;i<60&&SBBUSY;i++)await new Promise(r=>setTimeout(r,50));SBLAST=0;return sbPull(f)},doc:sbDoc,detail:sbDetail,get err(){return SBERR},get at(){return SBAT}};
function psxCard(){const d=PSXDOC;const P=INV().prices;const when=d&&d.at?new Date(d.at):null;
  const wl=when?dLabel(d.date||today())+', '+when.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):'';
  return `<div class="card" style="margin-top:12px"><div class="row" style="gap:10px"><span class="av" style="background:var(--brand2);color:#fff">${ic('trend')}</span><span class="grow"><b class="mont">PSX se rates</b><div class="mut sm">${when?'Live rates (har minute): '+esc(wl)+(P._src==='psx'?' · lag gaye':''):SBERR?tr('Live rates not received yet · enter them below yourself','Live rates abhi nahi mile · neeche se khud daalein'):tr('Live rates coming…','Live rates aa rahe hain…')}</div></span></div>
   <p class="mut sm" style="margin:8px 0 0">Sab se aasan: PSX ki daily <b>Closing Rates</b> PDF yahan upload karein. Jeb aapke saare shares ke rate aur pichla close khud utha lega, taa ke Day's return sahi rahe. Ya PSX page se table copy karke neeche paste karein.</p>
   <div class="btns" style="margin-top:10px">${upLabel('PSX closing rates PDF','btn')}<button class="btn" data-act="sbnow" ${SBBUSY?'disabled':''}>${ic('cloud')} ${SBBUSY?tr('Coming…','Aa rahe hain…'):tr('Refresh now','Abhi taaza karein')}</button><a class="btn o" href="https://dps.psx.com.pk/" target="_blank" rel="noopener">PSX kholein</a></div></div>`}
