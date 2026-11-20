/* Add static types without changing the shared JavaScript runtime behavior. */
const header=`
type PilotConfig={schemaVersion:number;revision:string;targetFileKey:string;reviewTitle:string;table:{headers:string[];rows:string[][]};form:{reference:string;departureDate:string;origin:string;destination:string;requiredMessage:string}};
type PilotConfigBuild={reviewId:string;sets?:{tables:string;forms:string;datePicker:string}};
type PilotInputOptions={reviewId?:string;formsId?:string;datesId?:string};
type PilotCheckboxOptions={sets?:{cells:string;rows:string;tables:string}};
type PilotOperation={node:TextNode|InstanceNode;key:string;value:string;original:string};
type PilotInputTarget={node:SceneNode|undefined;content:string;main?:ComponentNode|null;display?:string};
function pilotVariants(set:ComponentSetNode):ComponentNode[]{
 const result:ComponentNode[]=[];for(const node of set.children){if(node.type!=='COMPONENT')throw Error('Unexpected non-component variant');result.push(node);}return result;
}
function pilotFrame(node:SceneNode|null|undefined):FrameNode{if(!node||node.type!=='FRAME')throw Error('Missing frame');return node;}
function pilotInstance(node:SceneNode|null|undefined):InstanceNode{if(!node||node.type!=='INSTANCE')throw Error('Missing instance');return node;}
function pilotText(node:SceneNode|null|undefined):TextNode{if(!node||node.type!=='TEXT')throw Error('Missing text');return node;}
`;
function annotate(file,s){
 s=s.replace(/^if\s*\(typeof module[^\n]+$/gm,'');
 // Every get below already has a matching runtime ownership/type check.
 s=s.replace(/await figma\.getNodeByIdAsync\(([^\n()]+)\)/g,(all,arg)=>{
   const type=arg.includes('reviewId')||arg.includes('4045:2339')?'FrameNode':arg==="'0:1'"?'PageNode':'ComponentSetNode';
   return '('+all+' as '+type+')';
 });
 s=s.replace(/function validatePilotConfig\(config\)/g,'function validatePilotConfig(config:PilotConfig)');
 s=s.replace('const object = value =>','const object = (value:unknown):value is Record<string,unknown> =>');
 s=s.replace('const keys = (value, expected, path) =>','const keys = (value:unknown, expected:string[], path:string) =>');
 s=s.replace('const string = (value, max, path) =>','const string = (value:unknown, max:number, path:string) =>');
 s=s.replace('config.form[key]', 'config.form[key as keyof PilotConfig[\'form\']]');
 s=s.replace('async function applyAirdataPilotConfig(figma, config, buildResult)','async function applyAirdataPilotConfig(figma:PluginAPI, config:PilotConfig, buildResult:PilotConfigBuild)');
 s=s.replace('const operations=[];','const operations:PilotOperation[]=[];');
 s=s.replace('function property(node,name,value,original)','function property(node:SceneNode|undefined,name:string,value:string,original:string)');
 s=s.replace('function text(node,value,original)','function text(node:SceneNode|undefined,value:string,original:string)');
 s=s.replace('async function inputValue(node,value,original)','async function inputValue(node:SceneNode|undefined,value:string,original:string)');
 s=s.replace("const main=await node.getMainComponentAsync();", "if(!node||node.type!=='INSTANCE')throw Error('Missing Input'); const main=await node.getMainComponentAsync();");
 s=s.replace('async function wireAirdataPilotInputs(figma, options = {})','async function wireAirdataPilotInputs(figma:PluginAPI, options:PilotInputOptions = {})');
 s=s.replace('async function verifyAirdataPilotInputWiring(figma, setId)','async function verifyAirdataPilotInputWiring(figma:PluginAPI, setId:string)');
 s=s.replace('function prop(node, name)','function prop(node:InstanceNode|ComponentSetNode, name:string)');
 if(file==='figma-pilot-input-runtime.js'){
   s=s.replace('const targets = [];','const targets:PilotInputTarget[] = [];');
   s=s.replace('const normalize=name=>','const normalize=(name:string)=>');
   s=s.replace('function restoreRefs(original, copy)', 'function restoreRefs(original:SceneNode, copy:SceneNode)');
   s=s.replace('for (const original of source.children)', 'for (const original of pilotVariants(source))');
   s=s.replace('const values = {};','const values:Record<string,string|boolean> = {};');
   s=s.replace("const key = Object.keys(defs)","const key = Object.keys(defs)");
   s=s.replace("const originals = [...wired.children];","const originals = pilotVariants(wired);");
   s=s.replace("[[value,'value',valueKey],[hint,'placeholder',placeholderKey]])", "[[value,'value',valueKey],[hint,'placeholder',placeholderKey]] as const)");
   s=s.replace('wired.children.forEach','pilotVariants(wired).forEach');
   s=s.replace('wired.children.find','pilotVariants(wired).find');
   s=s.replace('const state = item.main.variantProperties;',"if(!item.main||!item.main.parent||typeof item.display!=='string'||!input||input.type!=='INSTANCE')throw Error('Missing migration preflight');\n    const state = item.main.variantProperties||{};");
   s=s.replace('if (item.main.parent.id === wired.id) continue;',"if(!item.main||!item.main.parent)throw Error('Missing Input master');\n    if (item.main.parent.id === wired.id) continue;");
   s=s.replace("if (!item.main || (item.main.parent.id", "if (!item.main || !item.main.parent || (item.main.parent.id");
   s=s.replace('variant.variantProperties.State', '(variant.variantProperties||{}).State');
   s=s.replace('variant.variantProperties.Content', '(variant.variantProperties||{}).Content');
 }
 s=s.replace('async function wireAirdataPilotCheckboxes(figma, options = {})','async function wireAirdataPilotCheckboxes(figma:PluginAPI, options:PilotCheckboxOptions = {})');
 s=s.replace('async function verifyAirdataPilotCheckboxWiring(figma,setId)','async function verifyAirdataPilotCheckboxWiring(figma:PluginAPI,setId:string)');
 s=s.replace('async function repairAirdataPilotTypography(figma, apply = true, options = {})','async function repairAirdataPilotTypography(figma:PluginAPI, apply = true, options:{ids?:string[]} = {})');
 if(file==='figma-pilot-typography-runtime.js')s=s.replace('const targets=[],skipped=[],boxes=[];', 'const targets:{node:TextNode;style:TextStyle}[]=[],skipped:string[]=[],boxes:FrameNode[]=[];');
 s=s.replace('async function verifyAirdataPilotConfigIntegration(figma, config, options = {}, configApi = {validatePilotConfig,applyAirdataPilotConfig})','async function verifyAirdataPilotConfigIntegration(figma:PluginAPI, config:PilotConfig, options:PilotConfigBuild = {reviewId:\'4045:2339\'}, configApi = {validatePilotConfig,applyAirdataPilotConfig})');
 s=s.replace('const temporary=[],ids={};',"const temporary:SceneNode[]=[],ids={tables:'',forms:'',datePicker:''};");
 s=s.replace("for(const key of ['tables','forms','datePicker'])", "for(const key of ['tables','forms','datePicker'] as const)");
 if(file==='figma-pilot-checkbox-runtime.js')s=s.replace("[[check,'Checked mark',checkedKey],[mixed,'Indeterminate mark',mixedKey]])", "[[check,'Checked mark',checkedKey],[mixed,'Indeterminate mark',mixedKey]] as const)");
 // Narrow variant arrays: arbitrary frame children are rejected at runtime.
 s=s.replace(/\b(tables|forms|dates|sets\[1\]|sets\[2\]|set|wired)\.children/g,(all,n)=>'pilotVariants('+n+')');
 s=s.replace(/const fonts=new Map\(\)/g,'const fonts=new Map<string,FontName>()').replace(/const fonts = new Map\(\)/g,'const fonts = new Map<string,FontName>()');
 s=s.replace('const props={};','const props:Record<string,string|boolean>={};');
 s=s.replace('const mutations=[];','const mutations:string[]=[];');
 if(file==='figma-pilot-hosted-main.js')s=s.replace('function postPilotProgress(message)','function postPilotProgress(message:string)');

 s=s.replace('value && typeof value', 'Boolean(value) && typeof value');
 for(const name of ['box','header','flight','route','row']){
   s=s.replace(new RegExp('\\b'+name+'\\.children','g'),'pilotFrame('+name+').children');
 }
 s=s.replace(/\bbox\.primaryAxisAlignItems/g,'pilotFrame(box).primaryAxisAlignItems');
 s=s.replace(/\bbooking\.children/g,'pilotInstance(booking).children');
 s=s.replace(/\binput\.children/g,'pilotInstance(input).children');
 s=s.replace(/\bitem\.node\.findAllWithCriteria/g,'pilotInstance(item.node).findAllWithCriteria');
 s=s.replace(/\b(table|form|owner|c|n)\.variantProperties\./g,'($1.variantProperties||{}).');
 s=s.replace(/\bdisplay\.characters/g,'pilotText(display).characters');
 s=s.replace("text.fontName.family !== 'Airdata UI'", "(text.fontName===figma.mixed||text.fontName.family !== 'Airdata UI')");
 s=s.replace("pilotFrame(box).children.find(n => n.type === 'TEXT').characters", "pilotText(pilotFrame(box).children.find(n => n.type === 'TEXT')).characters");
 s=s.replace("const check=cells.findOne(n=>n.name==='Pilot Check'),mixed=cells.findOne(n=>n.name==='Pilot Mixed');", "const check=pilotFrame(cells.findOne(n=>n.name==='Pilot Check')),mixed=pilotFrame(cells.findOne(n=>n.name==='Pilot Mixed'));");
 s=s.replace('for(const c of cells.children)', 'for(const c of pilotVariants(cells))');
 s=s.replace("const input=pilotFrame(form.children.find(n=>n.name==='Flight Fields')).children[0];", "const input=pilotInstance(pilotFrame(form.children.find(n=>n.name==='Flight Fields')).children[0]);");
 s=s.replace("const input=form.children.find(n=>n.name==='Flight Fields').children[0];", "if(!form)throw Error('Missing default Form');const input=pilotInstance(pilotFrame(form.children.find(n=>n.name==='Flight Fields')).children[0]);");
 s=s.replace("const field=date.children.find(n=>n.type==='INSTANCE');", "const field=pilotInstance(date.children.find(n=>n.type==='INSTANCE'));" );
 s=s.replace("field.setPluginData('airdataPilotConfig:'+key,", "if(!key)throw Error('Missing Value');field.setPluginData('airdataPilotConfig:'+key,");
 s=s.replace("if(!visible||visible.characters", "if(!visible||visible.type!=='TEXT'||visible.characters");
 s=s.replace("input.findOne(n=>n.type==='TEXT'&&n.name==='Value').characters", "pilotText(input.findOne(n=>n.type==='TEXT'&&n.name==='Value')).characters");
 s=s.replace('String(error.message||error)', "(error instanceof Error?error.message:String(error))");
 s=s.replace('Object.keys(mark.componentPropertyReferences)', 'Object.keys(mark.componentPropertyReferences||{})');
 s=s.replace('boxes.push(box)', 'boxes.push(pilotFrame(box))');
 return s;
}
module.exports={header,annotate};
