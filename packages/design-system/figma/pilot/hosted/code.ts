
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
