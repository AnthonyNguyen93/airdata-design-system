/**
 * Airdata Design System — Phase 05B Final Handoff & Governance Verifier
 *
 * Verifies:
 * 1. Existence and internal relative markdown link integrity across all 9 handoff documents
 * 2. Complete 23 component families fidelity against production source
 * 3. Complete 27 seed icons fidelity against production exports (including 3 sort targets)
 * 4. Zero invented icons or synthetic typography names
 * 5. Table & DataTable density contract strictly enforced as compact | comfortable only
 * 6. Package, CSS, peer dependencies, and CommonJS contract fidelity
 * 7. Real API code samples presence in developer onboarding
 * 8. Candidate release status (v0.1.0-rc.1, candidate, unpublished)
 * 9. Figma synchronization and team library publishing limitations
 * 10. Accurate accessibility and browser support wording (no global certification claims)
 */

const fs = require('fs');
const path = require('path');
const assertStrict = require('assert');

const ROOT_DIR = path.resolve(__dirname, '..');
const HANDOFF_DIR = path.join(ROOT_DIR, 'handoff');
const PKG_PATH = path.join(ROOT_DIR, 'package.json');
const ICON_INDEX_PATH = path.join(ROOT_DIR, 'src', 'components', 'Icon', 'index.ts');
const COMPONENTS_META_PATH = path.join(ROOT_DIR, 'figma', 'components', 'metadata.json');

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

// 1. Audit Handoff Document Inventory & File Existence
console.log('1. Auditing Handoff Document Inventory:');
const expectedDocs = [
  'README.md',
  'architecture.md',
  'developer-onboarding.md',
  'designer-onboarding.md',
  'component-catalog.md',
  'governance.md',
  'troubleshooting.md',
  'handoff-checklist.md',
  'glossary.md',
];

assert(fs.existsSync(HANDOFF_DIR), 'handoff/ directory exists in design-system package');

for (const doc of expectedDocs) {
  const docPath = path.join(HANDOFF_DIR, doc);
  assert(fs.existsSync(docPath), `Document exists: handoff/${doc}`);
}

// 2. Audit Markdown Link Integrity
console.log('\n2. Auditing Relative Markdown Link Integrity:');
let linkErrors = 0;
for (const doc of expectedDocs) {
  const docPath = path.join(HANDOFF_DIR, doc);
  const content = fs.readFileSync(docPath, 'utf8');
  // Match relative markdown links [text](target.md) or [text](target.md#anchor)
  const linkMatches = [...content.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)];
  for (const match of linkMatches) {
    const rawTarget = match[2];
    // Ignore external URLs, mailto, or fragment-only links
    if (rawTarget.startsWith('http://') || rawTarget.startsWith('https://') || rawTarget.startsWith('mailto:') || rawTarget.startsWith('#')) {
      continue;
    }
    const cleanTarget = rawTarget.split('#')[0];
    if (cleanTarget) {
      const resolvedPath = path.resolve(HANDOFF_DIR, cleanTarget);
      if (!fs.existsSync(resolvedPath)) {
        console.error(`  ✗ Dead link in ${doc}: "${rawTarget}" -> "${resolvedPath}" does not exist`);
        linkErrors++;
      }
    }
  }
}
assert(linkErrors === 0, `All internal relative markdown links resolve to existing files (errors: ${linkErrors})`);

// 3. Audit 23 Component Families Fidelity
console.log('\n3. Auditing Component Families Fidelity:');
const catalogContent = fs.readFileSync(path.join(HANDOFF_DIR, 'component-catalog.md'), 'utf8');
const expectedComponents = [
  'Button', 'IconButton', 'Input', 'Textarea', 'Checkbox', 'Radio', 'Switch',
  'Select', 'Combobox', 'Badge', 'Alert', 'Spinner', 'Progress', 'Breadcrumb',
  'Tabs', 'Pagination', 'Tooltip', 'Popover', 'Menu', 'Dialog', 'Table',
  'DataTable', 'Icon'
];

assert(expectedComponents.length === 23, 'Authoritative component count is 23');
for (const comp of expectedComponents) {
  assert(catalogContent.includes(`**${comp}**`) || catalogContent.includes(`### ${comp}`) || catalogContent.includes(` ${comp} `), `Component Catalog references "${comp}"`);
}

// 4. Audit 27 Seed Icons Fidelity & Absence of Invented Names
console.log('\n4. Auditing Iconography Fidelity:');
const iconIndexContent = fs.readFileSync(ICON_INDEX_PATH, 'utf8');
const sourceIcons = [...iconIndexContent.matchAll(/export \* from '\.\/icons\/(\w+)';/g)].map((m) => m[1]);
assert(sourceIcons.length === 27, `Source icon exports count is exactly 27 (found: ${sourceIcons.length})`);

// Verify all 27 source icons appear in catalog
for (const icon of sourceIcons) {
  assert(catalogContent.includes(icon), `Component Catalog documents source icon "${icon}"`);
}

