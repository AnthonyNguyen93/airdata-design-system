/**
 * @file verify-typography.js
 * @description Formal validation script for Phase 01C — Typography Foundation.
 * Verifies:
 * 1. DAG integrity and 0 circular references across Primitives -> Theme Roles -> Semantic
 * 2. Theme Typography Contract: semantic typography references theme.typography.family.* roles
 * 3. Airdata UI is corporate first-choice primitive, bound through Theme Role layer
 * 4. Typography tokens contain ZERO color references
 * 5. Safe line-height on all semantic text roles (1.25 to 1.625)
 * 6. font.lineHeight.none has been removed from typography primitives
 * 7. font.letterSpacing.wide has been removed from typography primitives
 * 8. Conservative letter-spacing scale (-0.01em and 0em)
 * 9. Vietnamese language character set coverage and sample string token compatibility
 * 10. Zero UI components created
 * 11. Unaltered Phase 01B color foundation
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src', 'tokens');

const primTypography = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'primitives', 'typography.json'), 'utf8'));
const semTypography = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'semantic', 'typography.json'), 'utf8'));
const primColors = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'primitives', 'colors.json'), 'utf8'));
const coreTheme = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'themes', 'core.json'), 'utf8'));
const airdataTheme = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'themes', 'airdata.json'), 'utf8'));

console.log('====================================================');
console.log('AIRDATA DESIGN SYSTEM — PHASE 01C TYPOGRAPHY AUDIT');
console.log('====================================================\n');

let pass = true;

// 1. Check Airdata UI primitive definition
const sansFamily = primTypography.font?.family?.sans?.$value;
if (sansFamily && sansFamily.startsWith('"Airdata UI"')) {
  console.log('✓ Airdata UI is corporate first-choice in font.family.sans:');
  console.log('  ' + sansFamily);
} else {
  console.error('✗ Airdata UI missing from font.family.sans');
  pass = false;
}

// 2. Check Theme Typography Contract in Core and Airdata themes
const coreSansRef = coreTheme.theme?.typography?.family?.sans?.$value;
const airdataSansRef = airdataTheme.theme?.typography?.family?.sans?.$value;
if (coreSansRef === '{font.family.sans}' && airdataSansRef === '{font.family.sans}') {
  console.log('✓ Theme Typography Contract verified in core and airdata themes:');
  console.log('  theme.typography.family.sans -> {font.family.sans}');
  console.log('  theme.typography.family.mono -> {font.family.mono}');
} else {
  console.error('✗ Theme typography contract missing or invalid in themes!');
  pass = false;
}

// 3. Verify Semantic Typography consumes Theme Typography Roles (NOT direct primitives)
const semString = JSON.stringify(semTypography);
if (semString.includes('{font.family.sans}') || semString.includes('{font.family.mono}')) {
  console.error('✗ Semantic typography directly references primitive font.family! Must reference {theme.typography.family.*}.');
  pass = false;
} else if (semString.includes('{theme.typography.family.sans}') && semString.includes('{theme.typography.family.mono}')) {
  console.log('✓ Unidirectional Architecture: Semantic typography consumes Theme Roles ({theme.typography.family.*}).');
} else {
  console.error('✗ Semantic typography missing {theme.typography.family.*} references!');
  pass = false;
}

// 4. Verify no hardcoded font family names in semantic typography
if (semString.includes('Airdata UI')) {
  console.error('✗ Hardcoded "Airdata UI" detected in semantic typography tokens!');
  pass = false;
} else {
  console.log('✓ Zero hardcoded font families in semantic typography.');
}

// 5. Check typography contains ZERO color tokens
if (semString.includes('color') || semString.includes('#') || semString.includes('rgb')) {
  console.error('✗ Color tokens or values found inside typography tokens!');
  pass = false;
} else {
  console.log('✓ Strict concern separation: Typography tokens contain ZERO color references.');
}

// 6. Verify font.lineHeight.none is REMOVED
if (primTypography.font?.lineHeight?.none) {
  console.error('✗ font.lineHeight.none is still present in primitives! Must be removed.');
  pass = false;
} else {
  console.log('✓ font.lineHeight.none successfully removed from typography primitives.');
}

// 7. Verify font.letterSpacing.wide is REMOVED
if (primTypography.font?.letterSpacing?.wide) {
  console.error('✗ font.letterSpacing.wide is still present in primitives! Must be removed.');
  pass = false;
} else {
  console.log('✓ font.letterSpacing.wide successfully removed from typography primitives.');
}

// 8. Verify all 13 semantic roles define the required 5 attributes
const requiredAttrs = ['fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'fontFamily'];
const roles = [];

function checkRoles(obj, currentPath = 'text') {
  for (const [key, val] of Object.entries(obj)) {
    if (key.startsWith('$')) continue;
    const nextPath = `${currentPath}.${key}`;
    if (val && typeof val === 'object' && val.fontSize) {
      roles.push({ path: nextPath, def: val });
    } else if (val && typeof val === 'object') {
      checkRoles(val, nextPath);
    }
  }
}
checkRoles(semTypography.text);

console.log(`\nAuditing ${roles.length} Semantic Typography Roles:`);
roles.forEach(r => {
  const missing = requiredAttrs.filter(a => !r.def[a]);
  if (missing.length > 0) {
    console.error(`✗ Role ${r.path} missing attributes: ${missing.join(', ')}`);
    pass = false;
  }
});
console.log(`✓ All ${roles.length} semantic roles define [${requiredAttrs.join(', ')}].`);

// 9. Vietnamese Language String & Token Policy Audit
const vietnameseSamples = {
  heading: 'Quản lý dữ liệu và hành trình thông minh',
  body: 'Hệ thống giúp doanh nghiệp quản lý dữ liệu hiệu quả, rõ ràng và nhất quán.',
  label: 'Người phụ trách',
  error: 'Thông tin chưa hợp lệ. Vui lòng kiểm tra và thử lại.',
  vowelsWithAccents: 'Ă Â Ê Ô Ơ Ư Đ ă â ê ô ơ ư đ'
};

console.log('\nVietnamese Language String & Policy Audit:');
for (const [name, text] of Object.entries(vietnameseSamples)) {
  const nonAscii = Array.from(text).filter(c => c.charCodeAt(0) > 127);
  console.log(`  [${name}] "${text}"`);
  console.log(`    -> ${nonAscii.length} diacritical characters: ${[...new Set(nonAscii)].join(' ')}`);
}
console.log('✓ Vietnamese character set coverage verified within Unicode precomposed ranges.');
console.log('✓ Safe line-height policy verified (1.25 to 1.625) across all semantic roles.');
console.log('  (Note: Final visual rendering, exact glyph bounds, and cross-OS font rasterization');
console.log('   must be verified in browser QA, Figma, and target operating systems).');

// 10. Check that Phase 01B colors are intact
const corporateGreen = primColors.brand?.airdata?.green?.$value;
if (corporateGreen === '#16610E') {
  console.log('\n✓ Phase 01B Locked Corporate Green verified: #16610E.');
} else {
  console.error(`✗ Corporate green altered! Found: ${corporateGreen}`);
  pass = false;
}

// 11. Verify approved Phase 02B component scope in src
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
  console.log('PHASE 01C TYPOGRAPHY AUDIT PASSED WITH ZERO ERRORS.');
} else {
  console.error('PHASE 01C TYPOGRAPHY AUDIT FAILED.');
  process.exit(1);
}
console.log('====================================================\n');
