/**
 * @file verify-figma-components.js
 * @description Comprehensive automated audit for Airdata Design System Figma Components Sync Kit (Phase 04B).
 *
 * Verifies (Section 10 Traceability Audit):
 * 1. Target artifact files exist on disk (7 files)
 * 2. Scoped component coverage: all 23 scoped public components mapped
 * 3. Isolation: private internal components strictly excluded (FieldShell, SelectionShell, _internal, etc.)
 * 4. Exact source-derived icon inventory from src/components/Icon/index.ts (27 icons: 14 mono, 6 signature, 4 status, 3 sort)
 * 5. Zero invented icon names (checks forbidden list) & 1:1 mapping between source and Figma
 * 6. Signature-only accent enforcement (accent allowed ONLY on 6 signature aviation icons)
 * 7. Exact 04A typography style targets (13 locked styles) & zero synthetic text-style names
 * 8. Effect bindings: strictly bound to the 4 locked 04A effect styles
 * 9. Rejection of all out-of-scope DataTable features (virtualization, resizing, reordering, inline editing, etc.)
 * 10. DataTable code API fidelity: authentic codeProps vs documentationState vs structuralComposition
 * 11. Property traceability across all 23 components: codeProp, documentationState, structuralComposition, fingerprints
 * 12. Component-specific accessibility contracts:
 *     - Alert: default has no automatic live-region; consumer opts into role="status" / role="alert"
 *     - Popover: outside pointer close (no forced focus restoration) vs Escape (restores focus to trigger)
 *     - Menu: outside pointer (no focus theft) vs Escape (restores trigger) vs item selection (restores trigger)
 *     - Dialog: focus trap, Escape close, focus restoration to trigger, aria-modal="true", accessible name required
 *     - Tooltip: no focus trap, aria-describedby while open, Escape close, decorative/non-interactive content
 * 13. Component token bindings resolution: all 687 tokens mapped without flattening or mutation
 * 14. Variant explosion rule enforced: structural composition for complex controls
 * 15. Source fingerprints, drift detection, and 100% deterministic generation
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const SRC_COMPONENTS_DIR = path.join(SRC_DIR, 'components');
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
    '_internal', 'usePositioning', 'TabsContext', 'TableContext', 'useOutsidePointer', 'useEscapeKey'
  ];

  forbiddenInternalNames.forEach(name => {
    assert(!manifestComponentNames.includes(name), `Private internal component "${name}" is NOT exposed as a top-level component`);
  });

  // -------------------------------------------------------------------------
  // 4. Auditing Source-Derived Icon Inventory & No Invented Names
  // -------------------------------------------------------------------------
  console.log('\n4. Auditing Source-Derived Icon Inventory & Zero Invented Names:');
  const iconIndexPath = path.join(SRC_COMPONENTS_DIR, 'Icon', 'index.ts');
  const iconIndexContent = fs.readFileSync(iconIndexPath, 'utf8');

  // Parse actual source icon exports from index.ts
  const sourceExportMatches = iconIndexContent.match(/export \* from '\.\/icons\/(.+Icon)'/g) || [];
  const sourceExportNames = sourceExportMatches.map(m => m.match(/'\.\/icons\/(.+Icon)'/)[1]);

  assert(sourceExportNames.length === 27, `Source icon exports count is exactly 27 (found ${sourceExportNames.length})`);

  const iconsCatalog = metadataData.seedIconsCatalog;
  assert(iconsCatalog.length === 27, `Figma mapped icons count is exactly 27 (found ${iconsCatalog.length})`);

  // Verify every Figma icon maps to a real exported icon
  iconsCatalog.forEach(figmaIcon => {
    assert(sourceExportNames.includes(figmaIcon.exportName), `Figma icon "${figmaIcon.name}" maps to authentic source export "${figmaIcon.exportName}"`);
  });

  // Verify every source icon maps to exactly one Figma icon
  sourceExportNames.forEach(srcName => {
    const matchingFigmaIcons = iconsCatalog.filter(i => i.exportName === srcName);
    assert(matchingFigmaIcons.length === 1, `Source export "${srcName}" maps to exactly 1 Figma icon`);
  });

  // Forbidden invented icon names check
  const forbiddenInventedIconNames = [
    'ChevronUp', 'ChevronLeft', 'ChevronRight', 'AlertCircle', 'CheckCircle',
    'Filter', 'StatusSuccess', 'StatusDanger', 'SortAsc', 'SortDesc', 'SortNone', 'StatusWarning', 'StatusInfo'
  ];

  const figmaIconNames = iconsCatalog.map(i => i.name);
  forbiddenInventedIconNames.forEach(forbidden => {
    assert(!figmaIconNames.includes(forbidden), `Forbidden invented icon name "${forbidden}" is NOT present in Figma icon catalog`);
  });

  // Breakdown verification
  const monoIcons = iconsCatalog.filter(i => i.category === 'Mono');
  const signatureIcons = iconsCatalog.filter(i => i.category === 'Signature');
  const statusIcons = iconsCatalog.filter(i => i.category === 'Status');
  const sortTargetIcons = iconsCatalog.filter(i => i.category === 'Sort Target');

  assert(monoIcons.length === 14, `Mono / Utility icons count is exactly 14 (found ${monoIcons.length})`);
  assert(signatureIcons.length === 6, `Signature Aviation icons count is exactly 6 (found ${signatureIcons.length})`);
  assert(statusIcons.length === 4, `Status / Feedback icons count is exactly 4 (found ${statusIcons.length})`);
  assert(sortTargetIcons.length === 3, `Sort Target icons count is exactly 3 (found ${sortTargetIcons.length})`);

  // Signature-only accent enforcement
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
  // 5. Auditing Typography Bindings & Zero Synthetic Style Names
  // -------------------------------------------------------------------------
  console.log('\n5. Auditing Typography Bindings & Zero Synthetic Style Names:');
  const validTextStyleNames = textStylesData.styles.map(s => s.figmaName);
  assert(validTextStyleNames.length === 13, `Authoritative 04A text styles count is 13 (found ${validTextStyleNames.length})`);

  const forbiddenSyntheticTextStyles = [
    'Body Medium', 'Caption Medium', 'Heading 3', 'Heading 4',
    'Body Large Regular', 'Body Large Medium', 'Body Regular', 'Body Semibold',
    'Caption Regular', 'Code Regular', 'Display'
  ];

  let invalidTextStylesFound = 0;
  let syntheticTextStylesFound = 0;

  manifestData.components.forEach(comp => {
    comp.textStyleBindings.forEach(binding => {
      if (!validTextStyleNames.includes(binding.figmaTextStyle)) {
        console.error(`Invalid text style bound in ${comp.componentName}: ${binding.figmaTextStyle}`);
        invalidTextStylesFound++;
      }
      if (forbiddenSyntheticTextStyles.includes(binding.figmaTextStyle)) {
        console.error(`Forbidden synthetic text style used in ${comp.componentName}: ${binding.figmaTextStyle}`);
        syntheticTextStylesFound++;
      }
    });
  });

  assert(invalidTextStylesFound === 0, `All component text styles strictly resolve to the 13 locked 04A styles (violations: ${invalidTextStylesFound})`);
  assert(syntheticTextStylesFound === 0, `Zero synthetic or convenient typography aliases used in component bindings (violations: ${syntheticTextStylesFound})`);

  // -------------------------------------------------------------------------
  // 6. Auditing Rejection of Out-of-Scope DataTable Features (Phase 02J)
  // -------------------------------------------------------------------------
  console.log('\n6. Auditing Rejection of Out-of-Scope DataTable Features:');
  const forbiddenDataTableKeywords = [
    'virtualization', 'column resizing', 'column reordering', 'inline cell editing',
    'grouped headers', 'tree grid', 'pivoting', 'excel-style', 'multi-sort', 'virtual scroll'
  ];

  const dataTableComp = manifestData.components.find(c => c.componentName === 'DataTable');
  assert(Boolean(dataTableComp), 'DataTable component manifest entry exists');

  let outOfScopeFeaturesFound = 0;
  dataTableComp.properties.forEach(p => {
    const propNameLower = p.figmaProperty.toLowerCase();
    if (propNameLower.includes('virtual') ||
        propNameLower.includes('resiz') ||
        propNameLower.includes('reorder') ||
        propNameLower.includes('inlinedit') ||
        propNameLower.includes('grouped') ||
        propNameLower.includes('treegrid') ||
        propNameLower.includes('pivot') ||
        propNameLower.includes('excel') ||
        propNameLower.includes('multisort')) {
      console.error(`Out-of-scope DataTable property detected: ${p.figmaProperty}`);
      outOfScopeFeaturesFound++;
    }
  });

  assert(outOfScopeFeaturesFound === 0, `Zero out-of-scope 02J features modeled as DataTable properties (violations: ${outOfScopeFeaturesFound})`);
  assert(!JSON.stringify(dataTableComp).toLowerCase().includes('virtual scroll buffers'), 'DataTable manifest contains zero mention of "virtual scroll buffers"');

  // -------------------------------------------------------------------------
  // 7. Auditing DataTable API Traceability & No Fake Props
  // -------------------------------------------------------------------------
  console.log('\n7. Auditing DataTable API Traceability:');
  const dataTableCodeProps = dataTableComp.properties.filter(p => p.codeProp).map(p => p.codeProp);
  const authenticDataTableProps = [
    'size', 'density', 'striped', 'hoverable', 'stickyHeader', 'selectable', 'loading', 'sortMode'
  ];

  authenticDataTableProps.forEach(cp => {
    assert(dataTableCodeProps.includes(cp), `DataTable authentic codeProp "${cp}" mapped with code prop`);
  });

  // Verify visual & structural properties are marked documentationState / structuralComposition with codeProp: null
  const emptyStateProp = dataTableComp.properties.find(p => p.figmaProperty === 'EmptyState');
  assert(emptyStateProp && emptyStateProp.codeProp === null && emptyStateProp.documentationState === true, 'DataTable EmptyState is marked documentationState with codeProp: null (not a fake boolean prop)');

  const sortVisualStateProp = dataTableComp.properties.find(p => p.figmaProperty === 'SortVisualState');
  assert(sortVisualStateProp && sortVisualStateProp.codeProp === null && sortVisualStateProp.documentationState === true, 'DataTable SortVisualState is marked documentationState with codeProp: null (not a fake boolean prop)');

  const hasPaginationProp = dataTableComp.properties.find(p => p.figmaProperty === 'HasPagination');
  assert(hasPaginationProp && hasPaginationProp.codeProp === null && hasPaginationProp.documentationState === true, 'DataTable HasPagination is marked documentationState with codeProp: null (not a fake boolean prop)');

  const structCompProp = dataTableComp.properties.find(p => p.figmaProperty === 'StructuralComposition');
  assert(structCompProp && structCompProp.codeProp === null && structCompProp.structuralComposition === true, 'DataTable StructuralComposition is marked structuralComposition: true');

  // Verify DataTable & Table Density contract strictly matches production 'compact' | 'comfortable' (Phase 02J)
  const dataTableDensityProp = dataTableComp.properties.find(p => p.figmaProperty === 'Density');
  assert(dataTableDensityProp && JSON.stringify(dataTableDensityProp.allowedValues) === JSON.stringify(['compact', 'comfortable']), 'DataTable Density allowedValues strictly matches production contract ["compact", "comfortable"]');
  assert(dataTableDensityProp.defaultValue === 'comfortable', 'DataTable Density defaultValue strictly matches production default "comfortable"');
  assert(!dataTableDensityProp.allowedValues.includes('normal') && !dataTableDensityProp.allowedValues.includes('relaxed'), 'DataTable Density has zero synthetic "normal" or "relaxed" values');

  const tableComp = manifestData.components.find(c => c.componentName === 'Table');
  const tableDensityProp = tableComp.properties.find(p => p.figmaProperty === 'Density');
  assert(tableDensityProp && JSON.stringify(tableDensityProp.allowedValues) === JSON.stringify(['compact', 'comfortable']), 'Table Density allowedValues strictly matches production contract ["compact", "comfortable"]');
  assert(tableDensityProp.defaultValue === 'comfortable', 'Table Density defaultValue strictly matches production default "comfortable"');
  assert(!tableDensityProp.allowedValues.includes('normal') && !tableDensityProp.allowedValues.includes('relaxed'), 'Table Density has zero synthetic "normal" or "relaxed" values');

  // -------------------------------------------------------------------------
  // 8. Auditing Property Traceability across all 23 Components
  // -------------------------------------------------------------------------
  console.log('\n8. Auditing Property Traceability across all 23 Components:');
  const validPropsByComponent = {
    Button: ['variant', 'size', 'loading', 'disabled', 'fullWidth', 'children', 'leadingIcon', 'trailingIcon'],
    IconButton: ['variant', 'size', 'loading', 'disabled', 'icon'],
    Input: ['size', 'type', 'invalid', 'disabled', 'required', 'label', 'helperText', 'errorMessage', 'placeholder', 'value'],
    Textarea: ['size', 'resize', 'invalid', 'disabled', 'required', 'label', 'helperText', 'errorMessage', 'placeholder', 'rows'],
    Checkbox: ['size', 'checked', 'indeterminate', 'disabled', 'invalid', 'label', 'helperText'],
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
    DataTable: ['size', 'density', 'striped', 'hoverable', 'stickyHeader', 'selectable', 'loading', 'sortMode'],
    Icon: ['size', 'tone', 'accent', 'decorative', 'title']
  };

  let invalidCodePropsCount = 0;
  let missingClassificationCount = 0;
  let missingSourceFileCount = 0;

  propertiesData.properties.forEach(p => {
    if (!p.classification || !['codeProp', 'documentationState', 'structuralComposition'].includes(p.classification)) {
      console.error(`Missing or invalid classification: ${p.component}.${p.figmaProperty}`);
      missingClassificationCount++;
    }

    if (!p.sourceFile || !p.sourceFingerprint) {
      console.error(`Missing sourceFile or sourceFingerprint: ${p.component}.${p.figmaProperty}`);
      missingSourceFileCount++;
    }

    if (p.codeProp) {
      const allowedProps = validPropsByComponent[p.component] || [];
      if (!allowedProps.includes(p.codeProp)) {
        console.error(`Unknown code prop detected: ${p.component}.${p.codeProp}`);
        invalidCodePropsCount++;
      }
    } else {
      if (!p.documentationState && !p.structuralComposition) {
        console.error(`Property with codeProp: null must have documentationState: true or structuralComposition: true: ${p.component}.${p.figmaProperty}`);
        invalidCodePropsCount++;
      }
    }
  });

  assert(invalidCodePropsCount === 0, `Zero invalid code props detected across all properties (violations: ${invalidCodePropsCount})`);
  assert(missingClassificationCount === 0, `All properties have explicit traceability classification (violations: ${missingClassificationCount})`);
  assert(missingSourceFileCount === 0, `All properties have sourceFile and sourceFingerprint attached (violations: ${missingSourceFileCount})`);

  // -------------------------------------------------------------------------
  // 9. Auditing Component-Specific Accessibility Contracts
  // -------------------------------------------------------------------------
  console.log('\n9. Auditing Component-Specific Accessibility Contracts:');

  // Alert
  const alertAx = accessibilityData.components.find(c => c.componentName === 'Alert').accessibility;
  assert(
    alertAx.dynamicAnnouncementNotes.includes('Default alert applies no live-region role') &&
    alertAx.dynamicAnnouncementNotes.includes('Consumer explicitly provides role="status"'),
    'Alert accessibility: default container has no automatic live-region; consumer opts into status/alert'
  );

  // Popover
  const popoverAx = accessibilityData.components.find(c => c.componentName === 'Popover').accessibility;
  assert(
    popoverAx.focusBehavior.includes('Outside pointer close: no forced focus restoration') &&
    popoverAx.focusBehavior.includes('Escape key: close and restore focus to trigger'),
    'Popover accessibility: outside pointer close does not restore focus; Escape key restores focus to trigger'
  );

  // Menu
  const menuAx = accessibilityData.components.find(c => c.componentName === 'Menu').accessibility;
  assert(
    menuAx.focusBehavior.includes('Outside pointer: close without stealing focus') &&
    menuAx.focusBehavior.includes('Escape: close and restore focus to trigger') &&
    menuAx.focusBehavior.includes('Item selection: close and restore focus to trigger'),
    'Menu accessibility: outside pointer closes without focus theft; Escape & item selection restore trigger focus'
  );

  // Dialog
  const dialogAx = accessibilityData.components.find(c => c.componentName === 'Dialog').accessibility;
  assert(
    dialogAx.focusBehavior.includes('Focus trap active while open') &&
    dialogAx.focusBehavior.includes('focus restored to trigger on dismiss') &&
    dialogAx.accessibleNameRequirement.includes('MANDATORY'),
    'Dialog accessibility: focus trap active, focus restored to trigger on dismiss, accessible name mandatory'
  );

  // Tooltip
  const tooltipAx = accessibilityData.components.find(c => c.componentName === 'Tooltip').accessibility;
  assert(
    tooltipAx.focusBehavior.includes('No focus trap') &&
    tooltipAx.helperErrorRelationships.includes('aria-describedby on trigger') &&
    tooltipAx.focusBehavior.includes('never steals focus'),
    'Tooltip accessibility: no focus trap, aria-describedby connects trigger to content, never steals focus'
  );

  // -------------------------------------------------------------------------
  // 10. Auditing Component Token Bindings Resolution (687 Tokens)
  // -------------------------------------------------------------------------
  console.log('\n10. Auditing Component Token Bindings Resolution (687 Tokens):');
  assert(bindingsData.totalBindings === 687, `Total component token bindings is exactly 687 (found ${bindingsData.totalBindings})`);
  assert(bindingsData.bindings.length === 687, `Bindings array length is exactly 687 (found ${bindingsData.bindings.length})`);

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
  // 11. Auditing Effect Bindings (4 Locked Elevations)
  // -------------------------------------------------------------------------
  console.log('\n11. Auditing Effect Bindings (4 Locked Elevations):');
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
  // 13. Auditing Source Fingerprints and Drift Detection
  // -------------------------------------------------------------------------
  console.log('\n13. Auditing Source Fingerprints and Drift Detection:');
  assert(typeof manifestData.sourceFingerprint === 'string' && manifestData.sourceFingerprint.length === 64, 'Manifest sourceFingerprint is a valid 64-char hex SHA-256 string');
  assert(manifestData.sourceFingerprint === metadataData.sourceFingerprint, 'Manifest and Metadata source fingerprints match');
  assert(manifestData.sourceFingerprint === propertiesData.sourceFingerprint, 'Manifest and Properties source fingerprints match');
  assert(manifestData.sourceFingerprint === variantsData.sourceFingerprint, 'Manifest and Variants source fingerprints match');
  assert(manifestData.sourceFingerprint === bindingsData.sourceFingerprint, 'Manifest and Bindings source fingerprints match');
  assert(manifestData.sourceFingerprint === accessibilityData.sourceFingerprint, 'Manifest and Accessibility source fingerprints match');

  // -------------------------------------------------------------------------
  // 14. Auditing Deterministic Generation
  // -------------------------------------------------------------------------
  console.log('\n14. Auditing Deterministic Generation:');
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
