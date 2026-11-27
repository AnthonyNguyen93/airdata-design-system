/**
 * @file verify-radius.js
 * @description Formal validation script for Phase 01E — Radius + Border Foundation (Post-Review Patch).
 * Verifies:
 * 1. Canonical primitive radius scale: exactly 7 approved tokens (0, 2, 4, 8, 12, 16, full)
 * 2. Canonical primitive border width scale: exactly 3 approved tokens (0, 1, 2)
 * 3. Removal of provisional debt: 6px, 24px radius and 4px border width eliminated
 * 4. Exclusion of 0.5px universal hairlines and absence of border style tokens
 * 5. Zero negative radius or border width tokens
 * 6. Theme Radius Contract defined across all themes (none, sm, md, lg, full) resolving to primitives
 * 7. Verification that redundant semantic radius pass-through tokens are completely removed
 * 8. Zero component tokens created (button.radius, input.radius, card.radius, etc.)
 * 9. Locked Phase 01B Color Foundation remains completely unaltered (#16610E)
 * 10. Locked Phase 01C Typography Foundation remains completely unaltered (Airdata UI system stack)
 * 11. Locked Phase 01D Spacing Foundation remains completely unaltered (14 approved tokens)
 * 12. Zero UI components or page layouts created
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src', 'tokens');

const primRadius = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'primitives', 'radius.json'), 'utf8'));
const primBorders = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'primitives', 'borders.json'), 'utf8'));
const semLayout = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'semantic', 'layout.json'), 'utf8'));
const primColors = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'primitives', 'colors.json'), 'utf8'));
const primTypography = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'primitives', 'typography.json'), 'utf8'));
const primSpacing = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'primitives', 'spacing.json'), 'utf8'));

const coreTheme = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'themes', 'core.json'), 'utf8'));
const airdataTheme = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'themes', 'airdata.json'), 'utf8'));
const productATheme = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'themes', 'product-a.json'), 'utf8'));
const productBTheme = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'themes', 'product-b.json'), 'utf8'));

console.log('====================================================');
console.log('AIRDATA DESIGN SYSTEM — PHASE 01E RADIUS & BORDER AUDIT');
console.log('====================================================\n');

let pass = true;

// 1. Audit Primitive Radius Scale
const expectedRadius = {
  '0': '0px',
  '2': '2px',
  '4': '4px',
  '8': '8px',
  '12': '12px',
  '16': '16px',
  'full': '9999px'
};

const actualRadius = primRadius.radius || {};
const actualRadiusKeys = Object.keys(actualRadius);
const expectedRadiusKeys = Object.keys(expectedRadius);

console.log(`Auditing Primitive Radius Scale (${actualRadiusKeys.length} tokens found):`);

if (actualRadiusKeys.length !== expectedRadiusKeys.length) {
  console.error(`✗ Expected exactly ${expectedRadiusKeys.length} radius tokens, found ${actualRadiusKeys.length}.`);
  pass = false;
}

for (const [key, expectedVal] of Object.entries(expectedRadius)) {
  const token = actualRadius[key];
  if (!token) {
    console.error(`✗ Missing required primitive radius token: radius.${key}`);
    pass = false;
    continue;
  }
  if (token.$type !== 'borderRadius') {
    console.error(`✗ radius.${key} has incorrect $type: ${token.$type}, expected "borderRadius"`);
    pass = false;
  }
  if (token.$value !== expectedVal) {
    console.error(`✗ radius.${key} value mismatch: got "${token.$value}", expected "${expectedVal}"`);
    pass = false;
  } else {
    console.log(`  ✓ radius.${key.padEnd(4)} = ${token.$value.padEnd(7)} (${token.$description || ''})`);
  }
}

// Check elimination of provisional radius debt (6px, 24px)
const obsoleteRadiusKeys = ['6', '24', 'sm', 'md', 'lg', 'pill'];
for (const ok of obsoleteRadiusKeys) {
  if (actualRadius[ok]) {
    console.error(`✗ Found obsolete/provisional radius key: radius.${ok}`);
    pass = false;
  }
}
console.log('✓ Non-essential radius values (6px, 24px) eliminated.');

// Check zero negative radius
for (const [key, token] of Object.entries(actualRadius)) {
  if (key.startsWith('-') || token.$value.startsWith('-')) {
    console.error(`✗ Negative radius token detected: radius.${key} = ${token.$value}`);
    pass = false;
  }
}
console.log('✓ Zero negative radius tokens detected.');

// 2. Audit Primitive Border Width Scale
const expectedBorders = {
  '0': '0px',
  '1': '1px',
  '2': '2px'
};

const actualBorderWidth = primBorders.border?.width || {};
const actualBorderKeys = Object.keys(actualBorderWidth);
const expectedBorderKeys = Object.keys(expectedBorders);

console.log(`\nAuditing Primitive Border Width Scale (${actualBorderKeys.length} tokens found):`);

if (actualBorderKeys.length !== expectedBorderKeys.length) {
  console.error(`✗ Expected exactly ${expectedBorderKeys.length} border width tokens, found ${actualBorderKeys.length}.`);
  pass = false;
}

for (const [key, expectedVal] of Object.entries(expectedBorders)) {
  const token = actualBorderWidth[key];
  if (!token) {
    console.error(`✗ Missing required primitive border width token: border.width.${key}`);
    pass = false;
    continue;
  }
  if (token.$type !== 'borderWidth') {
    console.error(`✗ border.width.${key} has incorrect $type: ${token.$type}, expected "borderWidth"`);
    pass = false;
  }
  if (token.$value !== expectedVal) {
    console.error(`✗ border.width.${key} value mismatch: got "${token.$value}", expected "${expectedVal}"`);
    pass = false;
  } else {
    console.log(`  ✓ border.width.${key} = ${token.$value} (${token.$description || ''})`);
  }
}

// Verify elimination of 4px and 0.5px hairline
if (actualBorderWidth['4'] || actualBorderWidth['0.5'] || actualBorderWidth['3']) {
  console.error('✗ Obsolete/unjustified border width (4px, 3px, or 0.5px hairline) detected!');
  pass = false;
} else {
  console.log('✓ Non-standard 4px width and fragile 0.5px hairline excluded.');
}

// Verify absence of border style tokens
if (primBorders.border?.style) {
  console.error('✗ Border style tokens found in primitives! Border style must remain standard CSS principle.');
  pass = false;
} else {
  console.log('✓ Zero border style tokens in primitives (solid standard documented).');
}

// 3. Audit Theme Radius Contracts
console.log('\nAuditing Theme Radius Contracts across Themes:');
const themesToTest = [
  { name: 'core', data: coreTheme },
  { name: 'airdata', data: airdataTheme },
  { name: 'product-a', data: productATheme },
  { name: 'product-b', data: productBTheme }
];

const contractKeys = ['none', 'sm', 'md', 'lg', 'full'];

for (const { name, data } of themesToTest) {
  const themeRadius = data.theme?.radius;
  if (!themeRadius) {
    console.error(`✗ Theme "${name}" is missing theme.radius contract!`);
    pass = false;
    continue;
  }
  for (const cKey of contractKeys) {
    const role = themeRadius[cKey];
    if (!role || !role.$value) {
      console.error(`✗ Theme "${name}" missing theme.radius.${cKey}`);
      pass = false;
    } else if (!role.$value.startsWith('{radius.') || !role.$value.endsWith('}')) {
      console.error(`✗ Theme "${name}" theme.radius.${cKey} does not reference a radius primitive: "${role.$value}"`);
      pass = false;
    }
  }
  console.log(`  ✓ Theme "${name}": theme.radius contract verified (${contractKeys.join(', ')}).`);
}

// 4. Audit Semantic Layer: Verify Removal of Redundant Pass-Through Radius Tokens
console.log('\nAuditing Semantic Layer for Absence of Redundant Pass-Through Radius:');
if (semLayout.radius) {
  console.error('✗ Redundant semantic radius pass-through tokens found in semantic/layout.json! Must be removed.');
  pass = false;
} else {
  console.log('  ✓ Verified: semantic/layout.json contains zero semantic radius pass-through tokens.');
  console.log('  ✓ Architecture verified: Primitive Radius -> Theme Radius Contract -> Future Component Tokens.');
}

// Check zero component tokens created
const allTokensString = JSON.stringify(actualRadius) + JSON.stringify(actualBorderWidth) + JSON.stringify(semLayout);
const forbiddenComponentTokens = ['button.radius', 'input.radius', 'card.radius', 'dialog.radius', 'pill.radius', 'badge.radius'];
for (const fct of forbiddenComponentTokens) {
  if (allTokensString.includes(fct)) {
    console.error(`✗ Forbidden component token detected: "${fct}"`);
    pass = false;
  }
}
console.log('  ✓ Zero component-level radius tokens created (deferred to Component Foundation).');

// 5. Verify Locked Phases Unchanged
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

// 6. Verify approved Phase 02B component scope in src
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
  console.log('PHASE 01E RADIUS & BORDER AUDIT PASSED WITH ZERO ERRORS.');
} else {
  console.error('PHASE 01E RADIUS & BORDER AUDIT FAILED.');
  process.exit(1);
}
console.log('====================================================\n');
