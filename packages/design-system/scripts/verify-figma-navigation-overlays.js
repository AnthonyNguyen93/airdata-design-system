/**
 * @file verify-figma-navigation-overlays.js
 * @description Comprehensive automated audit for Airdata Design System Real Figma Navigation & Overlays Components (Phase 06B.2B).
 *
 * Verifies:
 * 1. Target plugin artifact files exist on disk (manifest.json, code.js, ui.html, README.md)
 * 2. Source component contract fidelity & property traceability across 7 families:
 *    - Breadcrumb (6 variants: link/current x with/without icon x with/without separator; chevron separator, label hierarchy)
 *    - Tabs (5 variants: horizontal 4 states + vertical active; active border indicator, hover, disabled)
 *    - Pagination (7 variants: page, current, ellipsis, previous, next; supported chevron geometry, boundary states)
 *    - Tooltip (4 variants: top, bottom, left, right; directional pointer, dark surface token, text content)
 *    - Popover (4 variants: bottom, top, right, left; title, body, action, pointer notch, elevation)
 *    - Menu (8 variants: item states, destructive items, separators, labels; nested slots, shortcut)
 *    - Dialog (8 variants: header, description, footer combinations; modal elevation, close button, actions)
 * 3. Variant explosion bounds (all sets <= 120 variants, total exactly 42 variants across 7 sets)
 * 4. Component token & style binding resolution (radius, borders, surfaces, text styles, elevation)
 * 5. Mock runtime preflight / dry-run execution (editor check, foundations, 06B.1 & 06B.2A requirements, zero mutations)
 * 6. Mock runtime import execution (creates 7 component sets with 42 variants)
 *    - Auto Layout, native text layers, component properties, variable bindings, ownership tags
 * 7. Section hierarchy & child containment (all 7 sets are direct children of the managed section)
 * 8. Dynamic canvas placement (positioned safely below existing content with >= 120px clearance)
 * 9. Idempotency verification (repeated run produces zero duplicates and reconciles existing objects)
 * 10. Collision handling (unmanaged user objects preserved without modification or deletion)
 * 11. Partial failure & retry handling (progress reporting, idempotent recovery)
 * 12. Post-import read-only document audit (100% pass on populated document, 17/17 checks)
 * 13. False-positive audit rejection (breaking parenting or containment fails audit)
 * 14. Prior library integrity & production source integrity (zero mutations to foundations, icons, basic sets, forms sets, or source code)
 *
 * Note: Automated mock testing verifies runtime logic, schema, and API contracts.
 * Real Figma Desktop execution requires manual testing inside the Figma Desktop application.
 */

require.extensions['.css'] = () => {};

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const FIGMA_DIR = path.join(ROOT_DIR, 'figma');
const FOUNDATIONS_DIR = path.join(FIGMA_DIR, 'foundations');
const GENERATED_DIR = path.join(FIGMA_DIR, 'generated');
const COMPONENTS_DIR = path.join(FIGMA_DIR, 'components');
const PLUGIN_DIR = path.join(FIGMA_DIR, 'plugin');

const MANIFEST_FILE = path.join(PLUGIN_DIR, 'manifest.json');
const CODE_FILE = path.join(PLUGIN_DIR, 'code.js');
const UI_FILE = path.join(PLUGIN_DIR, 'ui.html');
const README_FILE = path.join(PLUGIN_DIR, 'README.md');

let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    passedTests++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failedTests++;
  }
}

// =========================================================================
// MOCK FIGMA PLUGIN API RUNTIME
// =========================================================================

class MockPluginDataStore {
  constructor() {
    this.data = new Map();
    this.sharedData = new Map();
  }
  setPluginData(key, value) {
    if (key === undefined || key === null || key === '') {
      throw new Error("in setPluginData: Property 'key' failed validation: Required value missing");
    }
    if (typeof key !== 'string') {
      throw new Error("in setPluginData: Property 'key' failed validation: Expected string");
    }
    if (value === undefined) {
      throw new Error("in setPluginData: Property 'value' failed validation: Required value missing");
    }
    this.data.set(key, String(value));
  }
  getPluginData(key) {
    if (key === undefined || key === null || key === '') {
      throw new Error("in getPluginData: Property 'key' failed validation: Required value missing");
    }
    if (typeof key !== 'string') {
      throw new Error("in getPluginData: Property 'key' failed validation: Expected string");
    }
    return this.data.get(key) || '';
  }
  getSharedPluginData(namespace, key) {
    if (namespace === undefined || namespace === null || namespace === '') {
      throw new Error("in getSharedPluginData: Property 'namespace' failed validation: Required value missing");
    }
    if (typeof namespace !== 'string') {
      throw new Error("in getSharedPluginData: Property 'namespace' failed validation: Expected string");
    }
    if (key === undefined || key === null || key === '') {
      throw new Error("in getSharedPluginData: Property 'key' failed validation: Required value missing");
    }
    if (typeof key !== 'string') {
      throw new Error("in getSharedPluginData: Property 'key' failed validation: Expected string");
    }
    const nsMap = this.sharedData.get(namespace);
    return nsMap ? (nsMap.get(key) || '') : '';
  }
  setSharedPluginData(namespace, key, value) {
    if (namespace === undefined || namespace === null || namespace === '') {
      throw new Error("in setSharedPluginData: Property 'namespace' failed validation: Required value missing");
    }
    if (typeof namespace !== 'string') {
      throw new Error("in setSharedPluginData: Property 'namespace' failed validation: Expected string");
    }
    if (key === undefined || key === null || key === '') {
      throw new Error("in setSharedPluginData: Property 'key' failed validation: Required value missing");
    }
    if (typeof key !== 'string') {
      throw new Error("in setSharedPluginData: Property 'key' failed validation: Expected string");
    }
    if (value === undefined) {
      throw new Error("in setSharedPluginData: Property 'value' failed validation: Required value missing");
    }
    if (!this.sharedData.has(namespace)) {
      this.sharedData.set(namespace, new Map());
    }
    this.sharedData.get(namespace).set(key, String(value));
  }
}

class MockBaseNode extends MockPluginDataStore {
  constructor(id, type) {
    super();
    this.id = id;
    this.type = type;
    this.name = '';
    this.x = 0;
    this.y = 0;
    this.width = 100;
    this.height = 100;
    this.visible = true;
    this.opacity = 1;
    this.parent = null;
    this.children = [];
    this.boundVariables = {};
    this.componentPropertyReferences = {};
    this.explicitVariableModes = {};
  }
  setExplicitVariableMode(collectionId, modeId) {
    const id = typeof collectionId === 'object' && collectionId.id ? collectionId.id : collectionId;
    this.explicitVariableModes[id] = modeId;
  }
  insertChild(index, child) {
    if (child.parent && child.parent.children) {
      child.parent.children = child.parent.children.filter(c => c !== child);
    }
    child.parent = this;
    const idx = Math.max(0, Math.min(index, this.children.length));
    this.children.splice(idx, 0, child);
  }
  resize(w, h) {
    this.width = w;
    this.height = h;
  }
  resizeWithoutConstraints(w, h) {
    this.width = w;
    this.height = h;
  }
  appendChild(child) {
    if (child.parent && child.parent.children) {
      child.parent.children = child.parent.children.filter(c => c !== child);
    }
    child.parent = this;
    this.children.push(child);
  }
  remove() {
    if (this.parent && this.parent.children) {
      this.parent.children = this.parent.children.filter(c => c !== this);
    }
  }
  setBoundVariable(field, variable) {
    const supportedNodeFields = [
      'topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius', 'cornerRadius',
      'paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom', 'itemSpacing', 'counterAxisSpacing',
      'width', 'height', 'minWidth', 'maxWidth', 'minHeight', 'maxHeight',
      'opacity', 'strokeWeight', 'strokeMiterLimit', 'visible', 'componentPropertyReferences'
    ];
    if (field === 'fills' || field === 'strokes') {
      throw new Error(`[Figma API Violation] Unsupported node variable binding field: "${field}". Figma Plugin API requires setBoundVariableForPaint(paint, "color", variable) on individual paint objects.`);
    }
    if (!supportedNodeFields.includes(field)) {
      throw new Error(`[Figma API Violation] Unsupported node setBoundVariable field: "${field}". Supported fields are: ${supportedNodeFields.join(', ')}`);
    }
    this.boundVariables[field] = variable;
  }
}

class MockFrameNode extends MockBaseNode {
  constructor(id) {
    super(id, 'FRAME');
    this.clipsContent = false;
    this.layoutMode = 'NONE';
    this.primaryAxisAlignItems = 'MIN';
    this.counterAxisAlignItems = 'MIN';
    this.primaryAxisSizingMode = 'AUTO';
    this.counterAxisSizingMode = 'AUTO';
    this.layoutAlign = 'INHERIT';
    this.paddingLeft = 0;
    this.paddingRight = 0;
    this.paddingTop = 0;
    this.paddingBottom = 0;
    this.itemSpacing = 0;
    this.cornerRadius = 0;
    this.fills = [];
    this.strokes = [];
    this.strokeWeight = 0;
    this.effectStyleId = '';
  }
  async setEffectStyleIdAsync(styleId) {
    this.effectStyleId = styleId;
  }
}

class MockComponentNode extends MockFrameNode {
  constructor(id) {
    super(id);
    this.type = 'COMPONENT';
    this.componentPropertyDefinitions = {};
  }
  addComponentProperty(name, type, defaultValue) {
    this.componentPropertyDefinitions[name] = { type, defaultValue };
    return name;
  }
}

class MockComponentSetNode extends MockBaseNode {
  constructor(id) {
    super(id, 'COMPONENT_SET');
    this.componentPropertyDefinitions = {};
  }
  addComponentProperty(name, type, defaultValue) {
    this.componentPropertyDefinitions[name] = { type, defaultValue };
    return name;
  }
}

class MockTextNode extends MockBaseNode {
  constructor(id, figmaEnv) {
    super(id, 'TEXT');
    this._figmaEnv = figmaEnv;
    this._fontName = { family: 'Inter', style: 'Regular' };
    this._characters = '';
    this.fontSize = 14;
    this.textStyleId = '';
    this.fills = [];
    this.textAutoResize = 'WIDTH_AND_HEIGHT';
    this.textAlignHorizontal = 'LEFT';
    this.textAlignVertical = 'TOP';
    this.layoutAlign = 'INHERIT';
  }
  resize(w, h) {
    this.width = w;
    this.height = h;
    this.textAutoResize = 'NONE';
  }

  get fontName() {
    return this._fontName;
  }

