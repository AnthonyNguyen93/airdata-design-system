/* Screen-owned read-only evidence collection. Never repairs masters or instances. */
type AirdataScreenIssue = { check: string; nodeId: string; detail: string };
function airdataScreenSnapshot(roots: readonly BaseNode[]) {
  const nodes: unknown[] = [];
  const walk = (n: BaseNode) => {
    const row: Record<string, unknown> = { id: n.id, name: n.name, type: n.type };
    for (const key of ['x','y','width','height','fills','strokes','boundVariables','characters','fontName','fontSize','textStyleId',
      'componentPropertyReferences','layoutMode','layoutAlign','layoutGrow',
      'primaryAxisSizingMode','counterAxisSizingMode','visible','opacity','clipsContent','paddingLeft','paddingRight','paddingTop','paddingBottom','itemSpacing'])
      if (key in n) row[key] = (n as unknown as Record<string, unknown>)[key];
    if (n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && (!n.parent || n.parent.type !== 'COMPONENT_SET'))) {
      row.componentPropertyDefinitions = (n as ComponentSetNode | ComponentNode).componentPropertyDefinitions;
    }
    if (n.type === 'INSTANCE') {
      row.componentProperties = (n as InstanceNode).componentProperties;
    }
    if ('getPluginDataKeys' in n) row.pluginData = n.getPluginDataKeys().sort().map(k => [k, n.getPluginData(k)]);
    nodes.push(row);
    if ('children' in n) for (const child of n.children) walk(child);
  };
  roots.forEach(walk); return JSON.stringify(nodes);
}
async function auditAirdataScreens(api: PluginAPI, roots: FrameNode[], protectedUnchanged: boolean, reusedUnchanged: boolean) {
  const localVariables = await api.variables.getLocalVariablesAsync();
  const issues: AirdataScreenIssue[] = [], screenshots: { nodeId: string; name: string; pngBase64: string }[] = [];
  const resizeProbes: { screenId: string; targetWidth: number; removed: boolean }[] = [];
  const add = (check: string, n: BaseNode, detail: string) => issues.push({ check, nodeId: n.id, detail });
  const box = (n: SceneNode) => n.absoluteBoundingBox;
  const intersects = (a: Rect, b: Rect) => Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x) > .5 && Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y) > .5;
  const outside = (a: Rect, b: Rect) => a.x < b.x-.5 || a.y < b.y-.5 || a.x+a.width > b.x+b.width+.5 || a.y+a.height > b.y+b.height+.5;
  const visible = (n: SceneNode, root: FrameNode) => {
    let current: BaseNode | null = n;
    while (current && current !== root.parent) { if ('visible' in current && !current.visible) return false; current = current.parent; }
    return true;
  };
  const ownPaintNodes = (n: SceneNode): SceneNode[] => n.type === 'INSTANCE' || !n.visible ? [] : [n,...('children' in n ? n.children.flatMap(c=>ownPaintNodes(c)) : [])];
  const walk = (n: SceneNode): SceneNode[] => [n, ...('children' in n && n.visible ? n.children.flatMap(c => walk(c)) : [])];
  const validateWidth = (root: FrameNode, expected: number) => {
    if (Math.abs(root.width-expected) > .5) add('screen-width', root, `Expected ${expected}, got ${root.width}`);
    for (const n of root.children) {
      if ('width' in n && n.width > expected-64+.5) add('responsive-width', n, `Content ${n.width} exceeds ${expected-64}`);
      if (n.type === 'INSTANCE' && n.name.startsWith('Results /')) {
        if (Math.abs(n.width-(expected-64)) > .5) add('table-stretch', n, `Expected ${expected-64}, got ${n.width}`);
        let strokeL = 0, strokeR = 0;
        if (n.strokes && n.strokes.length > 0) {
          if ('strokeLeftWeight' in n && typeof n.strokeLeftWeight === 'number') strokeL = n.strokeLeftWeight;
          else if ('strokeWeight' in n && typeof n.strokeWeight === 'number') strokeL = n.strokeWeight;
          if ('strokeRightWeight' in n && typeof n.strokeRightWeight === 'number') strokeR = n.strokeRightWeight;
          else if ('strokeWeight' in n && typeof n.strokeWeight === 'number') strokeR = n.strokeWeight;
        }
        const padL = 'paddingLeft' in n && typeof n.paddingLeft === 'number' ? n.paddingLeft : 0;
        const padR = 'paddingRight' in n && typeof n.paddingRight === 'number' ? n.paddingRight : 0;
        const tableInterior = n.width - strokeL - strokeR - padL - padR;
        for (const band of n.children) if ('children' in band && (band.name === 'Header' || band.name.startsWith('Booking'))) {
          const sum = band.children.reduce((s,c) => s+c.width,0);
          const targetWidth = 'width' in band && Math.abs(band.width - tableInterior) <= 0.5 ? band.width : tableInterior;
          if (Math.abs(sum - targetWidth) > .5) add('column-widths', band, `${sum} does not fill table interior ${targetWidth} (outer: ${n.width})`);
        }
      }
    }
  };
  for (const root of roots) {
    const expected = Number(root.getPluginData('airdataScreenKey').split(':')[1]); validateWidth(root, expected);
    const nodes = walk(root), rb = box(root);
    // Read-only paint checks on composer surfaces/text, excluding INSTANCE trees.
    for (const n of ownPaintNodes(root)) for (const field of ['fills','strokes'] as const) {
      if (!(field in n)) continue;
      const paints = (n as SceneNode & {fills:readonly Paint[];strokes:readonly Paint[]})[field];
      if (!Array.isArray(paints)) continue;
      for (const paint of paints) if (paint.type === 'SOLID' && paint.boundVariables?.color) {
        const variable = localVariables.find(v=>v.id===paint.boundVariables!.color!.id);
        if (!variable) { add('paint-alias',n,'Unresolved '+field+' alias'); continue; }
        const resolved = variable.resolveForConsumer(n), value = resolved.value;
        if (resolved.resolvedType !== 'COLOR' || !value || typeof value !== 'object' || !('r' in value)) add('paint-alias',n,'Non-color '+variable.name);
        else if (Math.max(...(['r','g','b'] as const).map(c=>Math.abs(paint.color[c]-value[c]))) > 1/510) add('paint-fallback',n,field+' differs from resolved color; no repair applied');
      }
    }
    if (!rb || rb.width <= 0 || rb.height <= 0) add('geometry-unavailable', root, 'Native screen bounds missing');
    for (const n of nodes) {
      if (!visible(n, root)) continue;
      const rect = box(n); if (!rect) { add('geometry-unavailable', n, 'Native bounds missing'); continue; }
      if (rb && n !== root && outside(rect, rb)) add('screen-overflow', n, 'Visible content outside screen');
      let parent = n.parent;
      while (parent && parent !== root.parent) {
        if ('clipsContent' in parent && parent.clipsContent && 'absoluteBoundingBox' in parent) {
          const pb = parent.absoluteBoundingBox; if (pb && outside(rect,pb)) add('clipping', n, 'Clipped by '+parent.id);
        }
        parent = parent.parent;
      }
      if (n.type === 'INSTANCE') {
        const master = await n.getMainComponentAsync();
        if (!master) add('mainComponent', n, 'Missing linked master');
        const expectedMain = n.getPluginData('airdataExpectedMain');
        if (master && expectedMain && master.id !== expectedMain) add('mainComponent', n, 'Changed master: '+master.id);
      }
      if (n.type === 'TEXT') {
        const parentBox = n.parent && 'absoluteBoundingBox' in n.parent ? n.parent.absoluteBoundingBox : null;
        if (parentBox && outside(rect,parentBox)) add('text-overflow',n,'Text exceeds its containing layer');
        if (!n.textStyleId || n.textStyleId === api.mixed) add('text-style', n, 'Missing/mixed Airdata text style');
        for (const seg of n.getStyledTextSegments(['fontName'])) if (seg.fontName.family !== 'Airdata UI') add('font', n, seg.fontName.family);
        if (n.hasMissingFont) add('font', n, 'Missing installed font');
        // HEIGHT wrapping is used on new cells; no truncation is accepted as long-text proof.
        if (n.textTruncation === 'ENDING') add('text-truncation', n, 'Ellipsis requires visual review');
      }
    }
    // Direct stacked siblings must not overlap. Nested icon/text compositions are intentional.
    for (const container of [root,...root.children.filter((n): n is FrameNode => n.type === 'FRAME' && ['Filters / linked components','Actions / linked Button'].includes(n.name))]) {
      const children = container.children.filter(n => n.visible);
      for (let i=0;i<children.length;i++) for (let j=i+1;j<children.length;j++) {
        const a=box(children[i]),b=box(children[j]); if(a&&b&&intersects(a,b)) add('sibling-overlap',children[j],children[i].id);
      }
    }
    // This mutates only a disposable clone; actual screen overrides are never resized/reset.
    let probe: FrameNode | undefined;
    const targetWidth = expected === 1440 ? 1024 : 1440;
    try {
      probe = root.clone(); probe.name = 'Temporary / resize QA'; probe.visible = false;
      probe.resize(targetWidth,probe.height); await new Promise<void>(resolve => setTimeout(resolve,0));
      const count = issues.length; validateWidth(probe,targetWidth);
      if (issues.length > count) {
        const probeIssues = issues.slice(count).map(i => `${i.check}: ${i.detail}`).join('; ');
        add('resize-probe',root,`Native resize to ${targetWidth} requires review: ${probeIssues}`);
      }
    } catch (error) { add('resize-probe',root,String(error)); }
    finally { if (probe && !probe.removed) probe.remove(); resizeProbes.push({screenId:root.id,targetWidth,removed:!probe||probe.removed}); }
    try {
      const png = await root.exportAsync({format:'PNG',constraint:{type:'SCALE',value:1}});
      if (png.length < 8 || png[0] !== 137 || png[1] !== 80 || png[2] !== 78 || png[3] !== 71) throw Error('PNG export did not return PNG bytes');
      screenshots.push({nodeId:root.id,name:root.name,pngBase64:api.base64Encode(png)});
    } catch (error) { add('screenshot-export',root,String(error)); }
  }
  for (let i=0;i<roots.length;i++) for (let j=i+1;j<roots.length;j++) {
    const a=box(roots[i]),b=box(roots[j]);if(a&&b&&intersects(a,b))add('screen-overlap',roots[j],roots[i].id);
  }
  if (!protectedUnchanged && roots[0]) add('protected-sources',roots[0],'Protected master snapshot changed');
  if (!reusedUnchanged && roots[0]) add('preservation',roots[0],'Reused screen snapshot changed');
  return { scope:'screen geometry, clipping, text, linkage, disposable resize, PNG exports; not full library QA',
    executed:true, passed:issues.length===0, issues, screenshots, resizeProbes,
    protectedUnchanged,reusedUnchanged,visualReview:'pending-human-or-capable-agent-inspection-of-exported-PNGs' };
}
