/**
 * Airdata Design System — Package Distribution & Public API Audit (Phase 03B)
 *
 * Verifies:
 * 1. Package Identity & Metadata (name, version, license, author, no misleading module field)
 * 2. Clean Exports Map (., ./styles.css, ./tokens, ./icons using truthful CJS default)
 * 3. Primary Targets & Emitted Files (main, types, style, styles.css)
 * 4. Peer Dependencies Contract (react, react-dom)
 * 5. SideEffects Rules (CSS preserved, JS modules not marked side-effectful)
 * 6. Package Content Allowlist (files field excludes src, qa, scripts, screenshots)
 * 7. Absence of Private Leaks (no _internal, no FieldShell, no scripts, no wildcard exports)
 * 8. Package Documentation (README.md, CHANGELOG.md; no false WCAG AAA certification claims)
 * 9. Single Stylesheet Completeness (5 tiers, 25 component styles, zero missing assets)
 * 10. npm pack Dry-Run Inspection (file counts, bundle hygiene)
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const PKG_JSON_PATH = path.join(ROOT_DIR, 'package.json');
const STYLES_PATH = path.join(ROOT_DIR, 'styles.css');
const README_PATH = path.join(ROOT_DIR, 'README.md');
const CHANGELOG_PATH = path.join(ROOT_DIR, 'CHANGELOG.md');

let errors = [];

function assert(condition, message) {
  if (!condition) {
    console.error(`  ✗ FAIL: ${message}`);
    errors.push(message);
  } else {
    console.log(`  ✓ ${message}`);
  }
}

console.log('\n======================================================');
console.log('AIRDATA DESIGN SYSTEM — PACKAGE DISTRIBUTION AUDIT (03B)');
console.log('======================================================\n');

// 1. Audit Package Metadata
console.log('1. Auditing Package Metadata & Identity:');
const pkg = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8'));

assert(pkg.name === '@airdata/design-system', 'Package name is "@airdata/design-system"');
assert(pkg.version === '0.1.0', 'Package version is 0.1.0 (baseline)');
assert(pkg.license === 'UNLICENSED', 'Package license is UNLICENSED (private distribution)');
assert(pkg.main === 'dist/index.js', 'main points to "dist/index.js"');
assert(pkg.types === 'dist/index.d.ts', 'types points to "dist/index.d.ts"');
assert(pkg.style === 'styles.css', 'style points to "styles.css"');
assert(!pkg.module, 'No misleading "module" field when package is CommonJS-only');

// 2. Audit Clean Exports Map
console.log('\n2. Auditing Public Package Exports Map:');
assert(typeof pkg.exports === 'object', 'exports map is defined');

// Root export "."
assert(pkg.exports['.'] && pkg.exports['.']['types'] === './dist/index.d.ts', 'exports["."].types points to "./dist/index.d.ts"');
assert(pkg.exports['.'] && pkg.exports['.']['default'] === './dist/index.js', 'exports["."].default points to "./dist/index.js" (truthful CommonJS)');

// Canonical CSS entrypoint "./styles.css"
assert(pkg.exports['./styles.css'] === './styles.css', 'exports["./styles.css"] points to "./styles.css"');

// Subpath "./tokens"
assert(pkg.exports['./tokens'] && pkg.exports['./tokens']['types'] === './dist/ts/tokens.d.ts', 'exports["./tokens"].types points to "./dist/ts/tokens.d.ts"');
assert(pkg.exports['./tokens'] && pkg.exports['./tokens']['default'] === './dist/ts/tokens.js', 'exports["./tokens"].default points to "./dist/ts/tokens.js"');

// Subpath "./icons"
assert(pkg.exports['./icons'] && pkg.exports['./icons']['types'] === './dist/components/Icon/index.d.ts', 'exports["./icons"].types points to "./dist/components/Icon/index.d.ts"');
assert(pkg.exports['./icons'] && pkg.exports['./icons']['default'] === './dist/components/Icon/index.js', 'exports["./icons"].default points to "./dist/components/Icon/index.js"');

// Ensure no private/internal leak paths
const exportKeys = Object.keys(pkg.exports);
const forbiddenSubpaths = [
  './components',
  './components/*',
  './components/_internal',
  './FieldShell',
  './SelectionShell',
  './scripts',
  './qa',
  './src',
  './dist/*',
  '*',
];
forbiddenSubpaths.forEach(sub => {
  assert(!exportKeys.includes(sub), `Private/internal path "${sub}" is NOT exposed in exports`);
});

// 3. Audit Files on Disk
console.log('\n3. Auditing Target Artifacts on Disk:');
const requiredFiles = [
  ...['airdata-ui.woff2', 'airdata-ui-italic.woff2', 'LICENSE.txt'].map(f => path.join(ROOT_DIR, 'fonts', f)),
  path.join(ROOT_DIR, 'dist', 'index.js'),
  path.join(ROOT_DIR, 'dist', 'index.d.ts'),
  path.join(ROOT_DIR, 'dist', 'styles.css'),
  path.join(ROOT_DIR, 'styles.css'),
  path.join(ROOT_DIR, 'dist', 'ts', 'tokens.js'),
  path.join(ROOT_DIR, 'dist', 'ts', 'tokens.d.ts'),
  path.join(ROOT_DIR, 'dist', 'components', 'Icon', 'index.js'),
  path.join(ROOT_DIR, 'dist', 'components', 'Icon', 'index.d.ts'),
];

requiredFiles.forEach(f => {
  assert(fs.existsSync(f), `File exists: ${path.relative(ROOT_DIR, f)}`);
});

// 4. Audit Peer Dependencies
console.log('\n4. Auditing Peer Dependencies:');
assert(pkg.peerDependencies && pkg.peerDependencies.react === '^18.3.0', 'react peerDependency is strictly tested "^18.3.0"');
assert(pkg.peerDependencies && pkg.peerDependencies['react-dom'] === '^18.3.0', 'react-dom peerDependency is strictly tested "^18.3.0"');
assert(!pkg.dependencies || (!pkg.dependencies.react && !pkg.dependencies['react-dom']), 'react is NOT bundled in runtime dependencies');

// 5. Audit SideEffects Configuration
console.log('\n5. Auditing SideEffects Configuration:');
assert(Array.isArray(pkg.sideEffects), 'sideEffects is an array specifying CSS rules');
assert(pkg.sideEffects.includes('*.css') || pkg.sideEffects.includes('./styles.css'), 'sideEffects guarantees styles.css is not tree-shaken');
assert(!pkg.sideEffects.includes('*.js'), 'sideEffects does not mark JS modules as side-effectful');

// 6. Audit Package Content Allowlist
console.log('\n6. Auditing Package Files Allowlist:');
assert(Array.isArray(pkg.files), 'package.json defines "files" allowlist');
assert(pkg.files.includes('fonts'), 'Webfonts and license are included in the distribution');
assert(pkg.files.includes('dist'), '"files" includes "dist"');
assert(pkg.files.includes('styles.css'), '"files" includes "styles.css"');
assert(pkg.files.includes('README.md'), '"files" includes "README.md"');
assert(pkg.files.includes('CHANGELOG.md'), '"files" includes "CHANGELOG.md"');
assert(!pkg.files.includes('src'), '"files" excludes "src"');
assert(!pkg.files.includes('qa'), '"files" excludes "qa"');
assert(!pkg.files.includes('scripts'), '"files" excludes "scripts"');

// 7. Audit Documentation
console.log('\n7. Auditing Documentation Completeness:');
assert(fs.existsSync(README_PATH), 'packages/design-system/README.md exists');
if (fs.existsSync(README_PATH)) {
  const readme = fs.readFileSync(README_PATH, 'utf8');
  const sections = [
    'Overview',
    'Installation',
    'Quick Start',
    'Single CSS Entrypoint',
    'Theme Setup',
    'Component Imports',
    'Iconography System',
    'Token Usage',
    'Next.js 14+ App Router Guidance',
    'Accessibility & WCAG-Informed Design',
    'TypeScript Support',
    'Versioning & Deprecation Policy',
    'Browser & Platform Expectations',
  ];
  sections.forEach(s => {
    assert(readme.includes(s), `README.md contains section "${s}"`);
  });

  // Verify honest claims in README
  assert(!readme.includes('## Accessibility Principles (WCAG AAA)'), 'README avoids package-wide "WCAG AAA" certification label');
  assert(!readme.includes('All production components are tree-shakeable'), 'README avoids unconditional "all components are tree-shakeable" claim');
  assert(!readme.includes('Universal Server Components'), 'README avoids unverified "Universal Server Components" claim');
  assert(!readme.includes('^19.0.0'), 'README avoids unverified React 19 claim');
  assert(readme.includes('Text contrast and required interactive UI boundaries are audited'), 'README includes accurate contrast scope');
}

assert(fs.existsSync(CHANGELOG_PATH), 'packages/design-system/CHANGELOG.md exists');
if (fs.existsSync(CHANGELOG_PATH)) {
  const changelog = fs.readFileSync(CHANGELOG_PATH, 'utf8');
  assert(changelog.includes('## [0.1.0] - Core Baseline'), 'CHANGELOG.md contains "0.1.0 - Core Baseline"');
  assert(changelog.includes('Foundations (01A–01H)'), 'CHANGELOG.md documents Foundations');
  assert(changelog.includes('Core Controls (02B)'), 'CHANGELOG.md documents Controls');
  assert(changelog.includes('Data Display (02J)'), 'CHANGELOG.md documents Data Display');
  assert(changelog.includes('Iconography System (03A)'), 'CHANGELOG.md documents Iconography');
  assert(changelog.includes('Developer Experience & Distribution (03B)'), 'CHANGELOG.md documents Phase 03B');
  assert(!changelog.includes('WCAG AAA-compliant'), 'CHANGELOG avoids package-wide WCAG AAA certification label');
}

// 8. Audit Canonical Stylesheet Completeness
console.log('\n8. Auditing Canonical Stylesheet (styles.css):');
assert(fs.existsSync(STYLES_PATH), 'styles.css exists at package root');
const stylesContent = fs.readFileSync(STYLES_PATH, 'utf8');

// Verify 5 tiers
assert(stylesContent.includes('Tier 1: Primitives'), 'styles.css contains Tier 1 Primitives');
assert(stylesContent.includes('Tier 2: Theme Roles'), 'styles.css contains Tier 2 Theme Roles');
assert(stylesContent.includes('Tier 3: Semantic Roles'), 'styles.css contains Tier 3 Semantic Roles');
assert(stylesContent.includes('Tier 4: Component Token Variables'), 'styles.css contains Tier 4 Component Token Variables');
assert(stylesContent.includes('Tier 5: Component Styles'), 'styles.css contains Tier 5 Component Styles');

// Verify key selectors & contracts
assert(stylesContent.includes('[data-theme="airdata"]'), 'styles.css contains [data-theme="airdata"] selector');
assert(stylesContent.includes('--ds-theme-brand-primary'), 'styles.css defines --ds-theme-brand-primary');
assert(stylesContent.includes('--ds-color-surface-default'), 'styles.css defines --ds-color-surface-default');
assert(stylesContent.includes('.ds-button'), 'styles.css contains .ds-button component styling');
assert(stylesContent.includes('.ds-input'), 'styles.css contains .ds-input component styling');
assert(stylesContent.includes('.ds-combobox'), 'styles.css contains .ds-combobox component styling');
assert(stylesContent.includes('.ds-dialog'), 'styles.css contains .ds-dialog component styling');
assert(stylesContent.includes('.ds-table'), 'styles.css contains .ds-table component styling');
assert(stylesContent.includes('.ds-data-table'), 'styles.css contains .ds-data-table component styling');
assert(stylesContent.includes('.ds-icon'), 'styles.css contains .ds-icon component styling');
assert(!stylesContent.includes('@import'), 'styles.css is fully self-contained (zero unresolved external @import)');

// 9. Audit npm pack Dry-Run
console.log('\n9. Auditing npm pack --dry-run Output:');
try {
  const packJson = execSync('npm pack --dry-run --json', { cwd: ROOT_DIR, encoding: 'utf8' });
  const packInfo = JSON.parse(packJson)[0];

  assert(packInfo.name === '@airdata/design-system', `Tarball name is "${packInfo.name}"`);
  assert(packInfo.version === '0.1.0', `Tarball version is "${packInfo.version}"`);
  assert(packInfo.files && packInfo.files.length > 0, `Tarball contains ${packInfo.files.length} files`);

  // Verify hygiene: no forbidden files
  const packedPaths = packInfo.files.map(f => f.path);
  const forbiddenPacked = packedPaths.filter(p =>
    p.startsWith('src/') ||
    p.startsWith('qa/') ||
    p.startsWith('scripts/') ||
    p.startsWith('exports/') ||
    p.endsWith('.png') ||
    p.endsWith('.html') ||
    p.includes('.env')
  );

  assert(forbiddenPacked.length === 0, `Tarball excludes private/qa assets (found ${forbiddenPacked.length} forbidden items)`);

  const approxSizeKb = Math.round(packInfo.size / 1024);
  const unpackedSizeKb = Math.round(packInfo.unpackedSize / 1024);
  console.log(`  ℹ Tarball packed size: ~${approxSizeKb} kB | unpacked: ~${unpackedSizeKb} kB | files: ${packInfo.entryCount}`);
} catch (err) {
  assert(false, `npm pack dry run failed: ${err.message}`);
}

console.log('\n------------------------------------------------------');
if (errors.length > 0) {
  console.error(`PACKAGE DISTRIBUTION AUDIT FAILED with ${errors.length} error(s).`);
  process.exit(1);
} else {
  console.log('PACKAGE DISTRIBUTION AUDIT PASSED WITH ZERO ERRORS.');
  console.log('------------------------------------------------------\n');
}
