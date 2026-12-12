#!/usr/bin/env node
/* Lint the app code as it runs (all src/js files joined in one block): undefined names, unused code, duplicate keys. */
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const {build}=require('./build');const h=build();
const a=h.indexOf('<script>\n{')+8,b=h.lastIndexOf('</script>');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'jeblint-'));fs.writeFileSync(path.join(dir,'app.js'),h.slice(a,b));
fs.copyFileSync(path.join(__dirname,'eslint.config.js'),path.join(dir,'eslint.config.js'));
const ES=process.env.ESLINT||path.join(path.dirname(require.resolve('eslint/package.json',{paths:[process.cwd(),'/opt/node-tools/node_modules']})),'bin','eslint.js');
try{execFileSync(process.execPath,[ES,'app.js'],{cwd:dir,stdio:'inherit'});console.log('lint: clean')}catch(e){process.exitCode=1}
