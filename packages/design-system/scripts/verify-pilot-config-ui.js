/* UI transport checks in a VM; no native Figma/browser claims. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/figma-pilot-config-ui.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const config=JSON.parse(fs.readFileSync(__dirname+'/../figma/pilot/pilot-config.json','utf8'));
const elements=Object.fromEntries(['update','file','log','detail','fallback'].map(id=>[id,{disabled:false,files:[]}]))
let fetches=0,fail=true;const sent=[];
const scope={document:{getElementById:id=>elements[id]},parent:{postMessage:msg=>sent.push(msg)},window:{},AbortController,setTimeout,clearTimeout,
 fetch:async()=>{fetches++;if(fail)throw Error('offline');return {ok:true,text:async()=>JSON.stringify({...config,revision:'fetch-'+fetches})};}};
vm.runInNewContext(source,scope);
(async()=>{
 await elements.update.onclick();assert.equal(sent.length,0);assert.equal(elements.update.disabled,false);assert.equal(elements.fallback.open,true);
 fail=false;await elements.update.onclick();assert.equal(sent.length,1);assert.equal(sent[0].pluginMessage.config.revision,'fetch-2');assert.equal(elements.update.disabled,true);
 scope.window.onmessage({data:{pluginMessage:{type:'ERROR',message:'test'}}});assert.equal(elements.update.disabled,false);
 await elements.update.onclick();assert.equal(sent[1].pluginMessage.config.revision,'fetch-3');
 scope.window.onmessage({data:{pluginMessage:{type:'RESULT',payload:{config:{revision:'fetch-3',updated:12,preservedDesignerEdits:1}}}}});assert.match(elements.log.textContent,/giữ 1/);
 elements.file.files=[{size:10,text:async()=>'{bad'}];await elements.file.onchange();assert.equal(sent.length,2);assert.equal(elements.update.disabled,false);
 elements.file.files=[{size:100,text:async()=>JSON.stringify(config)}];await elements.file.onchange();assert.equal(sent.length,3);assert.equal(sent[2].pluginMessage.config.revision,config.revision);
 console.log('PASS: offline does not send stale config; retry fetches fresh data; errors unlock controls; file fallback validates parsing; result reports preserved edits. VM UI, not real browser/native Figma.');
})().catch(error=>{console.error(error);process.exitCode=1;});
