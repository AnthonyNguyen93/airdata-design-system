/* Hosted manager: same tested JS functions as the standalone runner. */
const PILOT_PLUGIN_ID='58a39ca2-f4b9-4fe4-a952-1625a65914cd';
figma.showUI(__html__,{width:460,height:640});
figma.root.setRelaunchData({[PILOT_PLUGIN_ID]:'Hoàn thiện và cập nhật pilot Airdata'});
let pilotBusy=false;
function postPilotProgress(message){figma.ui.postMessage({type:'PROGRESS',message});}
async function baselinePilotSnapshot(){
  const baseline=await figma.getNodeByIdAsync('0:1');if(!baseline||baseline.type!=='PAGE')throw new Error('Thiếu baseline.');
  await baseline.loadAsync();
  const sets=baseline.findAllWithCriteria({types:['COMPONENT_SET']});
  if(sets.length!==20||sets.reduce((a,n)=>a+n.children.length,0)!==198)throw new Error('Baseline khác mốc 20 bộ/198 variants.');
  return sets.map(n=>n.id+':'+n.children.map(c=>c.id).join(',')).sort().join('|');
}
async function inspectAirdataPilot(){
  const page=figma.root.children.find(p=>p.name==='Pilot / Airdata Evolution');if(!page)throw new Error('Thiếu page Pilot.');
  await figma.setCurrentPageAsync(page);figma.skipInvisibleInstanceChildren=false;
  const types=await repairAirdataPilotTypography(figma,false);
  const wiredInput=page.children.find(n=>n.name==='Pilot / Input (wired)');
  const wiredCheckbox=page.children.find(n=>n.name==='Pilot / Checkbox (wired)');
  return {typography:types,inputReady:Boolean(wiredInput&&wiredInput.type==='COMPONENT_SET'&&wiredInput.children.length===16&&wiredInput.getPluginData('airdataWiredInput')==='v1'),checkboxReady:Boolean(wiredCheckbox&&wiredCheckbox.type==='COMPONENT_SET'&&wiredCheckbox.children.length===12&&(wiredCheckbox.id==='4072:1973'||wiredCheckbox.getPluginData('airdataWiredCheckbox')==='v1')),baselinePreserved:true};
}
figma.ui.onmessage=async message=>{
  if(!message||!['CHECK','APPLY','CONFIG'].includes(message.type)||pilotBusy)return;
  pilotBusy=true;const mutations=[];
  try{
    if(figma.fileKey&&figma.fileKey!=='MMpjP9AnveDuv43uqRxMsQ')throw new Error('Mở plugin trong đúng file Airdata DS.');
    if(message.type==='CONFIG')validatePilotConfig(message.config);
    const before=await baselinePilotSnapshot();
    if(message.type==='CHECK'){
      const audit=await inspectAirdataPilot();figma.ui.postMessage({type:'RESULT',action:'CHECK',audit});return;
    }
    // Ordinary content updates do not rebuild helpers or rerun expensive construction QA.
    if(message.type==='CONFIG'){
      const audit=await inspectAirdataPilot();
      const review=await figma.getNodeByIdAsync('4045:2339');
      if(audit.inputReady&&audit.checkboxReady&&audit.typography.remaining===0&&review&&review.getPluginData('airdataPilotComplete')==='v2'){
        const config=await applyAirdataPilotConfig(figma,message.config,{reviewId:'4045:2339'});
        if(await baselinePilotSnapshot()!==before)throw new Error('Baseline inventory thay đổi ngoài dự kiến.');
        figma.ui.postMessage({type:'RESULT',action:'CONFIG',fastUpdate:true,config,audit,baselinePreserved:true});return;
      }
    }
    postPilotProgress('Đang hoàn thiện text style và Checkbox...');
    const typography=await repairAirdataPilotTypography(figma,true);mutations.push(...typography.mutatedNodeIds);
    const checkbox=await wireAirdataPilotCheckboxes(figma);mutations.push(...checkbox.createdNodeIds,...checkbox.mutatedNodeIds);
    postPilotProgress('Đang nối Value/Placeholder và giữ nội dung sửa tay...');
    const input=await wireAirdataPilotInputs(figma);mutations.push(...input.createdNodeIds,...input.mutatedNodeIds);
    postPilotProgress('Đang tự kiểm tra 80 trường hợp Input/Checkbox...');
    const inputQA=await verifyAirdataPilotInputWiring(figma,input.setId);
    const checkboxQA=await verifyAirdataPilotCheckboxWiring(figma,checkbox.setId);
    postPilotProgress('Đang kiểm tra JSON và giữ sửa tay trên bản sao dùng để test...');
    const integration=await verifyAirdataPilotConfigIntegration(figma,PILOT_DEFAULT_CONFIG);
    let config=null;
    if(message.type==='CONFIG'){
      postPilotProgress('Đang áp dụng cấu hình đã chọn...');
      config=await applyAirdataPilotConfig(figma,message.config,{reviewId:'4045:2339'});mutations.push(...config.mutatedNodeIds);
    }
    if(await baselinePilotSnapshot()!==before)throw new Error('Baseline inventory thay đổi ngoài dự kiến.');
    const review=await figma.getNodeByIdAsync('4045:2339');
    if(review&&review.type==='FRAME'){review.setRelaunchData({[PILOT_PLUGIN_ID]:'Hoàn thiện và cập nhật pilot Airdata'});mutations.push(review.id);}
    const audit=await inspectAirdataPilot();
    figma.ui.postMessage({type:'RESULT',action:message.type,typography,input,checkbox,inputQA,checkboxQA,integration,config,audit,baselinePreserved:true,createdOrMutatedNodeIds:mutations,nativeVisualQAPending:true});
  }catch(error){figma.ui.postMessage({type:'ERROR',message:String(error.message||error),createdOrMutatedNodeIds:mutations});}
  finally{pilotBusy=false;}
};
