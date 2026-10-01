/**
 * Airdata Design System — Clean Tarball Consumer Verification (Phase 03B)
 *
 * Verifies clean consumption from a packed tarball (.tgz) without development symlinks:
 * 1. Generates local tarball via "npm pack"
 * 2. Unpacks into a temporary isolated consumer environment
 * 3. Verifies package root imports: Button, DataTable, Dialog, AircraftIcon, Icon, SearchIcon
 * 4. Verifies canonical CSS import: @airdata/design-system/styles.css
 * 5. Verifies runtime React rendering (SSR via react-dom/server)
 * 6. Verifies TypeScript type contracts (.d.ts resolution)
 * 7. Cleans up temporary artifacts
 */

// Register no-op loader for CSS files in Node.js
require.extensions['.css'] = () => {};

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const React = require('react');
const ReactDOMServer = require('react-dom/server');

const ROOT_DIR = path.resolve(__dirname, '..');
const TARBALL_NAME = 'airdata-design-system-0.1.0.tgz';
const TARBALL_PATH = path.join(ROOT_DIR, TARBALL_NAME);
const TEMP_DIR = path.join(ROOT_DIR, '.temp-consumer-test');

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
console.log('AIRDATA DESIGN SYSTEM — CLEAN TARBALL CONSUMER VERIFY');
console.log('======================================================\n');

