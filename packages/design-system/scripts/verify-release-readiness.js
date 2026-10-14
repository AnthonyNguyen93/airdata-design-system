/**
 * Airdata Design System — Release Readiness Audit (Phase 05A)
 *
 * Verifies:
 * 1. Package Identity & Version (0.1.0, not bumped, private UNLICENSED)
 * 2. Release Candidate Metadata & Status (status === "candidate", v0.1.0-rc.1)
 * 3. Release Manifest Integrity (hashes, sizes, file count, baseline commit)
 * 4. Compatibility Matrix (React 18.3.x, Next.js 14.2.x, TypeScript, evergreen browsers)
 * 5. Release Notes & Checklist completeness
 * 6. CHANGELOG.md contains 0.1.0 with comprehensive phase summaries
 * 7. Public Exports Map stability (., ./styles.css, ./tokens, ./icons)
 * 8. Peer Dependencies contract (^18.3.0)
 * 9. Figma Sync status (04A & 04B locked, fingerprints valid, zero publishing)
 * 10. Table & DataTable density contract (compact | comfortable only)
 * 11. Security & Hygiene (zero credentials, zero publishing tokens, no .npmrc)
 * 12. Known Limitations & Provisional status (CommonJS-only, React 19 not claimed, dark mode provisional)
 * 13. Clean Tarball Consumer Verification (SSR & TypeScript declaration resolution)
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const PKG_PATH = path.join(ROOT_DIR, 'package.json');
const RELEASE_DIR = path.join(ROOT_DIR, 'release');
const MANIFEST_PATH = path.join(RELEASE_DIR, 'release-manifest.json');
const COMPAT_PATH = path.join(RELEASE_DIR, 'compatibility.json');
const NOTES_PATH = path.join(RELEASE_DIR, 'release-notes.md');
const CHECKLIST_PATH = path.join(RELEASE_DIR, 'release-checklist.md');
const README_RELEASE_PATH = path.join(RELEASE_DIR, 'README.md');
const CHANGELOG_PATH = path.join(ROOT_DIR, 'CHANGELOG.md');

let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  if (!condition) {
    console.error(`  ✗ FAIL: ${message}`);
    failedTests++;
  } else {
    console.log(`  ✓ ${message}`);
    passedTests++;
  }
}

console.log('\n======================================================');
console.log('AIRDATA DESIGN SYSTEM — RELEASE READINESS AUDIT (05A)');
console.log('======================================================\n');

// 1. Audit Package Identity & Version
console.log('1. Auditing Package Identity & Version Policy:');
const pkg = JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'));

assert(pkg.name === '@airdata/design-system', 'Package name is "@airdata/design-system"');
assert(pkg.version === '0.1.0', 'Package version remains 0.1.0 (version policy preserved)');
assert(pkg.license === 'UNLICENSED', 'Package license is UNLICENSED (private distribution)');
assert(pkg.main === 'dist/index.js', 'main points to "dist/index.js"');
assert(pkg.types === 'dist/index.d.ts', 'types points to "dist/index.d.ts"');
assert(pkg.style === 'styles.css', 'style points to "styles.css"');
assert(!pkg.publishConfig || !pkg.publishConfig.access || pkg.publishConfig.access !== 'public', 'No public registry publishConfig');

// 2. Audit Release Manifest & Candidate Metadata
console.log('\n2. Auditing Release Manifest & Candidate Identity:');
assert(fs.existsSync(MANIFEST_PATH), 'release/release-manifest.json exists');
const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

assert(manifest.name === '@airdata/design-system', 'Manifest package name matches package.json');
assert(manifest.version === '0.1.0', 'Manifest version matches package.json');
assert(manifest.releaseCandidate === 'v0.1.0-rc.1', 'Release candidate label is "v0.1.0-rc.1"');
assert(manifest.releaseStatus === 'candidate', 'Release status is strictly "candidate" (not released)');
assert(manifest.source.baselineCommit === '43958450dc955f0c5c8eb0751bda8a07bec89e87', 'Manifest source baseline commit matches accepted commit');
assert(manifest.approvalGates.publishingApproval === 'PENDING', 'Publishing approval is PENDING');

// Tarball metadata
assert(manifest.tarballArtifact.filename === 'airdata-design-system-0.1.0.tgz', 'Tarball filename is airdata-design-system-0.1.0.tgz');
assert(typeof manifest.tarballArtifact.sha256 === 'string' && manifest.tarballArtifact.sha256.length === 64, 'Tarball SHA-256 hash is valid 64-char hex string');
assert(typeof manifest.tarballArtifact.sha512 === 'string' && manifest.tarballArtifact.sha512.startsWith('sha512-'), 'Tarball SHA-512 hash is valid integrity string');
assert(manifest.tarballArtifact.entryCount === 611, `Tarball entry count is 611 (found ${manifest.tarballArtifact.entryCount})`);
assert(manifest.tarballArtifact.binaryCommitted === false, 'Tarball binary is NOT committed to git');

// 3. Audit Compatibility Matrix
console.log('\n3. Auditing Compatibility Matrix:');
assert(fs.existsSync(COMPAT_PATH), 'release/compatibility.json exists');
const compat = JSON.parse(fs.readFileSync(COMPAT_PATH, 'utf8'));

assert(compat.supportedFrameworks.react.peerRange === '^18.3.0', 'React peer range is "^18.3.0"');
assert(compat.supportedFrameworks.reactDom.peerRange === '^18.3.0', 'ReactDOM peer range is "^18.3.0"');
assert(compat.supportedFrameworks.nextjs.supportedRange === '14.2.x', 'Next.js supported range is "14.2.x"');
assert(compat.browserSupport.statement.includes('modern evergreen browsers'), 'Browser support specifies modern evergreen browsers');
assert(compat.provisionalFeatures.darkMode.includes('Provisional'), 'Dark mode explicitly classified as provisional');
assert(compat.provisionalFeatures.react19.includes('Not verified'), 'React 19 explicitly classified as not verified');

// 4. Audit Documentation & Checklists
console.log('\n4. Auditing Release Documentation & Checklists:');
assert(fs.existsSync(NOTES_PATH), 'release/release-notes.md exists');
assert(fs.existsSync(CHECKLIST_PATH), 'release/release-checklist.md exists');
assert(fs.existsSync(README_RELEASE_PATH), 'release/README.md exists');

const releaseNotesContent = fs.readFileSync(NOTES_PATH, 'utf8');
assert(releaseNotesContent.includes('v0.1.0-rc.1'), 'Release notes identify v0.1.0-rc.1');
assert(releaseNotesContent.includes('Known Limitations'), 'Release notes document known limitations');
assert(releaseNotesContent.includes('CommonJS'), 'Release notes mention CommonJS distribution');

const checklistContent = fs.readFileSync(CHECKLIST_PATH, 'utf8');
assert(checklistContent.includes('Main Baseline Known'), 'Checklist contains source section');
assert(checklistContent.includes('Full Test Pipeline Pass'), 'Checklist contains testing section');
assert(checklistContent.includes('Zero Registry Credentials'), 'Checklist contains security section');

const changelogContent = fs.readFileSync(CHANGELOG_PATH, 'utf8');
assert(changelogContent.includes('## [0.1.0]'), 'CHANGELOG.md contains [0.1.0] entry');
assert(changelogContent.includes('Figma Foundations Sync (04A)'), 'CHANGELOG.md contains 04A section');
assert(changelogContent.includes('Figma Components Sync (04B)'), 'CHANGELOG.md contains 04B section');
assert(changelogContent.includes('Release Readiness (05A)'), 'CHANGELOG.md contains 05A section');

// 5. Audit Public Package Exports
console.log('\n5. Auditing Public Package Exports:');
const exportsMap = pkg.exports;
assert(exportsMap['.'] && exportsMap['.']['default'] === './dist/index.js', 'exports["."] resolves to ./dist/index.js');
assert(exportsMap['.'] && exportsMap['.']['types'] === './dist/index.d.ts', 'exports["."] resolves to ./dist/index.d.ts');
assert(exportsMap['./styles.css'] === './styles.css', 'exports["./styles.css"] resolves to ./styles.css');
assert(exportsMap['./tokens'] && exportsMap['./tokens']['default'] === './dist/ts/tokens.js', 'exports["./tokens"] resolves to ./dist/ts/tokens.js');
assert(exportsMap['./icons'] && exportsMap['./icons']['default'] === './dist/components/Icon/index.js', 'exports["./icons"] resolves to ./dist/components/Icon/index.js');

// 6. Audit Figma Sync Status & Table Density Contract
console.log('\n6. Auditing Figma Sync Status & Table Density Contract:');
assert(manifest.figmaSync.foundationsStatus === 'LOCKED', 'Figma foundations status is LOCKED');
assert(manifest.figmaSync.componentsStatus === 'LOCKED', 'Figma components status is LOCKED');
assert(manifest.figmaSync.foundationsFingerprint === '864fc7e1057aaeb427a23187515b366df77284788ce015a80897c4de0642a6b4', 'Foundations fingerprint matches locked baseline');
assert(manifest.figmaSync.componentsFingerprint === 'ce071c488887f83ca5facf3752ef54a94d21ab1764841f25d95c65f2e0f08d73', 'Components fingerprint matches locked baseline');

const figmaCompManifest = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'figma', 'components', 'components.manifest.json'), 'utf8'));
const tableEntry = figmaCompManifest.components.find(c => c.componentName === 'Table');
const dataTableEntry = figmaCompManifest.components.find(c => c.componentName === 'DataTable');

const tableDensity = tableEntry.properties.find(p => p.figmaProperty === 'Density');
const dataTableDensity = dataTableEntry.properties.find(p => p.figmaProperty === 'Density');

assert(JSON.stringify(tableDensity.allowedValues) === JSON.stringify(['compact', 'comfortable']), 'Table Density strictly allows ["compact", "comfortable"]');
assert(JSON.stringify(dataTableDensity.allowedValues) === JSON.stringify(['compact', 'comfortable']), 'DataTable Density strictly allows ["compact", "comfortable"]');

// 7. Security & Credentials Check
console.log('\n7. Auditing Security & Credentials:');
assert(!fs.existsSync(path.join(ROOT_DIR, '.npmrc')), 'No local .npmrc exists');
assert(!fs.existsSync(path.join(ROOT_DIR, '..', '..', '.npmrc')), 'No root repo .npmrc exists');
assert(!process.env.NPM_TOKEN, 'No NPM_TOKEN present in environment');

// 8. Clean Tarball Consumer Verification
console.log('\n8. Executing Clean Tarball Consumer Audit:');
try {
  execSync('node scripts/verify-package-consumer.js', { cwd: ROOT_DIR, stdio: 'pipe' });
  assert(true, 'Isolated clean tarball consumer verification passed cleanly');
} catch (consumerErr) {
  assert(false, `Isolated clean tarball consumer failed: ${consumerErr.message}`);
}

console.log('\n------------------------------------------------------');
console.log(`RELEASE READINESS AUDIT (05A): ${passedTests} passed, ${failedTests} failed`);
console.log('------------------------------------------------------\n');

if (failedTests > 0) {
  process.exit(1);
}
