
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
function resolveColorForConsumer(v:Variable,consumer?:SceneNode|PageNode):RGB{
 const round8=(c:number)=>Math.round(c*255)/255;
 try{
  const target=consumer||('currentPage'in figma?figma.currentPage:undefined);
  if(target&&typeof v.resolveForConsumer==='function'){
   const resolved=v.resolveForConsumer(target);
   const val=resolved?.value;
   if(typeof val==='object'&&val!==null&&'r'in val&&'g'in val&&'b'in val){
    return {r:round8(val.r),g:round8(val.g),b:round8(val.b)};
   }
  }
 }catch{}
 if(v.valuesByMode){
  for(const modeId of Object.keys(v.valuesByMode)){
   const val=v.valuesByMode[modeId];
   if(typeof val==='object'&&val!==null&&'r'in val&&'g'in val&&'b'in val){
    return {r:round8(val.r),g:round8(val.g),b:round8(val.b)};
   }
  }
 }
 return {r:1,g:1,b:1};
}
function boundColorPaint(v:Variable,consumer?:SceneNode|PageNode,opacity=1):SolidPaint{
 const color=resolveColorForConsumer(v,consumer);
 const bound=figma.variables.setBoundVariableForPaint({type:'SOLID',color,opacity},'color',v);
 return {...bound,opacity};
}

/* Declarative, bounded configuration. No expressions, arbitrary node IDs or JS. */
function validatePilotConfig(config:PilotConfig) {
  const object = (value:unknown):value is Record<string,unknown> => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  const keys = (value:unknown, expected:string[], path:string) => {
    if (!object(value) || Object.keys(value).some(k => !expected.includes(k)) || expected.some(k => !Object.prototype.hasOwnProperty.call(value,k))) throw new Error(`Cấu hình không hợp lệ: ${path}`);
  };
  const string = (value:unknown, max:number, path:string) => { if(typeof value!=='string'||!value.trim()||value.length>max)throw new Error(`Nội dung không hợp lệ: ${path}`); };
  keys(config,['schemaVersion','revision','targetFileKey','reviewTitle','table','form'],'root');
  if(config.schemaVersion!==1)throw new Error('Phiên bản cấu hình chưa được runner hỗ trợ.');
  if(config.targetFileKey!=='MMpjP9AnveDuv43uqRxMsQ')throw new Error('Cấu hình dành cho file Figma khác.');
  string(config.revision,80,'revision');string(config.reviewTitle,100,'reviewTitle');
  keys(config.table,['headers','rows'],'table');
  if(!Array.isArray(config.table.headers)||config.table.headers.length!==5)throw new Error('Cần đúng 5 tiêu đề cột.');
  config.table.headers.forEach((v,i)=>string(v,40,`header ${i}`));
  if(!Array.isArray(config.table.rows)||config.table.rows.length!==4)throw new Error('Cần đúng 4 dòng dữ liệu mẫu.');
  config.table.rows.forEach((row,i)=>{if(!Array.isArray(row)||row.length!==5)throw new Error(`Dòng ${i+1} cần 5 ô.`);row.forEach((v,j)=>string(v,80,`row ${i} col ${j}`));});
  keys(config.form,['reference','departureDate','origin','destination','requiredMessage'],'form');
  for(const key of Object.keys(config.form))string(config.form[key as keyof PilotConfig['form']],key==='requiredMessage'?140:70,`form.${key}`);
  if(JSON.stringify(config).length>12000)throw new Error('Cấu hình quá lớn.');
  return config;
}

async function applyAirdataPilotConfig(figma:PluginAPI, config:PilotConfig, buildResult:PilotConfigBuild) {
  validatePilotConfig(config);
  if(figma.fileKey&&figma.fileKey!==config.targetFileKey)throw new Error('Đang mở sai file Figma.');
  const page=figma.root.children.find(p=>p.name==='Pilot / Airdata Evolution');
  if(!page)throw new Error('Thiếu page Pilot.');
  await figma.setCurrentPageAsync(page);
  const review=(await figma.getNodeByIdAsync(buildResult.reviewId) as FrameNode);
  if(!review||review.parent!==page||review.name!=='Pilot / Table & Form Review')throw new Error('Không tìm thấy board Pilot đúng.');
  const ids=buildResult.sets||{tables:'4045:2249',forms:'4045:2338',datePicker:'4045:2265'};
  const tables=(await figma.getNodeByIdAsync(ids.tables) as ComponentSetNode),forms=(await figma.getNodeByIdAsync(ids.forms) as ComponentSetNode),dates=(await figma.getNodeByIdAsync(ids.datePicker) as ComponentSetNode);
  for(const set of [tables,forms,dates])if(!set||set.type!=='COMPONENT_SET'||set.parent!==page)throw new Error('Master Pilot không đúng; chưa cập nhật.');
  const defaults={headers:['Chuyến bay','Hành trình','Khởi hành','Trạng thái','Tổng tiền'],rows:[
    ['VN 216','HAN → SGN','08:30 · 06/11','Đã xác nhận','2.450.000 ₫'],
    ['VJ 503','HAN → DAD','09:15 · 06/11','Đã xuất vé','1.280.000 ₫'],
    ['QH 203','HAN → PQC','10:45 · 06/11','Chờ xuất vé','1.950.000 ₫'],
    ['VN 725','SGN → CXR','12:10 · 06/11','Không khả dụng','1.650.000 ₫']]};
  const operations:PilotOperation[]=[];
  function property(node:SceneNode|undefined,name:string,value:string,original:string){
    if(!node||node.type!=='INSTANCE')throw new Error(`Thiếu instance ${name}`);
    const keys=Object.keys(node.componentProperties).filter(k=>k.split('#')[0]===name);
    if(keys.length!==1)throw new Error(`Property ${name} thiếu hoặc không rõ.`);
    operations.push({node,key:keys[0],value,original});
  }
  function text(node:SceneNode|undefined,value:string,original:string){if(!node||node.type!=='TEXT')throw new Error('Thiếu text Pilot');operations.push({node,key:'characters',value,original});}
  text(review.children.find(n=>n.type==='TEXT'),config.reviewTitle,'Airdata · Pilot Review');
  for(const table of pilotVariants(tables)){
    const header=table.children.find(n=>n.name==='Header');if(!header)throw new Error('Thiếu Header');
    for(let i=1;i<6;i++)property(pilotFrame(header).children[i],'Text',config.table.headers[i-1],defaults.headers[i-1]);
    if((table.variantProperties||{}).State==='populated')for(let row=0;row<4;row++){
      const booking=table.children.find(n=>n.name===`Booking ${row+1}`);if(!booking)throw new Error('Thiếu dòng dữ liệu mẫu');
      for(let col=1;col<6;col++)property(pilotInstance(booking).children[col],'Text',config.table.rows[row][col-1],defaults.rows[row][col-1]);
    }
  }
  async function inputValue(node:SceneNode|undefined,value:string,original:string){
    if(!node||node.type!=='INSTANCE')throw Error('Missing Input'); const main=await node.getMainComponentAsync();
    const wired=main&&main.parent&&main.parent.name==='Pilot / Input (wired)';
    property(node,wired?'Value':'Placeholder',value,original);
  }
  for(const date of pilotVariants(dates))await inputValue(date.children.find(n=>n.type==='INSTANCE'),config.form.departureDate,'06/11/2026');
  for(const form of pilotVariants(forms)){
    const flight=form.children.find(n=>n.name==='Flight Fields'),route=form.children.find(n=>n.name==='Route Fields');
    if(!flight||!route)throw new Error('Thiếu nhóm trường Form');
    if((form.variantProperties||{}).Validation==='default')await inputValue(pilotFrame(flight).children[0],config.form.reference,'AD26HN');
    property(pilotFrame(flight).children[1],'ValueText',config.form.origin,'HAN · Nội Bài');
    property(pilotFrame(route).children[0],'ValueText',config.form.destination,'SGN · Tân Sơn Nhất');
    if((form.variantProperties||{}).Validation==='error')text(form.children.find(n=>n.name==='Pilot Error Message'),config.form.requiredMessage,'Vui lòng nhập mã đặt chỗ.');
  }
  // Resolve every target and load all unique fonts before applying any operation.
  const fonts=new Map<string,FontName>();
  for(const op of operations){const texts=op.node.type==='TEXT'?[op.node]:op.node.findAllWithCriteria({types:['TEXT']});
    for(const n of texts)for(const s of n.getStyledTextSegments(['fontName']))fonts.set(JSON.stringify(s.fontName),s.fontName);
  }
  for(const font of fonts.values())await figma.loadFontAsync(font);
  const changed=[],preserved=[];
  for(const op of operations){
    const current=op.node.type==='TEXT'?op.node.characters:op.node.componentProperties[op.key].value;
    const metadataKey=`airdataPilotConfig:${op.key}`;
    const previous=op.node.getPluginData(metadataKey);
    const managed=previous?JSON.parse(previous):op.original;
    if(current!==managed&&current!==op.value){preserved.push({id:op.node.id,property:op.key});continue;}
    if(current!==op.value){
      if(op.node.type==='TEXT')op.node.characters=op.value;else op.node.setProperties({[op.key]:op.value});
      changed.push({id:op.node.id,property:op.key});
    }
    op.node.setPluginData(metadataKey,JSON.stringify(op.value));
  }
  review.setPluginData('airdataPilotConfigRevision',config.revision);
  return {revision:config.revision,updated:changed.length,preservedDesignerEdits:preserved.length,
    changed,preserved,mutatedNodeIds:[review.id,...operations.map(op=>op.node.id)],nativeVisualQAPending:true};
}


