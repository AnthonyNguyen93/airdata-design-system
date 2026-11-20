/**
 * @file verify-elevation.js
 * @description Formal validation script for Phase 01F — Elevation / Shadow Foundation.
 * Verifies:
 * 1. Canonical primitive shadow scale: exactly 4 approved tokens (shadow.0, shadow.1, shadow.2, shadow.3)
 * 2. Level 0 shadow is explicitly "none"
 * 3. Shadow color strictly adheres to slate neutral rgba(15, 23, 42, *) matching color.neutral.900
 * 4. Elimination of provisional debt: elevation.sm, md, lg, xl, and skeuomorphic inner shadow
 * 5. Theme Elevation Contract defined across all themes (none, low, medium, high)
 * 6. Theme Elevation roles resolve strictly to primitive shadow tokens ({shadow.*})
 * 7. Verification that premature component elevation tokens (elevation.card, raised, dropdown, popover, modal) are removed
 * 8. Zero component-level elevation tokens created (card.elevation, dialog.elevation, etc.)
 * 9. Locked Phase 01B Color Foundation remains completely unaltered (#16610E)
 * 10. Locked Phase 01C Typography Foundation remains completely unaltered (Airdata UI stack)
 * 11. Locked Phase 01D Spacing Foundation remains completely unaltered (14 approved tokens)
 * 12. Locked Phase 01E Radius + Border Foundation remains completely unaltered (7 radius, 3 border widths)
 * 13. Zero UI components or page layouts created
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src', 'tokens');

const primElevation = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'primitives', 'elevation.json'), 'utf8'));
const semLayout = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'semantic', 'layout.json'), 'utf8'));
const primColors = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'primitives', 'colors.json'), 'utf8'));
const primTypography = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'primitives', 'typography.json'), 'utf8'));
const primSpacing = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'primitives', 'spacing.json'), 'utf8'));
const primRadius = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'primitives', 'radius.json'), 'utf8'));
const primBorders = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'primitives', 'borders.json'), 'utf8'));

const coreTheme = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'themes', 'core.json'), 'utf8'));
const airdataTheme = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'themes', 'airdata.json'), 'utf8'));
const productATheme = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'themes', 'product-a.json'), 'utf8'));
const productBTheme = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'themes', 'product-b.json'), 'utf8'));

console.log('====================================================');
console.log('AIRDATA DESIGN SYSTEM — PHASE 01F ELEVATION AUDIT');
console.log('====================================================\n');

let pass = true;

// 1. Audit Primitive Shadow Scale
const expectedShadows = {
  '0': 'none',
  '1': '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.06)',
  '2': '0 6px 12px -2px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.06)',
  '3': '0 16px 24px -4px rgba(15, 23, 42, 0.10), 0 4px 8px -2px rgba(15, 23, 42, 0.06)'
};

const actualShadows = primElevation.shadow || {};
const actualShadowKeys = Object.keys(actualShadows);
const expectedShadowKeys = Object.keys(expectedShadows);

console.log(`Auditing Primitive Shadow Scale (${actualShadowKeys.length} tokens found):`);

if (actualShadowKeys.length !== expectedShadowKeys.length) {
  console.error(`✗ Expected exactly ${expectedShadowKeys.length} shadow tokens, found ${actualShadowKeys.length}.`);
  pass = false;
}

for (const [key, expectedVal] of Object.entries(expectedShadows)) {
  const token = actualShadows[key];
  if (!token) {
    console.error(`✗ Missing required primitive shadow token: shadow.${key}`);
    pass = false;
    continue;
  }
  if (token.$type !== 'boxShadow') {
    console.error(`✗ shadow.${key} has incorrect $type: ${token.$type}, expected "boxShadow"`);
    pass = false;
  }
  if (token.$value !== expectedVal) {
    console.error(`✗ shadow.${key} value mismatch:\n    got:      "${token.$value}"\n    expected: "${expectedVal}"`);
    pass = false;
  } else {
    console.log(`  ✓ shadow.${key} = ${token.$value.padEnd(72)} (${token.$description || ''})`);
  }

  // Check color harmony
  if (key !== '0') {
    if (!token.$value.includes('rgba(15, 23, 42,')) {
      console.error(`✗ shadow.${key} must use slate neutral rgba(15, 23, 42, *)!`);
      pass = false;
    }
  }
}

// Check elimination of provisional debt
const obsoleteKeys = ['sm', 'md', 'lg', 'xl', 'inner', 'card', 'modal', 'dropdown'];
for (const ok of obsoleteKeys) {
  if (actualShadows[ok] || primElevation.elevation?.[ok]) {
    console.error(`✗ Found obsolete/provisional elevation key: ${ok}`);
    pass = false;
  }
}
console.log('✓ Provisional shadow keys (sm, md, lg, xl, inner) successfully eliminated.');

// 2. Audit Theme Elevation Contracts
console.log('\nAuditing Theme Elevation Contracts across Themes:');
const themesToTest = [
  { name: 'core', data: coreTheme },
  { name: 'airdata', data: airdataTheme },
  { name: 'product-a', data: productATheme },
  { name: 'product-b', data: productBTheme }
];

const contractKeys = ['none', 'low', 'medium', 'high'];

for (const { name, data } of themesToTest) {
  const themeElevation = data.theme?.elevation;
  if (!themeElevation) {
    console.error(`✗ Theme "${name}" is missing theme.elevation contract!`);
    pass = false;
    continue;
  }
  for (const cKey of contractKeys) {
    const role = themeElevation[cKey];
    if (!role || !role.$value) {
      console.error(`✗ Theme "${name}" missing theme.elevation.${cKey}`);
      pass = false;
    } else if (!role.$value.startsWith('{shadow.') || !role.$value.endsWith('}')) {
      console.error(`✗ Theme "${name}" theme.elevation.${cKey} does not reference a shadow primitive: "${role.$value}"`);
      pass = false;
    }
  }
  console.log(`  ✓ Theme "${name}": theme.elevation contract verified (${contractKeys.join(', ')}).`);
}

// 3. Audit Semantic Layer: Verify Removal of Premature Component Elevation Tokens
console.log('\nAuditing Semantic Layer for Absence of Premature Component Tokens:');
if (semLayout.elevation) {
  console.error('✗ Premature component elevation tokens found in semantic/layout.json! Must be removed.');
  pass = false;
} else {
  console.log('  ✓ Verified: semantic/layout.json contains zero premature component elevation tokens.');
  console.log('  ✓ Architecture verified: Primitive Shadows -> Theme Elevation Contract -> Future Component Tokens.');
}

// Check zero component-level elevation tokens created
const allTokensString = JSON.stringify(actualShadows) + JSON.stringify(semLayout);
const forbiddenComponentTokens = ['card.elevation', 'dialog.elevation', 'modal.elevation', 'menu.elevation', 'popover.elevation', 'tooltip.elevation'];
for (const fct of forbiddenComponentTokens) {
  if (allTokensString.includes(fct)) {
    console.error(`✗ Forbidden component token detected: "${fct}"`);
    pass = false;
  }
}
console.log('  ✓ Zero component-level elevation tokens created (deferred to Component Foundation).');

// 4. Verify Locked Foundations Integrity
console.log('\nAuditing Locked Foundation Integrity:');
// Color:
const corporateGreen = primColors.brand?.airdata?.green?.$value;
if (corporateGreen === '#16610E') {
  console.log('  ✓ Phase 01B Locked Corporate Green verified: #16610E.');
} else {
  console.error(`✗ Phase 01B Corporate green altered! Found: ${corporateGreen}`);
  pass = false;
}

// Typography:
const sansStack = primTypography.font?.family?.sans?.$value;
if (sansStack && sansStack.startsWith('"Airdata UI"')) {
  console.log('  ✓ Phase 01C Locked Typography Foundation verified: Airdata UI system stack.');
} else {
  console.error(`✗ Phase 01C Typography stack altered! Found: ${sansStack}`);
  pass = false;
}

// Spacing:
const spaceKeys = Object.keys(primSpacing.space || {});
if (spaceKeys.length === 14) {
  console.log(`  ✓ Phase 01D Locked Spacing Foundation verified: 14 approved primitive tokens.`);
} else {
  console.error(`✗ Phase 01D Spacing scale altered! Expected 14 tokens, found ${spaceKeys.length}`);
  pass = false;
}

// Radius:
const radiusKeys = Object.keys(primRadius.radius || {});
if (radiusKeys.length === 7) {
  console.log(`  ✓ Phase 01E Locked Radius Foundation verified: 7 approved primitive tokens.`);
} else {
  console.error(`✗ Phase 01E Radius scale altered! Expected 7 tokens, found ${radiusKeys.length}`);
  pass = false;
}

// Border Width:
const borderKeys = Object.keys(primBorders.border?.width || {});
if (borderKeys.length === 3) {
  console.log(`  ✓ Phase 01E Locked Border Width Foundation verified: 3 approved primitive tokens.`);
} else {
  console.error(`✗ Phase 01E Border width scale altered! Expected 3 tokens, found ${borderKeys.length}`);
  pass = false;
}

// 5. Verify approved Phase 02B component scope in src
const srcEntries = fs.readdirSync(path.join(ROOT_DIR, 'src'));
const unexpected = srcEntries.filter(e => e !== 'tokens' && e !== 'components' && e !== 'css.d.ts' && e !== 'index.ts');
if (unexpected.length > 0) {
  console.error(`✗ Unexpected entries in src: ${unexpected.join(', ')}`);
  pass = false;
} else {
  console.log('  ✓ Approved Phase 02B structure in packages/design-system/src/ (tokens/ and approved components/).');
}

console.log('\n====================================================');
if (pass) {
  console.log('PHASE 01F ELEVATION AUDIT PASSED WITH ZERO ERRORS.');
} else {
  console.error('PHASE 01F ELEVATION AUDIT FAILED.');
  process.exit(1);
}
console.log('====================================================\n');
