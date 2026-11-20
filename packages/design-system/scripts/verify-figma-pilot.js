/* Structural runtime regression with explicit host mocks; not native Figma QA. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { buildAirdataPilotDesktop } = require('./figma-pilot-desktop');
const { repairAirdataPilotVisualQA } = require('./figma-pilot-visual-repair');
const {validatePilotConfig,applyAirdataPilotConfig}=require('./figma-pilot-config');
const {createConfigHandler}=require('./figma-pilot-bridge');
const oldTests = fs.readFileSync(path.join(__dirname, 'verify-phase-06b2c.js'), 'utf8');
const context = vm.createContext({ require, console, __dirname, process });
vm.runInContext(oldTests.slice(0, oldTests.indexOf('async function runTests()')) +
  '\nthis.hostClasses={MockBaseNode,MockFrameNode,MockComponentNode,MockComponentSetNode,MockTextNode,MockInstanceNode};', context);
const { MockBaseNode: Base, MockFrameNode: Frame, MockComponentNode: Component,
  MockComponentSetNode: SetNode, MockTextNode: Text, MockInstanceNode: Instance } = context.hostClasses;
Object.defineProperty(Component.prototype, 'componentPropertyDefinitions', {
  configurable: true,
  get() {
    if (this.parent && this.parent.type === 'COMPONENT_SET') {
      throw new Error('get_componentPropertyDefinitions: Can only get component property definitions of a component set or non-variant component.');
    }
    return this._componentPropertyDefinitions || (this._componentPropertyDefinitions = {});
  },
  set(v) {
    if (this.parent && this.parent.type === 'COMPONENT_SET') {
      throw new Error('set_componentPropertyDefinitions: Can only set component property definitions of a component set or non-variant component.');
    }
    this._componentPropertyDefinitions = v;
  }
});
Object.defineProperty(Instance.prototype,'componentProperties',{
  get(){
    const values=this._nativeProperties || (this._nativeProperties={});
    const main=this.mainComponent;
    const defs=Object.assign({},
      main && main.parent && main.parent.type === 'COMPONENT_SET'
        ? main.parent.componentPropertyDefinitions
        : (main && main.componentPropertyDefinitions)
    );
    for(const [key,def] of Object.entries(defs))if(!values[key])values[key]={type:def.type,value:def.defaultValue};
    return values;
  },set(value){this._nativeProperties=value;}
});
Base.prototype.findAllWithCriteria = function ({ types }) { return this.findAll(n => types.includes(n.type)); };
Base.prototype.setBoundVariable = function (key, v) { (this.boundVariables ||= {})[key] = v.id; };
Object.defineProperty(Base.prototype, 'variantProperties', { configurable:true,get() {
  return Object.fromEntries(this.name.split(',').filter(x => x.includes('=')).map(x => x.trim().split('=')));
} });
Text.prototype.getStyledTextSegments = function () { return [{ fontName: this.fontName, characters: this.characters }]; };
Text.prototype.setTextStyleIdAsync = async function (id) { this.textStyleId = id; };
const appendChild = Base.prototype.appendChild;
Base.prototype.appendChild = function(child) {
  if (this.type === 'INSTANCE' && this._nativeImmutable) throw new Error('Native Figma: cannot appendChild to INSTANCE');
  return appendChild.call(this, child);
};
function lockInstances(node) {
  if (node.type === 'INSTANCE') node._nativeImmutable = true;
  node.children.forEach(lockInstances); return node;
}
Instance.prototype.getMainComponentAsync=async function(){return this.mainComponent;};
const nativeCreateInstance = Component.prototype.createInstance;
Component.prototype.createInstance = function() { return lockInstances(nativeCreateInstance.call(this)); };
const nativeClone = Instance.prototype.clone;
Instance.prototype.clone = function() { return lockInstances(nativeClone.call(this)); };
const nativeSwap = Instance.prototype.swapComponent;
Instance.prototype.swapComponent = function(master) {
  this._nativeImmutable = false;
  try { nativeSwap.call(this, master); } finally { lockInstances(this); }
};
const originalCopy = Base.prototype._copyPropertiesTo;
Base.prototype._copyPropertiesTo = function (copy) {
  originalCopy.call(this, copy); copy.componentPropertyReferences = { ...this.componentPropertyReferences };
};
const setProps = Instance.prototype.setProperties;
Instance.prototype.setProperties = function (values) {
  for (const key of Object.keys(values)) assert(this.componentProperties[key], `Unknown scoped property ${key}`);
  setProps.call(this, values);
  for (const n of this.findAll(() => true)) {
    const refs = n.componentPropertyReferences || {};
    if (Object.hasOwn(values, refs.characters) && n.type === 'TEXT') n.characters = String(values[refs.characters]);
    if (Object.hasOwn(values, refs.visible)) n.visible = values[refs.visible];
  }
};
function fixture() {
  const baseline = new Frame('Page 1'); baseline.type = 'PAGE'; baseline.id = '0:1';
  const pilot = new Frame('Pilot / Airdata Evolution'); pilot.type = 'PAGE'; pilot.id = '4034:84';
  const inventory = [['Button',15],['IconButton',15],['Input',8],['Textarea',9],['Badge',36],['Checkbox',12],['Radio',12],['Switch',12],['Select',8],['Combobox',10],['Alert',4],['Spinner',3],['Progress',12],['Breadcrumb',6],['Tabs',5],['Pagination',7],['Tooltip',4],['Popover',4],['Menu',8],['Dialog',8]];
  const byName = {};
  const fields = {
    Input: { LabelText:'TEXT', Placeholder:'TEXT', Value:'TEXT', Required:'BOOLEAN', Disabled:'BOOLEAN', HasErrorMessage:'BOOLEAN', ErrorMessage:'TEXT' },
    Select: { LabelText:'TEXT', ValueText:'TEXT', Required:'BOOLEAN' },
    Button: { Label:'TEXT' },
    Checkbox: { HasLabel:'BOOLEAN', Checked:'BOOLEAN', Indeterminate:'BOOLEAN', Disabled:'BOOLEAN' },
    Pagination: { Label:'TEXT' }
  };
  for (const [name,count] of inventory) {
    const s = new SetNode(name); byName[name] = s; baseline.appendChild(s);
    for (const [key,type] of Object.entries(fields[name] || {})) s.addComponentProperty(key, type, type === 'BOOLEAN' ? false : name==='Input'&&key==='Placeholder'?'user@airdata.aero':'');
    const names = name === 'Input' ? ['default','hover','focus','disabled','readonly'].map(state=>`Size=md, State=${state}, Validation=default`).concat(['Size=md, State=default, Validation=error'])
      : name === 'Select' ? ['Size=md, State=default, Validation=default']
      : name === 'Button' ? ['Variant=primary, Size=md','Variant=secondary, Size=md']
      : name === 'Checkbox' ? ['Size=sm, State=default','Size=sm, State=disabled']
      : name === 'Pagination' ? ['page','current','ellipsis','previous','next'].map(x=>`ItemType=${x}, ItemState=default`) : [];
    for (let i=0;i<count;i++) {
      const c=new Component(names[i] || `Fixture=${i}`); s.appendChild(c);
      const t=new Text('ItemLabel'); c.appendChild(t);
      if(name==='Checkbox'){const box=new Frame('ControlBox');box.resize(16,16);c.insertChild(0,box);}
      if(name==='Input'){
        t.name='LabelText';t.componentPropertyReferences={characters:Object.keys(s.componentPropertyDefinitions).find(k=>k.split('#')[0]==='LabelText')};const box=new Frame('InputBox');box.layoutMode='HORIZONTAL';box.primaryAxisAlignItems='CENTER';c.appendChild(box);
        const value=new Text('Placeholder');value.characters='user@airdata.aero';value.componentPropertyReferences={characters:Object.keys(s.componentPropertyDefinitions).find(k=>k.split('#')[0]==='Placeholder')};box.appendChild(value);
      }
    }
  }
  for(const [name,id] of Object.entries({Input:'1:657',Select:'9:103',Button:'1:548',Checkbox:'1:840',Pagination:'2004:121'}))byName[name].id=id;
  const source=fs.readFileSync(path.join(__dirname,'figma-pilot-desktop.js'),'utf8')+fs.readFileSync(path.join(__dirname,'figma-pilot-visual-repair.js'),'utf8');
  const tokenNames=new Set([...source.matchAll(/'(Semantic \/ Color \/ [^']+|Primitive \/ (?:Color|Space) \/ [^']+|Radius \/ [^']+)'/g)].map(m=>m[1]));
  const variables=[...tokenNames].map((name,i)=>({name,id:`var:${i}`}));
  const styles=['Typography / Body / Sm','Typography / Label / Sm','Typography / Heading / Lg','Typography / Heading / Md','Typography / Caption'].map((name,i)=>({name,id:`style:${i}`,fontName:{family:'Airdata UI',style:'Regular'}}));
  let creates=0;
  const create=ctor=>()=>{creates++;const n=new ctor();pilot.appendChild(n);return n;};
  const api={root:{children:[baseline,pilot]},currentPage:baseline,
    getNodeByIdAsync:async id=>[baseline,pilot,...baseline.findAll(()=>true),...pilot.findAll(()=>true)].find(n=>n.id===id)||null,
    setCurrentPageAsync:async p=>{api.currentPage=p;},getLocalTextStylesAsync:async()=>styles,loadFontAsync:async()=>{},
    createFrame:create(Frame),createSection:()=>{creates++;const n=new Frame('Section');n.type='SECTION';pilot.appendChild(n);return n;},createComponent:create(Component),createText:create(Text),createRectangle:()=>{creates++;const n=new Base('Rectangle','RECTANGLE');pilot.appendChild(n);return n;},
    createNodeFromSvg:svg=>{const n=new Frame('SVG');n.svg=svg;n.appendChild(new Base('Vector','VECTOR'));pilot.appendChild(n);creates++;return n;},
    combineAsVariants:(nodes,parent)=>{const s=new SetNode('Set');parent.appendChild(s);nodes.forEach(n=>s.appendChild(n));creates++;return s;},
    variables:{getLocalVariablesAsync:async()=>variables,setBoundVariableForPaint:(p,k,v)=>({...p,boundVariables:{[k]:{type:'VARIABLE_ALIAS',id:v.id}}})},
    viewport:{scrollAndZoomIntoView:()=>{}}
  };
  return {api,pilot,baseline,get creates(){return creates;}};
}
async function main(){
  const f=fixture(); const result=await buildAirdataPilotDesktop(f.api);
  assert.deepEqual(result.counts,{cellVariants:8,rowVariants:8,tableVariants:18,dateVariants:3,formVariants:2});
  assert(result.baselinePreserved);
  const tableSet=await f.api.getNodeByIdAsync(result.sets.tables);
  assert.equal(tableSet.children.length,18);
  const mixed=tableSet.children.find(n=>n.name==='State=populated, Density=comfortable, Selection=mixed');
  const bodyRows=mixed.children.filter(n=>n.name.startsWith('Booking'));
  assert.equal(bodyRows.length,4);
  assert.equal(bodyRows[3].mainComponent.variantProperties.State,'selected-disabled');
  assert.throws(()=>bodyRows[0].children[0].appendChild(new Frame('Forbidden')),/cannot appendChild to INSTANCE/);
  const review=await f.api.getNodeByIdAsync(result.reviewId);
  const repair=await repairAirdataPilotVisualQA(f.api,result);
  assert(repair.selectionGlyphs);assert(repair.formSpecimens);assert(repair.footerAlignment);
  const cells=await f.api.getNodeByIdAsync(result.sets.cells);
  for(const cell of cells.children.filter(n=>n.variantProperties.Kind==='selection')){
    assert(cell.children.some(n=>n.name==='Pilot Check'&&n.componentPropertyReferences.visible));
    assert(cell.children.some(n=>n.name==='Pilot Mixed'&&n.componentPropertyReferences.visible));
  }
  for(const table of tableSet.children)for(const footer of table.children.filter(n=>n.name==='Pagination')){
    assert.equal(footer.width,table.width);assert.equal(footer.primaryAxisSizingMode,'FIXED');assert.equal(footer.primaryAxisAlignItems,'MAX');
  }
  const forms=await f.api.getNodeByIdAsync(result.sets.forms);
  assert(forms.children.find(n=>n.variantProperties.Validation==='error').children.some(n=>n.name==='Pilot Error Message'));
  const repairAgain=await repairAirdataPilotVisualQA(f.api,result);assert(repairAgain.existing);assert.equal(repairAgain.createdNodeIds.length,0);
  const config=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../figma/pilot/pilot-config.json'),'utf8'));
  const baselineBefore=JSON.stringify(f.baseline,(key,value)=>key==='_parent'?undefined:value);
  const initial=await applyAirdataPilotConfig(f.api,config,result);assert.equal(initial.preservedDesignerEdits,0);
  const next=structuredClone(config);next.revision='test-002';next.reviewTitle='Updated Pilot';next.table.rows[0][0]='VN 999';next.form.reference='NEW123';
  const custom=mixed.children.find(n=>n.name==='Booking 2').children[1];const customKey=Object.keys(custom.componentProperties).find(k=>k.split('#')[0]==='Text');
  custom.setProperties({[customKey]:'Designer flight'});next.table.rows[1][0]='VJ 888';
  const updated=await applyAirdataPilotConfig(f.api,next,result);assert(updated.updated>0);assert.equal(updated.preservedDesignerEdits,1);assert.equal(custom.componentProperties[customKey].value,'Designer flight');
  const headerText=review.children.find(n=>n.type==='TEXT');assert.equal(headerText.characters,'Updated Pilot');
  const unchanged=await applyAirdataPilotConfig(f.api,next,result);assert.equal(unchanged.updated,0);assert.equal(unchanged.preservedDesignerEdits,1);
  assert.equal(JSON.stringify(f.baseline,(key,value)=>key==='_parent'?undefined:value),baselineBefore);
  const invalid=structuredClone(config);invalid.table.rows.pop();await assert.rejects(()=>applyAirdataPilotConfig(f.api,invalid,result),/4 dòng/);assert.equal(headerText.characters,'Updated Pilot');
  assert.throws(()=>validatePilotConfig({...config,script:'danger'}),/root/);
  assert.throws(()=>validatePilotConfig({...config,targetFileKey:'other'}),/khác/);
  f.api.fileKey='other';await assert.rejects(()=>applyAirdataPilotConfig(f.api,config,result),/sai file/);delete f.api.fileKey;
  f.api.loadFontAsync=async()=>{throw Error('Config font unavailable');};await assert.rejects(()=>applyAirdataPilotConfig(f.api,config,result),/font unavailable/);assert.equal(headerText.characters,'Updated Pilot');f.api.loadFontAsync=async()=>{};
  let currentConfig=config;
  const handler=createConfigHandler(()=>currentConfig);
  function request(url='/pilot-config.json',method='GET',host='localhost:43821',origin='null'){
    const response={writeHead(status,headers){this.status=status;this.headers=headers;},end(body){this.body=body;}};handler({url,method,headers:{host,origin}},response);return response;
  }
  assert.equal(request().status,200);currentConfig=next;assert.equal(JSON.parse(request().body).revision,'test-002');
  currentConfig=invalid;assert.equal(request().status,422);assert.equal(request('/health').status,200);
  assert.equal(request('/private').status,404);assert.equal(request(undefined,'POST').status,405);
  assert.equal(request(undefined,'GET','evil.test:43821').status,403);assert.equal(request(undefined,'GET',undefined,'https://evil.test').status,403);
  assert.equal(request(undefined,'OPTIONS').status,204);
  console.log('PASS: JSON validation; content updates; designer preservation; identical rerun; wrong-file/font preflight; baseline unchanged; read-only bridge routing, origin/host restrictions, live config reload.');
  const text=review.findAllWithCriteria({types:['TEXT']})[0];text.characters='Designer edit';
  const unmanaged=new Frame('Designer notes');review.appendChild(unmanaged);
  const before=f.creates;const rerun=await buildAirdataPilotDesktop(f.api);
  assert(rerun.existing);assert.equal(f.creates,before);assert.equal(text.characters,'Designer edit');assert(review.children.includes(unmanaged));
  const failed=fixture();failed.api.loadFontAsync=async()=>{throw new Error('Missing font');};
  await assert.rejects(()=>buildAirdataPilotDesktop(failed.api),/Missing font/);assert.equal(failed.creates,0);
  const missing=fixture();const find=missing.api.getNodeByIdAsync;missing.api.getNodeByIdAsync=id=>id==='1:657'?null:find(id);
  await assert.rejects(()=>buildAirdataPilotDesktop(missing.api),/Missing source input/);assert.equal(missing.creates,0);
  const partial=fixture();partial.pilot.appendChild(new SetNode('Pilot / Cell'));
  await assert.rejects(()=>buildAirdataPilotDesktop(partial.api),/Partial pilot/);assert.equal(partial.creates,0);
  const recovery=fixture();const recoveredCellSet=new SetNode('Pilot / Cell');recoveredCellSet.id='4042:814';recovery.pilot.appendChild(recoveredCellSet);
  const textKey=recoveredCellSet.addComponentProperty('Text','TEXT','Cell');
  for(const density of ['comfortable','compact'])for(const kind of ['head','body']){
    const c=new Component(`Kind=${kind}, Density=${density}`);recoveredCellSet.appendChild(c);
    const t=new Text('Cell Text');t.characters='Preserved helper edit';t.componentPropertyReferences={characters:textKey};c.appendChild(t);
  }
  const ids=recoveredCellSet.children.map(n=>n.id);
  const orphanRow=new Component('Density=comfortable, State=default');orphanRow.id='4042:815';recovery.pilot.appendChild(orphanRow);
  const orphanCheckbox=recovery.baseline.findOne(n=>n.name==='Size=sm, State=default').createInstance();orphanCheckbox.name='Checkbox';orphanCheckbox.id='4042:818';recovery.pilot.appendChild(orphanCheckbox);
  const recovered=await buildAirdataPilotDesktop(recovery.api);
  assert.equal(recovered.sets.cells,'4042:814');assert.equal(recoveredCellSet.children.length,8);
  for(const id of ids)assert(recoveredCellSet.children.some(n=>n.id===id));
  assert.equal(recoveredCellSet.children[0].children[0].characters,'Preserved helper edit');
  const saved=recovery.pilot.children.find(n=>n.name==='Recovery / Pilot attempt 4042');
  assert(saved.children.includes(orphanRow));assert(saved.children.includes(orphanCheckbox));
  console.log('PASS: complete construction under immutable-instance constraints; exact variant counts; selected+disabled; baseline and rerun preservation; preflight blocking; exact-ID recovery preserves existing cell IDs/text and both orphan nodes.');
  console.log('Host mocks do not validate native Figma layout or rendering.');
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={fixture,Base,Frame,Component,SetNode,Text,Instance};
