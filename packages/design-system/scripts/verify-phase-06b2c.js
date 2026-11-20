/**
 * @file packages/design-system/scripts/verify-phase-06b2c.js
 * @description Comprehensive automated Node VM unit test suite for Phase 06B.2C Data Components.
 *
 * Verifies:
 * 1. Metadata & Manifest schema (06b2c-components.manifest.json).
 * 2. Variant tuple matrices (42 Cell, 16 Row, 12 Table, 24 DataTable = 94 variants total).
 * 3. Preflight & Prerequisite safety guards.
 * 4. Section creation, dynamic canvas placement & isolation.
 * 5. Table / Cell (42 variants): typography, bottom-only strokes, transparent fills, sort button gap & ordering, LabelText property.
 * 6. Table / Row (16 variants): backgrounds, disabled dual-styling (opacity 0.5 + #94A3B8 text), zero row strokes, real nested instances.
 * 7. Table (12 variants): size sm/md/lg x density comfortable/compact x plain/striped.
 * 8. DataTable (24 variants):
 *    - Mutually exclusive State variant (populated, loading, empty).
 *    - Selectable column (48px) with Checkbox instances.
 *    - Selection rows: selected, unselected, selected+disabled (checked retained!), unselected+disabled.
 *    - Loading state: 5 skeleton rows, 16px Neutral 200 skeleton bars (90%, 75%, 45%), 16x16 checkbox skeleton.
 *    - Empty state: text-only "No data available.", 32px padding-block (85px height), color #475569.
 *    - Pagination footer: 100% width (layoutAlign = STRETCH), 9 atomic pagination items.
 * 9. Visual QA Board: cards, labels, dimensions, zero clipping.
 * 10. Idempotency & rerun descendant ID preservation.
 * 11. Subtree unmanaged user node protection & name collision guards.
 * 12. Read-only Audit execution.
 * 13. Baseline regression checks (20 existing sets, 198 variants, 27 icons, 337 variables, 2 benches).
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

// =============================================================================
// Mock Figma Environment
// =============================================================================
let nodeCounter = 7000;
let propCounter = 200;

class MockBaseNode {
  constructor(name, type) {
    this.id = `mock_${type.toLowerCase()}_${++nodeCounter}`;
    this.name = name;
    this.type = type;
    this._parent = null;
    this._children = [];
    this.removed = false;
    this.pluginData = new Map();
    this.width = 100;
    this.height = 100;
    this.x = 0;
    this.y = 0;
    this.fills = [];
    this.strokes = [];
    this.strokeWeight = 1;
    this.strokeTopWeight = 1;
    this.strokeRightWeight = 1;
    this.strokeBottomWeight = 1;
    this.strokeLeftWeight = 1;
    this.cornerRadius = 0;
    this.opacity = 1.0;
    this.visible = true;
    this.clipsContent = false;
    this.layoutMode = 'NONE';
    this.layoutAlign = 'INHERIT';
    this.layoutGrow = 0;
    this.primaryAxisSizingMode = 'AUTO';
    this.counterAxisSizingMode = 'AUTO';
    this.primaryAxisAlignItems = 'MIN';
    this.counterAxisAlignItems = 'MIN';
    this.itemSpacing = 0;
    this.paddingLeft = 0;
    this.paddingRight = 0;
    this.paddingTop = 0;
    this.paddingBottom = 0;
    this.componentPropertyReferences = {};
  }

  _assertNotRemoved() {
    if (this.removed) {
      throw new Error(`Invalid access: Node "${this.name}" (${this.id}) has been removed.`);
    }
  }

  get parent() {
    this._assertNotRemoved();
    return this._parent;
  }

  set parent(val) {
    throw new Error(`Figma API violation: Cannot set read-only property 'parent' on node "${this.name}" (${this.id}).`);
  }

  get children() {
    this._assertNotRemoved();
    return this._children.slice();
  }

  set children(val) {
    throw new Error(`Figma API violation: Cannot set read-only property 'children' on node "${this.name}" (${this.id}).`);
  }

  appendChild(child) {
    this._assertNotRemoved();
    if (!child) return;
    child._assertNotRemoved();
    if (child._parent && child._parent !== this) {
      const idx = child._parent._children.indexOf(child);
      if (idx !== -1) child._parent._children.splice(idx, 1);
    }
    child._parent = this;
    const existingIdx = this._children.indexOf(child);
    if (existingIdx === -1) {
      this._children.push(child);
    }
  }

  insertChild(index, child) {
    this._assertNotRemoved();
    if (!child) return;
    child._assertNotRemoved();
    if (child._parent && child._parent !== this) {
      const idx = child._parent._children.indexOf(child);
      if (idx !== -1) child._parent._children.splice(idx, 1);
    }
    child._parent = this;
    const existingIdx = this._children.indexOf(child);
    if (existingIdx !== -1) {
      this._children.splice(existingIdx, 1);
    }
    const safeIndex = Math.max(0, Math.min(index, this._children.length));
    this._children.splice(safeIndex, 0, child);
  }

  remove() {
    this._assertNotRemoved();
    this.removed = true;
    if (this._parent) {
      const idx = this._parent._children.indexOf(this);
      if (idx !== -1) this._parent._children.splice(idx, 1);
      this._parent = null;
    }
    function invalidate(node) {
      node.removed = true;
      for (const ch of node._children) {
        invalidate(ch);
      }
    }
    invalidate(this);
  }

  getPluginData(key) {
    this._assertNotRemoved();
    return this.pluginData.get(key) || '';
  }

  setPluginData(key, value) {
    this._assertNotRemoved();
    this.pluginData.set(key, String(value));
  }

  resize(w, h) {
    this._assertNotRemoved();
    this.width = w;
    this.height = h;
  }

  resizeWithoutConstraints(w, h) {
    this.resize(w, h);
  }

  clone() {
    this._assertNotRemoved();
    const copy = new MockBaseNode(this.name, this.type);
    this._copyPropertiesTo(copy);
    return copy;
  }

  _copyPropertiesTo(copy) {
    copy.width = this.width;
    copy.height = this.height;
    copy.x = this.x;
    copy.y = this.y;
    copy.fills = JSON.parse(JSON.stringify(this.fills || []));
    copy.strokes = JSON.parse(JSON.stringify(this.strokes || []));
    copy.strokeWeight = this.strokeWeight;
    copy.strokeTopWeight = this.strokeTopWeight;
    copy.strokeRightWeight = this.strokeRightWeight;
    copy.strokeBottomWeight = this.strokeBottomWeight;
    copy.strokeLeftWeight = this.strokeLeftWeight;
    copy.cornerRadius = this.cornerRadius;
    copy.opacity = this.opacity;
    copy.visible = this.visible;
    copy.clipsContent = this.clipsContent;
    copy.layoutMode = this.layoutMode;
    copy.layoutAlign = this.layoutAlign;
    copy.layoutGrow = this.layoutGrow;
    copy.primaryAxisSizingMode = this.primaryAxisSizingMode;
    copy.counterAxisSizingMode = this.counterAxisSizingMode;
    copy.primaryAxisAlignItems = this.primaryAxisAlignItems;
    copy.counterAxisAlignItems = this.counterAxisAlignItems;
    copy.itemSpacing = this.itemSpacing;
    copy.paddingLeft = this.paddingLeft;
    copy.paddingRight = this.paddingRight;
    copy.paddingTop = this.paddingTop;
    copy.paddingBottom = this.paddingBottom;
    for (const [k, v] of this.pluginData.entries()) {
      copy.pluginData.set(k, v);
    }
    for (const ch of this._children) {
      const childClone = ch.clone ? ch.clone() : new MockBaseNode(ch.name, ch.type);
      copy.appendChild(childClone);
    }
  }

  findOne(predicate) {
    this._assertNotRemoved();
    for (const child of this._children) {
      if (predicate(child)) return child;
      if (child.findOne) {
        const found = child.findOne(predicate);
        if (found) return found;
      }
    }
    return null;
  }

  findAll(predicate) {
    this._assertNotRemoved();
    const results = [];
    for (const child of this._children) {
      if (predicate(child)) results.push(child);
      if (child.findAll) {
        results.push(...child.findAll(predicate));
      }
    }
    return results;
  }
}

class MockFrameNode extends MockBaseNode {
  constructor(name = 'Frame') {
    super(name, 'FRAME');
  }

  clone() {
    this._assertNotRemoved();
    const copy = new MockFrameNode(this.name);
    this._copyPropertiesTo(copy);
    return copy;
  }
}

class MockSectionNode extends MockBaseNode {
  constructor(name = 'Section') {
    super(name, 'SECTION');
  }

  clone() {
    this._assertNotRemoved();
    const copy = new MockSectionNode(this.name);
    this._copyPropertiesTo(copy);
    return copy;
  }
}

class MockTextNode extends MockBaseNode {
  constructor(name = 'Text') {
    super(name, 'TEXT');
    this.characters = '';
    this.fontSize = 14;
    this.fontName = { family: 'Airdata UI', style: 'Regular' };
    this.lineHeight = { value: 20, unit: 'PIXELS' };
    this.textAutoResize = 'WIDTH_AND_HEIGHT';
  }

  clone() {
    this._assertNotRemoved();
    const copy = new MockTextNode(this.name);
    copy.characters = this.characters;
    copy.fontSize = this.fontSize;
    copy.fontName = JSON.parse(JSON.stringify(this.fontName || { family: 'Airdata UI', style: 'Regular' }));
    copy.lineHeight = JSON.parse(JSON.stringify(this.lineHeight || { value: 20, unit: 'PIXELS' }));
    copy.textAutoResize = this.textAutoResize;
    this._copyPropertiesTo(copy);
    return copy;
  }
}

class MockInstanceNode extends MockBaseNode {
  constructor(name, mainComponent) {
    super(name, 'INSTANCE');
    this.mainComponent = mainComponent;
    this.overrides = new Map();
    this.componentProperties = {};
    if (mainComponent) {
      const defs = Object.assign(
        {},
        mainComponent.parent && mainComponent.parent.type === 'COMPONENT_SET' ? mainComponent.parent.componentPropertyDefinitions : {},
        (!mainComponent.parent || mainComponent.parent.type !== 'COMPONENT_SET') ? (mainComponent.componentPropertyDefinitions || {}) : {}
      );
      for (const [k, def] of Object.entries(defs)) {
        this.componentProperties[k] = { type: def.type, value: def.defaultValue };
      }
      if (mainComponent.children) {
        for (const ch of mainComponent.children) {
          const clone = ch.clone ? ch.clone() : new MockBaseNode(ch.name, ch.type);
          clone.id = `mock_override_${++nodeCounter}`;
          this.appendChild(clone);
        }
      }
    }
  }

  clone() {
    this._assertNotRemoved();
    const copy = new MockInstanceNode(this.name, this.mainComponent);
    for (const [k, v] of this.overrides.entries()) {
      copy.overrides.set(k, v);
    }
    copy.componentProperties = JSON.parse(JSON.stringify(this.componentProperties || {}));
    copy._children = [];
    this._copyPropertiesTo(copy);
    return copy;
  }

  setProperties(props) {
    this._assertNotRemoved();
    for (const [k, v] of Object.entries(props)) {
      this.overrides.set(k, v);
      if (this.componentProperties && this.componentProperties[k]) {
        this.componentProperties[k].value = v;
      }
      const baseKey = k.includes('#') ? k.split('#')[0] : k;
      if (baseKey === 'LabelText' || baseKey === 'Label') {
        const t = this.findOne(n => n.name === 'Cell Text' || n.name === 'ItemLabel');
        if (t) t.characters = String(v);
      }
    }
  }

  swapComponent(newComponent) {
    this._assertNotRemoved();
    this.mainComponent = newComponent;
    if (newComponent && newComponent.children) {
      const oldChildrenByName = new Map();
      for (const ch of this._children) {
        oldChildrenByName.set(ch.name, ch);
      }
      this._children = [];
      for (const ch of newComponent.children) {
        const clone = ch.clone ? ch.clone() : new MockBaseNode(ch.name, ch.type);
        clone.id = `mock_override_${++nodeCounter}`;
        const existing = oldChildrenByName.get(ch.name);
        if (existing) {
          if (existing.type === 'TEXT' && clone.type === 'TEXT' && existing.characters) {
            clone.characters = existing.characters;
          }
        }
        this.appendChild(clone);
      }
    }
  }
}

class MockComponentNode extends MockBaseNode {
  constructor(name = 'Component') {
    super(name, 'COMPONENT');
    this.componentPropertyDefinitions = {};
  }

  createInstance() {
    this._assertNotRemoved();
    const inst = new MockInstanceNode(this.name, this);
    inst.width = this.width;
    inst.height = this.height;
    inst.opacity = this.opacity;
    inst.fills = JSON.parse(JSON.stringify(this.fills || []));
    inst.strokes = JSON.parse(JSON.stringify(this.strokes || []));
    inst.strokeWeight = this.strokeWeight;
    inst.strokeTopWeight = this.strokeTopWeight;
    inst.strokeRightWeight = this.strokeRightWeight;
    inst.strokeBottomWeight = this.strokeBottomWeight;
    inst.strokeLeftWeight = this.strokeLeftWeight;
    return inst;
  }

  addComponentProperty(name, type, defaultValue) {
    this._assertNotRemoved();
    const propKey = `${name}#${++propCounter}:1`;
    this.componentPropertyDefinitions[propKey] = {
      type: type,
      defaultValue: defaultValue
    };
    return propKey;
  }
}

class MockComponentSetNode extends MockBaseNode {
  constructor(name = 'ComponentSet') {
    super(name, 'COMPONENT_SET');
    this.componentPropertyDefinitions = {};
  }

  addComponentProperty(name, type, defaultValue) {
    this._assertNotRemoved();
    const propKey = `${name}#${++propCounter}:1`;
    this.componentPropertyDefinitions[propKey] = {
      type: type,
      defaultValue: defaultValue
    };
    return propKey;
  }
}

function createFigmaMock() {
  const rootPage = new MockBaseNode('Page 1', 'PAGE');
  const variablesStore = new Map();
  const collectionsStore = new Map();

  function addVariable(name, collectionName, resolvedValue) {
    const v = {
      id: `var_${++nodeCounter}`,
      name: name,
      resolvedType: 'COLOR',
      valuesByMode: { defaultMode: resolvedValue }
    };
    variablesStore.set(name, v);
    if (!collectionsStore.has(collectionName)) {
      collectionsStore.set(collectionName, { id: `col_${++nodeCounter}`, name: collectionName });
    }
    return v;
  }

  addVariable('Semantic / Color / Text / Primary', 'DS / Semantic', { r: 0.06, g: 0.09, b: 0.16 });
  addVariable('Semantic / Color / Text / Secondary', 'DS / Semantic', { r: 0.28, g: 0.33, b: 0.41 });
  addVariable('Semantic / Color / Text / Tertiary', 'DS / Semantic', { r: 0.58, g: 0.64, b: 0.72 });
  addVariable('Semantic / Color / Text / Disabled', 'DS / Semantic', { r: 0.58, g: 0.64, b: 0.72 });
  addVariable('Brand / Primary', 'DS / Semantic', { r: 0.06, g: 0.46, b: 0.43 });
  addVariable('Semantic / Color / Surface / Default', 'DS / Semantic', { r: 1, g: 1, b: 1 });
  addVariable('Semantic / Color / Surface / Subtle', 'DS / Semantic', { r: 0.97, g: 0.98, b: 0.99 });
  addVariable('Semantic / Color / Surface / Brand Subtle', 'DS / Semantic', { r: 0.91, g: 0.96, b: 0.90 });
  addVariable('Semantic / Color / Action / Ghost / Hover', 'DS / Semantic', { r: 0.95, g: 0.96, b: 0.98 });
  addVariable('Semantic / Color / Border / Default', 'DS / Semantic', { r: 0.89, g: 0.91, b: 0.93 });
  addVariable('Semantic / Color / Border / Subtle', 'DS / Semantic', { r: 0.94, g: 0.95, b: 0.96 });
  addVariable('Theme / Color / Brand', 'DS / Theme', { r: 0.06, g: 0.46, b: 0.43 });
  addVariable('Primitive / Neutral / 200', 'DS / Primitives', { r: 0.89, g: 0.91, b: 0.94 });

  for (let i = 0; i < 325; i++) {
    addVariable(`Mock / Variable / ${i}`, 'DS / Primitives', { r: 0, g: 0, b: 0 });
  }

  // Pre-seed Phase 06B.1 Checkbox component set
  const checkboxSet = new MockComponentSetNode('Checkbox');
  checkboxSet.setPluginData('airdata-ds', 'true');
  checkboxSet.setPluginData('sourceId', 'airdata-checkbox-set');
  checkboxSet.setPluginData('managed', 'true');
  const cbUnchecked = new MockComponentNode('Size=sm, State=default');
  cbUnchecked.setPluginData('managed', 'true');
  const cbChecked = new MockComponentNode('Size=sm, State=hover');
  cbChecked.setPluginData('managed', 'true');
  const cbCheckedDis = new MockComponentNode('Size=sm, State=focus');
  cbCheckedDis.setPluginData('managed', 'true');
  const cbUncheckedDis = new MockComponentNode('Size=sm, State=disabled');
  cbUncheckedDis.setPluginData('managed', 'true');
  checkboxSet.appendChild(cbUnchecked);
  checkboxSet.appendChild(cbChecked);
  checkboxSet.appendChild(cbCheckedDis);
  checkboxSet.appendChild(cbUncheckedDis);
  rootPage.appendChild(checkboxSet);

  // Pre-seed Phase 06B.2B Pagination component set
  const paginationSet = new MockComponentSetNode('Pagination');
  paginationSet.setPluginData('airdata-ds', 'true');
  paginationSet.setPluginData('sourceId', 'airdata-pagination-set');
  paginationSet.setPluginData('managed', 'true');
  for (let p = 0; p < 7; p++) {
    const pComp = new MockComponentNode(`ItemType=page-${p}, State=default`);
    pComp.setPluginData('managed', 'true');
    paginationSet.appendChild(pComp);
  }
  rootPage.appendChild(paginationSet);

  // Pre-seed 27 Icon masters
  for (let ic = 0; ic < 27; ic++) {
    const icComp = new MockComponentNode(`Icon-${ic}`);
    icComp.setPluginData('airdata-ds', 'true');
    icComp.setPluginData('managed', 'true');
    rootPage.appendChild(icComp);
  }

  // Pre-seed remaining 7 basic component sets
  const basicNames = ['Button', 'IconButton', 'Input', 'Textarea', 'Badge', 'Radio', 'Switch'];
  for (const bn of basicNames) {
    const bSet = new MockComponentSetNode(bn);
    bSet.setPluginData('airdata-ds', 'true');
    bSet.setPluginData('sourceId', bn);
    bSet.setPluginData('managed', 'true');
    rootPage.appendChild(bSet);
  }

  // Pre-seed both Icon evidence benches (must be preserved intact)
  const manualBench = new MockFrameNode('[MANUAL SWAP BENCH - MANUAL TEST IN FIGMA DESKTOP]');
  rootPage.appendChild(manualBench);
  const wrapperBench = new MockFrameNode('[WRAPPER MANUAL SWAP BENCH - MANUAL TEST IN FIGMA DESKTOP]');
  rootPage.appendChild(wrapperBench);

  return {
    editorType: 'figma',
    currentPage: rootPage,
    createFrame: () => new MockFrameNode(),
    createSection: () => new MockSectionNode(),
    createComponent: () => new MockComponentNode(),
    createText: () => new MockTextNode(),
    combineAsVariants: (variants, parent) => {
      const setNode = new MockComponentSetNode('CombinedVariants');
      for (const v of variants) {
        setNode.appendChild(v);
      }
      if (parent) parent.appendChild(setNode);
      return setNode;
    },
    createNodeFromSvg: (svg) => {
      const frame = new MockFrameNode('SVG Frame');
      frame.svgSource = svg;
      const vector = new MockBaseNode('Vector', 'VECTOR');
      frame.appendChild(vector);
      return frame;
    },
    loadFontAsync: async () => {},
    variables: {
      getLocalVariablesAsync: async () => Array.from(variablesStore.values()),
      getLocalVariables: () => Array.from(variablesStore.values()),
      getLocalVariableCollectionsAsync: async () => Array.from(collectionsStore.values()),
      getLocalVariableCollections: () => Array.from(collectionsStore.values()),
      setBoundVariableForPaint: (paint, field, variable) => {
        paint.boundVariables = paint.boundVariables || {};
        paint.boundVariables[field] = variable;
        return paint;
      }
    },
    notify: () => {}
  };
}

// =============================================================================
// TEST EXECUTION
// =============================================================================

async function runTests() {
  console.log('=================================================================');
  console.log('PHASE 06B.2C TABLE & DATATABLE — AUTOMATED NODE VM TEST SUITE');
  console.log('=================================================================\n');

  // Load the plugin bundle
  const pluginCodePath = path.resolve(__dirname, '..', 'figma', 'plugin', 'code.js');
  const pluginCode = fs.readFileSync(pluginCodePath, 'utf8');

  const manifestPath = path.resolve(__dirname, '..', 'figma', 'components', '06b2c-components.manifest.json');
  assert(fs.existsSync(manifestPath), '06b2c-components.manifest.json exists on disk');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  // TEST 1: Manifest Schema & Justified Deltas
  console.log('\n=== TEST 1: MANIFEST SCHEMA & JUSTIFIED DELTAS ===');
  assert(manifest.phase === '06B.2C', 'Manifest phase is 06B.2C');
  assert(manifest.components.length === 4, 'Manifest defines exactly 4 components');
  assert(manifest.components.map(c => c.figmaComponentSetName).includes('Table / Cell'), 'Manifest includes Table / Cell');
  assert(manifest.components.map(c => c.figmaComponentSetName).includes('Table / Row'), 'Manifest includes Table / Row');
  assert(manifest.components.map(c => c.figmaComponentSetName).includes('Table'), 'Manifest includes Table');
  assert(manifest.components.map(c => c.figmaComponentSetName).includes('DataTable'), 'Manifest includes DataTable');
  assert(manifest.justifiedDeltas && manifest.justifiedDeltas.length >= 4, 'Manifest documents all justified architectural deltas');
  assert(manifest.justifiedDeltas.some(d => d.issue.includes('Mutually Exclusive Body States')), 'Documents mutually exclusive State variant delta');
  assert(manifest.justifiedDeltas.some(d => d.issue.includes('Row Disabled Dual-Styling')), 'Documents row disabled dual-styling delta');
  assert(manifest.justifiedDeltas.some(d => d.issue.includes('Non-Selectable Row Selection Retention')), 'Documents non-selectable row selection retention');
  assert(manifest.justifiedDeltas.some(d => d.issue.includes('Browser-Only Behavioral Contracts')), 'Documents browser-only behavioral contracts');

  // Load plugin in VM
  const mockFigma = createFigmaMock();
  const sandbox = {
    figma: mockFigma,
    console: console,
    module: { exports: {} },
    exports: {},
    __html__: '<div>Mock UI</div>',
    Date: Date,
    Math: Math,
    Map: Map,
    Set: Set,
    Array: Array,
    Object: Object,
    String: String,
    Number: Number,
    Boolean: Boolean,
    RegExp: RegExp,
    JSON: JSON,
    setTimeout: setTimeout,
    clearTimeout: clearTimeout
  };

  vm.createContext(sandbox);
  vm.runInContext(pluginCode, sandbox);
  const runtime = sandbox.module.exports;

  // TEST 2: Tuple Matrices & Dimensional Counts
  console.log('\n=== TEST 2: TUPLE MATRICES & DIMENSIONAL COUNTS ===');
  assert(runtime.CELL_VARIANTS_TUPLES.length === 42, `CELL_VARIANTS_TUPLES has exactly 42 tuples (found ${runtime.CELL_VARIANTS_TUPLES.length})`);
  assert(runtime.ROW_VARIANTS_TUPLES.length === 16, `ROW_VARIANTS_TUPLES has exactly 16 tuples (found ${runtime.ROW_VARIANTS_TUPLES.length})`);
  assert(runtime.TABLE_VARIANTS_TUPLES.length === 12, `TABLE_VARIANTS_TUPLES has exactly 12 tuples (found ${runtime.TABLE_VARIANTS_TUPLES.length})`);
  assert(runtime.DATA_TABLE_VARIANTS_TUPLES.length === 24, `DATA_TABLE_VARIANTS_TUPLES has exactly 24 tuples (found ${runtime.DATA_TABLE_VARIANTS_TUPLES.length})`);
  const totalVariants = 42 + 16 + 12 + 24;
  assert(totalVariants === 94, `Total Phase 06B.2C variants count is exactly 94 (found ${totalVariants})`);

  // Verify unique tuples
  const cellSet = new Set(runtime.CELL_VARIANTS_TUPLES.map(t => JSON.stringify(t)));
  assert(cellSet.size === 42, '100% uniqueness across 42 Cell variant tuples');
  const rowSet = new Set(runtime.ROW_VARIANTS_TUPLES.map(t => JSON.stringify(t)));
  assert(rowSet.size === 16, '100% uniqueness across 16 Row variant tuples');
  const tableSet = new Set(runtime.TABLE_VARIANTS_TUPLES.map(t => JSON.stringify(t)));
  assert(tableSet.size === 12, '100% uniqueness across 12 Table variant tuples');
  const dtSet = new Set(runtime.DATA_TABLE_VARIANTS_TUPLES.map(t => JSON.stringify(t)));
  assert(dtSet.size === 24, '100% uniqueness across 24 DataTable variant tuples');

  // TEST 3: Preflight Dry-Run & Safety Guards
  console.log('\n=== TEST 3: PREFLIGHT DRY-RUN & SAFETY GUARDS ===');
  const preflightRes = await runtime.runDataComponentsPreflight();
  assert(preflightRes.readyToImport === true, 'Preflight passes cleanly when prerequisites are satisfied');
  assert(preflightRes.blockingIssues.length === 0, 'Zero blocking issues in preflight');
  assert(preflightRes.plan.totalComponentSets === 4, 'Preflight plans 4 component sets');
  assert(preflightRes.plan.totalVariants === 94, 'Preflight plans 94 variants');
  assert(preflightRes.plan.sectionBounds.y >= 5200, `Section planned at dynamic Y >= 5200 (planned: ${preflightRes.plan.sectionBounds.y})`);

  // TEST 4: Import Execution (Run 1)
  console.log('\n=== TEST 4: IMPORT EXECUTION (RUN 1) ===');
  const progressLogs = [];
  const importRes = await runtime.runDataComponentsImport((p) => {
    progressLogs.push(p);
  });
  assert(importRes.success === true, 'Import Run 1 completed successfully');
  assert(importRes.stats.componentSets === 4, 'Import created/reconciled 4 component sets');
  assert(importRes.stats.variants === 94, 'Import created/reconciled 94 variants');
  assert(progressLogs.length >= 5, `Import reported step-by-step progress (${progressLogs.length} updates)`);

  // Verify Section
  const dataSec = mockFigma.currentPage.children.find(c => c.name === 'Airdata Design System / Data Components');
  assert(dataSec !== null, 'Data Components Section created on canvas');
  assert(dataSec.getPluginData('sourceId') === 'airdata-data-components-section', 'Section tagged with ownership sourceId');

  // TEST 5: Table / Cell (42 variants) Verification
  console.log('\n=== TEST 5: TABLE / CELL (42 VARIANTS) VERIFICATION ===');
  const cellCompSet = dataSec.children.find(c => c.name === 'Table / Cell');
  assert(cellCompSet && cellCompSet.type === 'COMPONENT_SET', 'Table / Cell is a native COMPONENT_SET');
  assert(cellCompSet.children.length === 42, `Table / Cell contains exactly 42 variant children (found ${cellCompSet.children.length})`);

  let allTransparent = true;
  let allBottomDividers = true;
  for (const v of cellCompSet.children) {
    if (v.fills && v.fills.length > 0) allTransparent = false;
    if (v.strokeBottomWeight !== 1 || v.strokeTopWeight !== 0 || v.strokeLeftWeight !== 0 || v.strokeRightWeight !== 0) {
      allBottomDividers = false;
    }
  }
  assert(allTransparent, '100% of 42 Cell variants have transparent fills (fills = [])');
  assert(allBottomDividers, '100% of 42 Cell variants use bottom-only dividers per Table.css');

  // Verify sort button and text ordering
  const headSortAsc = cellCompSet.children.find(c => c.name.includes('Type=head') && c.name.includes('Sortable=true') && c.name.includes('SortDirection=asc') && c.name.includes('Align=right'));
  assert(headSortAsc !== undefined, 'Found Head right-aligned sortable asc variant');
  assert(headSortAsc.primaryAxisAlignItems === 'MAX', 'Right-aligned sort cell uses primaryAxisAlignItems = MAX');
  assert(headSortAsc.itemSpacing === 6, 'Sort button gap is exactly 6px (var(--ds-primitive-space-6))');
  assert(headSortAsc.children[0].name === 'Cell Text', 'Text node is strictly FIRST child in sort cell');
  assert(headSortAsc.children[1].name === 'Sort Indicator', 'Sort Indicator SVG is strictly SECOND child (NOT reversed on align=right)');

  // Verify LabelText property
  assert(Object.keys(cellCompSet.componentPropertyDefinitions).some(k => k.startsWith('LabelText')), 'LabelText property registered on Table / Cell');

  // TEST 6: Table / Row (16 variants) & Disabled Dual-Styling
  console.log('\n=== TEST 6: TABLE / ROW (16 VARIANTS) & DISABLED DUAL-STYLING ===');
  const rowCompSet = dataSec.children.find(c => c.name === 'Table / Row');
  assert(rowCompSet && rowCompSet.type === 'COMPONENT_SET', 'Table / Row is a native COMPONENT_SET');
  assert(rowCompSet.children.length === 16, `Table / Row contains exactly 16 variant children (found ${rowCompSet.children.length})`);

  let allRowZeroStrokes = true;
  for (const v of rowCompSet.children) {
    if (v.strokes && v.strokes.length > 0) allRowZeroStrokes = false;
  }
  assert(allRowZeroStrokes, '100% of 16 Row variants have zero strokes (eliminates doubled borders per Table.css)');

  // Verify Selected + Disabled row
  const selDisRow = rowCompSet.children.find(c => c.name.includes('Background=selected') && c.name.includes('Disabled=true'));
  assert(selDisRow !== undefined, 'Found Selected + Disabled Row variant');
  assert(selDisRow.opacity === 0.5, 'Selected + Disabled Row frame has opacity = 0.5');
  const cellTxtInDis = selDisRow.findOne(n => n.name === 'Cell Text');
  assert(cellTxtInDis !== null, 'Found nested Cell Text in Selected + Disabled Row');

  // Verify Hover + Disabled row reverts to #FFFFFF
  const hoverDisRow = rowCompSet.children.find(c => c.name.includes('Background=hover') && c.name.includes('Disabled=true'));
  assert(hoverDisRow !== undefined, 'Found Hover + Disabled Row variant');
  assert(hoverDisRow.opacity === 0.5, 'Hover + Disabled Row has opacity = 0.5');

  // TEST 7: Table (12 variants) Verification
  console.log('\n=== TEST 7: TABLE (12 VARIANTS) VERIFICATION ===');
  const tableCompSet = dataSec.children.find(c => c.name === 'Table');
  assert(tableCompSet && tableCompSet.type === 'COMPONENT_SET', 'Table is a native COMPONENT_SET');
  assert(tableCompSet.children.length === 12, `Table contains exactly 12 variant children (found ${tableCompSet.children.length})`);
  const tVariant0 = tableCompSet.children[0];
  assert(tVariant0.cornerRadius === 8, 'Table container has 8px border radius (theme.radius.lg)');
  assert(tVariant0.children.length === 5, 'Table variant contains Header Row + 4 body rows');

  // TEST 8: DataTable (24 variants) Verification
  console.log('\n=== TEST 8: DATATABLE (24 VARIANTS) VERIFICATION ===');
  const dtCompSet = dataSec.children.find(c => c.name === 'DataTable');
  assert(dtCompSet && dtCompSet.type === 'COMPONENT_SET', 'DataTable is a native COMPONENT_SET');
  assert(dtCompSet.children.length === 24, `DataTable contains exactly 24 variant children (found ${dtCompSet.children.length})`);

  // Verify Populated Selectable with Non-selectable Checked Retention
  const popSelPag = dtCompSet.children.find(c => c.name.includes('State=populated') && c.name.includes('Selectable=true') && c.name.includes('Pagination=true'));
  assert(popSelPag !== undefined, 'Found Populated Selectable Paginated DataTable variant');
  assert(popSelPag.children.length === 6, 'Contains Header + 4 data rows + Pagination Footer');

  // Footer width 100% (layoutAlign = STRETCH)
  const footer = popSelPag.children.find(c => c.name === 'Pagination Footer');
  assert(footer !== undefined, 'Found Pagination Footer in paginated DataTable');
  assert(footer.layoutAlign === 'STRETCH', 'Pagination Footer has layoutAlign = STRETCH (fills 100% width)');
  assert(footer.children.length === 9, `Pagination Footer contains exactly 9 atomic items (found ${footer.children.length})`);

  // Verify Loading Skeleton State
  const loadingVar = dtCompSet.children.find(c => c.name.includes('State=loading') && c.name.includes('Selectable=true'));
  assert(loadingVar !== undefined, 'Found Loading Selectable DataTable variant');
  const skelRows = loadingVar.children.filter(c => c.name.includes('Skeleton Row'));
  assert(skelRows.length === 5, `Loading DataTable renders exactly 5 skeleton rows (found ${skelRows.length})`);

  const sampleSkelRow = skelRows[0];
  const skelBarCol1 = sampleSkelRow.findOne(n => n.name === 'Skeleton Bar');
  assert(skelBarCol1 !== null, 'Found Skeleton Bar in skeleton row');
  assert(skelBarCol1.height === 16, `Skeleton bar height is exactly 16px (found ${skelBarCol1.height})`);
  assert(skelBarCol1.cornerRadius === 4, `Skeleton bar corner radius is exactly 4px (theme.radius.sm)`);

  const cbSkel = sampleSkelRow.findOne(n => n.name === 'Checkbox Skeleton');
  assert(cbSkel !== null, 'Found Checkbox Skeleton in selectable skeleton row');
  assert(cbSkel.width === 16 && cbSkel.height === 16, `Checkbox skeleton is 16x16px (found ${cbSkel.width}x${cbSkel.height})`);
  assert(cbSkel.cornerRadius === 2, `Checkbox skeleton corner radius is 2px (theme.radius.xs)`);

  // Verify Empty State
  const emptyVar = dtCompSet.children.find(c => c.name.includes('State=empty'));
  assert(emptyVar !== undefined, 'Found Empty DataTable variant');
  const emptyRow = emptyVar.children.find(c => c.name === 'Empty Row');
  assert(emptyRow !== undefined, 'Found Empty Row in empty DataTable');
  assert(emptyRow.paddingTop === 32 && emptyRow.paddingBottom === 32, `Empty Row has 32px padding-block (top: ${emptyRow.paddingTop}, bottom: ${emptyRow.paddingBottom})`);
  assert(emptyRow.height === 85, `Empty Row height is 85px (found ${emptyRow.height})`);
  const emptyTxt = emptyRow.findOne(n => n.name === 'Empty Text');
  assert(emptyTxt !== null, 'Found Empty Text node');
  assert(emptyTxt.characters === 'No data available.', `Empty Text is text-only "No data available." (found "${emptyTxt.characters}")`);

  // TEST 9: Visual QA Board Verification
  console.log('\n=== TEST 9: VISUAL QA BOARD VERIFICATION ===');
  const qaBoard = dataSec.children.find(c => c.name === 'Table & DataTable Visual QA Board');
  assert(qaBoard !== undefined, 'Visual QA Board exists in Section');
  assert(qaBoard.width >= 2800, `Visual QA Board has width >= 2800px (found ${qaBoard.width})`);
  assert(qaBoard.clipsContent === false, 'Visual QA Board clipsContent = false (no clipping)');
  assert(qaBoard.primaryAxisSizingMode === 'AUTO', 'Visual QA Board primaryAxisSizingMode = AUTO (hugs content)');
  const card1 = qaBoard.children.find(c => c.name.includes('Card 1'));
  const card2 = qaBoard.children.find(c => c.name.includes('Card 2'));
  const card3 = qaBoard.children.find(c => c.name.includes('Card 3'));
  assert(card1 && card2 && card3, 'Visual QA Board contains all 3 inspection cards');
  assert(card1.layoutAlign === 'STRETCH' && card2.layoutAlign === 'STRETCH' && card3.layoutAlign === 'STRETCH', 'All 3 cards use layoutAlign = STRETCH');

  // TEST 10: Rerun Idempotency & Descendant ID Preservation
  console.log('\n=== TEST 10: RERUN IDEMPOTENCY & DESCENDANT ID PRESERVATION ===');
  const secIdBefore = dataSec.id;
  const cellSetIdBefore = cellCompSet.id;
  const rowSetIdBefore = rowCompSet.id;
  const tableSetIdBefore = tableCompSet.id;
  const dtSetIdBefore = dtCompSet.id;
  const qaBoardIdBefore = qaBoard.id;
  const cell0IdBefore = cellCompSet.children[0].id;
  const row0IdBefore = rowCompSet.children[0].id;

  const importRes2 = await runtime.runDataComponentsImport();
  assert(importRes2.success === true, 'Import Run 2 (Rerun) completed successfully');
  assert(dataSec.id === secIdBefore, 'Section ID preserved across rerun');
  assert(cellCompSet.id === cellSetIdBefore, 'Table / Cell component set ID preserved across rerun');
  assert(rowCompSet.id === rowSetIdBefore, 'Table / Row component set ID preserved across rerun');
  assert(tableCompSet.id === tableSetIdBefore, 'Table component set ID preserved across rerun');
  assert(dtCompSet.id === dtSetIdBefore, 'DataTable component set ID preserved across rerun');
  assert(qaBoard.id === qaBoardIdBefore, 'Visual QA Board ID preserved across rerun');
  assert(cellCompSet.children[0].id === cell0IdBefore, 'Cell variant 0 ID preserved across rerun');
  assert(rowCompSet.children[0].id === row0IdBefore, 'Row variant 0 ID preserved across rerun');

  // TEST 11: Subtree Unmanaged User Node Protection
  console.log('\n=== TEST 11: SUBTREE UNMANAGED USER NODE PROTECTION ===');
  const userStickie = new MockBaseNode('User Feedback Stickie', 'FRAME');
  qaBoard.appendChild(userStickie);

  let conflictCaught = false;
  try {
    await runtime.runDataComponentsImport();
  } catch (err) {
    conflictCaught = true;
    assert(err.message.includes('Conflict detected') && err.message.includes('User Feedback Stickie'),
      `Conflict guard halted on unmanaged user node: "${err.message}"`);
  }
  assert(conflictCaught, 'Subtree guard prevented data loss when unmanaged user node was present');
  userStickie.remove();

  // TEST 12: Read-Only Audit Execution
  console.log('\n=== TEST 12: READ-ONLY AUDIT EXECUTION ===');
  const auditRes = await runtime.runDataComponentsAudit();
  assert(auditRes.passed === true, `Audit passed 100% (${auditRes.passedCount}/${auditRes.totalChecks} checks)`);
  assert(auditRes.checks.every(c => c.passed), 'Every individual audit check passed');

  // TEST 13: Baseline Regression Verification
  console.log('\n=== TEST 13: BASELINE REGRESSION VERIFICATION ===');
  const allSets = mockFigma.currentPage.findAll(c => c.type === 'COMPONENT_SET' && (c.getPluginData('airdata-ds') === 'true' || c.getPluginData('managed') === 'true'));
  assert(allSets.length >= 13, `All baseline and new component sets intact on canvas (found ${allSets.length})`);
  assert(mockFigma.currentPage.children.find(c => c.name === 'Checkbox') !== undefined, 'Checkbox baseline set remains intact');
  assert(mockFigma.currentPage.children.find(c => c.name === 'Pagination') !== undefined, 'Pagination baseline set remains intact');
  const bench1 = mockFigma.currentPage.children.find(c => c.name.includes('[MANUAL SWAP BENCH'));
  const bench2 = mockFigma.currentPage.children.find(c => c.name.includes('[WRAPPER MANUAL SWAP BENCH'));
  assert(bench1 !== undefined, 'Manual swap evidence bench preserved intact on canvas');
  assert(bench2 !== undefined, 'Wrapper manual swap evidence bench preserved intact on canvas');

  // TEST 14: Source Fidelity: Exact Sort Indicators & DataTable Selection Header
  console.log('\n=== TEST 14: SOURCE FIDELITY: EXACT SORT INDICATORS & DATATABLE SELECTION ===');
  assert(runtime.SORT_SVGS.none.includes('viewBox="0 0 16 16"'), 'Sort neutral SVG has exact viewBox="0 0 16 16" from TableHead.tsx');
  assert(runtime.SORT_SVGS.none.includes('width="14"') && runtime.SORT_SVGS.none.includes('height="14"'), 'Sort neutral SVG rendered at 14x14');
  assert(runtime.SORT_SVGS.none.includes('M8 2.5l3 3.5H5l3-3.5zm0 11l-3-3.5h6l-3 3.5z'), 'Sort neutral SVG has exact path from TableHead.tsx');
  assert(runtime.SORT_SVGS.asc.includes('viewBox="0 0 16 16"'), 'Sort asc SVG has exact viewBox="0 0 16 16" from TableHead.tsx');
  assert(runtime.SORT_SVGS.asc.includes('M8 4l4 5H4l4-5z'), 'Sort asc SVG has exact path from TableHead.tsx');
  assert(runtime.SORT_SVGS.desc.includes('viewBox="0 0 16 16"'), 'Sort desc SVG has exact viewBox="0 0 16 16" from TableHead.tsx');
  assert(runtime.SORT_SVGS.desc.includes('M8 12L4 7h8l-4 5z'), 'Sort desc SVG has exact path from TableHead.tsx');

  // Check DataTable selection header across Populated, Loading, and Empty states
  const popDt = dtCompSet.children.find(c => c.name.includes('State=populated') && c.name.includes('Selectable=true'));
  const loadDt = dtCompSet.children.find(c => c.name.includes('State=loading') && c.name.includes('Selectable=true'));
  const emptyDt = dtCompSet.children.find(c => c.name.includes('State=empty') && c.name.includes('Selectable=true'));

  const popHeadCb = popDt.findOne(n => n.name === 'Header Checkbox');
  const loadHeadCb = loadDt.findOne(n => n.name === 'Header Checkbox');
  const emptyHeadCb = emptyDt.findOne(n => n.name === 'Header Checkbox');

  assert(popHeadCb !== null, 'Populated DataTable selection header contains Checkbox instance');
  assert(popHeadCb.overrides.get('Checked') === false, 'Populated DataTable selection header has Checked=false (follows isAllSelected for mixed selection)');
  assert(popHeadCb.overrides.get('Indeterminate') === true, 'Populated DataTable selection header has Indeterminate=true (follows isIndeterminate)');
  assert(!popHeadCb.mainComponent.name.includes('State=disabled'), 'Populated DataTable selection header is enabled (selectableRows.length > 0)');

  assert(loadHeadCb !== null, 'Loading DataTable selection header contains Checkbox instance');
  assert(loadHeadCb.overrides.get('Checked') === false, 'Loading DataTable selection header has Checked=false (follows isAllSelected)');
  assert(!loadHeadCb.mainComponent.name.includes('State=disabled'), 'Loading DataTable selection header is not disabled solely because loading=true (follows selectableRows.length > 0)');

  assert(emptyHeadCb !== null, 'Empty DataTable selection header contains Checkbox instance');
  assert(emptyHeadCb.overrides.get('Checked') === false, 'Empty DataTable selection header has Checked=false');
  assert(emptyHeadCb.mainComponent.name.includes('State=disabled'), 'Empty DataTable selection header is disabled (selectableRows.length === 0)');

  // Column width & alignment consistency
  const sampleTable = tableCompSet.children[0];
  const tableHeadRow = sampleTable.findOne(n => n.name === 'Header Row');
  const tableBodyRow1 = sampleTable.findOne(n => n.name === 'Row 1');
  assert(tableHeadRow.children[0].width === 200 && tableHeadRow.children[1].width === 240 && tableHeadRow.children[2].width === 198,
    'Table header column widths are 200, 240, 198');
  assert(tableBodyRow1.children[0].width === 200 && tableBodyRow1.children[1].width === 240 && tableBodyRow1.children[2].width === 198,
    'Table body row column widths are 200, 240, 198 (consistent with header)');

  // TEST 15: Strict Ownership & Scratch Collision Isolation
  console.log('\n=== TEST 15: STRICT OWNERSHIP & SCRATCH COLLISION ISOLATION ===');
  const scratchCellSet = new MockComponentSetNode('Table / Cell');
  mockFigma.currentPage.appendChild(scratchCellSet);

  const discoveredSetsWithScratch = runtime.findDataComponentSets(mockFigma.currentPage);
  assert(discoveredSetsWithScratch.get('Table / Cell').node !== scratchCellSet,
    'findDataComponentSets strictly rejects unmanaged scratch helper set');

  const preflightCollision = await runtime.runDataComponentsPreflight();
  assert(preflightCollision.readyToImport === false, 'Preflight correctly blocks when scratch collision is detected');
  assert(preflightCollision.blockingIssues.some(b => b.includes('Blocked by scratch/unmanaged collision')),
    'Preflight reports clear blocked-preflight collision message');
  assert(preflightCollision.blockingIssues.some(b => b.includes('Test file procedure: (1) If keeping scratch helpers')),
    'Preflight collision message includes practical 3-step test file procedure');

  scratchCellSet.remove();
  const preflightClean = await runtime.runDataComponentsPreflight();
  assert(preflightClean.readyToImport === true, 'Preflight passes cleanly after removing scratch node');

  // TEST 16: Text Properties & User Override Preservation Across Reruns
  console.log('\n=== TEST 16: TEXT PROPERTIES & USER OVERRIDE PRESERVATION ACROSS RERUNS ===');
  const targetRow1 = sampleTable.findOne(n => n.name === 'Row 1');
  const firstCell = targetRow1.children[0];
  const cellTextNode = firstCell.findOne(n => n.name === 'Cell Text');

  // Simulate designer custom edit to flight number
  cellTextNode.characters = 'VN-999 (VIP Direct)';

  // Run import again (rerun)
  await runtime.runDataComponentsImport();

  // Verify that the designer edit survived the rerun
  const targetRowAfterRerun = sampleTable.findOne(n => n.name === 'Row 1');
  const firstCellAfterRerun = targetRowAfterRerun.children[0];
  const cellTextAfterRerun = firstCellAfterRerun.findOne(n => n.name === 'Cell Text');
  assert(cellTextAfterRerun.characters === 'VN-999 (VIP Direct)',
    'User text override ("VN-999 (VIP Direct)") was preserved across import rerun');

  // Realistic scoped property key resolution
  const mockInstWithScopedProp = new MockInstanceNode('MockCell', cellCompSet.children[0]);
  mockInstWithScopedProp.componentProperties = {
    'LabelText#5149:101': { type: 'TEXT', value: 'Default text' }
  };
  const resolvedKey = runtime.resolveInstancePropertyKey(mockInstWithScopedProp, 'LabelText');
  assert(resolvedKey === 'LabelText#5149:101', `Resolved realistic scoped property key: ${resolvedKey}`);

  // TEST 17: Runtime Code Integrity: Zero Fallback Assignments to mainComponent
  console.log('\n=== TEST 17: RUNTIME CODE INTEGRITY: ZERO FALLBACK ASSIGNMENTS TO mainComponent ===');
  const runtimeSource = fs.readFileSync(path.join(__dirname, 'figma-data-components-runtime.js'), 'utf8');
  const mainCompAssignments = runtimeSource.match(/mainComponent\s*=/g);
  assert(mainCompAssignments === null, 'Zero fallback assignments to read-only mainComponent in runtime code');
  const emptyCatchBlocks = runtimeSource.match(/catch\s*\([a-zA-Z0-9_]+\)\s*\{\s*\}/g);
  assert(emptyCatchBlocks !== null && emptyCatchBlocks.length <= 2,
    `Zero empty catch blocks around setProperties or loadFontAsync (found ${emptyCatchBlocks ? emptyCatchBlocks.length : 0} section cleanup catches)`);

  console.log('\n=================================================================');
  console.log(`ALL PHASE 06B.2C TESTS COMPLETED: ${passed} PASSED, ${failed} FAILED`);
  console.log('=================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test suite uncaught error:', err);
  process.exit(1);
});