/* Isolated Input adapter. Run in Desktop/hosted plugin with Airdata UI available. */
async function wireAirdataPilotInputs(figma:PluginAPI, options:PilotInputOptions = {}) {
  if (figma.fileKey && figma.fileKey !== 'MMpjP9AnveDuv43uqRxMsQ') throw new Error('Đang mở sai file Airdata.');
  const page = figma.root.children.find(p => p.name === 'Pilot / Airdata Evolution');
  if (!page) throw new Error('Thiếu page Pilot.');
  await figma.setCurrentPageAsync(page);
  figma.skipInvisibleInstanceChildren = false;
  const createdNodeIds = [], mutatedNodeIds = [];
  const review = (await figma.getNodeByIdAsync(options.reviewId || '4045:2339') as FrameNode);
  const forms = (await figma.getNodeByIdAsync(options.formsId || '4045:2338') as ComponentSetNode);
  const dates = (await figma.getNodeByIdAsync(options.datesId || '4045:2265') as ComponentSetNode);
  const source = (await figma.getNodeByIdAsync('1:657') as ComponentSetNode);
  for (const set of [forms, dates]) if (!set || set.type !== 'COMPONENT_SET' || set.parent !== page) throw new Error('Master Pilot không đúng.');
  if (!review || review.parent !== page || review.name !== 'Pilot / Table & Form Review' || !source || source.type !== 'COMPONENT_SET' || source.children.length !== 8) throw new Error('Sai mốc Input/Pilot.');
  const baseline = source.parent;
  if (!baseline || baseline.type !== 'PAGE') throw new Error('Sai vị trí baseline Input.');
  if (baseline.loadAsync) await baseline.loadAsync();
  const stamp = () => baseline.findAllWithCriteria({types:['COMPONENT_SET']}).map(s => s.id + ':' + s.children.map(c => c.id).join(',')).sort().join('|');
  const beforeBaseline = stamp();
  let wired = page.children.find(n => n.name === 'Pilot / Input (wired)');
  if (wired) {
    const complete=wired.type==='COMPONENT_SET'&&wired.getPluginData('airdataWiredInput')==='v1'&&pilotVariants(wired).length===16;
    const recoverable=wired.type==='COMPONENT_SET'&&((wired.id==='4075:2462'&&pilotVariants(wired).length===9)||wired.getPluginData('airdataWiredInput')==='building-v1');
    if(!complete&&!recoverable)throw new Error('Input pilot đang dở hoặc không thuộc runner này; giữ nguyên để rà soát.');
  }
  if(wired&&wired.type!=='COMPONENT_SET')throw new Error('Sai loại Input pilot.');
  function prop(node:InstanceNode|ComponentSetNode, name:string) {
    const defs = node.type === 'INSTANCE' ? node.componentProperties : node.componentPropertyDefinitions;
    const keys = Object.keys(defs).filter(k => k.split('#')[0] === name);
    if (keys.length !== 1) throw new Error('Property không rõ: ' + name);
    return keys[0];
  }
  const targets:PilotInputTarget[] = [];
  for (const owner of pilotVariants(dates)) targets.push({node:owner.children.find(n => n.type === 'INSTANCE'), content:'value'});
  for (const owner of pilotVariants(forms)) {
    const row = owner.children.find(n => n.name === 'Flight Fields');
    targets.push({node:row && pilotFrame(row).children[0], content:(owner.variantProperties||{}).Validation === 'error' ? 'placeholder' : 'value'});
  }
  for (const item of targets) {
    const input = item.node;
    if (!input || input.type !== 'INSTANCE') throw new Error('Thiếu Input pilot.');
    item.main = await input.getMainComponentAsync();
    if (!item.main || !item.main.parent || (item.main.parent.id !== source.id && (!wired || item.main.parent.id !== wired.id))) throw new Error('Input đã được designer thay master; giữ nguyên.');
    prop(input, 'Value'); prop(input, 'Placeholder');
    const box = pilotInstance(input).children.find(n => n.type === 'FRAME' && n.name === 'InputBox');
    const display = box && pilotFrame(box).children.find(n => n.type === 'TEXT');
    if (!display) throw new Error('Thiếu text InputBox.');
    item.display = pilotText(display).characters;
  }
  // Fonts and semantic paint tokens are resolved before creating or swapping anything.
  const fonts = new Map<string,FontName>();
  for (const text of source.findAllWithCriteria({types:['TEXT']})) for (const seg of text.getStyledTextSegments(['fontName'])) fonts.set(JSON.stringify(seg.fontName), seg.fontName);
  for (const item of targets) for (const text of pilotInstance(item.node).findAllWithCriteria({types:['TEXT']})) for (const seg of text.getStyledTextSegments(['fontName'])) fonts.set(JSON.stringify(seg.fontName), seg.fontName);
  for (const font of fonts.values()) await figma.loadFontAsync(font);
  const vars = await figma.variables.getLocalVariablesAsync();
  const primary = vars.find(v => v.name === 'Semantic / Color / Text / Primary');
  const disabled = vars.find(v => v.name === 'Semantic / Color / Text / Disabled');
  if (!primary || !disabled) throw new Error('Thiếu token màu chữ Airdata.');
  if (!wired || wired.getPluginData('airdataWiredInput')!=='v1') {
    if (!wired) {
      wired = source.clone(); page.appendChild(wired); wired.name = 'Pilot / Input (wired)';
      let right = 0;
      for (const n of page.children) if (n !== wired) right = Math.max(right, n.x + n.width);
      wired.x = right + 160; wired.y = 80;
      createdNodeIds.push(wired.id, ...wired.findAll(() => true).map(n => n.id));
    }
    const normalize=(name:string)=>name.replace(/, Content=(value|placeholder)$/,'');
    const sourceNames=source.children.map(c=>c.name);
    for(const c of pilotVariants(wired))if(c.type!=='COMPONENT'||!sourceNames.includes(normalize(c.name)))throw new Error('Partial Input có node lạ; giữ nguyên.');
    wired.setPluginData('airdataWiredInput','building-v1');
    // Native Figma drops property references on an individually cloned variant.
    function restoreRefs(original:SceneNode, copy:SceneNode) {
      const refs=original.componentPropertyReferences;
      if(refs&&Object.keys(refs).length)copy.componentPropertyReferences={...refs};
      mutatedNodeIds.push(copy.id);
      if('children' in original&&'children' in copy){
        if(original.children.length!==copy.children.length)throw new Error('Variant copy không khớp source.');
        for(let i=0;i<original.children.length;i++)restoreRefs(original.children[i],copy.children[i]);
      }
    }
    const valueKey = prop(source, 'Value'), placeholderKey = prop(source, 'Placeholder');
    for (const original of pilotVariants(source)) {
      const originalName = original.name;
      const candidates=pilotVariants(wired).filter(c=>normalize(c.name)===originalName&&!c.name.endsWith('Content=placeholder'));
      if(candidates.length!==1)throw new Error('Partial Input có variant trùng hoặc thiếu.');
      const value=candidates[0];
      let hint=pilotVariants(wired).find(c=>c.name===originalName+', Content=placeholder');
      if(!hint){hint=value.clone();wired.appendChild(hint);createdNodeIds.push(hint.id,...hint.findAll(()=>true).map(n=>n.id));}
      value.name = originalName + ', Content=value'; hint.name = originalName + ', Content=placeholder';
      restoreRefs(original,value);restoreRefs(original,hint);
      for (const [variant, content, key] of [[value,'value',valueKey],[hint,'placeholder',placeholderKey]] as const) {
        const box = variant.children.find(n => n.type === 'FRAME' && n.name === 'InputBox');
        const text = box && pilotFrame(box).children.find(n => n.type === 'TEXT');
        if (!text) throw new Error('Thiếu text trong bản sao Input.');
        text.name = content === 'value' ? 'Value' : 'Placeholder';
        text.componentPropertyReferences = {...text.componentPropertyReferences, characters:key};
        pilotFrame(box).primaryAxisAlignItems = 'MIN';
        // Do not read variantProperties until every variant has the new Content axis.
        if (content === 'value') text.fills = [boundColorPaint(originalName.includes('State=disabled') ? disabled : primary, text)];
      }
    }
    pilotVariants(wired).forEach((c, i) => { c.x = 32 + (i % 4) * 308; c.y = 48 + Math.floor(i / 4) * 128; });
    wired.resize(1264, 48 + Math.ceil(pilotVariants(wired).length / 4) * 128);
    wired.description = 'EXPERIMENTAL isolated Airdata Input. Content=value binds visible text to Value; Content=placeholder binds it to Placeholder. Content is explicit because Figma does not derive variants from text emptiness. Original states, fonts, tokens and text property references are retained. No calendar behavior is implemented. Baseline remains unchanged.';
    wired.setPluginData('airdataWiredInput', 'v1');mutatedNodeIds.push(wired.id);
  }
  // Reconcile exact states and preserve the designer-visible text during migration.
  let migrated = 0;
  for (const item of targets) {
    const input = item.node;
    if(!item.main||!item.main.parent)throw Error('Missing Input master');
    if (item.main.parent.id === wired.id) continue;
    if(!item.main||!item.main.parent||typeof item.display!=='string'||!input||input.type!=='INSTANCE')throw Error('Missing migration preflight');
    const state = item.main.variantProperties||{};
    const target = pilotVariants(wired).find(c => (c.variantProperties||{}).Size === state.Size && (c.variantProperties||{}).State === state.State && (c.variantProperties||{}).Validation === state.Validation && (c.variantProperties||{}).Content === item.content);
    if (!target) throw new Error('Thiếu variant Input tương ứng.');
    const name = input.name;
    const originalProps = input.componentProperties;
    const values:Record<string,string|boolean> = {};
    for (const [key, def] of Object.entries(originalProps)) if (def.type !== 'VARIANT') values[key] = def.value;
    const canonical = item.content === 'value' ? prop(input,'Value') : prop(input,'Placeholder');
    values[canonical] = item.display;
    const previous = input.getPluginData('airdataPilotConfig:' + prop(input,'Placeholder'));
    input.swapComponent(target); input.name = name; input.setProperties(values);
    if (previous && item.content === 'value') input.setPluginData('airdataPilotConfig:' + prop(input,'Value'), previous);
    const box = pilotInstance(input).children.find(n => n.type === 'FRAME' && n.name === 'InputBox');
    if (!box || pilotText(pilotFrame(box).children.find(n => n.type === 'TEXT')).characters !== item.display) throw new Error('Nội dung hiển thị thay đổi ngoài dự kiến; dừng để rà soát.');
    mutatedNodeIds.push(input.id); migrated++;
  }
  if (stamp() !== beforeBaseline) throw new Error('Baseline inventory thay đổi ngoài dự kiến.');
  // Old Desktop binaries explicitly stop on this marker before applying stale Placeholder writes.
  review.setPluginData('airdataPilotComplete', 'v2'); mutatedNodeIds.push(review.id);
  return {setId:wired.id,variants:pilotVariants(wired).length,migrated,createdNodeIds,mutatedNodeIds,baselinePreserved:true,legacyRunnerBlocked:true};
}

async function verifyAirdataPilotInputWiring(figma:PluginAPI, setId:string) {
  const set = (await figma.getNodeByIdAsync(setId) as ComponentSetNode);
  if (!set || set.type !== 'COMPONENT_SET' || set.name !== 'Pilot / Input (wired)' || pilotVariants(set).length !== 16) throw new Error('Thiếu Input wired hoàn chỉnh.');
  const keys = Object.keys(set.componentPropertyDefinitions);
  const valueKey = keys.find(k => k.split('#')[0] === 'Value');
  const placeholderKey = keys.find(k => k.split('#')[0] === 'Placeholder');
  if (!valueKey || !placeholderKey) throw new Error('Thiếu Value/Placeholder.');
  let passed = 0;
  const temporaryNodeIds = [];
  for (const variant of pilotVariants(set)) {
    for (const empty of [false, true]) {
      const instance = variant.createInstance();
      temporaryNodeIds.push(instance.id);
      try {
        const value = empty ? '' : 'QA Value', hint = empty ? '' : 'QA Placeholder';
        instance.setProperties({[valueKey]:value, [placeholderKey]:hint});
        const content = (variant.variantProperties||{}).Content;
        const box = instance.children.find(n => n.name === 'InputBox');
        const text = box && pilotFrame(box).children.find(n => n.type === 'TEXT');
        if (!text || text.characters !== (content === 'value' ? value : hint) || (text.fontName===figma.mixed||text.fontName.family !== 'Airdata UI')) throw new Error('Input không khớp property: ' + variant.name);
        passed++;
      } finally { instance.remove(); }
    }
  }
  return {passed,total:32,temporaryNodeIds,removedNodeIds:temporaryNodeIds,createdNodeIds:[],mutatedNodeIds:[]};
}


