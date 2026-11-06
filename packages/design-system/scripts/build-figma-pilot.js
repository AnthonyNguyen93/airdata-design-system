/* Build isolated Desktop runner + read-only local configuration bridge. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const output=path.resolve(__dirname,'../figma/pilot/plugin');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const ui=read('figma-pilot-config-ui.html');
for(const m of ui.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
const code=['figma-pilot-desktop.js','figma-pilot-visual-repair.js','figma-pilot-input-runtime.js','figma-pilot-checkbox-runtime.js','figma-pilot-typography-runtime.js','figma-pilot-config.js'].map(read).join('\n')+`
figma.showUI(__html__,{width:460,height:620});
let building=false;
figma.ui.onmessage=async message=>{
 if(message.type!=='UPDATE_PILOT_CONFIG'||building)return;
 building=true;
 try{
  validatePilotConfig(message.config);
  if(figma.fileKey&&figma.fileKey!==message.config.targetFileKey)throw new Error('Đang mở sai file Figma.');
  const result=await buildAirdataPilotDesktop(figma);
  const visualRepair=await repairAirdataPilotVisualQA(figma,result);
  const checkboxRepair=await wireAirdataPilotCheckboxes(figma,result);
  const checkboxQA=await verifyAirdataPilotCheckboxWiring(figma,checkboxRepair.setId);
  const typography=await repairAirdataPilotTypography(figma,true,{ids:result.sets?[result.sets.tables,result.sets.forms,result.sets.datePicker]:undefined});
  const inputRepair=await wireAirdataPilotInputs(figma,{reviewId:result.reviewId,...(result.sets?{formsId:result.sets.forms,datesId:result.sets.datePicker}:{})});
  const inputQA=await verifyAirdataPilotInputWiring(figma,inputRepair.setId);
  const config=await applyAirdataPilotConfig(figma,message.config,result);
  figma.ui.postMessage({type:'RESULT',payload:{...result,visualRepair,typography,checkboxRepair,checkboxQA,inputRepair,inputQA,config}});
 }catch(error){figma.ui.postMessage({type:'ERROR',message:String(error.message||error)});}
 finally{building=false;}
};
`;
new vm.Script(code);
fs.mkdirSync(path.join(output,'bridge'),{recursive:true});
fs.writeFileSync(path.join(output,'code.js'),code);
fs.writeFileSync(path.join(output,'ui.html'),ui);
fs.writeFileSync(path.join(output,'manifest.json'),JSON.stringify({name:'Airdata — Evolution Pilot',id:'airdata-evolution-pilot',api:'1.0.0',main:'code.js',ui:'ui.html',editorType:['figma'],networkAccess:{allowedDomains:['none'],devAllowedDomains:['http://localhost:43821']}},null,2)+'\n');
fs.copyFileSync(path.resolve(__dirname,'../figma/pilot/pilot-config.json'),path.join(output,'pilot-config.json'));
fs.writeFileSync(path.join(output,'bridge/server.js'),read('figma-pilot-bridge.js'));
fs.writeFileSync(path.join(output,'bridge/figma-pilot-config.js'),read('figma-pilot-config.js'));
fs.writeFileSync(path.join(output,'Start_Airdata_Update.cmd'),'@echo off\r\ncd /d "%~dp0"\r\nwhere node >nul 2>nul\r\nif errorlevel 1 (\r\n echo Node.js is not installed. Use the JSON file picker inside the Figma plugin.\r\n pause\r\n exit /b 1\r\n)\r\nnode "bridge\\server.js" "pilot-config.json"\r\npause\r\n');
console.log('Built stable pilot runner, configuration, and localhost bridge.');