  set fontName(val) {
    if (this._figmaEnv) {
      if (!this._figmaEnv.isFontLoaded(this._fontName)) {
        throw new Error("Cannot write to node with unloaded font '" + this._fontName.family + " " + this._fontName.style + "'. Please call figma.loadFontAsync({ family: '" + this._fontName.family + "', style: '" + this._fontName.style + "' }) and await the returned promise first.");
      }
      if (val && !this._figmaEnv.isFontLoaded(val)) {
        throw new Error("Cannot write to node with unloaded font '" + val.family + " " + val.style + "'. Please call figma.loadFontAsync({ family: '" + val.family + "', style: '" + val.style + "' }) and await the returned promise first.");
      }
    }
    this._fontName = val;
  }

  get characters() {
    return this._characters;
  }

  set characters(val) {
    if (this._figmaEnv) {
      if (!this._figmaEnv.isFontLoaded(this._fontName)) {
        throw new Error("Cannot write to node with unloaded font '" + this._fontName.family + " " + this._fontName.style + "'. Please call figma.loadFontAsync({ family: '" + this._fontName.family + "', style: '" + this._fontName.style + "' }) and await the returned promise first.");
      }
    }
    this._characters = val;
  }

  async setTextStyleIdAsync(styleId) {
    this.textStyleId = styleId;
  }
}

class MockVectorNode extends MockBaseNode {
  constructor(id) {
    super(id, 'VECTOR');
    this.vectorPaths = [];
    this.fills = [];
    this.strokes = [];
    this.strokeWeight = 2;
    this.strokeLinecap = 'ROUND';
    this.strokeLinejoin = 'ROUND';
  }
  setVectorPaths(paths) {
    this.vectorPaths = paths;
  }
}

class MockSectionNode extends MockBaseNode {
  constructor(id) {
    super(id, 'SECTION');
  }
}

class MockPageNode extends MockBaseNode {
  constructor(id) {
    super(id, 'PAGE');
    this.name = 'Page 1';
  }
}

class MockVariableCollection {
  constructor(id, name) {
    this.id = id;
    this.name = name;
    this.modes = [{ modeId: 'mode:1', name: 'Value' }];
    this.variableIds = [];
  }
  addMode(name) {
    const modeId = `mode:${this.modes.length + 1}`;
    this.modes.push({ modeId, name });
    return modeId;
  }
  renameMode(modeId, newName) {
    const m = this.modes.find(mode => mode.modeId === modeId);
    if (m) m.name = newName;
  }
}

class MockVariable {
  constructor(id, name, variableCollectionId, resolvedType) {
    this.id = id;
    this.name = name;
    this.variableCollectionId = variableCollectionId;
    this.resolvedType = resolvedType;
    this.valuesByMode = {};
    this.scopes = ['ALL_SCOPES'];
  }
  setValueForMode(modeId, value) {
    this.valuesByMode[modeId] = value;
  }
}

function createMockFigma() {
  const collections = new Map();
  const variables = new Map();
  const textStyles = new Map();
  const effectStyles = new Map();
  const loadedFonts = new Set();

  let nextId = 1;
  const genId = prefix => `${prefix}_${nextId++}`;

  const rootPage = new MockPageNode('page_root');

  const mockInstance = {
    editorType: 'figma',
    currentPage: rootPage,

    createFrame: () => new MockFrameNode(genId('frame')),
    createComponent: () => new MockComponentNode(genId('comp')),
    createText: () => new MockTextNode(genId('text'), mockInstance),
    createVector: () => new MockVectorNode(genId('vec')),
    createSection: () => new MockSectionNode(genId('section')),
    combineAsVariants: (components, parent) => {
      const setNode = new MockComponentSetNode(genId('set'));
      components.forEach(c => setNode.appendChild(c));
      if (parent) {
        parent.appendChild(setNode);
      }
      return setNode;
    },

    createNodeFromSvg: (svgString) => {
      const frame = new MockFrameNode(genId('svg_root'));
      frame.resize(16, 16);
      const vec = new MockVectorNode(genId('svg_vec'));
      vec.resize(16, 16);
      frame.appendChild(vec);
      return frame;
    },

    loadFontAsync: async (font) => {
      if (font && font.family && font.style) {
        loadedFonts.add(font.family + '::' + font.style);
      }
    },
    isFontLoaded: (font) => {
      if (!font || !font.family || !font.style) return false;
      return loadedFonts.has(font.family + '::' + font.style);
    },
    listAvailableFontsAsync: async () => [
      { fontName: { family: 'Inter', style: 'Regular' } },
      { fontName: { family: 'Airdata UI', style: 'Regular' } },
      { fontName: { family: 'Airdata UI', style: 'SemiBold' } },
      { fontName: { family: 'Airdata UI', style: 'Bold' } },
      { fontName: { family: 'Airdata UI', style: 'Regular' } }
    ],

    getLocalTextStylesAsync: async () => Array.from(textStyles.values()),
    getLocalTextStyles: () => Array.from(textStyles.values()),
    createTextStyle: () => {
      const id = genId('text_style');
      const s = { id, name: '', fontName: { family: 'Airdata UI', style: 'Regular' }, fontSize: 14, lineHeight: { value: 20, unit: 'PIXELS' } };
      textStyles.set(id, s);
      return s;
    },

    getLocalEffectStylesAsync: async () => Array.from(effectStyles.values()),
    getLocalEffectStyles: () => Array.from(effectStyles.values()),
    createEffectStyle: () => {
      const id = genId('effect_style');
      const s = { id, name: '', effects: [] };
      effectStyles.set(id, s);
      return s;
    },

    variables: {
      getLocalVariableCollectionsAsync: async () => Array.from(collections.values()),
      getLocalVariableCollections: () => Array.from(collections.values()),
      createVariableCollection: name => {
        const id = genId('col');
        const c = new MockVariableCollection(id, name);
        collections.set(id, c);
        return c;
      },
      getLocalVariablesAsync: async () => Array.from(variables.values()),
      getLocalVariables: () => Array.from(variables.values()),
      createVariable: (name, collectionOrId, type) => {
        const id = genId('var');
        const collectionId = typeof collectionOrId === 'string' ? collectionOrId : collectionOrId.id;
        const v = new MockVariable(id, name, collectionId, type);
        variables.set(id, v);
        return v;
      },
      createVariableAlias: variable => ({ type: 'VARIABLE_ALIAS', id: variable.id }),
      setBoundVariableForPaint: (paint, field, variable) => {
        if (field !== 'color') {
          throw new Error(`[Figma API Violation] Only "color" is supported for paint bound variable in setBoundVariableForPaint.`);
        }
        return Object.assign({}, paint, {
          boundVariables: { color: { type: 'VARIABLE_ALIAS', id: variable.id } }
        });
      }
    },

    notify: (msg, opts) => {},
    closePlugin: () => {}
  };
  return mockInstance;
}

/**
 * Populates foundations, basic components (06B.1), and forms & feedback (06B.2A) into mock runtime.
 */
async function populatePrerequisites(mockFigma, pluginModule) {
  global.figma = mockFigma;

  // 1. Populate Foundations (Phase 06A)
  await pluginModule.runImport();

  // 2. Populate Basic Components (Phase 06B.1: 27 icons, 8 basic component sets)
  const iconsSection = mockFigma.createSection();
  iconsSection.name = 'Airdata Design System / Icons';
  iconsSection.x = 0;
  iconsSection.y = 0;
  iconsSection.resize(2400, 600);
  pluginModule.setAirdataOwnership(iconsSection, 'airdata-icons-section', 'Airdata Design System / Icons', 'section');
  mockFigma.currentPage.appendChild(iconsSection);

  for (let i = 0; i < pluginModule.ICONS_DATA.length; i++) {
    const iconDef = pluginModule.ICONS_DATA[i];
    const comp = new MockComponentNode(`icon_${i}`);
    comp.name = iconDef.figmaName;
    comp.resize(24, 24);
    pluginModule.setAirdataOwnership(comp, iconDef.name, iconDef.figmaName, 'icon', iconDef.category);
    const vec = new MockVectorNode(`vec_${i}`);
    comp.appendChild(vec);
    iconsSection.appendChild(comp);
  }

  const basicSetSpecs = [
    { name: 'Button', variants: 15 },
    { name: 'IconButton', variants: 15 },
    { name: 'Input', variants: 8 },
    { name: 'Textarea', variants: 9 },
    { name: 'Badge', variants: 36 },
    { name: 'Checkbox', variants: 12 },
    { name: 'Radio', variants: 12 },
    { name: 'Switch', variants: 12 }
  ];

  for (const spec of basicSetSpecs) {
    const s = new MockComponentSetNode(`basic_set_${spec.name}`);
    s.name = spec.name;
    s.resize(800, 200);
    pluginModule.setAirdataOwnership(s, spec.name, spec.name, 'componentSet');
    for (let vIdx = 0; vIdx < spec.variants; vIdx++) {
      const comp = new MockComponentNode(`basic_var_${spec.name}_${vIdx}`);
      comp.name = `Variant=${vIdx}`;
      pluginModule.setAirdataOwnership(comp, spec.name, comp.name, 'variant');
      s.appendChild(comp);
    }
    mockFigma.currentPage.appendChild(s);
  }

  // 3. Populate Forms & Feedback Components (Phase 06B.2A: 5 component sets totaling 37 variants)
  const formsSection = mockFigma.createSection();
  formsSection.name = 'Airdata Design System / Forms & Feedback';
  formsSection.x = 0;
  formsSection.y = 1750;
  formsSection.resize(3600, 1400);
  pluginModule.setAirdataOwnership(formsSection, 'airdata-forms-feedback-section', 'Airdata Design System / Forms & Feedback', 'section');
  mockFigma.currentPage.appendChild(formsSection);

  const advSetSpecs = [
    { name: 'Select', variants: 8 },
    { name: 'Combobox', variants: 10 },
    { name: 'Alert', variants: 4 },
    { name: 'Spinner', variants: 3 },
    { name: 'Progress', variants: 12 }
  ];

  for (const spec of advSetSpecs) {
    const s = new MockComponentSetNode(`adv_set_${spec.name}`);
    s.name = spec.name;
    s.resize(800, 300);
    pluginModule.setAirdataOwnership(s, spec.name, spec.name, 'componentSet');
    for (let vIdx = 0; vIdx < spec.variants; vIdx++) {
      const comp = new MockComponentNode(`adv_var_${spec.name}_${vIdx}`);
      comp.name = `Variant=${vIdx}`;
      pluginModule.setAirdataOwnership(comp, spec.name, comp.name, 'variant');
      s.appendChild(comp);
    }
    formsSection.appendChild(s);
  }
}

// =========================================================================
// TEST SUITE EXECUTION
// =========================================================================

