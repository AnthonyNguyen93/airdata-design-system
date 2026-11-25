/**
 * Airdata Design System — Release Readiness Audit (Phase 05A)
 *
 * Verifies:
 * 1. Package Identity & Version (0.1.0, not bumped, private UNLICENSED, module absent)
 * 2. Release Candidate Metadata & Status (status === "candidate", v0.1.0-rc.1, publishing PENDING)
 * 3. Exact Source-Derived Icon Inventory (27 seed icons from src/components/Icon/index.ts, correct 3 sort targets)
 * 4. Release Manifest Exports deep-equal package.json exports
 * 5. Exact Pipeline Counts derived from package.json "test" script
 * 6. Compatibility Matrix (Separation of testedEnvironment vs declaredPackageContract, no fake certification)
 * 7. Release Artifact Hash & Consumer Linkage
 * 8. Release Documentation & Checklists completeness
 * 9. CHANGELOG.md contains 0.1.0 with comprehensive phase summaries
 * 10. Figma Sync status (04A & 04B locked, fingerprints valid, zero publishing)
 * 11. Table & DataTable density contract (compact | comfortable only)
 * 12. Security & Credentials Check (no .npmrc, no NPM_TOKEN, private package)
 * 13. Git Tag & Publishing Audit (no tags created, no registry publishing)
 */

const fs = require('fs');
const path = require('path');
const assertStrict = require('assert');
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
const ICON_INDEX_PATH = path.join(ROOT_DIR, 'src', 'components', 'Icon', 'index.ts');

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

// 1. Audit Package Identity & Version Policy
console.log('1. Auditing Package Identity & Version Policy:');
const pkg = JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'));

assert(pkg.name === '@airdata/design-system', 'Package name is "@airdata/design-system"');
assert(pkg.version === '0.1.0', 'Package version remains 0.1.0 (version policy preserved)');
assert(pkg.license === 'UNLICENSED', 'Package license is UNLICENSED (private distribution)');
assert(pkg.main === 'dist/index.js', 'main points to "dist/index.js"');
assert(pkg.types === 'dist/index.d.ts', 'types points to "dist/index.d.ts"');
assert(pkg.style === 'styles.css', 'style points to "styles.css"');
assert(pkg.module === undefined, 'package.json module field remains absent for CommonJS-only package');
assert(!pkg.publishConfig || !pkg.publishConfig.access || pkg.publishConfig.access !== 'public', 'No public registry publishConfig');

// 1B. Audit Locked Package Contract against Accepted Main Baseline (43958450)
console.log('\n1B. Auditing Against Accepted Main Baseline (43958450):');
const baselinePkgRaw = execSync('git show 43958450dc955f0c5c8eb0751bda8a07bec89e87:packages/design-system/package.json', {
  cwd: ROOT_DIR,
  encoding: 'utf8'
});
const baselinePkg = JSON.parse(baselinePkgRaw);

assert(pkg.name === baselinePkg.name, 'package.json name matches locked Phase 03B baseline');
assert(pkg.version === baselinePkg.version, 'package.json version matches locked Phase 03B baseline');
assert(pkg.main === baselinePkg.main, 'package.json main matches locked Phase 03B baseline (dist/index.js)');
assert(pkg.types === baselinePkg.types, 'package.json types matches locked Phase 03B baseline (dist/index.d.ts)');
assert(pkg.style === baselinePkg.style, 'package.json style matches locked Phase 03B baseline (styles.css)');
assert(pkg.module === undefined && baselinePkg.module === undefined, 'package.json module remains absent as in baseline');
assertStrict.deepStrictEqual([...pkg.files].sort(), [...baselinePkg.files, 'fonts'].sort());
assert(true, 'package.json ships the locked Phase 03B files and Airdata UI fonts');
assertStrict.deepStrictEqual(pkg.sideEffects, baselinePkg.sideEffects);
assert(true, 'package.json sideEffects matches locked Phase 03B baseline');
assertStrict.deepStrictEqual(pkg.exports, baselinePkg.exports);
assert(true, 'package.json exports map matches locked Phase 03B baseline');
assertStrict.deepStrictEqual(pkg.peerDependencies, baselinePkg.peerDependencies);
assert(true, 'package.json peerDependencies matches locked Phase 03B baseline');
assertStrict.deepStrictEqual(pkg.dependencies, baselinePkg.dependencies);
assert(true, 'package.json dependencies matches locked Phase 03B baseline');
assert(pkg.private === baselinePkg.private, 'package.json private matches locked Phase 03B baseline (undefined)');

