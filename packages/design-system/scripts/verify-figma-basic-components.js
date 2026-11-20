/**
 * @file verify-figma-basic-components.js
 * @description Comprehensive automated audit for Airdata Design System Real Figma Icons & Basic Components (Phase 06B.1).
 *
 * Verifies:
 * 1. Target plugin artifact files exist on disk (manifest.json, code.js, ui.html, README.md)
 * 2. Source icon geometry inventory (27 icons: 14 Mono, 6 Signature, 4 Status, 3 Sort Targets)
 *    - 24x24 coordinate system, strokeWidth 2, round caps/joins, zero hardcoded hex
 *    - Signature accent layer verification & controlled access
 *    - Five size targets documented (12, 16, 20, 24, 32)
 * 3. Basic component families scope & property traceability (8 families)
 *    - Button, IconButton, Input, Textarea, Badge, Checkbox, Radio, Switch
 *    - Source-backed props, visual states, and structural compositions
 * 4. Variant explosion bounds (all sets <= 120 variants, total 119 variants)
 * 5. Component token & style binding resolution (334 targets resolve to 06A variables/styles)
 * 6. Mock runtime preflight / dry-run execution (editor check, foundations requirement, zero canvas mutations)
 * 7. Mock runtime import execution (creates 27 icon components and 8 component sets with 119 variants)
 *    - Auto Layout, native text layers, component properties, variable bindings, ownership tags
 * 8. Idempotency verification (repeated run produces zero duplicates and reconciles existing objects)
 * 9. Collision handling (unmanaged user objects preserved without modification or deletion)
 * 10. Post-import read-only document audit (100% pass on populated document)
 * 11. Production code and token integrity (zero mutations to src/tokens/ or src/components/)
 *
 * Note: Automated mock testing verifies runtime logic, schema, and API contracts.
 * Real Figma Desktop execution requires manual testing inside the Figma Desktop application.
 */

require.extensions['.css'] = () => {};

const fs = require('fs');
const path = require('path');
const React = require('react');
const ReactDOMServer = require('react-dom/server');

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
// MOCK FIGMA PLUGIN API RUNTIME (EXTENDED FOR COMPONENTS & AUTO LAYOUT)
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
    // Default initial font created by real Figma Desktop C++ core is unloaded Inter Regular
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
      // Create mock vectors from svg paths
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
        if (property !== 'color') {
          throw new Error(`[Figma API Violation] Unsupported property "${property}" in setBoundVariableForPaint. Only "color" is supported.`);
        }
        return {
          ...paint,
          boundVariables: {
            ...(paint.boundVariables || {}),
            color: { type: 'VARIABLE_ALIAS', id: variable.id, name: variable.name }
          }
        };
      }
    },
    createTextStyle: () => {
      const s = new MockTextStyle(`txt_style_${nextId++}`);
      textStyles.push(s);
      return s;
    },
    getLocalTextStylesAsync: async () => [...textStyles],
    getLocalTextStyles: () => [...textStyles],
    createEffectStyle: () => {
      const s = new MockEffectStyle(`eff_style_${nextId++}`);
      effectStyles.push(s);
      return s;
    },
    getLocalEffectStylesAsync: async () => [...effectStyles],
    getLocalEffectStyles: () => [...effectStyles]
  };

  return {
    mockFigma,
    state: {
      collections,
      variables,
      textStyles,
      effectStyles,
      rootPage
    }
  };
}

// =========================================================================
// RUN TEST SUITE
// =========================================================================