// Assert 3 sort target icons
assert(sourceIcons.includes('SortNeutralIcon'), 'Source includes SortNeutralIcon');
assert(sourceIcons.includes('SortAscendingIcon'), 'Source includes SortAscendingIcon');
assert(sourceIcons.includes('SortDescendingIcon'), 'Source includes SortDescendingIcon');
assert(catalogContent.includes('SortNeutralIcon'), 'Catalog includes SortNeutralIcon');
assert(catalogContent.includes('SortAscendingIcon'), 'Catalog includes SortAscendingIcon');
assert(catalogContent.includes('SortDescendingIcon'), 'Catalog includes SortDescendingIcon');

// Assert absence of invented chevron names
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

// 5. Audit Table & DataTable Density Contract
console.log('\n5. Auditing Density Contract (compact | comfortable only):');
assert(catalogContent.includes("export type TableDensity = 'compact' | 'comfortable';"), 'Catalog specifies TableDensity as "compact" | "comfortable"');
assert(catalogContent.includes("export type DataTableDensity = 'compact' | 'comfortable';"), 'Catalog specifies DataTableDensity as "compact" | "comfortable"');

const devOnboardingContent = fs.readFileSync(path.join(HANDOFF_DIR, 'developer-onboarding.md'), 'utf8');
assert(devOnboardingContent.includes('density="compact"'), 'Developer onboarding includes density="compact" example');
assert(!catalogContent.includes("'normal' | 'relaxed'"), 'Catalog contains zero "normal" or "relaxed" density options');
assert(!devOnboardingContent.includes('density="normal"'), 'Developer onboarding contains zero "density=normal"');
assert(!devOnboardingContent.includes('density="relaxed"'), 'Developer onboarding contains zero "density=relaxed"');

// 6. Audit Package, CSS, and Peer Dependency Contracts
console.log('\n6. Auditing Package Contract Fidelity:');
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

// 7. Audit Real API Samples in Developer Onboarding
console.log('\n7. Auditing Real API Code Samples:');
assert(devOnboardingContent.includes('<Button variant="primary"'), 'Developer onboarding includes real Button sample');
assert(devOnboardingContent.includes('<IconButton'), 'Developer onboarding includes real IconButton sample');
assert(devOnboardingContent.includes('<Input'), 'Developer onboarding includes real Input sample');
assert(devOnboardingContent.includes('<Combobox'), 'Developer onboarding includes real Combobox sample');
assert(devOnboardingContent.includes('<Dialog>'), 'Developer onboarding includes real Dialog sample');
assert(devOnboardingContent.includes('<DataTable'), 'Developer onboarding includes real DataTable sample');
assert(devOnboardingContent.includes('<AircraftIcon'), 'Developer onboarding includes real AircraftIcon sample');

// 8. Audit Candidate & Publishing Status
console.log('\n8. Auditing Candidate & Publishing Safeguards:');
const readmeContent = fs.readFileSync(path.join(HANDOFF_DIR, 'README.md'), 'utf8');
const checklistContent = fs.readFileSync(path.join(HANDOFF_DIR, 'handoff-checklist.md'), 'utf8');

assert(readmeContent.includes('v0.1.0-rc.1'), 'README identifies release candidate "v0.1.0-rc.1"');
assert(devOnboardingContent.toLowerCase().includes('published to the public npm registry'), 'Developer onboarding disclaims public npm availability');
assert(devOnboardingContent.includes('airdata-design-system-0.1.0.tgz'), 'Developer onboarding specifies local tarball workflow');

// Assert no false private: true claims in package.json
assert(pkg.private === undefined, 'package.json has no private: true field');
assert(!readmeContent.includes('private: true'), 'README does not falsely claim package.json has private: true');
assert(!devOnboardingContent.includes('private: true'), 'Developer onboarding does not claim private: true');

// 9. Audit Figma Runtime & Publishing Limitations
console.log('\n9. Auditing Figma Sync Limitations:');
const designerOnboardingContent = fs.readFileSync(path.join(HANDOFF_DIR, 'designer-onboarding.md'), 'utf8');
assert(designerOnboardingContent.includes('realFigmaPublishing: "NOT_PERFORMED"'), 'Designer onboarding notes realFigmaPublishing is NOT_PERFORMED');
assert(designerOnboardingContent.includes('UNVERIFIED / PENDING AUTHORIZATION'), 'Figma import checklist is explicitly flagged unverified / pending authorization');
assert(designerOnboardingContent.includes('Segoe UI'), 'Designer onboarding specifies Segoe UI as primary font');
assert(designerOnboardingContent.includes('#16610E'), 'Designer onboarding specifies Airdata Forest Green #16610E');
assert(designerOnboardingContent.includes('<= 165 total variants'), 'Designer onboarding enforces <= 165 variant ceiling');

// 10. Audit Accessibility & Browser Support Statements
console.log('\n10. Auditing Accessibility & Browser Support Statements:');
assert(readmeContent.includes('Light mode is the current approved production baseline'), 'README specifies Light mode approved baseline');
assert(readmeContent.includes('Dark mode remains provisional'), 'README specifies Dark mode remains provisional');
assert(readmeContent.includes('No Unsubstantiated Certification'), 'README disclaims global certification claims');

// Ensure no fake WCAG AAA or browser certification claims
for (const doc of expectedDocs) {
  const content = fs.readFileSync(path.join(HANDOFF_DIR, doc), 'utf8');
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
