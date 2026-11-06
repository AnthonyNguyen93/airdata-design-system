/* Executes exact generated code with host mocks. Not live Figma/layout evidence. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {fixture,Base,Frame,Text,Component,SetNode}=require('./verify-figma-pilot');
const {buildAirdataPilotDesktop}=require('./figma-pilot-desktop');
const {repairAirdataPilotVisualQA}=require('./figma-pilot-visual-repair');
const {wireAirdataPilotInputs}=require('./figma-pilot-input-runtime');
for(const C of [Component,SetNode])C.prototype.clone=function(){const c=new C(this.name);this._copyPropertiesTo(c);c.componentPropertyDefinitions=structuredClone(this.componentPropertyDefinitions);return c;};
const root=path.resolve(__dirname,'../figma/screens');
const context={figma:{showUI(){},ui:{}},__html__:'',console};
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
 f.baseline.loadAsync=async()=>{};
 const parent=new Base('Document','DOCUMENT');for(const p of [f.baseline,f.pilot])parent.appendChild(p);f.api.root=parent;
 f.api.createPage=()=>{const p=new Frame('New page');p.type='PAGE';parent.appendChild(p);p.loadAsync=async()=>{};return p;};
 f.api.getNodeByIdAsync=async id=>[parent,...parent.findAll(()=>true)].find(n=>n.id===id)||null;
 return f;
}
async function main(){
 const f=await prepared(),before=snapshot(f.baseline),pilot=snapshot(f.pilot);
 const first=await compose(f.api,spec);assert.equal(first.created,4);assert.equal(first.nativeQARun,false);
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
 const again=await compose(f.api,spec);assert.equal(again.created,0);assert.equal(again.reused,4);assert.equal(snapshot(page),content);
 page.children[0].setPluginData('airdataScreenStatus','building');
 await assert.rejects(()=>compose(f.api,spec),/Partial\/duplicate/);assert.equal(snapshot(page).includes('Designer title'),true);
 const missing=await prepared();missing.api.loadFontAsync=async()=>{throw Error('Missing Segoe UI');};const untouched=snapshot(missing.api.root);
 await assert.rejects(()=>compose(missing.api,spec),/Missing Segoe/);assert.equal(snapshot(missing.api.root),untouched);
 const wrong=await prepared();wrong.api.fileKey='wrong';const wrongBefore=snapshot(wrong.api.root);
 await assert.rejects(()=>compose(wrong.api,spec),/exact Airdata/);assert.equal(snapshot(wrong.api.root),wrongBefore);
 const broken=await prepared();const brokenBefore=snapshot(broken.pilot);const cp=Component.prototype.createInstance;
 Component.prototype.createInstance=function(){if(this.name.includes('State=loading, Density=comfortable, Selection=none'))throw Error('Injected build failure');return cp.call(this);};
 try{await assert.rejects(()=>compose(broken.api,spec),/Injected build failure/);}finally{Component.prototype.createInstance=cp;}
 assert.equal(snapshot(broken.pilot),brokenBefore);assert.equal(broken.api.root.children.length,2);
 console.log('PASS: exact generated composer; four screen frames; linked native-instance mocks; business text overrides; 1024/1440 column widths; baseline/masters unchanged; rerun preserves edits; partial-screen/font/wrong-file guards; rollback removes only newly created roots.');
 console.log('HOST MOCKS ONLY: no Figma layout, canvas execution or 81/81 native QA rerun.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
