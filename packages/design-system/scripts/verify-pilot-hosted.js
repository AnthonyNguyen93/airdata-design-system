/* Run the exact compiled hosted entrypoint and its UI message contract in a VM. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {fixture,Base,Component,SetNode}=require('./verify-figma-pilot');
const {buildAirdataPilotDesktop}=require('./figma-pilot-desktop');
const {repairAirdataPilotVisualQA}=require('./figma-pilot-visual-repair');
for(const C of [Component,SetNode])C.prototype.clone=function(){const copy=new C(this.name);this._copyPropertiesTo(copy);copy.componentPropertyDefinitions=JSON.parse(JSON.stringify(this.componentPropertyDefinitions));if(C===Component)for(const n of copy.findAll(()=>true))n.componentPropertyReferences={};if(C===SetNode)restoreFixtureRefs(this,copy);return copy;};
function restoreFixtureRefs(source,copy){copy.componentPropertyReferences={...source.componentPropertyReferences};source.children.forEach((n,i)=>restoreFixtureRefs(n,copy.children[i]));}
Base.prototype.rescale=function(scale){this.resize(this.width*scale,this.height*scale);};
async function main(){
 const f=fixture();f.api.fileKey='MMpjP9AnveDuv43uqRxMsQ';
 const source=await f.api.getNodeByIdAsync('1:657');source.children[6].name='Size=sm, State=default, Validation=default';source.children[7].name='Size=lg, State=default, Validation=default';
 const result=await buildAirdataPilotDesktop(f.api);await repairAirdataPilotVisualQA(f.api,result);
 const native={cells:'4042:814',rows:'4045:966',tables:'4045:2249',forms:'4045:2338',datePicker:'4045:2265'};
 for(const key of Object.keys(native)){const n=await f.api.getNodeByIdAsync(result.sets[key]);n.id=native[key];result.sets[key]=n.id;}
 const review=await f.api.getNodeByIdAsync(result.reviewId);review.id='4045:2339';
 for(const c of (await f.api.getNodeByIdAsync(native.forms)).children)c.children.find(n=>n.name==='Flight Fields').children[0].name='Input';
 const getStyles=f.api.getLocalTextStylesAsync;f.api.getLocalTextStylesAsync=async()=>[...await getStyles(),{name:'Typography / Label / Md',id:'label-md',fontName:{family:'Airdata UI',style:'SemiBold'}}];
 f.baseline.loadAsync=async()=>{};f.api.root.setRelaunchData=()=>{};review.setRelaunchData=()=>{};f.api.showUI=()=>{};
 const messages=[];f.api.ui={postMessage:message=>messages.push(message)};
 const compiled=process.argv[2];if(!compiled)throw Error('Pass exact compiled hosted code.js path.');
 vm.runInNewContext(fs.readFileSync(compiled,'utf8'),{figma:f.api,__html__:'',console});
 await f.api.ui.onmessage({type:'APPLY'});
 const first=messages.filter(m=>m.type==='RESULT'||m.type==='ERROR').at(-1);
 assert.equal(first.type,'RESULT',JSON.stringify(first));assert.equal(first.inputQA.passed,32);assert.equal(first.checkboxQA.passed,48);assert(first.integration.designerEditPreserved);assert(first.integration.temporaryArtifactsRemoved);
 assert.equal(first.audit.typography.remaining,0);assert(first.audit.inputReady&&first.audit.checkboxReady);
 const legacyPath=process.argv[3];if(legacyPath){const legacy={module:{exports:{}},console};vm.runInNewContext(fs.readFileSync(legacyPath,'utf8'),legacy);const count=f.pilot.children.length;await assert.rejects(()=>legacy.module.exports.buildAirdataPilotDesktop(f.api),/Partial or unmanaged/);assert.equal(f.pilot.children.length,count);}
 const before=f.pilot.children.length;await f.api.ui.onmessage({type:'APPLY'});
 const second=messages.filter(m=>m.type==='RESULT'||m.type==='ERROR').at(-1);assert.equal(second.type,'RESULT',JSON.stringify(second));assert.equal(second.input.migrated,0);assert.equal(second.input.createdNodeIds.length,0);assert.equal(f.pilot.children.length,before);
 const config=JSON.parse(fs.readFileSync(__dirname+'/../figma/pilot/pilot-config.json','utf8'));config.revision='fast-qa';config.form.reference='FAST123';
 await f.api.ui.onmessage({type:'CONFIG',config});const fast=messages.at(-1);assert.equal(fast.type,'RESULT',JSON.stringify(fast));assert.equal(fast.fastUpdate,true);
 const form=(await f.api.getNodeByIdAsync(native.forms)).children[0];assert.equal(form.findOne(n=>n.type==='TEXT'&&n.name==='Value').characters,'FAST123');assert.equal(f.pilot.children.length,before);
 await f.api.ui.onmessage({type:'CONFIG',config:{script:'invalid'}});assert.equal(messages.at(-1).type,'ERROR');assert.equal(f.pilot.children.length,before);
 console.log('PASS: exact compiled hosted entrypoint; APPLY executes 32 Input + 48 Checkbox checks and disposable-copy JSON QA; repeat creates no masters; invalid CONFIG blocked; progress/results/errors match UI protocol. Host VM, not browser/native rendering.');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