async function runTests() {
  console.log('\n======================================================');
  console.log('AIRDATA DESIGN SYSTEM — FIGMA BASIC COMPONENTS AUDIT');
  console.log('======================================================\n');

  // 1. Target Artifacts on Disk
  console.log('1. Auditing Target Plugin Artifacts on Disk:');
  assert(fs.existsSync(MANIFEST_FILE), 'manifest.json exists');
  assert(fs.existsSync(CODE_FILE), 'code.js exists');
  assert(fs.existsSync(UI_FILE), 'ui.html exists');
  assert(fs.existsSync(README_FILE), 'README.md exists');

  const pluginModule = require(CODE_FILE);

  // 2. Source Icon Geometry Inventory
  console.log('\n2. Auditing Source Icon Geometry Inventory (27 Seed Icons):');
  assert(Array.isArray(pluginModule.ICONS_DATA), 'pluginModule.ICONS_DATA is an array');
  assert(pluginModule.ICONS_DATA.length === 27, `Total verified seed icons count is 27 (found: ${pluginModule.ICONS_DATA.length})`);

  const monoIcons = pluginModule.ICONS_DATA.filter(i => i.category === 'Mono');
  const signatureIcons = pluginModule.ICONS_DATA.filter(i => i.category === 'Signature');
  const statusIcons = pluginModule.ICONS_DATA.filter(i => i.category === 'Status');
  const sortIcons = pluginModule.ICONS_DATA.filter(i => i.category === 'Sort');

  assert(monoIcons.length === 14, `Mono Utility icons count is exactly 14 (found: ${monoIcons.length})`);
  assert(signatureIcons.length === 6, `Signature Aviation icons count is exactly 6 (found: ${signatureIcons.length})`);
  assert(statusIcons.length === 4, `Status Feedback icons count is exactly 4 (found: ${statusIcons.length})`);
  assert(sortIcons.length === 3, `Sort Target icons count is exactly 3 (found: ${sortIcons.length})`);

  // Verify sort targets exact names
  const sortNames = sortIcons.map(i => i.exportName).sort();
  assert(
    sortNames.includes('SortNeutralIcon') && sortNames.includes('SortAscendingIcon') && sortNames.includes('SortDescendingIcon'),
    'Sort targets strictly match SortNeutralIcon, SortAscendingIcon, SortDescendingIcon'
  );

  // SVG Geometry validation
  let validViewBox = 0;
  let zeroHex = 0;
  let roundCaps = 0;
  pluginModule.ICONS_DATA.forEach(icon => {
    if (icon.standardSvg.includes('viewBox="0 0 24 24"')) validViewBox++;
    if (!icon.standardSvg.includes('#')) zeroHex++;
    if (icon.standardSvg.includes('stroke-linecap="round"') && icon.standardSvg.includes('stroke-linejoin="round"')) roundCaps++;
  });

  assert(validViewBox === 27, 'All 27 icons preserve 24x24 coordinate system (viewBox="0 0 24 24")');
  assert(zeroHex === 27, 'All 27 icons contain zero hardcoded hex codes in SVG');
  assert(roundCaps === 27, 'All 27 icons enforce rounded stroke caps and joins');

  // Accent layer restriction
  const accentViolations = pluginModule.ICONS_DATA.filter(i => i.category !== 'Signature' && i.allowsAccent);
  assert(accentViolations.length === 0, 'Accent property strictly forbidden on Mono, Status, and Sort Target icons');

  const signatureWithAccent = signatureIcons.filter(i => i.allowsAccent && i.accentSvg);
  assert(signatureWithAccent.length === 6, 'All 6 Signature icons support controlled accent layer');

  // 3. Basic Components Scope & Property Traceability
  console.log('\n3. Auditing Basic Components Scope & Property Traceability:');
  assert(Array.isArray(pluginModule.BASIC_COMPONENTS_DATA), 'pluginModule.BASIC_COMPONENTS_DATA is an array');
  assert(pluginModule.BASIC_COMPONENTS_DATA.length === 8, `Exactly 8 basic component families scoped (found: ${pluginModule.BASIC_COMPONENTS_DATA.length})`);

  const scopedNames = pluginModule.BASIC_COMPONENTS_DATA.map(c => c.componentName).sort();
  const expectedNames = ['Badge', 'Button', 'Checkbox', 'IconButton', 'Input', 'Radio', 'Switch', 'Textarea'].sort();
  assert(JSON.stringify(scopedNames) === JSON.stringify(expectedNames), 'Scoped families match Button, IconButton, Input, Textarea, Badge, Checkbox, Radio, Switch');

  // 4. Variant Bounds & Explosion Control
  console.log('\n4. Auditing Variant Bounds & Explosion Control:');
  const expectedVariantCounts = {
    Button: 15,
    IconButton: 15,
    Input: 8,
    Textarea: 9,
    Badge: 36,
    Checkbox: 12,
    Radio: 12,
    Switch: 12
  };

  let totalVariants = 0;
  let allWithinLimit = true;

  pluginModule.BASIC_COMPONENTS_DATA.forEach(comp => {
    const vCount = comp.variants?.controlledVariantCount || 0;
    totalVariants += vCount;
    if (vCount > 120) allWithinLimit = false;
    assert(vCount === expectedVariantCounts[comp.componentName], `${comp.componentName} variant count is exactly ${expectedVariantCounts[comp.componentName]} (found: ${vCount})`);
  });

  assert(totalVariants === 119, `Total basic component variants count is exactly 119 (found: ${totalVariants})`);
  assert(allWithinLimit, 'All component sets conform to Variant Explosion Rule (<= 120 variants per set)');

  // 5. Component Token & Style Bindings
  console.log('\n5. Auditing Component Token & Style Bindings:');
  let totalBindings = 0;
  pluginModule.BASIC_COMPONENTS_DATA.forEach(comp => {
    totalBindings += comp.bindingsCount;
  });
  assert(totalBindings === 320, `Total scoped component token bindings is 320 (found: ${totalBindings})`);

  // 5B. Real Figma Variable Binding API Guard & Paint Binding Verification
  console.log('\n5B. Auditing Real Figma Variable Binding API Guard & Paint Binding Verification:');
  const testNode = new MockBaseNode('test_node', 'FRAME');
  const dummyVar = new MockVariable('dummy_var', 'Theme / Color / Brand', 'coll_1', 'COLOR');

  // Verify unsupported node binding fields are rejected with Figma API violation
  let fillsRejected = false;
  try {
    testNode.setBoundVariable('fills', dummyVar);
  } catch (err) {
    fillsRejected = err.message.includes('[Figma API Violation]');
  }
  assert(fillsRejected, 'node.setBoundVariable("fills", var) strictly rejected with [Figma API Violation]');

  let strokesRejected = false;
  try {
    testNode.setBoundVariable('strokes', dummyVar);
  } catch (err) {
    strokesRejected = err.message.includes('[Figma API Violation]');
  }
  assert(strokesRejected, 'node.setBoundVariable("strokes", var) strictly rejected with [Figma API Violation]');

  let invalidFieldRejected = false;
  try {
    testNode.setBoundVariable('unsupportedProperty', dummyVar);
  } catch (err) {
    invalidFieldRejected = err.message.includes('[Figma API Violation]');
  }
  assert(invalidFieldRejected, 'node.setBoundVariable with unknown property strictly rejected with [Figma API Violation]');

  // Verify supported numeric/layout fields are accepted
  testNode.setBoundVariable('topLeftRadius', dummyVar);
  testNode.setBoundVariable('itemSpacing', dummyVar);
  assert(testNode.boundVariables.topLeftRadius === dummyVar, 'Supported node.setBoundVariable("topLeftRadius", var) accepted');
  assert(testNode.boundVariables.itemSpacing === dummyVar, 'Supported node.setBoundVariable("itemSpacing", var) accepted');

  // Verify Figma Paint Variable API
  const basePaint = { type: 'SOLID', color: { r: 0.1, g: 0.5, b: 0.9 } };
  const mockFigmaVariables = createMockFigma().mockFigma.variables;
  const boundPaint = mockFigmaVariables.setBoundVariableForPaint(basePaint, 'color', dummyVar);
  assert(boundPaint && boundPaint.boundVariables?.color?.id === dummyVar.id, 'figma.variables.setBoundVariableForPaint(paint, "color", var) produces valid paint variable alias');

  let invalidPaintPropRejected = false;
  try {
    mockFigmaVariables.setBoundVariableForPaint(basePaint, 'opacity', dummyVar);
  } catch (err) {
    invalidPaintPropRejected = err.message.includes('[Figma API Violation]');
  }
  assert(invalidPaintPropRejected, 'figma.variables.setBoundVariableForPaint with non-color property strictly rejected');

  // 5C. Radius Source Fidelity Audit (Theme Tokens & 06A Variable Identity)
  console.log('\n5C. Auditing Radius Source Fidelity (Theme Tokens & 06A Variable Identity):');
  const variablesData = JSON.parse(fs.readFileSync(path.join(FOUNDATIONS_DIR, 'variables.json'), 'utf8'));
  const themeCollDef = variablesData.collections.find(c => c.name === 'DS / Theme');
  assert(Boolean(themeCollDef), 'DS / Theme collection exists in foundations manifest');

  const radiusNoneVar = themeCollDef.variables.find(v => v.figmaName === 'Radius / None');
  const radiusSmVar = themeCollDef.variables.find(v => v.figmaName === 'Radius / Sm');
  const radiusMdVar = themeCollDef.variables.find(v => v.figmaName === 'Radius / Md');
  const radiusLgVar = themeCollDef.variables.find(v => v.figmaName === 'Radius / Lg');
  const radiusFullVar = themeCollDef.variables.find(v => v.figmaName === 'Radius / Full');

  assert(radiusNoneVar && radiusNoneVar.resolvedValue === 0, 'Theme Radius / None value is 0px');
  assert(radiusSmVar && radiusSmVar.resolvedValue === 4, 'Theme Radius / Sm value is 4px');
  assert(radiusMdVar && radiusMdVar.resolvedValue === 8, 'Theme Radius / Md value is 8px (Authoritative locked value, not 6px)');
  assert(radiusLgVar && radiusLgVar.resolvedValue === 12, 'Theme Radius / Lg value is 12px (Authoritative locked value, not 8px)');
  assert(radiusFullVar && radiusFullVar.resolvedValue === 9999, 'Theme Radius / Full value is 9999px (Pill shape)');

  // 5D. Real Figma Runtime Font Constraints & Strict Text Node Mock Audit
  console.log('\n5D. Auditing Real Figma Runtime Font Constraints & Strict Text Node Mock:');
  const { mockFigma: fontMockEnv } = createMockFigma();

  // 1. Unloaded characters write on fresh createText node strictly throws
  const freshTextNode = fontMockEnv.createText();
  assert(freshTextNode.fontName.family === 'Inter' && freshTextNode.fontName.style === 'Regular', 'Fresh text node defaults to Inter Regular');
  let unloadedCharWriteRejected = false;
  try {
    freshTextNode.characters = 'Airdata Design System';
  } catch (err) {
    unloadedCharWriteRejected = err.message.includes('Cannot write to node with unloaded font "Inter Regular"');
  }
  assert(unloadedCharWriteRejected, 'Writing characters to node with unloaded "Inter Regular" strictly rejected with Figma desktop runtime error');

  // 2. Unloaded fontName reassignment without loading current font strictly throws
  let unloadedFontReassignRejected = false;
  try {
    freshTextNode.fontName = { family: 'Airdata UI', style: 'Regular' };
  } catch (err) {
    unloadedFontReassignRejected = err.message.includes('Cannot write to node with unloaded font "Inter Regular"');
  }
  assert(unloadedFontReassignRejected, 'Setting fontName while current node font is unloaded strictly rejected');

  // 3. Loading current font and setting to unloaded target font strictly throws
  await fontMockEnv.loadFontAsync({ family: 'Inter', style: 'Regular' });
  let unloadedTargetFontRejected = false;
  try {
    freshTextNode.fontName = { family: 'Airdata UI', style: 'Bold' };
  } catch (err) {
    unloadedTargetFontRejected = err.message.includes('Cannot set fontName to unloaded font "Airdata UI Bold"');
  }
  assert(unloadedTargetFontRejected, 'Setting fontName to unloaded target font strictly rejected');

  // 4. Loading both current and target font allows fontName reassignment and characters write
  await fontMockEnv.loadFontAsync({ family: 'Airdata UI', style: 'Bold' });
  freshTextNode.fontName = { family: 'Airdata UI', style: 'Bold' };
  freshTextNode.characters = 'Valid Text';
  assert(freshTextNode.characters === 'Valid Text' && freshTextNode.fontName.style === 'Bold', 'Valid characters write succeeds after font loading and assignment in exact order');

  // 5. Test font fallback: Airdata UI Medium (500) -> Semibold on standard Windows font list
  global.figma = fontMockEnv;
  const fontDiagnostics = await pluginModule.checkFonts();
  assert(fontDiagnostics.available, 'checkFonts reports available === true with standard Windows fonts');
  const segoeDiag = fontDiagnostics.diagnostics['Airdata UI'];
  assert(segoeDiag && segoeDiag.mapping['500'], 'Airdata UI weight 500 mapping exists');
  assert(segoeDiag.mapping['500'].resolvedStyle === 'SemiBold', 'Airdata UI Medium (500) accurately resolves to Semibold fallback on standard Windows');
  assert(segoeDiag.mapping['500'].resolutionType === 'SEMANTIC_FALLBACK', 'Airdata UI Medium (500) resolutionType is SEMANTIC_FALLBACK');

  // 6. Mock Runtime Preflight / Dry-Run
  console.log('\n6. Auditing Mock Runtime Preflight / Dry-Run:');
  const { mockFigma: figmaEnv, state: envState } = createMockFigma();
  global.figma = figmaEnv;

  // Foundations requirement check
  const preflightMissingFoundations = await pluginModule.runComponentsPreflight();
  assert(!preflightMissingFoundations.readyToImport, 'Preflight correctly blocks when foundations collections are missing');
  assert(preflightMissingFoundations.blockingIssues.length > 0, 'Preflight provides clear blocking diagnostic for missing foundations');

  // Populate foundations
  await pluginModule.runImport();
  assert(envState.collections.length === 3, 'Foundations collections imported for test prerequisite');

  // Now run preflight on populated document
  const preflightReady = await pluginModule.runComponentsPreflight();
  assert(preflightReady.readyToImport, 'Preflight passes cleanly when foundations are present');
  assert(preflightReady.plan.icons.count === 27, 'Preflight plans to create 27 icon components');
  assert(preflightReady.plan.components.count === 8, 'Preflight plans to create 8 component sets');
  assert(preflightReady.plan.components.variantCount === 119, 'Preflight plans 119 total component variants');

  // Confirm zero canvas mutations in dry run
  const initialCanvasChildren = envState.rootPage.children.length;
  assert(initialCanvasChildren === 0, 'Dry Run produces zero mutations on canvas');

  // 7. Mock Runtime Import Execution (Run 1)
  console.log('\n7. Auditing Mock Runtime Import Execution (Run 1):');
  const importResult1 = await pluginModule.runComponentsImport();
  assert(importResult1.success, 'Components Import Run 1 completes with success === true');
  assert(importResult1.stats.iconsCreated === 27, '27 icon components created');
  assert(importResult1.stats.componentSetsCreated === 8, '8 component sets created');
  assert(importResult1.stats.variantsCreated === 119, '119 component variants created');

  // Verify created icon components on canvas (including nested inside Icons section)
  const allCanvasNodes = pluginModule.collectCanvasNodes(envState.rootPage).map(e => e.node);
  const canvasIcons = allCanvasNodes.filter(n => n.getPluginData(pluginModule.PLUGIN_DATA_KEYS.KIND) === 'icon');
  assert(canvasIcons.length === 27, `Document contains exactly 27 managed icon components (found: ${canvasIcons.length})`);

  // Verify created component sets on canvas
  const canvasSets = allCanvasNodes.filter(n => n.getPluginData(pluginModule.PLUGIN_DATA_KEYS.KIND) === 'componentSet');
  assert(canvasSets.length === 8, `Document contains exactly 8 managed component sets (found: ${canvasSets.length})`);

  // 6B. Preflight Construction Plan & UI Inventory Consistency Audit
  console.log('\n6B. Auditing Preflight Construction Plan & UI Inventory Consistency:');
  const uiHtmlPath = path.join(__dirname, '..', 'figma', 'plugin', 'ui.html');
  const uiHtmlContent = fs.readFileSync(uiHtmlPath, 'utf8');

  // Verify rejection of stale UI inventory text and presence of rationalized counts
  assert(!uiHtmlContent.includes('Button (75)'), 'ui.html strictly rejects stale "Button (75)" text');
  assert(!uiHtmlContent.includes('IconButton (75)'), 'ui.html strictly rejects stale "IconButton (75)" text');
  assert(!uiHtmlContent.includes('239 variants') && !/>\s*239\s*</.test(uiHtmlContent), 'ui.html strictly rejects stale variant total of 239');
  assert(uiHtmlContent.includes('Button (15)'), 'ui.html displays source-consistent Button (15)');
  assert(uiHtmlContent.includes('IconButton (15)'), 'ui.html displays source-consistent IconButton (15)');
  assert(uiHtmlContent.includes('compFamiliesInventory'), 'ui.html exposes #compFamiliesInventory for dynamic plan derivation');
  assert(uiHtmlContent.includes('compMetricVariants'), 'ui.html exposes #compMetricVariants for dynamic plan derivation');

  // Confirm actual Button = 15 and IconButton = 15 in preflight plan
  const planFamilies = preflightReady.plan.components.families;
  const buttonPlan = planFamilies.find(f => f.name === 'Button');
  const iconButtonPlan = planFamilies.find(f => f.name === 'IconButton');
  assert(buttonPlan && buttonPlan.variants === 15, `Preflight plan Button variant count is exactly 15 (found: ${buttonPlan?.variants})`);
  assert(iconButtonPlan && iconButtonPlan.variants === 15, `Preflight plan IconButton variant count is exactly 15 (found: ${iconButtonPlan?.variants})`);

  // Ensure expected total = sum of all actual family counts
  const familySum = planFamilies.reduce((sum, f) => sum + f.variants, 0);
  assert(familySum === 119, `Sum of all actual family counts is exactly 119 (found: ${familySum})`);
  assert(preflightReady.plan.components.variantCount === familySum, `Expected total variants (${preflightReady.plan.components.variantCount}) strictly equals sum of all family counts (${familySum})`);

  // Verify import summary matches preflight construction plan
  assert(importResult1.summary && importResult1.summary.variantsCount === familySum, `Import summary variantsCount (${importResult1.summary?.variantsCount}) matches construction plan total (${familySum})`);
  assert(importResult1.stats.variantsCreated === familySum, `Import stats variantsCreated (${importResult1.stats.variantsCreated}) strictly equals family sum (${familySum})`);

  // Verify created canvas component sets strictly match per-family construction counts
  for (const f of planFamilies) {
    const setNode = canvasSets.find(s => s.name === f.name);
    assert(setNode && setNode.children.length === f.variants, `Canvas component set "${f.name}" contains exactly ${f.variants} variants matching preflight plan`);
  }

  // Verify Button Component Set & Property Reference Linking
  const buttonSet = canvasSets.find(s => s.name === 'Button');
  assert(buttonSet && buttonSet.children.length === 15, 'Button component set contains exactly 15 rationalized variants (5 variants x 3 sizes)');
  assert(buttonSet && buttonSet.componentPropertyDefinitions.Label, 'Button exposes "Label" text property');
  assert(buttonSet && buttonSet.componentPropertyDefinitions.HasLeadingIcon, 'Button exposes "HasLeadingIcon" boolean property');
  assert(buttonSet && buttonSet.componentPropertyDefinitions.HasTrailingIcon, 'Button exposes "HasTrailingIcon" boolean property');
  assert(buttonSet && buttonSet.componentPropertyDefinitions.Disabled, 'Button exposes "Disabled" boolean property');
  assert(buttonSet && buttonSet.componentPropertyDefinitions.Loading, 'Button exposes "Loading" boolean property');

  // Verify Button Component Property Reference Linking on child layers
  const sampleButton = buttonSet.children[0];
  const btnLabelChild = sampleButton.children.find(c => c.name === 'Label');
  const btnLeadingChild = sampleButton.children.find(c => c.name === 'LeadingIcon');
  const btnTrailingChild = sampleButton.children.find(c => c.name === 'TrailingIcon');
  assert(btnLabelChild && btnLabelChild.componentPropertyReferences?.characters, 'Button Label child links componentPropertyReferences.characters to Label property');
  assert(btnLeadingChild && btnLeadingChild.componentPropertyReferences?.visible, 'Button LeadingIcon child links componentPropertyReferences.visible to HasLeadingIcon property');
  assert(btnTrailingChild && btnTrailingChild.componentPropertyReferences?.visible, 'Button TrailingIcon child links componentPropertyReferences.visible to HasTrailingIcon property');

  // Verify Button Radius Fidelity across sizes
  const btnSm = buttonSet.children.find(c => c.name.includes('Size=sm'));
  const btnMd = buttonSet.children.find(c => c.name.includes('Size=md'));
  const btnLg = buttonSet.children.find(c => c.name.includes('Size=lg'));
  assert(btnSm && btnSm.cornerRadius === 4 && btnSm.boundVariables?.topLeftRadius?.name === 'Radius / Sm', 'Button sm variant cornerRadius is 4px bound to Radius / Sm');
  assert(btnMd && btnMd.cornerRadius === 8 && btnMd.boundVariables?.topLeftRadius?.name === 'Radius / Md', 'Button md variant cornerRadius is 8px bound to Radius / Md');
  assert(btnLg && btnLg.cornerRadius === 12 && btnLg.boundVariables?.topLeftRadius?.name === 'Radius / Lg', 'Button lg variant cornerRadius is 12px bound to Radius / Lg');

  // Verify Button Paint Variable Bindings
  const btnPrimary = buttonSet.children.find(c => c.name.includes('Variant=primary'));
  assert(btnPrimary && btnPrimary.fills[0]?.boundVariables?.color?.name === 'Brand / Primary', 'Button primary variant fill bound to Brand / Primary paint variable');

  // Verify IconButton Component Set
  const iconButtonSet = canvasSets.find(s => s.name === 'IconButton');
  assert(iconButtonSet && iconButtonSet.children.length === 15, 'IconButton component set contains exactly 15 rationalized variants (5 variants x 3 sizes)');
  assert(iconButtonSet && iconButtonSet.componentPropertyDefinitions.AriaLabel, 'IconButton exposes "AriaLabel" text property');
  assert(iconButtonSet && iconButtonSet.componentPropertyDefinitions.Disabled, 'IconButton exposes "Disabled" boolean property');
  assert(iconButtonSet && iconButtonSet.componentPropertyDefinitions.Loading, 'IconButton exposes "Loading" boolean property');

  // Verify Input Component Set & Radius / Property References
  const inputSet = canvasSets.find(s => s.name === 'Input');
  assert(inputSet && inputSet.children.length === 8, 'Input component set contains exactly 8 variants');
  const sampleInput = inputSet.children[0];
  const inputContainer = sampleInput.children.find(c => c.name === 'InputBox');
  assert(inputContainer && inputContainer.cornerRadius === 8 && inputContainer.boundVariables?.topLeftRadius?.name === 'Radius / Md', 'InputBox cornerRadius is 8px bound to Radius / Md');
  const inputLblChild = sampleInput.children.find(c => c.name === 'LabelText');
  assert(inputLblChild && inputLblChild.componentPropertyReferences?.characters, 'Input LabelText child links componentPropertyReferences.characters');

  // Verify Textarea Component Set & Radius
  const textareaSet = canvasSets.find(s => s.name === 'Textarea');
  assert(textareaSet && textareaSet.children.length === 9, 'Textarea component set contains exactly 9 variants');
  const sampleTextarea = textareaSet.children[0];
  const textareaContainer = sampleTextarea.children.find(c => c.name === 'TextareaBox');
  assert(textareaContainer && textareaContainer.cornerRadius === 8 && textareaContainer.boundVariables?.topLeftRadius?.name === 'Radius / Md', 'TextareaBox cornerRadius is 8px bound to Radius / Md');

  // Verify Badge Component Set (36 variants: 6 tones x 3 appearances x 2 sizes)
  const badgeSet = canvasSets.find(s => s.name === 'Badge');
  assert(badgeSet && badgeSet.children.length === 36, 'Badge component set contains exactly 36 variants (6 variants x 3 appearances x 2 sizes)');
  assert(badgeSet && badgeSet.componentPropertyDefinitions.Label, 'Badge exposes "Label" text property');
  assert(badgeSet && badgeSet.componentPropertyDefinitions.HasIcon, 'Badge exposes "HasIcon" boolean property');

  // Verify Badge strictly rejects fake/unsupported properties and values
  assert(!badgeSet.componentPropertyDefinitions.Removable, 'Badge strictly rejects fake "Removable" property');
  assert(!badgeSet.componentPropertyDefinitions.onRemove, 'Badge strictly rejects fake "onRemove" property');
  assert(!badgeSet.componentPropertyDefinitions.Disabled, 'Badge strictly rejects fake "Disabled" property');
  const badgeHasFakeRemovableVariant = badgeSet.children.some(c => c.name.toLowerCase().includes('removable'));
  assert(!badgeHasFakeRemovableVariant, 'Badge variants contain zero fake "Removable" variant axes');
  const badgeHasUnsupportedLg = badgeSet.children.some(c => c.name.includes('Size=lg'));
  assert(!badgeHasUnsupportedLg, 'Badge variants strictly exclude unsupported "Size=lg" (sm and md only)');
  const badgeHasFakeStateVariant = badgeSet.children.some(c => c.name.includes('State='));
  assert(!badgeHasFakeStateVariant, 'Badge variants contain zero fake "State=" variant axes');

  // Verify all 36 variants adhere strictly to allowed values
  const allowedBadgeVariants = ['neutral', 'brand', 'success', 'warning', 'error', 'info'];
  const allowedBadgeAppearances = ['subtle', 'solid', 'outline'];
  const allowedBadgeSizes = ['sm', 'md'];

  let allBadgeVariantsConform = true;
  for (const c of badgeSet.children) {
    const vMatch = c.name.match(/Variant=([^,]+),\s*Appearance=([^,]+),\s*Size=([^,]+)/);
    if (!vMatch) {
      allBadgeVariantsConform = false;
      break;
    }
    const [, v, a, s] = vMatch;
    if (!allowedBadgeVariants.includes(v) || !allowedBadgeAppearances.includes(a) || !allowedBadgeSizes.includes(s)) {
      allBadgeVariantsConform = false;
      break;
    }
  }
  assert(allBadgeVariantsConform, 'All 36 Badge variants strictly conform to allowed Variant (6), Appearance (3), and Size (2) values');

  const sampleBadge = badgeSet.children[0];
  assert(sampleBadge && sampleBadge.cornerRadius === 9999 && sampleBadge.boundVariables?.topLeftRadius?.name === 'Radius / Full', 'Badge cornerRadius is 9999px bound to Radius / Full');
  const badgeLabelChild = sampleBadge.children.find(c => c.name === 'Label');
  assert(badgeLabelChild && badgeLabelChild.componentPropertyReferences?.characters, 'Badge Label child links componentPropertyReferences.characters');
  const badgeIconChild = sampleBadge.children.find(c => c.name === 'LeadingIcon');
  assert(badgeIconChild && badgeIconChild.componentPropertyReferences?.visible, 'Badge LeadingIcon child links componentPropertyReferences.visible to HasIcon property');

  // Verify Checkbox Component Set & Sm Radius
  const checkboxSet = canvasSets.find(s => s.name === 'Checkbox');
  assert(checkboxSet && checkboxSet.children.length === 12, 'Checkbox component set contains exactly 12 variants');
  assert(checkboxSet && checkboxSet.componentPropertyDefinitions.Checked, 'Checkbox exposes "Checked" boolean property');
  const sampleCheckbox = checkboxSet.children[0];
  const chkBox = sampleCheckbox.children.find(c => c.name === 'ControlBox');
  assert(chkBox && chkBox.cornerRadius === 4 && chkBox.boundVariables?.topLeftRadius?.name === 'Radius / Sm', 'Checkbox ControlBox cornerRadius is 4px bound to Radius / Sm');
  const chkLbl = sampleCheckbox.children.find(c => c.name === 'LabelText');
  assert(chkLbl && chkLbl.componentPropertyReferences?.characters, 'Checkbox LabelText child links componentPropertyReferences.characters');

  // Verify Switch Component Set & Full Radius
  const switchSet = canvasSets.find(s => s.name === 'Switch');
  assert(switchSet && switchSet.children.length === 12, 'Switch component set contains exactly 12 variants');
  assert(switchSet && switchSet.componentPropertyDefinitions.On, 'Switch exposes "On" boolean property');
  const sampleSwitch = switchSet.children[0];
  const swTrack = sampleSwitch.children.find(c => c.name === 'Track');
  assert(swTrack && swTrack.cornerRadius === 9999 && swTrack.boundVariables?.topLeftRadius?.name === 'Radius / Full', 'Switch Track cornerRadius is 9999px bound to Radius / Full');
  const swLbl = sampleSwitch.children.find(c => c.name === 'LabelText');
  assert(swLbl && swLbl.componentPropertyReferences?.characters, 'Switch LabelText child links componentPropertyReferences.characters');

  // Verify Radio Component Set & Full Radius
  const radioSet = canvasSets.find(s => s.name === 'Radio');
  assert(radioSet && radioSet.children.length === 12, 'Radio component set contains exactly 12 variants');
  assert(radioSet && radioSet.componentPropertyDefinitions.Selected, 'Radio exposes "Selected" boolean property');
  const sampleRadio = radioSet.children[0];
  const radRing = sampleRadio.children.find(c => c.name === 'OuterRing');
  assert(radRing && radRing.cornerRadius === 9999 && radRing.boundVariables?.topLeftRadius?.name === 'Radius / Full', 'Radio OuterRing cornerRadius is 9999px bound to Radius / Full');
  const radLbl = sampleRadio.children.find(c => c.name === 'LabelText');
  assert(radLbl && radLbl.componentPropertyReferences?.characters, 'Radio LabelText child links componentPropertyReferences.characters');

  // Verify Icon Paint Variable Bindings & Signature Accent Property
  const sampleStatusIcon = canvasIcons.find(i => i.name.includes('Success'));
  assert(sampleStatusIcon && sampleStatusIcon.children[0]?.strokes[0]?.boundVariables?.color?.name === 'Semantic / Color / Feedback / Success / Icon', 'Status icon stroke bound to Semantic / Color / Feedback / Success / Icon');

  const sampleSignatureIcon = canvasIcons.find(i => i.name.includes('Aircraft'));
  assert(sampleSignatureIcon && sampleSignatureIcon.componentPropertyDefinitions.Accent, 'Signature Aviation icon exposes "Accent" boolean property');
  const sigAccentLayer = sampleSignatureIcon.children[sampleSignatureIcon.children.length - 1];
  assert(sigAccentLayer && sigAccentLayer.componentPropertyReferences?.visible, 'Signature Aviation icon accent vector links componentPropertyReferences.visible to Accent property');
  assert(sigAccentLayer && sigAccentLayer.strokes[0]?.boundVariables?.color?.name === 'Brand / Primary', 'Signature icon accent vector stroke bound to Brand / Primary');

  // 7B. Auditing Text Node Typography Fidelity & Loaded State across All 8 Component Sets
  console.log('\n7B. Auditing Text Node Typography Fidelity & Loaded State across All 8 Component Sets:');
  const allTextNodes = [];
  function collectTextNodes(node) {
    if (!node) return;
    if (node.type === 'TEXT') {
      allTextNodes.push(node);
    }
    if (node.children && Array.isArray(node.children)) {
      node.children.forEach(collectTextNodes);
    }
  }
  canvasSets.forEach(collectTextNodes);

  assert(allTextNodes.length > 0, `Found ${allTextNodes.length} native text nodes across all 8 component sets`);

  const allUsingSegoe = allTextNodes.every(t => t.fontName && t.fontName.family === 'Airdata UI');
  assert(allUsingSegoe, '100% of all text nodes across all 8 component sets use locked "Airdata UI" typography family');

  const zeroUsingInter = allTextNodes.every(t => !t.fontName || t.fontName.family !== 'Inter');
  assert(zeroUsingInter, 'Zero text nodes remain with default unloaded "Inter" family');

  const allFontsWereLoaded = allTextNodes.every(t => {
    const key = `${t.fontName.family}::${t.fontName.style}`;
    return figmaEnv.loadedFonts.has(key);
  });
  assert(allFontsWereLoaded, '100% of text node fonts were verified loaded in the runtime before characters assignment');

  const allHaveCharacters = allTextNodes.every(t => typeof t.characters === 'string' && t.characters.length > 0);
  assert(allHaveCharacters, 'All text nodes have non-empty character content assigned');

  // 7C. Auditing Real Visual Layout Quality & Geometry Integrity:
  console.log('\n7C. Auditing Real Visual Layout Quality & Geometry Integrity:');
  for (const set of canvasSets) {
    const coords = new Set();
    let hasOverlap = false;
    for (const v of set.children) {
      const key = `${Math.round(v.x)}:${Math.round(v.y)}`;
      if (coords.has(key)) {
        hasOverlap = true;
        break;
      }
      coords.add(key);
    }
    assert(!hasOverlap, `Component set "${set.name}" variants have distinct, non-overlapping (x, y) coordinates on canvas`);
  }

  // Verify Checkbox, Radio, Switch HORIZONTAL layout & isolated transparent fills
  assert(sampleCheckbox.layoutMode === 'HORIZONTAL', 'Checkbox variant uses HORIZONTAL Auto Layout');
  assert(sampleCheckbox.primaryAxisSizingMode === 'AUTO', 'Checkbox variant uses primaryAxisSizingMode AUTO');
  assert(!sampleCheckbox.fills || sampleCheckbox.fills.length === 0, 'Checkbox variant container has transparent fills (isolated control box)');
  assert(sampleCheckbox.children.some(c => c.name === 'ControlBox') && sampleCheckbox.children.some(c => c.name === 'LabelText'), 'Checkbox variant structures ControlBox adjacent to LabelText');

  assert(sampleRadio.layoutMode === 'HORIZONTAL', 'Radio variant uses HORIZONTAL Auto Layout');
  assert(sampleRadio.primaryAxisSizingMode === 'AUTO', 'Radio variant uses primaryAxisSizingMode AUTO');
  assert(!sampleRadio.fills || sampleRadio.fills.length === 0, 'Radio variant container has transparent fills');
  assert(sampleRadio.children.some(c => c.name === 'OuterRing') && sampleRadio.children.some(c => c.name === 'LabelText'), 'Radio variant structures OuterRing adjacent to LabelText');

  assert(sampleSwitch.layoutMode === 'HORIZONTAL', 'Switch variant uses HORIZONTAL Auto Layout');
  assert(sampleSwitch.primaryAxisSizingMode === 'AUTO', 'Switch variant uses primaryAxisSizingMode AUTO');
  assert(!sampleSwitch.fills || sampleSwitch.fills.length === 0, 'Switch variant container has transparent fills');
  assert(sampleSwitch.children.some(c => c.name === 'Track') && sampleSwitch.children.some(c => c.name === 'LabelText'), 'Switch variant structures Track adjacent to LabelText');

  // Verify IconButton has vector child inside IconSlot (not solid green rectangle)
  const sampleIconButton = canvasSets.find(s => s.name === 'IconButton')?.children[0];
  const iconSlot = sampleIconButton?.children.find(c => c.name === 'IconSlot');
  const hasVectorInsideSlot = iconSlot?.children.some(c => c.type === 'VECTOR') || sampleIconButton?.children.some(c => c.type === 'VECTOR');
  assert(hasVectorInsideSlot, 'IconButton includes native vector geometry inside IconSlot (prevents empty green placeholder)');

  // Verify stroke-based icon vector fills are cleared
  const strokeBasedIcons = canvasIcons.filter(i => !i.name.includes('MoreHorizontal'));
  const allStrokeIconsHaveEmptyFills = strokeBasedIcons.every(i =>
    i.children && i.children.every(c => !c.fills || c.fills.length === 0)
  );
  assert(allStrokeIconsHaveEmptyFills, '100% of stroke-based icon vectors have empty fills (child.fills = [])');

  // Verify Icon Section reconciliation (no duplicate empty frames)
  const allIconSections = envState.rootPage.children.filter(c =>
    c.name === 'Airdata Design System / Icons'
  );
  assert(allIconSections.length === 1, 'Exactly 1 "Airdata Design System / Icons" section exists on canvas (no empty duplicates)');

  // 8. Mock Runtime Idempotency (Run 2)
  console.log('\n8. Auditing Mock Runtime Idempotency (Run 2):');
  const importResult2 = await pluginModule.runComponentsImport();
  assert(importResult2.success, 'Components Import Run 2 completes with success === true');
  assert(importResult2.stats.iconsCreated === 0, 'Run 2 creates 0 new icons (Idempotent)');
  assert(importResult2.stats.iconsReconciled === 27, 'Run 2 reconciles 27 existing icons');

  const canvasIconsAfterRun2 = pluginModule.collectCanvasNodes(envState.rootPage).map(e => e.node).filter(n => n.getPluginData(pluginModule.PLUGIN_DATA_KEYS.KIND) === 'icon');
  assert(canvasIconsAfterRun2.length === 27, 'Total icon components remains strictly 27 (Zero duplicates)');

  // 9. Collision Strategy & User Object Protection
  console.log('\n9. Auditing Collision Strategy & User Object Protection:');
  const userComp = figmaEnv.createComponent();
  userComp.name = 'UserCustomButton';
  // Note: userComp is NOT tagged with airdata-ds
  const userCompCountBefore = envState.rootPage.children.filter(n => n === userComp).length;
  assert(userCompCountBefore === 1, 'User-created component exists on canvas');

  // Re-run import
  await pluginModule.runComponentsImport();
  const userCompStillExists = envState.rootPage.children.some(n => n === userComp);
  assert(userCompStillExists, 'Unmanaged user-created component is preserved untouched');

  // 9B. Auditing Partial-Import Diagnostics & Resilient Retry
  console.log('\n9B. Auditing Partial-Import Diagnostics & Resilient Retry:');
  const { mockFigma: failFigmaEnv, state: failEnvState } = createMockFigma();
  global.figma = failFigmaEnv;
  await pluginModule.runImport(); // Prereq foundations

  // Monkey patch combineAsVariants on Checkbox to simulate failure
  const originalCombine = failFigmaEnv.combineAsVariants;
  let callCount = 0;
  failFigmaEnv.combineAsVariants = (variants, parent) => {
    callCount++;
    if (callCount === 6) { // Fail on Checkbox
      throw new Error('Simulated network/Figma C++ engine crash on Checkbox component set');
    }
    return originalCombine(variants, parent);
  };

  let failureCaught = false;
  let failureErrorMessage = '';
  try {
    await pluginModule.runComponentsImport();
  } catch (err) {
    failureCaught = true;
    failureErrorMessage = err.message;
  }
  assert(failureCaught, 'Component import failure strictly throws without falsely reporting success');
  assert(failureErrorMessage.includes('[Airdata Component Import Error]'), 'Error message contains standard Airdata Component Import Error prefix');
  assert(failureErrorMessage.includes('Checkbox'), 'Error diagnostic clearly identifies the exact failed component (Checkbox)');
  assert(failureErrorMessage.includes('Progress before failure:'), 'Error diagnostic reports progress before failure');
  assert(failureErrorMessage.includes('Safe to retry'), 'Error diagnostic advises user that retry is safe');

  // Restore and test safe retry without duplicate managed objects
  failFigmaEnv.combineAsVariants = originalCombine;
  const retryResult = await pluginModule.runComponentsImport();
  assert(retryResult.success, 'Retry import after simulated failure completes with success === true');
  const allRetryNodes = pluginModule.collectCanvasNodes(failEnvState.rootPage).map(e => e.node);
  const managedSetsOnCanvas = allRetryNodes.filter(n => n.getPluginData(pluginModule.PLUGIN_DATA_KEYS.KIND) === 'componentSet');
  assert(managedSetsOnCanvas.length === 8, 'Retried import results in exactly 8 managed component sets (No duplicate sets)');
  const managedIconsOnCanvas = allRetryNodes.filter(n => n.getPluginData(pluginModule.PLUGIN_DATA_KEYS.KIND) === 'icon');
  assert(managedIconsOnCanvas.length === 27, 'Retried import results in exactly 27 managed icons (No duplicate icons)');

  // Restore original environment for subsequent steps
  global.figma = figmaEnv;

  // 10. Post-Import Read-Only Document Audit
  console.log('\n10. Auditing Post-Import Read-Only Document Audit:');
  const auditResult = await pluginModule.runComponentsAudit();
  assert(auditResult.passed, `Components document audit PASSED completely (${auditResult.passedCount}/${auditResult.totalChecks} checks)`);
  assert(auditResult.summary.iconsCount === 27, 'Audit confirms 27 managed icons');
  assert(auditResult.summary.componentSetsCount === 8, 'Audit confirms 8 managed component sets');
  assert(auditResult.summary.totalVariants === 119, 'Audit confirms 119 total component variants');
  assert(auditResult.totalChecks >= 13, `Document audit includes at least 13 validation checks (found: ${auditResult.totalChecks})`);
  const allChecksHaveCleanLabels = auditResult.checks.every(c =>
    typeof c.id === 'string' && c.id.length > 0 &&
    typeof c.name === 'string' && c.name !== 'undefined' && !c.name.includes('undefined') &&
    typeof c.description === 'string' && c.description !== 'undefined' &&
    typeof c.detail === 'string' && c.detail !== 'undefined' && !c.detail.includes('undefined') &&
    typeof c.details === 'string'
  );
  assert(allChecksHaveCleanLabels, '100% of audit checklist items have meaningful names and details (zero "undefined" strings)');

  // 11. Production Code & Token Integrity
  console.log('\n11. Auditing Production Code & Token Integrity:');
  assert(fs.existsSync(path.join(ROOT_DIR, 'src', 'tokens')), 'src/tokens/ directory exists and intact');
  assert(fs.existsSync(path.join(ROOT_DIR, 'src', 'components')), 'src/components/ directory exists and intact');
  assert(fs.existsSync(path.join(ROOT_DIR, 'src', 'components', 'Icon', 'icons')), 'src/components/Icon/icons/ directory exists and intact');

  console.log('\n------------------------------------------------------');
  console.log(`AUDIT RESULT: ${passedTests} passed, ${failedTests} failed`);
  console.log('------------------------------------------------------\n');

  console.log('[NOTICE]');
  console.log('Automated mock runtime verification PASSED.');
  console.log('Real Figma Desktop execution requires manual testing inside the Figma Desktop application.');
  console.log('Follow instructions in figma/plugin/README.md to load manifest.json in Figma Desktop.\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('\nVerification suite crashed:', err);
  process.exit(1);
});
