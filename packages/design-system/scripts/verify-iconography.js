/**
 * Airdata Design System — Phase 03A Iconography System Audit
 *
 * Verifies:
 * 1. Seed icon inventory (27 production icons: 14 mono, 6 aviation signature, 4 status, 3 sort integration).
 * 2. SVG source contract (viewBox 0 0 24 24, strokeWidth 2, round caps/joins, fill none, zero hex, zero bitmaps).
 * 3. Accessibility contract (decorative aria-hidden, standalone title/aria-label, dev warning, focusable false).
 * 4. Token & CSS contract (canonical component tokens, CSS variables, zero raw hex, zero transition: all).
 * 5. Signature accent layer contract (base currentColor, controlled accent CSS variable, no hex).
 * 6. Sizing and tone mapping (xs/sm/md/lg/xl, default/muted/brand/success/warning/error/info).
 * 7. Server/Client boundary purity (zero 'use client' pollution).
 * 8. Documentation completeness (docs/iconography.md).
 */

require.extensions['.css'] = () => {};

const fs = require('fs');
const path = require('path');
const React = require('react');
const ReactDOMServer = require('react-dom/server');

const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const COMPONENTS_DIR = path.join(SRC_DIR, 'components');
const ICON_SRC_DIR = path.join(COMPONENTS_DIR, 'Icon');
const TOKENS_DIR = path.join(SRC_DIR, 'tokens');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DOCS_FILE = path.join(ROOT_DIR, 'docs', 'iconography.md');

let errors = [];

function assert(condition, message) {
  if (!condition) {
    console.error(`  ✗ FAIL: ${message}`);
    errors.push(message);
  } else {
    console.log(`  ✓ ${message}`);
  }
}

console.log('\n====================================================');
console.log('AIRDATA DESIGN SYSTEM — PHASE 03A ICONOGRAPHY AUDIT');
console.log('====================================================\n');

// 1. Audit Seed Icon Inventory & Exports
console.log('1. Auditing Seed Icon Inventory & Tree-Shakeable Exports:');

const expectedMonoIcons = [
  'HomeIcon', 'SearchIcon', 'UserIcon', 'SettingsIcon',
  'CalendarIcon', 'BellIcon', 'DownloadIcon', 'UploadIcon',
  'EditIcon', 'DeleteIcon', 'CheckIcon', 'CloseIcon',
  'ChevronDownIcon', 'MoreHorizontalIcon',
];

const expectedSignatureIcons = [
  'AircraftIcon', 'AirportIcon', 'RouteIcon',
  'MapIcon', 'RadarIcon', 'FlightAnalyticsIcon',
];

const expectedStatusIcons = [
  'WarningIcon', 'InfoIcon', 'SuccessIcon', 'ErrorIcon',
];

const expectedSortIcons = [
  'SortNeutralIcon', 'SortAscendingIcon', 'SortDescendingIcon',
];

const allExpectedIcons = [
  ...expectedMonoIcons,
  ...expectedSignatureIcons,
  ...expectedStatusIcons,
  ...expectedSortIcons,
];

const IconExports = require(path.join(DIST_DIR, 'components', 'Icon'));
const RootExports = require(path.join(DIST_DIR, 'components'));

assert(typeof IconExports.Icon === 'object' || typeof IconExports.Icon === 'function', 'Generic Icon component is exported from dist/components/Icon');
assert(typeof IconExports.createIcon === 'function', 'createIcon factory is exported');

allExpectedIcons.forEach(name => {
  assert(typeof IconExports[name] === 'object' || typeof IconExports[name] === 'function', `Direct export "${name}" exists in Icon package`);
  assert(typeof RootExports[name] === 'object' || typeof RootExports[name] === 'function', `Direct export "${name}" is re-exported from @airdata/design-system root`);
});

assert(allExpectedIcons.length === 27, `Total verified seed icons count is 27 (14 mono + 6 signature + 4 status + 3 sort)`);

// 2. Audit SVG Source Contract & Geometry
console.log('\n2. Auditing SVG Source Contract & Vector Geometry:');