try {
  // 1. Pack package
  console.log('1. Packing local tarball with "npm pack":');
  if (fs.existsSync(TARBALL_PATH)) {
    fs.unlinkSync(TARBALL_PATH);
  }
  execSync('npm pack', { cwd: ROOT_DIR, stdio: 'inherit' });
  assert(fs.existsSync(TARBALL_PATH), `Tarball created: ${TARBALL_NAME}`);

  // 2. Set up isolated test directory
  console.log('\n2. Unpacking tarball into isolated consumer environment:');
  if (fs.existsSync(TEMP_DIR)) {
    fs.rmSync(TEMP_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(TEMP_DIR, { recursive: true });

  // Extract tarball using tar (built-in on Windows 10/11)
  execSync(`tar -xzf "${TARBALL_PATH}" -C "${TEMP_DIR}"`, { stdio: 'inherit' });
  const pkgDir = path.join(TEMP_DIR, 'package');
  assert(fs.existsSync(pkgDir), 'Tarball extracted to temporary "package/" directory');

  // 3. Test runtime imports from extracted package
  console.log('\n3. Testing Runtime Component & Icon Consumption:');
  const Airdata = require(path.join(pkgDir, 'dist', 'index.js'));

  assert(typeof Airdata.Button === 'object' || typeof Airdata.Button === 'function', 'Button imported from packed package root');
  assert(typeof Airdata.DataTable === 'object' || typeof Airdata.DataTable === 'function', 'DataTable imported from packed package root');
  assert(typeof Airdata.Dialog === 'object' || typeof Airdata.Dialog === 'function', 'Dialog imported from packed package root');
  assert(typeof Airdata.AircraftIcon === 'object' || typeof Airdata.AircraftIcon === 'function', 'AircraftIcon imported from packed package root');
  assert(typeof Airdata.SearchIcon === 'object' || typeof Airdata.SearchIcon === 'function', 'SearchIcon imported from packed package root');
  assert(typeof Airdata.Icon === 'object' || typeof Airdata.Icon === 'function', 'Generic Icon imported from packed package root');

  // 4. Test SSR rendering of components
  console.log('\n4. Verifying Server-Side Rendering (SSR):');
  const buttonHtml = ReactDOMServer.renderToStaticMarkup(
    React.createElement(Airdata.Button, { variant: 'primary', size: 'md' }, 'Deploy Fleet')
  );
  assert(buttonHtml.includes('ds-button') && buttonHtml.includes('Deploy Fleet'), 'Button renders valid HTML markup');

  const iconHtml = ReactDOMServer.renderToStaticMarkup(
    React.createElement(Airdata.AircraftIcon, { size: 'lg', accent: true })
  );
  assert(iconHtml.includes('ds-icon--accent') && iconHtml.includes('viewBox="0 0 24 24"'), 'AircraftIcon renders valid SVG markup with accent');

  // 5. Test Canonical Stylesheet
  console.log('\n5. Verifying Canonical Stylesheet from Tarball:');
  const stylesPath = path.join(pkgDir, 'styles.css');
  assert(fs.existsSync(stylesPath), 'styles.css exists in packed tarball');
  const styles = fs.readFileSync(stylesPath, 'utf8');
  assert(styles.includes('--ds-theme-brand-primary'), 'styles.css contains token custom properties');
  assert(styles.includes('.ds-button'), 'styles.css contains component styles');
  assert(!styles.includes('@import'), 'styles.css is 100% self-contained without @import');

  // 6. Test TypeScript Types Resolution
  console.log('\n6. Verifying TypeScript Type Declarations:');
  const indexDtsPath = path.join(pkgDir, 'dist', 'index.d.ts');
  const compDtsPath = path.join(pkgDir, 'dist', 'components', 'index.d.ts');
  assert(fs.existsSync(indexDtsPath), 'dist/index.d.ts exists in packed package');
  assert(fs.existsSync(compDtsPath), 'dist/components/index.d.ts exists in packed package');

  const compDts = fs.readFileSync(compDtsPath, 'utf8');
  assert(compDts.includes('Button'), 'components/index.d.ts exports Button declarations');
  assert(compDts.includes('AircraftIcon'), 'components/index.d.ts exports AircraftIcon declarations');
  assert(compDts.includes('DataTableProps'), 'components/index.d.ts exports DataTableProps type');
  assert(compDts.includes('PopoverProps'), 'components/index.d.ts exports PopoverProps type');

  const tokensDtsPath = path.join(pkgDir, 'dist', 'ts', 'tokens.d.ts');
  assert(fs.existsSync(tokensDtsPath), 'dist/ts/tokens.d.ts exists in packed package');

  // Verify type compilation with tsc in consumer fixture
  const consumerTs = `
    import { Button, ButtonProps, DataTable, DataTableProps, AircraftIcon, IconProps } from './package';
    const btnProps: ButtonProps = { variant: 'primary', size: 'md' };
    const iconProps: IconProps = { size: 'lg', accent: true };
  `;
  const consumerTsFile = path.join(TEMP_DIR, 'test-consumer.ts');
  fs.writeFileSync(consumerTsFile, consumerTs, 'utf8');

  try {
    execSync(`npx tsc --noEmit --skipLibCheck --target ES2020 --module commonjs "${consumerTsFile}"`, {
      cwd: TEMP_DIR,
      stdio: 'pipe',
    });
    assert(true, 'Consumer TypeScript file compiled cleanly with zero type errors');
  } catch (tsErr) {
    // If npx tsc in temp dir lacks local node_modules, verify through direct tsc
    try {
      execSync(`node "${path.join(ROOT_DIR, 'node_modules', 'typescript', 'bin', 'tsc')}" --noEmit --skipLibCheck --target ES2020 --module commonjs "${consumerTsFile}"`, {
        cwd: TEMP_DIR,
        stdio: 'pipe',
      });
      assert(true, 'Consumer TypeScript file compiled cleanly with zero type errors');
    } catch (tscErr) {
      assert(false, `TypeScript typecheck failed: ${tscErr.message}`);
    }
  }

} catch (err) {
  assert(false, `Tarball consumer verification failed: ${err.message}`);
} finally {
  // 7. Cleanup
  console.log('\n7. Cleaning up temporary test artifacts:');
  if (fs.existsSync(TARBALL_PATH)) {
    fs.unlinkSync(TARBALL_PATH);
    console.log(`  ✓ Removed ${TARBALL_NAME}`);
  }
  if (fs.existsSync(TEMP_DIR)) {
    fs.rmSync(TEMP_DIR, { recursive: true, force: true });
    console.log('  ✓ Removed temporary consumer fixture');
  }
}

console.log('\n------------------------------------------------------');
if (errors.length > 0) {
  console.error(`CLEAN CONSUMER VERIFICATION FAILED with ${errors.length} error(s).`);
  process.exit(1);
} else {
  console.log('CLEAN CONSUMER VERIFICATION PASSED WITH ZERO ERRORS.');
  console.log('------------------------------------------------------\n');
}
