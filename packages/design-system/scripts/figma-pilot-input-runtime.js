/* Isolated Input adapter. Run in Desktop/hosted plugin with Airdata UI available. */
async function wireAirdataPilotInputs(figma, options = {}) {
  if (figma.fileKey && figma.fileKey !== 'MMpjP9AnveDuv43uqRxMsQ') throw new Error('Đang mở sai file Airdata.');
  const page = figma.root.children.find(p => p.name === 'Pilot / Airdata Evolution');
  if (!page) throw new Error('Thiếu page Pilot.');
  await figma.setCurrentPageAsync(page);
  figma.skipInvisibleInstanceChildren = false;
  const createdNodeIds = [], mutatedNodeIds = [];
  const review = await figma.getNodeByIdAsync(options.reviewId || '4045:2339');
  const forms = await figma.getNodeByIdAsync(options.formsId || '4045:2338');
  const dates = await figma.getNodeByIdAsync(options.datesId || '4045:2265');
  const source = await figma.getNodeByIdAsync('1:657');
  for (const set of [forms, dates]) if (!set || set.type !== 'COMPONENT_SET' || set.parent !== page) throw new Error('Master Pilot không đúng.');
  if (!review || review.parent !== page || review.name !== 'Pilot / Table & Form Review' || !source || source.type !== 'COMPONENT_SET' || source.children.length !== 8) throw new Error('Sai mốc Input/Pilot.');
  const baseline = source.parent;
  if (!baseline || baseline.type !== 'PAGE') throw new Error('Sai vị trí baseline Input.');
  if (baseline.loadAsync) await baseline.loadAsync();
  const stamp = () => baseline.findAllWithCriteria({types:['COMPONENT_SET']}).map(s => s.id + ':' + s.children.map(c => c.id).join(',')).sort().join('|');
  const beforeBaseline = stamp();
  let wired = page.children.find(n => n.name === 'Pilot / Input (wired)');
  if (wired) {
    const complete=wired.type==='COMPONENT_SET'&&wired.getPluginData('airdataWiredInput')==='v1'&&wired.children.length===16;
    const recoverable=wired.type==='COMPONENT_SET'&&((wired.id==='4075:2462'&&wired.children.length===9)||wired.getPluginData('airdataWiredInput')==='building-v1');
    if(!complete&&!recoverable)throw new Error('Input pilot đang dở hoặc không thuộc runner này; giữ nguyên để rà soát.');
  }
  if(wired&&wired.type!=='COMPONENT_SET')throw new Error('Sai loại Input pilot.');
  function prop(node, name) {
    const defs = node.type === 'INSTANCE' ? node.componentProperties : node.componentPropertyDefinitions;
    const keys = Object.keys(defs).filter(k => k.split('#')[0] === name);
    if (keys.length !== 1) throw new Error('Property không rõ: ' + name);
    return keys[0];
  }
  const targets = [];
  for (const owner of dates.children) targets.push({node:owner.children.find(n => n.type === 'INSTANCE'), content:'value'});
  for (const owner of forms.children) {
    const row = owner.children.find(n => n.name === 'Flight Fields');
    targets.push({node:row && row.children[0], content:owner.variantProperties.Validation === 'error' ? 'placeholder' : 'value'});
  }
  for (const item of targets) {
    const input = item.node;
    if (!input || input.type !== 'INSTANCE') throw new Error('Thiếu Input pilot.');
    item.main = await input.getMainComponentAsync();
    if (!item.main || (item.main.parent.id !== source.id && (!wired || item.main.parent.id !== wired.id))) throw new Error('Input đã được designer thay master; giữ nguyên.');
    prop(input, 'Value'); prop(input, 'Placeholder');
    const box = input.children.find(n => n.type === 'FRAME' && n.name === 'InputBox');
    const display = box && box.children.find(n => n.type === 'TEXT');
    if (!display) throw new Error('Thiếu text InputBox.');
    item.display = display.characters;
  }
  // Fonts and semantic paint tokens are resolved before creating or swapping anything.
  const fonts = new Map();
  for (const text of source.findAllWithCriteria({types:['TEXT']})) for (const seg of text.getStyledTextSegments(['fontName'])) fonts.set(JSON.stringify(seg.fontName), seg.fontName);
  for (const item of targets) for (const text of item.node.findAllWithCriteria({types:['TEXT']})) for (const seg of text.getStyledTextSegments(['fontName'])) fonts.set(JSON.stringify(seg.fontName), seg.fontName);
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
    const normalize=name=>name.replace(/, Content=(value|placeholder)$/,'');
    const sourceNames=source.children.map(c=>c.name);
    for(const c of wired.children)if(c.type!=='COMPONENT'||!sourceNames.includes(normalize(c.name)))throw new Error('Partial Input có node lạ; giữ nguyên.');
    wired.setPluginData('airdataWiredInput','building-v1');
    // Native Figma drops property references on an individually cloned variant.
    function restoreRefs(original, copy) {
      const refs=original.componentPropertyReferences;
      if(refs&&Object.keys(refs).length)copy.componentPropertyReferences={...refs};
      mutatedNodeIds.push(copy.id);
      if('children' in original&&'children' in copy){
        if(original.children.length!==copy.children.length)throw new Error('Variant copy không khớp source.');
        for(let i=0;i<original.children.length;i++)restoreRefs(original.children[i],copy.children[i]);
      }
    }
    const valueKey = prop(source, 'Value'), placeholderKey = prop(source, 'Placeholder');
    for (const original of source.children) {
      const originalName = original.name;
      const candidates=wired.children.filter(c=>normalize(c.name)===originalName&&!c.name.endsWith('Content=placeholder'));
      if(candidates.length!==1)throw new Error('Partial Input có variant trùng hoặc thiếu.');
      const value=candidates[0];
      let hint=wired.children.find(c=>c.name===originalName+', Content=placeholder');
      if(!hint){hint=value.clone();wired.appendChild(hint);createdNodeIds.push(hint.id,...hint.findAll(()=>true).map(n=>n.id));}
      value.name = originalName + ', Content=value'; hint.name = originalName + ', Content=placeholder';
      restoreRefs(original,value);restoreRefs(original,hint);
      for (const [variant, content, key] of [[value,'value',valueKey],[hint,'placeholder',placeholderKey]]) {
        const box = variant.children.find(n => n.type === 'FRAME' && n.name === 'InputBox');
        const text = box && box.children.find(n => n.type === 'TEXT');
        if (!text) throw new Error('Thiếu text trong bản sao Input.');
        text.name = content === 'value' ? 'Value' : 'Placeholder';
        text.componentPropertyReferences = {...text.componentPropertyReferences, characters:key};
        box.primaryAxisAlignItems = 'MIN';
        // Do not read variantProperties until every variant has the new Content axis.
        if (content === 'value') text.fills = [figma.variables.setBoundVariableForPaint({type:'SOLID',color:{r:0,g:0,b:0}}, 'color', originalName.includes('State=disabled') ? disabled : primary)];
      }
    }
    wired.children.forEach((c, i) => { c.x = 32 + (i % 4) * 308; c.y = 48 + Math.floor(i / 4) * 128; });
    wired.resize(1264, 48 + Math.ceil(wired.children.length / 4) * 128);
    wired.description = 'EXPERIMENTAL isolated Airdata Input. Content=value binds visible text to Value; Content=placeholder binds it to Placeholder. Content is explicit because Figma does not derive variants from text emptiness. Original states, fonts, tokens and text property references are retained. No calendar behavior is implemented. Baseline remains unchanged.';
    wired.setPluginData('airdataWiredInput', 'v1');mutatedNodeIds.push(wired.id);
  }
  // Reconcile exact states and preserve the designer-visible text during migration.
  let migrated = 0;
  for (const item of targets) {
    const input = item.node;
    if (item.main.parent.id === wired.id) continue;
    const state = item.main.variantProperties;
    const target = wired.children.find(c => c.variantProperties.Size === state.Size && c.variantProperties.State === state.State && c.variantProperties.Validation === state.Validation && c.variantProperties.Content === item.content);
    if (!target) throw new Error('Thiếu variant Input tương ứng.');
    const name = input.name;
    const originalProps = input.componentProperties;
    const values = {};
    for (const [key, def] of Object.entries(originalProps)) if (def.type !== 'VARIANT') values[key] = def.value;
    const canonical = item.content === 'value' ? prop(input,'Value') : prop(input,'Placeholder');
    values[canonical] = item.display;
    const previous = input.getPluginData('airdataPilotConfig:' + prop(input,'Placeholder'));
    input.swapComponent(target); input.name = name; input.setProperties(values);
    if (previous && item.content === 'value') input.setPluginData('airdataPilotConfig:' + prop(input,'Value'), previous);
    const box = input.children.find(n => n.type === 'FRAME' && n.name === 'InputBox');
    if (!box || box.children.find(n => n.type === 'TEXT').characters !== item.display) throw new Error('Nội dung hiển thị thay đổi ngoài dự kiến; dừng để rà soát.');
    mutatedNodeIds.push(input.id); migrated++;
  }
  if (stamp() !== beforeBaseline) throw new Error('Baseline inventory thay đổi ngoài dự kiến.');
  // Old Desktop binaries explicitly stop on this marker before applying stale Placeholder writes.
  review.setPluginData('airdataPilotComplete', 'v2'); mutatedNodeIds.push(review.id);
  return {setId:wired.id,variants:wired.children.length,migrated,createdNodeIds,mutatedNodeIds,baselinePreserved:true,legacyRunnerBlocked:true};
}

