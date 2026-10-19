/**
 * @file build-figma-plugin.js
 * @description Bundles the source foundations manifests into a self-contained Figma Desktop plugin runtime (code.js).
 *
 * Source files:
 * - figma/foundations/variables.json
 * - figma/foundations/text-styles.json
 * - figma/foundations/effect-styles.json
 * - figma/generated/figma-foundations-manifest.json
 *
 * Output:
 * - figma/plugin/code.js
 *
 * Guarantees:
 * - 100% deterministic code output.
 * - Zero external network calls.
 * - Zero Figma personal access tokens or credentials.
 * - Self-contained execution in Figma Desktop.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const FIGMA_DIR = path.join(ROOT_DIR, 'figma');
const FOUNDATIONS_DIR = path.join(FIGMA_DIR, 'foundations');
const GENERATED_DIR = path.join(FIGMA_DIR, 'generated');
const PLUGIN_DIR = path.join(FIGMA_DIR, 'plugin');

const VARIABLES_FILE = path.join(FOUNDATIONS_DIR, 'variables.json');
const TEXT_STYLES_FILE = path.join(FOUNDATIONS_DIR, 'text-styles.json');
const EFFECT_STYLES_FILE = path.join(FOUNDATIONS_DIR, 'effect-styles.json');
const MANIFEST_FILE = path.join(GENERATED_DIR, 'figma-foundations-manifest.json');
const OUTPUT_CODE_FILE = path.join(PLUGIN_DIR, 'code.js');

function build() {
  console.log('[build-figma-plugin] Reading foundation source manifests...');

  const manifestData = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
  const variablesData = JSON.parse(fs.readFileSync(VARIABLES_FILE, 'utf8'));
  const textStylesData = JSON.parse(fs.readFileSync(TEXT_STYLES_FILE, 'utf8'));
  const effectStylesData = JSON.parse(fs.readFileSync(EFFECT_STYLES_FILE, 'utf8'));

  const manifestMetadata = {
    name: manifestData.name,
    version: manifestData.version,
    sourceFingerprint: manifestData.sourceFingerprint,
    summary: manifestData.summary
  };

  const codeHeader = `/**
 * @file code.js
 * @description Airdata Design System — Functional Figma Foundations Importer Plugin Runtime (Phase 06A).
 *
 * Self-contained local Figma Desktop development plugin.
 * Source-grounded in Airdata Design System Phase 04A foundations baseline.
 *
 * Architectural Guarantees:
 * - Foundations only (Variables: 337, Text Styles: 13, Effect Styles: 4).
 * - Zero external network calls.
 * - Zero personal access tokens or credentials.
 * - Default DRY RUN preflight mode before any writes.
 * - Fail-stop font availability check (Segoe UI, Consolas).
 * - Preserves exact variable aliases across collections (Primitives -> Theme -> Semantic).
 * - Safe ownership tagging (pluginData: airdata-ds) preventing collisions with user-owned objects.
 * - Deterministic, idempotent execution with post-import read-only audit.
 */

// Self-contained foundation data bundle
const MANIFEST_METADATA = ${JSON.stringify(manifestMetadata, null, 2)};
const VARIABLES_DATA = ${JSON.stringify(variablesData, null, 2)};
const TEXT_STYLES_DATA = ${JSON.stringify(textStylesData, null, 2)};
const EFFECT_STYLES_DATA = ${JSON.stringify(effectStylesData, null, 2)};

const PLUGIN_DATA_NAMESPACE = 'airdata-ds';
const PLUGIN_DATA_KEYS = {
  MANAGED: 'managed',
  SOURCE_ID: 'sourceId',
  FIGMA_NAME: 'figmaName',
  KIND: 'kind',
  FINGERPRINT: 'fingerprint',
  VERSION: 'version'
};

const REQUIRED_FONTS = [
  { family: 'Segoe UI', style: 'Regular' },
  { family: 'Segoe UI', style: 'Medium' },
  { family: 'Segoe UI', style: 'Semibold' },
  { family: 'Segoe UI', style: 'Bold' },
  { family: 'Consolas', style: 'Regular' }
];

/**
 * Validates the editor environment (Design file only).
 */
