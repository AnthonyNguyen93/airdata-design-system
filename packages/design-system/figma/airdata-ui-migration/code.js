// Run in Airdata's existing design file after installing the desktop font.
const family = 'Airdata UI';
const sourceFamilies = new Set(['Segoe UI', 'Inter', 'Consolas', family]);
const normalise = s => s.replace(/[\s-]+/g, '').toLowerCase();
const lookup = new Map();
const available = new Map();
const samples = [];
function report(id, msg) {
  if (samples.length < 15) samples.push(id + ' · ' + msg);
}
function segments(node) {
  if (node.fontName !== figma.mixed) return [{start: 0, end: node.characters.length, fontName: node.fontName}];
  return node.getStyledTextSegments(['fontName']);
}
async function run() {
  if (figma.fileKey && figma.fileKey !== 'MMpjP9AnveDuv43uqRxMsQ') throw Error('Hãy mở đúng file Airdata Design System.');
  if (!figma.root.children.some(p => p.id === '4085:11742')) throw Error('Thiếu trang Catalog của file Airdata.');
  for (const {fontName} of await figma.listAvailableFontsAsync()) {
    if (fontName.family === family) available.set(normalise(fontName.style), fontName);
  }
  if (!available.size) throw Error('Cài các file TTF Airdata UI rồi mở lại Figma Desktop.');
  const target = font => {
    const result = available.get(normalise(font.style));
    if (!result) throw Error('Thiếu Airdata UI ' + font.style + '. Cài bộ TTF rồi chạy lại.');
    return result;
  };
  await figma.loadAllPagesAsync();
  figma.skipInvisibleInstanceChildren = false;
  const styles = await figma.getLocalTextStylesAsync();
  const nodes = figma.root.children.flatMap(p => p.findAllWithCriteria({types: ['TEXT']}));
  const fonts = new Map();
  for (const font of styles.map(s => s.fontName)) fonts.set(JSON.stringify(font), font);
  for (const n of nodes) for (const {fontName} of segments(n)) fonts.set(JSON.stringify(fontName),fontName);
  for (const font of fonts.values()) {
    if (!sourceFamilies.has(font.family)) throw Error('Cần kiểm tra font ' + font.family + ' trước khi đổi.');
    const face = target(font);
    lookup.set(normalise(font.style), face);
    await figma.loadFontAsync(face);
  }
  let styleCount = 0;
  for (const style of styles) {
    if (style.fontName.family === family) continue;
    style.fontName = target(style.fontName);
    styleCount++;
  }
  let edited = 0, failures = 0;
  for (const node of nodes) {
    try {
      let changed = false;
      for (const r of segments(node)) {
        if (r.fontName.family === family) continue;
        const next = lookup.get(normalise(r.fontName.style));
        if (!r.end) node.fontName = next;
        else node.setRangeFontName(r.start, r.end, next);
        changed = true;
      }
      if (changed) edited++;
      // Update editorial font names from the end so earlier ranges stay valid.
      const matches = [];
      const pattern = /Segoe UI|Consolas/g;
      let match;
      while ((match = pattern.exec(node.characters)) !== null) matches.push(match);
      matches.reverse();
      for (const m of matches) {
        const start = m.index;
        node.insertCharacters(start, family, start ? 'AFTER' : 'BEFORE');
        node.deleteCharacters(start + family.length, start + family.length + m[0].length);
      }
    } catch (e) { failures++; report(node.id,String(e)); }
  }
  const pending = nodes.filter(n => segments(n).some(r => r.fontName.family !== family));
  const pendingStyles = styles.filter(s => s.fontName.family !== family);
  for (const n of pending) report(n.id,n.name);
  console.log({edited,styleCount,failures,pending:pending.length,pendingStyles:pendingStyles.length,samples});
  figma.closePlugin('Airdata UI · ' + (styles.length-pendingStyles.length) + '/' + styles.length +
    ' styles · ' + (nodes.length-pending.length) + '/' + nodes.length + ' lớp chữ · ' + failures + ' lỗi.');
}
run().catch(e => figma.closePlugin(String(e)));