/* Reconcile functional Checkbox helpers; never touch the production set. */
async function wireAirdataPilotCheckboxes(figma:PluginAPI, options:PilotCheckboxOptions = {}) {
  const page=figma.root.children.find(p=>p.name==='Pilot / Airdata Evolution');
  if(!page)throw new Error('Thiếu page Pilot.');
  await figma.setCurrentPageAsync(page);figma.skipInvisibleInstanceChildren=false;
  const ids=options.sets||{cells:'4042:814',rows:'4045:966',tables:'4045:2249'};
  const cells=(await figma.getNodeByIdAsync(ids.cells) as ComponentSetNode),rows=(await figma.getNodeByIdAsync(ids.rows) as ComponentSetNode),tables=(await figma.getNodeByIdAsync(ids.tables) as ComponentSetNode);
  for(const set of [cells,rows,tables])if(!set||set.type!=='COMPONENT_SET'||set.parent!==page)throw new Error('Sai master Checkbox pilot.');
  const source=(await figma.getNodeByIdAsync('1:840') as ComponentSetNode);
  if(!source||source.type!=='COMPONENT_SET'||source.children.length!==12)throw new Error('Sai mốc Checkbox baseline.');
  let wired=page.children.find(n=>n.name==='Pilot / Checkbox (wired)');
  if(wired&&(wired.type!=='COMPONENT_SET'||pilotVariants(wired).length!==12||(wired.id!=='4072:1973'&&wired.getPluginData('airdataWiredCheckbox')!=='v1')))throw new Error('Checkbox pilot chưa hoàn chỉnh hoặc không thuộc runner.');
  const createdNodeIds=[],mutatedNodeIds=[];
  if(!wired){
    const check=pilotFrame(cells.findOne(n=>n.name==='Pilot Check')),mixed=pilotFrame(cells.findOne(n=>n.name==='Pilot Mixed'));
    if(!check||!mixed)throw new Error('Thiếu vector dấu chọn.');
    const fonts=new Map<string,FontName>();for(const t of source.findAllWithCriteria({types:['TEXT']}))for(const seg of t.getStyledTextSegments(['fontName']))fonts.set(JSON.stringify(seg.fontName),seg.fontName);
    for(const font of fonts.values())await figma.loadFontAsync(font);
    wired=source.clone();page.appendChild(wired);wired.name='Pilot / Checkbox (wired)';
    let right=0;for(const n of page.children)if(n!==wired)right=Math.max(right,n.x+n.width);wired.x=right+160;wired.y=80;
    const defs=wired.componentPropertyDefinitions;
    const checkedKey=Object.keys(defs).find(k=>k.split('#')[0]==='Checked'),mixedKey=Object.keys(defs).find(k=>k.split('#')[0]==='Indeterminate');
    if(!checkedKey||!mixedKey)throw new Error('Thiếu property Checked/Indeterminate.');
    for(const variant of pilotVariants(wired)){
      const box=variant.children.find(n=>n.name==='ControlBox');if(!box||box.type!=='FRAME')throw new Error('Thiếu ControlBox.');
      for(const [sourceMark,name,key] of [[check,'Checked mark',checkedKey],[mixed,'Indeterminate mark',mixedKey]] as const){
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
    const next=pilotVariants(wired).find(c=>c.name===main.name);if(!next)throw new Error('Thiếu variant Checkbox tương ứng.');
    const props:Record<string,string|boolean>={};for(const [k,v] of Object.entries(i.componentProperties))if(v.type==='BOOLEAN')props[k]=v.value;
    i.swapComponent(next);i.setProperties(props);mutatedNodeIds.push(i.id);swapped++;
  }
  for(const c of pilotVariants(cells))for(const mark of c.children)if(['Pilot Check','Pilot Mixed'].includes(mark.name)){
    if(mark.visible||Object.keys(mark.componentPropertyReferences||{}).length){mark.componentPropertyReferences={};mark.visible=false;mutatedNodeIds.push(mark.id);}
  }
  return {setId:wired.id,variants:pilotVariants(wired).length,swapped,createdNodeIds,mutatedNodeIds};
}
async function verifyAirdataPilotCheckboxWiring(figma:PluginAPI,setId:string){
  const set=(await figma.getNodeByIdAsync(setId) as ComponentSetNode);if(!set||set.type!=='COMPONENT_SET'||pilotVariants(set).length!==12)throw new Error('Thiếu Checkbox wired.');
  const defs=set.componentPropertyDefinitions,keys=Object.keys(defs);
  const ck=keys.find(k=>k.split('#')[0]==='Checked'),mk=keys.find(k=>k.split('#')[0]==='Indeterminate');
  if(!ck||!mk)throw new Error('Thiếu Checked/Indeterminate.');
  let passed=0;const temporaryNodeIds=[];
  for(const c of pilotVariants(set))for(const state of [[false,false],[true,false],[false,true],[true,true]]){
    const i=c.createInstance();temporaryNodeIds.push(i.id);
    try{i.setProperties({[ck]:state[0],[mk]:state[1]});const a=i.findOne(n=>n.name==='Checked mark'),b=i.findOne(n=>n.name==='Indeterminate mark');if(!a||!b||a.visible!==state[0]||b.visible!==state[1])throw new Error('Checkbox không khớp property.');passed++;}finally{i.remove();}
  }
  return {passed,total:48,temporaryNodeIds,removedNodeIds:temporaryNodeIds};
}


async function repairAirdataPilotTypography(figma:PluginAPI, apply = true, options:{ids?:string[]} = {}) {
  const page=figma.root.children.find(p=>p.name==='Pilot / Airdata Evolution');
  if(!page)throw new Error('Thiếu page Pilot.');
  await figma.setCurrentPageAsync(page);figma.skipInvisibleInstanceChildren=false;
  const ids=options.ids||['4045:2249','4045:2338','4045:2265'];
  const sets=[];for(const id of ids){const n=(await figma.getNodeByIdAsync(id) as ComponentSetNode);if(!n||n.type!=='COMPONENT_SET'||n.parent!==page)throw new Error('Sai master Pilot.');sets.push(n);}
  const styles=await figma.getLocalTextStylesAsync();
  const body=styles.find(s=>s.name==='Typography / Body / Sm'),label=styles.find(s=>s.name==='Typography / Label / Md');
  if(!body||!label||body.fontName.family!=='Airdata UI'||label.fontName.family!=='Airdata UI')throw new Error('Thiếu text style Airdata.');
  const targets:{node:TextNode;style:TextStyle}[]=[],skipped:string[]=[],boxes:FrameNode[]=[];
  for(const set of sets)for(const t of set.findAllWithCriteria({types:['TEXT']})){
    if(t.textStyleId||!['PageNumber','ValueText'].includes(t.name))continue;
    const f=t.fontName;
    const style=f!==figma.mixed&&f.family==='Airdata UI'&&t.fontSize===14?(t.name==='PageNumber'&&f.style==='SemiBold'?label:t.name==='ValueText'&&f.style==='Regular'?body:null):null;
    if(style)targets.push({node:t,style});else skipped.push(t.id);
  }
  for(const set of sets.slice(1))for(const c of pilotVariants(set)){
    const input=c.findOne(n=>n.type==='INSTANCE'&&n.name==='Input');
    if(!input)continue;const box=pilotInstance(input).children.find(n=>n.type==='FRAME'&&n.name==='InputBox');
    if(box&&pilotFrame(box).primaryAxisAlignItems==='CENTER')boxes.push(pilotFrame(box));
  }
  const mutatedNodeIds=[];
  if(apply){
    const fonts=new Map<string,FontName>();for(const t of targets)fonts.set(JSON.stringify(t.style.fontName),t.style.fontName);
    for(const font of fonts.values())await figma.loadFontAsync(font);
    for(const target of targets){const before=target.node.characters;await target.node.setTextStyleIdAsync(target.style.id);if(target.node.characters!==before)throw new Error('Text thay đổi ngoài dự kiến.');mutatedNodeIds.push(target.node.id);}
    for(const box of boxes){pilotFrame(box).primaryAxisAlignItems='MIN';mutatedNodeIds.push(box.id);}
  }
  let remaining=0;for(const set of sets)for(const t of set.findAllWithCriteria({types:['TEXT']}))if(!t.textStyleId&&['PageNumber','ValueText'].includes(t.name))remaining++;
  return {styleTargets:targets.length,alignmentTargets:boxes.length,remaining,skipped,createdNodeIds:[],mutatedNodeIds};
}


/* Exercise real config writes on disposable copies, never on the designer's board. */
async function verifyAirdataPilotConfigIntegration(figma:PluginAPI, config:PilotConfig, options:PilotConfigBuild = {reviewId:'4045:2339'}, configApi = {validatePilotConfig,applyAirdataPilotConfig}) {
  configApi.validatePilotConfig(config);
  const page=figma.root.children.find(p=>p.name==='Pilot / Airdata Evolution');
  if(!page)throw new Error('Thiếu page Pilot.');
  await figma.setCurrentPageAsync(page);
  const originalReview=(await figma.getNodeByIdAsync(options.reviewId||'4045:2339') as FrameNode);
  const originalIds=options.sets||{tables:'4045:2249',forms:'4045:2338',datePicker:'4045:2265'};
  const temporary:SceneNode[]=[],ids={tables:'',forms:'',datePicker:''};let createdCount=0;
  try{
    for(const key of ['tables','forms','datePicker'] as const){
      const original=(await figma.getNodeByIdAsync(originalIds[key]) as ComponentSetNode);
      if(!original||original.type!=='COMPONENT_SET'||original.parent!==page)throw new Error('Sai master để kiểm tra JSON.');
      const copy=original.clone();page.appendChild(copy);copy.x=original.x;copy.y=-20000;temporary.push(copy);ids[key]=copy.id;
      createdCount+=1+copy.findAll(()=>true).length;
    }
    const review=figma.createFrame();page.appendChild(review);review.name='Pilot / Table & Form Review';review.x=-20000;review.y=-20000;temporary.push(review);
    const title=originalReview.children.find(n=>n.type==='TEXT');if(!title)throw new Error('Thiếu title review.');review.appendChild(title.clone());createdCount+=2;
    const forms=(await figma.getNodeByIdAsync(ids.forms) as ComponentSetNode),dates=(await figma.getNodeByIdAsync(ids.datePicker) as ComponentSetNode);
    const form=pilotVariants(forms).find(n=>(n.variantProperties||{}).Validation==='default');
    if(!form)throw Error('Missing default Form');const input=pilotInstance(pilotFrame(form.children.find(n=>n.name==='Flight Fields')).children[0]);
    const valueKey=Object.keys(input.componentProperties).find(k=>k.split('#')[0]==='Value');
    if(!valueKey)throw new Error('Thiếu Value để kiểm tra.');
    // Only these disposable copies are declared managed for the test.
    input.setPluginData('airdataPilotConfig:'+valueKey,JSON.stringify(input.componentProperties[valueKey].value));
    for(const date of pilotVariants(dates)){const field=pilotInstance(date.children.find(n=>n.type==='INSTANCE'));const key=Object.keys(field.componentProperties).find(k=>k.split('#')[0]==='Value');if(!key)throw Error('Missing Value');field.setPluginData('airdataPilotConfig:'+key,JSON.stringify(field.componentProperties[key].value));}
    const first=JSON.parse(JSON.stringify(config));first.revision='qa-input-config-1';first.form.reference='QA123';first.form.departureDate='08/11/2026';
    const build={reviewId:review.id,sets:ids};
    await configApi.applyAirdataPilotConfig(figma,first,build);
    const display=input.findOne(n=>n.type==='TEXT'&&n.name==='Value');
    if(!display||pilotText(display).characters!=='QA123')throw new Error('JSON chưa cập nhật Value hiển thị.');
    for(const date of pilotVariants(dates)){const visible=date.findOne(n=>n.type==='TEXT'&&n.name==='Value');if(!visible||visible.type!=='TEXT'||visible.characters!=='08/11/2026')throw new Error('JSON date chưa hiển thị đúng.');}
    input.setProperties({[valueKey]:'Designer QA'});
    const second=JSON.parse(JSON.stringify(first));second.revision='qa-input-config-2';second.form.reference='QA456';
    const update=await configApi.applyAirdataPilotConfig(figma,second,build);
    if(pilotText(input.findOne(n=>n.type==='TEXT'&&n.name==='Value')).characters!=='Designer QA'||update.preservedDesignerEdits<1)throw new Error('JSON ghi đè nội dung sửa tay.');
    const repeat=await configApi.applyAirdataPilotConfig(figma,second,build);
    if(repeat.updated!==0)throw new Error('Chạy lại JSON chưa idempotent.');
    return {visibleValueUpdated:true,visibleDatesUpdated:3,designerEditPreserved:true,repeatUpdated:repeat.updated,temporaryRoots:temporary.map(n=>n.id),temporaryNodeCount:createdCount,temporaryArtifactsRemoved:true};
  }finally{for(const node of temporary.reverse())if(!node.removed)node.remove();}
}


const PILOT_DEFAULT_CONFIG={
  "schemaVersion": 1,
  "revision": "pilot-config-001",
  "targetFileKey": "MMpjP9AnveDuv43uqRxMsQ",
  "reviewTitle": "Airdata · Pilot Review",
  "table": {
    "headers": ["Chuyến bay", "Hành trình", "Khởi hành", "Trạng thái", "Tổng tiền"],
    "rows": [
      ["VN 216", "HAN → SGN", "08:30 · 06/11", "Đã xác nhận", "2.450.000 ₫"],
      ["VJ 503", "HAN → DAD", "09:15 · 06/11", "Đã xuất vé", "1.280.000 ₫"],
      ["QH 203", "HAN → PQC", "10:45 · 06/11", "Chờ xuất vé", "1.950.000 ₫"],
      ["VN 725", "SGN → CXR", "12:10 · 06/11", "Không khả dụng", "1.650.000 ₫"]
    ]
  },
  "form": {
    "reference": "AD26HN",
    "departureDate": "06/11/2026",
    "origin": "HAN · Nội Bài",
    "destination": "SGN · Tân Sơn Nhất",
    "requiredMessage": "Vui lòng nhập mã đặt chỗ."
  }
}
;
/* Hosted manager: same tested JS functions as the standalone runner. */
const PILOT_PLUGIN_ID='58a39ca2-f4b9-4fe4-a952-1625a65914cd';
figma.showUI(__html__,{width:460,height:640});
figma.root.setRelaunchData({[PILOT_PLUGIN_ID]:'Hoàn thiện và cập nhật pilot Airdata'});
let pilotBusy=false;
function postPilotProgress(message:string){figma.ui.postMessage({type:'PROGRESS',message});}
async function baselinePilotSnapshot(){
  const baseline=(await figma.getNodeByIdAsync('0:1') as PageNode);if(!baseline||baseline.type!=='PAGE')throw new Error('Thiếu baseline.');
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
  pilotBusy=true;const mutations:string[]=[];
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
      const review=(await figma.getNodeByIdAsync('4045:2339') as FrameNode);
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
    const review=(await figma.getNodeByIdAsync('4045:2339') as FrameNode);
    if(review&&review.type==='FRAME'){review.setRelaunchData({[PILOT_PLUGIN_ID]:'Hoàn thiện và cập nhật pilot Airdata'});mutations.push(review.id);}
    const audit=await inspectAirdataPilot();
    figma.ui.postMessage({type:'RESULT',action:message.type,typography,input,checkbox,inputQA,checkboxQA,integration,config,audit,baselinePreserved:true,createdOrMutatedNodeIds:mutations,nativeVisualQAPending:true});
  }catch(error){figma.ui.postMessage({type:'ERROR',message:(error instanceof Error?error.message:String(error)),createdOrMutatedNodeIds:mutations});}
  finally{pilotBusy=false;}
};

const AIRDATA_COPY:Record<string,string>={
'Daily':'Ngày','Weekly':'Tuần','Monthly':'Tháng','Quarterly':'Quý','Yearly':'Năm',
'Finished':'Hoàn tất','In Progress':'Đang xử lý','Waiting':'Chờ xử lý','This is a description.':'Thông tin bước xử lý',
'No Data':'Chưa có dữ liệu','Card Title':'Chi tiết đặt chỗ','Europe Street beat':'Chuyến bay VN216','www.instagram.com':'Hà Nội → TP.HCM',
'Drawer Title':'Chi tiết đặt chỗ','Cancel':'Hủy','OK':'Xác nhận','Click to Upload':'Tải tệp lên',
'Notification Title':'Cập nhật đặt chỗ','Proactively incubate innovative processes for high-payoff architectures. Globally benchmark flexible.':'Thông tin chuyến bay đã được cập nhật. Bạn có thể tiếp tục xuất vé.','Confirm':'Xác nhận',
'This is panel header 1':'Thông tin chuyến bay','◇\nSwap':'Nội dung chi tiết đặt chỗ',
'Header':'Danh sách chuyến bay','Footer':'Thông tin chuyến bay','loading more':'Xem thêm','title':'Doanh thu','trend':'So với kỳ trước','¥':'₫','112,893.00':'2.450.000',
'[ITEM] Racing car sprays burning fuel into crowd.':'VN216 · Hà Nội → TP.HCM',
'[ITEM] Japanese princess to wed commoner.':'VJ503 · Hà Nội → Đà Nẵng',
'[ITEM] Australian walks 100km after outback crash.':'QH203 · Hà Nội → Phú Quốc',
'[ITEM] Man charged over missing wedding girl.':'VN725 · TP.HCM → Cam Ranh',
'[ITEM] Los Angeles battles huge wildfires.':'VN155 · Hà Nội → Đà Lạt',
'Create a services site 2015-09-01':'Đã tạo đặt chỗ · 08:30','Solve initial network problems 2015-09-01':'Đã xác nhận · 08:35',
'Technical testing 2015-09-01':'Đã thanh toán · 08:40','Network problems being solved 2015-09-01':'Chờ xuất vé · 08:45',
'Product':'Sản phẩm','Billing Mode':'Thanh toán','Automatic Renewal':'Xuất vé tự động','Cloud Database':'Chuyến bay VN216',
'Order time':'Ngày tạo','Usage Time':'Khởi hành','Status':'Trạng thái','Running':'Đã xác nhận',
'Negotiated Amount':'Tổng tiền','Discount':'Giảm giá','Official Receipts':'Hóa đơn',
'Submission Failed':'Không thể hoàn tất yêu cầu','Successfully Purchased Cloud Server ECS!':'Cập nhật thành công',
'The content you submitted has the following error:':'Vui lòng kiểm tra lại thông tin đặt chỗ.',
'Your account has been frozen.':'Thiếu thông tin hành khách.','Your account is not yet eligible to apply.':'Vui lòng bổ sung thông tin chuyến bay.',
'Thaw immediately':'Bổ sung thông tin','Apply Unlock':'Kiểm tra đặt chỗ'
};
type AirdataGeometryPatch={family:string;rootId:string;changes:{path:number[];patch:{isMask?:boolean;maskType?:'ALPHA'|'VECTOR'|'LUMINANCE';opacity?:number;radii?:number[]}}[]};

const AIRDATA_GEOMETRY_PATCHES=[{"family":"Avatar","rootId":"49030:190","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[0,0],"patch":{"radii":[100,100,100,100]}},{"path":[0,0,0],"patch":{"radii":[100,100,100,100]}}]},{"family":"Avatar","rootId":"49021:1115","changes":[{"path":[],"patch":{"radii":[100,100,100,100]}},{"path":[0,0,0],"patch":{"radii":[100,100,100,100]}}]},{"family":"Avatar","rootId":"48756:94","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Avatar","rootId":"49030:164","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[0,0],"patch":{"radii":[100,100,100,100]}},{"path":[0,0,0],"patch":{"radii":[100,100,100,100]}}]},{"family":"Avatar","rootId":"49030:156","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[0,0],"patch":{"radii":[100,100,100,100]}},{"path":[0,0,0],"patch":{"radii":[100,100,100,100]}}]},{"family":"Avatar","rootId":"49030:182","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[0,0],"patch":{"radii":[100,100,100,100]}},{"path":[0,0,0],"patch":{"radii":[100,100,100,100]}}]},{"family":"Card","rootId":"76005:84649","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Card","rootId":"76005:84587","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Card","rootId":"76005:84645","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Card","rootId":"76005:84599","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Card","rootId":"76005:84591","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Card","rootId":"76005:84640","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Skeleton","rootId":"10105:69616","changes":[{"path":[0,0],"patch":{"radii":[999,999,999,999]}}]},{"family":"Steps","rootId":"77888:86512","changes":[{"path":[0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[1,0],"patch":{"radii":[32,32,32,32]}},{"path":[1,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[2,0,0],"patch":{"radii":[32,32,32,32]}}]},{"family":"Steps","rootId":"77888:88981","changes":[{"path":[0,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[1,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[1,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[2,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[3,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[4,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[5,0,0,0],"patch":{"radii":[32,32,32,32]}}]},{"family":"Steps","rootId":"77888:88479","changes":[{"path":[0,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[1,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[1,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[2,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[3,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[4,0,0,0],"patch":{"radii":[32,32,32,32]}}]},{"family":"Steps","rootId":"77888:88043","changes":[{"path":[0,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[1,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[1,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[2,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[3,0,0,0],"patch":{"radii":[32,32,32,32]}}]},{"family":"Steps","rootId":"77888:86519","changes":[{"path":[0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[1,0],"patch":{"radii":[32,32,32,32]}},{"path":[1,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[2,0,0],"patch":{"radii":[32,32,32,32]}}]},{"family":"Steps","rootId":"77888:88963","changes":[{"path":[0,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[1,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[1,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[2,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[3,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[4,0,0,0],"patch":{"radii":[32,32,32,32]}},{"path":[5,0,0,0],"patch":{"radii":[32,32,32,32]}}]},{"family":"Tag","rootId":"45:2787","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Tag","rootId":"162239:175152","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Tag","rootId":"45:2790","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Tag","rootId":"45:2796","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Tag","rootId":"45:2799","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Tag","rootId":"45:2802","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Segmented","rootId":"155207:157884","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[0],"patch":{"radii":[2,2,2,2]}},{"path":[0,0],"patch":{"radii":[2,2,2,2]}}]},{"family":"Segmented","rootId":"155207:160140","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[0],"patch":{"radii":[2,2,2,2]}},{"path":[0,0],"patch":{"radii":[2,2,2,2]}},{"path":[0,1],"patch":{"radii":[2,2,2,2]}},{"path":[0,2],"patch":{"radii":[2,2,2,2]}},{"path":[0,3],"patch":{"radii":[2,2,2,2]}},{"path":[0,4],"patch":{"radii":[2,2,2,2]}}]},{"family":"Segmented","rootId":"155207:159375","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[0],"patch":{"radii":[2,2,2,2]}},{"path":[0,0],"patch":{"radii":[2,2,2,2]}},{"path":[0,1],"patch":{"radii":[2,2,2,2]}},{"path":[0,2],"patch":{"radii":[2,2,2,2]}},{"path":[0,3],"patch":{"radii":[2,2,2,2]}},{"path":[0,4],"patch":{"radii":[2,2,2,2]}}]},{"family":"Segmented","rootId":"155207:160138","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[0],"patch":{"radii":[2,2,2,2]}},{"path":[0,0],"patch":{"radii":[2,2,2,2]}}]},{"family":"Segmented","rootId":"155207:159343","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[0],"patch":{"radii":[2,2,2,2]}},{"path":[0,0],"patch":{"radii":[2,2,2,2]}},{"path":[0,1],"patch":{"radii":[2,2,2,2]}},{"path":[0,2],"patch":{"radii":[2,2,2,2]}},{"path":[0,3],"patch":{"radii":[2,2,2,2]}},{"path":[0,4],"patch":{"radii":[2,2,2,2]}}]},{"family":"Segmented","rootId":"155207:160142","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[0],"patch":{"radii":[2,2,2,2]}},{"path":[0,0],"patch":{"radii":[2,2,2,2]}},{"path":[0,1],"patch":{"radii":[2,2,2,2]}},{"path":[0,2],"patch":{"radii":[2,2,2,2]}},{"path":[0,3],"patch":{"radii":[2,2,2,2]}},{"path":[0,4],"patch":{"radii":[2,2,2,2]}}]},{"family":"Collapse","rootId":"121004:183507","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Collapse","rootId":"121004:183514","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Collapse","rootId":"121004:183519","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Collapse","rootId":"121004:183525","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Collapse","rootId":"121004:183532","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}}]},{"family":"Timeline","rootId":"163345:172748","changes":[{"path":[0,0,1,1],"patch":{"radii":[100,100,100,100]}},{"path":[0,1,1,2],"patch":{"radii":[100,100,100,100]}},{"path":[0,2,1,2],"patch":{"radii":[100,100,100,100]}},{"path":[0,3,1,1],"patch":{"radii":[100,100,100,100]}}]},{"family":"Timeline","rootId":"163345:174811","changes":[{"path":[0,0,1,1],"patch":{"radii":[100,100,100,100]}},{"path":[0,1,1,2],"patch":{"radii":[100,100,100,100]}},{"path":[0,2,1,2],"patch":{"radii":[100,100,100,100]}},{"path":[0,3,1,1],"patch":{"radii":[100,100,100,100]}}]},{"family":"Timeline","rootId":"163345:172790","changes":[{"path":[0,0,1,1,1],"patch":{"radii":[100,100,100,100]}},{"path":[0,1,0,1,2],"patch":{"radii":[100,100,100,100]}},{"path":[0,2,1,1,2],"patch":{"radii":[100,100,100,100]}},{"path":[0,3,0,1,1],"patch":{"radii":[100,100,100,100]}}]},{"family":"Descriptions","rootId":"57978:114774","changes":[{"path":[0,1,0],"patch":{"radii":[2,2,2,2]}},{"path":[1,5,0,0,0],"patch":{"radii":[100,100,100,100]}},{"path":[1,5,0,0,0,0],"patch":{"radii":[100,100,100,100]}}]},{"family":"Descriptions","rootId":"57660:112516","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[2,0,1,1,0],"patch":{"radii":[100,100,100,100]}},{"path":[2,0,1,1,0,0],"patch":{"radii":[100,100,100,100]}}]},{"family":"List","rootId":"70188:2255","changes":[{"path":[2,0],"patch":{"radii":[2,2,2,2]}}]},{"family":"List","rootId":"70188:190","changes":[{"path":[2,0],"patch":{"radii":[2,2,2,2]}}]},{"family":"List","rootId":"70188:2243","changes":[{"path":[3,0],"patch":{"radii":[2,2,2,2]}}]},{"family":"List","rootId":"70188:196","changes":[{"path":[3,0],"patch":{"radii":[2,2,2,2]}}]},{"family":"List","rootId":"70188:1777","changes":[{"path":[2,0],"patch":{"radii":[2,2,2,2]}}]},{"family":"Upload","rootId":"86898:40","changes":[{"path":[0],"patch":{"radii":[2,2,2,2]}}]},{"family":"Upload","rootId":"86985:162","changes":[{"path":[0],"patch":{"radii":[2,2,2,2]}},{"path":[1,0],"patch":{"radii":[2,2,2,2]}},{"path":[1,1],"patch":{"radii":[2,2,2,2]}}]},{"family":"Upload","rootId":"86898:39","changes":[{"path":[0],"patch":{"radii":[2,2,2,2]}}]},{"family":"Upload","rootId":"86985:4","changes":[{"path":[0],"patch":{"radii":[2,2,2,2]}}]},{"family":"InputNumber","rootId":"118993:171233","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[0],"patch":{"radii":[2,0,0,2]}},{"path":[1],"patch":{"radii":[0,2,2,0]}}]},{"family":"InputNumber","rootId":"118993:170412","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[0],"patch":{"radii":[2,0,0,2]}}]},{"family":"InputNumber","rootId":"118993:171220","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[0],"patch":{"radii":[2,0,0,2]}},{"path":[1],"patch":{"radii":[0,2,2,0]}}]},{"family":"InputNumber","rootId":"118993:171269","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[0],"patch":{"radii":[2,0,0,2]}},{"path":[1],"patch":{"radii":[0,2,2,0]}}]},{"family":"InputNumber","rootId":"118993:170378","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[0],"patch":{"radii":[2,0,0,2]}},{"path":[1],"patch":{"radii":[0,2,2,0]}}]},{"family":"InputNumber","rootId":"118993:170355","changes":[{"path":[],"patch":{"radii":[2,2,2,2]}},{"path":[0],"patch":{"radii":[2,0,0,2]}},{"path":[1],"patch":{"radii":[0,2,2,0]}}]},{"family":"Slider","rootId":"53622:1201","changes":[{"path":[],"patch":{"radii":[100,100,100,100]}},{"path":[1],"patch":{"radii":[100,100,100,100]}},{"path":[1,1],"patch":{"radii":[100,100,100,100]}},{"path":[1,1,0,0],"patch":{"radii":[999,999,999,999]}},{"path":[1,1,1,0],"patch":{"radii":[999,999,999,999]}}]},{"family":"Slider","rootId":"53608:108818","changes":[{"path":[],"patch":{"radii":[100,100,100,100]}},{"path":[0],"patch":{"radii":[100,100,100,100]}},{"path":[0,0],"patch":{"radii":[100,100,100,100]}},{"path":[0,0,1,0],"patch":{"radii":[999,999,999,999]}},{"path":[1,0,0],"patch":{"radii":[17,17,17,17]}},{"path":[1,1,0],"patch":{"radii":[17,17,17,17]}},{"path":[1,2,0],"patch":{"radii":[17,17,17,17]}},{"path":[1,3,0],"patch":{"radii":[17,17,17,17]}}]},{"family":"Slider","rootId":"53622:501","changes":[{"path":[],"patch":{"radii":[100,100,100,100]}},{"path":[1,0],"patch":{"radii":[100,100,100,100]}},{"path":[1,0,1],"patch":{"radii":[100,100,100,100]}},{"path":[1,0,1,0,0],"patch":{"radii":[999,999,999,999]}},{"path":[1,0,1,1,0],"patch":{"radii":[999,999,999,999]}},{"path":[1,1,1,0],"patch":{"radii":[17,17,17,17]}},{"path":[1,1,2,0],"patch":{"radii":[17,17,17,17]}},{"path":[1,1,3,0],"patch":{"radii":[17,17,17,17]}}]},{"family":"Slider","rootId":"53622:1214","changes":[{"path":[],"patch":{"radii":[100,100,100,100]}},{"path":[1],"patch":{"radii":[100,100,100,100]}},{"path":[1,0],"patch":{"radii":[100,100,100,100]}},{"path":[1,0,1,0],"patch":{"radii":[999,999,999,999]}}]},{"family":"Slider","rootId":"53622:506","changes":[{"path":[],"patch":{"radii":[100,100,100,100]}},{"path":[1,0],"patch":{"radii":[100,100,100,100]}},{"path":[1,0,0],"patch":{"radii":[100,100,100,100]}},{"path":[1,0,0,1,0],"patch":{"radii":[999,999,999,999]}},{"path":[1,1,0,0],"patch":{"radii":[17,17,17,17]}},{"path":[1,1,1,0],"patch":{"radii":[17,17,17,17]}},{"path":[1,1,2,0],"patch":{"radii":[17,17,17,17]}},{"path":[1,1,3,0],"patch":{"radii":[17,17,17,17]}}]},{"family":"Slider","rootId":"53622:1209","changes":[{"path":[],"patch":{"radii":[100,100,100,100]}},{"path":[0],"patch":{"radii":[100,100,100,100]}},{"path":[0,1],"patch":{"radii":[100,100,100,100]}},{"path":[0,1,0,0],"patch":{"radii":[999,999,999,999]}},{"path":[0,1,1,0],"patch":{"radii":[999,999,999,999]}}]},{"family":"Rate","rootId":"48683:8183","changes":[{"path":[4,0],"patch":{"isMask":true,"maskType":"ALPHA"}}]},{"family":"Rate","rootId":"48683:8173","changes":[{"path":[3,0],"patch":{"isMask":true,"maskType":"ALPHA"}}]},{"family":"Rate","rootId":"48683:8209","changes":[{"path":[2,0],"patch":{"isMask":true,"maskType":"ALPHA"}}]},{"family":"Drawer","rootId":"40061:93766","changes":[{"path":[0,2,0],"patch":{"radii":[2,2,2,2]}},{"path":[0,2,1],"patch":{"radii":[2,2,2,2]}}]},{"family":"Drawer","rootId":"151227:190189","changes":[{"path":[0,2,0],"patch":{"radii":[2,2,2,2]}},{"path":[0,2,1],"patch":{"radii":[2,2,2,2]}}]},{"family":"Notification","rootId":"734:19","changes":[{"path":[],"patch":{"radii":[4,4,4,4]}},{"path":[1,2,0],"patch":{"radii":[2,2,2,2]}}]},{"family":"Notification","rootId":"147864:182258","changes":[{"path":[],"patch":{"radii":[4,4,4,4]}},{"path":[0,2,0],"patch":{"radii":[2,2,2,2]}}]},{"family":"Result","rootId":"53802:1854","changes":[{"path":[2,0],"patch":{"radii":[2,2,2,2]}}]},{"family":"Result","rootId":"1107:9888","changes":[{"path":[3,0],"patch":{"radii":[2,2,2,2]}},{"path":[3,1],"patch":{"radii":[2,2,2,2]}}]}] as AirdataGeometryPatch[];
type ExpansionProps = {
 layoutMode?:'NONE'|'HORIZONTAL'|'VERTICAL'; primaryAxisSizingMode?:'AUTO'|'FIXED';counterAxisSizingMode?:'AUTO'|'FIXED';
 primaryAxisAlignItems?:'MIN'|'MAX'|'CENTER'|'SPACE_BETWEEN';counterAxisAlignItems?:'MIN'|'MAX'|'CENTER'|'BASELINE';
 itemSpacing?:number;paddingTop?:number;paddingRight?:number;paddingBottom?:number;paddingLeft?:number;
 cornerRadius?:number;clipsContent?:boolean;opacity?:number;strokeWeight?:number;strokeAlign?:'INSIDE'|'CENTER'|'OUTSIDE';
 textAlignHorizontal?:'LEFT'|'CENTER'|'RIGHT'|'JUSTIFIED';textAlignVertical?:'TOP'|'CENTER'|'BOTTOM';fontSize?:number;
 lineHeight?:LineHeight;letterSpacing?:LetterSpacing;textAutoResize?:TextNode['textAutoResize'];layoutAlign?:'INHERIT'|'STRETCH';layoutGrow?:number;
 layoutPositioning?:'AUTO'|'ABSOLUTE';rotation?:number;fills?:ExpansionPaint[];strokes?:ExpansionPaint[];characters?:string;fontWeight?:number;vectorPaths?:VectorPaths;
};
type ExpansionPaint=Paint & {sourceImage?:boolean};
type ExpansionRow=[string,string,number,number,number,number,ExpansionProps,number[]];
type ExpansionSource={family:string;pageId:string;sourceId:string;sourceFile:string;roots:{id:string;name:string;node:number}[];nodes:ExpansionRow[]};
type ExpansionResult={family:string;id:string;variants:number;sourceId:string;sourceVariants:string[]};
async function buildAirdataExpansion(sources:ExpansionSource[],polishExisting=false){
 if(sources.length!==20||sources.some(s=>!Array.isArray(s.nodes)||!s.roots.length))throw Error('Thiếu bộ nguồn Ant đã lưu.');
 const before=await baselinePilotSnapshot();
 const vars=await figma.variables.getLocalVariablesAsync();
 const variable=(name:string)=>{const v=vars.find(x=>x.name===name);if(!v)throw Error('Thiếu token '+name);return v;};
 const semantic=(role:string)=>variable('Semantic / Color / '+role);
 const brand=semantic('Text / Brand');
 const findRole=(pattern:RegExp,fallback:Variable)=>vars.find(v=>v.resolvedType==='COLOR'&&v.name.startsWith('Semantic / Color /')&&pattern.test(v.name))||fallback;
 const danger=findRole(/Text.*(Danger|Error)/i,brand),warning=findRole(/Text.*Warning/i,brand),success=findRole(/Text.*Success/i,brand);
 const styles=await figma.getLocalTextStylesAsync();
 for(const style of styles)await figma.loadFontAsync(style.fontName);
 const fonts=await figma.listAvailableFontsAsync();
 for(const style of ['Regular','SemiBold']){if(!fonts.some(f=>f.fontName.family==='Airdata UI'&&f.fontName.style===style))throw Error('Thiếu Airdata UI '+style);await figma.loadFontAsync({family:'Airdata UI',style});}
 const made:string[]=[],results:ExpansionResult[]=[],newStyles:string[]=[],newSetIds=new Set<string>();
 const customStyles=new Map<string,TextStyle>();
 const textStyle=async(size:number,weight:number)=>{
  const face=weight>=550?'SemiBold':'Regular',key=size+'/'+face;
  let style=customStyles.get(key)||styles.find(s=>s.fontName.family==='Airdata UI'&&s.fontName.style===face&&s.fontSize===size);
  if(!style){const name='Typography / Expansion / '+size+' / '+face;style=styles.find(s=>s.name===name)||figma.createTextStyle();if(!style.name){style.name=name;}style.name=name;style.fontName={family:'Airdata UI',style:face};style.fontSize=size;style.lineHeight={unit:'PERCENT',value:150};newStyles.push(style.id);styles.push(style);}
  customStyles.set(key,style);return style;
 };
 function paint(p:ExpansionPaint,kind:'fill'|'stroke'|'text',consumer?:SceneNode|PageNode):Paint{
  if(p.type!=='SOLID')return p;
  const {r,g,b}=p.color;let token:Variable;
  if(Math.max(r,g,b)-Math.min(r,g,b)<.1){
   if(r>.97)token=semantic('Surface / Default');
   else if(kind==='fill'&&(p.opacity??1)<.15)token=semantic('Surface / Subtle');
   else if(kind==='stroke')token=semantic('Border / Default');
   else if(r>.75)token=semantic('Surface / Subtle');
   else if(kind==='text')token=semantic((p.opacity??1)<.4?'Text / Disabled':(p.opacity??1)<.7?'Text / Secondary':'Text / Primary');
   else token=semantic(r>.45?'Text / Tertiary':'Text / Primary');
  }else if(r>g*1.35&&r>b*1.35)token=danger;
  else if(r>.7&&g>.35&&b<.45)token=warning;
  else if(g>r*1.3&&g>b*1.1)token=success;
  else token=brand;
  let opacity=p.opacity??1;
  if(kind!=='text'&&Math.max(r,g,b)>.9&&Math.min(r,g,b)>.65&&Math.max(r,g,b)-Math.min(r,g,b)>.1){token=semantic('Surface / Brand Subtle');opacity=1;}
  return boundColorPaint(token,consumer||targetPage,opacity);
 }
 const bindNumber=(node:FrameNode|ComponentNode,field:'paddingTop'|'paddingRight'|'paddingBottom'|'paddingLeft'|'itemSpacing'|'cornerRadius',value:number)=>{
  const v=field==='cornerRadius'?vars.find(v=>v.name===(value<=4?'Radius / Sm':'Radius / Md')):vars.find(v=>v.name==='Primitive / Space / '+value);
  if(v&&value>0)node.setBoundVariable(field,v);
 };
 let page=figma.root.children.find(p=>p.name==='Airdata / Expansion v1');
 if(!page){page=figma.createPage();page.name='Airdata / Expansion v1';made.push(page.id);}
 await figma.setCurrentPageAsync(page);const targetPage=page;
 let familyY=80;
 for(const source of sources){
  postPilotProgress('Đang dựng '+source.family+' ('+(results.length+1)+'/20)...');
  const setName='Airdata / '+source.family;
  const existing=targetPage.children.find(n=>n.name===setName);
  if(existing){if(existing.type!=='COMPONENT_SET'||existing.children.length!==source.roots.length)throw Error('Bộ '+source.family+' đang dở; cần kiểm tra trước khi chạy lại.');results.push({family:source.family,id:existing.id,variants:existing.children.length,sourceId:source.sourceId,sourceVariants:source.roots.map(r=>r.id)});familyY=Math.max(familyY,existing.y+existing.height+120);continue;}
  const familyMade:SceneNode[]=[];
  async function nodeAt(index:number,root=false):Promise<SceneNode>{
   const [type,name,x,y,w,h,p,children]=source.nodes[index];
   let n:SceneNode;
   if(root)n=figma.createComponent();
   else if(type==='TEXT')n=figma.createText();
   else if(type==='VECTOR'&&p.vectorPaths?.length)n=figma.createVector();
   else if(type==='ELLIPSE')n=figma.createEllipse();
   else if(type==='RECTANGLE')n=figma.createRectangle();
   else n=figma.createFrame();
   familyMade.push(n);made.push(n.id);n.name=name;
   if('fills'in n)n.fills=[];
   if('strokes'in n)n.strokes=[];
   if(n.type==='TEXT'){
    const size=p.fontSize||14;const style=await textStyle(size,p.fontWeight||400);
    n.fontName=style.fontName;await n.setTextStyleIdAsync(style.id);n.characters=p.characters||'';
    n.textAlignHorizontal=p.textAlignHorizontal||'LEFT';n.textAlignVertical=p.textAlignVertical||'TOP';
    n.textAutoResize='HEIGHT';n.resize(Math.max(w,1),Math.max(h,size*1.5));if(p.textAutoResize==='WIDTH_AND_HEIGHT'||h<=size*1.8)n.textAutoResize='WIDTH_AND_HEIGHT';
   }else{
    if(n.type==='VECTOR'&&p.vectorPaths)n.vectorPaths=p.vectorPaths;
    if('resize'in n)n.resize(Math.max(w,.01),Math.max(h,.01));
   }
   if('fills'in n)n.fills=(p.fills||[]).map(f=>paint(f,n.type==='TEXT'?'text':'fill',n));
   if('fills'in n&&(type==='BOOLEAN_OPERATION'||(type==='INSTANCE'&&children.length===1&&source.nodes[children[0]][0]==='VECTOR')))n.fills=[];
   if('strokes'in n)n.strokes=(p.strokes||[]).map(f=>paint(f,'stroke',n));
   if('strokeWeight'in n)n.strokeWeight=p.strokeWeight??1;
   if('strokeAlign'in n)n.strokeAlign=p.strokeAlign||'INSIDE';
   if('cornerRadius'in n&&typeof p.cornerRadius==='number')n.cornerRadius=p.cornerRadius;
   n.opacity=p.opacity??1;
   if(n.type==='FRAME'||n.type==='COMPONENT'){
    n.clipsContent=p.clipsContent||false;
    for(const childIndex of children){const child=await nodeAt(childIndex);n.appendChild(child);const row=source.nodes[childIndex];child.x=row[2];child.y=row[3];}
    if(p.layoutMode&&p.layoutMode!=='NONE'){
     n.layoutMode=p.layoutMode;n.primaryAxisAlignItems=p.primaryAxisAlignItems||'MIN';n.counterAxisAlignItems=p.counterAxisAlignItems||'MIN';
     for(const key of ['paddingTop','paddingRight','paddingBottom','paddingLeft','itemSpacing']as const){const value=key==='itemSpacing'?(p[key]||0):Math.max(0,p[key]||0);n[key]=value;bindNumber(n,key,value);}
     n.resize(Math.max(w,.01),Math.max(h,.01));
     for(let ci=0;ci<n.children.length;ci++){const child=n.children[ci],cp=source.nodes[children[ci]][6];if('layoutPositioning'in child&&cp.layoutPositioning==='ABSOLUTE')child.layoutPositioning='ABSOLUTE';else{if('layoutAlign'in child)child.layoutAlign=cp.layoutAlign||'INHERIT';if('layoutGrow'in child)child.layoutGrow=cp.layoutGrow||0;}}
     n.primaryAxisSizingMode=p.primaryAxisSizingMode||'FIXED';n.counterAxisSizingMode=p.counterAxisSizingMode||'FIXED';
    }
    if(typeof p.cornerRadius==='number')bindNumber(n,'cornerRadius',p.cornerRadius);
   }
   n.x=x;n.y=y;return n;
  }
  const components:ComponentNode[]=[];
  try{
   for(let i=0;i<source.roots.length;i++){
    const root=source.roots[i];const n=await nodeAt(root.node,true);if(n.type!=='COMPONENT')throw Error('Sai loại component');
    n.name=root.name.includes('=')?root.name.replace(/,\s*/g,', '):'Variant=default';
    n.description='Airdata '+source.family+'. Adapted from Ant Design native component '+root.id+'; Airdata UI and Airdata semantic variables. Source: https://www.figma.com/design/'+source.sourceFile+'/?node-id='+root.id.replace(':','-');
    components.push(n);
   }
   const set=figma.combineAsVariants(components,targetPage);made.push(set.id);newSetIds.add(set.id);set.name=setName;set.description='Airdata v1 / '+source.family+'. '+components.length+' representative variants rebuilt as editable layers from Ant Design. Original variant structure is retained. '+source.sourceFile+' / '+source.sourceId+'. Library draft; code parity and complete state coverage pending.';
   const textKeys=new Map<string,string>();for(const c of components){const occurrence=new Map<string,number>();for(const t of c.findAllWithCriteria({types:['TEXT']})){if(!t.characters.trim())continue;const signature=t.name+' / '+t.characters;const count=(occurrence.get(signature)||0)+1;occurrence.set(signature,count);const identity=signature+' / '+count;let key=textKeys.get(identity);if(!key){key=set.addComponentProperty('Text '+(textKeys.size+1),'TEXT',t.characters);textKeys.set(identity,key);}t.componentPropertyReferences={...t.componentPropertyReferences,characters:key};}}
   const colW=Math.max(...components.map(n=>n.width))+48;const rowH=Math.max(...components.map(n=>n.height))+48;
   components.forEach((n,i)=>{n.x=24+(i%2)*colW;n.y=24+Math.floor(i/2)*rowH;});
   set.resize(colW*Math.min(2,components.length)+48,rowH*Math.ceil(components.length/2)+48);set.x=160;set.y=familyY;familyY+=set.height+140;
   results.push({family:source.family,id:set.id,variants:components.length,sourceId:source.sourceId,sourceVariants:source.roots.map(r=>r.id)});
  }catch(error){for(const node of familyMade.reverse())if(!node.removed)node.remove();throw Error(source.family+': '+String(error));}
 }

 const propertyQA:{family:string;passed:boolean}[]=[];const polishedIds:string[]=[];
 for(const source of sources){
  const result=results.find(r=>r.family===source.family);if(!result)throw Error('Thiếu bộ mới');
  const owner=await figma.getNodeByIdAsync(result.id);if(!owner||owner.type!=='COMPONENT_SET')throw Error('Sai bộ component');
  if(!polishExisting&&!newSetIds.has(owner.id))continue;
  const componentOwner:ComponentSetNode=owner;const definitions=owner.componentPropertyDefinitions;
  for(const root of source.roots){
   const name=root.name.includes('=')?root.name.replace(/,\s*/g,', '):'Variant=default';
   const variant=owner.children.find(n=>n.name===name);if(!variant||variant.type!=='COMPONENT')throw Error('Không tìm thấy variant '+name);
   const patch=AIRDATA_GEOMETRY_PATCHES.find(p=>p.family===source.family&&p.rootId===root.id);
   function walk(n:SceneNode,index:number,path:number[]){
    const row=source.nodes[index],p=row[6];
    const extra=patch?.changes.find(c=>c.path.join('/')===path.join('/'))?.patch;
    if(extra){if('isMask'in n&&extra.isMask)n.isMask=true;if('maskType'in n&&extra.maskType)n.maskType=extra.maskType;if('opacity'in n&&extra.opacity===0)n.opacity=0;if('topLeftRadius'in n&&extra.radii){n.topLeftRadius=extra.radii[0];n.topRightRadius=extra.radii[1];n.bottomRightRadius=extra.radii[2];n.bottomLeftRadius=extra.radii[3];}}
    if('fills'in n)n.fills=(p.fills||[]).map(f=>paint(f,n.type==='TEXT'?'text':'fill'));
    if('fills'in n&&(row[0]==='BOOLEAN_OPERATION'||(row[0]==='INSTANCE'&&row[7].length===1&&source.nodes[row[7][0]][0]==='VECTOR')))n.fills=[];
    if('strokes'in n)n.strokes=(p.strokes||[]).map(f=>paint(f,'stroke'));
    if(n.type==='TEXT'){
     const original=p.characters||'',desired=AIRDATA_COPY[original]||original;
     if(n.characters===original||n.characters===desired){
      const key=n.componentPropertyReferences?.characters;
      if(key&&definitions[key]?.defaultValue===original&&original!==desired)componentOwner.editComponentProperty(key,{defaultValue:desired});
      n.characters=desired;
      if(p.textAutoResize==='WIDTH_AND_HEIGHT'||row[5]<=(p.fontSize||14)*1.8)n.textAutoResize='WIDTH_AND_HEIGHT';
      else{n.textAutoResize='HEIGHT';n.resize(Math.max(row[4],1),Math.max(row[5],(p.fontSize||14)*1.5));}
      if(original.includes('Swap')&&n.parent?.type==='FRAME'){n.parent.strokes=[];n.parent.fills=[paint({type:'SOLID',color:{r:.97,g:.97,b:.97}},'fill')];}
     }
    }
    if(n.type==='FRAME'||n.type==='COMPONENT'){
     n.clipsContent=Boolean(p.clipsContent);
     const children=n.children;if(children.length!==row[7].length)throw Error('Cấu trúc nguồn khác tại '+source.family+'/'+path.join('/'));
     for(let i=0;i<children.length;i++){
      const child=children[i],cr=source.nodes[row[7][i]],cp=cr[6];walk(child,row[7][i],[...path,i]);
      if('layoutPositioning'in child&&n.layoutMode!=='NONE'&&cp.layoutPositioning==='ABSOLUTE'){child.layoutPositioning='ABSOLUTE';child.x=cr[2];child.y=cr[3];}
      else if(n.layoutMode==='NONE'){child.x=cr[2];child.y=cr[3];}
     }
    }
   }
   walk(variant,root.node,[]);polishedIds.push(variant.id);
  }
  const components=owner.children.filter((n):n is ComponentNode=>n.type==='COMPONENT');
  const colW=Math.max(...components.map(n=>n.width))+48,rowH=Math.max(...components.map(n=>n.height))+48;
  components.forEach((n,i)=>{n.x=24+(i%2)*colW;n.y=24+Math.floor(i/2)*rowH;});owner.resize(colW*Math.min(2,components.length)+48,rowH*Math.ceil(components.length/2)+48);
  const qaComponent=components.find(c=>c.findAllWithCriteria({types:['TEXT']}).length>0)||components[0];const instance=qaComponent.createInstance();made.push(instance.id);
  try{const visibleText=qaComponent.findAllWithCriteria({types:['TEXT']}).find(t=>t.componentPropertyReferences?.characters);const textKey=visibleText?.componentPropertyReferences?.characters;let passed=true;if(textKey){instance.setProperties({[textKey]:'QA Airdata'});passed=instance.findAllWithCriteria({types:['TEXT']}).some(t=>t.characters==='QA Airdata');}if(!passed)throw Error(source.family+': Text property không cập nhật');propertyQA.push({family:source.family,passed});}finally{instance.remove();}
 }


 const avatarSource=sources.find(s=>s.family==='Avatar');const avatarResult=results.find(s=>s.family==='Avatar');
 if(avatarSource&&avatarResult){
  const avatar=await figma.getNodeByIdAsync(avatarResult.id);const pilot=figma.root.children.find(p=>p.name==='Pilot / Airdata Evolution');
  if(!pilot)throw Error('Thiếu thư viện icon Airdata');await pilot.loadAsync();
  const glyphOwner=pilot.children.find(n=>n.name==='Pilot / Glyph / Utility / User');
  const glyph=glyphOwner?.type==='COMPONENT_SET'?(glyphOwner.children.find((n):n is ComponentNode=>n.type==='COMPONENT'&&/outline/i.test(n.name))||glyphOwner.children.find((n):n is ComponentNode=>n.type==='COMPONENT')):glyphOwner?.type==='COMPONENT'?glyphOwner:null;
  if(!glyph)throw Error('Thiếu User glyph Airdata');
  const palette=(await figma.variables.getLocalVariableCollectionsAsync()).find(c=>c.id==='VariableCollectionId:4038:84');
  const brandMode=palette?.modes.find(m=>m.name==='Brand');
  if(avatar&&avatar.type==='COMPONENT_SET')for(const root of avatarSource.roots){
   const name=root.name.replace(/,\s*/g,', '),variant=avatar.children.find(n=>n.name===name);
   if(!variant||variant.type!=='COMPONENT')continue;const row=avatarSource.nodes[root.node];
   variant.resize(row[4],row[5]);variant.primaryAxisSizingMode='FIXED';variant.counterAxisSizingMode='FIXED';variant.setBoundVariable('cornerRadius',null);variant.cornerRadius=root.name.includes('Shape=circle')?100:4;variant.clipsContent=false;
   variant.fills=[boundColorPaint(semantic('Surface / Brand Subtle'),variant)];
   const anchor=variant.children.find(n=>n.name==='badge-anchor');if(anchor)anchor.visible=false;
   const widthHelper=variant.children.find(n=>n.name==='width <- change size here');if(widthHelper)widthHelper.visible=false;
   const wrapper=variant.children.find(n=>n.name==='wrapper'||n.name==='icon-wrapper-h');
   if(wrapper&&wrapper.type==='FRAME'){
    wrapper.layoutMode='HORIZONTAL';wrapper.primaryAxisSizingMode='FIXED';wrapper.counterAxisSizingMode='FIXED';wrapper.resize(row[4],row[5]);wrapper.primaryAxisAlignItems='CENTER';wrapper.counterAxisAlignItems='CENTER';wrapper.layoutGrow=0;wrapper.fills=[];wrapper.clipsContent=false;
    if(root.name.includes('Type=icon')){
     for(const child of wrapper.children)if(child.name!=='Airdata Avatar Icon')child.visible=false;
     let icon=wrapper.children.find(n=>n.name==='Airdata Avatar Icon');
     if(!icon){icon=glyph.createInstance();made.push(icon.id);icon.name='Airdata Avatar Icon';wrapper.appendChild(icon);}
     icon.visible=true;const size=Math.round(row[4]/2);if(icon.type==='INSTANCE'&&Math.abs(icon.width-size)>.01)icon.rescale(size/icon.width);
     if(icon.type==='INSTANCE'&&palette&&brandMode)icon.setExplicitVariableModeForCollection(palette,brandMode.modeId);
    }
   }
   const numeric=root.name.includes('Badge=numeric'),dot=root.name.includes('Badge=dot');
   let badge=variant.children.find(n=>n.name==='Airdata Avatar Badge');
   if(numeric||dot){
    if(!badge){badge=figma.createFrame();made.push(badge.id);badge.name='Airdata Avatar Badge';variant.appendChild(badge);}
    if(badge.type==='FRAME'){
     badge.visible=true;badge.layoutMode='HORIZONTAL';badge.primaryAxisAlignItems='CENTER';badge.counterAxisAlignItems='CENTER';badge.resize(numeric?24:8,numeric?16:8);badge.primaryAxisSizingMode='FIXED';badge.counterAxisSizingMode='FIXED';badge.cornerRadius=100;badge.fills=[boundColorPaint(danger,badge)];badge.layoutPositioning='ABSOLUTE';badge.x=row[4]-(numeric?12:4);badge.y=numeric?-6:-4;
     if(numeric&&!badge.children.some(n=>n.type==='TEXT')){const t=figma.createText();made.push(t.id);const s=await textStyle(12,600);t.fontName=s.fontName;await t.setTextStyleIdAsync(s.id);t.characters='99';t.fills=[figma.variables.setBoundVariableForPaint({type:'SOLID',color:{r:1,g:1,b:1}},'color',semantic('Text / On Brand'))];badge.appendChild(t);}
     if(numeric){const sourceCount=variant.findAllWithCriteria({types:['TEXT']}).find(t=>t.characters==='99'&&t.componentPropertyReferences?.characters);const renderedCount=badge.children.find((n):n is TextNode=>n.type==='TEXT');if(sourceCount&&renderedCount)renderedCount.componentPropertyReferences={...renderedCount.componentPropertyReferences,characters:sourceCount.componentPropertyReferences?.characters};}
    }
   }else if(badge)badge.visible=false;
  }
 }
 for(const family of ['Collapse','Drawer']){const r=results.find(r=>r.family===family);if(!r)continue;const set=await figma.getNodeByIdAsync(r.id);if(!set||set.type!=='COMPONENT_SET')continue;for(const t of set.findAllWithCriteria({types:['TEXT']})){if(t.characters!=='Nội dung chi tiết đặt chỗ')continue;const style=await textStyle(14,400);await t.setTextStyleIdAsync(style.id);t.textAutoResize='HEIGHT';const parent=t.parent;if(parent&&parent.type==='FRAME'){parent.clipsContent=false;t.resize(Math.max(parent.width-16,120),21);}t.fills=[paint({type:'SOLID',color:{r:0,g:0,b:0},opacity:.65},'text',t)];}}
 let packedY=80;for(const result of results){const set=await figma.getNodeByIdAsync(result.id);if(set&&set.type==='COMPONENT_SET'){set.x=160;set.y=packedY;packedY+=set.height+140;}}
 postPilotProgress('Đang ghép catalog 40 nhóm component...');
 const baseline=await figma.getNodeByIdAsync('0:1');if(!baseline||baseline.type!=='PAGE')throw Error('Thiếu baseline');await baseline.loadAsync();
 const original=baseline.findAllWithCriteria({types:['COMPONENT_SET']});
 const all:{family:string;node:ComponentSetNode;source:string}[]=[];
 for(const set of original){
  const family=set.name.split('/').pop()?.trim()||set.name;
  let node=set;
  if(family==='Input'){const n=await figma.getNodeByIdAsync('4075:2462');if(n?.type==='COMPONENT_SET')node=n;}
  if(family==='Checkbox'){const n=await figma.getNodeByIdAsync('4072:1973');if(n?.type==='COMPONENT_SET')node=n;}
  all.push({family,node,source:'Airdata existing'});
 }
 for(const r of results){const n=await figma.getNodeByIdAsync(r.id);if(n?.type==='COMPONENT_SET')all.push({family:r.family,node:n,source:'Ant → Airdata / new'});}
 if(all.length!==40)throw Error('Catalog không đủ 40 nhóm.');
 let catalogPage=figma.root.children.find(p=>p.name==='Airdata / Catalog v1');if(!catalogPage){catalogPage=figma.createPage();catalogPage.name='Airdata / Catalog v1';made.push(catalogPage.id);}
 await figma.setCurrentPageAsync(catalogPage);
 let board=catalogPage.children.find(n=>n.name==='Airdata / Component catalog v1');
 if(board&&board.type!=='FRAME')throw Error('Catalog có xung đột.');
 if(!board){
  const layout=(name:string,width:number,direction:'VERTICAL'|'HORIZONTAL'='VERTICAL')=>{const f=figma.createFrame();made.push(f.id);f.name=name;f.layoutMode=direction;f.fills=[];f.itemSpacing=24;f.resize(width,100);f.primaryAxisSizingMode='AUTO';f.counterAxisSizingMode='FIXED';return f;};
  const fill=(n:GeometryMixin,role:string)=>{n.fills=[boundColorPaint(semantic(role),n as SceneNode)];};
  const text=async(value:string,size=16,bold=false)=>{const t=figma.createText();made.push(t.id);const s=await textStyle(size,bold?600:400);t.fontName=s.fontName;await t.setTextStyleIdAsync(s.id);t.characters=value;fill(t,'Text / Primary');return t;};
  const root=layout('Airdata / Component catalog v1',2000);catalogPage.appendChild(root);root.x=160;root.y=160;root.paddingTop=64;root.paddingBottom=64;root.paddingLeft=64;root.paddingRight=64;root.itemSpacing=32;fill(root,'Surface / Subtle');root.clipsContent=false;
  const header=layout('Airdata / Library overview',1872);fill(header,'Surface / Default');header.paddingTop=32;header.paddingBottom=32;header.paddingLeft=32;header.paddingRight=32;
  header.appendChild(await text('AIRDATA / DESIGN SYSTEM',14,true));header.appendChild(await text('Built for travel. Ready to compose.',40,true));
  header.appendChild(await text('40 component families · '+all.reduce((sum,x)=>sum+x.node.children.length,0)+' variants · Airdata UI · Airdata semantic tokens',24,true));
  header.appendChild(await text('20 existing families + 20 Ant-derived families. Editable components, native variant properties and exposed text.',16));
  header.appendChild(await text('Library draft v1 · Baseline preserved · Design acceptance and code parity pending',14));root.appendChild(header);
  const cats=[{name:'01 / Actions & navigation',names:['Button','IconButton','Breadcrumb','Tabs','Pagination','Menu','Steps','Segmented']},{name:'02 / Forms & input',names:['Input','Textarea','Checkbox','Radio','Switch','Select','Combobox','InputNumber','Slider','Rate','Upload']},{name:'03 / Data & content',names:['Avatar','Badge','Card','Collapse','Descriptions','Divider','List','Statistic','Tag','Timeline']},{name:'04 / Feedback & overlays',names:['Alert','Spinner','Progress','Tooltip','Popover','Dialog','Drawer','Notification','Result','Empty','Skeleton']}];
  for(const cat of cats){
   const section=layout(cat.name,1872);section.appendChild(await text(cat.name,28,true));root.appendChild(section);
   const members=cat.names.map(name=>all.find(a=>a.family===name)).filter((a):a is typeof all[number]=>Boolean(a));
   if(members.length!==cat.names.length)throw Error('Không tìm thấy '+cat.names.filter(n=>!all.some(a=>a.family===n)).join(', '));
   for(let row=0;row<members.length;row+=3){const rowFrame=layout(cat.name+' / Row '+row,1872,'HORIZONTAL');rowFrame.counterAxisSizingMode='AUTO';rowFrame.primaryAxisAlignItems='MIN';section.appendChild(rowFrame);
    for(const item of members.slice(row,row+3)){
     const card=layout(item.family+' / Showcase',608);fill(card,'Surface / Default');card.cornerRadius=12;card.paddingTop=24;card.paddingBottom=24;card.paddingLeft=24;card.paddingRight=24;card.itemSpacing=16;
     rowFrame.appendChild(card);card.appendChild(await text(item.family,24,true));card.appendChild(await text(item.node.children.length+' variants · '+item.source,14));
     const preview=layout('Instances / '+item.family,560);preview.resize(560,330);preview.primaryAxisSizingMode='FIXED';preview.counterAxisSizingMode='FIXED';preview.primaryAxisAlignItems='CENTER';preview.counterAxisAlignItems='CENTER';preview.itemSpacing=20;card.appendChild(preview);
     const count=item.node.children[0].height<110?Math.min(3,item.node.children.length):1;
     for(let j=0;j<count;j++){const index=count===1?0:Math.min(item.node.children.length-1,Math.round(j*(item.node.children.length-1)/Math.max(count-1,1)));const c=item.node.children[index];if(c.type!=='COMPONENT')continue;const instance=c.createInstance();made.push(instance.id);preview.appendChild(instance);const factor=Math.min(1,520/instance.width,((300-(count-1)*20)/count)/instance.height);if(factor<1)instance.rescale(factor);}
     card.appendChild(await text('Native component instances · edit properties in Figma',12));
    }
   }
  }
  const footer=layout('Scope & next checks',1872);footer.appendChild(await text('Next: complete states, document usage, verify code parity.',24,true));footer.appendChild(await text('Table / Form / DatePicker and the 36-glyph Airdata icon pilot remain on Pilot / Airdata Evolution.',16));footer.appendChild(await text('Ant source: dbvNE5aLRcNGpijITbzgEo · Source node IDs retained in component descriptions. No library publishing performed.',14));root.appendChild(footer);
  board=root;made.push(...root.findAllWithCriteria({types:['INSTANCE']}).map(n=>n.id));
 }
 if(!board||board.type!=='FRAME')throw Error('Catalog không hợp lệ.');
 for(const preview of board.findAll(n=>n.type==='FRAME'&&n.name.startsWith('Instances / '))){if(preview.type!=='FRAME')continue;const instances=preview.children.filter((n):n is InstanceNode=>n.type==='INSTANCE');if(preview.name==='Instances / Drawer'){for(const n of instances){const main=await n.getMainComponentAsync();const masterText=main?.findAllWithCriteria({types:['TEXT']})[0],instanceText=n.findAllWithCriteria({types:['TEXT']})[0];if(masterText&&instanceText&&typeof masterText.fontSize==='number'&&typeof instanceText.fontSize==='number'){const factor=masterText.fontSize/instanceText.fontSize;if(factor>1.01)n.rescale(factor);}n.resize(520,300);}}else{const h=(300-Math.max(0,instances.length-1)*20)/Math.max(1,instances.length);for(const n of instances){const factor=Math.min(1,520/n.width,h/n.height);if(factor<.999)n.rescale(factor);}}}

 if(await baselinePilotSnapshot()!==before)throw Error('Baseline inventory thay đổi.');
 figma.currentPage.selection=[board];figma.viewport.scrollAndZoomIntoView([board]);
 const counts={families:40,newFamilies:results.length,newVariants:results.reduce((n,r)=>n+r.variants,0),totalCatalogVariants:all.reduce((n,r)=>n+r.node.children.length,0)};
 return {counts,pageId:targetPage.id,catalogPageId:catalogPage.id,catalogId:board.id,sets:results,textStylesCreated:newStyles,createdNodeIds:made,baselinePreserved:true,sourceCached:true,propertyQA,polishedIds,acceptancePending:true};
}

const airdataPriorHandler=figma.ui.onmessage;
figma.ui.onmessage=async (message:{type?:string;sources?:ExpansionSource[]},props:OnMessageProperties)=>{
 if(!['EXPAND','POLISH'].includes(message.type||'')){if(airdataPriorHandler)await airdataPriorHandler(message,props);return;}
 if(pilotBusy)return;pilotBusy=true;
 try{if(figma.fileKey&&figma.fileKey!=='MMpjP9AnveDuv43uqRxMsQ')throw Error('Mở đúng file Airdata DS.');if(!message.sources||message.sources.length!==20||message.sources.some(s=>s.sourceFile!=='dbvNE5aLRcNGpijITbzgEo'||!Array.isArray(s.nodes)||s.nodes.length>500)||JSON.stringify(message.sources).length>700000)throw Error('Bộ nguồn không hợp lệ.');const expansion=await buildAirdataExpansion(message.sources,message.type==='POLISH');figma.ui.postMessage({type:'RESULT',action:'EXPAND',...expansion});}
 catch(error){figma.ui.postMessage({type:'ERROR',message:String(error)});}
 finally{pilotBusy=false;}
};

