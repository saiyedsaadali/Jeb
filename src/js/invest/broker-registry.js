// Build 6: known Pakistani brokers and the email domains they use.
// Domains come from PSX's public list of securities brokers (the contact email each broker gave PSX).
// Which address and format a broker uses for trade confirmations is NOT verified; the app searches
// the whole domain for emails with a PDF and a trade-like subject, then reads the PDF with the
// KTrade parser or the generic contract-note parser, and always shows a preview before saving.
const BRKREG=[
  {k:'ktrade',n:'KTrade (KASB)',d:['kasb.com','kasb.net','ktrade.pk'],main:1},
  {k:'akd',n:'AKD Securities',d:['akdsecurities.net','akdsl.com']},
  {k:'ahl',n:'Arif Habib Ltd',d:['arifhabibltd.com']},
  {k:'js',n:'JS Global Capital',d:['js.com','jsgcl.com']},
  {k:'topline',n:'Topline Securities',d:['topline.com.pk']},
  {k:'bma',n:'BMA Capital',d:['bmacapital.com']},
  {k:'next',n:'Next Capital',d:['nextcapital.com.pk']},
  {k:'fs',n:'Foundation Securities',d:['fs.com.pk']},
  {k:'igi',n:'IGI Finex Securities',d:['igi.com.pk']},
  {k:'ocm',n:'Optimus Capital',d:['ocm.com.pk']},
  {k:'ims',n:'Intermarket Securities',d:['imsecurities.com.pk']},
  {k:'afclsa',n:'Alfalah CLSA',d:['alfalahclsa.com']},
  {k:'insight',n:'Insight Securities',d:['insightsec.com.pk']},
  {k:'taurus',n:'Taurus Securities',d:['taurus.com.pk']},
  {k:'chase',n:'Chase Securities',d:['chasesecurities.com']},
  {k:'pearl',n:'Pearl Securities',d:['pearlsecurities.com']},
  {k:'darson',n:'Darson Securities',d:['darson.com.pk']},
  {k:'hmfs',n:'Habib Metropolitan Financial',d:['hmfs.com.pk']},
  {k:'iis',n:'Ismail Iqbal Securities',d:['ismailiqbal.com']},
  {k:'adam',n:'Adam Securities',d:['adamsecurities.com.pk']},
  {k:'fortune',n:'Fortune Securities',d:['fortunesecurities.com']},
  {k:'aba',n:'Aba Ali Habib',d:['abaalihabib.com']},
  {k:'efg',n:'EFG Hermes Pakistan',d:['efg-hermes.com']},
  {k:'scs',n:'Standard Capital',d:['scstrade.com']},
  {k:'spectrum',n:'Spectrum Securities',d:['spectrumonline.com.pk']},
  {k:'shajar',n:'Shajar Capital',d:['shajarcapital.com']}
];
const BRKSUBJ='{subject:confirmation subject:contract subject:trade subject:trades subject:settlement subject:"daily activity" subject:bill subject:"account statement"}';
function brkOf(k){return BRKREG.find(b=>b.k===k)}
function brkPicked(){const g=(INV().gm||{});return (g.brk||[]).filter(k=>brkOf(k)&&!brkOf(k).main)}
// Gmail searches for the chosen brokers: one per broker, domain-wide, PDF + trade-like subject.
function brkQueries(){return brkPicked().map(k=>{const b=brkOf(k);return {k,n:b.n,q:'from:('+b.d.join(' OR ')+') has:attachment '+BRKSUBJ}})}
// Which known broker an address or domain belongs to.
function brkFind(addr){const d=String(addr||'').toLowerCase().split('@').pop();return BRKREG.find(b=>b.d.some(x=>d===x||d.endsWith('.'+x)))||null}
function brkChips(){const on=new Set((INV().gm||{}).brk||[]);return `<div class="lbl" style="margin-top:12px">${tr('Your brokers','Aap ke broker')}</div><div class="brkgrid">${BRKREG.filter(b=>!b.main).map(b=>`<label class="brkc"><input type="checkbox" name="brk_${b.k}" ${on.has(b.k)?'checked':''}><span>${esc(b.n)}</span></label>`).join('')}</div><div class="mut sm" style="margin-top:4px">${tr('KTrade is always read. For other brokers Jeb looks for emails with a PDF from that broker; a new format may not be read correctly, so check the preview before Save.','KTrade hamesha parha jata hai. Baqi brokers ke liye Jeb us broker ki PDF wali emails dhoondta hai; naya format shayad sahi na parha jaye, is liye Save se pehle preview dekh lein.')}</div>`}
function brkRead(v){return BRKREG.filter(b=>!b.main&&v['brk_'+b.k]).map(b=>b.k)}