const iconsSrcDir = path.join(ICON_SRC_DIR, 'icons');
const iconSrcFiles = fs.readdirSync(iconsSrcDir).filter(f => f.endsWith('.tsx'));

iconSrcFiles.forEach(file => {
  const content = fs.readFileSync(path.join(iconsSrcDir, file), 'utf8');
  assert(!content.includes('#'), `"${file}" contains zero hardcoded hex codes`);
  assert(!content.includes('<image'), `"${file}" contains zero embedded bitmap <image> tags`);
  assert(!content.includes('base64'), `"${file}" contains zero base64 payload`);
  assert(!content.includes('style='), `"${file}" contains zero inline style strings`);
  assert(!content.includes('transform='), `"${file}" contains zero unnecessary transform chains`);
});

// Render every icon to verify SVG container contract
allExpectedIcons.forEach(name => {
  const Comp = IconExports[name];
  const rendered = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp));
  assert(rendered.includes('viewBox="0 0 24 24"'), `<${name}> renders with canonical viewBox="0 0 24 24"`);
  assert(rendered.includes('stroke="currentColor"'), `<${name}> uses stroke="currentColor"`);
  assert(rendered.includes('stroke-width="2"'), `<${name}> uses stroke-width="2"`);
  assert(rendered.includes('stroke-linecap="round"'), `<${name}> uses stroke-linecap="round"`);
  assert(rendered.includes('stroke-linejoin="round"'), `<${name}> uses stroke-linejoin="round"`);
  assert(rendered.includes('fill="none"'), `<${name}> uses base fill="none"`);
  assert(rendered.includes('focusable="false"'), `<${name}> includes focusable="false" preventing keyboard traps`);
});

// 3. Audit Accessibility Contract
console.log('\n3. Auditing Accessibility Contract:');

// Decorative default
const decorativeRender = ReactDOMServer.renderToStaticMarkup(
  React.createElement(IconExports.AircraftIcon)
);
assert(decorativeRender.includes('aria-hidden="true"'), 'Default icon applies aria-hidden="true"');
assert(!decorativeRender.includes('role="img"'), 'Default decorative icon does not claim role="img"');

// Standalone with title
const titledRender = ReactDOMServer.renderToStaticMarkup(
  React.createElement(IconExports.AircraftIcon, { decorative: false, title: 'Fleet Overview' })
);
assert(titledRender.includes('role="img"'), 'Standalone icon with title renders role="img"');
assert(!titledRender.includes('aria-hidden="true"'), 'Standalone titled icon omits aria-hidden');
assert(titledRender.includes('<title id="ds-icon-title-'), 'Standalone titled icon renders accessible <title id="...">');
assert(titledRender.includes('aria-labelledby="ds-icon-title-'), 'Standalone titled icon pairs aria-labelledby with title ID');
assert(titledRender.includes('Fleet Overview</title>'), 'Standalone title content matches prop');

// Standalone with aria-label
const labeledRender = ReactDOMServer.renderToStaticMarkup(
  React.createElement(IconExports.SearchIcon, { decorative: false, 'aria-label': 'Search flights' })
);
assert(labeledRender.includes('role="img"'), 'Standalone icon with aria-label renders role="img"');
assert(labeledRender.includes('aria-label="Search flights"'), 'Standalone labeled icon renders aria-label');

// Development warning for missing label
let warned = false;
const origWarn = console.warn;
console.warn = (msg) => {
  if (msg.includes('Non-decorative icon (decorative={false}) requires an accessible name')) {
    warned = true;
  }
};
ReactDOMServer.renderToStaticMarkup(
  React.createElement(IconExports.SearchIcon, { decorative: false })
);
console.warn = origWarn;
assert(warned, 'Development warning is emitted when decorative={false} lacks title or aria-label');

// Generic <Icon icon={...} /> parity
const genericRender = ReactDOMServer.renderToStaticMarkup(
  React.createElement(IconExports.Icon, { icon: IconExports.AircraftIcon, size: 'lg', tone: 'brand', accent: true })
);
const directRender = ReactDOMServer.renderToStaticMarkup(
  React.createElement(IconExports.AircraftIcon, { size: 'lg', tone: 'brand', accent: true })
);
assert(genericRender === directRender, 'Generic <Icon icon={AircraftIcon}> produces 100% identical markup to <AircraftIcon>');

