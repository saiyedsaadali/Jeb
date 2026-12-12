/* ---------- Jeb Gold ---------- */
let GOLDOPEN=false;const KARATS=[24,22,21,18];
function GOLD(){if(!S.gold)S.gold={rate24:397500,tolaG:11.66,at:'2026-12-05',items:[]};
  const G=S.gold;if(!G.items)G.items=[];if(!(+G.tolaG>0))G.tolaG=11.66;if(!G.rates)G.rates={};return G}
function gTola(k){const G=GOLD();const o=+G.rates[k];return o>0?o:(+G.rate24||0)*k/24}
function gGram(k){return gTola(k)/GOLD().tolaG}
function gVal(it){return (+it.g||0)*gGram(+it.k||24)}
function openGold(){closePlot();const fresh=!S.gold;GOLD();GOLDOPEN=true;$('#goldapp').hidden=false;setApp('gold');renderGold();if(fresh)save()}
function closeGold(){GOLDOPEN=false;const g=$('#goldapp');if(g)g.hidden=true}
