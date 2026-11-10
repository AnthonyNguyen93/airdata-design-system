/* Targeted source/bundle regression with host mocks. NOT native Figma QA. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {prepared,spec}=require('./verify-figma-screen-composer');
const code=fs.readFileSync(process.argv[2] || path.resolve(__dirname,'../figma/integrated-runner/code.js'),'utf8');
const context={figma:{showUI(){},ui:{},root:{setRelaunchData(){}}},__html__:'',console,setTimeout};
vm.runInNewContext(code,context); // Test exact integrated bundle, not a copied repair function.
const compose=context.composeAirdataScreens;
const key=(n,name)=>Object.keys(n.componentProperties).find(k=>k.split('#')[0]===name);
async function main(){
 const f=await prepared(),first=await compose(f.api,spec),page=await f.api.getNodeByIdAsync(first.pageId);
 const ids=page.children.map(n=>n.id),cases=[spec.screens[0].searchValue,'A','H',''];
 const expected=[];
 for(let i=0;i<4;i++){
  const root=page.children[i],search=root.children.find(n=>n.name==='Filters / linked components').children.find(n=>n.name.startsWith('Search'));
  const labelKey=key(search,'LabelText'),valueKey=key(search,'Value');
  search.setProperties({[valueKey]:cases[i],[labelKey]:'Nhãn designer '+i});
  const text=search.children.find(n=>n.name==='InputBox').children.find(n=>n.type==='TEXT');
  text.characters=i%2?'H':'A';text.textAutoResize='NONE';
  const table=root.children.find(n=>n.name==='Results / populated');
  const cell=table.children.find(n=>n.name==='Booking 3').children[2];const textKey=key(cell,'Text');
  cell.setProperties({[textKey]:'Nội dung designer '+i});
  const header=table.children.find(n=>n.name==='Header').children[1];const headerKey=key(header,'Text');header.setProperties({[headerKey]:'Tiêu đề designer '+i});
  let valueWrites=0;const original=search.setProperties.bind(search);
  search.setProperties=values=>{if(Object.hasOwn(values,valueKey))valueWrites++;return original(values);};
  expected.push({search,text,valueKey,labelKey,cell,textKey,header,headerKey,writes:()=>valueWrites});
 }
 for(let run=0;run<2;run++){
  const result=await compose(f.api,spec);assert.equal(result.created,0);assert.equal(result.reused,4);
  assert.deepEqual(page.children.map(n=>n.id),ids);
  assert.deepEqual(expected.map(e=>e.search.componentProperties[e.valueKey].value),cases,'Existing designer Value was overwritten');
  for(let i=0;i<4;i++){
   const e=expected[i];assert.equal(e.search.componentProperties[e.valueKey].value,cases[i]);
   assert.equal(e.text.characters,cases[i]);assert.equal(e.writes(),0,'Reused Value must not be rewritten');
   assert.equal(e.search.componentProperties[e.labelKey].value,'Nhãn designer '+i);
   assert.equal(e.cell.componentProperties[e.textKey].value,'Nội dung designer '+i);
   assert.equal(e.header.componentProperties[e.headerKey].value,'Tiêu đề designer '+i);
  }
 }
 console.log('PASS (host mocks only): exact integrated patch preserves full Vietnamese Value, intentional A/H, empty Value, custom labels/cells/headers; no reused Value writes; two reruns create=0/reuse=4 with unchanged mock IDs.');
 console.log('No native Figma execution, PNG inspection or resize acceptance was performed.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
