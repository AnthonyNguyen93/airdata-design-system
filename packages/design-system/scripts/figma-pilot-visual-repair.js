/* Native QA fixes scoped to the completed pilot. Baseline masters stay untouched. */
async function repairAirdataPilotVisualQA(figma, buildResult, options = {}) {
  const createdNodeIds = [], mutatedNodeIds = [];
  const made = n => { createdNodeIds.push(n.id); return n; };
  const page = figma.root.children.find(p => p.name === 'Pilot / Airdata Evolution');
  if (!page) throw new Error('Pilot page missing');
  await figma.setCurrentPageAsync(page);
  const review = await figma.getNodeByIdAsync(buildResult.reviewId);
  if (!review || review.name !== 'Pilot / Table & Form Review') throw new Error('Pilot review identity mismatch');
  if (!options.tableOnly && review.getPluginData('airdataPilotVisualRepair') === 'v1') return { existing: true, createdNodeIds, mutatedNodeIds };
  const ids = buildResult.sets || { cells: '4042:814', rows: '4045:966', tables: '4045:2249', datePicker: '4045:2265', forms: '4045:2338' };
  const sets = {};
  for (const [key,id] of Object.entries(ids)) {
    sets[key] = await figma.getNodeByIdAsync(id);
    if (!sets[key] || sets[key].type !== 'COMPONENT_SET' || sets[key].parent !== page) throw new Error(`Pilot set identity mismatch: ${key}`);
  }
  let caption;
  if (!options.tableOnly) {
    const allStyles = await figma.getLocalTextStylesAsync();
    caption = allStyles.find(s => s.name === 'Typography / Caption');
    if (!caption) throw new Error('Caption style missing');
    await figma.loadFontAsync(caption.fontName);
    for (const set of [sets.forms, sets.datePicker]) for (const text of set.findAllWithCriteria({ types: ['TEXT'] })) {
      for (const seg of text.getStyledTextSegments(['fontName'])) await figma.loadFontAsync(seg.fontName);
    }
  }
  const variables = await figma.variables.getLocalVariablesAsync();
  function token(name) { const v = variables.find(v => v.name === name); if (!v) throw new Error(`Missing token ${name}`); return v; }
  const brand = token('Semantic / Color / Text / Brand');
  const inverse = token('Semantic / Color / Text / On Brand');
  const primary = token('Semantic / Color / Text / Primary');
  const error = token('Semantic / Color / Text / Error');
  const paint = v => figma.variables.setBoundVariableForPaint({ type:'SOLID',color:{r:0,g:0,b:0} },'color',v);
  function key(owner,name) {
    const defs = owner.type === 'INSTANCE' ? owner.componentProperties : owner.componentPropertyDefinitions;
    const keys = Object.keys(defs).filter(k => k.split('#')[0] === name);
    if (keys.length > 1) throw new Error(`Ambiguous property ${name}`);
    return keys[0];
  }
  function setProp(instance,name,value) { const k=key(instance,name); if(!k)throw new Error(`Missing property ${name}`);instance.setProperties({[k]:value});mutatedNodeIds.push(instance.id); }
  const checkedKey=key(sets.cells,'Pilot Checked') || sets.cells.addComponentProperty('Pilot Checked','BOOLEAN',false);
  const mixedKey=key(sets.cells,'Pilot Mixed') || sets.cells.addComponentProperty('Pilot Mixed','BOOLEAN',false);
  mutatedNodeIds.push(sets.cells.id);
  for (const cell of sets.cells.children.filter(n=>n.variantProperties.Kind==='selection')) {
    const marks=[['Pilot Check',checkedKey,'<path d="M4 8l2.5 2.5L12 5" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'],
      ['Pilot Mixed',mixedKey,'<path d="M4 8h8" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>']];
    for(const [name,property,geometry] of marks){
      let mark=cell.children.find(n=>n.name===name);
      if(!mark){
        mark=made(figma.createNodeFromSvg('<svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg"><rect width="16" height="16" rx="3" fill="#16610E"/>'+geometry+'</svg>'));
        cell.appendChild(mark);mark.name=name;mark.layoutPositioning='ABSOLUTE';
        mark.x=cell.paddingLeft;mark.y=(cell.height-16)/2;mark.constraints={horizontal:'MIN',vertical:'CENTER'};
        for(const v of mark.findAllWithCriteria({types:['VECTOR']}))for(const prop of ['fills','strokes']){
          v[prop]=v[prop].map(p=>p.type!=='SOLID'?p:figma.variables.setBoundVariableForPaint(p,'color',p.color.r>0.95&&p.color.g>0.95&&p.color.b>0.95?inverse:brand));
        }
      }
      mark.visible=false;mark.componentPropertyReferences={visible:property};mutatedNodeIds.push(cell.id,mark.id);
    }
  }
  // The baseline Checkbox exposes state booleans but contains no check/mixed glyph.
  // Add visual state only to our helper; mirror the existing semantic properties.
  const rowSelections=[];
  for(const row of sets.rows.children){const c=row.children.find(n=>n.name==='Selection Cell');if(c)rowSelections.push(c);}
  for(const table of sets.tables.children){const h=table.children.find(n=>n.name==='Header');const c=h&&h.children.find(n=>n.name==='Header 0');if(c)rowSelections.push(c);}
  for(const c of rowSelections){
    const cb=c.findOne(n=>n.type==='INSTANCE'&&n.name==='Selection');if(!cb)throw new Error('Nested Checkbox missing');
    const ck=key(cb,'Checked'),mk=key(cb,'Indeterminate');
    setProp(c,'Pilot Checked',Boolean(ck&&cb.componentProperties[ck].value));
    setProp(c,'Pilot Mixed',Boolean(mk&&cb.componentProperties[mk].value));
  }
  for(const table of sets.tables.children)for(const n of table.children.filter(n=>['Pagination','Empty'].includes(n.name))){
    n.resize(table.width,n.height);n.primaryAxisSizingMode='FIXED';n.counterAxisSizingMode='AUTO';
    n.primaryAxisAlignItems=n.name==='Pagination'?'MAX':'CENTER';mutatedNodeIds.push(n.id);
  }
  if (options.tableOnly) return {createdNodeIds,mutatedNodeIds,selectionGlyphs:true,footerAlignment:true,formRepairPending:true};
  for(const date of sets.datePicker.children){
    const input=date.children.find(n=>n.type==='INSTANCE');if(!input)throw new Error('Date field missing');
    const pk=key(input,'Placeholder');const current=pk&&input.componentProperties[pk].value;
    if(['dd/mm/yyyy','user@airdata.aero'].includes(current))setProp(input,'Placeholder','06/11/2026');
    input.counterAxisAlignItems='MIN';
    for(const t of input.findAllWithCriteria({types:['TEXT']}))if(t.name==='Placeholder')t.fills=[paint(primary)];
    mutatedNodeIds.push(input.id);
  }
  for(const form of sets.forms.children){
    const fields=form.children.find(n=>n.name==='Flight Fields');
    const input=fields&&fields.children[0];if(!input||input.type!=='INSTANCE')throw new Error('Booking field missing');
    const isError=form.variantProperties.Validation==='error';const pk=key(input,'Placeholder');
    if(pk&&input.componentProperties[pk].value==='user@airdata.aero')setProp(input,'Placeholder',isError?'Nhập mã đặt chỗ':'AD26HN');
    for(const t of input.findAllWithCriteria({types:['TEXT']}))if(t.name==='Placeholder'&&!isError)t.fills=[paint(primary)];
    for(const row of form.children.filter(n=>n.type==='FRAME'))for(const child of row.children)if(child.type==='INSTANCE'){child.counterAxisAlignItems='MIN';mutatedNodeIds.push(child.id);}
    if(isError&&!form.children.some(n=>n.name==='Pilot Error Message')){
      const message=made(figma.createText());message.fontName=caption.fontName;await message.setTextStyleIdAsync(caption.id);
      message.characters='Vui lòng nhập mã đặt chỗ.';message.name='Pilot Error Message';message.fills=[paint(error)];
      form.insertChild(form.children.indexOf(fields)+1,message);
    }
    mutatedNodeIds.push(form.id);
  }
  review.setPluginData('airdataPilotVisualRepair','v1');mutatedNodeIds.push(review.id);
  return {createdNodeIds,mutatedNodeIds,selectionGlyphs:true,formSpecimens:true,footerAlignment:true,nativeVisualQAPending:true};
}
if(typeof module!=='undefined')module.exports={repairAirdataPilotVisualQA};
