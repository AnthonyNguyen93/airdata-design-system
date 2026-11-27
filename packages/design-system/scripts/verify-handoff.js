/**
 * Airdata Design System — Phase 05B Final Handoff & Governance Verifier
 *
 * Verifies:
 * 1. Single authoritative documentation source (root handoff/ exists, packages/design-system/handoff absent)
 * 2. Four handoff documents, technical references, and relative Markdown link integrity
 * 3. Exact Phase 04A foundation counts from source manifest (165 primitives, 12 theme, 160 semantic, 2 modes, 13 text styles, 4 effects = 514 items)
 * 4. Complete 23 component families fidelity against production source
 * 5. Complete 27 seed icons fidelity against production exports (including 3 sort targets)
 * 6. Zero invented icons or synthetic typography names
 * 7. Table & DataTable density contract strictly enforced as compact | comfortable only
 * 8. Package, CSS, peer dependencies, and CommonJS contract fidelity
 * 9. Real API code samples presence in developer onboarding & verified TypeScript compilation
 * 10. Truthful Figma publishing state (04A/04B locked, local plugin available, runtime import unverified, library unpublished)
 * 11. Zero credentials requested in documentation (authorized SSO workflows specified)
 * 12. Truthful governance (local verifiers implemented vs proposed CI/CD and proposed branch protection)
 * 13. Candidate release status (v0.1.0-rc.1, candidate, unpublished)
 * 14. Accurate accessibility and browser support wording (no global certification claims)
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PKG_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(PKG_DIR, '..', '..');
const CANONICAL_HANDOFF_DIR = path.join(REPO_ROOT, 'handoff');
const REFERENCE_DIR = path.join(REPO_ROOT, 'docs');
const DEPRECATED_PKG_HANDOFF_DIR = path.join(PKG_DIR, 'handoff');

const PKG_PATH = path.join(PKG_DIR, 'package.json');
const ICON_INDEX_PATH = path.join(PKG_DIR, 'src', 'components', 'Icon', 'index.ts');
const FOUNDATIONS_MANIFEST_PATH = path.join(PKG_DIR, 'figma', 'generated', 'figma-foundations-manifest.json');
const FOUNDATIONS_VARS_PATH = path.join(PKG_DIR, 'figma', 'foundations', 'variables.json');
const NEXT_FIXTURE_DIR = path.join(PKG_DIR, 'qa', 'next14-fixture');
const TEST_EXAMPLES_PATH = path.join(NEXT_FIXTURE_DIR, 'app', 'test-examples.tsx');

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
console.log('AIRDATA DESIGN SYSTEM — FINAL HANDOFF AUDIT (05B)');
console.log('======================================================\n');

// 1. Audit Single Authoritative Documentation Source
console.log('1. Auditing Documentation Ownership & Single Authoritative Source:');
assert(fs.existsSync(CANONICAL_HANDOFF_DIR), `Canonical documentation exists at repo root: handoff/`);
assert(!fs.existsSync(DEPRECATED_PKG_HANDOFF_DIR), `Deprecated duplicate directory absent: packages/design-system/handoff/`);

const handoffDocs = ['README.md', 'ba-onboarding.md', 'designer-onboarding.md', 'developer-onboarding.md'];
const referenceDocs = ['architecture.md', 'component-catalog.md', 'glossary.md', 'governance.md', 'troubleshooting.md', 'verification-checklist.md'];
const expectedDocs = [
  ...handoffDocs.map(file => path.join(CANONICAL_HANDOFF_DIR, file)),
  ...referenceDocs.map(file => path.join(REFERENCE_DIR, file)),
];
const actualHandoffDocs = fs.readdirSync(CANONICAL_HANDOFF_DIR).filter(file => file.endsWith('.md')).sort();
assert(JSON.stringify(actualHandoffDocs) === JSON.stringify([...handoffDocs].sort()), 'Handoff has exactly the common, BA, DEV, and Designer documents');

for (const docPath of expectedDocs) {
  assert(fs.existsSync(docPath), `Document exists: ${path.relative(REPO_ROOT, docPath)}`);
}

// 2. Audit Markdown Link Integrity
console.log('\n2. Auditing Relative Markdown Link Integrity:');
let linkErrors = 0;
for (const docPath of expectedDocs) {
  const content = fs.readFileSync(docPath, 'utf8');
  const linkMatches = [...content.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)];
  for (const match of linkMatches) {
    const rawTarget = match[2];
    if (
      rawTarget.startsWith('http://') ||
      rawTarget.startsWith('https://') ||
      rawTarget.startsWith('mailto:') ||
      rawTarget.startsWith('#')
    ) {
      continue;
    }
    const cleanTarget = rawTarget.split('#')[0];
    if (cleanTarget) {
      const resolvedPath = path.resolve(path.dirname(docPath), cleanTarget);
      if (!fs.existsSync(resolvedPath)) {
        console.error(`  ✗ Dead link in ${path.relative(REPO_ROOT, docPath)}: "${rawTarget}" -> "${resolvedPath}" does not exist`);
        linkErrors++;
      }
    }
  }
}
assert(linkErrors === 0, `All internal relative markdown links resolve to existing files (errors: ${linkErrors})`);

// 3. Audit Exact Phase 04A Foundation Counts from Source Manifest
console.log('\n3. Auditing Exact Phase 04A Foundation Counts:');
const manifest = JSON.parse(fs.readFileSync(FOUNDATIONS_MANIFEST_PATH, 'utf8'));
const varsData = JSON.parse(fs.readFileSync(FOUNDATIONS_VARS_PATH, 'utf8'));

const primColl = varsData.collections.find((c) => c.name === 'DS / Primitives');
const themeColl = varsData.collections.find((c) => c.name === 'DS / Theme');
const semColl = varsData.collections.find((c) => c.name === 'DS / Semantic');

assert(primColl && primColl.variables.length === 165, `DS / Primitives contains exactly 165 variables (found: ${primColl?.variables.length})`);
assert(primColl && primColl.modes.length === 1 && primColl.modes[0] === 'Value', 'DS / Primitives mode is single "Value"');

assert(themeColl && themeColl.variables.length === 12, `DS / Theme contains exactly 12 variables (found: ${themeColl?.variables.length})`);
assert(themeColl && themeColl.modes.length === 1 && themeColl.modes[0] === 'Airdata', 'DS / Theme mode is single "Airdata"');

assert(semColl && semColl.variables.length === 160, `DS / Semantic contains exactly 160 variables (found: ${semColl?.variables.length})`);
assert(semColl && semColl.modes.length === 2, `DS / Semantic has exactly 2 modes (found: ${semColl?.modes.length})`);
assert(semColl && semColl.modes.includes('Light') && semColl.modes.includes('Dark (Provisional)'), 'DS / Semantic modes are "Light" and "Dark (Provisional)"');

assert(manifest.summary.primitivesCount === 165, 'Manifest primitivesCount is 165');
assert(manifest.summary.themeCount === 12, 'Manifest themeCount is 12');
assert(manifest.summary.semanticVariableCount === 160, 'Manifest semanticVariableCount is 160');
assert(manifest.summary.textStylesCount === 13, 'Manifest textStylesCount is 13');
assert(manifest.summary.effectStylesCount === 4, 'Manifest effectStylesCount is 4');
assert(manifest.summary.totalItems === 514, 'Manifest totalItems is exactly 514');

// Verify counts documented accurately in designer-onboarding.md and architecture.md
const designerOnboardingContent = fs.readFileSync(path.join(CANONICAL_HANDOFF_DIR, 'designer-onboarding.md'), 'utf8');
const archContent = fs.readFileSync(path.join(REFERENCE_DIR, 'architecture.md'), 'utf8');

assert(designerOnboardingContent.includes('165 unique variables'), 'Designer onboarding documents 165 primitive variables');
assert(designerOnboardingContent.includes('12 unique variables'), 'Designer onboarding documents 12 theme variables');
assert(designerOnboardingContent.includes('160 unique variables'), 'Designer onboarding documents 160 semantic variables');
assert(designerOnboardingContent.includes('2 modes') && designerOnboardingContent.includes('Light') && designerOnboardingContent.includes('Dark (Provisional)'), 'Designer onboarding documents 2 semantic modes');
assert(designerOnboardingContent.includes('13 Locked Text Styles'), 'Designer onboarding documents 13 text styles');
assert(designerOnboardingContent.includes('4 Locked Elevations'), 'Designer onboarding documents 4 effect styles');

assert(archContent.includes('165 variables'), 'Architecture blueprint documents 165 primitive variables');
assert(archContent.includes('12 variables'), 'Architecture blueprint documents 12 theme variables');
assert(archContent.includes('160 variables'), 'Architecture blueprint documents 160 semantic variables');
assert(archContent.includes('514 items'), 'Architecture blueprint documents 514 manifest items total');

// 4. Audit 23 Component Families Fidelity
console.log('\n4. Auditing Component Families Fidelity:');
const catalogContent = fs.readFileSync(path.join(REFERENCE_DIR, 'component-catalog.md'), 'utf8');
const expectedComponents = [
  'Button', 'IconButton', 'Input', 'Textarea', 'Checkbox', 'Radio', 'Switch',
  'Select', 'Combobox', 'Badge', 'Alert', 'Spinner', 'Progress', 'Breadcrumb',
  'Tabs', 'Pagination', 'Tooltip', 'Popover', 'Menu', 'Dialog', 'Table',
  'DataTable', 'Icon'
];

assert(expectedComponents.length === 23, 'Authoritative component count is 23');
for (const comp of expectedComponents) {
  assert(catalogContent.includes(`**${comp}**`) || catalogContent.includes(`### ${comp}`), `Component Catalog references "${comp}"`);
}

// 5. Audit 27 Seed Icons Fidelity & Absence of Invented Names
console.log('\n5. Auditing Iconography Fidelity:');
const iconIndexContent = fs.readFileSync(ICON_INDEX_PATH, 'utf8');
const sourceIcons = [...iconIndexContent.matchAll(/export \* from '\.\/icons\/(\w+)';/g)].map((m) => m[1]);
assert(sourceIcons.length === 27, `Source icon exports count is exactly 27 (found: ${sourceIcons.length})`);

for (const icon of sourceIcons) {
  assert(catalogContent.includes(icon), `Component Catalog documents source icon "${icon}"`);
}

assert(sourceIcons.includes('SortNeutralIcon'), 'Source includes SortNeutralIcon');
assert(sourceIcons.includes('SortAscendingIcon'), 'Source includes SortAscendingIcon');
assert(sourceIcons.includes('SortDescendingIcon'), 'Source includes SortDescendingIcon');
assert(catalogContent.includes('SortNeutralIcon'), 'Catalog includes SortNeutralIcon');
assert(catalogContent.includes('SortAscendingIcon'), 'Catalog includes SortAscendingIcon');
assert(catalogContent.includes('SortDescendingIcon'), 'Catalog includes SortDescendingIcon');

const forbiddenInventedIcons = [
  'ChevronLeftIcon',
  'ChevronRightIcon',
  'ChevronUpIcon',
  'AlertCircle',
  'CheckCircle',
  'Filter',
];
for (const forbidden of forbiddenInventedIcons) {
  assert(!sourceIcons.includes(forbidden), `Forbidden icon "${forbidden}" is absent from source exports`);
  assert(!catalogContent.includes(`\`${forbidden}\``), `Forbidden icon "${forbidden}" is not documented as an exported component`);
}

// 6. Audit Table & DataTable Density Contract
console.log('\n6. Auditing Density Contract (compact | comfortable only):');
assert(catalogContent.includes("export type TableDensity = 'compact' | 'comfortable';"), 'Catalog specifies TableDensity as "compact" | "comfortable"');
assert(catalogContent.includes("export type DataTableDensity = 'compact' | 'comfortable';"), 'Catalog specifies DataTableDensity as "compact" | "comfortable"');

const devOnboardingContent = fs.readFileSync(path.join(CANONICAL_HANDOFF_DIR, 'developer-onboarding.md'), 'utf8');
assert(devOnboardingContent.includes('density="compact"'), 'Developer onboarding includes density="compact" example');
assert(!catalogContent.includes("'normal' | 'relaxed'"), 'Catalog contains zero "normal" or "relaxed" density options');
assert(!devOnboardingContent.includes('density="normal"'), 'Developer onboarding contains zero "density=normal"');
assert(!devOnboardingContent.includes('density="relaxed"'), 'Developer onboarding contains zero "density=relaxed"');

// 7. Audit Package, CSS, and Peer Dependency Contracts
console.log('\n7. Auditing Package Contract Fidelity:');
const pkg = JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'));
assert(pkg.name === '@airdata/design-system', 'Package name is "@airdata/design-system"');
assert(pkg.version === '0.1.0', 'Package version is 0.1.0');
assert(pkg.main === 'dist/index.js', 'main points to "dist/index.js"');
assert(pkg.types === 'dist/index.d.ts', 'types points to "dist/index.d.ts"');
assert(pkg.style === 'styles.css', 'style points to "styles.css"');
assert(pkg.module === undefined, 'Misleading "module" field remains absent');
assert(pkg.peerDependencies.react === '^18.3.0', 'React peer dependency is "^18.3.0"');
assert(pkg.peerDependencies['react-dom'] === '^18.3.0', 'ReactDOM peer dependency is "^18.3.0"');

assert(devOnboardingContent.includes('@airdata/design-system/styles.css'), 'Developer onboarding documents "@airdata/design-system/styles.css"');
assert(devOnboardingContent.includes('@airdata/design-system/tokens'), 'Developer onboarding documents "@airdata/design-system/tokens"');
assert(devOnboardingContent.includes('@airdata/design-system/icons'), 'Developer onboarding documents "@airdata/design-system/icons"');

// 8. Audit Real API Samples & TypeScript Compilation
console.log('\n8. Auditing Real API Code Samples & TypeScript Compilation:');
assert(devOnboardingContent.includes('<Button variant="primary"'), 'Developer onboarding includes real Button sample');
assert(devOnboardingContent.includes('<IconButton'), 'Developer onboarding includes real IconButton sample');
assert(devOnboardingContent.includes('<Input'), 'Developer onboarding includes real Input sample');
assert(devOnboardingContent.includes('<Combobox'), 'Developer onboarding includes real Combobox sample');
assert(devOnboardingContent.includes('<Dialog'), 'Developer onboarding includes real Dialog sample');
assert(devOnboardingContent.includes('<DataTable'), 'Developer onboarding includes real DataTable sample');
assert(devOnboardingContent.includes('<AircraftIcon'), 'Developer onboarding includes real AircraftIcon sample');

// Verify that test-examples.tsx exists and passes TypeScript compilation
assert(fs.existsSync(TEST_EXAMPLES_PATH), 'test-examples.tsx fixture exists for verifying developer samples');
try {
  execSync('npx tsc --noEmit', { cwd: NEXT_FIXTURE_DIR, stdio: 'pipe' });
  assert(true, 'Developer onboarding code examples compile cleanly via TypeScript (tsc --noEmit)');
} catch (err) {
  assert(false, `Developer onboarding code examples failed TypeScript compilation: ${err.message}`);
}

// 9. Audit Figma Runtime & Publishing Limitations
console.log('\n9. Auditing Figma Publishing Limitations & Honesty:');
assert(designerOnboardingContent.includes('realFigmaPublishing: "NOT_PERFORMED"'), 'Designer onboarding notes realFigmaPublishing is NOT_PERFORMED');
assert(designerOnboardingContent.includes('UNVERIFIED / PENDING AUTHORIZATION'), 'Figma import checklist is explicitly flagged unverified / pending authorization');
assert(designerOnboardingContent.includes('Local Plugin Scaffold'), 'Designer onboarding distinguishes local plugin scaffold');
assert(designerOnboardingContent.includes('Runtime Import Verification') && designerOnboardingContent.includes('NOT PERFORMED'), 'Designer onboarding explicitly states runtime import is NOT PERFORMED');
assert(designerOnboardingContent.includes('Airdata UI'), 'Designer onboarding specifies Airdata UI as primary font');
assert(designerOnboardingContent.includes('#16610E'), 'Designer onboarding specifies Airdata Forest Green #16610E');
assert(designerOnboardingContent.includes('<= 165 total variants'), 'Designer onboarding enforces <= 165 variant ceiling');

// 10. Audit Zero Credentials Requested in Documentation
console.log('\n10. Auditing Zero Credential Requests in Documentation:');
let credentialLeak = false;
for (const docPath of expectedDocs) {
  const content = fs.readFileSync(docPath, 'utf8');
  if (content.toLowerCase().includes('provide credentials directly') || content.toLowerCase().includes('pending enterprise credentials')) {
    console.error(`  ✗ Credential request found in ${path.relative(REPO_ROOT, docPath)}`);
    credentialLeak = true;
  }
}
assert(!credentialLeak, 'Zero administrator credentials requested directly in documentation');
assert(designerOnboardingContent.includes('Implementers must never request or handle administrator credentials directly'), 'Designer onboarding explicitly prohibits requesting administrator credentials');
assert(designerOnboardingContent.includes('approved enterprise SSO workflows'), 'Designer onboarding specifies authorized enterprise SSO login workflows');

// 11. Audit Governance Accuracy (Local Verifiers vs Proposed CI/CD)
console.log('\n11. Auditing Governance Accuracy:');
const governanceContent = fs.readFileSync(path.join(REFERENCE_DIR, 'governance.md'), 'utf8');
assert(governanceContent.includes('Implemented & Enforced Locally'), 'Governance identifies local verifier (npm test) as implemented locally');
assert(governanceContent.includes('proposed governance capability'), 'Governance explicitly marks remote CI as a proposed capability');
assert(governanceContent.includes('proposed repository policies'), 'Governance marks remote GitHub branch protection as proposed repository policies');

// 12. Audit Candidate & Publishing Safeguards
console.log('\n12. Auditing Candidate & Publishing Safeguards:');
const readmeContent = fs.readFileSync(path.join(CANONICAL_HANDOFF_DIR, 'README.md'), 'utf8');
assert(readmeContent.includes('v0.1.0-rc.1'), 'README identifies release candidate "v0.1.0-rc.1"');
assert(devOnboardingContent.toLowerCase().includes('published to the public npm registry'), 'Developer onboarding disclaims public npm availability');
assert(devOnboardingContent.includes('airdata-design-system-0.1.0.tgz'), 'Developer onboarding specifies local tarball workflow');

assert(pkg.private === undefined, 'package.json has no private: true field');
assert(!readmeContent.includes('private: true'), 'README does not falsely claim package.json has private: true');
assert(!devOnboardingContent.includes('private: true'), 'Developer onboarding does not claim private: true');

// 13. Audit Accessibility & Browser Support Statements
console.log('\n13. Auditing Accessibility & Browser Support Statements:');
assert(readmeContent.includes('Chế độ sáng là chuẩn áp dụng hiện tại'), 'README specifies Light mode approved baseline');
assert(readmeContent.includes('Chế độ tối đang ở giai đoạn thử nghiệm'), 'README specifies Dark mode remains provisional');
assert(readmeContent.includes('../packages/design-system/release/compatibility.json'), 'README links to the verified browser and accessibility scope');

for (const docPath of expectedDocs) {
  const doc = path.relative(REPO_ROOT, docPath);
  const content = fs.readFileSync(docPath, 'utf8');
  assert(!content.includes('certified for all browsers'), `Document ${doc} does not make fake browser certification claims`);
  assert(!content.includes('certified WCAG AAA'), `Document ${doc} does not make fake WCAG AAA certification claims`);
}

console.log('\n------------------------------------------------------');
if (failedTests > 0) {
  console.error(`FINAL HANDOFF AUDIT (05B) FAILED with ${failedTests} error(s).`);
  process.exit(1);
} else {
  console.log(`FINAL HANDOFF AUDIT (05B): ${passedTests} passed, 0 failed`);
  console.log('------------------------------------------------------\n');
}
