// prints each src/js file's top-level declarations (for keeping files tidy)
const acorn=require('/opt/node-tools/node_modules/acorn');const fs=require('fs');const order=require('../src/js/order.json');
const want=process.argv[2];
for(const f of order){if(want&&!f.includes(want))continue;const t=fs.readFileSync(__dirname+'/../src/js/'+f,'utf8');const ast=acorn.parse('{'+t+'\n}',{ecmaVersion:'latest',allowReturnOutsideFunction:true});
 const out=[];for(const n of ast.body[0].body){const line=t.slice(0,n.start).split('\n').length;let d=n.type==='FunctionDeclaration'?'fn '+n.id.name:n.type==='VariableDeclaration'?n.kind+' '+n.declarations.map(x=>x.id.name||'{}').join(','):n.type==='ExpressionStatement'?'expr '+t.slice(n.start-1,n.start+40).replace(/\n/g,' '):n.type;out.push(line+':'+d+' ['+(n.end-n.start)+']')}
 console.log('== '+f+' ('+t.length+')\n  '+out.join('\n  '))}
