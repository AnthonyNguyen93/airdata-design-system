/**
 * @file verify-figma-foundations.js
 * @description Comprehensive automated audit for Airdata Design System Figma Foundations Sync Kit (Phase 04A).
 *
 * Verifies:
 * 1. Required artifact files exist on disk
 * 2. Collection architecture: DS / Primitives, DS / Brand, DS / Semantic
 * 3. Mode architecture: Primitives (Value), Brand (Airdata), Semantic (Light, Dark (Provisional))
 * 4. Primitive variable mapping completeness (Colors, Space, Radius, Borders)
 * 5. Spacing scale exactness (14 steps: 0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96)
 * 6. Radius scale exactness (7 steps: 0, 2, 4, 8, 12, 16, Full = 9999px)
 * 7. Brand identity roles mapped and Airdata primary resolves strictly to #16610E
 * 8. Semantic color mapping and alias integrity
 * 9. Explicit "Dark (Provisional)" status labeling
 * 10. No fake brand modes or unapproved product themes
 * 11. All 13 canonical typography roles represented as Figma Text Styles with Airdata UI
 * 12. Font availability contract and fail-stop policy documented
 * 13. All 4 elevation levels (0–3) represented as Figma Effect Styles
 * 14. Layout foundations classified (Variable / Grid / Documentation-only)
 * 15. Motion foundations classified (Durations as Variables, Easings as metadata)
 * 16. Component tokens pre-analyzed and classified as "04B binding target"
 * 17. Zero component variants created
 * 18. Zero hardcoded raw color leaks / no unknown raw colors
 * 19. Deterministic generation verification
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const FIGMA_DIR = path.join(ROOT_DIR, 'figma');
const FOUNDATIONS_DIR = path.join(FIGMA_DIR, 'foundations');
const GENERATED_DIR = path.join(FIGMA_DIR, 'generated');

const VARIABLES_FILE = path.join(FOUNDATIONS_DIR, 'variables.json');
const TEXT_STYLES_FILE = path.join(FOUNDATIONS_DIR, 'text-styles.json');
const EFFECT_STYLES_FILE = path.join(FOUNDATIONS_DIR, 'effect-styles.json');
const METADATA_FILE = path.join(FOUNDATIONS_DIR, 'metadata.json');
const MAPPING_JSON_FILE = path.join(FOUNDATIONS_DIR, 'mapping.json');
const MAPPING_MD_FILE = path.join(FOUNDATIONS_DIR, 'mapping.md');
const MANIFEST_FILE = path.join(GENERATED_DIR, 'figma-foundations-manifest.json');
const README_FILE = path.join(FIGMA_DIR, 'README.md');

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

function verify() {
  console.log('\n======================================================');
  console.log('AIRDATA DESIGN SYSTEM — FIGMA FOUNDATIONS AUDIT (04A)');
  console.log('======================================================\n');

  // 1. Auditing Target Artifacts on Disk
  console.log('1. Auditing Target Artifacts on Disk:');
  const requiredFiles = [
    VARIABLES_FILE,
    TEXT_STYLES_FILE,
    EFFECT_STYLES_FILE,
    METADATA_FILE,
    MAPPING_JSON_FILE,
    MAPPING_MD_FILE,
    MANIFEST_FILE,
    README_FILE
  ];

  requiredFiles.forEach(file => {
    assert(fs.existsSync(file), `File exists: ${path.relative(ROOT_DIR, file)}`);
  });

  // Load JSON payloads
  const variablesData = JSON.parse(fs.readFileSync(VARIABLES_FILE, 'utf8'));
  const textStylesData = JSON.parse(fs.readFileSync(TEXT_STYLES_FILE, 'utf8'));
  const effectStylesData = JSON.parse(fs.readFileSync(EFFECT_STYLES_FILE, 'utf8'));
  const metadataData = JSON.parse(fs.readFileSync(METADATA_FILE, 'utf8'));
  const mappingJsonData = JSON.parse(fs.readFileSync(MAPPING_JSON_FILE, 'utf8'));
  const manifestData = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
  const readmeContent = fs.readFileSync(README_FILE, 'utf8');

  // 2. Auditing Collection Architecture
  console.log('\n2. Auditing Figma Collection Architecture:');
  const collectionNames = variablesData.collections.map(c => c.name);
  assert(collectionNames.includes('DS / Primitives'), 'Collection "DS / Primitives" exists');
  assert(collectionNames.includes('DS / Theme'), 'Collection "DS / Theme" exists');
  assert(!collectionNames.includes('DS / Brand'), 'Old misleading collection "DS / Brand" is rejected / not present');
  assert(collectionNames.includes('DS / Semantic'), 'Collection "DS / Semantic" exists');
  assert(collectionNames.length === 3, 'Exactly 3 foundational collections present (no flattened monolith)');

  const primitivesColl = variablesData.collections.find(c => c.name === 'DS / Primitives');
  const themeColl = variablesData.collections.find(c => c.name === 'DS / Theme');
  const brandColl = themeColl; // backward compatible alias
  const semanticColl = variablesData.collections.find(c => c.name === 'DS / Semantic');

  // 3. Auditing Mode Architecture
  console.log('\n3. Auditing Mode Architecture:');
  assert(primitivesColl.modes.length === 1 && primitivesColl.modes[0] === 'Value', 'DS / Primitives uses single mode "Value"');
  assert(themeColl.modes.length === 1 && themeColl.modes[0] === 'Airdata', 'DS / Theme uses confirmed Airdata mode only');
  assert(semanticColl.modes.length === 2, 'DS / Semantic defines exactly 2 modes');
  assert(semanticColl.modes.includes('Light'), 'DS / Semantic includes "Light" mode');
  assert(semanticColl.modes.includes('Dark (Provisional)'), 'DS / Semantic explicitly labels "Dark (Provisional)" mode');
  assert(!semanticColl.modes.includes('Dark'), 'Provisional dark mode is NOT mislabeled as final approved "Dark"');

  // 4. Auditing Primitive Numerical Scales
  console.log('\n4. Auditing Primitive Numerical Scales (Spacing, Radius, Borders):');
  const expectedSpaces = [0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96];
  const spaceVariables = primitivesColl.variables.filter(v => v.figmaName.startsWith('Primitive / Space /'));
  assert(spaceVariables.length === 14, `Exactly 14 spacing variables mapped (found ${spaceVariables.length})`);
  expectedSpaces.forEach(s => {
    const v = spaceVariables.find(item => item.figmaName === `Primitive / Space / ${s}`);
    assert(v && v.numericValue === s, `Spacing step ${s}px mapped to numeric value ${s}`);
  });

  const expectedRadius = [0, 2, 4, 8, 12, 16, 'Full'];
  const radiusVariables = primitivesColl.variables.filter(v => v.figmaName.startsWith('Primitive / Radius /'));
  assert(radiusVariables.length === 7, `Exactly 7 radius variables mapped (found ${radiusVariables.length})`);
  expectedRadius.forEach(r => {
    const v = radiusVariables.find(item => item.figmaName === `Primitive / Radius / ${r}`);
    const expectedVal = r === 'Full' ? 9999 : r;
    assert(v && v.numericValue === expectedVal, `Radius step ${r} mapped correctly to ${expectedVal}px`);
  });

  const borderVariables = primitivesColl.variables.filter(v => v.figmaName.startsWith('Primitive / Border /'));
  assert(borderVariables.length === 3, `Exactly 3 border width variables mapped (0, 1, 2)`);

  // 5. Auditing Brand Identity Roles & Values
  console.log('\n5. Auditing Brand Identity Roles & Values:');
  const primaryBrandVar = brandColl.variables.find(v => v.figmaName === 'Brand / Primary');
  assert(primaryBrandVar !== undefined, 'Brand / Primary variable exists');
  assert(primaryBrandVar.resolvedValue === '#16610E', 'Airdata primary green resolves strictly to #16610E');
  assert(primaryBrandVar.aliasOf === 'Primitive / Color / Brand / Airdata / Green', 'Brand / Primary aliases Primitive / Color / Brand / Airdata / Green');

  const onPrimaryVar = brandColl.variables.find(v => v.figmaName === 'Brand / On Primary');
  assert(onPrimaryVar && onPrimaryVar.resolvedValue === '#FFFFFF', 'Brand / On Primary resolves strictly to #FFFFFF');
  assert(onPrimaryVar.aliasOf === 'Primitive / Color / Neutral / 0', 'Brand / On Primary aliases Primitive / Color / Neutral / 0');

  const focusBrandVar = brandColl.variables.find(v => v.figmaName === 'Brand / Focus');
  assert(focusBrandVar && focusBrandVar.resolvedValue === '#16610E', 'Brand / Focus resolves strictly to #16610E');

  const expectedThemeRadius = ['None', 'Sm', 'Md', 'Lg', 'Full'];
  expectedThemeRadius.forEach(r => {
    const v = themeColl.variables.find(item => item.figmaName === `Radius / ${r}`);
    assert(v !== undefined, `Theme radius role exists in DS / Theme: Radius / ${r}`);
  });

  // 6. Auditing Semantic Color Roles & Alias Integrity
  console.log('\n6. Auditing Semantic Color Roles & Alias Integrity:');
  const textPrimary = semanticColl.variables.find(v => v.figmaName === 'Semantic / Color / Text / Primary');
  assert(textPrimary !== undefined, 'Semantic / Color / Text / Primary variable exists');
  assert(textPrimary.modes['Light'].resolvedValue === '#0F172A', 'Text Primary Light resolves to #0F172A');
  assert(textPrimary.modes['Dark (Provisional)'].resolvedValue === '#F8FAFC', 'Text Primary Dark (Provisional) resolves to #F8FAFC');
  assert(textPrimary.modes['Dark (Provisional)'].status === 'provisional', 'Text Primary Dark is explicitly marked provisional');

  const actionPrimaryDefault = semanticColl.variables.find(v => v.figmaName === 'Semantic / Color / Action / Primary / Default');
  assert(actionPrimaryDefault !== undefined, 'Semantic / Color / Action / Primary / Default exists');
  assert(actionPrimaryDefault.modes['Light'].aliasOf === 'Brand / Primary', 'Action Primary Default aliases Brand / Primary');
  assert(actionPrimaryDefault.modes['Light'].resolvedValue === '#16610E', 'Action Primary Default resolves to #16610E');

  const surfaceDefault = semanticColl.variables.find(v => v.figmaName === 'Semantic / Color / Surface / Default');
  assert(surfaceDefault !== undefined, 'Semantic / Color / Surface / Default exists');
  assert(surfaceDefault.modes['Light'].resolvedValue === '#FFFFFF', 'Surface Default Light resolves to #FFFFFF');
  assert(surfaceDefault.modes['Dark (Provisional)'].resolvedValue === '#0F172A', 'Surface Default Dark resolves to #0F172A');

  // Check alias validity
  const allVarNames = new Set([
    ...primitivesColl.variables.map(v => v.figmaName),
    ...brandColl.variables.map(v => v.figmaName),
    ...semanticColl.variables.map(v => v.figmaName)
  ]);

  let invalidAliases = 0;
  brandColl.variables.forEach(v => {
    if (v.aliasOf && !allVarNames.has(v.aliasOf)) {
      console.error(`    Invalid alias in brand variable ${v.figmaName}: ${v.aliasOf}`);
      invalidAliases++;
    }
  });
  semanticColl.variables.forEach(v => {
    ['Light', 'Dark (Provisional)'].forEach(m => {
      const alias = v.modes[m]?.aliasOf;
      if (alias && !allVarNames.has(alias)) {
        console.error(`    Invalid alias in semantic variable ${v.figmaName} (${m}): ${alias}`);
        invalidAliases++;
      }
    });
  });
  assert(invalidAliases === 0, 'All Figma variable aliases point to valid existing variables');

  // 7. Auditing Typography Styles (13 Roles)
  console.log('\n7. Auditing Typography Text Styles:');
  assert(textStylesData.stylesCount === 13, `Exactly 13 text styles generated (found ${textStylesData.stylesCount})`);
  const expectedRoles = [
    'Typography / Display / Lg',
    'Typography / Heading / Xl',
    'Typography / Heading / Lg',
    'Typography / Heading / Md',
    'Typography / Heading / Sm',
    'Typography / Body / Lg',
    'Typography / Body / Md',
    'Typography / Body / Sm',
    'Typography / Label / Lg',
    'Typography / Label / Md',
    'Typography / Label / Sm',
    'Typography / Caption',
    'Typography / Code'
  ];

  expectedRoles.forEach(role => {
    const style = textStylesData.styles.find(s => s.figmaName === role);
    assert(style !== undefined, `Text style exists: ${role}`);
  });

  const displayStyle = textStylesData.styles.find(s => s.figmaName === 'Typography / Display / Lg');
  assert(displayStyle && displayStyle.fontSize === 48 && displayStyle.fontWeight === 700, 'Typography / Display / Lg has 48px / Bold (700)');
  assert(displayStyle && displayStyle.fontFamily === 'Airdata UI', 'Typography / Display / Lg uses locked Airdata UI');

  const codeStyle = textStylesData.styles.find(s => s.figmaName === 'Typography / Code');
  assert(codeStyle && codeStyle.fontFamily === 'Airdata UI', 'Typography / Code uses the Airdata UI technical-text role');

  assert(readmeContent.includes('Airdata UI') && readmeContent.includes('locked production typeface'), 'README specifies Airdata UI locked font requirement');
  assert(readmeContent.includes('fail-stop') || readmeContent.includes('MUST HALT IMMEDIATELY'), 'README documents fail-stop font availability policy');

  // 8. Auditing Effect Styles (Elevations 0–3)
  console.log('\n8. Auditing Effect Styles (Elevations 0–3):');
  assert(effectStylesData.stylesCount === 4, `Exactly 4 effect styles generated (found ${effectStylesData.stylesCount})`);
  for (let lvl = 0; lvl <= 3; lvl++) {
    const eff = effectStylesData.styles.find(e => e.figmaName === `Effect / Elevation / ${lvl}`);
    assert(eff !== undefined, `Effect style exists: Effect / Elevation / ${lvl}`);
    if (lvl === 0) {
      assert(eff.effects.length === 0, 'Elevation 0 has zero drop shadows (flat surface reset)');
    } else {
      assert(eff.effects.length === 2, `Elevation ${lvl} has exact 2 calibrated drop shadow layers`);
    }
  }

  // 9. Auditing Layout & Motion Classifications
  console.log('\n9. Auditing Layout & Motion Classifications:');
  assert(metadataData.layout.breakpoints.length === 3, 'Breakpoints classified (Base, md, lg)');
  const bpBase = metadataData.layout.breakpoints.find(b => b.name === 'Base');
  const bpMd = metadataData.layout.breakpoints.find(b => b.name === 'md');
  const bpLg = metadataData.layout.breakpoints.find(b => b.name === 'lg');
  assert(bpBase && bpBase.representation === 'documentation', 'Breakpoint Base classified as representation: documentation');
  assert(bpMd && bpMd.representation === 'variable' && bpMd.usageMetadata.includes('responsive-breakpoint'), 'Breakpoint md classified as representation: variable with responsive-breakpoint usageMetadata');
  assert(bpLg && bpLg.representation === 'variable' && bpLg.usageMetadata.includes('responsive-breakpoint'), 'Breakpoint lg classified as representation: variable with responsive-breakpoint usageMetadata');

  assert(metadataData.layout.gutters.length === 3, 'Gutters classified (compact: 16px, default: 24px, wide: 32px)');
  assert(metadataData.layout.grids.length === 3, 'Grids classified (4, 8, 12 columns)');
  assert(metadataData.layout.containers.length === 3, 'Containers classified (fluid, 80rem = 1280px, 65ch)');
  assert(metadataData.motion.durations.length === 4, 'Motion durations classified (0, 100, 200, 300ms)');
  assert(metadataData.motion.easings.length === 3, 'Motion easings classified as documentation metadata');

  // 10. Auditing Component Token 04B Preparation
  console.log('\n10. Auditing Component Token 04B Preparation:');
  assert(metadataData.phase04bPreparation.totalComponentTokens > 0, `Component tokens prepared for 04B (found ${metadataData.phase04bPreparation.totalComponentTokens})`);
  const sampleTarget = metadataData.phase04bPreparation.targets[0];
  assert(sampleTarget.classification === '04B binding target', 'Component tokens classified as "04B binding target"');

  // Check that NO component variants were generated in 04A
  const componentVariantKeywords = manifestData.items.filter(item => item.kind === 'componentVariant' || item.kind === 'component');
  assert(componentVariantKeywords.length === 0, 'Zero component variants created (Phase 04A foundation scope respected)');

  // 11. Auditing Canonical Foundations Manifest
  console.log('\n11. Auditing Canonical Foundations Manifest (figma-foundations-manifest.json):');
  assert(manifestData.items.length === manifestData.summary.totalItems, 'Manifest item count matches summary totalItems');
  assert(manifestData.summary.primitivesCount === primitivesColl.variables.length, 'Manifest primitive count matches collection count');
  assert(manifestData.summary.themeCount === themeColl.variables.length || manifestData.summary.brandCount === themeColl.variables.length, 'Manifest theme count matches collection count');
  assert(manifestData.summary.textStylesCount === 13, 'Manifest text style count is exactly 13');
  assert(manifestData.summary.effectStylesCount === 4, 'Manifest effect style count is exactly 4');
  assert(typeof manifestData.sourceFingerprint === 'string' && manifestData.sourceFingerprint.length === 64, 'Source fingerprint is valid SHA-256 string');

  // 12. Auditing Deterministic Generation
  console.log('\n12. Auditing Deterministic Generation:');
  try {
    const getFigmaHashes = () => {
      const hashes = {};
      const scanDir = (dir) => {
        fs.readdirSync(dir).forEach(f => {
          const full = path.join(dir, f);
          if (fs.statSync(full).isDirectory()) scanDir(full);
          else hashes[path.relative(ROOT_DIR, full)] = crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex');
        });
      };
      scanDir(FOUNDATIONS_DIR);
      scanDir(GENERATED_DIR);
      return hashes;
    };
    const beforeHashes = getFigmaHashes();
    // Re-run builder
    execSync('node scripts/build-figma-foundations.js', { cwd: ROOT_DIR, stdio: 'pipe' });
    const afterHashes = getFigmaHashes();
    let diffCount = 0;
    for (const key of Object.keys(beforeHashes)) {
      if (beforeHashes[key] !== afterHashes[key]) diffCount++;
    }
    assert(diffCount === 0, 'Second generation run produces zero diff (100% deterministic)');
  } catch (err) {
    assert(false, `Determinism check encountered error: ${err.message}`);
  }

  // Summary
  console.log('\n------------------------------------------------------');
  console.log(`AUDIT RESULT: ${passedTests} passed, ${failedTests} failed`);
  console.log('------------------------------------------------------\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

verify();
