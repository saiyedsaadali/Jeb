/* ---------- start ---------- */
let SAYQ=null;try{SAYQ=new URLSearchParams(location.search).get('say');if(!SAYQ&&location.hash.startsWith('#say='))SAYQ=decodeURIComponent(location.hash.slice(5).replace(/\+/g,' '))}catch(e){}
if(SAYQ){try{history.replaceState(null,'',location.pathname)}catch(e){}}
function runSay(){if(!SAYQ||!LOGGED)return;const q=SAYQ;SAYQ=null;V={text:q,items:[],busy:false,listening:false};openSheet(voiceSheet());ACT.vparse(null,true)}