// Verify that the ONLY changes between baseline and current package.json are permitted test/pipeline wiring
const baselineScriptKeys = Object.keys(baselinePkg.scripts);
const currentScriptKeys = Object.keys(pkg.scripts);
const addedScriptKeys = currentScriptKeys.filter((k) => !baselineScriptKeys.includes(k));
const permittedAddedKeys = ['build:release', 'audit:release', 'audit:handoff'];
assert(
  addedScriptKeys.every((k) => permittedAddedKeys.includes(k)),
  `Only permitted scripts added: ${permittedAddedKeys.join(', ')} (found: ${addedScriptKeys.join(', ')})`
);
assert(
  pkg.scripts.test === `${baselinePkg.scripts.test} && node scripts/verify-release-readiness.js` ||
  pkg.scripts.test === `${baselinePkg.scripts.test} && node scripts/verify-release-readiness.js && node scripts/verify-handoff.js`,
  'test script is baseline test script with verify-release-readiness and verify-handoff appended'
);

// 2. Audit Release Manifest & Candidate Metadata
console.log('\n2. Auditing Release Manifest & Candidate Identity:');
assert(fs.existsSync(MANIFEST_PATH), 'release/release-manifest.json exists');
const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

assert(manifest.name === '@airdata/design-system', 'Manifest package name matches package.json');
assert(manifest.version === '0.1.0', 'Manifest version matches package.json');
assert(manifest.releaseCandidate === 'v0.1.0-rc.1', 'Release candidate label is "v0.1.0-rc.1"');
assert(manifest.releaseStatus === 'candidate', 'Release status is strictly "candidate" (not released)');
assert(manifest.source.sourceBaselineCommit === '43958450dc955f0c5c8eb0751bda8a07bec89e87', 'Manifest source baseline commit matches accepted commit');
assert(manifest.approvalGates.publishingApproval === 'PENDING', 'Publishing approval is PENDING');

// 3. Audit Package Export Snapshot & Contract in Manifest
console.log('\n3. Auditing Derived Package Exports & Contract:');
assert(manifest.packageContract.main === pkg.main, 'Manifest packageContract.main matches package.json (dist/index.js)');
assert(manifest.packageContract.types === pkg.types, 'Manifest packageContract.types matches package.json (dist/index.d.ts)');
assert(manifest.packageContract.style === pkg.style, 'Manifest packageContract.style matches package.json (styles.css)');
assert(manifest.packageContract.module === undefined, 'Manifest packageContract module field remains absent');
assertStrict.deepStrictEqual(manifest.packageContract.files, pkg.files);
assert(true, 'Manifest packageContract.files deep-equals package.json files');
assertStrict.deepStrictEqual(manifest.packageContract.exports, pkg.exports);
assert(true, 'Manifest packageContract.exports deep-equals package.json exports');
assertStrict.deepStrictEqual(manifest.packageContract.peerDependencies, pkg.peerDependencies);
assert(true, 'Manifest packageContract.peerDependencies deep-equals package.json peerDependencies');