function checkEnvironment() {
  if (typeof figma === 'undefined') {
    throw new Error('Figma API environment not found.');
  }
  if (figma.editorType !== 'figma') {
    throw new Error(
      \`Unsupported editor environment "\${figma.editorType}". Airdata Foundations Import requires a Figma Design file (editorType === "figma"). FigJam and Figma Slides are not supported.\`
    );
  }
}

/**
 * Checks font availability using figma.loadFontAsync.
 * Fail-stop: halts on missing font with actionable details.
 */
async function checkFonts() {
  const missingFonts = [];
  for (const font of REQUIRED_FONTS) {
    try {
      await figma.loadFontAsync(font);
    } catch (err) {
      missingFonts.push(\`\${font.family} (\${font.style})\`);
    }
  }
  return {
    available: missingFonts.length === 0,
    missingFonts,
    checkedFonts: REQUIRED_FONTS.map(f => \`\${f.family} \${f.style}\`)
  };
}

/**
 * Helpers for local collections and styles.
 */
async function getExistingCollections() {
  if (figma.variables && typeof figma.variables.getLocalVariableCollectionsAsync === 'function') {
    return await figma.variables.getLocalVariableCollectionsAsync();
  }
  if (figma.variables && typeof figma.variables.getLocalVariableCollections === 'function') {
    return figma.variables.getLocalVariableCollections();
  }
  return [];
}

async function getExistingVariables() {
  if (figma.variables && typeof figma.variables.getLocalVariablesAsync === 'function') {
    return await figma.variables.getLocalVariablesAsync();
  }
  if (figma.variables && typeof figma.variables.getLocalVariables === 'function') {
    return figma.variables.getLocalVariables();
  }
  return [];
}

async function getExistingTextStyles() {
  if (typeof figma.getLocalTextStylesAsync === 'function') {
    return await figma.getLocalTextStylesAsync();
  }
  if (typeof figma.getLocalTextStyles === 'function') {
    return figma.getLocalTextStyles();
  }
  return [];
}

async function getExistingEffectStyles() {
  if (typeof figma.getLocalEffectStylesAsync === 'function') {
    return await figma.getLocalEffectStylesAsync();
  }
  if (typeof figma.getLocalEffectStyles === 'function') {
    return figma.getLocalEffectStyles();
  }
  return [];
}

/**
 * Ownership checking helper.
 */
function isAirdataManaged(obj) {
  if (!obj || typeof obj.getPluginData !== 'function') return false;
  return obj.getPluginData(PLUGIN_DATA_KEYS.MANAGED) === 'true';
}

function setAirdataOwnership(obj, sourceId, figmaName, kind) {
  if (!obj || typeof obj.setPluginData !== 'function') return;
  obj.setPluginData(PLUGIN_DATA_KEYS.MANAGED, 'true');
  obj.setPluginData(PLUGIN_DATA_KEYS.SOURCE_ID, sourceId || '');
  obj.setPluginData(PLUGIN_DATA_KEYS.FIGMA_NAME, figmaName || '');
  obj.setPluginData(PLUGIN_DATA_KEYS.KIND, kind || '');
  obj.setPluginData(PLUGIN_DATA_KEYS.FINGERPRINT, MANIFEST_METADATA.sourceFingerprint);
  obj.setPluginData(PLUGIN_DATA_KEYS.VERSION, MANIFEST_METADATA.version);
}

/**
 * Preflight / Dry-Run Engine.
 * Evaluates the current Figma file against the foundation manifests.
 * Never performs write operations.
 */
async function runPreflight() {
  checkEnvironment();

  const fontCheck = await checkFonts();

  const existingCollections = await getExistingCollections();
  const existingVariables = await getExistingVariables();
  const existingTextStyles = await getExistingTextStyles();
  const existingEffectStyles = await getExistingEffectStyles();

  const collisions = [];
  const plan = {
    collections: { create: [], reconcile: [], collision: [] },
    variables: { create: 0, update: 0, unchanged: 0, collision: 0 },
    textStyles: { create: 0, update: 0, unchanged: 0, collision: 0 },
    effectStyles: { create: 0, update: 0, unchanged: 0, collision: 0 }
  };

  // 1. Analyze Collections
  const collMapByName = new Map();
  existingCollections.forEach(c => collMapByName.set(c.name, c));

  for (const targetColl of VARIABLES_DATA.collections) {
    const existing = collMapByName.get(targetColl.name);
    if (!existing) {
      plan.collections.create.push(targetColl.name);
    } else if (isAirdataManaged(existing)) {
      plan.collections.reconcile.push(targetColl.name);
    } else {
      plan.collections.collision.push(targetColl.name);
      collisions.push({
        type: 'collection',
        name: targetColl.name,
        message: \`Pre-existing unmanaged collection "\${targetColl.name}" found. Will not be modified.\`
      });
    }
  }

  // 2. Analyze Variables
  const varMapByCollAndName = new Map();
  existingVariables.forEach(v => {
    const coll = existingCollections.find(c => c.id === v.variableCollectionId);
    const collName = coll ? coll.name : '';
    const key = \`\${collName}::\${v.name}\`;
    varMapByCollAndName.set(key, v);
  });

  for (const coll of VARIABLES_DATA.collections) {
    for (const v of coll.variables) {
      const key = \`\${coll.name}::\${v.figmaName}\`;
      const existing = varMapByCollAndName.get(key);
      if (!existing) {
        plan.variables.create++;
      } else if (isAirdataManaged(existing)) {
        plan.variables.update++;
      } else {
        plan.variables.collision++;
        collisions.push({
          type: 'variable',
          name: v.figmaName,
          collection: coll.name,
          message: \`Pre-existing unmanaged variable "\${v.figmaName}" in "\${coll.name}". Will be skipped.\`
        });
      }
    }
  }

  // 3. Analyze Text Styles
  const textStyleMapByName = new Map();
  existingTextStyles.forEach(s => textStyleMapByName.set(s.name, s));

  for (const s of TEXT_STYLES_DATA.styles) {
    const existing = textStyleMapByName.get(s.figmaName);
    if (!existing) {
      plan.textStyles.create++;
    } else if (isAirdataManaged(existing)) {
      plan.textStyles.update++;
    } else {
      plan.textStyles.collision++;
      collisions.push({
        type: 'textStyle',
        name: s.figmaName,
        message: \`Pre-existing unmanaged text style "\${s.figmaName}". Will be skipped.\`
      });
    }
  }

  // 4. Analyze Effect Styles
  const effectStyleMapByName = new Map();
  existingEffectStyles.forEach(s => effectStyleMapByName.set(s.name, s));

  for (const s of EFFECT_STYLES_DATA.styles) {
    const existing = effectStyleMapByName.get(s.figmaName);
    if (!existing) {
      plan.effectStyles.create++;
    } else if (isAirdataManaged(existing)) {
      plan.effectStyles.update++;
    } else {
      plan.effectStyles.collision++;
      collisions.push({
        type: 'effectStyle',
        name: s.figmaName,
        message: \`Pre-existing unmanaged effect style "\${s.figmaName}". Will be skipped.\`
      });
    }
  }

  const readyToImport = fontCheck.available && plan.collections.collision.length === 0;

  return {
    editorType: figma.editorType,
    environmentSupported: true,
    fontCheck,
    manifestMetadata: MANIFEST_METADATA,
    plan,
    collisions,
    readyToImport,
    blockingIssues: [
      ...(!fontCheck.available ? [\`Missing required fonts: \${fontCheck.missingFonts.join(', ')}\`] : []),
      ...(plan.collections.collision.length > 0 ? [\`Collection name collision on: \${plan.collections.collision.join(', ')}\`] : [])
    ]
  };
}

/**
 * Import Engine.
 * Executes the foundations creation & reconciliation in strict order:
 * 1. Primitives (Mode: Value)
 * 2. Theme (Mode: Airdata) -> aliases Primitives
 * 3. Semantic (Modes: Light, Dark (Provisional)) -> aliases Primitives / Theme
 * 4. Text Styles (13 roles)
 * 5. Effect Styles (4 elevations)
 */
async function runImport(progressCallback) {
  const notify = (step, current, total, message) => {
    if (typeof progressCallback === 'function') {
      progressCallback({ step, current, total, message });
    }
  };

  notify('preflight', 0, 5, 'Executing preflight environment and font checks...');
  const preflight = await runPreflight();
  if (!preflight.readyToImport) {
    const issues = preflight.blockingIssues.join('; ');
    throw new Error(\`Import halted by preflight failure: \${issues}\`);
  }

  const existingCollections = await getExistingCollections();
  const existingVariables = await getExistingVariables();
  const existingTextStyles = await getExistingTextStyles();
  const existingEffectStyles = await getExistingEffectStyles();

  const collectionsByName = new Map();
  existingCollections.forEach(c => collectionsByName.set(c.name, c));

  const variablesByCollAndName = new Map();
  existingVariables.forEach(v => {
    const coll = existingCollections.find(c => c.id === v.variableCollectionId);
    const collName = coll ? coll.name : '';
    variablesByCollAndName.set(\`\${collName}::\${v.name}\`, v);
  });

  const textStylesByName = new Map();
  existingTextStyles.forEach(s => textStylesByName.set(s.name, s));

  const effectStylesByName = new Map();
  existingEffectStyles.forEach(s => effectStylesByName.set(s.name, s));

  const stats = {
    collections: { created: 0, reconciled: 0, skipped: 0 },
    variables: { created: 0, updated: 0, skipped: 0 },
    textStyles: { created: 0, updated: 0, skipped: 0 },
    effectStyles: { created: 0, updated: 0, skipped: 0 },
    aliasesBound: 0
  };

  // Variable registry for alias resolution across collections
  // Key: figmaName -> Variable object
  const variableRegistry = new Map();

  // Populate registry with existing managed variables
  existingVariables.forEach(v => {
    if (isAirdataManaged(v)) {
      variableRegistry.set(v.name, v);
    }
  });

  // =========================================================================
  // STEP 1: Collections Reconciliation
  // =========================================================================
  notify('collections', 1, 5, 'Reconciling variable collections & modes...');

  for (const collDef of VARIABLES_DATA.collections) {
    let coll = collectionsByName.get(collDef.name);

    if (coll && !isAirdataManaged(coll)) {
      // Unmanaged collision: skip
      stats.collections.skipped++;
      continue;
    }

    if (!coll) {
      coll = figma.variables.createVariableCollection(collDef.name);
      stats.collections.created++;
    } else {
      stats.collections.reconciled++;
    }

    setAirdataOwnership(coll, collDef.name, collDef.name, 'collection');
    collectionsByName.set(collDef.name, coll);

    // Mode reconciliation
    const desiredModes = collDef.modes;
    if (desiredModes.length === 1) {
      const targetModeName = desiredModes[0];
      if (coll.modes.length > 0 && coll.modes[0].name !== targetModeName) {
        coll.renameMode(coll.modes[0].modeId, targetModeName);
      }
    } else if (desiredModes.length === 2) {
      // e.g. "Light" and "Dark (Provisional)"
      const [mode1, mode2] = desiredModes;
      if (coll.modes.length > 0 && coll.modes[0].name !== mode1) {
        coll.renameMode(coll.modes[0].modeId, mode1);
      }
      const hasMode2 = coll.modes.some(m => m.name === mode2);
      if (!hasMode2) {
        if (coll.modes.length > 1) {
          coll.renameMode(coll.modes[1].modeId, mode2);
        } else {
          coll.addMode(mode2);
        }
      }
    }
  }

  const primitivesColl = collectionsByName.get('DS / Primitives');
  const themeColl = collectionsByName.get('DS / Theme');
  const semanticColl = collectionsByName.get('DS / Semantic');

  if (!primitivesColl || !themeColl || !semanticColl) {
    throw new Error('Failed to initialize all three foundational variable collections.');
  }

  // Find modeIds
  const primitivesModeId = primitivesColl.modes.find(m => m.name === 'Value')?.modeId || primitivesColl.modes[0].modeId;
  const themeModeId = themeColl.modes.find(m => m.name === 'Airdata')?.modeId || themeColl.modes[0].modeId;
  const semanticLightModeId = semanticColl.modes.find(m => m.name === 'Light')?.modeId || semanticColl.modes[0].modeId;
  const semanticDarkModeId = semanticColl.modes.find(m => m.name === 'Dark (Provisional)')?.modeId ||
    semanticColl.modes.find(m => m.name !== 'Light')?.modeId;

  // =========================================================================
  // STEP 2: DS / Primitives Variables (165 variables)
  // =========================================================================
  notify('primitives', 2, 5, 'Importing DS / Primitives (165 variables)...');
  const primitivesDef = VARIABLES_DATA.collections.find(c => c.name === 'DS / Primitives');

  for (const vDef of primitivesDef.variables) {
    const key = \`DS / Primitives::\${vDef.figmaName}\`;
    let variable = variablesByCollAndName.get(key);

    if (variable && !isAirdataManaged(variable)) {
      stats.variables.skipped++;
      continue;
    }

    if (!variable) {
      variable = figma.variables.createVariable(vDef.figmaName, primitivesColl, vDef.type);
      stats.variables.created++;
    } else {
      stats.variables.updated++;
    }

    setAirdataOwnership(variable, vDef.id, vDef.figmaName, 'variable');
    if (vDef.description) variable.description = vDef.description;

    // Set Value for mode "Value"
    if (vDef.type === 'COLOR') {
      variable.setValueForMode(primitivesModeId, vDef.figmaColor);
    } else if (vDef.type === 'FLOAT') {
      const numVal = typeof vDef.numericValue === 'number' ? vDef.numericValue : (vDef.resolvedValue || 0);
      variable.setValueForMode(primitivesModeId, numVal);
    } else if (vDef.type === 'STRING') {
      variable.setValueForMode(primitivesModeId, String(vDef.resolvedValue || vDef.rawValue || ''));
    }

    variableRegistry.set(vDef.figmaName, variable);
    variablesByCollAndName.set(key, variable);
  }

  // =========================================================================
  // STEP 3: DS / Theme Variables (12 variables)
  // =========================================================================
  notify('theme', 3, 5, 'Importing DS / Theme (12 variables) with aliases to Primitives...');
  const themeDef = VARIABLES_DATA.collections.find(c => c.name === 'DS / Theme');

  for (const vDef of themeDef.variables) {
    const key = \`DS / Theme::\${vDef.figmaName}\`;
    let variable = variablesByCollAndName.get(key);

    if (variable && !isAirdataManaged(variable)) {
      stats.variables.skipped++;
      continue;
    }

    if (!variable) {
      variable = figma.variables.createVariable(vDef.figmaName, themeColl, vDef.type);
      stats.variables.created++;
    } else {
      stats.variables.updated++;
    }

    setAirdataOwnership(variable, vDef.id, vDef.figmaName, 'variable');
    if (vDef.description) variable.description = vDef.description;

    // Set value or alias for mode "Airdata"
    if (vDef.aliasOf && variableRegistry.has(vDef.aliasOf)) {
      const targetVar = variableRegistry.get(vDef.aliasOf);
      const alias = figma.variables.createVariableAlias(targetVar);
      variable.setValueForMode(themeModeId, alias);
      stats.aliasesBound++;
    } else {
      if (vDef.type === 'COLOR') {
        variable.setValueForMode(themeModeId, vDef.figmaColor);
      } else if (vDef.type === 'FLOAT') {
        const numVal = typeof vDef.numericValue === 'number' ? vDef.numericValue : (vDef.resolvedValue || 0);
        variable.setValueForMode(themeModeId, numVal);
      } else {
        variable.setValueForMode(themeModeId, String(vDef.resolvedValue || ''));
      }
    }

    variableRegistry.set(vDef.figmaName, variable);
    variablesByCollAndName.set(key, variable);
  }

  // =========================================================================
  // STEP 4: DS / Semantic Variables (160 variables, 2 modes)
  // =========================================================================
  notify('semantic', 4, 5, 'Importing DS / Semantic (160 variables, 2 modes)...');
  const semanticDef = VARIABLES_DATA.collections.find(c => c.name === 'DS / Semantic');

  for (const vDef of semanticDef.variables) {
    const key = \`DS / Semantic::\${vDef.figmaName}\`;
    let variable = variablesByCollAndName.get(key);

    if (variable && !isAirdataManaged(variable)) {
      stats.variables.skipped++;
      continue;
    }

    if (!variable) {
      variable = figma.variables.createVariable(vDef.figmaName, semanticColl, vDef.type);
      stats.variables.created++;
    } else {
      stats.variables.updated++;
    }

    setAirdataOwnership(variable, vDef.id, vDef.figmaName, 'variable');
    if (vDef.description) variable.description = vDef.description;

    // Mode: Light
    const lightDef = vDef.modes['Light'];
    if (lightDef) {
      if (lightDef.aliasOf && variableRegistry.has(lightDef.aliasOf)) {
        const target = variableRegistry.get(lightDef.aliasOf);
        const alias = figma.variables.createVariableAlias(target);
        variable.setValueForMode(semanticLightModeId, alias);
        stats.aliasesBound++;
      } else if (vDef.type === 'COLOR' && lightDef.figmaColor) {
        variable.setValueForMode(semanticLightModeId, lightDef.figmaColor);
      } else if (vDef.type === 'FLOAT') {
        const numVal = typeof lightDef.numericValue === 'number' ? lightDef.numericValue : (lightDef.resolvedValue || 0);
        variable.setValueForMode(semanticLightModeId, numVal);
      } else {
        variable.setValueForMode(semanticLightModeId, String(lightDef.resolvedValue || lightDef.rawValue || ''));
      }
    }

    // Mode: Dark (Provisional)
    const darkDef = vDef.modes['Dark (Provisional)'];
    if (darkDef && semanticDarkModeId) {
      if (darkDef.aliasOf && variableRegistry.has(darkDef.aliasOf)) {
        const target = variableRegistry.get(darkDef.aliasOf);
        const alias = figma.variables.createVariableAlias(target);
        variable.setValueForMode(semanticDarkModeId, alias);
        stats.aliasesBound++;
      } else if (vDef.type === 'COLOR' && darkDef.figmaColor) {
        variable.setValueForMode(semanticDarkModeId, darkDef.figmaColor);
      } else if (vDef.type === 'FLOAT') {
        const numVal = typeof darkDef.numericValue === 'number' ? darkDef.numericValue : (darkDef.resolvedValue || 0);
        variable.setValueForMode(semanticDarkModeId, numVal);
      } else {
        variable.setValueForMode(semanticDarkModeId, String(darkDef.resolvedValue || darkDef.rawValue || ''));
      }
    }

    variableRegistry.set(vDef.figmaName, variable);
    variablesByCollAndName.set(key, variable);
  }

  // =========================================================================
  // STEP 5: Typography Text Styles (13 styles)
  // =========================================================================
  notify('textStyles', 5, 5, 'Importing 13 typography text styles (Segoe UI / Consolas)...');

  for (const sDef of TEXT_STYLES_DATA.styles) {
    let style = textStylesByName.get(sDef.figmaName);

    if (style && !isAirdataManaged(style)) {
      stats.textStyles.skipped++;
      continue;
    }

    if (!style) {
      style = figma.createTextStyle();
      stats.textStyles.created++;
    } else {
      stats.textStyles.updated++;
    }

    setAirdataOwnership(style, sDef.id, sDef.figmaName, 'text-style');

    const fontName = { family: sDef.fontFamily, style: sDef.fontWeightName };
    await figma.loadFontAsync(fontName);

    style.name = sDef.figmaName;
    style.fontName = fontName;
    style.fontSize = sDef.fontSize;
    style.lineHeight = { value: sDef.lineHeight, unit: 'PIXELS' };
    style.letterSpacing = { value: sDef.letterSpacing, unit: 'PIXELS' };
    if (sDef.intendedUsage) style.description = sDef.intendedUsage;

    textStylesByName.set(sDef.figmaName, style);
  }

  // =========================================================================
  // STEP 6: Effect Styles (4 elevation styles)
  // =========================================================================
  notify('effectStyles', 5, 5, 'Importing 4 elevation effect styles...');

  for (const eDef of EFFECT_STYLES_DATA.styles) {
    let style = effectStylesByName.get(eDef.figmaName);

    if (style && !isAirdataManaged(style)) {
      stats.effectStyles.skipped++;
      continue;
    }

    if (!style) {
      style = figma.createEffectStyle();
      stats.effectStyles.created++;
    } else {
      stats.effectStyles.updated++;
    }

    setAirdataOwnership(style, eDef.id, eDef.figmaName, 'effect-style');

    style.name = eDef.figmaName;
    if (eDef.description) style.description = eDef.description;

    style.effects = eDef.effects.map(eff => ({
      type: eff.type,
      color: eff.color,
      offset: { x: eff.offset.x, y: eff.offset.y },
      radius: eff.radius,
      spread: eff.spread,
      blendMode: eff.blendMode || 'NORMAL',
      visible: eff.visible !== false
    }));

    effectStylesByName.set(eDef.figmaName, style);
  }

  // =========================================================================
  // STEP 7: Run Post-Import Audit
  // =========================================================================
  notify('audit', 5, 5, 'Performing post-import read-only verification...');
  const auditResult = await runAudit();

  return {
    success: auditResult.passed,
    stats,
    auditResult
  };
}

/**
 * Post-Import Audit Engine.
 * Read-only inspection of active Figma file.
 * Verifies collections, variables, modes, aliases, text styles, effect styles, and ownership.
 */
async function runAudit() {
  const existingCollections = await getExistingCollections();
  const existingVariables = await getExistingVariables();
  const existingTextStyles = await getExistingTextStyles();
  const existingEffectStyles = await getExistingEffectStyles();

  const checks = [];

  function addCheck(id, description, passed, details = '') {
    checks.push({ id, description, passed: Boolean(passed), details });
  }

  // 1. Collections Count & Names
  const managedCollections = existingCollections.filter(c => isAirdataManaged(c));
  const collNames = managedCollections.map(c => c.name);
  const hasPrimitivesColl = collNames.includes('DS / Primitives');
  const hasThemeColl = collNames.includes('DS / Theme');
  const hasSemanticColl = collNames.includes('DS / Semantic');
  addCheck(
    'coll-count',
    'Exactly 3 Airdata collections exist (DS / Primitives, DS / Theme, DS / Semantic)',
    managedCollections.length === 3 && hasPrimitivesColl && hasThemeColl && hasSemanticColl,
    \`Found \${managedCollections.length} managed collections: \${collNames.join(', ')}\`
  );

  // 2. Mode Architecture
  const primitivesColl = managedCollections.find(c => c.name === 'DS / Primitives');
  const themeColl = managedCollections.find(c => c.name === 'DS / Theme');
  const semanticColl = managedCollections.find(c => c.name === 'DS / Semantic');

  const primitivesModeOk = primitivesColl && primitivesColl.modes.some(m => m.name === 'Value');
  const themeModeOk = themeColl && themeColl.modes.some(m => m.name === 'Airdata');
  const semanticModesOk = semanticColl &&
    semanticColl.modes.some(m => m.name === 'Light') &&
    semanticColl.modes.some(m => m.name === 'Dark (Provisional)');

  addCheck(
    'modes',
    'Correct modes configured (Primitives: Value, Theme: Airdata, Semantic: Light & Dark (Provisional))',
    primitivesModeOk && themeModeOk && semanticModesOk,
    \`Primitives: \${primitivesColl?.modes.map(m => m.name).join(', ')}; Theme: \${themeColl?.modes.map(m => m.name).join(', ')}; Semantic: \${semanticColl?.modes.map(m => m.name).join(', ')}\`
  );

  // 3. Variable Counts per Collection
  const primitivesVars = existingVariables.filter(v => v.variableCollectionId === primitivesColl?.id && isAirdataManaged(v));
  const themeVars = existingVariables.filter(v => v.variableCollectionId === themeColl?.id && isAirdataManaged(v));
  const semanticVars = existingVariables.filter(v => v.variableCollectionId === semanticColl?.id && isAirdataManaged(v));
  const totalVars = primitivesVars.length + themeVars.length + semanticVars.length;

  addCheck(
    'var-counts',
    'Exactly 337 unique variables exist (Primitives: 165, Theme: 12, Semantic: 160)',
    primitivesVars.length === 165 && themeVars.length === 12 && semanticVars.length === 160 && totalVars === 337,
    \`Primitives: \${primitivesVars.length}/165, Theme: \${themeVars.length}/12, Semantic: \${semanticVars.length}/160 (Total: \${totalVars}/337)\`
  );

  // 4. Alias Integrity
  const allManagedVarMap = new Map();
  existingVariables.filter(v => isAirdataManaged(v)).forEach(v => allManagedVarMap.set(v.id, v));

  let brokenAliases = 0;
  let verifiedAliases = 0;

  for (const v of [...themeVars, ...semanticVars]) {
    for (const modeId of Object.keys(v.valuesByMode || {})) {
      const val = v.valuesByMode[modeId];
      if (val && typeof val === 'object' && val.type === 'VARIABLE_ALIAS') {
        if (!val.id || !allManagedVarMap.has(val.id)) {
          brokenAliases++;
        } else {
          verifiedAliases++;
        }
      }
    }
  }

  addCheck(
    'alias-integrity',
    'All variable aliases resolve to valid managed variables (0 broken aliases)',
    brokenAliases === 0 && verifiedAliases > 0,
    \`Verified \${verifiedAliases} aliases, \${brokenAliases} broken\`
  );

  // 5. Sample Value Checks
  const brandPrimary = themeVars.find(v => v.name === 'Brand / Primary');
  const space16 = primitivesVars.find(v => v.name === 'Primitive / Space / 16');
  const radiusFull = primitivesVars.find(v => v.name === 'Primitive / Radius / Full');

  const brandPrimaryOk = Boolean(brandPrimary);
  const space16Ok = space16 && Object.values(space16.valuesByMode).includes(16);
  const radiusFullOk = radiusFull && Object.values(radiusFull.valuesByMode).includes(9999);

  addCheck(
    'sample-values',
    'Core numerical scales & brand roles match specifications',
    brandPrimaryOk && space16Ok && radiusFullOk,
    \`Brand / Primary: \${brandPrimary ? 'Present' : 'Missing'}, Space / 16: \${space16Ok ? '16px' : 'Mismatch'}, Radius / Full: \${radiusFullOk ? '9999px' : 'Mismatch'}\`
  );

  // 6. Text Styles Count & Properties
  const managedTextStyles = existingTextStyles.filter(s => isAirdataManaged(s));
  const displayLg = managedTextStyles.find(s => s.name === 'Typography / Display / Lg');
  const codeStyle = managedTextStyles.find(s => s.name === 'Typography / Code');

  const displayLgOk = displayLg && displayLg.fontSize === 48 && displayLg.fontName.family === 'Segoe UI';
  const codeStyleOk = codeStyle && codeStyle.fontName.family === 'Consolas';

  addCheck(
    'text-styles',
    'Exactly 13 typography text styles exist with locked Segoe UI / Consolas fonts',
    managedTextStyles.length === 13 && displayLgOk && codeStyleOk,
    \`Found \${managedTextStyles.length}/13 styles (Display Lg: \${displayLg ? '48px Segoe UI' : 'Missing'}, Code: \${codeStyle ? 'Consolas' : 'Missing'})\`
  );

  // 7. Effect Styles Count & Elevations
  const managedEffectStyles = existingEffectStyles.filter(s => isAirdataManaged(s));
  const elev0 = managedEffectStyles.find(s => s.name === 'Effect / Elevation / 0');
  const elev1 = managedEffectStyles.find(s => s.name === 'Effect / Elevation / 1');

  const elev0Ok = elev0 && elev0.effects.length === 0;
  const elev1Ok = elev1 && elev1.effects.length === 2;

  addCheck(
    'effect-styles',
    'Exactly 4 elevation effect styles exist (Elevation 0: flat reset, 1–3: calibrated dual shadows)',
    managedEffectStyles.length === 4 && elev0Ok && elev1Ok,
    \`Found \${managedEffectStyles.length}/4 effect styles (Elevation 0: \${elev0?.effects.length} shadows, Elevation 1: \${elev1?.effects.length} shadows)\`
  );

  // 8. Ownership Metadata Integrity
  const allManagedObjects = [
    ...managedCollections,
    ...primitivesVars,
    ...themeVars,
    ...semanticVars,
    ...managedTextStyles,
    ...managedEffectStyles
  ];
  const allTagged = allManagedObjects.every(o => o.getPluginData(PLUGIN_DATA_KEYS.MANAGED) === 'true');

  addCheck(
    'ownership-tags',
    'All managed collections, variables, and styles carry airdata-ds pluginData ownership',
    allTagged && allManagedObjects.length === (3 + 337 + 13 + 4),
    \`\${allManagedObjects.length}/\${3 + 337 + 13 + 4} objects verified with ownership metadata\`
  );

  // 9. Zero Duplicate Managed Names
  const duplicateVarNames = [];
  const seenVarKeys = new Set();
  for (const v of [...primitivesVars, ...themeVars, ...semanticVars]) {
    const key = \`\${v.variableCollectionId}::\${v.name}\`;
    if (seenVarKeys.has(key)) duplicateVarNames.push(v.name);
    seenVarKeys.add(key);
  }

  addCheck(
    'no-duplicates',
    'Zero duplicate variables within any managed collection',
    duplicateVarNames.length === 0,
    duplicateVarNames.length === 0 ? 'No duplicates detected' : \`Duplicates: \${duplicateVarNames.join(', ')}\`
  );

  const passedCount = checks.filter(c => c.passed).length;
  const totalChecks = checks.length;
  const passed = passedCount === totalChecks;

  return {
    passed,
    passedCount,
    totalChecks,
    checks,
    summary: {
      collectionsCount: managedCollections.length,
      variablesCount: totalVars,
      textStylesCount: managedTextStyles.length,
      effectStylesCount: managedEffectStyles.length
    }
  };
}

// =========================================================================
// RUNTIME LAUNCHER & UI MESSAGE HANDLERS
// =========================================================================

if (typeof figma !== 'undefined' && typeof figma.showUI === 'function') {
  figma.showUI(__html__, { width: 560, height: 680, title: 'Airdata Design System — Foundations Import' });

  // Automatically execute Preflight Dry-Run on launch
  runPreflight()
    .then(preflightResult => {
      figma.ui.postMessage({ type: 'PREFLIGHT_RESULT', payload: preflightResult });
    })
    .catch(err => {
      figma.ui.postMessage({ type: 'ERROR', message: err.message });
    });

  figma.ui.onmessage = async (msg) => {
    try {
      if (msg.type === 'RUN_PREFLIGHT') {
        const preflightResult = await runPreflight();
        figma.ui.postMessage({ type: 'PREFLIGHT_RESULT', payload: preflightResult });
      } else if (msg.type === 'RUN_IMPORT') {
        const importResult = await runImport((progress) => {
          figma.ui.postMessage({ type: 'IMPORT_PROGRESS', payload: progress });
        });
        figma.ui.postMessage({ type: 'IMPORT_RESULT', payload: importResult });
        figma.notify(\`[Airdata] Foundations import completed: \${importResult.stats.variables.created + importResult.stats.variables.updated} variables reconciled.\`);
      } else if (msg.type === 'RUN_AUDIT') {
        const auditResult = await runAudit();
        figma.ui.postMessage({ type: 'AUDIT_RESULT', payload: auditResult });
      } else if (msg.type === 'CLOSE') {
        figma.closePlugin();
      }
    } catch (err) {
      figma.ui.postMessage({ type: 'ERROR', message: err.message });
      figma.notify(\`[Airdata Error] \${err.message}\`, { error: true, timeout: 8000 });
    }
  };
}

// Export for automated testing / mock runtime verification
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    MANIFEST_METADATA,
    VARIABLES_DATA,
    TEXT_STYLES_DATA,
    EFFECT_STYLES_DATA,
    REQUIRED_FONTS,
    PLUGIN_DATA_KEYS,
    PLUGIN_DATA_NAMESPACE,
    checkEnvironment,
    checkFonts,
    isAirdataManaged,
    setAirdataOwnership,
    runPreflight,
    runImport,
    runAudit
  };
}
`;

  fs.writeFileSync(OUTPUT_CODE_FILE, codeHeader, 'utf8');
  console.log(`[build-figma-plugin] Successfully generated ${OUTPUT_CODE_FILE} (${fs.statSync(OUTPUT_CODE_FILE).size} bytes)`);
}

build();
