// each src/js file must be whole statements (no statement cut across files)
const acorn=require('/opt/node-tools/node_modules/acorn');const fs=require('fs');
const order=require('../src/js/order.json');let bad=0;
for(const f of order){const t=fs.readFileSync(__dirname+'/../src/js/'+f,'utf8');try{acorn.parse('{'+t+'\n}',{ecmaVersion:'latest',allowReturnOutsideFunction:true})}catch(e){bad++;console.log(f,e.message)}}
console.log(bad?bad+' bad':'all files parse alone');