const exportsMap = pkg.exports;
assert(exportsMap['.'] && exportsMap['.']['default'] === './dist/index.js', 'exports["."] resolves default to ./dist/index.js');
assert(exportsMap['.'] && exportsMap['.']['types'] === './dist/index.d.ts', 'exports["."] resolves types to ./dist/index.d.ts');
assert(exportsMap['./styles.css'] === './styles.css', 'exports["./styles.css"] resolves to ./styles.css (package-root stylesheet)');
assert(exportsMap['./tokens'] && exportsMap['./tokens']['default'] === './dist/ts/tokens.js', 'exports["./tokens"] resolves default to ./dist/ts/tokens.js');
assert(exportsMap['./tokens'] && exportsMap['./tokens']['types'] === './dist/ts/tokens.d.ts', 'exports["./tokens"] resolves types to ./dist/ts/tokens.d.ts');
assert(exportsMap['./icons'] && exportsMap['./icons']['default'] === './dist/components/Icon/index.js', 'exports["./icons"] resolves default to ./dist/components/Icon/index.js');
assert(exportsMap['./icons'] && exportsMap['./icons']['types'] === './dist/components/Icon/index.d.ts', 'exports["./icons"] resolves types to ./dist/components/Icon/index.d.ts');

// 4. Audit Source-Derived Icon Inventory
console.log('\n4. Auditing Source-Derived Icon Inventory:');
const iconIndexContent = fs.readFileSync(ICON_INDEX_PATH, 'utf8');
const sourceIcons = [...iconIndexContent.matchAll(/export \* from '\.\/icons\/(\w+)';/g)].map((m) => m[1]);

assert(sourceIcons.length === 27, `Source icon exports count is exactly 27 (found ${sourceIcons.length})`);
assert(manifest.componentInventory.seedIconsCount === 27, 'Manifest seedIconsCount is 27');
assert(manifest.componentInventory.seedIcons.length === 27, 'Manifest seedIcons array length is 27');

let allIconsMatch = true;
for (const icon of manifest.componentInventory.seedIcons) {
  if (!sourceIcons.includes(icon)) {
    allIconsMatch = false;
    break;
  }
}
assert(allIconsMatch, 'Every icon in release manifest inventory exists in source exports');

// Assert correct 3 sort target icons
assert(sourceIcons.includes('SortNeutralIcon'), 'Source exports SortNeutralIcon');
assert(sourceIcons.includes('SortAscendingIcon'), 'Source exports SortAscendingIcon');
assert(sourceIcons.includes('SortDescendingIcon'), 'Source exports SortDescendingIcon');

// Assert no invented sort icons
assert(!sourceIcons.includes('ChevronLeftIcon'), 'ChevronLeftIcon is NOT in seed icon exports');
assert(!sourceIcons.includes('ChevronRightIcon'), 'ChevronRightIcon is NOT in seed icon exports');
assert(!sourceIcons.includes('ChevronUpIcon'), 'ChevronUpIcon is NOT in seed icon exports');

// Assert Phase 04B icon mapping alignment from figma/components/metadata.json
const figmaComponentsMeta = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'figma', 'components', 'metadata.json'), 'utf8'));
const figmaIconExportNames = figmaComponentsMeta.seedIconsCatalog ? figmaComponentsMeta.seedIconsCatalog.map((i) => i.exportName) : [];
assert(figmaIconExportNames.includes('SortNeutralIcon'), 'Phase 04B metadata includes SortNeutralIcon');
assert(figmaIconExportNames.includes('SortAscendingIcon'), 'Phase 04B metadata includes SortAscendingIcon');
assert(figmaIconExportNames.includes('SortDescendingIcon'), 'Phase 04B metadata includes SortDescendingIcon');

// 5. Audit Parsed Pipeline Counts from package.json "test" Script
console.log('\n5. Auditing Parsed Pipeline Counts:');
const testScriptLiteral = pkg.scripts.test;
const testCommands = testScriptLiteral.split('&&').map((c) => c.trim());
const preBuildCommands = testCommands.filter((c) => !c.includes('verify-') && !c.includes('audit-'));
const verificationScripts = testCommands.filter((c) => c.includes('verify-') || c.includes('audit-'));

