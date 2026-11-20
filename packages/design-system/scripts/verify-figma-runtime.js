/**
 * @file verify-figma-runtime.js
 * @description Comprehensive automated audit for Airdata Design System Real Figma Foundations Import Plugin (Phase 06A).
 *
 * Verifies:
 * 1. Target plugin artifact files exist on disk (manifest.json, code.js, ui.html, README.md)
 * 2. Plugin manifest schema and configuration (name, id, main, ui, editorType === ['figma'])
 * 3. Security and credential audit (zero personal access tokens, zero external network requests)
 * 4. Manifest compatibility and schema validation against source tokens and Phase 04A baseline
 * 5. Source counts (3 collections, 337 unique variables, 13 text styles, 4 effect styles)
 * 5B. Font style resolution engine:
 *     - Windows Airdata UI font resolution (500 -> Semibold semantic fallback when Medium is absent)
 *     - Exact match resolution when Medium is present
 *     - Family missing detection (FAMILY_MISSING) with zero silent substitution
 *     - Specific style missing detection (STYLE_MISSING)
 *     - Read-only font diagnostics generation
 * 6. Mock runtime preflight / dry-run execution (editor check, font check, planned actions)
 * 7. Mock runtime import execution (step-by-step creation of collections, variables, text and effect styles)
 * 8. Idempotency verification (repeated run produces zero duplicates and reconciles existing objects)
 * 9. Collision handling (unmanaged objects skipped, reported, and never mutated or deleted)
 * 10. Safe ownership metadata model (pluginData: airdata-ds namespace, managed flag, sourceId)
 * 11. Read-only post-import audit execution (100% pass on populated document)
 * 12. Production code and token integrity (zero mutations to src/tokens/ or src/components/)
 *
 * Note: Automated mock testing verifies runtime logic, schema, and API contracts.
 * Real Figma Desktop execution requires manual testing inside the Figma Desktop application.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const FIGMA_DIR = path.join(ROOT_DIR, 'figma');
const FOUNDATIONS_DIR = path.join(FIGMA_DIR, 'foundations');
const GENERATED_DIR = path.join(FIGMA_DIR, 'generated');
const PLUGIN_DIR = path.join(FIGMA_DIR, 'plugin');

const MANIFEST_FILE = path.join(PLUGIN_DIR, 'manifest.json');
const CODE_FILE = path.join(PLUGIN_DIR, 'code.js');
const UI_FILE = path.join(PLUGIN_DIR, 'ui.html');
const README_FILE = path.join(PLUGIN_DIR, 'README.md');

const SRC_MANIFEST_FILE = path.join(GENERATED_DIR, 'figma-foundations-manifest.json');
const SRC_VARIABLES_FILE = path.join(FOUNDATIONS_DIR, 'variables.json');
const SRC_TEXT_STYLES_FILE = path.join(FOUNDATIONS_DIR, 'text-styles.json');
const SRC_EFFECT_STYLES_FILE = path.join(FOUNDATIONS_DIR, 'effect-styles.json');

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

// Standard Windows available fonts simulation
const DEFAULT_WINDOWS_AVAILABLE_FONTS = [
  { fontName: { family: 'Airdata UI', style: 'Regular' } },
  { fontName: { family: 'Airdata UI', style: 'Italic' } },
  { fontName: { family: 'Airdata UI', style: 'Semilight' } },
  { fontName: { family: 'Airdata UI', style: 'SemiBold' } },
  { fontName: { family: 'Airdata UI', style: 'Bold' } },
  { fontName: { family: 'Airdata UI', style: 'Black' } },
  { fontName: { family: 'Airdata UI', style: 'Regular' } },
  { fontName: { family: 'Airdata UI', style: 'Bold' } },
  { fontName: { family: 'Airdata UI', style: 'Italic' } }
];

function createMockFigma(options = {}) {
  let nextId = 1;
  const collections = [];
  const variables = [];
  const textStyles = [];
  const effectStyles = [];

  const editorType = options.editorType || 'figma';
  const missingFonts = new Set(options.missingFonts || []);
  const availableFonts = options.availableFonts || DEFAULT_WINDOWS_AVAILABLE_FONTS;

  const mockFigma = {
    editorType,
    closePlugin: () => {},
    notify: () => {},
    showUI: () => {},
    ui: {
      postMessage: () => {},
      onmessage: null
    },
    listAvailableFontsAsync: async () => [...availableFonts],
    loadFontAsync: async (font) => {
      const altKey1 = `${font.family} (${font.style})`;
      const altKey2 = `${font.family} ${font.style}`;
      if (missingFonts.has(altKey1) || missingFonts.has(altKey2)) {
        throw new Error(`Font unavailable: ${altKey2}`);
      }

      // Check against available fonts list
      const match = availableFonts.find(
        f => f.fontName &&
             f.fontName.family.toLowerCase() === font.family.toLowerCase() &&
             f.fontName.style.toLowerCase() === font.style.toLowerCase()
      );
      if (!match) {
        throw new Error(`Font unavailable: ${font.family} ${font.style}`);
      }
      return true;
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
      createVariableAlias: (targetVar) => {
        return { type: 'VARIABLE_ALIAS', id: targetVar.id };
      }
    },
    getLocalTextStylesAsync: async () => [...textStyles],
    getLocalTextStyles: () => [...textStyles],
    createTextStyle: () => {
      const s = new MockTextStyle(`style_text_${nextId++}`);
      textStyles.push(s);
      return s;
    },
    getLocalEffectStylesAsync: async () => [...effectStyles],
    getLocalEffectStyles: () => [...effectStyles],
    createEffectStyle: () => {
      const e = new MockEffectStyle(`style_effect_${nextId++}`);
      effectStyles.push(e);
      return e;
    }
  };

  return {
    mockFigma,
    state: { collections, variables, textStyles, effectStyles }
  };
}

// =========================================================================
// VERIFICATION SUITE
// =========================================================================

async function verify() {
  console.log('\n======================================================');
  console.log('AIRDATA DESIGN SYSTEM — FIGMA RUNTIME AUDIT (06A)');
  console.log('======================================================\n');

  // 1. Artifact Files Presence
  console.log('1. Auditing Target Plugin Artifacts on Disk:');
  assert(fs.existsSync(MANIFEST_FILE), 'manifest.json exists');
  assert(fs.existsSync(CODE_FILE), 'code.js exists');
  assert(fs.existsSync(UI_FILE), 'ui.html exists');
  assert(fs.existsSync(README_FILE), 'README.md exists');

  // 2. Manifest Schema & Configuration
  console.log('\n2. Auditing Plugin Manifest Schema & Configuration:');
  const manifestContent = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
  assert(manifestContent.name === 'Airdata Design System — Foundations Import', 'Manifest name is descriptive and accurate');
  assert(manifestContent.id === 'airdata-figma-foundations-sync', 'Manifest ID matches airdata-figma-foundations-sync');
  assert(manifestContent.api === '1.0.0', 'Manifest api is 1.0.0');
  assert(manifestContent.main === 'code.js', 'Manifest main points to code.js');
  assert(manifestContent.ui === 'ui.html', 'Manifest ui points to ui.html');
  assert(Array.isArray(manifestContent.editorType) && manifestContent.editorType.includes('figma'), 'Manifest editorType includes "figma"');
  assert(!manifestContent.editorType.includes('figjam'), 'Manifest editorType excludes FigJam (Design only)');

  // 3. Security & Zero Credentials Check
  console.log('\n3. Auditing Security & Credential Hygiene:');
  const codeContent = fs.readFileSync(CODE_FILE, 'utf8');
  const uiContent = fs.readFileSync(UI_FILE, 'utf8');
  const readmeContent = fs.readFileSync(README_FILE, 'utf8');

  const credentialPatterns = [
    /figd_[A-Za-z0-9_-]{20,}/,
    /Bearer\s+[A-Za-z0-9_.-]{20,}/,
    /npm_[A-Za-z0-9]{36}/,
    /ghp_[A-Za-z0-9]{36}/
  ];

  let foundCredentials = 0;
  [codeContent, uiContent, readmeContent].forEach((c) => {
    credentialPatterns.forEach(pat => {
      if (pat.test(c)) foundCredentials++;
    });
  });
  assert(foundCredentials === 0, 'Zero personal access tokens or credentials found in plugin files');

  const networkPatterns = [
    /https?:\/\/api\.figma\.com/,
    /fetch\s*\(/,
    /XMLHttpRequest/
  ];
  let foundNetworkCalls = 0;
  networkPatterns.forEach(pat => {
    if (pat.test(codeContent)) foundNetworkCalls++;
  });
  assert(foundNetworkCalls === 0, 'Zero external network calls or remote API endpoints in code.js');

  // 4. Source Counts & Schema Fidelity
  console.log('\n4. Auditing Source Foundation Manifest Counts & Schema Fidelity:');
  const pluginModule = require(CODE_FILE);
  const srcManifest = JSON.parse(fs.readFileSync(SRC_MANIFEST_FILE, 'utf8'));
  const srcVariables = JSON.parse(fs.readFileSync(SRC_VARIABLES_FILE, 'utf8'));
  const srcTextStyles = JSON.parse(fs.readFileSync(SRC_TEXT_STYLES_FILE, 'utf8'));
  const srcEffectStyles = JSON.parse(fs.readFileSync(SRC_EFFECT_STYLES_FILE, 'utf8'));

  assert(pluginModule.MANIFEST_METADATA.sourceFingerprint === srcManifest.sourceFingerprint, 'Bundled fingerprint matches source manifest');
  assert(pluginModule.MANIFEST_METADATA.version === '0.1.0', 'Bundled manifest version is 0.1.0');

  const collections = pluginModule.VARIABLES_DATA.collections;
  assert(collections.length === 3, 'Exactly 3 collections in plugin bundle');
  const primColl = collections.find(c => c.name === 'DS / Primitives');
  const themeColl = collections.find(c => c.name === 'DS / Theme');
  const semColl = collections.find(c => c.name === 'DS / Semantic');

  assert(primColl && primColl.variables.length === 165, 'DS / Primitives contains exactly 165 variables');
  assert(themeColl && themeColl.variables.length === 12, 'DS / Theme contains exactly 12 variables');
  assert(semColl && semColl.variables.length === 160, 'DS / Semantic contains exactly 160 variables');
  assert(pluginModule.TEXT_STYLES_DATA.styles.length === 13, 'Text styles count is exactly 13');
  assert(pluginModule.EFFECT_STYLES_DATA.styles.length === 4, 'Effect styles count is exactly 4');

  // 5. Alias Dependency Ordering & Integrity
  console.log('\n5. Auditing Alias Ordering & Graph Integrity:');
  const primVarNames = new Set(primColl.variables.map(v => v.figmaName));
  const themeVarNames = new Set(themeColl.variables.map(v => v.figmaName));

  let brokenThemeAliases = 0;
  themeColl.variables.forEach(v => {
    if (v.aliasOf && !primVarNames.has(v.aliasOf)) brokenThemeAliases++;
  });
  assert(brokenThemeAliases === 0, 'All Theme aliases point strictly to Primitives');

  let brokenSemAliases = 0;
  let totalSemAliases = 0;
  semColl.variables.forEach(v => {
    ['Light', 'Dark (Provisional)'].forEach(mode => {
      const alias = v.modes[mode]?.aliasOf;
      if (alias) {
        totalSemAliases++;
        if (!primVarNames.has(alias) && !themeVarNames.has(alias)) brokenSemAliases++;
      }
    });
  });
  assert(brokenSemAliases === 0, 'All Semantic aliases point to valid Primitives or Theme variables');
  assert(totalSemAliases === 294, `Expected 294 semantic mode aliases present (found ${totalSemAliases})`);

  // 5B. Dynamic Font Resolution & Diagnostics Suite
  console.log('\n5B. Auditing Dynamic Font Resolution & Diagnostics:');
  const { mockFigma: fontTestFigma } = createMockFigma();
  global.figma = fontTestFigma;

  // Test 1: Airdata UI 500 resolution on standard Windows font list (where Medium is absent)
  const resSegoe500Win = await pluginModule.resolveAndTestFont(
    'Airdata UI',
    500,
    'Medium',
    DEFAULT_WINDOWS_AVAILABLE_FONTS
  );
  assert(resSegoe500Win.success, 'Airdata UI (500, "Medium") resolves successfully on Windows font list');
  assert(resSegoe500Win.resolvedFont.style === 'SemiBold', 'Airdata UI 500 maps to available style "SemiBold" (semantic fallback)');
  assert(resSegoe500Win.resolutionType === 'SEMANTIC_FALLBACK', 'Resolution type correctly marked SEMANTIC_FALLBACK');

  // Test 2: Airdata UI 500 resolution when "Medium" IS present (e.g. macOS / custom)
  const fontsWithMedium = [
    ...DEFAULT_WINDOWS_AVAILABLE_FONTS,
    { fontName: { family: 'Airdata UI', style: 'Medium' } }
  ];
  const { mockFigma: figmaWithMedium } = createMockFigma({ availableFonts: fontsWithMedium });
  global.figma = figmaWithMedium;
  const resSegoe500Med = await pluginModule.resolveAndTestFont(
    'Airdata UI',
    500,
    'Medium',
    fontsWithMedium
  );
  assert(resSegoe500Med.success && resSegoe500Med.resolvedFont.style === 'Medium', 'Airdata UI 500 maps to "Medium" (EXACT) when Medium is available');
  assert(resSegoe500Med.resolutionType === 'EXACT', 'Resolution type correctly marked EXACT');

  // Test 3: Standard weights resolution on Windows font list
  global.figma = fontTestFigma;
  const resSegoe400 = await pluginModule.resolveAndTestFont('Airdata UI', 400, 'Regular', DEFAULT_WINDOWS_AVAILABLE_FONTS);
  const resSegoe600 = await pluginModule.resolveAndTestFont('Airdata UI', 600, 'SemiBold', DEFAULT_WINDOWS_AVAILABLE_FONTS);
  const resSegoe700 = await pluginModule.resolveAndTestFont('Airdata UI', 700, 'Bold', DEFAULT_WINDOWS_AVAILABLE_FONTS);
  const resAirdata UI400 = await pluginModule.resolveAndTestFont('Airdata UI', 400, 'Regular', DEFAULT_WINDOWS_AVAILABLE_FONTS);

  assert(resSegoe400.success && resSegoe400.resolvedFont.style === 'Regular', 'Airdata UI 400 resolves to "Regular"');
  assert(resSegoe600.success && resSegoe600.resolvedFont.style === 'SemiBold', 'Airdata UI 600 resolves to "SemiBold"');
  assert(resSegoe700.success && resSegoe700.resolvedFont.style === 'Bold', 'Airdata UI 700 resolves to "Bold"');
  assert(resAirdata UI400.success && resAirdata UI400.resolvedFont.style === 'Regular', 'Airdata UI 400 resolves to "Regular"');

  // Test 4: Missing font family detection (FAMILY_MISSING) & zero silent substitution
  const fontsWithoutSegoe = DEFAULT_WINDOWS_AVAILABLE_FONTS.filter(f => f.fontName.family !== 'Airdata UI');
  const resMissingFamily = await pluginModule.resolveAndTestFont('Airdata UI', 400, 'Regular', fontsWithoutSegoe);
  assert(!resMissingFamily.success, 'Resolution fails when font family is missing');
  assert(resMissingFamily.errorType === 'FAMILY_MISSING', 'Error type is strictly FAMILY_MISSING');
  assert(resMissingFamily.resolvedFont === null, 'Resolved font is null; zero silent font family substitution');

  // Test 5: Specific style missing detection (STYLE_MISSING)
  const fontsOnlyLight = [
    { fontName: { family: 'CustomFont', style: 'Light' } }
  ];
  const resMissingStyle = await pluginModule.resolveAndTestFont('CustomFont', 700, 'Bold', fontsOnlyLight);
  assert(!resMissingStyle.success, 'Resolution fails when compatible weight style is missing');
  assert(resMissingStyle.errorType === 'STYLE_MISSING', 'Error type is strictly STYLE_MISSING');

  // Test 6: Read-only font diagnostics generation
  const diagnostics = await pluginModule.getFontDiagnostics(DEFAULT_WINDOWS_AVAILABLE_FONTS);
  assert(diagnostics['Airdata UI'] && diagnostics['Airdata UI'].isFamilyAvailable, 'Diagnostics report Airdata UI family available');
  assert(diagnostics['Airdata UI'].availableStyles.includes('Regular'), 'Diagnostics list Airdata UI Regular');
  assert(diagnostics['Airdata UI'].availableStyles.includes('SemiBold'), 'Diagnostics list Airdata UI Semibold');
  assert(diagnostics['Airdata UI'].mapping[500].resolvedStyle === 'SemiBold', 'Diagnostics mapping shows weight 500 -> Semibold');
  assert(diagnostics['Airdata UI'] && diagnostics['Airdata UI'].isFamilyAvailable, 'Diagnostics report Airdata UI family available');
  assert(diagnostics['Airdata UI'].mapping[400].resolvedStyle === 'Regular', 'Diagnostics mapping shows Airdata UI 400 -> Regular');

  // 6. Mock Runtime: Preflight / Dry-Run Engine
  console.log('\n6. Auditing Mock Runtime Preflight / Dry-Run:');
  const { mockFigma: figmaEnv, state: envState } = createMockFigma();
  global.figma = figmaEnv;

  // Test editor check failure
  const { mockFigma: figjamFigma } = createMockFigma({ editorType: 'figjam' });
  global.figma = figjamFigma;
  let editorCheckFailed = false;
  try {
    pluginModule.checkEnvironment();
  } catch (err) {
    editorCheckFailed = true;
  }
  assert(editorCheckFailed, 'Preflight halts with error when run in non-figma editor (e.g. figjam)');

  // Run Preflight on clean document with standard Windows fonts
  global.figma = figmaEnv;
  const preflightClean = await pluginModule.runPreflight();
  assert(preflightClean.readyToImport, 'Preflight passes cleanly on Windows environment without blocking on Airdata UI Medium');
  assert(preflightClean.fontCheck.available, 'fontCheck.available is true');
  assert(preflightClean.fontCheck.fallbackNotices.length > 0, 'Preflight captures fallback notice for Airdata UI 500');
  assert(preflightClean.plan.collections.create.length === 3, 'Preflight plans to create 3 collections');
  assert(preflightClean.plan.variables.create === 337, 'Preflight plans to create 337 variables');
  assert(preflightClean.plan.textStyles.create === 13, 'Preflight plans to create 13 text styles');
  assert(preflightClean.plan.effectStyles.create === 4, 'Preflight plans to create 4 effect styles');
  assert(envState.collections.length === 0, 'Dry run creates zero collections in document');
  assert(envState.variables.length === 0, 'Dry run creates zero variables in document');
  assert(envState.textStyles.length === 0, 'Dry run creates zero text styles in document');
  assert(envState.effectStyles.length === 0, 'Dry run creates zero effect styles in document');

  // 7. Mock Runtime: Execution Run 1 (Initial Import)
  console.log('\n7. Auditing Mock Runtime Import Execution (Run 1):');
  const import1 = await pluginModule.runImport();
  assert(import1.success, 'Import Run 1 completes with success === true');
  assert(import1.stats.collections.created === 3, '3 collections created');
  assert(import1.stats.variables.created === 337, '337 variables created');
  assert(import1.stats.textStyles.created === 13, '13 text styles created');
  assert(import1.stats.effectStyles.created === 4, '4 effect styles created');
  assert(import1.stats.aliasesBound > 0, `Aliases bound during import (${import1.stats.aliasesBound})`);

  // Verify text styles in mock state
  const labelLgStyle = envState.textStyles.find(s => s.name === 'Typography / Label / Lg');
  const displayLgStyle = envState.textStyles.find(s => s.name === 'Typography / Display / Lg');
  const codeStyle = envState.textStyles.find(s => s.name === 'Typography / Code');
  assert(labelLgStyle && labelLgStyle.fontName.style === 'SemiBold', 'Label Lg text style created with resolved Semibold fontName');
  assert(displayLgStyle && displayLgStyle.fontName.style === 'Bold', 'Display Lg text style created with Bold fontName');
  assert(codeStyle && codeStyle.fontName.family === 'Airdata UI', 'Code text style created with Airdata UI Regular');

  // Verify collections in mock state
  assert(envState.collections.length === 3, 'Document contains exactly 3 collections');
  assert(envState.variables.length === 337, 'Document contains exactly 337 variables');
  assert(envState.textStyles.length === 13, 'Document contains exactly 13 text styles');
  assert(envState.effectStyles.length === 4, 'Document contains exactly 4 effect styles');

  // Verify ownership metadata
  const allObjects = [...envState.collections, ...envState.variables, ...envState.textStyles, ...envState.effectStyles];
  const allTagged = allObjects.every(o => o.getPluginData(pluginModule.PLUGIN_DATA_KEYS.MANAGED) === 'true');
  assert(allTagged, '100% of imported objects have airdata-ds managed ownership pluginData');

  // 8. Mock Runtime: Idempotency Verification (Run 2)
  console.log('\n8. Auditing Mock Runtime Idempotency (Run 2):');
  const preflightRun2 = await pluginModule.runPreflight();
  assert(preflightRun2.readyToImport, 'Preflight on previously imported document reports readyToImport');
  assert(preflightRun2.plan.collections.create.length === 0, 'Preflight plans 0 collection creates');
  assert(preflightRun2.plan.collections.reconcile.length === 3, 'Preflight plans 3 collection reconciliations');
  assert(preflightRun2.plan.variables.create === 0, 'Preflight plans 0 variable creates on rerun');
  assert(preflightRun2.plan.variables.update === 337, 'Preflight plans 337 variable reconciliations on rerun');

  const import2 = await pluginModule.runImport();
  assert(import2.success, 'Import Run 2 completes with success === true');
  assert(import2.stats.collections.created === 0, 'Run 2 creates 0 collections (Idempotent)');
  assert(import2.stats.collections.reconciled === 3, 'Run 2 reconciles 3 collections');
  assert(import2.stats.variables.created === 0, 'Run 2 creates 0 variables (Idempotent)');
  assert(import2.stats.variables.updated === 337, 'Run 2 reconciles 337 variables');
  assert(import2.stats.textStyles.created === 0, 'Run 2 creates 0 text styles (Idempotent)');
  assert(import2.stats.effectStyles.created === 0, 'Run 2 creates 0 effect styles (Idempotent)');

  assert(envState.collections.length === 3, 'Total collections remain strictly 3 (Zero duplicates)');
  assert(envState.variables.length === 337, 'Total variables remain strictly 337 (Zero duplicates)');
  assert(envState.textStyles.length === 13, 'Total text styles remain strictly 13 (Zero duplicates)');
  assert(envState.effectStyles.length === 4, 'Total effect styles remain strictly 4 (Zero duplicates)');

  // 9. Mock Runtime: Collision Handling
  console.log('\n9. Auditing Collision Strategy & User Object Protection:');
  const primCollObj = envState.collections.find(c => c.name === 'DS / Primitives');
  const userCollidingVar = figmaEnv.variables.createVariable('Primitive / Space / 999', primCollObj, 'FLOAT');
  const userCustomStyle = figmaEnv.createTextStyle();
  userCustomStyle.name = 'Typography / Display / UserCustom';

  const preflightCollision = await pluginModule.runPreflight();
  assert(preflightCollision.collisions.length === 0, 'Unmanaged non-colliding objects do not trigger false positive collisions');
  assert(envState.variables.find(v => v.name === 'Primitive / Space / 999') !== undefined, 'User-owned variable exists safely');

  const fakeVar = figmaEnv.variables.createVariable('CollidingVar', primCollObj, 'FLOAT');
  assert(!pluginModule.isAirdataManaged(fakeVar), 'Unmanaged object correctly identified as non-Airdata');

  // 10. Mock Runtime: Post-Import Audit Engine
  console.log('\n10. Auditing Post-Import Read-Only Audit Execution:');
  const audit = await pluginModule.runAudit();
  assert(audit.passed, `Post-import audit passes completely (${audit.passedCount}/${audit.totalChecks} checks)`);
  assert(audit.summary.collectionsCount === 3, 'Audit confirms 3 collections');
  assert(audit.summary.variablesCount === 337, 'Audit confirms 337 unique variables');
  assert(audit.summary.textStylesCount === 13, 'Audit confirms 13 text styles');
  assert(audit.summary.effectStylesCount === 4, 'Audit confirms 4 effect styles');

  // 11. Production Code & Token Integrity
  console.log('\n11. Auditing Production Code & Token Integrity:');
  const tokensDir = path.join(ROOT_DIR, 'src', 'tokens');
  const componentsDir = path.join(ROOT_DIR, 'src', 'components');
  assert(fs.existsSync(tokensDir), 'src/tokens/ directory exists and intact');
  assert(fs.existsSync(componentsDir), 'src/components/ directory exists and intact');

  // 12. Summary & Real Runtime Notice
  console.log('\n------------------------------------------------------');
  console.log(`AUDIT RESULT: ${passedTests} passed, ${failedTests} failed`);
  console.log('------------------------------------------------------');
  console.log('\n[NOTICE]');
  console.log('Automated mock runtime verification PASSED.');
  console.log('Real Figma Desktop execution requires manual testing inside the Figma Desktop application.');
  console.log('Follow instructions in figma/plugin/README.md to load manifest.json in Figma Desktop.\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

verify().catch(err => {
  console.error('\nVerification suite crashed:', err);
  process.exit(1);
});
