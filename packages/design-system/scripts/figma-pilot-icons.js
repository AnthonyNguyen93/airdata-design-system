/* Shared by the Figma cloud writer and isolated Desktop pilot runner.
 * New icon styles are proposals. Existing masters and SVG sources are never edited.
 */
async function buildAirdataPilotIcons(figma, assets) {
  const createdNodeIds = [], mutatedNodeIds = [];
  const remember = n => { createdNodeIds.push(n.id); return n; };
  const page = figma.root.children.find(p => p.name === 'Pilot / Airdata Evolution');
  if (!page) throw new Error('Pilot page is missing');
  await figma.setCurrentPageAsync(page);
  const existing = page.children.find(n => n.name === 'Pilot / Icon Review');
  if (existing) {
    if (existing.id !== '4038:302') throw new Error('Same-name unmanaged icon board; explicit node-ID reconciliation required');
    return { existing: true, reviewId: existing.id, createdNodeIds, mutatedNodeIds };
  }
  if (page.children.some(n => /^Pilot \/ (Glyph|Icon Slot)/.test(n.name))) {
    throw new Error('Partial pilot detected. Preserve nodes and reconcile by IDs before retrying.');
  }
  const vars = await figma.variables.getLocalVariablesAsync();
  const byName = name => { const matches = vars.filter(v => v.name === name);
    if (matches.length !== 1) throw new Error(`Expected one variable: ${name}`); return matches[0]; };
  const roles = {
    Default: [byName('Semantic / Color / Text / Primary'), byName('Semantic / Color / Surface / Subtle')],
    Brand: [byName('Semantic / Color / Text / Brand'), byName('Semantic / Color / Surface / Brand Subtle')],
    Disabled: [byName('Semantic / Color / Text / Disabled'), byName('Semantic / Color / Background / Disabled')]
  };
  const background = byName('Semantic / Color / Surface / Default');
  const inv = byName('Semantic / Color / Text / On Brand');
  const gap = byName('Primitive / Space / 16');
  const pad = byName('Primitive / Space / 32');
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  if (collections.some(c => c.name === 'Pilot / Icon Palette')) throw new Error('Partial palette exists; reconcile first');
  const palette = figma.variables.createVariableCollection('Pilot / Icon Palette');
  palette.renameMode(palette.modes[0].modeId, 'Default');
  const modes = { Default: palette.modes[0].modeId, Brand: palette.addMode('Brand'), Disabled: palette.addMode('Disabled') };
  const primary = figma.variables.createVariable('Pilot / Icon / Primary', palette, 'COLOR');
  const accent = figma.variables.createVariable('Pilot / Icon / Accent', palette, 'COLOR');
  primary.scopes = ['SHAPE_FILL', 'STROKE_COLOR']; accent.scopes = ['SHAPE_FILL', 'STROKE_COLOR'];
  primary.setVariableCodeSyntax('WEB', 'var(--pilot-icon-primary)');
  accent.setVariableCodeSyntax('WEB', 'var(--pilot-icon-accent)');
  for (const color of Object.keys(modes)) {
    primary.setValueForMode(modes[color], { type: 'VARIABLE_ALIAS', id: roles[color][0].id });
    accent.setValueForMode(modes[color], { type: 'VARIABLE_ALIAS', id: roles[color][1].id });
  }
  const bindPaint = (paint, variable) => figma.variables.setBoundVariableForPaint(paint, 'color', variable);
  const paint = variable => bindPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, variable);
  const glyphs = [];
  for (const [index, asset] of assets.entries()) {
    const variants = [];
    for (const style of ['Outline', 'Filled', 'Duotone']) {
      const component = remember(figma.createComponent());
      component.name = `Style=${style}`; component.resize(24, 24); component.fills = [];
      const svg = remember(figma.createNodeFromSvg(asset[style.toLowerCase()]));
      component.appendChild(svg); svg.name = 'Glyph';
      const scale = Math.min(24 / svg.width, 24 / svg.height);
      svg.resize(svg.width * scale, svg.height * scale);
      svg.x = (24 - svg.width) / 2; svg.y = (24 - svg.height) / 2;
      for (const n of svg.findAll()) {
        createdNodeIds.push(n.id);
        for (const prop of ['fills', 'strokes']) {
          if (!(prop in n) || !Array.isArray(n[prop])) continue;
          n[prop] = n[prop].map(p => {
            if (p.type !== 'SOLID') return p;
            const c = p.color;
            const inverse = c.r > 0.98 && c.g > 0.98 && c.b > 0.98;
            const secondary = !inverse && c.r > 0.7 && c.g > 0.7 && c.b > 0.7;
            return bindPaint(p, inverse ? inv : secondary ? accent : primary);
          });
        }
      }
      variants.push(component);
    }
    const set = remember(figma.combineAsVariants(variants, page));
    set.name = `Pilot / Glyph / ${asset.category} / ${asset.name}`;
    set.description = `EXPERIMENTAL. Outline exported from Airdata master ${asset.sourceId}. Filled and Duotone are review proposals, not approved replacements. Colors inherit Pilot / Icon Palette from the slot. Baseline geometry remains unchanged.`;
    set.fills = []; set.x = 1200 + (index % 3) * 240; set.y = 80 + Math.floor(index / 3) * 140;
    variants.forEach((n, i) => { n.x = 24 + i * 56; n.y = 24; });
    set.resizeWithoutConstraints(200, 80);
    glyphs.push({ name: asset.name, setId: set.id, variants: variants.map(n => ({ id: n.id, style: n.name.slice(6) })) });
  }
  const slots = [];
  for (const color of Object.keys(modes)) {
    const comp = remember(figma.createComponent()); comp.name = `Color=${color}`;
    comp.resize(24, 24); comp.fills = [];
    comp.setExplicitVariableModeForCollection(palette, modes[color]);
    const main = await figma.getNodeByIdAsync(glyphs[0].variants[0].id);
    const icon = remember(main.createInstance()); comp.appendChild(icon); icon.name = 'Icon'; icon.x = 0; icon.y = 0;
    slots.push(comp);
  }
  const slotSet = remember(figma.combineAsVariants(slots, page));
  slotSet.name = 'Pilot / Icon Slot'; slotSet.x = 1200; slotSet.y = 720; slotSet.fills = [];
  slotSet.description = 'EXPERIMENTAL. Set Color on this slot, then swap Icon. Palette mode is inherited across glyph swaps. Direct vector-fill override persistence is not promised.';
  const key = slotSet.addComponentProperty('Icon', 'INSTANCE_SWAP', glyphs[0].variants[0].id);
  slots.forEach((n, i) => { n.x = 24 + i * 72; n.y = 24; n.children[0].componentPropertyReferences = { mainComponent: key }; });
  slotSet.resizeWithoutConstraints(260, 80);
  const review = remember(figma.createAutoLayout('VERTICAL', { name: 'Pilot / Icon Review', itemSpacing: 16 }));
  page.appendChild(review); review.x = 80; review.y = 80; review.resize(880, 100);
  review.primaryAxisSizingMode = 'AUTO'; review.counterAxisSizingMode = 'FIXED';
  review.fills = [paint(background)]; review.setBoundVariable('itemSpacing', gap);
  for (const side of ['paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight']) review.setBoundVariable(side, pad);
  for (const glyph of glyphs) {
    const row = remember(figma.createAutoLayout('HORIZONTAL', { name: `Icon Row / ${glyph.name}`, itemSpacing: 16 }));
    review.appendChild(row); row.fills = []; row.counterAxisAlignItems = 'CENTER';
    row.paddingLeft = 160; row.paddingTop = 12; row.paddingBottom = 12;
    row.setBoundVariable('itemSpacing', gap);
    for (const variant of glyph.variants) for (const [i, color] of Object.keys(modes).entries()) {
      const instance = remember(slots[i].createInstance()); row.appendChild(instance);
      instance.name = `${glyph.name} / ${variant.style} / ${color}`;
      instance.setProperties({ [key]: variant.id });
    }
  }
  return { createdNodeIds, mutatedNodeIds, pageId: page.id, reviewId: review.id,
    paletteId: palette.id, variableIds: [primary.id, accent.id], modes, glyphs, slotSetId: slotSet.id,
    slotPropertyKey: key, glyphVariantCount: 36, slotVariantCount: 3, previewCount: 108 };
}
if (typeof module !== 'undefined') module.exports = { buildAirdataPilotIcons };
