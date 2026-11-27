/* Desktop-only composition: uses the existing Airdata fonts and atoms.
 * Isolated review assets, not replacements for Phase 06B.2C production masters.
 */
async function buildAirdataPilotDesktop(figma) {
  const createdNodeIds = [], mutatedNodeIds = [];
  const made = n => { createdNodeIds.push(n.id); return n; };
  const sources = { input: '1:657', select: '9:103', button: '1:548', checkbox: '1:840', pagination: '2004:121' };
  const baseline = await figma.getNodeByIdAsync('0:1');
  if (!baseline || baseline.type !== 'PAGE') throw new Error('Expected Airdata baseline Page 1');
  const before = baseline.findAllWithCriteria({ types: ['COMPONENT_SET'] }).map(n => [n.id, n.children.length]);
  if (before.length !== 20 || before.reduce((s, x) => s + x[1], 0) !== 198) throw new Error('Baseline differs from 20 sets / 198 variants');
  const masters = {};
  for (const [key, id] of Object.entries(sources)) {
    masters[key] = await figma.getNodeByIdAsync(id);
    if (!masters[key] || masters[key].type !== 'COMPONENT_SET') throw new Error(`Missing source ${key}: ${id}`);
  }
  const variables = await figma.variables.getLocalVariablesAsync();
  const variable = name => { const found = variables.filter(v => v.name === name);
    if (found.length !== 1) throw new Error(`Missing or ambiguous token: ${name}`); return found[0]; };
  const styles = await figma.getLocalTextStylesAsync();
  const style = name => { const s = styles.find(s => s.name === name); if (!s) throw new Error(`Missing text style ${name}`); return s; };
  // Resolve and load every style/font before any canvas mutation, including atom fonts.
  const needed = ['Typography / Body / Sm', 'Typography / Label / Sm', 'Typography / Heading / Lg',
    'Typography / Heading / Md', 'Typography / Caption'];
  for (const name of needed) await figma.loadFontAsync(style(name).fontName);
  for (const master of Object.values(masters)) for (const text of master.findAllWithCriteria({ types: ['TEXT'] })) {
    for (const seg of text.getStyledTextSegments(['fontName'])) await figma.loadFontAsync(seg.fontName);
  }
  const tokenNames = ['Semantic / Color / Surface / Default', 'Semantic / Color / Surface / Subtle',
    'Semantic / Color / Surface / Brand Subtle', 'Semantic / Color / Border / Default', 'Semantic / Color / Border / Subtle',
    'Semantic / Color / Text / Primary', 'Semantic / Color / Text / Secondary', 'Semantic / Color / Text / Disabled',
    'Semantic / Color / Text / Brand', 'Semantic / Color / Text / Tertiary', 'Primitive / Color / Neutral / 200', 'Primitive / Space / 8',
    'Primitive / Space / 12', 'Primitive / Space / 16', 'Primitive / Space / 24', 'Primitive / Space / 32', 'Radius / Md', 'Radius / Sm'];
  tokenNames.forEach(variable);
  const page = figma.root.children.find(p => p.name === 'Pilot / Airdata Evolution');
  if (!page) throw new Error('Pilot page missing: use the latest Airdata file');
  await figma.setCurrentPageAsync(page);
  const existing = page.children.find(n => n.name === 'Pilot / Table & Form Review');
  if (existing) {
    if (!['v1','v2'].includes(existing.getPluginData('airdataPilotComplete'))) throw new Error('Partial or unmanaged review exists; preserve it and inspect before retry');
    return { existing: true, reviewId: existing.id, createdNodeIds, mutatedNodeIds,
      message: 'Existing completed pilot preserved, including designer overrides. No update applied.' };
  }
  const recoveredCells = page.children.find(n => n.id === '4042:814' && n.name === 'Pilot / Cell' && n.type === 'COMPONENT_SET');
  if (recoveredCells && (recoveredCells.children.length !== 4 || !recoveredCells.children.every(n =>
    /Kind=(head|body), Density=(comfortable|compact)$/.test(n.name)))) throw new Error('Known partial Cell set changed; preserve and inspect');
  if (page.children.some(n => /^Pilot \/ (Cell|Row|DataTable|DatePicker|Flight Form)$/.test(n.name) && n !== recoveredCells)) {
    throw new Error('Partial pilot masters exist. No deletion or automatic adoption was attempted.');
  }
  // Explicit recovery mapping read from the user's failed native attempt. Never adopt by name.
  const recoveryNodes = [];
  for (const [id, type, name] of [['4042:815', 'COMPONENT', 'Density=comfortable, State=default'], ['4042:818', 'INSTANCE', 'Checkbox']]) {
    const n = await figma.getNodeByIdAsync(id);
    if (n && n.parent === page) {
      if (n.type !== type || n.name !== name || !recoveredCells) throw new Error(`Recovery identity mismatch: ${id}`);
      recoveryNodes.push(n);
    }
  }
  if (recoveryNodes.length) {
    const section = made(figma.createSection()); section.name = 'Recovery / Pilot attempt 4042';
    section.x = 2200; section.y = -400; section.resizeWithoutConstraints(800, 240);
    recoveryNodes.forEach((n, i) => { section.appendChild(n); n.x = 40 + i * 280; n.y = 80; mutatedNodeIds.push(n.id); });
  }
  const paint = name => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', variable(name));
  const fill = (node, role) => { node.fills = [paint(`Semantic / Color / ${role}`)]; };
  const spacing = (node, field, value) => node.setBoundVariable(field, variable(`Primitive / Space / ${value}`));
  function layout(name, direction = 'VERTICAL', width) {
    const n = made(figma.createFrame()); n.name = name; n.layoutMode = direction; n.fills = [];
    if (width) { n.resize(width, 44); n.counterAxisSizingMode = 'FIXED'; }
    else n.counterAxisSizingMode = 'AUTO';
    n.primaryAxisSizingMode = 'AUTO'; return n;
  }
  async function label(value, styleName = 'Typography / Body / Sm', role = 'Text / Primary') {
    const n = made(figma.createText()); const s = style(styleName); n.fontName = s.fontName;
    await n.setTextStyleIdAsync(s.id); n.characters = value; fill(n, role); return n;
  }
  function variant(set, values) {
    const n = set.children.find(n => Object.entries(values).every(([k, v]) => n.variantProperties[k] === v));
    if (!n) throw new Error(`Missing ${set.name} variant ${JSON.stringify(values)}`); return n;
  }
  function props(instance, values) {
    const output = {};
    for (const [name, value] of Object.entries(values)) {
      const keys = Object.keys(instance.componentProperties).filter(k => k === name || k.split('#')[0] === name);
      if (keys.length !== 1) throw new Error(`Missing/ambiguous ${instance.name} property ${name}`);
      output[keys[0]] = value;
    }
    instance.setProperties(output);
  }
  function inst(master, parent, name) {
    const n = made(master.createInstance()); if (parent) parent.appendChild(n); if (name) n.name = name; return n;
  }
  function combine(name, nodes, columns, x, y) {
    const set = made(figma.combineAsVariants(nodes, page)); set.name = name; set.fills = [];
    let maxX = 0, maxY = 0;
    const stepX = Math.max(...nodes.map(n => n.width)) + 48;
    const stepY = Math.max(...nodes.map(n => n.height)) + 48;
    nodes.forEach((n, i) => { n.x = 32 + (i % columns) * stepX; n.y = 32 + Math.floor(i / columns) * stepY;
      maxX = Math.max(maxX, n.x + n.width); maxY = Math.max(maxY, n.y + n.height); });
    set.resizeWithoutConstraints(maxX + 32, maxY + 32); set.x = x; set.y = y; return set;
  }
  const widths = [48, 120, 248, 144, 136, 160];
  const totalWidth = widths.reduce((a, b) => a + b, 0);
  const cellVariants = [];
  for (const density of ['comfortable', 'compact']) for (const kind of ['head', 'body', 'head-sort', 'selection']) {
    const reused = recoveredCells && recoveredCells.children.find(n => n.name === `Kind=${kind}, Density=${density}`);
    if (reused) { cellVariants.push(reused); continue; }
    const n = made(figma.createComponent()); n.name = `Kind=${kind}, Density=${density}`;
    n.layoutMode = 'HORIZONTAL'; n.counterAxisAlignItems = 'CENTER'; n.fills = [];
    n.resize(160, density === 'comfortable' ? 45 : 37);
    if (kind === 'selection') {
      const cb = inst(variant(masters.checkbox, { Size: 'sm', State: 'default' }), n, 'Selection');
      props(cb, { HasLabel: false, Checked: false, Disabled: false }); cb.resize(16, 32);
    } else {
      const t = await label('Cell', kind.startsWith('head') ? 'Typography / Label / Sm' : 'Typography / Body / Sm', kind.startsWith('head') ? 'Text / Secondary' : 'Text / Primary');
      n.appendChild(t); t.name = 'Cell Text';
      if (kind === 'head-sort') {
        const sort = made(figma.createNodeFromSvg('<svg width="14" height="14" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg"><path d="M8 2.5l3 3.5H5l3-3.5zm0 11l-3-3.5h6l-3 3.5z" fill="#64748B"/></svg>'));
        n.appendChild(sort); sort.name = 'TemporarySortIndicator'; n.itemSpacing = 6;
        for (const v of sort.findAllWithCriteria({ types: ['VECTOR'] })) v.fills = [paint('Semantic / Color / Text / Tertiary')];
      }
    }
    for (const side of ['paddingLeft', 'paddingRight']) spacing(n, side, density === 'comfortable' ? 16 : 12);
    n.strokes = [paint('Semantic / Color / Border / Subtle')]; n.strokeWeight = 1;
    n.strokeTopWeight = 0; n.strokeLeftWeight = 0; n.strokeRightWeight = 0; n.strokeBottomWeight = 1;
    cellVariants.push(n);
  }
  const cells = recoveredCells || combine('Pilot / Cell', cellVariants, 4, 2200, 80);
  if (recoveredCells) {
    for (const n of cellVariants) if (n.parent !== cells) cells.appendChild(n);
    cells.children.forEach((n, i) => { n.x = 32 + (i % 4) * 208; n.y = 32 + Math.floor(i / 4) * 96; });
    cells.resizeWithoutConstraints(864, 208); mutatedNodeIds.push(cells.id, ...cells.children.map(n => n.id));
  }
  const textKeys = Object.keys(cells.componentPropertyDefinitions).filter(k => k.split('#')[0] === 'Text');
  if (textKeys.length > 1) throw new Error('Ambiguous Cell Text property');
  const cellTextKey = textKeys[0] || cells.addComponentProperty('Text', 'TEXT', 'Cell');
  for (const cell of cells.children) {
    const t = cell.children.find(n => n.type === 'TEXT' && n.name === 'Cell Text');
    if (t) t.componentPropertyReferences = { characters: cellTextKey };
  }
  const rowVariants = [];
  for (const density of ['comfortable', 'compact']) for (const state of ['default', 'selected', 'disabled', 'selected-disabled']) {
    const n = made(figma.createComponent()); n.name = `Density=${density}, State=${state}`;
    n.layoutMode = 'HORIZONTAL'; n.counterAxisAlignItems = 'CENTER'; n.primaryAxisSizingMode = 'AUTO'; n.counterAxisSizingMode = 'AUTO';
    fill(n, state.startsWith('selected') ? 'Surface / Brand Subtle' : 'Surface / Default');
    const disabled = state.includes('disabled'); if (disabled) n.opacity = 0.5;
    for (let i = 0; i < widths.length; i++) {
      const c = inst(variant(cells, { Kind: i === 0 ? 'selection' : 'body', Density: density }), n, i === 0 ? 'Selection Cell' : `Column ${i}`);
      c.resize(widths[i], density === 'comfortable' ? 45 : 37);
      if (i === 0) {
        const cb = c.findOne(n => n.type === 'INSTANCE' && n.name === 'Selection');
        if (!cb) throw new Error('Selection helper missing native Checkbox');
        cb.swapComponent(variant(masters.checkbox, { Size: 'sm', State: disabled ? 'disabled' : 'default' }));
        props(cb, { HasLabel: false, Checked: state.startsWith('selected'), Disabled: disabled });
        cb.resize(16, 32);
      } else {
        props(c, { Text: ['VN 216', 'HAN → SGN', '08:30 · 06/11', 'Đã xác nhận', '2.450.000 ₫'][i - 1] });
        if (i === 5) c.primaryAxisAlignItems = 'MAX';
        if (disabled) for (const t of c.findAllWithCriteria({ types: ['TEXT'] })) fill(t, 'Text / Disabled');
      }
    }
    rowVariants.push(n);
  }
  const rows = combine('Pilot / Row', rowVariants, 2, 2200, 400);
  const tableVariants = [];
  for (const density of ['comfortable', 'compact']) for (const state of ['populated', 'loading', 'empty']) for (const selection of ['none', 'mixed', 'all']) {
    const table = made(figma.createComponent()); table.name = `State=${state}, Density=${density}, Selection=${selection}`;
    table.layoutMode = 'VERTICAL'; table.resize(totalWidth, 44); table.primaryAxisSizingMode = 'AUTO'; table.counterAxisSizingMode = 'FIXED';
    fill(table, 'Surface / Default'); table.strokes = [paint('Semantic / Color / Border / Default')]; table.strokeWeight = 1;
    for (const corner of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) table.setBoundVariable(corner, variable('Radius / Md'));
    const header = layout('Header', 'HORIZONTAL'); table.appendChild(header); fill(header, 'Surface / Subtle');
    for (let i = 0; i < widths.length; i++) {
      const c = inst(variant(cells, { Kind: !i ? 'selection' : i === 1 ? 'head-sort' : 'head', Density: density }), header, `Header ${i}`);
      c.resize(widths[i], density === 'comfortable' ? 44 : 34);
      if (!i) {
        const cb = c.findOne(n => n.type === 'INSTANCE' && n.name === 'Selection');
        if (!cb) throw new Error('Selection header helper missing native Checkbox');
        cb.swapComponent(variant(masters.checkbox, { Size: 'sm', State: state === 'empty' ? 'disabled' : 'default' }));
        props(cb, { HasLabel: false, Checked: selection === 'all' && state !== 'empty', Indeterminate: selection === 'mixed' && state !== 'empty', Disabled: state === 'empty' }); cb.resize(16, 32);
      } else {
        props(c, { Text: ['Chuyến bay', 'Hành trình', 'Khởi hành', 'Trạng thái', 'Tổng tiền'][i - 1] });
        if (i === 5) c.primaryAxisAlignItems = 'MAX';
      }
    }
    if (state === 'populated') for (let i = 0; i < 4; i++) {
      const selected = selection === 'all' || selection === 'mixed' && (i === 0 || i === 3);
      const row = inst(variant(rows, { Density: density, State: `${selected ? 'selected' : 'default'}${i === 3 ? selected ? '-disabled' : '' : ''}` }), table, `Booking ${i + 1}`);
      if (i === 3 && !selected) row.swapComponent(variant(rows, { Density: density, State: 'disabled' }));
      const data = [['VN 216', 'HAN → SGN', '08:30 · 06/11', 'Đã xác nhận', '2.450.000 ₫'], ['VJ 503', 'HAN → DAD', '09:15 · 06/11', 'Đã xuất vé', '1.280.000 ₫'], ['QH 203', 'HAN → PQC', '10:45 · 06/11', 'Chờ xuất vé', '1.950.000 ₫'], ['VN 725', 'SGN → CXR', '12:10 · 06/11', 'Không khả dụng', '1.650.000 ₫']][i];
      for (let col = 1; col < widths.length; col++) props(row.children[col], { Text: data[col - 1] });
    }
    if (state === 'loading') for (let row = 0; row < 4; row++) {
      const band = layout(`Loading Row ${row + 1}`, 'HORIZONTAL'); table.appendChild(band);
      for (let col = 0; col < widths.length; col++) {
        const cell = layout('Skeleton Cell', 'HORIZONTAL', widths[col]); band.appendChild(cell);
        cell.resize(widths[col], density === 'comfortable' ? 45 : 37); cell.primaryAxisSizingMode = 'FIXED'; cell.counterAxisAlignItems = 'CENTER';
        spacing(cell, 'paddingLeft', density === 'comfortable' ? 16 : 12);
        const rect = made(figma.createRectangle()); cell.appendChild(rect); rect.name = 'Skeleton';
        rect.resize(col === 0 ? 16 : (widths[col] - 32) * [0.9, 0.75, 0.45][col % 3], 16);
        rect.fills = [paint('Primitive / Color / Neutral / 200')]; rect.cornerRadius = col === 0 ? 2 : 4;
      }
    }
    if (state === 'empty') {
      const empty = layout('Empty', 'HORIZONTAL', totalWidth); table.appendChild(empty); empty.primaryAxisAlignItems = 'CENTER';
      spacing(empty, 'paddingTop', 32); spacing(empty, 'paddingBottom', 32);
      empty.appendChild(await label('No data available.', 'Typography / Body / Sm', 'Text / Secondary'));
    }
    const footer = layout('Pagination', 'HORIZONTAL', totalWidth); table.appendChild(footer); footer.primaryAxisAlignItems = 'MAX';
    spacing(footer, 'paddingTop', 12); spacing(footer, 'paddingBottom', 12); spacing(footer, 'paddingRight', 16); spacing(footer, 'itemSpacing', 8);
    for (const item of ['previous', 'current', 'page', 'ellipsis', 'next']) {
      const ctrl = inst(variant(masters.pagination, { ItemType: item }), footer);
      if (item === 'page') props(ctrl, { Label: '2' });
    }
    tableVariants.push(table);
  }
  const tables = combine('Pilot / DataTable', tableVariants, 3, 2200, 1100);
  const footerKey = tables.addComponentProperty('Pagination', 'BOOLEAN', true);
  for (const table of tables.children) table.children.find(n => n.name === 'Pagination').componentPropertyReferences = { visible: footerKey };
  tables.description = 'PILOT, md typography only. State is mutually exclusive; React loading takes precedence over empty. Selection specimens show none/mixed/all and selected+disabled. Native Figma does not implement live sorting, hover, scroll or data fetching. Ant column/row composition informed this pilot; production Airdata tokens and contracts take priority.';
  const dateVariants = [];
  for (const state of ['default', 'focus', 'disabled']) {
    const c = made(figma.createComponent()); c.name = `State=${state}`; c.layoutMode = 'VERTICAL'; c.primaryAxisSizingMode = 'AUTO'; c.counterAxisSizingMode = 'AUTO'; c.fills = []; spacing(c, 'itemSpacing', 8);
    const input = inst(variant(masters.input, { Size: 'md', State: state, Validation: 'default' }), c);
    props(input, { LabelText: 'Ngày khởi hành', Placeholder: 'dd/mm/yyyy', Value: '06/11/2026', Required: true, Disabled: state === 'disabled' });
    dateVariants.push(c);
  }
  const dates = combine('Pilot / DatePicker', dateVariants, 3, 2200, tables.y + tables.height + 120);
  dates.description = 'EXPERIMENTAL closed date field, composed from Airdata Input. Date value is editable text. Calendar popup, validation and React behavior are not implemented or approved. Ant Date-Picker is a reference, not an imported implementation.';
  const formVariants = [];
  for (const validation of ['default', 'error']) {
    const form = made(figma.createComponent()); form.name = `Validation=${validation}`; form.layoutMode = 'VERTICAL'; form.primaryAxisSizingMode = 'AUTO'; form.counterAxisSizingMode = 'AUTO';
    fill(form, 'Surface / Default'); spacing(form, 'itemSpacing', 24);
    for (const side of ['paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight']) spacing(form, side, 24);
    form.appendChild(await label('Thông tin đặt vé', 'Typography / Heading / Md'));
    const row1 = layout('Flight Fields', 'HORIZONTAL'); spacing(row1, 'itemSpacing', 24); form.appendChild(row1);
    const flight = inst(variant(masters.input, { Size: 'md', State: 'default', Validation: validation }), row1);
    props(flight, { LabelText: 'Mã đặt chỗ', Value: validation === 'error' ? '' : 'AD26HN', Required: true,
      HasErrorMessage: validation === 'error', ErrorMessage: 'Vui lòng nhập mã đặt chỗ.' });
    const origin = inst(variant(masters.select, { Size: 'md', State: 'default', Validation: 'default' }), row1);
    props(origin, { LabelText: 'Điểm khởi hành', ValueText: 'HAN · Nội Bài', Required: true });
    const row2 = layout('Route Fields', 'HORIZONTAL'); spacing(row2, 'itemSpacing', 24); form.appendChild(row2);
    const destination = inst(variant(masters.select, { Size: 'md', State: 'default', Validation: 'default' }), row2);
    props(destination, { LabelText: 'Điểm đến', ValueText: 'SGN · Tân Sơn Nhất', Required: true });
    inst(variant(dates, { State: 'default' }), row2);
    const actions = layout('Actions', 'HORIZONTAL'); spacing(actions, 'itemSpacing', 12); form.appendChild(actions);
    const secondary = inst(variant(masters.button, { Variant: 'secondary', Size: 'md' }), actions); props(secondary, { Label: 'Hủy' });
    const primary = inst(variant(masters.button, { Variant: 'primary', Size: 'md' }), actions); props(primary, { Label: 'Lưu đặt chỗ' });
    formVariants.push(form);
  }
  const forms = combine('Pilot / Flight Form', formVariants, 2, 2200, dates.y + dates.height + 120);
  const review = layout('Pilot / Table & Form Review', 'VERTICAL', 1000); page.appendChild(review); review.x = 80; review.y = 1120;
  fill(review, 'Surface / Default'); spacing(review, 'itemSpacing', 24);
  for (const side of ['paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight']) spacing(review, side, 32);
  review.appendChild(await label('Airdata · Pilot Review', 'Typography / Heading / Lg'));
  review.appendChild(await label('Thử nghiệm có kiểm soát · chưa nghiệm thu / chưa thay baseline', 'Typography / Caption', 'Text / Secondary'));
  const examples = [['populated', 'comfortable', 'mixed'], ['populated', 'compact', 'all'], ['loading', 'comfortable', 'none'], ['empty', 'comfortable', 'none']];
  for (const [state, density, selection] of examples) {
    review.appendChild(await label(`${state} · ${density} · ${selection}`, 'Typography / Heading / Md'));
    inst(variant(tables, { State: state, Density: density, Selection: selection }), review);
  }
  for (const validation of ['default', 'error']) inst(variant(forms, { Validation: validation }), review);
  const iconReview = await figma.getNodeByIdAsync('4038:302');
  if (iconReview && iconReview.name === 'Pilot / Icon Review') for (const row of iconReview.children) {
    if (row.type !== 'FRAME' || !row.name.startsWith('Icon Row / ') || row.children.some(n => n.name === 'Icon Label')) continue;
    const text = await label(row.name.slice(11), 'Typography / Caption'); text.name = 'Icon Label';
    row.insertChild(0, text); row.paddingLeft = 0; text.resize(144, text.height); text.textAutoResize = 'HEIGHT';
    mutatedNodeIds.push(row.id);
  }
  const after = baseline.findAllWithCriteria({ types: ['COMPONENT_SET'] }).map(n => [n.id, n.children.length]);
  if (JSON.stringify(before) !== JSON.stringify(after)) throw new Error('Baseline changed unexpectedly; stop and inspect');
  const allText = review.findAllWithCriteria({ types: ['TEXT'] });
  if (allText.some(t => t.getStyledTextSegments(['fontName']).some(s => s.fontName.family !== 'Airdata UI'))) throw new Error('Unexpected review font');
  review.setPluginData('airdataPilotComplete', 'v1');
  figma.viewport.scrollAndZoomIntoView([review]);
  return { reviewId: review.id, createdNodeIds, mutatedNodeIds,
    sets: { cells: cells.id, rows: rows.id, tables: tables.id, datePicker: dates.id, forms: forms.id },
    counts: { cellVariants: 8, rowVariants: 8, tableVariants: 18, dateVariants: 3, formVariants: 2 },
    baselinePreserved: true, typography: 'Airdata UI', nativeVisualQAPending: true };
}
if (typeof module !== 'undefined') module.exports = { buildAirdataPilotDesktop };
