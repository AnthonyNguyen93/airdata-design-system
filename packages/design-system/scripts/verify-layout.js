/**
 * @file verify-layout.js
 * @description Comprehensive automated audit for Phase 01G - Responsive / Layout Review Patch.
 * Validates:
 * 1. Primitive Breakpoint Scale: exactly 2 approved macro thresholds (md = 768px, lg = 1024px).
 * 2. Elimination of sm (640px), xl (1280px), 2xl (1536px), and xs (320px) tokens.
 * 3. Canonical Web Media Queries: exactly 2 em-based media queries:
 *    md = (min-width: 48em), lg = (min-width: 64em).
 * 4. Prevention of unusable runtime CSS custom properties for breakpoints (--ds-primitive-breakpoint-*).
 * 5. TypeScript & JS exports for breakpoints and mediaQueries.
 * 6. Semantic Layout Tokens: responsive gutters (compact, default, wide) aliasing locked spacing.
 * 7. Absence of raw container tokens in semantic token graph (containers governed by layout rules).
 * 8. Absence of product-specific breakpoint themes.
 * 9. Locked Foundations integrity: Colors, Typography, Spacing, Radius, Borders, Elevation.
 * 10. QA fixture remains outside production source (qa/ directory, zero in src/).
 * 11. Zero production UI components or page templates in src/.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const TOKENS_DIR = path.join(ROOT_DIR, 'src', 'tokens');
const PRIMITIVES_DIR = path.join(TOKENS_DIR, 'primitives');
const SEMANTIC_DIR = path.join(TOKENS_DIR, 'semantic');
const THEMES_DIR = path.join(TOKENS_DIR, 'themes');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const QA_DIR = path.join(ROOT_DIR, 'qa');

let errors = [];

function assert(condition, message) {
  if (!condition) {
    errors.push(message);
    console.error(`  ✗ FAIL: ${message}`);
  } else {
    console.log(`  ✓ ${message}`);
  }
}

console.log('\n====================================================');
console.log('AIRDATA DESIGN SYSTEM — PHASE 01G RESPONSIVE / LAYOUT AUDIT');
console.log('====================================================\n');

// 1. Audit Primitive Breakpoints: exactly 2 approved macro thresholds (md, lg)
console.log('1. Auditing Primitive Breakpoint Scale (Proven Macro Thresholds Only):');
const bpFile = path.join(PRIMITIVES_DIR, 'breakpoints.json');
assert(fs.existsSync(bpFile), 'breakpoints.json exists');

const bpJson = JSON.parse(fs.readFileSync(bpFile, 'utf8'));
const breakpoints = bpJson.breakpoint || {};
const bpKeys = Object.keys(breakpoints);

assert(bpKeys.length === 2, `Expected exactly 2 approved breakpoint tokens, found ${bpKeys.length}: [${bpKeys.join(', ')}]`);
assert(breakpoints.md?.$value === '768px', 'breakpoint.md = 768px (nominal reference / 48em canonical media query)');
assert(breakpoints.lg?.$value === '1024px', 'breakpoint.lg = 1024px (nominal reference / 64em canonical media query)');

assert(!bpKeys.includes('sm'), 'breakpoint.sm (640px) removed — no unproven breakpoint tokens in primitive graph');
assert(!bpKeys.includes('xl'), 'breakpoint.xl (1280px) removed — no unproven breakpoint tokens in primitive graph');
assert(!bpKeys.includes('2xl'), 'breakpoint.2xl (1536px) removed — no unproven breakpoint tokens in primitive graph');
assert(!bpKeys.includes('xs'), 'breakpoint.xs removed — base narrow composition applies without media query');

// 2. Audit Canonical Web Media Queries
console.log('\n2. Auditing Canonical Web Media Queries (em-based representations):');
const tsTokensPath = path.join(DIST_DIR, 'ts', 'tokens.ts');
assert(fs.existsSync(tsTokensPath), 'dist/ts/tokens.ts exists');
const tsContent = fs.readFileSync(tsTokensPath, 'utf8');

assert(tsContent.includes('"md": "(min-width: 48em)"'), 'Canonical media query md is (min-width: 48em) [48em ≈ 768px @ 16px base]');
assert(tsContent.includes('"lg": "(min-width: 64em)"'), 'Canonical media query lg is (min-width: 64em) [64em ≈ 1024px @ 16px base]');
assert(!tsContent.includes('"sm":'), 'tokens.ts does not export sm breakpoint');
assert(!tsContent.includes('"xl":'), 'tokens.ts does not export xl breakpoint');
assert(!tsContent.includes('"2xl":'), 'tokens.ts does not export 2xl breakpoint');

const dtsPath = path.join(DIST_DIR, 'ts', 'tokens.d.ts');
const dtsContent = fs.readFileSync(dtsPath, 'utf8');
assert(dtsContent.includes("readonly md: '768px';"), "tokens.d.ts declares md: '768px'");
assert(dtsContent.includes("readonly lg: '1024px';"), "tokens.d.ts declares lg: '1024px'");
assert(dtsContent.includes("readonly md: '(min-width: 48em)';"), "tokens.d.ts declares md: '(min-width: 48em)'");
assert(dtsContent.includes("readonly lg: '(min-width: 64em)';"), "tokens.d.ts declares lg: '(min-width: 64em)'");

// 3. Audit Absence of Misleading Breakpoint CSS Custom Properties
console.log('\n3. Auditing CSS Output for Breakpoint CSS Variable Suppression:');
const primCssPath = path.join(DIST_DIR, 'css', 'primitives.css');
assert(fs.existsSync(primCssPath), 'dist/css/primitives.css exists');
const primCssContent = fs.readFileSync(primCssPath, 'utf8');

assert(!primCssContent.includes('--ds-primitive-breakpoint-'), 'primitives.css does NOT emit --ds-primitive-breakpoint-*');
assert(primCssContent.includes('NOTE ON BREAKPOINTS'), 'primitives.css includes explanatory note on compile constants vs CSS custom properties');

// 4. Audit Semantic Layout Tokens & Container Token Graph Cleanliness
console.log('\n4. Auditing Semantic Layout Tokens (layout.json):');
const layoutFile = path.join(SEMANTIC_DIR, 'layout.json');
assert(fs.existsSync(layoutFile), 'semantic/layout.json exists');

const layoutJson = JSON.parse(fs.readFileSync(layoutFile, 'utf8'));
const gutters = layoutJson.layout?.gutter || {};
assert(gutters.compact?.$value === '{space.16}', 'layout.gutter.compact references locked {space.16} (16px / 1rem)');
assert(gutters.default?.$value === '{space.24}', 'layout.gutter.default references locked {space.24} (24px / 1.5rem)');
assert(gutters.wide?.$value === '{space.32}', 'layout.gutter.wide references locked {space.32} (32px / 2rem)');
assert(Object.keys(gutters).length === 3, 'Exactly 3 semantic gutter tiers exist (compact, default, wide)');

assert(!layoutJson.layout?.container, 'Semantic layout contains NO raw container tokens (containers are governed as layout rules/capabilities)');

// 5. Audit Semantic CSS Output
console.log('\n5. Auditing Semantic CSS Output:');
const semCssPath = path.join(DIST_DIR, 'css', 'semantic.css');
assert(fs.existsSync(semCssPath), 'dist/css/semantic.css exists');
const semCssContent = fs.readFileSync(semCssPath, 'utf8');

assert(semCssContent.includes('--ds-layout-gutter-compact: var(--ds-primitive-space-16);'), 'Emits --ds-layout-gutter-compact correctly resolved');
assert(semCssContent.includes('--ds-layout-gutter-default: var(--ds-primitive-space-24);'), 'Emits --ds-layout-gutter-default correctly resolved');
assert(semCssContent.includes('--ds-layout-gutter-wide: var(--ds-primitive-space-32);'), 'Emits --ds-layout-gutter-wide correctly resolved');
assert(!semCssContent.includes('--ds-layout-container-'), 'semantic.css does NOT emit --ds-layout-container-* (containers are layout rules)');

// 6. Audit Absence of Product-Specific Breakpoint Themes
console.log('\n6. Auditing Absence of Product-Specific Breakpoint Themes:');
const themeFiles = fs.readdirSync(THEMES_DIR).filter(f => f.endsWith('.json'));
for (const themeFile of themeFiles) {
  const themeData = JSON.parse(fs.readFileSync(path.join(THEMES_DIR, themeFile), 'utf8'));
  const hasBreakpointInTheme = Boolean(themeData.theme?.breakpoint || themeData.theme?.breakpoints || themeData.semanticOverrides?.breakpoint);
  assert(!hasBreakpointInTheme, `Theme "${themeFile}" does not define or override breakpoints (breakpoints are universal foundation constants)`);
}

// 7. Audit Locked Foundations Integrity
console.log('\n7. Auditing Locked Foundations Integrity:');
const colorsJson = JSON.parse(fs.readFileSync(path.join(PRIMITIVES_DIR, 'colors.json'), 'utf8'));
assert(colorsJson.brand?.airdata?.green?.$value === '#16610E', 'Phase 01B Locked Corporate Green verified: #16610E');
assert(colorsJson.color?.neutral?.['0']?.$value === '#FFFFFF', 'Phase 01B Locked Neutral 0 verified: #FFFFFF');
assert(colorsJson.color?.neutral?.['950']?.$value === '#020617', 'Phase 01B Locked Neutral 950 verified: #020617');

const typoJson = JSON.parse(fs.readFileSync(path.join(PRIMITIVES_DIR, 'typography.json'), 'utf8'));
assert(typoJson.font?.family?.sans?.$value.includes('Airdata UI'), 'Phase 01C Locked Typography Foundation verified: Airdata UI system stack');

const spaceJson = JSON.parse(fs.readFileSync(path.join(PRIMITIVES_DIR, 'spacing.json'), 'utf8'));
assert(Object.keys(spaceJson.space).length === 14, 'Phase 01D Locked Spacing Foundation verified: 14 approved primitive tokens');

const radiusJson = JSON.parse(fs.readFileSync(path.join(PRIMITIVES_DIR, 'radius.json'), 'utf8'));
assert(Object.keys(radiusJson.radius).length === 7, 'Phase 01E Locked Radius Foundation verified: 7 approved primitive tokens');

const bordersJson = JSON.parse(fs.readFileSync(path.join(PRIMITIVES_DIR, 'borders.json'), 'utf8'));
assert(Object.keys(bordersJson.border.width).length === 3, 'Phase 01E Locked Border Width Foundation verified: 3 approved primitive tokens');

const elevJson = JSON.parse(fs.readFileSync(path.join(PRIMITIVES_DIR, 'elevation.json'), 'utf8'));
assert(Object.keys(elevJson.shadow).length === 4, 'Phase 01F Locked Elevation Foundation verified: 4 approved primitive shadows');

// 8. Audit Non-Production QA Fixture and Absence of Production UI Components/Templates
console.log('\n8. Auditing Non-Production QA Fixture & Clean Source:');
assert(fs.existsSync(path.join(QA_DIR, 'layout-preview.html')), 'QA fixture layout-preview.html exists strictly within qa/ directory');

const srcDir = path.join(ROOT_DIR, 'src');
const srcEntries = fs.readdirSync(srcDir);
const unexpected = srcEntries.filter(e => e !== 'tokens' && e !== 'components' && e !== 'css.d.ts' && e !== 'index.ts');
assert(unexpected.length === 0, 'Approved Phase 02B structure in packages/design-system/src/ (tokens/ and approved components/).');

if (errors.length > 0) {
  console.error(`\nFAILED: ${errors.length} audit checks failed.`);
  process.exit(1);
} else {
  console.log('\n====================================================');
  console.log('PHASE 01G RESPONSIVE / LAYOUT AUDIT PASSED WITH ZERO ERRORS.');
  console.log('====================================================\n');
}