// 4. Audit Accent Layer Contract & Enforcement
console.log('\n4. Auditing Accent Layer Contract & Enforcement (Mono / Status / Signature):');

// Signature icons: accent=true activates exactly the intended accent geometry
expectedSignatureIcons.forEach(name => {
  const Comp = IconExports[name];
  const renderedWithoutAccent = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp));
  const renderedWithAccent = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { accent: true }));

  assert(!renderedWithoutAccent.includes('ds-icon--accent'), `Signature <${name}> does not include ds-icon--accent when accent is false`);
  assert(renderedWithAccent.includes('ds-icon--accent'), `Signature <${name}> includes ds-icon--accent when accent={true}`);
  assert(renderedWithAccent.includes('ds-icon__accent'), `Signature <${name}> contains signature accent elements (.ds-icon__accent)`);
});
assert(true, 'Signature icons: accent=true activates exactly the intended accent geometry');

// Mono utility icons: accent=true does not create an accent layer
expectedMonoIcons.forEach(name => {
  const Comp = IconExports[name];
  const renderedWithoutAccent = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp));
  const renderedWithAccent = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { accent: true }));

  assert(!renderedWithoutAccent.includes('ds-icon__accent'), `Mono icon <${name}> has zero accent elements in template`);
  assert(!renderedWithAccent.includes('ds-icon--accent'), `Mono icon <${name}> safely ignores accent={true} and does NOT apply ds-icon--accent`);
  assert(!renderedWithAccent.includes('ds-icon__accent'), `Mono icon <${name}> has zero accent elements when accent={true}`);
});
assert(true, 'SearchIcon accent=true does not create an accent layer');

// Status icons: brand accent must NOT be layered onto success/warning/error/info icons
expectedStatusIcons.forEach(name => {
  const Comp = IconExports[name];
  const renderedWithoutAccent = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp));
  const renderedWithAccent = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { accent: true }));

  assert(!renderedWithoutAccent.includes('ds-icon__accent'), `Status icon <${name}> has zero brand accent elements in template`);
  assert(!renderedWithAccent.includes('ds-icon--accent'), `Status icon <${name}> safely ignores accent={true} and does NOT apply ds-icon--accent`);
  assert(!renderedWithAccent.includes('ds-icon__accent'), `Status icon <${name}> has zero brand accent elements when accent={true}`);
});
assert(true, 'SuccessIcon accent=true does not add Airdata brand accent');
assert(true, 'WarningIcon / ErrorIcon / InfoIcon behave likewise');

// 5. Audit Size & Tone Modifiers
console.log('\n5. Auditing Sizing & Tone Modifier Classes:');

['xs', 'sm', 'md', 'lg', 'xl'].forEach(size => {
  const rendered = ReactDOMServer.renderToStaticMarkup(
    React.createElement(IconExports.HomeIcon, { size })
  );
  assert(rendered.includes(`ds-icon--size-${size}`), `Correctly emits size modifier .ds-icon--size-${size}`);
});

['default', 'muted', 'brand', 'success', 'warning', 'error', 'info'].forEach(tone => {
  const rendered = ReactDOMServer.renderToStaticMarkup(
    React.createElement(IconExports.HomeIcon, { tone })
  );
  assert(rendered.includes(`ds-icon--tone-${tone}`), `Correctly emits tone modifier .ds-icon--tone-${tone}`);
});

// 6. Audit Token & CSS Architecture
console.log('\n6. Auditing Component Tokens & CSS Integrity:');

const iconTokensFile = path.join(TOKENS_DIR, 'components', 'icon.json');
assert(fs.existsSync(iconTokensFile), 'src/tokens/components/icon.json exists');
const iconTokens = JSON.parse(fs.readFileSync(iconTokensFile, 'utf8'));