async function verifyAirdataPilotInputWiring(figma, setId) {
  const set = await figma.getNodeByIdAsync(setId);
  if (!set || set.type !== 'COMPONENT_SET' || set.name !== 'Pilot / Input (wired)' || set.children.length !== 16) throw new Error('Thiếu Input wired hoàn chỉnh.');
  const keys = Object.keys(set.componentPropertyDefinitions);
  const valueKey = keys.find(k => k.split('#')[0] === 'Value');
  const placeholderKey = keys.find(k => k.split('#')[0] === 'Placeholder');
  if (!valueKey || !placeholderKey) throw new Error('Thiếu Value/Placeholder.');
  let passed = 0;
  const temporaryNodeIds = [];
  for (const variant of set.children) {
    for (const empty of [false, true]) {
      const instance = variant.createInstance();
      temporaryNodeIds.push(instance.id);
      try {
        const value = empty ? '' : 'QA Value', hint = empty ? '' : 'QA Placeholder';
        instance.setProperties({[valueKey]:value, [placeholderKey]:hint});
        const content = variant.variantProperties.Content;
        const box = instance.children.find(n => n.name === 'InputBox');
        const text = box && box.children.find(n => n.type === 'TEXT');
        if (!text || text.characters !== (content === 'value' ? value : hint) || text.fontName.family !== 'Airdata UI') throw new Error('Input không khớp property: ' + variant.name);
        passed++;
      } finally { instance.remove(); }
    }
  }
  return {passed,total:32,temporaryNodeIds,removedNodeIds:temporaryNodeIds,createdNodeIds:[],mutatedNodeIds:[]};
}
if (typeof module !== 'undefined') module.exports = {wireAirdataPilotInputs,verifyAirdataPilotInputWiring};