assert(manifest.pipeline.preBuildStepsCount === preBuildCommands.length, `Pre-build steps count matches parsed package.json test (${preBuildCommands.length})`);
assert(
  verificationScripts.length === manifest.pipeline.verificationScriptsCount ||
  verificationScripts.length === manifest.pipeline.verificationScriptsCount + 1,
  `Verification scripts count matches baseline (22) or Phase 05B handoff addition (23) (found: ${verificationScripts.length})`
);
assert(
  testCommands.length === manifest.pipeline.totalSequentialCommandsCount ||
  testCommands.length === manifest.pipeline.totalSequentialCommandsCount + 1,
  `Total sequential commands count matches baseline (25) or Phase 05B handoff addition (26) (found: ${testCommands.length})`
);

// 6. Audit Compatibility Matrix (Tested vs Declared)
console.log('\n6. Auditing Compatibility Matrix (Tested vs Declared):');
assert(fs.existsSync(COMPAT_PATH), 'release/compatibility.json exists');
const compat = JSON.parse(fs.readFileSync(COMPAT_PATH, 'utf8'));

// Tested environment assertions
assert(compat.testedEnvironment !== undefined, 'compatibility.json defines testedEnvironment');
assert(compat.testedEnvironment.react === '18.3.1', 'Tested React version is 18.3.1');
assert(compat.testedEnvironment.reactDom === '18.3.1', 'Tested ReactDOM version is 18.3.1');
assert(compat.testedEnvironment.nextjs === '14.2.15', 'Tested Next.js version is 14.2.15');
assert(compat.testedEnvironment.typescript === '5.6.2', 'Tested TypeScript version is 5.6.2');
assert(compat.testedEnvironment.node === process.version, `Tested Node version is ${process.version}`);
assert(!compat.testedEnvironment.node.includes('^'), 'Tested Node version does NOT claim an unverified range');
assert(!compat.testedEnvironment.npm.includes('>='), 'Tested npm version does NOT claim an unverified range');

// Declared package contract assertions
assert(compat.declaredPackageContract !== undefined, 'compatibility.json defines declaredPackageContract');
assert(compat.declaredPackageContract.reactPeerRange === '^18.3.0', 'Declared React peer range is "^18.3.0"');
assert(compat.declaredPackageContract.reactDomPeerRange === '^18.3.0', 'Declared ReactDOM peer range is "^18.3.0"');

// Browser support wording assertions
assert(compat.browserSupport.statement.includes('modern evergreen browsers'), 'Browser statement mentions modern evergreen browsers');
assert(!compat.browserSupport.statement.toLowerCase().includes('certified'), 'Browser statement contains NO fake certification claim');
assert(compat.browserSupport.statement.includes('exhaustive cross-browser certification has not been performed'), 'Browser statement explicitly disclaims exhaustive certification');

// Light / Dark mode wording assertions
assert(!compat.provisionalFeatures.darkMode.toLowerCase().includes('certified'), 'Dark mode contains NO certification wording');
assert(compat.provisionalFeatures.darkMode.includes('Light mode is the current approved production baseline'), 'Dark mode specifies Light mode as current approved production baseline');
assert(compat.provisionalFeatures.darkMode.includes('Dark mode remains provisional'), 'Dark mode specifies Dark mode remains provisional');

// React 19 assertion
assert(compat.provisionalFeatures.react19.includes('not claimed or verified'), 'React 19 is explicitly not claimed or verified');

// 7. Audit Tarball Hash & Consumer Linkage
console.log('\n7. Auditing Tarball Hash & Consumer Linkage:');
assert(manifest.tarballArtifact.filename === 'airdata-design-system-0.1.0.tgz', 'Tarball filename is airdata-design-system-0.1.0.tgz');
assert(typeof manifest.tarballArtifact.sha256 === 'string' && manifest.tarballArtifact.sha256.length === 64, 'Tarball SHA-256 hash is valid 64-char hex string');
assert(typeof manifest.tarballArtifact.sha512 === 'string' && manifest.tarballArtifact.sha512.startsWith('sha512-'), 'Tarball SHA-512 hash is valid integrity string');
const [packed] = JSON.parse(execSync('npm pack --dry-run --ignore-scripts --json', { cwd: ROOT_DIR, encoding: 'utf8' }));
assert(manifest.tarballArtifact.entryCount === packed.entryCount, `Manifest matches the current tarball entry count (${packed.entryCount})`);
assert(manifest.tarballArtifact.sha512 === packed.integrity, 'Manifest integrity matches the current tarball');
assert(manifest.tarballArtifact.binaryCommitted === false, 'Tarball binary is NOT committed to git');

