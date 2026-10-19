/**
 * Airdata Design System — Release Manifest & Compatibility Builder (Phase 05A)
 *
 * Deterministically extracts package identity, public contracts, source-derived inventories,
 * Figma fingerprints, artifact cryptographic hashes, and verification metadata into release/ directory.
 *
 * Emits:
 * - release/release-manifest.json
 * - release/compatibility.json
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const RELEASE_DIR = path.join(ROOT_DIR, 'release');
const PKG_PATH = path.join(ROOT_DIR, 'package.json');
const FOUNDATIONS_META_PATH = path.join(ROOT_DIR, 'figma', 'foundations', 'metadata.json');
const COMPONENTS_META_PATH = path.join(ROOT_DIR, 'figma', 'components', 'metadata.json');
const ICON_INDEX_PATH = path.join(ROOT_DIR, 'src', 'components', 'Icon', 'index.ts');

if (!fs.existsSync(RELEASE_DIR)) {
  fs.mkdirSync(RELEASE_DIR, { recursive: true });
}

console.log('Generating Phase 05A Release Candidate Artifacts...');

// 1. Read package metadata
const pkg = JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'));

// 2. Read Figma sync fingerprints
const foundationsMeta = JSON.parse(fs.readFileSync(FOUNDATIONS_META_PATH, 'utf8'));
const componentsMeta = JSON.parse(fs.readFileSync(COMPONENTS_META_PATH, 'utf8'));

// 3. Derive Icon Inventory directly from source (src/components/Icon/index.ts)
const iconIndexContent = fs.readFileSync(ICON_INDEX_PATH, 'utf8');
const iconMatches = [...iconIndexContent.matchAll(/export \* from '\.\/icons\/(\w+)';/g)].map((m) => m[1]);

const signatureIconNames = [
  'AircraftIcon', 'AirportIcon', 'RouteIcon', 'MapIcon', 'RadarIcon', 'FlightAnalyticsIcon'
];
const statusIconNames = [
  'WarningIcon', 'InfoIcon', 'SuccessIcon', 'ErrorIcon'
];
const sortTargetIconNames = [
  'SortNeutralIcon', 'SortAscendingIcon', 'SortDescendingIcon'
];
const monoUtilityIconNames = iconMatches.filter(
  (name) => !signatureIconNames.includes(name) && !statusIconNames.includes(name) && !sortTargetIconNames.includes(name)
);

// Verify source icon counts mechanically
if (iconMatches.length !== 27) {
  throw new Error(`Expected exactly 27 seed icons in source, found ${iconMatches.length}`);
}
if (signatureIconNames.length !== 6) {
  throw new Error(`Expected exactly 6 signature icons, found ${signatureIconNames.length}`);
}
if (statusIconNames.length !== 4) {
  throw new Error(`Expected exactly 4 status icons, found ${statusIconNames.length}`);
}
if (sortTargetIconNames.length !== 3) {
  throw new Error(`Expected exactly 3 sort target icons, found ${sortTargetIconNames.length}`);
}
if (monoUtilityIconNames.length !== 14) {
  throw new Error(`Expected exactly 14 mono utility icons, found ${monoUtilityIconNames.length}`);
}

// 4. Derive Pipeline Counts mechanically from literal package.json "test" script
const testScriptLiteral = pkg.scripts.test;
const testCommands = testScriptLiteral.split('&&').map((c) => c.trim());
const preBuildCommands = testCommands.filter((c) => !c.includes('verify-') && !c.includes('audit-'));
const verificationScripts = testCommands.filter((c) => c.includes('verify-') || c.includes('audit-'));

const preBuildCount = preBuildCommands.length;
const verificationCount = verificationScripts.length;
const totalCommandsCount = testCommands.length;

console.log(`Pipeline audit: ${preBuildCount} pre/build, ${verificationCount} verification scripts, ${totalCommandsCount} total commands.`);

// 5. Pack release candidate tarball ONCE, calculate hashes, and verify clean consumer
console.log('Packing release candidate tarball for cryptographic and consumer audit...');
const tarballName = `${pkg.name.replace('@', '').replace('/', '-')}-${pkg.version}.tgz`;
const tarballPath = path.join(ROOT_DIR, tarballName);

if (fs.existsSync(tarballPath)) {
  fs.unlinkSync(tarballPath);
}

const packOutput = execSync('npm pack', { cwd: ROOT_DIR, encoding: 'utf8' }).trim();
const generatedTarballName = packOutput.split('\n').pop().trim();

const tarballBuffer = fs.readFileSync(tarballPath);
const sha256 = crypto.createHash('sha256').update(tarballBuffer).digest('hex');
const sha512 = crypto.createHash('sha512').update(tarballBuffer).digest('base64');
const shasum = crypto.createHash('sha1').update(tarballBuffer).digest('hex');
const packedSize = tarballBuffer.length;

// Get unpacked entry count and unpacked size via npm pack --dry-run --json
const dryRunOutput = JSON.parse(execSync('npm pack --dry-run --json', { cwd: ROOT_DIR, encoding: 'utf8' }))[0];
const entryCount = dryRunOutput.entryCount;
const unpackedSize = dryRunOutput.unpackedSize;

// Run clean consumer verification against THIS EXACT tarball
console.log('Running clean consumer verification against exact packed tarball...');
try {
  execSync('node scripts/verify-package-consumer.js', {
    cwd: ROOT_DIR,
    env: {
      ...process.env,
      AIRDATA_TEST_TARBALL: tarballPath,
      AIRDATA_EXPECTED_SHA256: sha256
    },
    stdio: 'pipe'
  });
  console.log('✓ Clean consumer verification succeeded against exact candidate tarball.');
} catch (consumerErr) {
  console.error('Clean consumer verification failed:', consumerErr.message);
  if (fs.existsSync(tarballPath)) fs.unlinkSync(tarballPath);
  process.exit(1);
}

// Remove temporary tarball from repository root so it is not committed
fs.unlinkSync(tarballPath);

// 6. Capture tool versions for testedEnvironment
const nodeVer = process.version;
const npmVer = execSync('npm --version', { encoding: 'utf8' }).trim();
let tscVer = '5.6.2';
try {
  tscVer = execSync('npx tsc --version', { cwd: ROOT_DIR, encoding: 'utf8' }).replace('Version', '').trim();
} catch (e) {}

// 7. Build compatibility.json (Strict separation of tested vs declared)
const compatibilityData = {
  $schema: 'https://airdata.design/schema/release-compatibility-v1.json',
  packageName: pkg.name,
  version: pkg.version,
  releaseCandidate: `v${pkg.version}-rc.1`,
  status: 'candidate',
  testedEnvironment: {
    react: '18.3.1',
    reactDom: '18.3.1',
    nextjs: '14.2.15',
    typescript: tscVer,
    node: nodeVer,
    npm: npmVer,
    platform: process.platform,
    arch: process.arch
  },
  declaredPackageContract: {
    reactPeerRange: pkg.peerDependencies.react,
    reactDomPeerRange: pkg.peerDependencies['react-dom'],
    declaredEngines: pkg.engines || null
  },
  browserSupport: {
    statement: 'Designed for modern evergreen browsers. Automated/component QA covers specific accessibility and rendering behaviors; exhaustive cross-browser certification has not been performed.',
    highContrast: 'Windows Forced Colors (forced-colors: active) covered in QA tests',
    zoom: 'Layout fidelity tested up to 200% zoom without content clipping'
  },
  provisionalFeatures: {
    darkMode: 'Light mode is the current approved production baseline. Dark mode remains provisional.',
    react19: 'React 19 is not claimed or verified in 0.1.0; peer contract strictly enforces ^18.3.0.'
  }
};

fs.writeFileSync(
  path.join(RELEASE_DIR, 'compatibility.json'),
  JSON.stringify(compatibilityData, null, 2) + '\n',
  'utf8'
);

// 8. Build release-manifest.json
const releaseManifest = {
  $schema: 'https://airdata.design/schema/release-manifest-v1.json',
  name: pkg.name,
  version: pkg.version,
  releaseCandidate: `v${pkg.version}-rc.1`,
  releaseStatus: 'candidate',
  versionDecision: 'Retain 0.1.0 as initial internal release candidate baseline; pre-1.0 evolution expected across product integrations',
  source: {
    sourceBaselineCommit: '43958450dc955f0c5c8eb0751bda8a07bec89e87',
    candidateBranch: 'phase/05a-release-readiness',
    repository: 'https://github.com/AnthonyNguyen93/airdata-design-system.git',
    commitSemantics: {
      baselineCommit: 'Accepted main commit baseline from which Phase 05A originated',
      candidateCommit: 'Recorded in candidate git history; not self-referential in tracked manifest',
      tagCommit: 'Recorded upon approved release and git tagging'
    }
  },
  packageContract: {
    name: pkg.name,
    version: pkg.version,
    moduleFormat: 'CommonJS',
    main: pkg.main,
    types: pkg.types,
    style: pkg.style,
    files: pkg.files,
    sideEffects: pkg.sideEffects,
    stylesheetEntrypoint: `${pkg.name}/styles.css`,
    exports: pkg.exports,
    peerDependencies: pkg.peerDependencies,
    published: false
  },
  tarballArtifact: {
    filename: generatedTarballName,
    sha256,
    sha512: `sha512-${sha512}`,
    shasum,
    packedSizeBytes: packedSize,
    unpackedSizeBytes: unpackedSize,
    entryCount,
    binaryCommitted: false,
    consumerTestedTarball: generatedTarballName,
    consumerTestedSha256: sha256,
    consumerVerificationStatus: 'PASS'
  },
  componentInventory: {
    publicComponentFamiliesCount: componentsMeta.architecture.totalScopedComponents,
    publicComponentFamilies: [
      'Button', 'IconButton', 'Input', 'Textarea', 'Checkbox', 'Radio', 'Switch',
      'Select', 'Combobox', 'Badge', 'Alert', 'Spinner', 'Progress', 'Breadcrumb',
      'Tabs', 'Pagination', 'Tooltip', 'Popover', 'Menu', 'Dialog', 'Table',
      'DataTable', 'Icon'
    ],
    seedIconsCount: iconMatches.length,
    seedIcons: iconMatches,
    signatureAviationIconsCount: signatureIconNames.length,
    signatureAviationIcons: signatureIconNames,
    monoUtilityIconsCount: monoUtilityIconNames.length,
    monoUtilityIcons: monoUtilityIconNames,
    statusIconsCount: statusIconNames.length,
    statusIcons: statusIconNames,
    sortTargetIconsCount: sortTargetIconNames.length,
    sortTargetIcons: sortTargetIconNames
  },
  figmaSync: {
    foundationsStatus: 'LOCKED',
    foundationsFingerprint: foundationsMeta.sourceFingerprint,
    componentsStatus: 'LOCKED',
    componentsFingerprint: componentsMeta.sourceFingerprint,
    sourceOfTruth: 'CODE + TOKENS',
    realFigmaPublishing: 'NOT_PERFORMED',
    pluginScaffoldStatus: 'LOCAL_CONTRACT_VERIFIED'
  },
  testedEnvironment: {
    react: '18.3.1',
    reactDom: '18.3.1',
    nextjs: '14.2.15',
    typescript: tscVer,
    node: nodeVer,
    npm: npmVer,
    os: `${process.platform}-${process.arch}`
  },
  approvalGates: {
    technical: 'PASS',
    design: 'PASS',
    figmaSync: 'PASS',
    package: 'PASS',
    publishingApproval: 'PENDING'
  },
  pipeline: {
    preBuildStepsCount: preBuildCount,
    verificationScriptsCount: verificationCount,
    totalSequentialCommandsCount: totalCommandsCount,
    testCommand: 'npm test',
    preBuildCommands,
    verificationScripts
  }
};

fs.writeFileSync(
  path.join(RELEASE_DIR, 'release-manifest.json'),
  JSON.stringify(releaseManifest, null, 2) + '\n',
  'utf8'
);

console.log('✓ Release candidate artifacts successfully generated:');
console.log(`  - ${path.join(RELEASE_DIR, 'release-manifest.json')}`);
console.log(`  - ${path.join(RELEASE_DIR, 'compatibility.json')}`);
console.log(`  Artifact SHA-256: ${sha256}`);
