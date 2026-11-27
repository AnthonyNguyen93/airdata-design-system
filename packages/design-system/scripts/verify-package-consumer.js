/**
 * Airdata Design System — Clean Tarball Consumer Verification (Phase 03B)
 *
 * Verifies real npm install of the packed tarball (.tgz) into an isolated consumer fixture:
 * 1. Generates local tarball via "npm pack"
 * 2. Creates a clean temporary consumer directory outside repository source
 * 3. Executes real "npm install <tarball> react@18.3.1 react-dom@18.3.1"
 * 4. Audits installed package hygiene under node_modules/@airdata/design-system (no src, qa, scripts)
 * 5. Verifies package root imports: Button, Dialog, DataTable, AircraftIcon, SearchIcon, Icon
 * 6. Verifies canonical CSS entrypoint resolution: require.resolve('@airdata/design-system/styles.css')
 * 7. Verifies Server-Side Rendering (SSR) via react-dom/server
 * 8. Verifies TypeScript type contracts (.d.ts resolution) via tsc
 * 9. Cleans up temporary artifacts
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { execSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const TARBALL_NAME = 'airdata-design-system-0.1.0.tgz';
const TARBALL_PATH = path.join(ROOT_DIR, TARBALL_NAME);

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
console.log('AIRDATA DESIGN SYSTEM — REAL NPM TARBALL CONSUMER AUDIT');
console.log('======================================================\n');

let tempConsumerDir = null;
let overrideTarball = null;

try {
  // 1. Pack package or reuse exact candidate tarball
  overrideTarball = process.env.AIRDATA_TEST_TARBALL;
  let targetTarballPath = TARBALL_PATH;
  let generatedTarball = TARBALL_NAME;

  if (overrideTarball) {
    targetTarballPath = overrideTarball;
    generatedTarball = path.basename(overrideTarball);
    console.log(`1. Reusing exact pre-packed candidate tarball: ${generatedTarball}`);
  } else {
    console.log('1. Packing local tarball with "npm pack":');
    if (fs.existsSync(TARBALL_PATH)) {
      fs.unlinkSync(TARBALL_PATH);
    }
    const packOutput = execSync('npm pack', { cwd: ROOT_DIR, encoding: 'utf8' }).trim();
    generatedTarball = packOutput.split('\n').pop().trim();
    assert(fs.existsSync(TARBALL_PATH), `Tarball created: ${generatedTarball}`);
  }

  // Calculate and audit SHA-256 of the exact tarball being tested
  const tarball = fs.readFileSync(targetTarballPath);
  const tarballSha256 = crypto.createHash('sha256').update(tarball).digest('hex');
  console.log(`  ℹ Exact Tarball Filename: ${generatedTarball}`);
  console.log(`  ℹ Exact Tarball SHA-256: ${tarballSha256}`);
  if (process.env.AIRDATA_EXPECTED_SHA256) {
    assert(tarballSha256 === process.env.AIRDATA_EXPECTED_SHA256, `Tested tarball SHA-256 matches expected candidate hash (${tarballSha256})`);
  }

  // 2. Create isolated consumer directory outside repository
  console.log('\n2. Creating isolated consumer directory outside repository:');
  tempConsumerDir = fs.mkdtempSync(path.join(os.tmpdir(), 'airdata-consumer-'));
  fs.writeFileSync(path.join(tempConsumerDir, TARBALL_NAME), tarball);
  console.log(`  ℹ Temporary Consumer Path: ${tempConsumerDir}`);

  // 3. Write minimal package.json
  const consumerPkg = {
    name: 'airdata-consumer-verification',
    version: '1.0.0',
    private: true,
  };
  fs.writeFileSync(
    path.join(tempConsumerDir, 'package.json'),
    JSON.stringify(consumerPkg, null, 2),
    'utf8'
  );

  // 4. Run real npm install of tarball + peer dependencies (React 18.3.1)
  console.log('\n3. Executing real "npm install <tarball> react@18.3.1 react-dom@18.3.1":');
  const installCmd = `npm install "./${TARBALL_NAME}" react@18.3.1 react-dom@18.3.1 --no-audit --no-fund`;
  execSync(installCmd, { cwd: tempConsumerDir, stdio: 'pipe' });
  assert(true, 'npm install completed successfully');

  // 5. Audit installed package location and hygiene
  console.log('\n4. Auditing Installed Package Hygiene:');
  const installedPkgDir = path.join(tempConsumerDir, 'node_modules', '@airdata', 'design-system');
  assert(fs.existsSync(installedPkgDir), 'Package installed under node_modules/@airdata/design-system');
  console.log(`  ℹ Exact Installed Package Path: ${installedPkgDir}`);

  // Check React and ReactDOM versions
  const reactPkg = JSON.parse(fs.readFileSync(path.join(tempConsumerDir, 'node_modules', 'react', 'package.json'), 'utf8'));
  const reactDomPkg = JSON.parse(fs.readFileSync(path.join(tempConsumerDir, 'node_modules', 'react-dom', 'package.json'), 'utf8'));
  assert(reactPkg.version === '18.3.1', `Exact React Version: ${reactPkg.version}`);
  assert(reactDomPkg.version === '18.3.1', `Exact ReactDOM Version: ${reactDomPkg.version}`);

  // Check no private folders exist in installed package
  assert(!fs.existsSync(path.join(installedPkgDir, 'src')), 'Installed package excludes "src/"');
  assert(!fs.existsSync(path.join(installedPkgDir, 'qa')), 'Installed package excludes "qa/"');
  assert(!fs.existsSync(path.join(installedPkgDir, 'scripts')), 'Installed package excludes "scripts/"');
  assert(!fs.existsSync(path.join(installedPkgDir, '.env')), 'Installed package excludes ".env"');

  // 6. Test runtime imports and SSR via node in consumer directory
  console.log('\n5. Testing Runtime Component & SSR Resolution from Installed Package:');
  const runtimeScript = `
    require.extensions['.css'] = () => {};
    const React = require('react');
    const ReactDOMServer = require('react-dom/server');
    const Airdata = require('@airdata/design-system');
    const tokens = require('@airdata/design-system/tokens');
    const icons = require('@airdata/design-system/icons');

    // Test entrypoint resolutions
    const rootPath = require.resolve('@airdata/design-system');
    const stylesPath = require.resolve('@airdata/design-system/styles.css');
    const tokensPath = require.resolve('@airdata/design-system/tokens');
    const iconsPath = require.resolve('@airdata/design-system/icons');

    // Test component exports
    if (!Airdata.Button) throw new Error('Missing Button export');
    if (!Airdata.Dialog) throw new Error('Missing Dialog export');
    if (!Airdata.DataTable) throw new Error('Missing DataTable export');
    if (!Airdata.AircraftIcon) throw new Error('Missing AircraftIcon export');
    if (!Airdata.SearchIcon) throw new Error('Missing SearchIcon export');
    if (!Airdata.Icon) throw new Error('Missing Icon export');

    // Test tokens subpath exports
    if (!tokens.primitiveTokens) throw new Error('Missing primitiveTokens export in tokens');
    if (!tokens.semanticTokens) throw new Error('Missing semanticTokens export in tokens');

    // Test icons subpath exports
    if (!icons.AircraftIcon) throw new Error('Missing AircraftIcon in icons subpath');
    if (!icons.SortNeutralIcon) throw new Error('Missing SortNeutralIcon in icons subpath');

    // Test SSR
    const btnHtml = ReactDOMServer.renderToStaticMarkup(
      React.createElement(Airdata.Button, { variant: 'primary', size: 'md' }, 'Deploy Fleet')
    );
    if (!btnHtml.includes('ds-button') || !btnHtml.includes('Deploy Fleet')) {
      throw new Error('SSR button markup invalid: ' + btnHtml);
    }

    const iconHtml = ReactDOMServer.renderToStaticMarkup(
      React.createElement(Airdata.AircraftIcon, { size: 'lg', accent: true })
    );
    if (!iconHtml.includes('ds-icon--accent') || !iconHtml.includes('viewBox="0 0 24 24"')) {
      throw new Error('SSR icon markup invalid: ' + iconHtml);
    }

    console.log(JSON.stringify({
      success: true,
      rootPath,
      stylesPath,
      tokensPath,
      iconsPath,
      buttonMarkup: btnHtml.substring(0, 50) + '...',
      iconMarkup: iconHtml.substring(0, 50) + '...'
    }));
  `;

  const runtimeScriptPath = path.join(tempConsumerDir, 'verify-runtime.js');
  fs.writeFileSync(runtimeScriptPath, runtimeScript, 'utf8');

  const runtimeResultRaw = execSync(`node "${runtimeScriptPath}"`, {
    cwd: tempConsumerDir,
    encoding: 'utf8',
  }).trim();
  const runtimeResult = JSON.parse(runtimeResultRaw);

  assert(runtimeResult.success, 'Runtime imports and SSR render verified');
  
  // Verify exact resolved paths match locked Phase 03B contract
  const expectedRootSuffix = path.join('@airdata', 'design-system', 'dist', 'index.js');
  const expectedStylesSuffix = path.join('@airdata', 'design-system', 'styles.css');
  const expectedTokensSuffix = path.join('@airdata', 'design-system', 'dist', 'ts', 'tokens.js');
  const expectedIconsSuffix = path.join('@airdata', 'design-system', 'dist', 'components', 'Icon', 'index.js');

  assert(runtimeResult.rootPath.endsWith(expectedRootSuffix), `Root entrypoint resolves to "${expectedRootSuffix}"`);
  assert(runtimeResult.stylesPath.endsWith(expectedStylesSuffix), `Public styles.css resolves to package-root "${expectedStylesSuffix}"`);
  assert(runtimeResult.tokensPath.endsWith(expectedTokensSuffix), `Tokens subpath resolves to "${expectedTokensSuffix}"`);
  assert(runtimeResult.iconsPath.endsWith(expectedIconsSuffix), `Icons subpath resolves to "${expectedIconsSuffix}"`);

  console.log(`  ✓ Root entrypoint resolved: ${runtimeResult.rootPath}`);
  console.log(`  ✓ CSS entrypoint resolved: ${runtimeResult.stylesPath}`);
  console.log(`  ✓ Tokens subpath resolved: ${runtimeResult.tokensPath}`);
  console.log(`  ✓ Icons subpath resolved: ${runtimeResult.iconsPath}`);
  console.log(`  ✓ SSR result: Button & AircraftIcon rendered valid HTML/SVG markup`);

  // 7. Test TypeScript type resolution
  console.log('\n6. Testing TypeScript Type Declarations Resolution:');
  const tsConsumerContent = `
    import {
      Button,
      ButtonProps,
      DataTable,
      DataTableProps,
      Dialog,
      AircraftIcon,
      IconProps,
    } from '@airdata/design-system';
    import '@airdata/design-system/styles.css';
    import { primitiveTokens, semanticTokens } from '@airdata/design-system/tokens';
    import { AircraftIcon as AircraftIconSubpath, SortNeutralIcon } from '@airdata/design-system/icons';

    const btnProps: ButtonProps = { variant: 'primary', size: 'md' };
    const iconProps: IconProps = { size: 'lg', accent: true };
    const pTokens = primitiveTokens;
    const sTokens = semanticTokens;
    const testSortIcon = SortNeutralIcon;
  `;
  const tsConsumerPath = path.join(tempConsumerDir, 'consumer-type-test.ts');
  fs.writeFileSync(tsConsumerPath, tsConsumerContent, 'utf8');

  const rootTscPath = path.join(ROOT_DIR, 'node_modules', 'typescript', 'bin', 'tsc');
  execSync(
    `node "${rootTscPath}" --noEmit --skipLibCheck --target ES2020 --module ES2020 --moduleResolution bundler "${tsConsumerPath}"`,
    { cwd: tempConsumerDir, stdio: 'pipe' }
  );
  assert(true, 'TypeScript typecheck compiled cleanly with zero errors across all entrypoints');
  console.log('  ✓ TypeScript result: All component, token, and icon types resolved accurately');

} catch (err) {
  if (err.stdout) console.error('STDOUT:\n', err.stdout.toString());
  if (err.stderr) console.error('STDERR:\n', err.stderr.toString());
  assert(false, `Real tarball consumer audit failed: ${err.message}`);
} finally {
  // 8. Cleanup
  console.log('\n7. Cleaning Up Temporary Artifacts:');
  if (!overrideTarball && fs.existsSync(TARBALL_PATH)) {
    fs.unlinkSync(TARBALL_PATH);
    console.log(`  ✓ Cleaned up tarball: ${TARBALL_NAME}`);
  }
  if (tempConsumerDir && fs.existsSync(tempConsumerDir)) {
    try {
      fs.rmSync(tempConsumerDir, { recursive: true, force: true });
      console.log(`  ✓ Cleaned up temporary consumer directory: ${tempConsumerDir}`);
    } catch (cleanupErr) {
      console.warn(`  ! Note: Could not immediately remove ${tempConsumerDir} (${cleanupErr.message})`);
    }
  }
}

console.log('\n------------------------------------------------------');
if (errors.length > 0) {
  console.error(`REAL NPM TARBALL CONSUMER AUDIT FAILED with ${errors.length} error(s).`);
  process.exit(1);
} else {
  console.log('REAL NPM TARBALL CONSUMER AUDIT PASSED WITH ZERO ERRORS.');
  console.log('------------------------------------------------------\n');
}
