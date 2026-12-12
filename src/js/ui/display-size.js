/* ---------- display size ---------- */
let ZOOM=.8;try{if(!localStorage.getItem('hk_zoom80')){localStorage.setItem('hk_zoom80','1');localStorage.setItem('hk_zoom','0.8')}ZOOM=+localStorage.getItem('hk_zoom')||.8}catch(e){}
function applyZoom(){document.documentElement.style.setProperty('--z',String(ZOOM))}
function setZoom(z){ZOOM=Math.min(1.4,Math.max(.6,Math.round(z*100)/100));try{localStorage.setItem('hk_zoom',ZOOM)}catch(e){}applyZoom();const v=document.getElementById('zv');if(v)v.textContent=Math.round(ZOOM*100)+'%';const r=document.querySelector('[data-zoom]');if(r)r.value=Math.round(ZOOM*100)}
