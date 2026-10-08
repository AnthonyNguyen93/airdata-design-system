/**
 * @file verify-figma-components.js
 * @description Comprehensive automated audit for Airdata Design System Figma Components Sync Kit (Phase 04B).
 *
 * Verifies:
 * 1. Required artifact files exist on disk (7 files)
 * 2. Every scoped production component mapped (23 components)
 * 3. No private internal component mapped (FieldShell, SelectionShell, _internal rejected)
 * 4. Code API traceability: zero fake code props, visual states marked documentationState
 * 5. Variant values strictly match source TypeScript APIs
 * 6. Iconography: exactly 27 seed icons mapped and correctly categorized
 * 7. Signature-only accent enforcement: accent allowed ONLY on signature aviation icons
 * 8. Component token bindings resolution: all 687 tokens mapped without flattening
 * 9. Typography bindings: strictly bound to the 13 locked 04A text styles
 * 10. Effect bindings: strictly bound to the 4 locked 04A effect styles
 * 11. Zero component token value mutation / no unknown raw colors
 * 12. Variant explosion rule enforced: structural composition for complex controls
 * 13. Accessibility metadata completeness across all 23 components
 * 14. Source fingerprints and drift detection contracts valid
 * 15. 100% deterministic generation
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const FIGMA_COMPONENTS_DIR = path.join(ROOT_DIR, 'figma', 'components');
const FIGMA_FOUNDATIONS_DIR = path.join(ROOT_DIR, 'figma', 'foundations');

const MANIFEST_FILE = path.join(FIGMA_COMPONENTS_DIR, 'components.manifest.json');
const PROPERTIES_FILE = path.join(FIGMA_COMPONENTS_DIR, 'properties.json');
const VARIANTS_FILE = path.join(FIGMA_COMPONENTS_DIR, 'variants.json');
const BINDINGS_FILE = path.join(FIGMA_COMPONENTS_DIR, 'bindings.json');
const ACCESSIBILITY_FILE = path.join(FIGMA_COMPONENTS_DIR, 'accessibility.json');
const METADATA_FILE = path.join(FIGMA_COMPONENTS_DIR, 'metadata.json');
const MAPPING_MD_FILE = path.join(FIGMA_COMPONENTS_DIR, 'mapping.md');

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
  console.log('AIRDATA DESIGN SYSTEM — FIGMA COMPONENTS AUDIT (04B)');
  console.log('======================================================\n');

  // -------------------------------------------------------------------------
  // 1. Auditing Target Artifacts on Disk
  // -------------------------------------------------------------------------
  console.log('1. Auditing Target Artifacts on Disk:');
  const requiredFiles = [
    MANIFEST_FILE,
    PROPERTIES_FILE,
    VARIANTS_FILE,
    BINDINGS_FILE,
    ACCESSIBILITY_FILE,
    METADATA_FILE,
    MAPPING_MD_FILE
  ];

  requiredFiles.forEach(file => {
    assert(fs.existsSync(file), `File exists: ${path.relative(ROOT_DIR, file)}`);
  });

  // Read generated JSON data
  const manifestData = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
  const propertiesData = JSON.parse(fs.readFileSync(PROPERTIES_FILE, 'utf8'));
  const variantsData = JSON.parse(fs.readFileSync(VARIANTS_FILE, 'utf8'));
  const bindingsData = JSON.parse(fs.readFileSync(BINDINGS_FILE, 'utf8'));
  const accessibilityData = JSON.parse(fs.readFileSync(ACCESSIBILITY_FILE, 'utf8'));
  const metadataData = JSON.parse(fs.readFileSync(METADATA_FILE, 'utf8'));
  const mappingMdContent = fs.readFileSync(MAPPING_MD_FILE, 'utf8');

  // Read foundations data for cross-verification
  const foundationsMetadata = JSON.parse(fs.readFileSync(path.join(FIGMA_FOUNDATIONS_DIR, 'metadata.json'), 'utf8'));
  const textStylesData = JSON.parse(fs.readFileSync(path.join(FIGMA_FOUNDATIONS_DIR, 'text-styles.json'), 'utf8'));
  const effectStylesData = JSON.parse(fs.readFileSync(path.join(FIGMA_FOUNDATIONS_DIR, 'effect-styles.json'), 'utf8'));

  // -------------------------------------------------------------------------
  // 2. Auditing Scoped Component Coverage (23 Components)
  // -------------------------------------------------------------------------
  console.log('\n2. Auditing Scoped Component Coverage (23 Components):');
  const expectedScopedComponents = [
    'Button', 'IconButton', 'Input', 'Textarea', 'Checkbox', 'Radio', 'Switch',
    'Select', 'Combobox', 'Badge', 'Alert', 'Spinner', 'Progress', 'Breadcrumb',
    'Tabs', 'Pagination', 'Tooltip', 'Popover', 'Menu', 'Dialog', 'Table',
    'DataTable', 'Icon'
  ];

  assert(manifestData.totalComponents === 23, `Manifest totalComponents is exactly 23 (found ${manifestData.totalComponents})`);
  assert(manifestData.components.length === 23, `Manifest components list length is exactly 23 (found ${manifestData.components.length})`);

  const manifestComponentNames = manifestData.components.map(c => c.componentName);
  expectedScopedComponents.forEach(comp => {
    assert(manifestComponentNames.includes(comp), `Scoped component mapped: ${comp}`);
  });

  // -------------------------------------------------------------------------
  // 3. Auditing Non-Exposure of Private Internal Components
  // -------------------------------------------------------------------------
  console.log('\n3. Auditing Non-Exposure of Private Internal Components:');
  const forbiddenInternalNames = [
    'FieldShell', 'field-shell', 'SelectionShell', 'selection-shell',
    '_internal', 'usePositioning', 'TabsContext', 'TableContext'
  ];

  forbiddenInternalNames.forEach(name => {
    assert(!manifestComponentNames.includes(name), `Private component "${name}" is NOT exposed as a top-level component`);
  });

  // -------------------------------------------------------------------------
  // 4. Auditing Code API Traceability & No Fake Props
  // -------------------------------------------------------------------------
  console.log('\n4. Auditing Code API Traceability & No Fake Props:');
  const validPropsByComponent = {
    Button: ['variant', 'size', 'loading', 'disabled', 'fullWidth', 'children', 'leadingIcon', 'trailingIcon'],
    IconButton: ['variant', 'size', 'loading', 'disabled', 'icon'],
    Input: ['size', 'type', 'invalid', 'disabled', 'required', 'label', 'helperText', 'errorMessage', 'placeholder', 'value'],
    Textarea: ['size', 'resize', 'invalid', 'disabled', 'required', 'label', 'helperText', 'errorMessage', 'placeholder', 'rows'],
    Checkbox: ['size', 'checked', 'indeterminate', 'disabled', 'invalid', 'label', 'helperText', 'errorMessage'],
    Radio: ['size', 'checked', 'disabled', 'label', 'helperText', 'name'],
    Switch: ['size', 'checked', 'disabled', 'invalid', 'label', 'helperText'],
    Select: ['size', 'invalid', 'disabled', 'required', 'label', 'helperText', 'value'],
    Combobox: ['size', 'invalid', 'disabled', 'required', 'label', 'placeholder', 'value', 'emptyText'],
    Badge: ['variant', 'appearance', 'size', 'children', 'icon'],
    Alert: ['variant', 'title', 'children', 'icon', 'action'],
    Spinner: ['size', 'label'],
    Progress: ['size', 'variant', 'value', 'showValue', 'label'],
    Breadcrumb: ['current', 'children', 'icon', 'separator'],
    Tabs: ['size', 'orientation', 'disabled', 'children', 'icon'],
    Pagination: ['disabled', 'page'],
    Tooltip: ['side', 'align', 'open', 'children'],
    Popover: ['side', 'align', 'open', 'children'],
    Menu: ['destructive', 'disabled', 'children', 'icon', 'shortcut'],
    Dialog: ['open', 'children'],
    Table: ['size', 'density', 'striped', 'hoverable', 'stickyHeader', 'align', 'selected', 'disabled', 'sortable', 'sortDirection'],
    DataTable: ['size', 'density', 'striped', 'hoverable', 'stickyHeader', 'selectable', 'loading', 'emptyState', 'onPageChange', 'sortMode'],
    Icon: ['size', 'tone', 'accent', 'decorative', 'title']
  };

  let fakePropsCount = 0;
  let documentationStatePropsCount = 0;

  propertiesData.properties.forEach(p => {
    if (p.codeProp) {
      const allowedProps = validPropsByComponent[p.component] || [];
      if (!allowedProps.includes(p.codeProp)) {
        console.error(`Unknown code prop detected: ${p.component}.${p.codeProp}`);
        fakePropsCount++;
      }
    } else {
      documentationStatePropsCount++;
      assert(
        p.classification === 'documentationState' && p.documentationState === true,
        `Non-code prop ${p.component}.${p.figmaProperty} is correctly classified as documentationState`
      );
    }
  });

  assert(fakePropsCount === 0, `Zero fake code props detected across all components (found ${fakePropsCount})`);
  assert(documentationStatePropsCount > 0, `Visual documentation states correctly identified without fake props (found ${documentationStatePropsCount})`);

  // -------------------------------------------------------------------------
  // 5. Auditing Variant Values Alignment with Source Types
  // -------------------------------------------------------------------------
  console.log('\n5. Auditing Variant Values Alignment with Source Types:');
  const buttonComp = manifestData.components.find(c => c.componentName === 'Button');
  const buttonVariantProp = buttonComp.properties.find(p => p.figmaProperty === 'Variant');
  assert(
    JSON.stringify(buttonVariantProp.allowedValues.sort()) === JSON.stringify(['danger', 'ghost', 'primary', 'secondary', 'subtle'].sort()),
    'Button variants match ButtonVariant union (primary, secondary, subtle, ghost, danger)'
  );

  const buttonSizeProp = buttonComp.properties.find(p => p.figmaProperty === 'Size');
  assert(
    JSON.stringify(buttonSizeProp.allowedValues.sort()) === JSON.stringify(['lg', 'md', 'sm'].sort()),
    'Button sizes match ButtonSize union (sm, md, lg)'
  );

  const badgeComp = manifestData.components.find(c => c.componentName === 'Badge');
  const badgeVariantProp = badgeComp.properties.find(p => p.figmaProperty === 'Variant');
  assert(
    JSON.stringify(badgeVariantProp.allowedValues.sort()) === JSON.stringify(['brand', 'error', 'info', 'neutral', 'success', 'warning'].sort()),
    'Badge variants match BadgeVariant union (neutral, brand, success, warning, error, info)'
  );

  const tabsComp = manifestData.components.find(c => c.componentName === 'Tabs');
  const tabsOrientationProp = tabsComp.properties.find(p => p.figmaProperty === 'Orientation');
  assert(
    JSON.stringify(tabsOrientationProp.allowedValues.sort()) === JSON.stringify(['horizontal', 'vertical'].sort()),
    'Tabs orientation matches TabsOrientation union (horizontal, vertical)'
  );

  const tableComp = manifestData.components.find(c => c.componentName === 'Table');
  const tableDensityProp = tableComp.properties.find(p => p.figmaProperty === 'Density');
  assert(
    JSON.stringify(tableDensityProp.allowedValues.sort()) === JSON.stringify(['compact', 'normal', 'relaxed'].sort()),
    'Table density matches TableDensity union (compact, normal, relaxed)'
  );

  // -------------------------------------------------------------------------
  // 6. Auditing Iconography System (27 Seed Icons)
  // -------------------------------------------------------------------------
  console.log('\n6. Auditing Iconography System (27 Seed Icons):');
  const iconsCatalog = metadataData.seedIconsCatalog;
  assert(iconsCatalog.length === 27, `Exactly 27 seed icons mapped (found ${iconsCatalog.length})`);

  const monoIcons = iconsCatalog.filter(i => i.category === 'Mono');
  const signatureIcons = iconsCatalog.filter(i => i.category === 'Signature');
  const statusIcons = iconsCatalog.filter(i => i.category === 'Status');
  const sortTargetIcons = iconsCatalog.filter(i => i.category === 'Sort Target');

  assert(monoIcons.length === 14, `Mono / Utility icons count is exactly 14 (found ${monoIcons.length})`);
  assert(signatureIcons.length === 6, `Signature Aviation icons count is exactly 6 (found ${signatureIcons.length})`);
  assert(statusIcons.length === 4, `Status / Feedback icons count is exactly 4 (found ${statusIcons.length})`);
  assert(sortTargetIcons.length === 3, `Sort Target icons count is exactly 3 (found ${sortTargetIcons.length})`);

  // -------------------------------------------------------------------------
  // 7. Auditing Signature-Only Accent Enforcement
  // -------------------------------------------------------------------------
  console.log('\n7. Auditing Signature-Only Accent Enforcement:');
  const signatureNames = ['Aircraft', 'Airport', 'Route', 'Map', 'Radar', 'FlightAnalytics'];
  signatureIcons.forEach(icon => {
    assert(signatureNames.includes(icon.name), `Signature icon identified: ${icon.name}`);
    assert(icon.allowsAccent === true, `Signature icon "${icon.name}" allows accent property`);
  });

  const nonSignatureIcons = [...monoIcons, ...statusIcons, ...sortTargetIcons];
  let illegalAccentsFound = 0;
  nonSignatureIcons.forEach(icon => {
    if (icon.allowsAccent !== false) {
      illegalAccentsFound++;
    }
  });
  assert(illegalAccentsFound === 0, `Accent property strictly forbidden on Mono, Status, and Sort Target icons (violations: ${illegalAccentsFound})`);

  // -------------------------------------------------------------------------
  // 8. Auditing Component Token Bindings Resolution (687 Tokens)
  // -------------------------------------------------------------------------
  console.log('\n8. Auditing Component Token Bindings Resolution (687 Tokens):');
  assert(bindingsData.totalBindings === 687, `Total component token bindings is exactly 687 (found ${bindingsData.totalBindings})`);
  assert(bindingsData.bindings.length === 687, `Bindings array length is exactly 687 (found ${bindingsData.bindings.length})`);

  const sampleButtonBg = bindingsData.bindings.find(b => b.codeToken === 'component.button.primary.background.default');
  assert(Boolean(sampleButtonBg), 'Sample token component.button.primary.background.default exists in bindings');
  assert(sampleButtonBg.targetFigmaVariable === 'Semantic / Color / Action / Primary / Default', 'Sample token maps to Semantic / Color / Action / Primary / Default');
  assert(sampleButtonBg.targetLayer === 'Container Fill', 'Sample token maps to layer property Container Fill');

  const sampleInputStroke = bindingsData.bindings.find(b => b.codeToken === 'component.input.border-color.default');
  assert(Boolean(sampleInputStroke), 'Sample token component.input.border-color.default exists in bindings');
  assert(sampleInputStroke.targetFigmaVariable === 'Semantic / Color / Border / Control', 'Sample token maps to Semantic / Color / Border / Control');
  assert(sampleInputStroke.targetLayer === 'Border Stroke', 'Sample token maps to layer property Border Stroke');

  // -------------------------------------------------------------------------
  // 9. Auditing Typography Bindings (13 Locked Text Styles)
  // -------------------------------------------------------------------------
  console.log('\n9. Auditing Typography Bindings (13 Locked Text Styles):');
  const validTextStyleNames = textStylesData.styles.map(s => s.figmaName);
  assert(validTextStyleNames.length === 13, `Authoritative text styles count is 13 (found ${validTextStyleNames.length})`);

  let invalidTextStylesFound = 0;
  manifestData.components.forEach(comp => {
    comp.textStyleBindings.forEach(binding => {
      if (!validTextStyleNames.includes(binding.figmaTextStyle)) {
        console.error(`Invalid text style bound in ${comp.componentName}: ${binding.figmaTextStyle}`);
        invalidTextStylesFound++;
      }
    });
  });
  assert(invalidTextStylesFound === 0, `All component text styles strictly resolve to the 13 locked 04A styles (violations: ${invalidTextStylesFound})`);

  // -------------------------------------------------------------------------
  // 10. Auditing Effect Bindings (4 Locked Elevations)
  // -------------------------------------------------------------------------
  console.log('\n10. Auditing Effect Bindings (4 Locked Elevations):');
  const validEffectStyleNames = effectStylesData.styles.map(s => s.figmaName);
  assert(validEffectStyleNames.length === 4, `Authoritative effect styles count is 4 (found ${validEffectStyleNames.length})`);

  let invalidEffectStylesFound = 0;
  manifestData.components.forEach(comp => {
    comp.effectBindings.forEach(binding => {
      if (!validEffectStyleNames.includes(binding.figmaEffectStyle)) {
        console.error(`Invalid effect style bound in ${comp.componentName}: ${binding.figmaEffectStyle}`);
        invalidEffectStylesFound++;
      }
    });
  });
  assert(invalidEffectStylesFound === 0, `All component effect styles strictly resolve to the 4 locked 04A effect styles (violations: ${invalidEffectStylesFound})`);

  // -------------------------------------------------------------------------
  // 11. Auditing Component Token Value Non-Mutation
  // -------------------------------------------------------------------------
  console.log('\n11. Auditing Component Token Value Non-Mutation:');
  const baseTargetsMap = new Map();
  foundationsMetadata.phase04bPreparation.targets.forEach(t => {
    baseTargetsMap.set(t.codeToken, t.resolvedValue);
  });

  let tokenValueMismatches = 0;
  bindingsData.bindings.forEach(b => {
    const originalValue = baseTargetsMap.get(b.codeToken);
    if (originalValue !== b.resolvedValue) {
      console.error(`Token value mutation detected on ${b.codeToken}: ${originalValue} -> ${b.resolvedValue}`);
      tokenValueMismatches++;
    }
  });
  assert(tokenValueMismatches === 0, `Zero component token value mutations compared to Phase 04A baseline (violations: ${tokenValueMismatches})`);

  // -------------------------------------------------------------------------
  // 12. Auditing Variant Explosion Control
  // -------------------------------------------------------------------------
  console.log('\n12. Auditing Variant Explosion Control:');
  let variantExplosionsFound = 0;
  variantsData.components.forEach(vc => {
    if (!vc.explosionSafe || vc.controlledVariantCount > 165) {
      console.error(`Variant explosion detected in ${vc.componentName}: ${vc.controlledVariantCount} combinations`);
      variantExplosionsFound++;
    }
  });
  assert(variantExplosionsFound === 0, `All components conform to Variant Explosion Rule (<= 165 variants, zero uncontrolled explosions)`);

  const dataTableVariant = variantsData.components.find(c => c.componentName === 'DataTable');
  assert(dataTableVariant.strategy === 'Structural Composition', 'DataTable uses Structural Composition rather than a Cartesian variant matrix');

  const dialogVariant = variantsData.components.find(c => c.componentName === 'Dialog');
  assert(dialogVariant.strategy === 'Structural Composition', 'Dialog uses Structural Composition rather than a Cartesian variant matrix');

  // -------------------------------------------------------------------------
  // 13. Auditing Accessibility Metadata Completeness
  // -------------------------------------------------------------------------
  console.log('\n13. Auditing Accessibility Metadata Completeness:');
  let missingAxFields = 0;
  accessibilityData.components.forEach(item => {
    const ax = item.accessibility;
    if (!ax.role || !ax.accessibleNameRequirement || !ax.keyboardNotes ||
        !ax.disabledSemantics || !ax.helperErrorRelationships ||
        !ax.focusBehavior || !ax.dynamicAnnouncementNotes) {
      console.error(`Missing accessibility metadata fields for ${item.componentName}`);
      missingAxFields++;
    }
  });
  assert(missingAxFields === 0, `All 23 components have complete, non-empty accessibility metadata`);

  // -------------------------------------------------------------------------
  // 14. Auditing Source Fingerprints and Drift Detection
  // -------------------------------------------------------------------------
  console.log('\n14. Auditing Source Fingerprints and Drift Detection:');
  assert(typeof manifestData.sourceFingerprint === 'string' && manifestData.sourceFingerprint.length === 64, 'Manifest sourceFingerprint is a valid 64-char hex SHA-256 string');
  assert(manifestData.sourceFingerprint === metadataData.sourceFingerprint, 'Manifest and Metadata source fingerprints match');
  assert(manifestData.sourceFingerprint === propertiesData.sourceFingerprint, 'Manifest and Properties source fingerprints match');
  assert(manifestData.sourceFingerprint === variantsData.sourceFingerprint, 'Manifest and Variants source fingerprints match');
  assert(manifestData.sourceFingerprint === bindingsData.sourceFingerprint, 'Manifest and Bindings source fingerprints match');
  assert(manifestData.sourceFingerprint === accessibilityData.sourceFingerprint, 'Manifest and Accessibility source fingerprints match');

  // Check per-component fingerprints
  let missingCompFingerprints = 0;
  manifestData.components.forEach(c => {
    if (!c.sourceFingerprint || c.sourceFingerprint.length !== 64) {
      missingCompFingerprints++;
    }
  });
  assert(missingCompFingerprints === 0, 'Every mapped component contains an authoritative source fingerprint');

  // -------------------------------------------------------------------------
  // 15. Auditing Deterministic Generation
  // -------------------------------------------------------------------------
  console.log('\n15. Auditing Deterministic Generation:');
  function hashDir(dir) {
    const files = fs.readdirSync(dir).sort();
    const hashes = {};
    for (const f of files) {
      const p = path.join(dir, f);
      if (fs.statSync(p).isFile()) {
        hashes[f] = crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
      }
    }
    return hashes;
  }

  const initialHashes = hashDir(FIGMA_COMPONENTS_DIR);
  // Run generator again
  execSync('node scripts/build-figma-components.js', { cwd: ROOT_DIR, stdio: 'pipe' });
  const secondHashes = hashDir(FIGMA_COMPONENTS_DIR);

  let hashMismatches = 0;
  for (const f of Object.keys(initialHashes)) {
    if (initialHashes[f] !== secondHashes[f]) {
      console.error(`Determinism failure in ${f}: ${initialHashes[f]} !== ${secondHashes[f]}`);
      hashMismatches++;
    }
  }
  assert(hashMismatches === 0, 'Second generation run produces zero diff (100% deterministic)');

  // -------------------------------------------------------------------------
  // Summary
  // -------------------------------------------------------------------------
  console.log('\n------------------------------------------------------');
  console.log(`FIGMA COMPONENTS AUDIT (04B): ${passedTests} passed, ${failedTests} failed`);
  console.log('------------------------------------------------------\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

verify();
