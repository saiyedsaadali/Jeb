#!/usr/bin/env node
/* Jeb build: joins src/ into one index.html (GitHub Pages, the Claude artifact and the shared copy all use this one file).
   Usage: node tools/build.js [out.html]   (default: ./index.html)
   - src/index.html is the page shell. Markers:
       <!-- @style styles/x.css attrs -->  -> <style attrs>…</style>
       <!-- @part parts/x.svg -->          -> file content
       <!-- @scripts -->                   -> every file in src/js/order.json, in that order, inside one block { … }
   - All app code runs in one shared block scope (same as before the split), so files can call each other. */
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),SRC=path.join(ROOT,'src');
const rd=p=>fs.readFileSync(path.join(SRC,p),'utf8');
function build(){
  let h=rd('index.html');
  h=h.replace(/<!-- @style (\S+)([^>]*?) -->/g,(_,f,attrs)=>'<style'+attrs+'>'+rd(f)+'</style>');
  h=h.replace(/<!-- @part (\S+) -->/g,(_,f)=>rd(f));
  const order=JSON.parse(rd('js/order.json'));
  const seen=new Set(order),all=[];
  (function walk(d){for(const f of fs.readdirSync(path.join(SRC,d))){const p=d+'/'+f;if(fs.statSync(path.join(SRC,p)).isDirectory())walk(p);else if(f.endsWith('.js'))all.push(p.slice(3))}})('js');
  const miss=all.filter(f=>!seen.has(f));if(miss.length)throw new Error('JS files not in src/js/order.json: '+miss.join(', '));
  const js=order.map(f=>rd('js/'+f)).join('');
  if(js.includes('</script'))throw new Error('"</script" inside JS would end the page script');
  return h.replace('<!-- @scripts -->',()=>'{\n'+js+'}');
}
if(require.main===module){const out=process.argv[2]||path.join(ROOT,'index.html');const h=build();fs.writeFileSync(out,h);console.log('built',out,(h.length/1024|0)+' KB')}
module.exports={build};
