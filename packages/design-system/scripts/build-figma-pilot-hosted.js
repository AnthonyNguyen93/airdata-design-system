/* Bundle tested shared JavaScript for Figma's hosted plugin compiler. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const output=path.resolve(__dirname,'../figma/pilot/hosted');
const files=['figma-pilot-config.js','figma-pilot-input-runtime.js','figma-pilot-checkbox-runtime.js','figma-pilot-typography-runtime.js','figma-pilot-integration-qa.js'];
const typed=require('./figma-pilot-hosted-types');
const code=typed.header+'\n'+files.map(n=>typed.annotate(n,fs.readFileSync(path.join(__dirname,n),'utf8'))).join('\n')+'\nconst PILOT_DEFAULT_CONFIG='+fs.readFileSync(path.resolve(__dirname,'../figma/pilot/pilot-config.json'),'utf8')+';\n'+typed.annotate('figma-pilot-hosted-main.js',fs.readFileSync(path.join(__dirname,'figma-pilot-hosted-main.js'),'utf8'));
const ui=fs.readFileSync(path.join(__dirname,'figma-pilot-hosted-ui.html'),'utf8');
for(const s of ui.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(s[1]);
fs.mkdirSync(output,{recursive:true});fs.writeFileSync(path.join(output,'code.ts'),code);fs.writeFileSync(path.join(output,'ui.html'),ui);
console.log('Built hosted pilot v3 with typed adapters over the tested shared runtime.');
