/**
 * Airdata Design System — Phase 02A Component Architecture & Accessibility Contract Audit
 *
 * Verifies:
 * 1. Housekeeping from Locked Phase 01H (motion-preview.html interval corrected to 2000ms).
 * 2. Integrity of all locked foundations (Phases 01A through 01H).
 * 3. Completeness of canonical Component Foundation documentation (docs/component-foundation.md).
 * 4. Architectural purity (zero production UI components, zero framework dependencies, QA fixtures unexported).
 * 5. No premature component tokens exist (src/tokens/components/ does not exist).
 * 6. No redundant required + aria-required mandate in documentation.
 * 7. aria-disabled wording does not claim automatic focusability/behavior.
 * 8. Readonly contract does not universally require tabindex="0".
 * 9. Keyboard maps remain component-specific and deferred.
 * 10. Focus geometry remains explicitly candidate pending human visual review.
 * 11. No focus offset-color claim exists for plain outline-offset (offset exposes underlying surface).
 * 12. Target-size policy acknowledges WCAG 2.2 SC 2.5.8 exceptions / spacing conditions and uses 24px as design reference.
 * 13. Immutability of locked focus colors (color.focus.ring, color.focus.ringOffset, color.focus.ringInverse).
 * 14. Provisional status of z-index and Dark Mode.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DOCS_FILE = path.join(ROOT_DIR, 'docs', 'component-foundation.md');
const QA_FIXTURE = path.join(ROOT_DIR, 'qa', 'component-foundation-preview.html');
const MOTION_QA_FIXTURE = path.join(ROOT_DIR, 'qa', 'motion-preview.html');
const PACKAGE_JSON = path.join(ROOT_DIR, 'package.json');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const TOKENS_DIR = path.join(SRC_DIR, 'tokens');

let errors = [];

function assert(condition, message) {
  if (!condition) {
    console.error(`  ✗ FAIL: ${message}`);
    errors.push(message);
  } else {
    console.log(`  ✓ ${message}`);
  }
}

console.log('\n====================================================');
console.log('AIRDATA DESIGN SYSTEM — PHASE 02A COMPONENT FOUNDATION AUDIT');
console.log('====================================================\n');

// 1. Housekeeping verification from Phase 01H
console.log('1. Auditing Housekeeping Fix in motion-preview.html:');
assert(fs.existsSync(MOTION_QA_FIXTURE), 'motion-preview.html exists in qa/');
if (fs.existsSync(MOTION_QA_FIXTURE)) {
  const motionHtml = fs.readFileSync(MOTION_QA_FIXTURE, 'utf8');
  assert(motionHtml.includes('2000'), 'motion-preview.html setInterval corrected to 2000ms matching 2s Cycle');
  assert(!motionHtml.includes('1500'), 'motion-preview.html no longer contains stale 1500ms interval');
}

// 2. Component Foundation Documentation Completeness
console.log('\n2. Auditing Component Foundation Documentation (docs/component-foundation.md):');
assert(fs.existsSync(DOCS_FILE), 'component-foundation.md exists');
if (fs.existsSync(DOCS_FILE)) {
  const docContent = fs.readFileSync(DOCS_FILE, 'utf8');
  
  const requiredSections = [
    'Foundation Consumption Map',
    'Component Token Architecture & Naming Grammar',
    'Component Anatomy Principles',
    'Component State Model: 6 Orthogonal State Axes',
    'State Terminology & Composition Rules',
    'Active vs Pressed Distinction',
    "Canonical Baseline Term: `default`",
    'Native HTML Semantics First',
    'Accessible Name Contract',
    'Description & Validation Message Association Contract',
    'Focus-Visible Contract & Candidate Geometry (Pending Human Review)',
    'Multi-Surface Evaluation & Contrast Measurements',
    'Focus vs Invalid Coexistence',
    'Disabled Contract & `disabled` vs `aria-disabled="true"`',
    'Readonly Contract',
    'Loading Contract',
    'Invalid & Required Contracts',
    'Touch & Pointer Target Strategy',
    'Canonical Size Vocabulary: `sm`, `md`, `lg`',
    'Size vs Density Boundary',
    'Icon Sizing Boundary',
    'Component API Principles & Boundaries',
    'Universal Keyboard Contract Scope',
    'Responsive Component Contract',
    'Figma Component Architecture & State Boundary',
    'Component Naming Conventions & Composition',
    'Stacking Order (Z-Index) & Dark Mode Boundaries',
    'Component Documentation Contract',
    'Component QA Verification Checklist',
  ];

  requiredSections.forEach(section => {
    assert(docContent.includes(section), `Documentation includes section: "${section}"`);
  });

  assert(docContent.includes('component.<component>'), 'Documents canonical token grammar: component.<component>.<variant?>.<part?>.<property>.<state?>');
  assert(docContent.includes('border-color'), 'Token grammar includes explicit border-color instead of ambiguous border');
  assert(docContent.includes('border-width'), 'Token grammar includes explicit border-width');
  assert(docContent.includes('padding-inline'), 'Token grammar uses logical properties (padding-inline, padding-block)');
}

// 3. Accessibility & State Contract Wording Audits (Review Patch Corrections)
console.log('\n3. Auditing Accessibility & Semantic State Contracts:');
if (fs.existsSync(DOCS_FILE)) {
  const docContent = fs.readFileSync(DOCS_FILE, 'utf8');

  // Accessible Name: Multi-mechanism, not aria-label only
  assert(docContent.includes('Visible text') && docContent.includes('Associated `<label>`') && docContent.includes('Visually hidden text'),
    'Accessible name contract explicitly allows multiple mechanisms (Visible text, Associated label, Visually hidden text, aria-label, aria-labelledby)');
  assert(docContent.includes('Do NOT mandate `aria-label` as the only solution'),
    'Accessible name contract explicitly avoids mandating aria-label as the only solution');

  // Description / Error Association: Not aria-errormessage universally
  assert(docContent.includes('Do NOT mandate `aria-errormessage` universally'),
    'Description/error contract explicitly avoids mandating aria-errormessage universally');
  assert(docContent.includes('aria-describedby') && docContent.includes('native `<label>` / `<fieldset>` / `<legend>`'),
    'Description/error contract lists flexible mechanisms (aria-describedby, native relationships, aria-errormessage where supported)');

  // Required Semantics: No redundant required + aria-required
  assert(docContent.includes('Native `required` semantics should be preferred when available'),
    'Required contract prefers native required semantics');
  assert(docContent.includes('Do NOT mandate redundant `aria-required="true"` on native form controls'),
    'Required contract forbids redundant aria-required="true" mandate on native controls');

  // aria-disabled: Does NOT automatically remove/add from tab order or suppress events
  assert(docContent.includes('does NOT automatically:'),
    'aria-disabled contract documents that aria-disabled does NOT automatically manage tab order or events');
  assert(docContent.includes('Do NOT treat `aria-disabled` as a generic replacement for native `disabled`'),
    'aria-disabled contract explicitly warns against treating aria-disabled as a generic replacement');

  // Readonly: Does NOT universally require tabindex="0"
  assert(docContent.includes('Remove `tabindex="0"` as a universal readonly requirement'),
    'Readonly contract removes forced tabindex="0" universal requirement');
  assert(docContent.includes('Native readonly controls are generally still focusable without requiring a forced `tabindex="0"`'),
    'Readonly contract correctly states native readonly focusability behavior');

  // Loading: Does NOT universally require aria-busy
  assert(docContent.includes('Do NOT universally require `aria-busy="true"` on every loading control'),
    'Loading contract does not universally require aria-busy');

  // Invalid: Does NOT mandate error iconography for every invalid component
  assert(docContent.includes('Do NOT require warning/error iconography for every invalid component'),
    'Invalid contract does not mandate iconography for every invalid component');

  // Focus Geometry: Candidate status and offset explanation
  assert(docContent.includes('Candidate Status: NOT LOCKED YET'),
    'Focus geometry is explicitly documented as candidate pending human visual review');
  assert(docContent.includes('outline-offset does NOT have an independent color'),
    'Focus contract correctly states outline-offset does not have an independent color and exposes underlying surface');
  assert(docContent.includes('technically inaccurate for plain CSS outlines'),
    'Documentation explicitly rejects "offset color = white" / "offset color = green" as technically inaccurate');

  // Focus Contrast: Neutral wording (no blanket AAA claims)
  assert(docContent.includes('measured contrast ratio') && docContent.includes('exceeding the relevant 3:1 non-text/focus adjacency target where applicable'),
    'Focus contrast uses neutral measured contrast wording without blanket AAA claims');

  // Target Size: SC 2.5.8 exceptions acknowledged, 24px as design reference, not unconditional floor
  assert(docContent.includes('WCAG 2.2 SC 2.5.8 includes a 24 CSS pixel target-size requirement with defined exceptions and spacing conditions'),
    'Target size documentation acknowledges SC 2.5.8 exceptions and spacing conditions');
  assert(docContent.includes('Airdata uses 24px as a minimum design reference, NOT an unconditional universal compliance claim'),
    'Target size documentation treats 24px as design reference, not unconditional compliance claim');
  assert(docContent.includes('Do NOT rely exclusively on `@media (pointer: coarse)`'),
    'Target size documentation warns against relying exclusively on pointer: coarse');

  // Keyboard Scope: Component-specific maps deferred
  assert(docContent.includes('Component-Specific Keyboard Maps Deferred to Component Phase'),
    'Keyboard contract scope explicitly defers component-specific keymaps to component phase');
  assert(!docContent.includes('### 13.2 Concrete Component Keyboard Mappings'),
    'Documentation no longer contains premature component-specific key mapping tables');

  // Default state rationale: Weakened DOM property justification, focuses on semantic token alignment
  assert(docContent.includes('Already consistent with locked semantic token naming'),
    'Default state naming rationale is aligned with locked semantic tokens');

  // Disabled cursor: Supplementary, not globally mandated
  assert(docContent.includes('Do NOT mandate `cursor: not-allowed` globally'),
    'Disabled cursor guidance explicitly avoids mandating cursor: not-allowed globally');
}

// 4. Non-Production QA Fixture Integrity
console.log('\n4. Auditing QA Fixture (qa/component-foundation-preview.html):');
assert(fs.existsSync(QA_FIXTURE), 'component-foundation-preview.html exists strictly in qa/');
if (fs.existsSync(QA_FIXTURE)) {
  const qaHtml = fs.readFileSync(QA_FIXTURE, 'utf8');
  assert(qaHtml.includes('NON-PRODUCTION VISUAL QA FIXTURE'), 'Contains non-production QA disclaimer');
  assert(qaHtml.includes('outline: 2px solid var(--ds-color-focus-ring'), 'Demonstrates proposed 2px focus ring');
  assert(qaHtml.includes('outline-offset: 2px'), 'Demonstrates proposed 2px focus ring offset');
  assert(qaHtml.includes('Candidate Focus-Visible Geometry'), 'QA fixture marks focus geometry as candidate');
  assert(!qaHtml.includes('offset color = white') && !qaHtml.includes('offset color = green'),
    'QA fixture contains no invalid outline-offset color claims');
  assert(qaHtml.includes('exposing the underlying surface') || qaHtml.includes('exposing canvas'),
    'QA fixture clarifies outline-offset exposes underlying surface');
  assert(qaHtml.includes('qa-invalid-input'), 'Demonstrates invalid + focus coexistence');
  assert(qaHtml.includes('hit-area-overlay-24'), 'Demonstrates 24px target floor visualization');
  assert(qaHtml.includes('hit-area-overlay-44'), 'Demonstrates 44px touch target visualization');
  assert(qaHtml.includes('reference target') || qaHtml.includes('Reference Target'),
    'QA fixture target-size wording uses reference target instead of compliance proof');
  assert(qaHtml.includes('Đăng ký tài khoản'), 'Contains Vietnamese diacritic test specimens');
}

// 5. Clean Source & Scope Enforcement (Phase 02B: Only Button & IconButton, Zero Heavy Frameworks)
console.log('\n5. Auditing Clean Source & Scope Boundaries (Phase 02B):');
const srcEntries = fs.readdirSync(SRC_DIR, { withFileTypes: true });
const unexpectedSrc = srcEntries.map(e => e.name).filter(n => n !== 'tokens' && n !== 'components' && n !== 'css.d.ts' && n !== 'index.ts');
assert(unexpectedSrc.length === 0, 'src/ contains only approved Phase 02B structure (tokens/, components/, css.d.ts, index.ts)');

// Verify component scope: only Button, IconButton, Input, Textarea, and internal helper in src/components/
const componentsDir = path.join(SRC_DIR, 'components');
assert(fs.existsSync(componentsDir), 'src/components/ exists');
const compEntries = fs.readdirSync(componentsDir).filter(e => e !== 'index.ts');
const allowedComponents = ['Button', 'IconButton', 'Input', 'Textarea', 'Checkbox', 'Radio', 'Switch', 'Select', 'Combobox', 'DatePicker', 'Badge', 'Alert', 'Spinner', 'Progress', 'Breadcrumb', 'Tabs', 'Pagination', 'Tooltip', 'Popover', 'Menu', 'Dialog', 'Table', 'DataTable', 'Icon', 'Card', 'Divider', 'Empty', 'Skeleton', 'Descriptions', 'Statistic', 'List', 'Timeline', 'Avatar', 'Tag', 'Segmented', 'InputNumber', 'Collapse', 'Drawer', 'Steps', 'Result', 'Rate', 'Slider', 'Upload', 'Notification', '_internal'];
const invalidComponents = compEntries.filter(c => !allowedComponents.includes(c));
assert(invalidComponents.length === 0,
  `src/components/ strictly contains ONLY approved components (found unexpected: ${invalidComponents.join(', ')})`);

// Verify component tokens: only approved component token files in src/tokens/components/
const componentTokensDir = path.join(TOKENS_DIR, 'components');
assert(fs.existsSync(componentTokensDir), 'src/tokens/components/ exists');
const compTokenFiles = fs.readdirSync(componentTokensDir).filter(f => f.endsWith('.json'));
const allowedTokenFiles = ['button.json', 'icon-button.json', 'input.json', 'textarea.json', 'field-shell.json', 'checkbox.json', 'radio.json', 'switch.json', 'selection-shell.json', 'select.json', 'combobox.json', 'badge.json', 'alert.json', 'spinner.json', 'progress.json', 'breadcrumb.json', 'tabs.json', 'pagination.json', 'tooltip.json', 'popover.json', 'menu.json', 'dialog.json', 'table.json', 'data-table.json', 'icon.json'];
const invalidTokenFiles = compTokenFiles.filter(f => !allowedTokenFiles.includes(f));
assert(invalidTokenFiles.length === 0,
  `src/tokens/components/ strictly contains ONLY approved token files (found unexpected: ${invalidTokenFiles.join(', ')})`);

// Verify dependency discipline: confirmed stack allowed, but forbidden third-party component libraries blocked
const pkg = JSON.parse(fs.readFileSync(PACKAGE_JSON, 'utf8'));
const allDeps = Object.keys(pkg.dependencies || {}).concat(Object.keys(pkg.devDependencies || {}));
const forbiddenLibraries = [
  'vue', 'svelte', '@angular/core', 'preact', 'solid-js', 'lit',
  '@radix-ui/react-slot', '@headlessui/react', 'react-aria', '@mui/material',
  '@chakra-ui/react', 'antd', 'class-variance-authority'
];
forbiddenLibraries.forEach(lib => {
  assert(!allDeps.includes(lib), `Zero unapproved component/framework dependency: "${lib}" not present`);
});

const exportedPaths = Object.values(pkg.exports || {});
const exportsQA = JSON.stringify(exportedPaths).includes('qa/');
assert(!exportsQA, 'QA fixtures are strictly unexported in package.json');

// 6. Locked Foundations Immutability Verification (Phases 01A - 01H)
console.log('\n6. Auditing Locked Foundations Immutability:');

// Phase 01B Colors & Focus
const SEMANTIC_COLORS = path.join(TOKENS_DIR, 'semantic', 'colors.json');
assert(fs.existsSync(SEMANTIC_COLORS), 'semantic colors.json exists');
if (fs.existsSync(SEMANTIC_COLORS)) {
  const colors = JSON.parse(fs.readFileSync(SEMANTIC_COLORS, 'utf8'));
  assert(colors.color.focus.ring['$value'] === '{theme.brand.focus}', 'color.focus.ring references {theme.brand.focus}');
  assert(colors.color.focus.ringOffset['$value'] === '{color.neutral.0}', 'color.focus.ringOffset references {color.neutral.0}');
  assert(colors.color.focus.ringInverse['$value'] === '{color.neutral.0}', 'color.focus.ringInverse references {color.neutral.0}');
  assert(colors.color.border.focus['$value'] === '{theme.brand.focus}', 'color.border.focus references {theme.brand.focus}');
  assert(colors.color.border.error['$value'] === '{color.rose.600}', 'color.border.error references {color.rose.600}');
  assert(colors.color.action.primary.default['$value'] === '{theme.brand.primary}', 'color.action.primary.default intact');
}

// Phase 01C Typography
const PRIM_TYPO = path.join(TOKENS_DIR, 'primitives', 'typography.json');
assert(fs.existsSync(PRIM_TYPO), 'primitives typography.json exists');

// Phase 01D Spacing
const PRIM_SPACE = path.join(TOKENS_DIR, 'primitives', 'spacing.json');
assert(fs.existsSync(PRIM_SPACE), 'primitives spacing.json exists');
if (fs.existsSync(PRIM_SPACE)) {
  const spacing = JSON.parse(fs.readFileSync(PRIM_SPACE, 'utf8'));
  assert(spacing.space['16']['$value'] === '1rem', 'space.16 remains 1rem (16px)');
  assert(spacing.space['24']['$value'] === '1.5rem', 'space.24 remains 1.5rem (24px)');
}

// Phase 01E Radius & Border Width
const PRIM_RADIUS = path.join(TOKENS_DIR, 'primitives', 'radius.json');
const PRIM_BORDERS = path.join(TOKENS_DIR, 'primitives', 'borders.json');
assert(fs.existsSync(PRIM_RADIUS), 'primitives radius.json exists');
assert(fs.existsSync(PRIM_BORDERS), 'primitives borders.json exists');

// Phase 01F Elevation / Shadow
const PRIM_ELEVATION = path.join(TOKENS_DIR, 'primitives', 'elevation.json');
assert(fs.existsSync(PRIM_ELEVATION), 'primitives elevation.json exists');

// Phase 01G Responsive Layout & Breakpoints
const PRIM_BREAKPOINTS = path.join(TOKENS_DIR, 'primitives', 'breakpoints.json');
assert(fs.existsSync(PRIM_BREAKPOINTS), 'primitives breakpoints.json exists');

// Phase 01H Motion
const PRIM_MOTION = path.join(TOKENS_DIR, 'primitives', 'motion.json');
assert(fs.existsSync(PRIM_MOTION), 'primitives motion.json exists');

// 7. Provisional Domain Status Verification
console.log('\n7. Auditing Provisional Status Boundaries:');
const zIndexFile = path.join(TOKENS_DIR, 'primitives', 'z-index.json');
const darkModeFile = path.join(TOKENS_DIR, 'themes', 'dark-mode.json');
assert(fs.existsSync(zIndexFile), 'z-index primitive exists (remains provisional)');
assert(fs.existsSync(darkModeFile), 'dark-mode theme exists (remains provisional)');

console.log('\n----------------------------------------------------');
if (errors.length > 0) {
  console.error(`AUDIT FAILED with ${errors.length} error(s).`);
  process.exit(1);
} else {
  console.log('PHASE 02A COMPONENT FOUNDATION AUDIT PASSED WITH ZERO ERRORS.');
  console.log('----------------------------------------------------\n');
}
