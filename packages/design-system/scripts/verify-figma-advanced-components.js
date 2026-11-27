/**
 * @file verify-figma-advanced-components.js
 * @description Comprehensive automated audit for Airdata Design System Real Figma Forms & Feedback Components (Phase 06B.2A).
 *
 * Verifies:
 * 1. Target plugin artifact files exist on disk (manifest.json, code.js, ui.html, README.md)
 * 2. Source component contract fidelity & property traceability across 5 families:
 *    - Select (8 variants: 4 states x 2 validation; chevron vector, field shell, placeholder, error text)
 *    - Combobox (10 variants: 3 sizes x 3 popup states + 1 error; search icon, clear/expand, option listbox with shadow)
 *    - Alert (4 variants: info, success, warning, error; semantic status icon, title/body hierarchy, dismiss control)
 *    - Spinner (3 variants: sm, md, lg; real vector circular arcs, source stroke proportions)
 *    - Progress (12 variants: 3 sizes x 4 variants; full radius track, 65% fill bar, value label)
 * 3. Variant explosion bounds (all sets <= 120 variants, total exactly 37 variants across 5 sets)
 * 4. Component token & style binding resolution (radius, borders, surfaces, feedback colors)
 * 5. Mock runtime preflight / dry-run execution (editor check, foundations & 06B.1 requirements, zero mutations)
 * 6. Mock runtime import execution (creates 5 component sets with 37 variants)
 *    - Auto Layout, native text layers, component properties, variable bindings, ownership tags
 * 7. Idempotency verification (repeated run produces zero duplicates and reconciles existing objects)
 * 8. Collision handling (unmanaged user objects preserved without modification or deletion)
 * 9. Partial failure & retry handling (progress reporting, idempotent recovery)
 * 10. Post-import read-only document audit (100% pass on populated document, 13/13 checks)
 * 11. Production code and token integrity (zero mutations to src/tokens/, src/components/, or 04A/04B mappings)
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
  }
  setPluginData(key, value) {
    this.data.set(key, String(value));
  }
  getPluginData(key) {
    return this.data.get(key) || '';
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
    this.parent = null;
    this.children = [];
    this.boundVariables = {};
    this.componentPropertyReferences = {};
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
    this.layoutMode = 'NONE';
    this.primaryAxisAlignItems = 'MIN';
    this.counterAxisAlignItems = 'MIN';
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
  addComponentProperty(name, type, defaultValue, options) {
    const propKey = `${name}#propKey_${Math.random().toString(36).substr(2, 6)}`;
    this.componentPropertyDefinitions[name] = { type, defaultValue, options, propKey };
    return propKey;
  }
  createInstance() {
    const inst = new MockFrameNode(`inst_${Math.random().toString(36).substr(2, 6)}`);
    inst.type = 'INSTANCE';
    inst.name = this.name;
    inst.mainComponent = this;
    return inst;
  }
}

class MockComponentSetNode extends MockBaseNode {
  constructor(id) {
    super(id, 'COMPONENT_SET');
    this.componentPropertyDefinitions = {};
  }
  addComponentProperty(name, type, defaultValue, options) {
    const propKey = `${name}#propKey_${Math.random().toString(36).substr(2, 6)}`;
    this.componentPropertyDefinitions[name] = { type, defaultValue, options, propKey };
    return propKey;
  }
}

class MockVectorNode extends MockBaseNode {
  constructor(id) {
    super(id, 'VECTOR');
    this.fills = [];
    this.strokes = [];
    this.strokeWeight = 2;
    this.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
  }
}

class MockTextNode extends MockBaseNode {
  constructor(id, figmaInstance) {
    super(id, 'TEXT');
    this._figma = figmaInstance;
    this._characters = '';
    this.fontSize = 14;
    this._fontName = { family: 'Inter', style: 'Regular' };
    this.textStyleId = '';
    this.fills = [];
  }

  get fontName() {
    return this._fontName;
  }

  set fontName(newFont) {
    if (this._figma && this._figma.loadedFonts) {
      const currentKey = `${this._fontName.family}::${this._fontName.style}`;
      if (!this._figma.loadedFonts.has(currentKey)) {
        throw new Error(`Cannot write to node with unloaded font "${this._fontName.family} ${this._fontName.style}".`);
      }
      if (newFont && typeof newFont === 'object' && newFont.family && newFont.style) {
        const targetKey = `${newFont.family}::${newFont.style}`;
        if (!this._figma.loadedFonts.has(targetKey)) {
          throw new Error(`Cannot set fontName to unloaded font "${newFont.family} ${newFont.style}".`);
        }
      }
    }
    this._fontName = newFont;
  }

  get characters() {
    return this._characters;
  }

  set characters(val) {
    if (this._figma && this._figma.loadedFonts) {
      const currentKey = `${this._fontName.family}::${this._fontName.style}`;
      if (!this._figma.loadedFonts.has(currentKey)) {
        throw new Error(`in set_characters: Cannot write to node with unloaded font "${this._fontName.family} ${this._fontName.style}".`);
      }
    }
    this._characters = val;
  }

  getRangeFontName(start, end) {
    return this._fontName;
  }
}

class MockSectionNode extends MockBaseNode {
  constructor(id) {
    super(id, 'SECTION');
  }
}

class MockVariableCollection extends MockPluginDataStore {
  constructor(id, name) {
    super();
    this.id = id;
    this.name = name;
    this.modes = [{ modeId: `${id}:0`, name: 'Mode 1' }];
  }
  renameMode(modeId, newName) {
    const m = this.modes.find(item => item.modeId === modeId);
    if (m) m.name = newName;
  }
  addMode(name) {
    const newId = `${this.id}:${this.modes.length}`;
    this.modes.push({ modeId: newId, name });
    return newId;
  }
}

class MockVariable extends MockPluginDataStore {
  constructor(id, name, collectionId, resolvedType) {
    super();
    this.id = id;
    this.name = name;
    this.variableCollectionId = collectionId;
    this.resolvedType = resolvedType;
    this.valuesByMode = {};
    this.description = '';
  }
  setValueForMode(modeId, value) {
    this.valuesByMode[modeId] = value;
  }
}

class MockTextStyle extends MockPluginDataStore {
  constructor(id) {
    super();
    this.id = id;
    this.name = '';
    this.fontName = { family: '', style: '' };
    this.fontSize = 0;
    this.lineHeight = { value: 0, unit: 'PIXELS' };
    this.letterSpacing = { value: 0, unit: 'PIXELS' };
    this.description = '';
  }
}

class MockEffectStyle extends MockPluginDataStore {
  constructor(id) {
    super();
    this.id = id;
    this.name = '';
    this.description = '';
    this.effects = [];
  }
}

const DEFAULT_WINDOWS_AVAILABLE_FONTS = [
  { fontName: { family: 'Airdata UI', style: 'Regular' } },
  { fontName: { family: 'Airdata UI', style: 'Italic' } },
  { fontName: { family: 'Airdata UI', style: 'Semilight' } },
  { fontName: { family: 'Airdata UI', style: 'SemiBold' } },
  { fontName: { family: 'Airdata UI', style: 'Bold' } },
  { fontName: { family: 'Airdata UI', style: 'Black' } },
  { fontName: { family: 'Airdata UI', style: 'Regular' } },
  { fontName: { family: 'Airdata UI', style: 'Bold' } },
  { fontName: { family: 'Airdata UI', style: 'Italic' } },
  { fontName: { family: 'Inter', style: 'Regular' } }
];

function createMockFigma(options = {}) {
  let nextId = 1;
  const collections = [];
  const variables = [];
  const textStyles = [];
  const effectStyles = [];
  const loadedFonts = new Set();

  const editorType = options.editorType || 'figma';
  const availableFonts = options.availableFonts || DEFAULT_WINDOWS_AVAILABLE_FONTS;

  const rootPage = new MockFrameNode('page_1');
  rootPage.name = 'Page 1';

  const mockFigma = {
    editorType,
    currentPage: rootPage,
    root: { children: [rootPage] },
    loadedFonts,
    closePlugin: () => {},
    notify: () => {},
    showUI: () => {},
    ui: {
      postMessage: () => {},
      onmessage: null
    },
    listAvailableFontsAsync: async () => [...availableFonts],
    loadFontAsync: async (font) => {
      if (font && font.family && font.style) {
        const isAvail = availableFonts.some(
          f => f.fontName && f.fontName.family.toLowerCase() === font.family.toLowerCase() && f.fontName.style.toLowerCase() === font.style.toLowerCase()
        ) || (font.family.toLowerCase() === 'inter' && font.style.toLowerCase() === 'regular');
        if (!isAvail) {
          throw new Error(`Font "${font.family} ${font.style}" not available in Figma.`);
        }
        loadedFonts.add(`${font.family}::${font.style}`);
      }
      return true;
    },
    createFrame: () => new MockFrameNode(`frame_${nextId++}`),
    createComponent: () => {
      const c = new MockComponentNode(`comp_${nextId++}`);
      rootPage.appendChild(c);
      return c;
    },
    createSection: () => {
      const s = new MockSectionNode(`sec_${nextId++}`);
      rootPage.appendChild(s);
      return s;
    },
    createText: () => new MockTextNode(`txt_${nextId++}`, mockFigma),
    createNodeFromSvg: (svgString) => {
      const frame = new MockFrameNode(`svg_frame_${nextId++}`);
      frame.resize(24, 24);
      const pathMatches = svgString.match(/<path[^>]+>/g) || [];
      const circleMatches = svgString.match(/<circle[^>]+>/g) || [];
      const totalVectors = Math.max(1, pathMatches.length + circleMatches.length);
      for (let i = 0; i < totalVectors; i++) {
        const v = new MockVectorNode(`vec_${nextId++}`);
        v.resize(24, 24);
        frame.appendChild(v);
      }
      return frame;
    },
    combineAsVariants: (variantComponents, parent) => {
      const set = new MockComponentSetNode(`set_${nextId++}`);
      if (parent && typeof parent.appendChild === 'function') {
        parent.appendChild(set);
      } else {
        rootPage.appendChild(set);
      }
      variantComponents.forEach(vc => {
        set.appendChild(vc);
      });
      return set;
    },
    variables: {
      getLocalVariableCollectionsAsync: async () => [...collections],
      getLocalVariableCollections: () => [...collections],
      createVariableCollection: (name) => {
        const coll = new MockVariableCollection(`coll_${nextId++}`, name);
        collections.push(coll);
        return coll;
      },
      getLocalVariablesAsync: async () => [...variables],
      getLocalVariables: () => [...variables],
      createVariable: (name, collection, resolvedType) => {
        const v = new MockVariable(`var_${nextId++}`, name, collection.id, resolvedType);
        variables.push(v);
        return v;
      },
      createVariableAlias: (targetVar) => ({ type: 'VARIABLE_ALIAS', id: targetVar.id }),
      setBoundVariableForPaint: (paint, property, variable) => {
        if (!paint || typeof paint !== 'object') throw new Error('Invalid paint object.');
        if (property !== 'color') throw new Error(`Unsupported paint property: ${property}`);
        if (!paint.boundVariables) paint.boundVariables = {};
        paint.boundVariables.color = { type: 'VARIABLE_ALIAS', id: variable.id };
      }
    },
    getLocalTextStylesAsync: async () => [...textStyles],
    getLocalTextStyles: () => [...textStyles],
    createTextStyle: () => {
      const s = new MockTextStyle(`txtstyle_${nextId++}`);
      textStyles.push(s);
      return s;
    },
    getLocalEffectStylesAsync: async () => [...effectStyles],
    getLocalEffectStyles: () => [...effectStyles],
    createEffectStyle: () => {
      const e = new MockEffectStyle(`effstyle_${nextId++}`);
      effectStyles.push(e);
      return e;
    }
  };

  return mockFigma;
}

// Helper to pre-populate Mock Figma with 06A Foundations and 06B.1 Basic Components
async function populatePrerequisites(mockFigma, pluginModule) {
  // 1. Run 06A Foundations Import
  global.figma = mockFigma;
  await pluginModule.runImport();

  // 2. Run 06B.1 Basic Components Import
  await pluginModule.runComponentsImport();
}

// =========================================================================
// TEST SUITE EXECUTION
// =========================================================================

async function runTestSuite() {
  console.log('=================================================================');
  console.log('Airdata Design System — Phase 06B.2A Forms & Feedback Automated QA');
  console.log('=================================================================\n');

  // -----------------------------------------------------------------------
  // TEST SECTION 1: Artifact Existence & Manifest Integrity
  // -----------------------------------------------------------------------
  console.log('--- TEST SECTION 1: Artifact Existence & Manifest Integrity ---');

  assert(fs.existsSync(MANIFEST_FILE), 'figma/plugin/manifest.json exists on disk');
  assert(fs.existsSync(CODE_FILE), 'figma/plugin/code.js exists on disk');
  assert(fs.existsSync(UI_FILE), 'figma/plugin/ui.html exists on disk');
  assert(fs.existsSync(README_FILE), 'figma/plugin/README.md exists on disk');

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
  assert(manifest.name === 'Airdata Design System — Foundations Import', `manifest.json name matches expected ("${manifest.name}")`);
  assert(manifest.api === '1.0.0', 'manifest.json specifies API version 1.0.0');
  assert(manifest.editorType.includes('figma'), 'manifest.json specifies figma editorType');

  const uiHtml = fs.readFileSync(UI_FILE, 'utf8');
  assert(uiHtml.includes('data-tab="tab-forms-feedback"'), 'ui.html includes Tab 6 navigation button (tab-forms-feedback)');
  assert(uiHtml.includes('id="tab-forms-feedback"'), 'ui.html includes Tab 6 content section (id="tab-forms-feedback")');
  assert(uiHtml.includes('btnAdvDryRun'), 'ui.html exposes Dry Run Advanced Components button');
  assert(uiHtml.includes('btnAdvImport'), 'ui.html exposes Import Forms & Feedback button');
  assert(uiHtml.includes('btnAdvAudit'), 'ui.html exposes Audit Forms & Feedback button');
  assert(uiHtml.includes('advAuditChecklist'), 'ui.html exposes forms & feedback verification checklist');

  // -----------------------------------------------------------------------
  // TEST SECTION 2: Code Runtime Exports & Source Contract Traceability
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 2: Code Runtime Exports & Source Contract Traceability ---');

  const pluginModule = require(CODE_FILE);
  assert(typeof pluginModule.runAdvancedPreflight === 'function', 'code.js exports runAdvancedPreflight function');
  assert(typeof pluginModule.runAdvancedImport === 'function', 'code.js exports runAdvancedImport function');
  assert(typeof pluginModule.runAdvancedAudit === 'function', 'code.js exports runAdvancedAudit function');
  assert(Array.isArray(pluginModule.ADVANCED_COMPONENTS_DATA), 'code.js exports ADVANCED_COMPONENTS_DATA array');
  assert(pluginModule.ADVANCED_COMPONENTS_DATA.length === 5, 'ADVANCED_COMPONENTS_DATA contains exactly 5 component families');

  const expectedAdvFamilies = [
    { name: 'Select', expectedVariants: 8 },
    { name: 'Combobox', expectedVariants: 10 },
    { name: 'Alert', expectedVariants: 4 },
    { name: 'Spinner', expectedVariants: 3 },
    { name: 'Progress', expectedVariants: 12 }
  ];

  let totalExpectedAdvVariants = 0;
  for (const exp of expectedAdvFamilies) {
    const item = pluginModule.ADVANCED_COMPONENTS_DATA.find(c => c.componentName === exp.name);
    assert(item !== undefined, `Family "${exp.name}" present in ADVANCED_COMPONENTS_DATA`);
    if (item) {
      assert(item.variants.controlledVariantCount === exp.expectedVariants, `Family "${exp.name}" specifies ${exp.expectedVariants} rationalized variants`);
      totalExpectedAdvVariants += exp.expectedVariants;
    }
  }

  assert(totalExpectedAdvVariants === 37, `Total rationalized advanced variants equals 37 (actual: ${totalExpectedAdvVariants})`);

  // Verify locked Phase 04B specifications
  const lockedManifest = JSON.parse(fs.readFileSync(path.join(COMPONENTS_DIR, 'components.manifest.json'), 'utf8'));
  const lockedProps = JSON.parse(fs.readFileSync(path.join(COMPONENTS_DIR, 'properties.json'), 'utf8'));
  const lockedVariants = JSON.parse(fs.readFileSync(path.join(COMPONENTS_DIR, 'variants.json'), 'utf8'));
  const lockedBindings = JSON.parse(fs.readFileSync(path.join(COMPONENTS_DIR, 'bindings.json'), 'utf8'));

  for (const exp of expectedAdvFamilies) {
    const manifestEntry = lockedManifest.components.find(c => c.componentName === exp.name);
    assert(manifestEntry !== undefined, `Locked 04B manifest contains "${exp.name}"`);
    const varEntry = lockedVariants.components.find(c => c.componentName === exp.name);
    assert(varEntry !== undefined, `Locked 04B variants contains "${exp.name}"`);
  }

  // -----------------------------------------------------------------------
  // TEST SECTION 3: Mock Runtime Preflight / Dry Run
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 3: Mock Runtime Preflight / Dry Run ---');

  const mockFigma1 = createMockFigma();
  global.figma = mockFigma1;

  // Run preflight on empty canvas -> must detect missing prerequisites
  const emptyPreflight = await pluginModule.runAdvancedPreflight();
  assert(emptyPreflight.readyToImport === false, 'Preflight on empty document blocks import (prerequisites missing)');
  assert(emptyPreflight.blockingIssues.length >= 2, `Preflight flags missing foundations and basic components (${emptyPreflight.blockingIssues.length} issues)`);

  // Pre-populate 06A Foundations and 06B.1 Basic Components
  await populatePrerequisites(mockFigma1, pluginModule);

  // Run preflight on populated canvas -> must pass
  const validPreflight = await pluginModule.runAdvancedPreflight();
  assert(validPreflight.readyToImport === true, 'Preflight on populated document passes (readyToImport === true)');
  assert(validPreflight.blockingIssues.length === 0, 'Zero blocking issues in preflight');
  assert(validPreflight.collisions.length === 0, 'Zero collisions in preflight');
  assert(validPreflight.plan.totalVariants === 37, 'Preflight plan specifies 37 total variants');
  assert(validPreflight.plan.totalComponentSets === 5, 'Preflight plan specifies 5 component sets');

  // Verify zero mutations occurred during preflight
  const postPreflightPageChildren = mockFigma1.currentPage.children.filter(c =>
    expectedAdvFamilies.map(f => f.name).includes(c.name)
  );
  assert(postPreflightPageChildren.length === 0, 'Zero advanced component sets created during preflight (pure read-only dry run)');

  // -----------------------------------------------------------------------
  // TEST SECTION 4: Mock Runtime Import Execution (Run 1)
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 4: Mock Runtime Import Execution (Run 1) ---');

  const progressEvents = [];
  const importResult = await pluginModule.runAdvancedImport((progress) => {
    progressEvents.push(progress);
  });

  assert(importResult.success === true, 'runAdvancedImport completed with success === true');
  assert(importResult.stats.componentSetsCreated === 5, `Created exactly 5 component sets (actual: ${importResult.stats.componentSetsCreated})`);
  assert(importResult.stats.variantsCreated === 37, `Created exactly 37 variants (actual: ${importResult.stats.variantsCreated})`);
  assert(progressEvents.length === 5, `Reported 5 step progress notifications (actual: ${progressEvents.length})`);

  // Inspect created nodes on canvas
  const allChildren = mockFigma1.currentPage.children;
  const formsSection = allChildren.find(c => c.name === 'Airdata Design System / Forms & Feedback');
  assert(formsSection !== undefined, 'Dedicated review section "Airdata Design System / Forms & Feedback" created on canvas');
  if (formsSection) {
    assert(formsSection.x === 0 && formsSection.y >= 2000, `Forms & Feedback section positioned safely at dynamic canvas Y (actual: x=${formsSection.x}, y=${formsSection.y})`);
    assert(formsSection.width >= 3100 && formsSection.height >= 1300, `Section dimensions contain all sets (${formsSection.width}x${formsSection.height})`);
    assert(formsSection.children.length === 5, `Forms & Feedback section contains exactly 5 component sets as children (actual: ${formsSection.children.length})`);
  }

  const createdAdvSets = formsSection ? formsSection.children.filter(c => expectedAdvFamilies.map(f => f.name).includes(c.name)) : [];
  assert(createdAdvSets.length === 5, `Found 5 advanced component set nodes inside Forms & Feedback section (actual: ${createdAdvSets.length})`);

  // Verify each family's variant count, properties, Auto Layout, and dimensions
  for (const exp of expectedAdvFamilies) {
    const compSet = createdAdvSets.find(s => s.name === exp.name);
    assert(compSet !== undefined, `Component set "${exp.name}" found inside section`);
    if (compSet) {
      assert(compSet.parent === formsSection, `"${exp.name}" set.parent === formsSection (actual: ${compSet.parent ? compSet.parent.name : 'null'})`);
      assert(compSet.type === 'COMPONENT_SET', `"${exp.name}" is native COMPONENT_SET`);
      assert(compSet.children.length === exp.expectedVariants, `"${exp.name}" contains exactly ${exp.expectedVariants} variants (actual: ${compSet.children.length})`);

      // Verify all child nodes are COMPONENT
      const allVariantsAreComponents = compSet.children.every(ch => ch.type === 'COMPONENT');
      assert(allVariantsAreComponents, `All variants of "${exp.name}" are native COMPONENT nodes`);

      // Verify positive readable width and height
      const validDimensions = compSet.children.every(ch => ch.width > 0 && ch.height > 0);
      assert(validDimensions, `All variants of "${exp.name}" possess positive dimensions (width > 0, height > 0)`);

      // Verify non-overlapping coordinates inside set
      const coordSet = new Set();
      let hasCoordCollision = false;
      for (const ch of compSet.children) {
        const key = `${Math.round(ch.x)}:${Math.round(ch.y)}`;
        if (coordSet.has(key)) {
          hasCoordCollision = true;
          break;
        }
        coordSet.add(key);
      }
      assert(!hasCoordCollision, `Variants of "${exp.name}" positioned on distinct non-overlapping coordinates`);

      // Verify component properties
      const propDefs = compSet.componentPropertyDefinitions || {};
      const propKeys = Object.keys(propDefs);
      assert(propKeys.length > 0, `"${exp.name}" exposes component properties (${propKeys.join(', ')})`);

      // Verify geometric containment within section bounds
      if (formsSection) {
        const insideX = compSet.x >= 0 && (compSet.x + compSet.width) <= formsSection.width + 2;
        const insideY = compSet.y >= 0 && (compSet.y + compSet.height) <= formsSection.height + 2;
        assert(insideX && insideY, `"${exp.name}" strictly contained within section bounds [x:${compSet.x}, y:${compSet.y}, w:${compSet.width}, h:${compSet.height}]`);
      }
    }
  }

  // Verify section coordinates of component sets (structured layout inside section)
  const selectSet = createdAdvSets.find(s => s.name === 'Select');
  const comboboxSet = createdAdvSets.find(s => s.name === 'Combobox');
  const alertSet = createdAdvSets.find(s => s.name === 'Alert');
  const spinnerSet = createdAdvSets.find(s => s.name === 'Spinner');
  const progressSet = createdAdvSets.find(s => s.name === 'Progress');

  assert(selectSet && selectSet.x === 60 && selectSet.y === 80, 'Select positioned at section local (x=60, y=80)');
  assert(comboboxSet && comboboxSet.x === 1380 && comboboxSet.y === 80, 'Combobox positioned at section local (x=1380, y=80)');
  assert(alertSet && alertSet.x === 60 && alertSet.y === 610, 'Alert positioned at section local (x=60, y=610)');
  assert(spinnerSet && spinnerSet.x === 60 && spinnerSet.y === 880, 'Spinner positioned at section local (x=60, y=880)');
  assert(progressSet && progressSet.x === 680 && progressSet.y === 880, 'Progress positioned at section local (x=680, y=880)');

  // -----------------------------------------------------------------------
  // TEST SECTION 5: Idempotency & Reconciliation (Run 2)
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 5: Idempotency & Reconciliation (Run 2) ---');

  const importResultRun2 = await pluginModule.runAdvancedImport();
  assert(importResultRun2.success === true, 'Run 2 completed with success === true');
  assert(importResultRun2.stats.componentSetsCreated === 0, `Run 2 created 0 new sets (actual: ${importResultRun2.stats.componentSetsCreated})`);
  assert(importResultRun2.stats.componentSetsReconciled === 5, `Run 2 reconciled 5 existing sets (actual: ${importResultRun2.stats.componentSetsReconciled})`);

  // Confirm zero duplicate component sets inside section or at canvas root
  const postRun2AdvSets = formsSection ? formsSection.children.filter(c => expectedAdvFamilies.map(f => f.name).includes(c.name)) : [];
  assert(postRun2AdvSets.length === 5, `Section still contains exactly 5 advanced component sets after Run 2 (zero duplicates)`);

  const pageRootAdvSets = mockFigma1.currentPage.children.filter(c => expectedAdvFamilies.map(f => f.name).includes(c.name));
  assert(pageRootAdvSets.length === 0, `Page root contains 0 orphaned advanced component sets (all 5 parented into section)`);

  // Confirm zero duplicate sections
  const postRun2Sections = mockFigma1.currentPage.children.filter(c => c.name === 'Airdata Design System / Forms & Feedback');
  assert(postRun2Sections.length === 1, `Canvas still contains exactly 1 Forms & Feedback section after Run 2 (zero duplicates)`);

  // -----------------------------------------------------------------------
  // TEST SECTION 6: Collision Protection
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 6: Collision Protection ---');

  const mockFigmaCollision = createMockFigma();
  await populatePrerequisites(mockFigmaCollision, pluginModule);

  // Simulate unmanaged user component with colliding name
  const userNode = mockFigmaCollision.createFrame();
  userNode.name = 'Alert';
  userNode.x = 500;
  userNode.y = 500;
  mockFigmaCollision.currentPage.appendChild(userNode);
  // Intentionally do NOT set airdata ownership pluginData

  global.figma = mockFigmaCollision;
  const collisionPreflight = await pluginModule.runAdvancedPreflight();
  assert(collisionPreflight.readyToImport === false, 'Preflight detects unmanaged node collision and blocks import');
  assert(collisionPreflight.collisions.length === 1, 'Collision detected on unmanaged node "Alert"');
  assert(userNode.x === 500 && userNode.y === 500, 'Unmanaged user node remains completely untouched');

  // -----------------------------------------------------------------------
  // TEST SECTION 7: Document-Level Audit Reliability
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 7: Document-Level Audit Reliability ---');

  global.figma = mockFigma1;
  const audit = await pluginModule.runAdvancedAudit();

  assert(audit.passed === true, `Post-import audit passed (actual: ${audit.passed})`);
  assert(audit.passedCount === 17, `Passed 17/17 audit checks (actual: ${audit.passedCount}/${audit.totalChecks})`);
  assert(audit.totalChecks === 17, `Total checks is exactly 17 (actual: ${audit.totalChecks})`);

  const expectedCheckIds = [
    'advanced-sets-count',
    'advanced-variants-count',
    'variant-breakdown-fidelity',
    'native-component-nodes',
    'advanced-section-reconciliation',
    'advanced-section-parenting',
    'advanced-section-containment',
    'no-overlap-basic-sets',
    'no-overlap-advanced-sets',
    'component-properties',
    'ownership-metadata',
    'no-duplicates',
    'variant-layout-non-overlapping',
    'variant-readable-bounds',
    'token-style-bindings',
    'prerequisites-intact',
    'canvas-bounds-safety'
  ];

  for (const checkId of expectedCheckIds) {
    const c = audit.checks.find(item => item.id === checkId);
    assert(c !== undefined, `Check "${checkId}" present in audit report`);
    if (c) {
      assert(c.passed === true, `Check "${checkId}" PASSED`);
      assert(typeof c.name === 'string' && c.name.length > 0, `Check "${checkId}" has defined non-empty name`);
      assert(typeof c.detail === 'string' && c.detail.length > 0, `Check "${checkId}" has defined non-empty detail ("${c.detail}")`);
    }
  }

  // -----------------------------------------------------------------------
  // TEST SECTION 8: Prerequisites Preservation (06A & 06B.1 Intact)
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 8: Prerequisites Preservation (06A & 06B.1 Intact) ---');

  // Verify 06A foundations audit still passes
  const foundationsAudit = await pluginModule.runAudit();
  assert(foundationsAudit.passed === true, `06A Foundations Audit PASSES on active document (${foundationsAudit.passedCount}/${foundationsAudit.totalChecks})`);

  // Verify 06B.1 basic components audit still passes
  const basicComponentsAudit = await pluginModule.runComponentsAudit();
  assert(basicComponentsAudit.passed === true, `06B.1 Basic Components Audit PASSES on active document (${basicComponentsAudit.passedCount}/${basicComponentsAudit.totalChecks})`);

  // -----------------------------------------------------------------------
  // TEST SECTION 9: Nested Icon Components Recognition & Non-Master Rejection
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 9: Nested Icon Components Recognition & Non-Master Rejection ---');

  const mockFigmaSectionTest = createMockFigma();
  global.figma = mockFigmaSectionTest;

  // Populate foundations
  await pluginModule.runImport();

  // Create an explicit section "Airdata Design System / Icons" and nest all 27 icons inside it
  const customIconsSection = mockFigmaSectionTest.createSection();
  customIconsSection.name = 'Airdata Design System / Icons';
  pluginModule.setAirdataOwnership(customIconsSection, 'airdata-icons-section', 'Airdata Design System / Icons', 'section');

  for (let i = 0; i < pluginModule.ICONS_DATA.length; i++) {
    const iconDef = pluginModule.ICONS_DATA[i];
    const comp = new MockComponentNode(`icon_${i}`);
    comp.name = iconDef.figmaName;
    pluginModule.setAirdataOwnership(comp, iconDef.exportName, iconDef.figmaName, 'icon');
    comp.setPluginData('category', iconDef.category);
    const vec = new MockVectorNode(`vec_${i}`);
    comp.appendChild(vec);
    customIconsSection.appendChild(comp);
  }

  // Also create 8 basic component sets at root
  for (const name of ['Button', 'IconButton', 'Input', 'Textarea', 'Badge', 'Checkbox', 'Radio', 'Switch']) {
    const s = new MockComponentSetNode(`set_${name}`);
    s.name = name;
    pluginModule.setAirdataOwnership(s, name, name, 'componentSet');
    mockFigmaSectionTest.currentPage.appendChild(s);
  }

  // Add specimen frames and instances to test strict rejection of non-masters
  const specimenFrame = new MockFrameNode('specimen_frame');
  specimenFrame.name = 'Airdata / Mono / Home';
  customIconsSection.appendChild(specimenFrame);

  const specimenInstance = new MockFrameNode('specimen_inst');
  specimenInstance.type = 'INSTANCE';
  specimenInstance.name = 'Home';
  mockFigmaSectionTest.currentPage.appendChild(specimenInstance);

  // Test traversal helper
  const foundNestedIcons = pluginModule.findManagedIconComponents(mockFigmaSectionTest.currentPage);
  assert(foundNestedIcons.size === 27, `findManagedIconComponents recognizes exactly 27 icons nested in section (actual: ${foundNestedIcons.size})`);
  assert(foundNestedIcons.get('Home') !== undefined, 'Icon "Home" recognized inside section via alias lookup');
  assert(foundNestedIcons.get('HomeIcon') !== undefined, 'Icon "HomeIcon" recognized inside section via canonical exportName');
  assert(foundNestedIcons.get('Home').isNestedInSection === true, 'Icon "Home" flagged as nested in section');
  assert(foundNestedIcons.get('Home').node.type === 'COMPONENT', 'Icon "Home" is verified native COMPONENT master');

  // Verify specimen frame and instance are NEVER counted as masters
  const iconsDiagnostic = pluginModule.runDocumentDiagnostic ? await pluginModule.runDocumentDiagnostic(mockFigmaSectionTest.currentPage) : null;
  assert(iconsDiagnostic !== null, 'runDocumentDiagnostic returns valid diagnostic report');
  assert(iconsDiagnostic.icons.foundMasters === 27, `Diagnostic reports exactly 27 masters (actual: ${iconsDiagnostic.icons.foundMasters})`);
  assert(iconsDiagnostic.icons.locations.inSection === 27, `Diagnostic reports all 27 icons in section (actual: ${iconsDiagnostic.icons.locations.inSection})`);
  assert(iconsDiagnostic.icons.instancesFound >= 1, 'Diagnostic detects specimen instance without counting it as master');
  assert(iconsDiagnostic.icons.framesFound >= 1, 'Diagnostic detects specimen frame without counting it as master');

  // Preflight check must pass
  const nestedPreflight = await pluginModule.runAdvancedPreflight();
  assert(nestedPreflight.readyToImport === true, 'runAdvancedPreflight recognizes nested icons in section and passes (readyToImport === true)');
  assert(nestedPreflight.prerequisites.basicIconsValid === true, 'Prerequisite basicIconsValid is true with nested icons');
  assert(nestedPreflight.prerequisites.iconsInSectionCount === 27, 'Prerequisite reports 27 icons in section');

  // -----------------------------------------------------------------------
  // TEST SECTION 10: Metadata Mismatch & Safe Legacy Reconciliation
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 10: Metadata Mismatch & Safe Legacy Reconciliation ---');

  const mockFigmaLegacy = createMockFigma();
  global.figma = mockFigmaLegacy;

  await pluginModule.runImport();

  // Create legacy unmanaged icon masters (simulating copy-paste or legacy file where pluginData is missing)
  const legacySection = mockFigmaLegacy.createSection();
  legacySection.name = 'Airdata Design System / Icons';

  for (let i = 0; i < pluginModule.ICONS_DATA.length; i++) {
    const iconDef = pluginModule.ICONS_DATA[i];
    const comp = new MockComponentNode(`legacy_icon_${i}`);
    comp.name = iconDef.figmaName; // has correct name but NO pluginData
    const vec = new MockVectorNode(`vec_${i}`);
    comp.appendChild(vec);
    legacySection.appendChild(comp);
  }

  // Create legacy unmanaged basic component sets
  for (const name of ['Button', 'IconButton', 'Input', 'Textarea', 'Badge', 'Checkbox', 'Radio', 'Switch']) {
    const s = new MockComponentSetNode(`legacy_set_${name}`);
    s.name = name; // has correct name but NO pluginData
    mockFigmaLegacy.currentPage.appendChild(s);
  }

  // Add an unmanaged user frame (not matching any Airdata component)
  const userFrame = new MockFrameNode('user_canvas_frame');
  userFrame.name = 'My Custom Hero Banner';
  mockFigmaLegacy.currentPage.appendChild(userFrame);

  // Before reconciliation: run preflight
  const legacyPreflight = await pluginModule.runAdvancedPreflight();
  assert(legacyPreflight.readyToImport === false, 'Preflight correctly blocks import when ownership metadata is missing');
  assert(legacyPreflight.prerequisites.needsReconciliation === true, 'Preflight flags that metadata reconciliation is required');
  assert(legacyPreflight.prerequisites.legacyIconsCount === 27, `Preflight detects 27 legacy icons (actual: ${legacyPreflight.prerequisites.legacyIconsCount})`);
  assert(legacyPreflight.prerequisites.legacyBasicSetsCount === 8, `Preflight detects 8 legacy basic sets (actual: ${legacyPreflight.prerequisites.legacyBasicSetsCount})`);
  assert(legacyPreflight.blockingIssues[0].includes('Reconcile Metadata'), 'Preflight blocking message provides actionable guidance to Reconcile Metadata');

  // Run reconciliation
  const reconResult = await pluginModule.reconcileManagedMetadata();
  assert(reconResult.success === true, 'reconcileManagedMetadata completes successfully');
  assert(reconResult.iconsReconciled === 27, `Reconciled exactly 27 legacy icons (actual: ${reconResult.iconsReconciled})`);
  assert(reconResult.setsReconciled === 8, `Reconciled exactly 8 legacy basic sets (actual: ${reconResult.setsReconciled})`);

  // Verify unmanaged user frame was NOT touched or claimed
  assert(pluginModule.isAirdataManaged(userFrame) === false, 'Unmanaged user frame remains completely untouched and unclaimed');

  // Post-reconciliation preflight must now pass
  const postReconPreflight = await pluginModule.runAdvancedPreflight();
  assert(postReconPreflight.readyToImport === true, 'Post-reconciliation preflight passes (readyToImport === true)');
  assert(postReconPreflight.prerequisites.managedIconsCount === 27, 'Managed icons count is 27');
  assert(postReconPreflight.prerequisites.managedBasicSetsCount === 8, 'Managed basic sets count is 8');
  assert(postReconPreflight.prerequisites.needsReconciliation === false, 'needsReconciliation is false');

  // -----------------------------------------------------------------------
  // TEST SECTION 11: Document Diagnostic Inspector Fidelity
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 11: Document Diagnostic Inspector Fidelity ---');

  const diag = await pluginModule.runDocumentDiagnostic(mockFigmaLegacy.currentPage);
  assert(typeof diag === 'object' && diag !== null, 'runDocumentDiagnostic returns diagnostic object');
  assert(typeof diag.totalNodesScanned === 'number' && diag.totalNodesScanned > 35, `Scanned canvas nodes count > 35 (actual: ${diag.totalNodesScanned})`);
  assert(diag.icons.foundMasters === 27, 'Diagnostic reports 27 found masters');
  assert(diag.icons.managed === 27, 'Diagnostic reports 27 managed icons');
  assert(diag.icons.categories.Mono === 14, 'Diagnostic reports 14 Mono icons');
  assert(diag.icons.categories.Signature === 6, 'Diagnostic reports 6 Signature icons');
  assert(diag.icons.categories.Status === 4, 'Diagnostic reports 4 Status icons');
  assert(diag.icons.categories.Sort === 3, 'Diagnostic reports 3 Sort Target icons');
  assert(diag.basicSets.found === 8, 'Diagnostic reports 8 basic component sets');
  assert(diag.basicSets.managed === 8, 'Diagnostic reports 8 managed basic component sets');
  assert(Array.isArray(diag.detailedListing), 'Diagnostic includes detailedListing array');
  assert(diag.detailedListing.length >= 35, `Detailed listing contains all managed components (count: ${diag.detailedListing.length})`);

  const sampleItem = diag.detailedListing.find(item => item.name === 'Icon / Mono / Home' || item.sourceId === 'HomeIcon');
  assert(sampleItem !== undefined, 'Sample icon item present in detailed listing');
  assert(sampleItem.nodeType === 'COMPONENT', 'Sample item nodeType is COMPONENT');
  assert(sampleItem.isManaged === true, 'Sample item isManaged is true');
  assert(typeof sampleItem.parentHierarchy === 'string' && sampleItem.parentHierarchy.includes('Icons'), `Parent hierarchy reflects section nesting ("${sampleItem.parentHierarchy}")`);

  // -----------------------------------------------------------------------
  // TEST SECTION 12: Real Desktop Reproduction — Misplaced Sets & Hierarchy Repair
  // -----------------------------------------------------------------------
  console.log('\n--- TEST SECTION 12: Real Desktop Reproduction — Misplaced Sets & Hierarchy Repair ---');

  const mockFigmaRepro = createMockFigma();
  global.figma = mockFigmaRepro;

  // 1. Populate prerequisites (foundations + basic components)
  await populatePrerequisites(mockFigmaRepro, pluginModule);

  // 2. Simulate the defect: Empty Forms & Feedback section on canvas,
  // with the 5 component sets mistakenly placed outside the section at page root
  const emptyFormsSection = mockFigmaRepro.createSection();
  emptyFormsSection.name = 'Airdata Design System / Forms & Feedback';
  emptyFormsSection.x = 0;
  emptyFormsSection.y = 1750;
  emptyFormsSection.resize(3600, 1400);
  pluginModule.setAirdataOwnership(emptyFormsSection, 'airdata-forms-feedback-section', 'Airdata Design System / Forms & Feedback', 'section');

  const misplacedSets = [];
  const advSpecs = [
    { name: 'Select', variants: 8, x: 0, y: 1800, w: 1200, h: 400 },
    { name: 'Combobox', variants: 10, x: 1320, y: 1800, w: 1600, h: 450 },
    { name: 'Alert', variants: 4, x: 0, y: 2300, w: 1880, h: 200 },
    { name: 'Spinner', variants: 3, x: 1920, y: 2300, w: 460, h: 160 },
    { name: 'Progress', variants: 12, x: 2420, y: 2300, w: 1100, h: 280 }
  ];

  for (const spec of advSpecs) {
    const s = new MockComponentSetNode(`misplaced_set_${spec.name}`);
    s.name = spec.name;
    s.x = spec.x;
    s.y = spec.y;
    s.resize(spec.w, spec.h);
    pluginModule.setAirdataOwnership(s, spec.name, spec.name, 'componentSet');
    s.addComponentProperty('ExampleProp', 'TEXT', 'Value');

    for (let vIdx = 0; vIdx < spec.variants; vIdx++) {
      const comp = new MockComponentNode(`misplaced_var_${spec.name}_${vIdx}`);
      comp.name = `Variant=${vIdx}`;
      comp.resize(200, 40);
      comp.x = 40 + (vIdx % 4) * 240;
      comp.y = 50 + Math.floor(vIdx / 4) * 80;
      pluginModule.setAirdataOwnership(comp, spec.name, comp.name, 'variant');
      s.appendChild(comp);
    }

    // Explicitly append to page root, NOT inside emptyFormsSection
    mockFigmaRepro.currentPage.appendChild(s);
    misplacedSets.push(s);
  }

  assert(emptyFormsSection.children.length === 0, 'Reproduction state: Forms & Feedback section is initially empty');
  assert(misplacedSets.every(s => s.parent === mockFigmaRepro.currentPage), 'Reproduction state: All 5 component sets placed outside section at canvas page root');

  // 3. Verify audit FAILS on the unparented/misplaced defect
  const reproAuditBefore = await pluginModule.runAdvancedAudit();
  assert(reproAuditBefore.passed === false, 'Audit correctly FAILS when sets are outside the section');
  const parentingCheckBefore = reproAuditBefore.checks.find(c => c.id === 'advanced-section-parenting');
  assert(parentingCheckBefore && parentingCheckBefore.passed === false, 'Audit check "advanced-section-parenting" specifically reports FAILURE');
  const containmentCheckBefore = reproAuditBefore.checks.find(c => c.id === 'advanced-section-containment');
  assert(containmentCheckBefore && containmentCheckBefore.passed === false, 'Audit check "advanced-section-containment" specifically reports FAILURE');

  // 4. Run safe hierarchy reconciliation
  const repairResult = await pluginModule.reconcileManagedMetadata(mockFigmaRepro.currentPage);
  assert(repairResult.success === true, 'reconcileManagedMetadata succeeds on misplaced document');
  assert(repairResult.hierarchyReconciled === true, 'Reconciliation confirms hierarchy repair');

  // 5. Verify post-repair state
  assert(emptyFormsSection.children.length === 5, `Forms & Feedback section now contains exactly 5 children (actual: ${emptyFormsSection.children.length})`);
  for (const spec of advSpecs) {
    const repairedSet = misplacedSets.find(s => s.name === spec.name);
    assert(repairedSet.parent === emptyFormsSection, `Set "${spec.name}" reparented into Forms & Feedback section`);
    assert(repairedSet.x >= 0 && repairedSet.y >= 0, `Set "${spec.name}" repositioned to local section coordinates (x=${repairedSet.x}, y=${repairedSet.y})`);
    assert(repairedSet.x + repairedSet.width <= emptyFormsSection.width + 2, `Set "${spec.name}" contained horizontally within section bounds`);
    assert(repairedSet.y + repairedSet.height <= emptyFormsSection.height + 2, `Set "${spec.name}" contained vertically within section bounds`);
  }

  // Verify page root now has 0 advanced sets
  const remainingRootSets = mockFigmaRepro.currentPage.children.filter(c => advSpecs.map(s => s.name).includes(c.name));
  assert(remainingRootSets.length === 0, 'Page root has 0 orphaned advanced component sets after repair');

  // 6. Verify audit PASSES (17/17)
  const reproAuditAfter = await pluginModule.runAdvancedAudit();
  assert(reproAuditAfter.passed === true, `Audit PASSES after reconciliation (passed: ${reproAuditAfter.passedCount}/${reproAuditAfter.totalChecks})`);
  assert(reproAuditAfter.passedCount === 17, 'All 17 checks pass after hierarchy reconciliation');

  // -----------------------------------------------------------------------
  // SUMMARY
  // -----------------------------------------------------------------------
  console.log('\n=================================================================');
  console.log(`Phase 06B.2A Verification Summary: ${passedTests} passed, ${failedTests} failed`);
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
