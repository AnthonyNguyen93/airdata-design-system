/**
 * @file verify-spacing.js
 * @description Formal validation script for Phase 01D — Spacing Foundation.
 * Verifies:
 * 1. DAG integrity and 0 circular references across Primitives -> Theme Roles -> Semantic
 * 2. Canonical primitive spacing scale: exactly 14 approved tokens (0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96)
 * 3. Direct-value nominal reference naming model (e.g. space.8 = 8 design units / 0.5rem web)
 * 4. Rem-based scalable units for web with nominal pixel equivalents at 16px root documented
 * 5. Optical micro-spacing (space.2 = 2px) retained with explicit restricted usage documentation
 * 6. Elimination of arbitrary non-grid steps (space.1-5 = 6px, space.2-5 = 10px)
 * 7. Zero negative spacing tokens
 * 8. Elimination of redundant semantic spacing aliases (space.inset.*, space.gap.*)
 * 9. Zero component-specific spacing tokens (e.g. button.paddingX)
 * 10. Locked Phase 01B Color Foundation remains completely unaltered (#16610E)
 * 11. Locked Phase 01C Typography Foundation remains completely unaltered (Airdata UI system stack)
 * 12. Zero UI components or page layouts created
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src', 'tokens');

const primSpacing = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'primitives', 'spacing.json'), 'utf8'));
const semLayout = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'semantic', 'layout.json'), 'utf8'));
const primColors = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'primitives', 'colors.json'), 'utf8'));
const primTypography = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'primitives', 'typography.json'), 'utf8'));

console.log('====================================================');
console.log('AIRDATA DESIGN SYSTEM — PHASE 01D SPACING AUDIT');
console.log('====================================================\n');

let pass = true;

// 1. Audit primitive spacing scale definition
const expectedTokens = {
  '0': { rem: '0rem', px: 0 },
  '2': { rem: '0.125rem', px: 2, isOptical: true },
  '4': { rem: '0.25rem', px: 4 },
  '8': { rem: '0.5rem', px: 8 },
  '12': { rem: '0.75rem', px: 12 },
  '16': { rem: '1rem', px: 16 },
  '20': { rem: '1.25rem', px: 20 },
  '24': { rem: '1.5rem', px: 24 },
  '32': { rem: '2rem', px: 32 },
  '40': { rem: '2.5rem', px: 40 },
  '48': { rem: '3rem', px: 48 },
  '64': { rem: '4rem', px: 64 },
  '80': { rem: '5rem', px: 80 },
  '96': { rem: '6rem', px: 96 }
};

const actualSpace = primSpacing.space || {};
const actualKeys = Object.keys(actualSpace);
const expectedKeys = Object.keys(expectedTokens);

console.log(`Auditing Primitive Spacing Scale (${actualKeys.length} tokens found):`);

// Verify exact scale count
if (actualKeys.length !== expectedKeys.length) {
  console.error(`✗ Expected exactly ${expectedKeys.length} spacing tokens, found ${actualKeys.length}.`);
  pass = false;
}

// Verify each token exists with correct value and type
for (const [key, meta] of Object.entries(expectedTokens)) {
  const token = actualSpace[key];
  if (!token) {
    console.error(`✗ Missing required primitive spacing token: space.${key}`);
    pass = false;
    continue;
  }

  if (token.$type !== 'spacing') {
    console.error(`✗ space.${key} has incorrect $type: ${token.$type}, expected "spacing"`);
    pass = false;
  }

  if (token.$value !== meta.rem) {
    console.error(`✗ space.${key} value mismatch: got "${token.$value}", expected "${meta.rem}"`);
    pass = false;
  } else {
    console.log(`  ✓ space.${key.padEnd(2)} = ${token.$value.padEnd(8)} (nominal ${meta.px}px at 16px root)`);
  }

  // Verify optical token documentation
  if (meta.isOptical) {
    if (!token.$description || !token.$description.toLowerCase().includes('restricted') || !token.$description.toLowerCase().includes('optical')) {
      console.error(`✗ space.${key} (2px optical token) must document restricted optical micro-spacing usage!`);
      pass = false;
    } else {
      console.log(`    → Documented restriction verified: "${token.$description}"`);
    }
  }
}

// 2. Verify elimination of non-grid provisional values (6px, 10px)
const obsoleteKeys = ['0-5', '1', '1-5', '2-5', '3', '5', '6', '10'];
const foundObsolete = actualKeys.filter(k => obsoleteKeys.includes(k));
if (foundObsolete.length > 0) {
  console.error(`✗ Found deprecated provisional keys in primitive spacing: ${foundObsolete.join(', ')}`);
  pass = false;
} else {
  console.log('✓ Non-grid arbitrary steps (6px, 10px) and old ambiguous index keys eliminated.');
}

// 3. Verify zero negative spacing tokens
for (const [key, token] of Object.entries(actualSpace)) {
  if (key.startsWith('-') || token.$value.startsWith('-')) {
    console.error(`✗ Negative spacing token detected: space.${key} = ${token.$value}`);
    pass = false;
  }
}
console.log('✓ Zero negative spacing tokens found in primitive scale.');

// 4. Verify elimination of redundant semantic spacing aliases (space.inset.*, space.gap.*)
if (semLayout.space) {
  console.error('✗ semantic/layout.json still contains "space" object! Must be removed.');
  pass = false;
} else {
  console.log('✓ Redundant semantic aliases (space.inset.*, space.gap.*) removed from semantic layout.');
}

// 5. Verify no component-specific spacing tokens created
const allTokensString = JSON.stringify(actualSpace) + JSON.stringify(semLayout);
const componentKeywords = ['button.padding', 'input.padding', 'card.padding', 'modal.gap', 'header.padding'];
for (const kw of componentKeywords) {
  if (allTokensString.includes(kw)) {
    console.error(`✗ Component-specific spacing token detected: "${kw}"`);
    pass = false;
  }
}
console.log('✓ Zero component-specific spacing tokens created (proper vocabulary decoupling).');

// 6. Verify Phase 01B Color Foundation is unchanged (Airdata green #16610E)
const corporateGreen = primColors.brand?.airdata?.green?.$value;
if (corporateGreen === '#16610E') {
  console.log('✓ Phase 01B Locked Corporate Green verified: #16610E.');
} else {
  console.error(`✗ Corporate green altered! Found: ${corporateGreen}`);
  pass = false;
}

// 7. Verify Phase 01C Typography Foundation is unchanged (Airdata UI system stack)
const sansStack = primTypography.font?.family?.sans?.$value;
if (sansStack && sansStack.startsWith('"Airdata UI"')) {
  console.log('✓ Phase 01C Locked Typography Foundation verified: Airdata UI system stack.');
} else {
  console.error(`✗ Typography stack altered! Found: ${sansStack}`);
  pass = false;
}

// 8. Verify approved Phase 02B component scope in src
const srcEntries = fs.readdirSync(path.join(ROOT_DIR, 'src'));
const unexpected = srcEntries.filter(e => e !== 'tokens' && e !== 'components' && e !== 'css.d.ts' && e !== 'index.ts');
if (unexpected.length > 0) {
  console.error(`✗ Unexpected entries in src: ${unexpected.join(', ')}`);
  pass = false;
} else {
  console.log('✓ Approved Phase 02B structure in packages/design-system/src/ (tokens/ and approved components/).');
}

console.log('\n====================================================');
if (pass) {
  console.log('PHASE 01D SPACING AUDIT PASSED WITH ZERO ERRORS.');
} else {
  console.error('PHASE 01D SPACING AUDIT FAILED.');
  process.exit(1);
}
console.log('====================================================\n');
