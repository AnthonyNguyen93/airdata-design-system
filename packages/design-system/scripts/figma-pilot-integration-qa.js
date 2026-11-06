/* Exercise real config writes on disposable copies, never on the designer's board. */
async function verifyAirdataPilotConfigIntegration(figma, config, options = {}, configApi = {validatePilotConfig,applyAirdataPilotConfig}) {
  configApi.validatePilotConfig(config);
  const page=figma.root.children.find(p=>p.name==='Pilot / Airdata Evolution');
  if(!page)throw new Error('Thiếu page Pilot.');
  await figma.setCurrentPageAsync(page);
  const originalReview=await figma.getNodeByIdAsync(options.reviewId||'4045:2339');
  const originalIds=options.sets||{tables:'4045:2249',forms:'4045:2338',datePicker:'4045:2265'};
  const temporary=[],ids={};let createdCount=0;
  try{
    for(const key of ['tables','forms','datePicker']){
      const original=await figma.getNodeByIdAsync(originalIds[key]);
      if(!original||original.type!=='COMPONENT_SET'||original.parent!==page)throw new Error('Sai master để kiểm tra JSON.');
      const copy=original.clone();page.appendChild(copy);copy.x=original.x;copy.y=-20000;temporary.push(copy);ids[key]=copy.id;
      createdCount+=1+copy.findAll(()=>true).length;
    }
    const review=figma.createFrame();page.appendChild(review);review.name='Pilot / Table & Form Review';review.x=-20000;review.y=-20000;temporary.push(review);
    const title=originalReview.children.find(n=>n.type==='TEXT');if(!title)throw new Error('Thiếu title review.');review.appendChild(title.clone());createdCount+=2;
    const forms=await figma.getNodeByIdAsync(ids.forms),dates=await figma.getNodeByIdAsync(ids.datePicker);
    const form=forms.children.find(n=>n.variantProperties.Validation==='default');
    const input=form.children.find(n=>n.name==='Flight Fields').children[0];
    const valueKey=Object.keys(input.componentProperties).find(k=>k.split('#')[0]==='Value');
    if(!valueKey)throw new Error('Thiếu Value để kiểm tra.');
    // Only these disposable copies are declared managed for the test.
    input.setPluginData('airdataPilotConfig:'+valueKey,JSON.stringify(input.componentProperties[valueKey].value));
    for(const date of dates.children){const field=date.children.find(n=>n.type==='INSTANCE');const key=Object.keys(field.componentProperties).find(k=>k.split('#')[0]==='Value');field.setPluginData('airdataPilotConfig:'+key,JSON.stringify(field.componentProperties[key].value));}
    const first=JSON.parse(JSON.stringify(config));first.revision='qa-input-config-1';first.form.reference='QA123';first.form.departureDate='08/11/2026';
    const build={reviewId:review.id,sets:ids};
    await configApi.applyAirdataPilotConfig(figma,first,build);
    const display=input.findOne(n=>n.type==='TEXT'&&n.name==='Value');
    if(!display||display.characters!=='QA123')throw new Error('JSON chưa cập nhật Value hiển thị.');
    for(const date of dates.children){const visible=date.findOne(n=>n.type==='TEXT'&&n.name==='Value');if(!visible||visible.characters!=='08/11/2026')throw new Error('JSON date chưa hiển thị đúng.');}
    input.setProperties({[valueKey]:'Designer QA'});
    const second=JSON.parse(JSON.stringify(first));second.revision='qa-input-config-2';second.form.reference='QA456';
    const update=await configApi.applyAirdataPilotConfig(figma,second,build);
    if(input.findOne(n=>n.type==='TEXT'&&n.name==='Value').characters!=='Designer QA'||update.preservedDesignerEdits<1)throw new Error('JSON ghi đè nội dung sửa tay.');
    const repeat=await configApi.applyAirdataPilotConfig(figma,second,build);
    if(repeat.updated!==0)throw new Error('Chạy lại JSON chưa idempotent.');
    return {visibleValueUpdated:true,visibleDatesUpdated:3,designerEditPreserved:true,repeatUpdated:repeat.updated,temporaryRoots:temporary.map(n=>n.id),temporaryNodeCount:createdCount,temporaryArtifactsRemoved:true};
  }finally{for(const node of temporary.reverse())if(!node.removed)node.remove();}
}
if(typeof module!=='undefined')module.exports={verifyAirdataPilotConfigIntegration};
