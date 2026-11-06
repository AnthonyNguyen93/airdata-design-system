/* Reconcile functional Checkbox helpers; never touch the production set. */
async function wireAirdataPilotCheckboxes(figma, options = {}) {
  const page=figma.root.children.find(p=>p.name==='Pilot / Airdata Evolution');
  if(!page)throw new Error('Thiếu page Pilot.');
  await figma.setCurrentPageAsync(page);figma.skipInvisibleInstanceChildren=false;
  const ids=options.sets||{cells:'4042:814',rows:'4045:966',tables:'4045:2249'};
  const cells=await figma.getNodeByIdAsync(ids.cells),rows=await figma.getNodeByIdAsync(ids.rows),tables=await figma.getNodeByIdAsync(ids.tables);
  for(const set of [cells,rows,tables])if(!set||set.type!=='COMPONENT_SET'||set.parent!==page)throw new Error('Sai master Checkbox pilot.');
  const source=await figma.getNodeByIdAsync('1:840');
  if(!source||source.type!=='COMPONENT_SET'||source.children.length!==12)throw new Error('Sai mốc Checkbox baseline.');
  let wired=page.children.find(n=>n.name==='Pilot / Checkbox (wired)');
  if(wired&&(wired.type!=='COMPONENT_SET'||wired.children.length!==12||(wired.id!=='4072:1973'&&wired.getPluginData('airdataWiredCheckbox')!=='v1')))throw new Error('Checkbox pilot chưa hoàn chỉnh hoặc không thuộc runner.');
  const createdNodeIds=[],mutatedNodeIds=[];
  if(!wired){
    const check=cells.findOne(n=>n.name==='Pilot Check'),mixed=cells.findOne(n=>n.name==='Pilot Mixed');
    if(!check||!mixed)throw new Error('Thiếu vector dấu chọn.');
    const fonts=new Map();for(const t of source.findAllWithCriteria({types:['TEXT']}))for(const seg of t.getStyledTextSegments(['fontName']))fonts.set(JSON.stringify(seg.fontName),seg.fontName);
    for(const font of fonts.values())await figma.loadFontAsync(font);
    wired=source.clone();page.appendChild(wired);wired.name='Pilot / Checkbox (wired)';
    let right=0;for(const n of page.children)if(n!==wired)right=Math.max(right,n.x+n.width);wired.x=right+160;wired.y=80;
    const defs=wired.componentPropertyDefinitions;
    const checkedKey=Object.keys(defs).find(k=>k.split('#')[0]==='Checked'),mixedKey=Object.keys(defs).find(k=>k.split('#')[0]==='Indeterminate');
    if(!checkedKey||!mixedKey)throw new Error('Thiếu property Checked/Indeterminate.');
    for(const variant of wired.children){
      const box=variant.children.find(n=>n.name==='ControlBox');if(!box||box.type!=='FRAME')throw new Error('Thiếu ControlBox.');
      for(const [sourceMark,name,key] of [[check,'Checked mark',checkedKey],[mixed,'Indeterminate mark',mixedKey]]){
        const mark=sourceMark.clone();box.appendChild(mark);mark.name=name;mark.componentPropertyReferences={visible:key};mark.visible=false;
        if(mark.width!==box.width)mark.rescale(box.width/mark.width);mark.x=0;mark.y=0;mark.opacity=variant.name.includes('State=disabled')?0.5:1;
      }
    }
    wired.description='EXPERIMENTAL pilot Checkbox. Checked/Indeterminate directly control visible vector marks. Indeterminate layers above Checked when both are true. Original baseline remains unchanged.';
    wired.setPluginData('airdataWiredCheckbox','v1');createdNodeIds.push(wired.id,...wired.findAll(()=>true).map(n=>n.id));
  }
  let swapped=0;
  for(const set of [cells,rows,tables])for(const i of set.findAllWithCriteria({types:['INSTANCE']})){
    if(i.name!=='Selection')continue;
    const main=await i.getMainComponentAsync();if(!main||!main.parent||main.parent.id!==source.id)continue;
    const next=wired.children.find(c=>c.name===main.name);if(!next)throw new Error('Thiếu variant Checkbox tương ứng.');
    const props={};for(const [k,v] of Object.entries(i.componentProperties))if(v.type==='BOOLEAN')props[k]=v.value;
    i.swapComponent(next);i.setProperties(props);mutatedNodeIds.push(i.id);swapped++;
  }
  for(const c of cells.children)for(const mark of c.children)if(['Pilot Check','Pilot Mixed'].includes(mark.name)){
    if(mark.visible||Object.keys(mark.componentPropertyReferences).length){mark.componentPropertyReferences={};mark.visible=false;mutatedNodeIds.push(mark.id);}
  }
  return {setId:wired.id,variants:wired.children.length,swapped,createdNodeIds,mutatedNodeIds};
}
async function verifyAirdataPilotCheckboxWiring(figma,setId){
  const set=await figma.getNodeByIdAsync(setId);if(!set||set.type!=='COMPONENT_SET'||set.children.length!==12)throw new Error('Thiếu Checkbox wired.');
  const defs=set.componentPropertyDefinitions,keys=Object.keys(defs);
  const ck=keys.find(k=>k.split('#')[0]==='Checked'),mk=keys.find(k=>k.split('#')[0]==='Indeterminate');
  if(!ck||!mk)throw new Error('Thiếu Checked/Indeterminate.');
  let passed=0;const temporaryNodeIds=[];
  for(const c of set.children)for(const state of [[false,false],[true,false],[false,true],[true,true]]){
    const i=c.createInstance();temporaryNodeIds.push(i.id);
    try{i.setProperties({[ck]:state[0],[mk]:state[1]});const a=i.findOne(n=>n.name==='Checked mark'),b=i.findOne(n=>n.name==='Indeterminate mark');if(!a||!b||a.visible!==state[0]||b.visible!==state[1])throw new Error('Checkbox không khớp property.');passed++;}finally{i.remove();}
  }
  return {passed,total:48,temporaryNodeIds,removedNodeIds:temporaryNodeIds};
}
if(typeof module!=='undefined')module.exports={wireAirdataPilotCheckboxes,verifyAirdataPilotCheckboxWiring};
