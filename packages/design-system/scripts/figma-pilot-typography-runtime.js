async function repairAirdataPilotTypography(figma, apply = true, options = {}) {
  const page=figma.root.children.find(p=>p.name==='Pilot / Airdata Evolution');
  if(!page)throw new Error('Thiếu page Pilot.');
  await figma.setCurrentPageAsync(page);figma.skipInvisibleInstanceChildren=false;
  const ids=options.ids||['4045:2249','4045:2338','4045:2265'];
  const sets=[];for(const id of ids){const n=await figma.getNodeByIdAsync(id);if(!n||n.type!=='COMPONENT_SET'||n.parent!==page)throw new Error('Sai master Pilot.');sets.push(n);}
  const styles=await figma.getLocalTextStylesAsync();
  const body=styles.find(s=>s.name==='Typography / Body / Sm'),label=styles.find(s=>s.name==='Typography / Label / Md');
  if(!body||!label||body.fontName.family!=='Airdata UI'||label.fontName.family!=='Airdata UI')throw new Error('Thiếu text style Airdata.');
  const targets=[],skipped=[],boxes=[];
  for(const set of sets)for(const t of set.findAllWithCriteria({types:['TEXT']})){
    if(t.textStyleId||!['PageNumber','ValueText'].includes(t.name))continue;
    const f=t.fontName;
    const style=f!==figma.mixed&&f.family==='Airdata UI'&&t.fontSize===14?(t.name==='PageNumber'&&f.style==='SemiBold'?label:t.name==='ValueText'&&f.style==='Regular'?body:null):null;
    if(style)targets.push({node:t,style});else skipped.push(t.id);
  }
  for(const set of sets.slice(1))for(const c of set.children){
    const input=c.findOne(n=>n.type==='INSTANCE'&&n.name==='Input');
    if(!input)continue;const box=input.children.find(n=>n.type==='FRAME'&&n.name==='InputBox');
    if(box&&box.primaryAxisAlignItems==='CENTER')boxes.push(box);
  }
  const mutatedNodeIds=[];
  if(apply){
    const fonts=new Map();for(const t of targets)fonts.set(JSON.stringify(t.style.fontName),t.style.fontName);
    for(const font of fonts.values())await figma.loadFontAsync(font);
    for(const target of targets){const before=target.node.characters;await target.node.setTextStyleIdAsync(target.style.id);if(target.node.characters!==before)throw new Error('Text thay đổi ngoài dự kiến.');mutatedNodeIds.push(target.node.id);}
    for(const box of boxes){box.primaryAxisAlignItems='MIN';mutatedNodeIds.push(box.id);}
  }
  let remaining=0;for(const set of sets)for(const t of set.findAllWithCriteria({types:['TEXT']}))if(!t.textStyleId&&['PageNumber','ValueText'].includes(t.name))remaining++;
  return {styleTargets:targets.length,alignmentTargets:boxes.length,remaining,skipped,createdNodeIds:[],mutatedNodeIds};
}
if(typeof module!=='undefined')module.exports={repairAirdataPilotTypography};