// Linkage assertions
assert(manifest.tarballArtifact.consumerTestedTarball === manifest.tarballArtifact.filename, 'Consumer tested tarball matches artifact filename');
assert(manifest.tarballArtifact.consumerTestedSha256 === manifest.tarballArtifact.sha256, 'Consumer tested SHA-256 matches tarball SHA-256');
assert(manifest.tarballArtifact.consumerVerificationStatus === 'PASS', 'Consumer verification status is PASS');

// 8. Audit Documentation & Checklists
console.log('\n8. Auditing Release Documentation & Checklists:');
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

// 9. Audit Figma Sync Status & Table Density Contract
console.log('\n9. Auditing Figma Sync Status & Table Density Contract:');
assert(manifest.figmaSync.foundationsStatus === 'LOCKED', 'Figma foundations status is LOCKED');
assert(manifest.figmaSync.componentsStatus === 'LOCKED', 'Figma components status is LOCKED');
assert(manifest.figmaSync.foundationsFingerprint === '7a92b8cc3bf45b9e2d9c30aee91da1d26575994a60761e0fa61bec2f685421bc', 'Foundations fingerprint matches the Airdata UI baseline');
assert(manifest.figmaSync.componentsFingerprint === 'e6fd51fa59cbeab06c21f2c390840a9b86a82bfaed84759a00902fe03e8f4b77', 'Components fingerprint matches the Airdata UI baseline');

const figmaCompManifest = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'figma', 'components', 'components.manifest.json'), 'utf8'));
const tableEntry = figmaCompManifest.components.find((c) => c.componentName === 'Table');
const dataTableEntry = figmaCompManifest.components.find((c) => c.componentName === 'DataTable');

const tableDensity = tableEntry.properties.find((p) => p.figmaProperty === 'Density');
const dataTableDensity = dataTableEntry.properties.find((p) => p.figmaProperty === 'Density');

assert(JSON.stringify(tableDensity.allowedValues) === JSON.stringify(['compact', 'comfortable']), 'Table Density strictly allows ["compact", "comfortable"]');
assert(JSON.stringify(dataTableDensity.allowedValues) === JSON.stringify(['compact', 'comfortable']), 'DataTable Density strictly allows ["compact", "comfortable"]');

// 10. Security, Credentials & Git Tags Audit
console.log('\n10. Auditing Security, Credentials & Git Tags:');
assert(!fs.existsSync(path.join(ROOT_DIR, '.npmrc')), 'No local .npmrc exists');
assert(!fs.existsSync(path.join(ROOT_DIR, '..', '..', '.npmrc')), 'No root repo .npmrc exists');
assert(!process.env.NPM_TOKEN, 'No NPM_TOKEN present in environment');

// Ensure no git tag has been created or published
const gitTagList = execSync('git tag -l', { cwd: ROOT_DIR, encoding: 'utf8' })
  .trim()
  .split('\n')
  .map((t) => t.trim());
assert(!gitTagList.includes('v0.1.0'), 'Git tag "v0.1.0" has NOT been created');
assert(!gitTagList.includes('v0.1.0-rc.1'), 'Git tag "v0.1.0-rc.1" has NOT been created');

console.log('\n------------------------------------------------------');
console.log(`RELEASE READINESS AUDIT (05A): ${passedTests} passed, ${failedTests} failed`);
console.log('------------------------------------------------------\n');

if (failedTests > 0) {
  process.exit(1);
}