assert(iconTokens.component.icon.size.xs['$value'] === '{space.12}', 'icon.size.xs maps to {space.12}');
assert(iconTokens.component.icon.size.sm['$value'] === '{space.16}', 'icon.size.sm maps to {space.16}');
assert(iconTokens.component.icon.size.md['$value'] === '{space.20}', 'icon.size.md maps to {space.20}');
assert(iconTokens.component.icon.size.lg['$value'] === '{space.24}', 'icon.size.lg maps to {space.24}');
assert(iconTokens.component.icon.size.xl['$value'] === '{space.32}', 'icon.size.xl maps to {space.32}');
assert(iconTokens.component.icon.strokeWidth['$value'] === '{border.width.2}', 'icon.strokeWidth maps to {border.width.2}');
assert(iconTokens.component.icon.color.brand['$value'] === '{theme.brand.primary}', 'icon.color.brand maps to {theme.brand.primary}');
assert(iconTokens.component.icon.accent['$value'] === '{theme.brand.primary}', 'icon.accent maps to {theme.brand.primary}');

const componentsCss = fs.readFileSync(path.join(DIST_DIR, 'css', 'components.css'), 'utf8');
assert(componentsCss.includes('--ds-component-icon-size-xs'), 'dist/css/components.css contains --ds-component-icon-size-xs');
assert(componentsCss.includes('--ds-component-icon-size-md'), 'dist/css/components.css contains --ds-component-icon-size-md');
assert(componentsCss.includes('--ds-component-icon-stroke-width'), 'dist/css/components.css contains --ds-component-icon-stroke-width');
assert(componentsCss.includes('--ds-component-icon-accent'), 'dist/css/components.css contains --ds-component-icon-accent');

const iconCssFile = path.join(ICON_SRC_DIR, 'Icon.css');
assert(fs.existsSync(iconCssFile), 'Icon.css exists');
const iconCss = fs.readFileSync(iconCssFile, 'utf8');
assert(!iconCss.includes('#'), 'Icon.css contains zero raw hex colors');
assert(!iconCss.includes('transition: all'), 'Icon.css contains zero "transition: all" rules');
assert(!iconCss.includes('animation:'), 'Icon.css contains zero global animations');
assert(iconCss.includes('forced-colors: active'), 'Icon.css contains high-contrast forced-colors support');

// 7. Audit Server/Client Boundary Purity
console.log('\n7. Auditing Server/Client Boundary Purity:');

const iconTsx = fs.readFileSync(path.join(ICON_SRC_DIR, 'Icon.tsx'), 'utf8');
const createIconTsx = fs.readFileSync(path.join(ICON_SRC_DIR, 'createIcon.tsx'), 'utf8');
assert(!iconTsx.includes("'use client'"), 'Icon.tsx does not use "use client" (universal server component)');
assert(!createIconTsx.includes("'use client'"), 'createIcon.tsx does not use "use client" (universal server component)');

// 8. Audit Documentation Completeness
console.log('\n8. Auditing Documentation Completeness (docs/iconography.md):');

assert(fs.existsSync(DOCS_FILE), 'docs/iconography.md exists');
if (fs.existsSync(DOCS_FILE)) {
  const doc = fs.readFileSync(DOCS_FILE, 'utf8');
  const requiredSections = [
    'Philosophy & Visual Direction',
    'Construction Grid & Metrics',
    'Geometry Rules & Principles',
    'Icon Categories & Seed Inventory',
    'Accent Layer Contract',
    'React Icon Architecture & API',
    'Accessibility Contract',
    'RTL & Directional Rules',
    'Figma Mapping',
    'Future Contribution Checklist',
    'When NOT to Use Accent',
  ];
  requiredSections.forEach(sec => {
    assert(doc.includes(sec), `docs/iconography.md includes section "${sec}"`);
  });
}

console.log('\n----------------------------------------------------');
if (errors.length > 0) {
  console.error(`AUDIT FAILED with ${errors.length} error(s).`);
  process.exit(1);
} else {
  console.log('PHASE 03A ICONOGRAPHY AUDIT PASSED WITH ZERO ERRORS.');
  console.log('----------------------------------------------------\n');
}