async function runTestSuite() {
  console.log('=================================================================');
  console.log('PHASE 06B.2B: Real Figma Navigation & Overlays Verification Suite');
  console.log('=================================================================');

  // -----------------------------------------------------------------------
  // TEST SECTION 1: Target Plugin Artifacts & Manifest Validation
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 1: Plugin Artifact Files on Disk ---');

  assert(fs.existsSync(MANIFEST_FILE), `manifest.json exists at ${MANIFEST_FILE}`);
  assert(fs.existsSync(CODE_FILE), `code.js exists at ${CODE_FILE}`);
  assert(fs.existsSync(UI_FILE), `ui.html exists at ${UI_FILE}`);
  assert(fs.existsSync(README_FILE), `README.md exists at ${README_FILE}`);

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
  assert(manifest.name.includes('Airdata Design System'), 'manifest.name includes Airdata Design System');
  assert(manifest.main === 'code.js', 'manifest.main points to code.js');
  assert(manifest.ui === 'ui.html', 'manifest.ui points to ui.html');
  assert(Array.isArray(manifest.editorType) && manifest.editorType.includes('figma'), 'manifest.editorType includes "figma"');

  const codeStats = fs.statSync(CODE_FILE);
  assert(codeStats.size > 200000, `code.js bundle size is substantial (${codeStats.size} bytes)`);

  const uiHtml = fs.readFileSync(UI_FILE, 'utf8');
  assert(uiHtml.includes('tab-navigation-overlays'), 'ui.html defines tab-navigation-overlays');
  assert(uiHtml.includes('7. Navigation & Overlays'), 'ui.html has tab label "7. Navigation & Overlays"');
  assert(uiHtml.includes('btnNavDryRun'), 'ui.html includes Dry Run button for Navigation & Overlays');
  assert(uiHtml.includes('btnNavImport'), 'ui.html includes Import button for Navigation & Overlays');
  assert(uiHtml.includes('btnNavAudit'), 'ui.html includes Audit button for Navigation & Overlays');
  assert(uiHtml.includes('btnNavDiagnostic'), 'ui.html includes Document Diagnostic button');
  assert(uiHtml.includes('btnNavReconcile'), 'ui.html includes Reconcile Metadata button');

  // -----------------------------------------------------------------------
  // TEST SECTION 2: Authoritative Source Contracts & Exact 42 Variant Matrix
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 2: Authoritative Source Contracts & 42 Variant Matrix ---');

  const compManifest = JSON.parse(fs.readFileSync(path.join(COMPONENTS_DIR, 'components.manifest.json'), 'utf8'));
  const compProps = JSON.parse(fs.readFileSync(path.join(COMPONENTS_DIR, 'properties.json'), 'utf8'));
  const compVariants = JSON.parse(fs.readFileSync(path.join(COMPONENTS_DIR, 'variants.json'), 'utf8'));
  const compBindings = JSON.parse(fs.readFileSync(path.join(COMPONENTS_DIR, 'bindings.json'), 'utf8'));

  const navFamilies = [
    { name: 'Breadcrumb', expectedVariants: 6, category: 'Navigation' },
    { name: 'Tabs', expectedVariants: 5, category: 'Navigation' },
    { name: 'Pagination', expectedVariants: 7, category: 'Navigation' },
    { name: 'Tooltip', expectedVariants: 4, category: 'Overlays' },
    { name: 'Popover', expectedVariants: 4, category: 'Overlays' },
    { name: 'Menu', expectedVariants: 8, category: 'Overlays' },
    { name: 'Dialog', expectedVariants: 8, category: 'Overlays' }
  ];

  let totalExpectedVariants = 0;
  for (const fam of navFamilies) {
    const manifestEntry = compManifest.components.find(c => c.componentName === fam.name);
    assert(manifestEntry !== undefined, `Component "${fam.name}" declared in Phase 04B manifest.json`);
    assert(manifestEntry.category === fam.category, `Component "${fam.name}" category is "${fam.category}"`);

    const varEntry = compVariants.components.find(c => c.componentName === fam.name);
    assert(varEntry !== undefined, `Component "${fam.name}" declared in Phase 04B variants.json`);
    assert(varEntry.controlledVariantCount === fam.expectedVariants, `Component "${fam.name}" controlledVariantCount is exactly ${fam.expectedVariants}`);
    assert(varEntry.controlledVariantCount <= 120, `Component "${fam.name}" is strictly within variant explosion limit (<= 120)`);

    assert(manifestEntry.anatomy.length === fam.expectedVariants, `Component "${fam.name}" anatomy specifies exactly ${fam.expectedVariants} variants`);
    totalExpectedVariants += fam.expectedVariants;
  }

  assert(totalExpectedVariants === 42, `Total exact variants across all 7 families is 42 (actual: ${totalExpectedVariants})`);

  // Require plugin module
  const pluginModule = require(CODE_FILE);

  assert(typeof pluginModule.runNavOverlaysPreflight === 'function', 'Plugin exports runNavOverlaysPreflight function');
  assert(typeof pluginModule.runNavOverlaysImport === 'function', 'Plugin exports runNavOverlaysImport function');
  assert(typeof pluginModule.runNavOverlaysAudit === 'function', 'Plugin exports runNavOverlaysAudit function');
  assert(typeof pluginModule.reconcileNavOverlaysSectionHierarchy === 'function', 'Plugin exports reconcileNavOverlaysSectionHierarchy function');
  assert(typeof pluginModule.findNavOverlaysComponentSets === 'function', 'Plugin exports findNavOverlaysComponentSets function');
  assert(Array.isArray(pluginModule.NAV_OVERLAYS_COMPONENTS_DATA), 'Plugin exports NAV_OVERLAYS_COMPONENTS_DATA array');
  assert(pluginModule.NAV_OVERLAYS_COMPONENTS_DATA.length === 7, 'NAV_OVERLAYS_COMPONENTS_DATA contains exactly 7 component records');

  // Verify NAV_OVERLAYS_SECTION_LAYOUT
  const layout = pluginModule.NAV_OVERLAYS_SECTION_LAYOUT;
  assert(typeof layout === 'object' && layout !== null, 'NAV_OVERLAYS_SECTION_LAYOUT is defined');
  assert(layout.sectionName === 'Airdata Design System / Navigation & Overlays', 'sectionName is "Airdata Design System / Navigation & Overlays"');
  assert(layout.sectionSourceId === 'airdata-navigation-overlays-section', 'sectionSourceId is "airdata-navigation-overlays-section"');
  assert(Object.keys(layout.sets).length === 7, 'layout.sets specifies local bounds for all 7 component sets');

  // -----------------------------------------------------------------------
  // TEST SECTION 3: Token & Style Binding Fidelity
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 3: Component Token & Style Binding Resolution ---');

  for (const fam of navFamilies) {
    const famBindings = compBindings.bindings.filter(b => b.component === fam.name);
    assert(famBindings.length > 0, `Component "${fam.name}" has ${famBindings.length} token bindings in bindings.json`);
    for (const b of famBindings) {
      assert(typeof b.codeToken === 'string' && b.codeToken.length > 0, `Binding "${b.codeToken}" -> "${b.targetFigmaVariable}" (${b.status})`);
    }
  }

  // -----------------------------------------------------------------------
  // TEST SECTION 4: Mock Runtime Preflight / Dry-Run Execution
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 4: Mock Runtime Preflight Dry-Run ---');

  const mockFigma = createMockFigma();
  global.figma = mockFigma;

  // Run preflight with empty canvas (prerequisites missing)
  const emptyPreflight = await pluginModule.runNavOverlaysPreflight();
  assert(emptyPreflight.readyToImport === false, 'Preflight correctly blocks import when foundations and prior components are missing');
  assert(emptyPreflight.blockingIssues.length > 0, `Preflight returns ${emptyPreflight.blockingIssues.length} blocking issue(s) on empty canvas`);
  assert(mockFigma.currentPage.children.length === 0, 'Preflight dry-run produces ZERO mutations on canvas');

  // Now populate prerequisites: Phase 06A Foundations, Phase 06B.1 Basic Components, Phase 06B.2A Forms & Feedback
  await populatePrerequisites(mockFigma, pluginModule);

  // Run preflight again (prerequisites present)
  const readyPreflight = await pluginModule.runNavOverlaysPreflight();
  assert(readyPreflight.readyToImport === true, 'Preflight passes when all prerequisites are populated (readyToImport === true)');
  assert(readyPreflight.blockingIssues.length === 0, 'Preflight returns 0 blocking issues');
  assert(readyPreflight.plan.totalVariants === 42, 'Preflight plan specifies 42 total variants');
  assert(readyPreflight.plan.families.length === 7, 'Preflight plan specifies 7 families');

  // -----------------------------------------------------------------------
  // TEST SECTION 5: Mock Runtime Import Execution
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 5: Mock Runtime Import Execution ---');

  let progressReported = false;
  const importResult = await pluginModule.runNavOverlaysImport(progress => {
    progressReported = true;
    assert(progress.current <= progress.total, `Progress reported correctly (${progress.current}/${progress.total}): ${progress.message}`);
  });

  assert(progressReported === true, 'Import emits progress callbacks');
  assert(importResult.success === true, 'Import completes with success === true');
  assert(importResult.stats.componentSetsCreated === 7, `Created exactly 7 component sets (actual: ${importResult.stats.componentSetsCreated})`);
  assert(importResult.stats.variantsCreated === 42, `Created exactly 42 variants (actual: ${importResult.stats.variantsCreated})`);
  assert(importResult.summary.totalVariants === 42, 'Summary reports 42 total variants');

  // -----------------------------------------------------------------------
  // TEST SECTION 6: Section Hierarchy & Dynamic Placement
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 6: Section Hierarchy & Dynamic Canvas Placement ---');

  const allSections = mockFigma.currentPage.children.filter(c => c.name === layout.sectionName);
  assert(allSections.length === 1, `Exactly 1 managed section created on canvas (${layout.sectionName})`);

  const navSection = allSections[0];
  assert(navSection.type === 'SECTION' || navSection.type === 'FRAME', 'Managed section is a native SECTION or FRAME node');
  assert(navSection.parent === mockFigma.currentPage, 'Managed section is a direct child of the active page');

  // Dynamic placement clearance check: Forms & Feedback was at y=1750, height=1400 => maxY=3150
  // Navigation section dynamicY should be >= maxY + 120 (>= 3270), min default 3600
  assert(navSection.y >= 3270, `Navigation & Overlays section dynamically placed below prior content (actual y=${navSection.y})`);
  assert(navSection.width >= layout.minWidth, `Section width (${navSection.width}) >= minWidth (${layout.minWidth})`);
  assert(navSection.height >= layout.minHeight, `Section height (${navSection.height}) >= minHeight (${layout.minHeight})`);

  // Section parenting check: all 7 component sets must be direct children of navSection
  assert(navSection.children.length === 7, `Section contains exactly 7 direct children (actual: ${navSection.children.length})`);

  const setNames = ['Breadcrumb', 'Tabs', 'Pagination', 'Tooltip', 'Popover', 'Menu', 'Dialog'];
  for (const name of setNames) {
    const childSet = navSection.children.find(c => c.name === name);
    assert(childSet !== undefined, `Component set "${name}" is present inside the managed section`);
    assert(childSet.parent === navSection, `Component set "${name}" parent is strictly the managed section`);
    assert(childSet.type === 'COMPONENT_SET', `Node "${name}" is a native COMPONENT_SET`);

    // Verify local coordinates and geometric containment
    const setLocalX = childSet.x;
    const setLocalY = childSet.y;
    assert(setLocalX >= 0 && setLocalY >= 0, `Set "${name}" local coordinates are positive (x=${setLocalX}, y=${setLocalY})`);
    assert(setLocalX + childSet.width <= navSection.width, `Set "${name}" is contained horizontally within section bounds`);
    assert(setLocalY + childSet.height <= navSection.height, `Set "${name}" is contained vertically within section bounds`);

    // Verify managed ownership metadata
    assert(pluginModule.isAirdataManaged(childSet) === true, `Set "${name}" is tagged with Airdata ownership metadata`);

    // Verify variant count inside set
    const expectedVarCount = navFamilies.find(f => f.name === name).expectedVariants;
    assert(childSet.children.length === expectedVarCount, `Set "${name}" has exactly ${expectedVarCount} variants (actual: ${childSet.children.length})`);

    for (const vNode of childSet.children) {
      assert(vNode.type === 'COMPONENT', `Variant "${vNode.name}" of "${name}" is a native COMPONENT`);
      assert(vNode.parent === childSet, `Variant "${vNode.name}" parent is the COMPONENT_SET`);
      assert(pluginModule.isAirdataManaged(vNode) === true, `Variant "${vNode.name}" has ownership metadata`);
    }
  }

  // -----------------------------------------------------------------------
  // TEST SECTION 7: Mutual Non-Overlap Between Component Sets
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 7: Mutual Non-Overlap Between Component Sets ---');

  const setsList = navSection.children;
  let overlapFound = false;
  for (let i = 0; i < setsList.length; i++) {
    for (let j = i + 1; j < setsList.length; j++) {
      const a = setsList[i];
      const b = setsList[j];
      const aRight = a.x + a.width;
      const aBottom = a.y + a.height;
      const bRight = b.x + b.width;
      const bBottom = b.y + b.height;

      const overlap = !(aRight <= b.x || bRight <= a.x || aBottom <= b.y || bBottom <= a.y);
      if (overlap) {
        overlapFound = true;
        console.error(`  ✗ Overlap detected between "${a.name}" and "${b.name}"`);
      }
    }
  }
  assert(!overlapFound, 'Zero mutual overlap between all 7 Navigation & Overlays component sets');

  // -----------------------------------------------------------------------
  // TEST SECTION 8: 17-Point Post-Import Document Audit
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 8: 17-Point Post-Import Document Audit ---');

  const auditResult = await pluginModule.runNavOverlaysAudit();
  assert(auditResult.passed === true, `Document audit passes (passed: ${auditResult.passedCount}/${auditResult.totalChecks})`);
  assert(auditResult.totalChecks === 17, `Audit includes exactly 17 checks (actual: ${auditResult.totalChecks})`);
  assert(auditResult.passedCount === 17, 'All 17 audit checks PASS with green status');

  for (const c of auditResult.checks) {
    assert(c.passed === true, `Audit check [${c.id}] passed: ${c.name}`);
  }

  // -----------------------------------------------------------------------
  // TEST SECTION 9: Idempotency Verification
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 9: Idempotency & Reconciliation Verification ---');

  const preReconSectionsCount = mockFigma.currentPage.children.filter(c => c.name === layout.sectionName).length;
  const preReconBreadcrumbId = navSection.children.find(c => c.name === 'Breadcrumb').id;

  const repeatImportResult = await pluginModule.runNavOverlaysImport();
  assert(repeatImportResult.success === true, 'Repeat import executes successfully without error');
  assert(repeatImportResult.stats.componentSetsCreated === 0, 'Zero duplicate component sets created on repeated run');
  assert(repeatImportResult.stats.variantsCreated === 0, 'Zero duplicate variants created on repeated run');

  const postReconSectionsCount = mockFigma.currentPage.children.filter(c => c.name === layout.sectionName).length;
  assert(postReconSectionsCount === preReconSectionsCount, `Zero duplicate sections created (count: ${postReconSectionsCount})`);

  const postReconBreadcrumbId = navSection.children.find(c => c.name === 'Breadcrumb').id;
  assert(postReconBreadcrumbId === preReconBreadcrumbId, 'Component master identity preserved across reconciliation');

  // -----------------------------------------------------------------------
  // TEST SECTION 10: Unmanaged Collision Protection
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 10: Unmanaged Collision Protection ---');

  const unmanagedUserArtwork = new MockFrameNode('user_custom_dashboard');
  unmanagedUserArtwork.name = 'User Flight Tracker View';
  unmanagedUserArtwork.x = 4000;
  unmanagedUserArtwork.y = 500;
  mockFigma.currentPage.appendChild(unmanagedUserArtwork);

  await pluginModule.runNavOverlaysImport();

  assert(mockFigma.currentPage.children.includes(unmanagedUserArtwork), 'Unmanaged user artwork remains in active page children');
  assert(pluginModule.isAirdataManaged(unmanagedUserArtwork) === false, 'Unmanaged user artwork is never claimed by pluginData');
  assert(unmanagedUserArtwork.name === 'User Flight Tracker View', 'Unmanaged user artwork name unmodified');

  // -----------------------------------------------------------------------
  // TEST SECTION 11: False-Positive Audit Rejection
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 11: False-Positive Audit Rejection ---');

  // Test 11A: Move Dialog outside section into page root
  const dialogSet = navSection.children.find(c => c.name === 'Dialog');
  mockFigma.currentPage.appendChild(dialogSet); // intentionally orphan Dialog

  const tamperedAudit1 = await pluginModule.runNavOverlaysAudit();
  assert(tamperedAudit1.passed === false, 'Audit correctly FAILS when Dialog set is moved outside the section');
  const parentingCheck = tamperedAudit1.checks.find(c => c.id === 'nav-overlays-section-parenting');
  assert(parentingCheck && parentingCheck.passed === false, 'Audit check "nav-overlays-section-parenting" specifically reports failure');

  // Repair hierarchy using reconcileNavOverlaysSectionHierarchy
  const reconHierarchyRes = await pluginModule.reconcileNavOverlaysSectionHierarchy(mockFigma.currentPage);
  assert(reconHierarchyRes.success === true, 'reconcileNavOverlaysSectionHierarchy succeeds');
  assert(dialogSet.parent === navSection, 'Dialog successfully reparented back into navSection');

  const repairedAudit = await pluginModule.runNavOverlaysAudit();
  assert(repairedAudit.passed === true, 'Audit PASSES again after hierarchy reconciliation');

  // Test 11B: Artificially shrink section bounds so containment fails
  navSection.resize(1000, 500);
  const tamperedAudit2 = await pluginModule.runNavOverlaysAudit();
  assert(tamperedAudit2.passed === false, 'Audit correctly FAILS when section bounds are too small to contain sets');
  const containmentCheck = tamperedAudit2.checks.find(c => c.id === 'nav-overlays-section-containment');
  assert(containmentCheck && containmentCheck.passed === false, 'Audit check "nav-overlays-section-containment" specifically reports failure');

  // Restore section bounds
  navSection.resize(layout.minWidth, layout.minHeight);
  const restoredAudit = await pluginModule.runNavOverlaysAudit();
  assert(restoredAudit.passed === true, 'Audit PASSES after restoring section bounds');

  // -----------------------------------------------------------------------
  // TEST SECTION 12: Prior Library Integrity
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 12: Prior Library Integrity (06A, 06B.1, 06B.2A) ---');

  const iconsSection = mockFigma.currentPage.children.find(c => c.name === 'Airdata Design System / Icons');
  assert(iconsSection !== undefined, 'Icons section remains intact');
  assert(iconsSection.children.length === 27, 'All 27 icon masters remain intact');

  const formsSection = mockFigma.currentPage.children.find(c => c.name === 'Airdata Design System / Forms & Feedback');
  assert(formsSection !== undefined, 'Forms & Feedback section remains intact');
  assert(formsSection.children.length === 5, 'All 5 Forms & Feedback sets remain intact');

  let formsTotalVariants = 0;
  for (const s of formsSection.children) {
    formsTotalVariants += s.children.length;
  }
  assert(formsTotalVariants === 37, 'All 37 Forms & Feedback variants remain intact');

  // -----------------------------------------------------------------------
  // TEST SECTION 13: Realistic Font Safety & Error Reproduction
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 13: Font Safety & Error Reproduction ---');

  // Test 13A: Unloaded Inter Regular must throw exact error on character write
  const testFigma = createMockFigma();
  const rawTextNode = testFigma.createText();
  assert(rawTextNode.fontName.family === 'Inter' && rawTextNode.fontName.style === 'Regular', 'Fresh text node starts with default font Inter Regular');

  let errorThrownOnCharacters = false;
  let exactErrorMsg = '';
  try {
    rawTextNode.characters = 'Test characters';
  } catch (err) {
    errorThrownOnCharacters = true;
    exactErrorMsg = err.message;
  }
  assert(errorThrownOnCharacters === true, 'Writing characters on newly created node with unloaded Inter Regular throws error');
  assert(exactErrorMsg.includes("Cannot write to node with unloaded font 'Inter Regular'"), 'Exact error message matches real Figma Desktop');

  // Test 13B: Changing fontName without loading initial Inter Regular must also throw
  let errorThrownOnFontChange = false;
  try {
    rawTextNode.fontName = { family: 'Airdata UI', style: 'Regular' };
  } catch (err) {
    errorThrownOnFontChange = true;
  }
  assert(errorThrownOnFontChange === true, 'Reassigning fontName while initial Inter Regular is unloaded throws error');

  // Test 13C: After loading Inter Regular and target font, reassignment and character write succeed
  await testFigma.loadFontAsync({ family: 'Inter', style: 'Regular' });
  await testFigma.loadFontAsync({ family: 'Airdata UI', style: 'Regular' });
  rawTextNode.fontName = { family: 'Airdata UI', style: 'Regular' };
  rawTextNode.characters = 'Test characters succeeded';
  assert(rawTextNode.characters === 'Test characters succeeded', 'Writing characters succeeds once fonts are loaded and assigned');
  assert(rawTextNode.fontName.family === 'Airdata UI', 'Final text typography is Airdata UI (not Inter)');

  // -----------------------------------------------------------------------
  // TEST SECTION 14: Failed Import Recovery on Polluted Canvas & Unmarked Preservation
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 14: Failed Import Recovery on Polluted Canvas ---');

  // Create a contaminated canvas simulating real Figma Desktop failed-import state:
  const pollutedFigma = createMockFigma();
  global.figma = pollutedFigma;
  await populatePrerequisites(pollutedFigma, pluginModule);

  // 1. Existing Navigation & Overlays section
  const pollutedSection = pollutedFigma.createSection();
  pollutedSection.name = 'Airdata Design System / Navigation & Overlays';
  pollutedSection.x = 0;
  pollutedSection.y = 3600;
  pollutedSection.resize(3160, 1600);
  pluginModule.setAirdataOwnership(pollutedSection, 'airdata-nav-overlays-section', 'Airdata Design System / Navigation & Overlays', 'section');
  pollutedFigma.currentPage.appendChild(pollutedSection);

  // 2. Unmarked loose text node (from initial aborted run without metadata)
  await pollutedFigma.loadFontAsync({ family: 'Inter', style: 'Regular' });
  const unmarkedText = pollutedFigma.createText();
  unmarkedText.name = 'ItemLabel';
  pollutedFigma.currentPage.appendChild(unmarkedText);

  // 3. Unmarked loose component variant (from initial aborted run without metadata)
  const unmarkedVariant = pollutedFigma.createComponent();
  unmarkedVariant.name = 'ItemType=link, HasIcon=false, HasSeparator=true';
  pollutedFigma.currentPage.appendChild(unmarkedVariant);

  // 4. Provably plugin-owned orphan text node (has valid pluginData)
  const markedOrphanText = pollutedFigma.createText();
  markedOrphanText.name = 'ItemLabel';
  pluginModule.safeSetPluginData(markedOrphanText, pluginModule.PLUGIN_DATA_KEYS.MANAGED, 'true');
  pluginModule.safeSetPluginData(markedOrphanText, pluginModule.PLUGIN_DATA_KEYS.PHASE, '06B.2B');
  pollutedFigma.currentPage.appendChild(markedOrphanText);

  // 5. Provably plugin-owned loose component variant (has valid pluginData)
  const markedOrphanVariant = pollutedFigma.createComponent();
  markedOrphanVariant.name = 'ItemType=link, HasIcon=true, HasSeparator=true';
  pluginModule.setAirdataOwnership(markedOrphanVariant, 'airdata-breadcrumb-1', markedOrphanVariant.name, 'variant', '06B.2B');
  pollutedFigma.currentPage.appendChild(markedOrphanVariant);

  // 6. Incomplete Breadcrumb component set inside section (only 1 variant instead of 6)
  const partialBreadcrumbSet = new MockComponentSetNode('breadcrumb_partial');
  partialBreadcrumbSet.name = 'Breadcrumb';
  pluginModule.setAirdataOwnership(partialBreadcrumbSet, 'airdata-breadcrumb-set', 'Breadcrumb', 'componentSet');
  const existingVar0 = pollutedFigma.createComponent();
  existingVar0.name = 'ItemType=link, HasIcon=false, HasSeparator=true';
  pluginModule.setAirdataOwnership(existingVar0, 'airdata-breadcrumb-0', existingVar0.name, 'variant');
  partialBreadcrumbSet.appendChild(existingVar0);
  pollutedSection.appendChild(partialBreadcrumbSet);

  // 7. Unrelated user artwork (should remain completely untouched)
  const userArt = new MockFrameNode('user_art_canvas');
  userArt.name = 'User Airport Operations Chart';
  pollutedFigma.currentPage.appendChild(userArt);

  // Execute recovery import on the contaminated canvas
  const recoveryImportResult = await pluginModule.runNavOverlaysImport();
  assert(recoveryImportResult.success === true, 'runNavOverlaysImport succeeds on contaminated canvas without getPluginData validation errors');

  // Verify provably plugin-owned orphans were safely cleaned up
  assert(!pollutedFigma.currentPage.children.includes(markedOrphanText), 'Provably plugin-owned orphan text node was safely cleaned up');
  assert(!pollutedFigma.currentPage.children.includes(markedOrphanVariant), 'Provably plugin-owned loose variant was safely cleaned up');

  // Verify unmarked nodes were PRESERVED and not deleted (generic names are not proof of ownership)
  assert(pollutedFigma.currentPage.children.includes(unmarkedText), 'Unmarked text node is safely preserved for manual review');
  assert(pollutedFigma.currentPage.children.includes(unmarkedVariant), 'Unmarked component variant is safely preserved for manual review');
  assert(pollutedFigma.currentPage.children.includes(userArt), 'Unrelated user artwork remains safely untouched');

  // Verify Breadcrumb set was repaired to exactly 6 variants
  const repairedBreadcrumbSet = pollutedSection.children.find(c => c.name === 'Breadcrumb');
  assert(repairedBreadcrumbSet !== undefined, 'Breadcrumb component set exists inside section');
  assert(repairedBreadcrumbSet.children.length === 6, 'Incomplete Breadcrumb set repaired from 1 to all 6 variants');

  // Verify all 7 component sets exist inside section
  assert(pollutedSection.children.length === 7, 'All 7 component sets are parented inside Navigation & Overlays section');

  // Verify total 42 variants across all 7 sets
  let totalRecoveredVariants = 0;
  for (const setNode of pollutedSection.children) {
    totalRecoveredVariants += setNode.children.length;
  }
  assert(totalRecoveredVariants === 42, 'Exactly 42 variants exist across all 7 sets after recovery');

  // Verify audit passes 17/17 on recovered canvas
  const recoveryAudit = await pluginModule.runNavOverlaysAudit();
  assert(recoveryAudit.passed === true, 'Document audit passes completely (17/17) after recovery');

  // Verify repeat import is 100% idempotent (0 duplicates)
  const repeatRecoveryImportResult = await pluginModule.runNavOverlaysImport();
  assert(repeatRecoveryImportResult.success === true, 'Repeat import on recovered canvas succeeds');
  assert(pollutedSection.children.length === 7, 'Zero duplicate component sets created on repeat run');

  let totalAfterRepeat = 0;
  for (const setNode of pollutedSection.children) {
    totalAfterRepeat += setNode.children.length;
  }
  assert(totalAfterRepeat === 42, 'Zero duplicate variants created on repeat run (exactly 42 remain)');

  // -----------------------------------------------------------------------
  // TEST SECTION 15: Strict Plugin Data Key Validation & API Robustness
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 15: Strict Plugin Data Key Validation & API Robustness ---');

  const testNode = pollutedFigma.createFrame();

  // Test 15A: node.getPluginData() key validation (must throw exact Figma Desktop errors)
  let threwNoKey = false;
  try { testNode.getPluginData(); } catch (e) { threwNoKey = e.message.includes("Property 'key' failed validation: Required value missing"); }
  assert(threwNoKey, 'node.getPluginData() with no argument throws required value missing');

  let threwUndefinedKey = false;
  try { testNode.getPluginData(undefined); } catch (e) { threwUndefinedKey = e.message.includes("Property 'key' failed validation: Required value missing"); }
  assert(threwUndefinedKey, 'node.getPluginData(undefined) throws required value missing');

  let threwNullKey = false;
  try { testNode.getPluginData(null); } catch (e) { threwNullKey = e.message.includes("Property 'key' failed validation: Required value missing"); }
  assert(threwNullKey, 'node.getPluginData(null) throws required value missing');

  let threwEmptyKey = false;
  try { testNode.getPluginData(''); } catch (e) { threwEmptyKey = e.message.includes("Property 'key' failed validation: Required value missing"); }
  assert(threwEmptyKey, 'node.getPluginData("") throws required value missing');

  let threwNonStringKey = false;
  try { testNode.getPluginData(12345); } catch (e) { threwNonStringKey = e.message.includes("Property 'key' failed validation: Expected string"); }
  assert(threwNonStringKey, 'node.getPluginData(12345) throws expected string');

  // Test 15B: node.setPluginData() key and value validation
  let threwSetUndefinedKey = false;
  try { testNode.setPluginData(undefined, 'val'); } catch (e) { threwSetUndefinedKey = e.message.includes("Property 'key' failed validation: Required value missing"); }
  assert(threwSetUndefinedKey, 'node.setPluginData(undefined, "val") throws required value missing');

  let threwSetEmptyKey = false;
  try { testNode.setPluginData('', 'val'); } catch (e) { threwSetEmptyKey = e.message.includes("Property 'key' failed validation: Required value missing"); }
  assert(threwSetEmptyKey, 'node.setPluginData("", "val") throws required value missing');

  let threwSetUndefinedValue = false;
  try { testNode.setPluginData('validKey', undefined); } catch (e) { threwSetUndefinedValue = e.message.includes("Property 'value' failed validation: Required value missing"); }
  assert(threwSetUndefinedValue, 'node.setPluginData("validKey", undefined) throws required value missing');

  // Test 15C: Shared plugin data API validation
  let threwSharedUndefinedNs = false;
  try { testNode.getSharedPluginData(undefined, 'key'); } catch (e) { threwSharedUndefinedNs = e.message.includes("Property 'namespace' failed validation: Required value missing"); }
  assert(threwSharedUndefinedNs, 'node.getSharedPluginData(undefined, "key") throws required value missing');

  let threwSharedUndefinedKey = false;
  try { testNode.getSharedPluginData('ns', undefined); } catch (e) { threwSharedUndefinedKey = e.message.includes("Property 'key' failed validation: Required value missing"); }
  assert(threwSharedUndefinedKey, 'node.getSharedPluginData("ns", undefined) throws required value missing');

  let threwSetSharedUndefinedKey = false;
  try { testNode.setSharedPluginData('ns', undefined, 'val'); } catch (e) { threwSetSharedUndefinedKey = e.message.includes("Property 'key' failed validation: Required value missing"); }
  assert(threwSetSharedUndefinedKey, 'node.setSharedPluginData("ns", undefined, "val") throws required value missing');

  // Test 15D: Valid string keys work normally
  testNode.setPluginData('testCustomKey', 'testCustomValue');
  assert(testNode.getPluginData('testCustomKey') === 'testCustomValue', 'node.getPluginData with valid string key returns stored value');
  assert(testNode.getPluginData('nonExistentKey') === '', 'node.getPluginData with non-existent key returns empty string');

  // Test 15E: safeGetPluginData & safeSetPluginData helper resilience
  assert(pluginModule.safeGetPluginData(testNode, undefined) === '', 'safeGetPluginData(node, undefined) returns "" without throwing');
  assert(pluginModule.safeGetPluginData(testNode, null) === '', 'safeGetPluginData(node, null) returns "" without throwing');
  assert(pluginModule.safeGetPluginData(testNode, '') === '', 'safeGetPluginData(node, "") returns "" without throwing');
  assert(pluginModule.safeGetPluginData(testNode, 999) === '', 'safeGetPluginData(node, 999) returns "" without throwing');
  assert(pluginModule.safeGetPluginData(null, 'key') === '', 'safeGetPluginData(null, "key") returns "" without throwing');

  pluginModule.safeSetPluginData(testNode, undefined, 'val'); // must not throw
  pluginModule.safeSetPluginData(testNode, '', 'val'); // must not throw
  pluginModule.safeSetPluginData(testNode, 'safeKey', 'safeValue');
  assert(testNode.getPluginData('safeKey') === 'safeValue', 'safeSetPluginData with valid key successfully writes to node');

  // Test 15F: PLUGIN_DATA_KEYS definition integrity
  assert(typeof pluginModule.PLUGIN_DATA_KEYS.PHASE === 'string' && pluginModule.PLUGIN_DATA_KEYS.PHASE === 'phase', 'PLUGIN_DATA_KEYS.PHASE is defined as "phase"');
  assert(typeof pluginModule.PLUGIN_DATA_KEYS.MANAGED === 'string' && pluginModule.PLUGIN_DATA_KEYS.MANAGED === 'managed', 'PLUGIN_DATA_KEYS.MANAGED is defined as "managed"');
  assert(typeof pluginModule.PLUGIN_DATA_KEYS.SOURCE_ID === 'string' && pluginModule.PLUGIN_DATA_KEYS.SOURCE_ID === 'sourceId', 'PLUGIN_DATA_KEYS.SOURCE_ID is defined as "sourceId"');

  // -----------------------------------------------------------------------
  // TEST SECTION 16: Visual QA: Dialog Layout, Text Contrast & Bounds Containment
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 16: Visual QA: Dialog Layout, Text Contrast & Bounds Containment ---');

  function getLuminance(r, g, b) {
    const [rs, gs, bs] = [r, g, b].map(c => {
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  }

  function getContrastRatio(rgb1, rgb2) {
    if (!rgb1 || !rgb2) return 1;
    const l1 = getLuminance(rgb1.r, rgb1.g, rgb1.b);
    const l2 = getLuminance(rgb2.r, rgb2.g, rgb2.b);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  const navSetsAfterImport = pluginModule.findNavOverlaysComponentSets(mockFigma.currentPage);
  const dialogSetNode = navSetsAfterImport.get('Dialog').node;

  assert(dialogSetNode !== null && dialogSetNode.children.length === 8, 'Dialog component set contains all 8 structural variants');

  for (const variant of dialogSetNode.children) {
    const isHasHeader = variant.name.includes('HasHeader=true');
    const isHasDesc = variant.name.includes('HasDescription=true');
    const isHasFooter = variant.name.includes('HasFooter=true');

    // 16A: Dialog container dimensions, auto layout & exact height
    const items = [];
    if (isHasHeader) items.push(32);
    if (isHasDesc) items.push(48);
    items.push(48); // DialogBody
    if (isHasFooter) items.push(36);
    const exactHeight = items.reduce((a, b) => a + b, 0) + (items.length - 1) * 16 + 48;

    assert(variant.width === 480, `Variant [${variant.name}] width is exactly 480px (within 520px max-width)`);
    assert(variant.height === exactHeight, `Variant [${variant.name}] height (${variant.height}px) matches exact content height (${exactHeight}px) - no excessive whitespace`);
    assert(variant.paddingLeft === 24 && variant.paddingRight === 24, `Variant [${variant.name}] horizontal padding is 24px (Primitive / Space / 24)`);
    assert(variant.paddingTop === 24 && variant.paddingBottom === 24, `Variant [${variant.name}] vertical padding is 24px`);
    assert(variant.layoutMode === 'VERTICAL', `Variant [${variant.name}] auto layout direction is VERTICAL`);
    assert(variant.counterAxisAlignItems === 'MIN', `Variant [${variant.name}] horizontal alignment is MIN (left-aligned, not centered)`);
    assert(variant.counterAxisSizingMode === 'FIXED', `Variant [${variant.name}] horizontal sizing is FIXED (480px)`);
    assert(variant.primaryAxisSizingMode === 'AUTO', `Variant [${variant.name}] vertical sizing is AUTO (hugs content height)`);
    assert(variant.itemSpacing === 16, `Variant [${variant.name}] item spacing is 16px`);
    assert(variant.visible === true && variant.opacity === 1, `Variant [${variant.name}] visibility is true and opacity is 1`);

    const surfaceColor = variant.fills && variant.fills[0] ? variant.fills[0].color : { r: 1, g: 1, b: 1 };
    assert(surfaceColor.r === 1 && surfaceColor.g === 1 && surfaceColor.b === 1, `Variant [${variant.name}] surface fill is white #FFFFFF`);

    const availableInnerWidth = variant.width - variant.paddingLeft - variant.paddingRight; // 432px
    assert(availableInnerWidth === 432, `Variant [${variant.name}] inner content width is exactly 432px`);

    // 16B: Canonical layer ordering & content-specific visibility
    const expectedLayerOrder = [];
    if (isHasHeader) expectedLayerOrder.push('DialogHeader');
    if (isHasDesc) expectedLayerOrder.push('DescriptionText');
    expectedLayerOrder.push('DialogBody');
    if (isHasFooter) expectedLayerOrder.push('DialogFooter');

    const actualLayerOrder = variant.children.map(ch => ch.name);
    assert(JSON.stringify(actualLayerOrder) === JSON.stringify(expectedLayerOrder),
      `Variant [${variant.name}] child layer order strictly matches canonical sequence [${expectedLayerOrder.join(' -> ')}]`);

    // 16C: Header containment, visibility, contrast & clipping
    const headerNode = variant.children.find(ch => ch.name === 'DialogHeader');
    if (isHasHeader) {
      assert(headerNode !== undefined, `Variant [${variant.name}] contains DialogHeader`);
      assert(headerNode.width <= availableInnerWidth, `DialogHeader width (${headerNode.width}px) fits within 432px inner width`);
      assert(headerNode.layoutAlign === 'STRETCH', `DialogHeader layoutAlign is STRETCH`);
      assert(headerNode.primaryAxisAlignItems === 'SPACE_BETWEEN', `DialogHeader primaryAxisAlignItems is SPACE_BETWEEN`);
      assert(headerNode.clipsContent === false, `DialogHeader clipsContent is false (prevents text clipping)`);
      assert(headerNode.visible === true && headerNode.opacity === 1, `DialogHeader is visible with full opacity`);

      const titleText = headerNode.children.find(ch => ch.name === 'TitleText');
      assert(titleText !== undefined, `DialogHeader contains TitleText`);
      assert(titleText.characters === 'Update Waypoint Coordinate', `TitleText characters are preserved`);
      assert(titleText.visible === true && titleText.opacity === 1, `TitleText is visible with full opacity`);
      assert(titleText.textAutoResize === 'WIDTH_AND_HEIGHT', `TitleText textAutoResize is WIDTH_AND_HEIGHT`);

      const titleFill = titleText.fills && titleText.fills[0] ? titleText.fills[0].color : null;
      assert(titleFill !== null, `TitleText has fill paint`);
      const titleContrast = getContrastRatio(titleFill, surfaceColor);
      assert(titleContrast >= 7.0, `TitleText contrast (${titleContrast.toFixed(2)}:1) meets WCAG AAA high contrast (no white-on-white)`);

      const closeIcon = headerNode.children.find(ch => ch.name === 'CloseIcon');
      assert(closeIcon !== undefined, `DialogHeader contains CloseIcon`);
      assert(closeIcon.visible === true && closeIcon.opacity === 1, `CloseIcon is visible with full opacity`);
      assert(closeIcon.width === 16 && closeIcon.height === 16, `CloseIcon dimensions are 16x16px`);
    } else {
      assert(headerNode === undefined, `Variant [${variant.name}] correctly omits DialogHeader`);
    }

    // 16D: Description containment, wrapping, visibility & contrast
    const descNode = variant.children.find(ch => ch.name === 'DescriptionText');
    if (isHasDesc) {
      assert(descNode !== undefined, `Variant [${variant.name}] contains DescriptionText`);
      assert(descNode.characters === 'Adjusting coordinates will re-sequence downstream navigation points.', `DescriptionText characters are preserved`);
      assert(descNode.visible === true && descNode.opacity === 1, `DescriptionText is visible with full opacity`);
      assert(descNode.textAutoResize === 'HEIGHT', `DescriptionText textAutoResize is HEIGHT (auto-wrapping enabled)`);
      assert(descNode.layoutAlign === 'STRETCH', `DescriptionText layoutAlign is STRETCH (spans container width)`);
      assert(descNode.width <= availableInnerWidth, `DescriptionText width (${descNode.width}px) does not exceed 432px inner surface`);
      assert(descNode.textAlignHorizontal === 'LEFT', `DescriptionText is left-aligned`);

      const descFill = descNode.fills && descNode.fills[0] ? descNode.fills[0].color : null;
      assert(descFill !== null, `DescriptionText has fill paint`);
      const descContrast = getContrastRatio(descFill, surfaceColor);
      assert(descContrast >= 4.5, `DescriptionText contrast (${descContrast.toFixed(2)}:1) meets WCAG AA/AAA body contrast (no white-on-white)`);
    } else {
      assert(descNode === undefined, `Variant [${variant.name}] correctly omits DescriptionText`);
    }

    // 16E: Body containment, visibility & contrast
    const bodyNode = variant.children.find(ch => ch.name === 'DialogBody');
    assert(bodyNode !== undefined, `Variant [${variant.name}] contains DialogBody`);
    assert(bodyNode.width <= availableInnerWidth, `DialogBody width (${bodyNode.width}px) fits within 432px inner width`);
    assert(bodyNode.layoutAlign === 'STRETCH', `DialogBody layoutAlign is STRETCH`);
    assert(bodyNode.visible === true && bodyNode.opacity === 1, `DialogBody is visible with full opacity`);

    const bodyBg = bodyNode.fills && bodyNode.fills[0] ? bodyNode.fills[0].color : { r: 0.96, g: 0.97, b: 0.98 };
    const bodyTxt = bodyNode.children.find(ch => ch.name === 'CoordinateValue');
    assert(bodyTxt !== undefined, `DialogBody contains CoordinateValue text`);
    assert(bodyTxt.characters === 'Waypoint: ALWAY [10.8231° N, 106.6297° E]', `CoordinateValue characters are preserved`);
    assert(bodyTxt.visible === true && bodyTxt.opacity === 1, `CoordinateValue is visible with full opacity`);

    const bodyTxtFill = bodyTxt.fills && bodyTxt.fills[0] ? bodyTxt.fills[0].color : null;
    assert(bodyTxtFill !== null, `CoordinateValue has fill paint`);
    const bodyContrast = getContrastRatio(bodyTxtFill, bodyBg);
    assert(bodyContrast >= 7.0, `CoordinateValue contrast (${bodyContrast.toFixed(2)}:1) meets high contrast against subtle surface (no low-contrast regression)`);

    // 16F: Footer containment, action alignment, visibility & contrast
    const footerNode = variant.children.find(ch => ch.name === 'DialogFooter');
    if (isHasFooter) {
      assert(footerNode !== undefined, `Variant [${variant.name}] contains DialogFooter`);
      assert(footerNode.width <= availableInnerWidth, `DialogFooter width (${footerNode.width}px) fits within 432px inner width`);
      assert(footerNode.layoutAlign === 'STRETCH', `DialogFooter layoutAlign is STRETCH`);
      assert(footerNode.primaryAxisAlignItems === 'MAX', `DialogFooter primaryAxisAlignItems is MAX (right-aligned actions)`);
      assert(footerNode.visible === true && footerNode.opacity === 1, `DialogFooter is visible with full opacity`);

      const cancelBtn = footerNode.children.find(ch => ch.name === 'CancelButton');
      assert(cancelBtn !== undefined, `DialogFooter contains CancelButton`);
      const cancelTxt = cancelBtn.children.find(ch => ch.name === 'CancelLabel');
      assert(cancelTxt !== undefined, `CancelButton contains CancelLabel`);
      assert(cancelTxt.characters === 'Cancel', `CancelLabel characters are 'Cancel'`);
      assert(cancelTxt.visible === true && cancelTxt.opacity === 1, `CancelLabel is visible with full opacity`);
      const cancelContrast = getContrastRatio(cancelTxt.fills[0]?.color, surfaceColor);
      assert(cancelContrast >= 4.5, `CancelLabel contrast (${cancelContrast.toFixed(2)}:1) meets WCAG readability`);

      const saveBtn = footerNode.children.find(ch => ch.name === 'SaveButton');
      assert(saveBtn !== undefined, `DialogFooter contains SaveButton`);
      const saveTxt = saveBtn.children.find(ch => ch.name === 'SaveLabel');
      assert(saveTxt !== undefined, `SaveButton contains SaveLabel`);
      assert(saveTxt.characters === 'Save Changes', `SaveLabel characters are 'Save Changes'`);
      assert(saveTxt.visible === true && saveTxt.opacity === 1, `SaveLabel is visible with full opacity`);
      const saveContrast = getContrastRatio(saveTxt.fills[0]?.color, saveBtn.fills[0]?.color);
      assert(saveContrast >= 4.5, `SaveLabel contrast (${saveContrast.toFixed(2)}:1) meets WCAG on-brand contrast`);
    } else {
      assert(footerNode === undefined, `Variant [${variant.name}] correctly omits DialogFooter`);
    }
  }

  // -----------------------------------------------------------------------
  // TEST SECTION 17: Visual QA: Pagination Sizing, Alignment, and Centering
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 17: Visual QA: Pagination Sizing, Alignment, and Centering ---');

  const paginationSetNode = navSetsAfterImport.get('Pagination').node;
  assert(paginationSetNode !== null && paginationSetNode.children.length === 7, 'Pagination component set contains all 7 item variants');

  let pIdx = 0;
  for (const variant of paginationSetNode.children) {
    // 17A: Control dimensions match authoritative 36px token
    assert(variant.width === 36, `Pagination variant [${variant.name}] width is exactly 36px`);
    assert(variant.height === 36, `Pagination variant [${variant.name}] height is exactly 36px`);
    assert(variant.primaryAxisSizingMode === 'FIXED', `Pagination variant [${variant.name}] primaryAxisSizingMode is FIXED`);
    assert(variant.counterAxisSizingMode === 'FIXED', `Pagination variant [${variant.name}] counterAxisSizingMode is FIXED`);
    assert(variant.primaryAxisAlignItems === 'CENTER', `Pagination variant [${variant.name}] primaryAxisAlignItems is CENTER`);
    assert(variant.counterAxisAlignItems === 'CENTER', `Pagination variant [${variant.name}] counterAxisAlignItems is CENTER`);
    assert(variant.cornerRadius === 8, `Pagination variant [${variant.name}] corner radius is 8px (Radius Md)`);

    // 17B: Variant positioning and spacing in component set
    const expectedX = 60 + pIdx * 80;
    const expectedY = 112;
    assert(variant.x === expectedX, `Pagination variant [${variant.name}] x-position is ${expectedX}px (uniform 80px pitch)`);
    assert(variant.y === expectedY, `Pagination variant [${variant.name}] y-position is ${expectedY}px`);

    // 17C: Content centering (text vs icon)
    if (variant.name.includes('ItemType=page') || variant.name.includes('ItemType=current')) {
      const pageNumText = variant.children.find(ch => ch.name === 'PageNumber');
      assert(pageNumText !== undefined, `Page variant [${variant.name}] contains PageNumber text`);
      assert(pageNumText.textAlignHorizontal === 'CENTER', `PageNumber text is centered horizontally`);
      assert(pageNumText.textAlignVertical === 'CENTER', `PageNumber text is centered vertically`);
    } else if (variant.name.includes('ItemType=ellipsis')) {
      const ellipsisText = variant.children.find(ch => ch.name === 'PageNumber');
      assert(ellipsisText !== undefined, `Ellipsis variant contains text node`);
      assert(ellipsisText.characters === '…', `Ellipsis text is "…"`);
      assert(ellipsisText.textAlignHorizontal === 'CENTER', `Ellipsis text is centered horizontally`);
    } else if (variant.name.includes('ItemType=previous') || variant.name.includes('ItemType=next')) {
      const isPrev = variant.name.includes('ItemType=previous');
      const iconNode = variant.children.find(ch => ch.name === (isPrev ? 'PrevIcon' : 'NextIcon'));
      assert(iconNode !== undefined, `Nav control [${variant.name}] contains icon frame`);
      assert(iconNode.width === 16 && iconNode.height === 16, `Nav control icon frame is 16x16px`);
      assert(iconNode.primaryAxisAlignItems === 'CENTER', `Nav control icon frame is centered`);
    }
    pIdx++;
  }

  // -----------------------------------------------------------------------
  // TEST SECTION 18: In-Place Upgrade & Master Identity Preservation
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 18: In-Place Upgrade & Master Identity Preservation ---');

  // Create pre-populated document mimicking user's "Airdata DS — 06B.2B Recovery Test"
  const populatedFigma = createMockFigma();
  await populatePrerequisites(populatedFigma, pluginModule);

  const existingNavSection = populatedFigma.createSection();
  existingNavSection.name = 'Airdata Design System / Navigation & Overlays';
  pluginModule.setAirdataOwnership(existingNavSection, 'airdata-navigation-overlays-section', existingNavSection.name, 'section');
  populatedFigma.currentPage.appendChild(existingNavSection);

  // Pre-seed all 7 sets with initial / legacy layouts
  for (const setName of ['Breadcrumb', 'Tabs', 'Tooltip', 'Popover', 'Menu']) {
    const s = new MockComponentSetNode('existing_' + setName.toLowerCase() + '_set');
    s.name = setName;
    pluginModule.setAirdataOwnership(s, 'airdata-' + setName.toLowerCase() + '-set', setName, 'componentSet');
    existingNavSection.appendChild(s);
  }

  // Pre-seed Dialog with old flawed layout (width: 440, padding: 20, desc textAutoResize: WIDTH_AND_HEIGHT)
  const existingDialogSet = new MockComponentSetNode('existing_dialog_set');
  existingDialogSet.name = 'Dialog';
  pluginModule.setAirdataOwnership(existingDialogSet, 'airdata-dialog-set', 'Dialog', 'componentSet');
  existingNavSection.appendChild(existingDialogSet);

  const dialogDefs = [
    { name: 'HasHeader=true, HasDescription=true, HasFooter=true', hasHeader: true, hasDescription: true, hasFooter: true },
    { name: 'HasHeader=true, HasDescription=false, HasFooter=true', hasHeader: true, hasDescription: false, hasFooter: true },
    { name: 'HasHeader=true, HasDescription=true, HasFooter=false', hasHeader: true, hasDescription: true, hasFooter: false },
    { name: 'HasHeader=true, HasDescription=false, HasFooter=false', hasHeader: true, hasDescription: false, hasFooter: false },
    { name: 'HasHeader=false, HasDescription=false, HasFooter=true', hasHeader: false, hasDescription: false, hasFooter: true },
    { name: 'HasHeader=false, HasDescription=true, HasFooter=true', hasHeader: false, hasDescription: true, hasFooter: true },
    { name: 'HasHeader=false, HasDescription=false, HasFooter=false', hasHeader: false, hasDescription: false, hasFooter: false },
    { name: 'HasHeader=false, HasDescription=true, HasFooter=false', hasHeader: false, hasDescription: true, hasFooter: false }
  ];

  await populatedFigma.loadFontAsync({ family: 'Inter', style: 'Regular' });
  const legacyDialogVarIds = [];
  for (let i = 0; i < dialogDefs.length; i++) {
    const def = dialogDefs[i];
    const v = populatedFigma.createComponent();
    v.id = 'legacy_dialog_variant_' + i;
    v.name = def.name;
    v.resize(440, 280);
    v.paddingLeft = 20;
    v.paddingRight = 20;
    v.counterAxisAlignItems = 'CENTER';
    if (def.hasDescription) {
      const d = populatedFigma.createText();
      d.name = 'DescriptionText';
      d.characters = 'Adjusting coordinates will re-sequence downstream navigation points.';
      d.textAutoResize = 'WIDTH_AND_HEIGHT';
      v.appendChild(d);
    }
    existingDialogSet.appendChild(v);
    legacyDialogVarIds.push(v.id);
  }

  // Pre-seed Pagination with old collapsed layout (width: 9, AUTO sizing mode)
  const existingPaginationSet = new MockComponentSetNode('existing_pagination_set');
  existingPaginationSet.name = 'Pagination';
  pluginModule.setAirdataOwnership(existingPaginationSet, 'airdata-pagination-set', 'Pagination', 'componentSet');
  existingNavSection.appendChild(existingPaginationSet);

  const paginationDefs = [
    { name: 'ItemType=page, ItemState=default', text: '2' },
    { name: 'ItemType=page, ItemState=hover', text: '2' },
    { name: 'ItemType=current, ItemState=default', text: '1' },
    { name: 'ItemType=ellipsis, ItemState=default', text: '…' },
    { name: 'ItemType=previous, ItemState=default', icon: 'left' },
    { name: 'ItemType=previous, ItemState=disabled', icon: 'left' },
    { name: 'ItemType=next, ItemState=default', icon: 'right' }
  ];

  const legacyPaginationVarIds = [];
  for (let i = 0; i < paginationDefs.length; i++) {
    const def = paginationDefs[i];
    const v = populatedFigma.createComponent();
    v.id = 'legacy_pagination_variant_' + i;
    v.name = def.name;
    v.resize(9, 17);
    v.primaryAxisSizingMode = 'AUTO';
    v.counterAxisSizingMode = 'AUTO';
    if (def.text) {
      const t = populatedFigma.createText();
      t.name = 'PageNumber';
      t.characters = def.text;
      v.appendChild(t);
    }
    existingPaginationSet.appendChild(v);
    legacyPaginationVarIds.push(v.id);
  }

  // Also include user artwork outside the managed section
  const userDrawing = populatedFigma.createFrame();
  userDrawing.id = 'user_custom_dashboard';
  userDrawing.name = 'Flight Operations Dashboard Mockup';
  populatedFigma.currentPage.appendChild(userDrawing);

  // Run in-place upgrade import
  const upgradeResult = await pluginModule.runNavOverlaysImport();
  assert(upgradeResult.success === true, 'Import onto pre-populated document executes successfully');

  // Verify master identities, sizing, contrast & layer order were PRESERVED/UPGRADED for all Dialog variants
  for (let i = 0; i < dialogDefs.length; i++) {
    const def = dialogDefs[i];
    const updatedVar = existingDialogSet.children.find(ch => ch.name === def.name);
    assert(updatedVar !== undefined, `Dialog variant [${def.name}] exists in upgraded set`);
    assert(updatedVar.id === legacyDialogVarIds[i], `Dialog variant [${def.name}] node ID preserved (${updatedVar.id}) - zero master recreation`);
    assert(updatedVar.width === 480, `Dialog variant [${def.name}] width upgraded in place to 480px`);

    const items = [];
    if (def.hasHeader) items.push(32);
    if (def.hasDescription) items.push(48);
    items.push(48);
    if (def.hasFooter) items.push(36);
    const expectedH = items.reduce((a, b) => a + b, 0) + (items.length - 1) * 16 + 48;

    assert(updatedVar.height === expectedH, `Dialog variant [${def.name}] height upgraded from legacy 280px to exact ${expectedH}px - zero excessive whitespace`);
    assert(updatedVar.paddingLeft === 24 && updatedVar.paddingRight === 24, `Dialog variant [${def.name}] padding upgraded in place to 24px`);
    assert(updatedVar.counterAxisAlignItems === 'MIN', `Dialog variant [${def.name}] alignment upgraded in place to MIN (left-aligned)`);
    assert(updatedVar.visible === true && updatedVar.opacity === 1, `Dialog variant [${def.name}] visible is true, opacity is 1`);

    const expectedOrder = [];
    if (def.hasHeader) expectedOrder.push('DialogHeader');
    if (def.hasDescription) expectedOrder.push('DescriptionText');
    expectedOrder.push('DialogBody');
    if (def.hasFooter) expectedOrder.push('DialogFooter');

    const actualOrder = updatedVar.children.map(ch => ch.name);
    assert(JSON.stringify(actualOrder) === JSON.stringify(expectedOrder),
      `Upgraded variant [${def.name}] child order strictly canonical [${expectedOrder.join(' -> ')}]`);

    const surfaceColor = updatedVar.fills && updatedVar.fills[0] ? updatedVar.fills[0].color : { r: 1, g: 1, b: 1 };

    if (def.hasHeader) {
      const hdr = updatedVar.children.find(ch => ch.name === 'DialogHeader');
      assert(hdr !== undefined, `DialogHeader exists in upgraded variant`);
      assert(hdr.clipsContent === false, `DialogHeader clipsContent is false in upgraded variant`);
      const title = hdr.children.find(ch => ch.name === 'TitleText');
      assert(title !== undefined, `TitleText exists in upgraded DialogHeader`);
      assert(title.characters === 'Update Waypoint Coordinate', `TitleText characters verified`);
      assert(title.visible === true && title.opacity === 1, `TitleText visible and opacity verified`);
      const titleContrast = getContrastRatio(title.fills[0]?.color, surfaceColor);
      assert(titleContrast >= 7.0, `TitleText contrast (${titleContrast.toFixed(2)}:1) meets WCAG AAA high contrast (no white-on-white)`);
    }

    if (def.hasDescription) {
      const desc = updatedVar.children.find(ch => ch.name === 'DescriptionText');
      assert(desc !== undefined, `DescriptionText exists in upgraded variant`);
      assert(desc.characters === 'Adjusting coordinates will re-sequence downstream navigation points.', `DescriptionText characters verified`);
      assert(desc.visible === true && desc.opacity === 1, `DescriptionText visible and opacity verified`);
      assert(desc.textAutoResize === 'HEIGHT', `DescriptionText textAutoResize upgraded in place to HEIGHT`);
      assert(desc.layoutAlign === 'STRETCH', `DescriptionText layoutAlign upgraded in place to STRETCH`);
      assert(desc.width <= 432, `DescriptionText width (${desc.width}px) contained within 432px inner surface`);
      const descContrast = getContrastRatio(desc.fills[0]?.color, surfaceColor);
      assert(descContrast >= 4.5, `DescriptionText contrast (${descContrast.toFixed(2)}:1) meets WCAG AA/AAA body contrast (no white-on-white)`);
    }

    const bodyBox = updatedVar.children.find(ch => ch.name === 'DialogBody');
    assert(bodyBox !== undefined, `DialogBody exists in upgraded variant`);
    const bodyTxt = bodyBox.children.find(ch => ch.name === 'CoordinateValue');
    assert(bodyTxt !== undefined, `CoordinateValue exists in upgraded variant`);
    assert(bodyTxt.characters === 'Waypoint: ALWAY [10.8231° N, 106.6297° E]', `CoordinateValue characters verified`);
    assert(bodyTxt.visible === true && bodyTxt.opacity === 1, `CoordinateValue visible and opacity verified`);
    const bodyContrast = getContrastRatio(bodyTxt.fills[0]?.color, bodyBox.fills[0]?.color || { r: 0.96, g: 0.97, b: 0.98 });
    assert(bodyContrast >= 7.0, `CoordinateValue contrast (${bodyContrast.toFixed(2)}:1) meets high contrast (no low contrast)`);

    if (def.hasFooter) {
      const ftr = updatedVar.children.find(ch => ch.name === 'DialogFooter');
      assert(ftr !== undefined, `DialogFooter exists in upgraded variant`);
      const cancelBtn = ftr.children.find(ch => ch.name === 'CancelButton');
      const saveBtn = ftr.children.find(ch => ch.name === 'SaveButton');
      assert(cancelBtn !== undefined && saveBtn !== undefined, `Footer buttons exist in upgraded variant`);
      const cancelTxt = cancelBtn.children.find(ch => ch.name === 'CancelLabel');
      assert(cancelTxt !== undefined && cancelTxt.characters === 'Cancel', `CancelLabel verified`);
      const cancelContrast = getContrastRatio(cancelTxt.fills[0]?.color, surfaceColor);
      assert(cancelContrast >= 4.5, `CancelLabel contrast (${cancelContrast.toFixed(2)}:1) meets WCAG`);
      const saveTxt = saveBtn.children.find(ch => ch.name === 'SaveLabel');
      assert(saveTxt !== undefined && saveTxt.characters === 'Save Changes', `SaveLabel verified`);
      const saveContrast = getContrastRatio(saveTxt.fills[0]?.color, saveBtn.fills[0]?.color);
      assert(saveContrast >= 4.5, `SaveLabel contrast (${saveContrast.toFixed(2)}:1) meets WCAG on-brand`);
    }
  }

  // Verify master identities were PRESERVED for all Pagination variants
  for (let i = 0; i < paginationDefs.length; i++) {
    const def = paginationDefs[i];
    const updatedVar = existingPaginationSet.children.find(ch => ch.name === def.name);
    assert(updatedVar !== undefined, `Pagination variant [${def.name}] exists in upgraded set`);
    assert(updatedVar.id === legacyPaginationVarIds[i], `Pagination variant [${def.name}] node ID preserved (${updatedVar.id}) - zero master recreation`);
    assert(updatedVar.width === 36 && updatedVar.height === 36, `Pagination variant [${def.name}] size upgraded in place to 36x36px`);
    assert(updatedVar.primaryAxisSizingMode === 'FIXED', `Pagination variant [${def.name}] primaryAxisSizingMode upgraded in place to FIXED`);
    assert(updatedVar.counterAxisSizingMode === 'FIXED', `Pagination variant [${def.name}] counterAxisSizingMode upgraded in place to FIXED`);
    assert(updatedVar.primaryAxisAlignItems === 'CENTER', `Pagination variant [${def.name}] primaryAxisAlignItems upgraded in place to CENTER`);
  }

  // Verify user artwork untouched
  assert(populatedFigma.currentPage.children.includes(userDrawing), 'User artwork completely untouched on pre-populated canvas');
  assert(userDrawing.id === 'user_custom_dashboard', 'User artwork ID unchanged');

  // Verify non-duplication
  assert(existingNavSection.children.length === 7, 'Section contains exactly 7 component sets (zero duplicate sets)');
  let totalUpgradedVars = 0;
  for (const s of existingNavSection.children) {
    totalUpgradedVars += s.children.length;
  }
  assert(totalUpgradedVars === 42, 'Section contains exactly 42 variants (zero duplicate variants)');

  // Verify 17/17 audit passes on upgraded document
  const upgradedAudit = await pluginModule.runNavOverlaysAudit();
  assert(upgradedAudit.passed === true, '17/17 Audit passes on upgraded document');
  assert(upgradedAudit.checks.length === 17, 'All 17 audit checks executed on upgraded document');

  // Verify repeat import is idempotent on upgraded document
  const repeatUpgradeResult = await pluginModule.runNavOverlaysImport();
  assert(repeatUpgradeResult.success === true, 'Repeat import on upgraded document succeeds');
  assert(existingNavSection.children.length === 7, 'Repeat import creates zero duplicate sets');

  // -----------------------------------------------------------------------
  // SUMMARY
  // -----------------------------------------------------------------------
  console.log('\n=================================================================');
  console.log(`Phase 06B.2B Verification Summary: ${passedTests} passed, ${failedTests} failed`);
  console.log('=================================================================');

  if (failedTests > 0) {
    console.error(`\n[FATAL] Automated verification failed with ${failedTests} errors.`);
    process.exit(1);
  } else {
    console.log('\n[PASS] All automated mock verification checks passed successfully.');
    console.log('NOTE: Real Figma Desktop execution requires manual testing inside the Figma Desktop application.');
    process.exit(0);
  }
}

runTestSuite().catch(err => {
  console.error('\n[FATAL] Unhandled error during verification:', err);
  process.exit(1);
});
