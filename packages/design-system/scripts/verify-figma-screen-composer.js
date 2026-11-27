/* Executes exact generated code with host mocks. Not live Figma/layout evidence. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {fixture,Base,Frame,Text,Component,SetNode}=require('./verify-figma-pilot');
const {buildAirdataPilotDesktop}=require('./figma-pilot-desktop');
const {repairAirdataPilotVisualQA}=require('./figma-pilot-visual-repair');
const {wireAirdataPilotInputs}=require('./figma-pilot-input-runtime');
for(const C of [Component,SetNode])C.prototype.clone=function(){const c=new C(this.name);this._copyPropertiesTo(c);if(this.parent?.type!=='COMPONENT_SET')c.componentPropertyDefinitions=structuredClone(this.componentPropertyDefinitions);return c;};
const root=path.resolve(__dirname,'../figma/screens');
const context={figma:{showUI(){},ui:{}},__html__:'',console,setTimeout};
Base.prototype.getPluginDataKeys=function(){return [...this.pluginData.keys()];};
// Deliberately no native auto-layout solver: postflight must expose bad geometry,
// not turn this host fixture into a claimed native rendering pass.
Object.defineProperty(Base.prototype,'absoluteBoundingBox',{configurable:true,get(){let x=this.x,y=this.y,p=this.parent;while(p&&p.type!=='DOCUMENT'){x+=p.x;y+=p.y;p=p.parent;}return {x,y,width:this.width,height:this.height};}});
Base.prototype.exportAsync=async function(){return Uint8Array.from([137,80,78,71,13,10,26,10,0]);};
vm.runInNewContext(fs.readFileSync(path.join(root,'plugin/code.js'),'utf8'),context);
const compose=context.composeAirdataScreens,spec=JSON.parse(fs.readFileSync(path.join(root,'scenarios.json'),'utf8'));
const snapshot=n=>{for(const node of [n,...n.findAll(()=>true)])if(node.type==='INSTANCE')void node.componentProperties;return JSON.stringify(n,(k,v)=>k==='_parent'?undefined:k==='mainComponent'?v?.id:v);};
async function prepared(){
 const f=fixture();f.api.fileKey=spec.fileKey;
 const input=await f.api.getNodeByIdAsync('1:657');input.children[6].name='Size=sm, State=default, Validation=default';input.children[7].name='Size=lg, State=default, Validation=default';
 for(const name of ['HasLabel','HasHelperText']) input.addComponentProperty(name,'BOOLEAN',true);
 const result=await buildAirdataPilotDesktop(f.api);await repairAirdataPilotVisualQA(f.api,result);
 for(const c of (await f.api.getNodeByIdAsync(result.sets.forms)).children)c.children.find(n=>n.name==='Flight Fields').children[0].name='Input';
 const wired=await wireAirdataPilotInputs(f.api,{reviewId:result.reviewId,formsId:result.sets.forms,datesId:result.sets.datePicker});
 (await f.api.getNodeByIdAsync(wired.setId)).id='4075:2462';
 const tables=await f.api.getNodeByIdAsync(result.sets.tables);tables.id='4045:2249';
 const dates=new SetNode('Airdata / DatePicker');dates.id='4103:5307';f.pilot.appendChild(dates);
 const master=(await f.api.getNodeByIdAsync('4075:2462')).children.find(c=>c.name==='Size=md, State=default, Validation=default, Content=value');assert(master);
 for(const Mode of ['single','range'])for(const State of ['default','error','disabled'])for(const Open of ['false','true']){
  const c=new Component(`Mode=${Mode}, State=${State}, Open=${Open}`);dates.appendChild(c);const i=master.createInstance();i.name='Date value';c.appendChild(i);
 }
 const getStyles=f.api.getLocalTextStylesAsync;f.api.getLocalTextStylesAsync=async()=>await getStyles();
 const vars=await f.api.variables.getLocalVariablesAsync();for(const n of [8,16,32])if(!vars.some(v=>v.name==='Primitive / Space / '+n))vars.push({id:'space'+n,name:'Primitive / Space / '+n});
 for(const v of vars)v.resolveForConsumer=()=>({resolvedType:'COLOR',value:v.name.includes('Surface')?{r:1,g:1,b:1,a:1}:{r:.1,g:.1,b:.1,a:1}});
 f.api.base64Encode=bytes=>Buffer.from(bytes).toString('base64');
 f.baseline.loadAsync=async()=>{};
 const parent=new Base('Document','DOCUMENT');for(const p of [f.baseline,f.pilot])parent.appendChild(p);f.api.root=parent;
 f.api.createPage=()=>{const p=new Frame('New page');p.type='PAGE';parent.appendChild(p);p.loadAsync=async()=>{};return p;};
 f.api.getNodeByIdAsync=async id=>[parent,...parent.findAll(()=>true)].find(n=>n.id===id)||null;
 return f;
}
function pageColorIsMaterialized(result,f){const page=f.api.root.children.find(p=>p.id===result.pageId);return page.children.every(n=>n.fills[0].color.r===1&&n.fills[0].boundVariables.color.id);}
async function main(){
 const f=await prepared(),before=snapshot(f.baseline),pilot=snapshot(f.pilot);
 const first=await compose(f.api,spec);assert.equal(first.created,4);assert.equal(first.preflight.readOnly,true);assert.equal(first.preflight.documentWrites,0);
 assert.equal(first.postflight.executed,true);assert.equal(first.postflight.passed,false);
 assert(first.postflight.issues.some(i=>i.check==='resize-probe'));assert.equal(first.postflight.screenshots.length,4);
 assert(first.postflight.resizeProbes.every(p=>p.removed));assert(first.postflight.protectedUnchanged);
 assert(pageColorIsMaterialized(first,f));
 assert.equal(snapshot(f.baseline),before);assert(snapshot(f.pilot)===pilot,'Pilot master snapshot changed');
 const page=await f.api.getNodeByIdAsync(first.pageId);assert.equal(page.children.length,4);
 for(const screen of page.children){
  const scenario=spec.screens.find(s=>screen.name.startsWith(s.title));assert(scenario);
  const linked=screen.findAllWithCriteria({types:['INSTANCE']});assert(linked.length>30);
  const table=screen.children.find(n=>n.name==='Results / populated');assert.equal(table.width,screen.width-64);
  const headers=table.children.find(n=>n.name==='Header');assert.equal(headers.children.reduce((sum,c)=>sum+c.width,0),table.width);
  const longCell=table.children.find(n=>n.name==='Booking 3').children[2];
  assert(longCell.findAllWithCriteria({types:['TEXT']}).some(t=>t.characters===scenario.rows[2][1]));
  assert.equal(table.children.find(n=>n.name==='Booking 4').mainComponent.variantProperties.State,scenario.disabledRows.includes(3)?'disabled':'default');
  assert(linked.every(n=>n.mainComponent));assert(screen.children.some(n=>n.name==='Results / loading'));assert(screen.children.some(n=>n.name==='Results / empty'));
 }
 const text=page.children[0].findAllWithCriteria({types:['TEXT']})[0];text.characters='Designer title';
 const custom=new Text('Designer note');page.appendChild(custom);const content=snapshot(page);
 const again=await compose(f.api,spec);assert.equal(again.created,0);assert.equal(again.reused,4);assert(snapshot(page)===content,'Rerun changed existing screen content/selection');assert(again.postflight.reusedUnchanged);
 page.children[0].setPluginData('airdataScreenStatus','building');
 await assert.rejects(()=>compose(f.api,spec),/Partial\/duplicate/);assert.equal(snapshot(page).includes('Designer title'),true);
 const missing=await prepared();missing.api.loadFontAsync=async()=>{throw Error('Missing Airdata UI');};const untouched=snapshot(missing.api.root);
 await assert.rejects(()=>compose(missing.api,spec),/Missing Airdata UI/);assert.equal(snapshot(missing.api.root),untouched);
 const missingProp=await prepared();const inp=await missingProp.api.getNodeByIdAsync('4075:2462');const valueKey=Object.keys(inp.componentPropertyDefinitions).find(k=>k.startsWith('Value#'));delete inp.componentPropertyDefinitions[valueKey];const beforeProp=snapshot(missingProp.api.root);
 await assert.rejects(()=>compose(missingProp.api,spec),/Preflight missing property Value/);assert(snapshot(missingProp.api.root)===beforeProp,'Property preflight mutated document');
 const unresolved=await prepared();const vs=await unresolved.api.variables.getLocalVariablesAsync();vs.find(v=>v.name==='Semantic / Color / Surface / Default').resolveForConsumer=()=>({resolvedType:'FLOAT',value:0});const beforeAlias=snapshot(unresolved.api.root);
 await assert.rejects(()=>compose(unresolved.api,spec),/Unresolved color/);assert(snapshot(unresolved.api.root)===beforeAlias,'Alias preflight mutated document');
 const wrong=await prepared();wrong.api.fileKey='wrong';const wrongBefore=snapshot(wrong.api.root);
 await assert.rejects(()=>compose(wrong.api,spec),/exact Airdata/);assert.equal(snapshot(wrong.api.root),wrongBefore);
 const broken=await prepared();const brokenBefore=snapshot(broken.pilot);const cp=Component.prototype.createInstance;
 Component.prototype.createInstance=function(){if(this.name.includes('State=loading, Density=comfortable, Selection=none'))throw Error('Injected build failure');return cp.call(this);};
 try{await assert.rejects(()=>compose(broken.api,spec),/Injected build failure/);}finally{Component.prototype.createInstance=cp;}
 assert.equal(snapshot(broken.pilot),brokenBefore);assert.equal(broken.api.root.children.length,2);
 // Synthetic geometry probes exercise the actual postflight checker, not a
 // renderer. A native screenshot fixture is never saved as native evidence.
 const clean=new Frame('Synthetic audit fixture');clean.resize(1440,200);clean.setPluginData('airdataScreenKey','booking:1440');
 const label=new Text('Synthetic text');label.x=32;label.y=32;label.resize(120,20);label.textStyleId='existing-style';clean.appendChild(label);
 let audit=await context.auditAirdataScreens(f.api,[clean],true,true);assert(audit.passed);
 const palette=(await f.api.variables.getLocalVariablesAsync()).find(v=>v.name==='Semantic / Color / Surface / Default');
 clean.fills=[{type:'SOLID',color:{r:1-1/1020,g:1,b:1},boundVariables:{color:{id:palette.id,type:'VARIABLE_ALIAS'}}}];
 audit=await context.auditAirdataScreens(f.api,[clean],true,true);assert(!audit.issues.some(i=>i.check==='paint-fallback'),'Native quantization tolerance must be retained');
 label.fontName={family:'Arial',style:'Regular'};label.x=-10;clean.clipsContent=true;
 const overlap=clean.clone();overlap.x=700;overlap.setPluginData('airdataScreenKey','accounting:1440');
 const surface=(await f.api.variables.getLocalVariablesAsync()).find(v=>v.name==='Semantic / Color / Surface / Default');
 clean.fills=[{type:'SOLID',color:{r:0,g:0,b:0},boundVariables:{color:{id:surface.id,type:'VARIABLE_ALIAS'}}}];
 audit=await context.auditAirdataScreens(f.api,[clean,overlap],false,false);
 for(const check of ['font','clipping','text-overflow','screen-overflow','screen-overlap','paint-fallback','protected-sources','preservation'])assert(audit.issues.some(i=>i.check===check),check);
 assert.equal(clean.fills[0].color.r,0,'Audit must not repair paints');
 const action=await prepared(),messages=[];let legacy=0;action.api.ui={onmessage:async()=>{legacy++;},postMessage:m=>messages.push(m)};
 context.installAirdataScreenAction(action.api,spec);await action.api.ui.onmessage({type:'LEGACY'},{origin:'fixture'});assert.equal(legacy,1);
 const pending=action.api.ui.onmessage({type:'COMPOSE_SCREENS'},{origin:'fixture'});await action.api.ui.onmessage({type:'COMPOSE_SCREENS'},{origin:'fixture'});await pending;
 assert.equal(messages.filter(m=>m.type==='RESULT').length,1);assert.equal(messages.at(-1).postflight.executed,true);
 action.api.fileKey='wrong';await action.api.ui.onmessage({type:'COMPOSE_SCREENS'},{origin:'fixture'});assert.equal(messages.at(-1).type,'ERROR');
 action.api.fileKey=spec.fileKey;await action.api.ui.onmessage({type:'COMPOSE_SCREENS'},{origin:'fixture'});assert.equal(messages.at(-1).reused,4);
 console.log('PASS: read-only property/alias preflight; materialized owned paint aliases; synthetic postflight catches clipping/font/alias/overlap errors; action preserves legacy dispatch and blocks concurrent imports; postflight flags unsolved mock geometry/resize and exports fixture PNGs; exact generated composer; four screen frames; linked native-instance mocks; business text overrides; 1024/1440 column widths; baseline/masters unchanged; rerun preserves edits; partial-screen/font/wrong-file guards; rollback removes only newly created roots.');
 console.log('HOST MOCKS ONLY: no Figma layout, canvas execution or 81/81 native QA rerun.');
}
if (require.main === module) main().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={prepared,spec,context};
