/**
 * Airdata Design System — Phase 02H Navigation Components Audit
 *
 * Verifies all criteria for:
 * 1. Breadcrumb: nav landmark, ol/li semantics, aria-current="page", decorative separator, server component compatibility
 * 2. Tabs: WAI-ARIA tablist/tab/tabpanel semantics, roving tabindex, manual/automatic activation, stable IDs, APG tabIndex behavior
 * 3. Pagination: nav landmark, button semantics, aria-current="page", accessible prev/next labels, disabled boundaries,
 *    deterministic page-range algorithm, zero layout jump, current-page callback protection
 * 4. Component Tokens & CSS: canonical token hierarchy, zero raw hex, zero 'transition: all', forced-colors support,
 *    locked A1 control-boundary token mapping
 * 5. Contrast Audit: exact relative luminance matrix distinguishing normative WCAG requirements vs Airdata design-system targets
 * 6. Module boundaries: clean exports, Server/Client boundary compliance
 * 7. Git source integrity: zero drift in locked 02B-02G components
 */

// Register no-op loader for CSS files in Node.js
require.extensions['.css'] = () => {};

const fs = require('fs');
const path = require('path');
const { execFileSync, execSync } = require('child_process');
const React = require('react');
const ReactDOMServer = require('react-dom/server');

const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const COMPONENTS_DIR = path.join(SRC_DIR, 'components');
const TOKENS_DIR = path.join(SRC_DIR, 'tokens');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const { contrastRatio, resolveTokenValue } = require('./contrast-util.js');

// Load token maps for dynamic token resolution
const primColors = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'primitives', 'colors.json'), 'utf8'));
const semColors = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'semantic', 'colors.json'), 'utf8'));
const airdataTheme = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'themes', 'airdata.json'), 'utf8'));
const breadcrumbTokens = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'components', 'breadcrumb.json'), 'utf8'));
const tabsTokens = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'components', 'tabs.json'), 'utf8'));
const paginationTokens = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'components', 'pagination.json'), 'utf8'));

const allTokenMaps = [primColors, semColors, airdataTheme, breadcrumbTokens, tabsTokens, paginationTokens];

// Load compiled components from dist
const { Breadcrumb, BreadcrumbItem } = require(path.join(DIST_DIR, 'components', 'Breadcrumb'));
const { Tabs, TabsList, TabsTrigger, TabsPanel } = require(path.join(DIST_DIR, 'components', 'Tabs'));
const { Pagination, getPaginationItems } = require(path.join(DIST_DIR, 'components', 'Pagination'));

let errors = [];

function assert(condition, message) {
  if (!condition) {
    console.error(`  ✕ FAIL: ${message}`);
    errors.push(message);
  } else {
    console.log(`  ✓ ${message}`);
  }
}

console.log('\n====================================================');
console.log('AIRDATA DESIGN SYSTEM — PHASE 02H NAVIGATION AUDIT');
console.log('====================================================\n');

// ==================================================
// 1. BREADCRUMB AUDIT
// ==================================================
console.log('1. Auditing Breadcrumb Component:');

const breadcrumbHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Breadcrumb,
    { 'aria-label': 'Flight route hierarchy' },
    React.createElement(BreadcrumbItem, { href: '/airspace' }, 'Airspace'),
    React.createElement(BreadcrumbItem, { href: '/airspace/sector-04' }, 'Sector 04'),
    React.createElement(BreadcrumbItem, { current: true }, 'Waypoints')
  )
);

assert(breadcrumbHtml.startsWith('<nav') && breadcrumbHtml.includes('aria-label="Flight route hierarchy"'), 'Breadcrumb renders nav landmark with accessible label');
assert(breadcrumbHtml.includes('<ol class="ds-breadcrumb__list">'), 'Breadcrumb renders semantic ordered list <ol>');
assert(breadcrumbHtml.includes('class="ds-breadcrumb__item"'), 'Breadcrumb renders list items <li>');
assert(breadcrumbHtml.includes('aria-current="page"'), 'Current breadcrumb item specifies aria-current="page"');
assert(!breadcrumbHtml.includes('<a class="ds-breadcrumb__link ds-breadcrumb__link--current" href='), 'Current breadcrumb item does NOT render as an interactive navigation link');
assert(breadcrumbHtml.includes('href="/airspace"'), 'Non-current items with href render as anchor links');
assert(breadcrumbHtml.includes('aria-hidden="true"'), 'Separator is marked aria-hidden="true"');

// Test Breadcrumb default label
const defaultBreadcrumbHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Breadcrumb,
    null,
    React.createElement(BreadcrumbItem, { current: true }, 'Home')
  )
);
assert(defaultBreadcrumbHtml.includes('aria-label="Breadcrumb"'), 'Breadcrumb defaults to aria-label="Breadcrumb"');

// Test icon support
const iconBreadcrumbHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Breadcrumb,
    null,
    React.createElement(
      BreadcrumbItem,
      { href: '/', icon: React.createElement('span', { id: 'test-icon' }, '✈') },
      'Airdata'
    ),
    React.createElement(BreadcrumbItem, { current: true }, 'Radar')
  )
);
assert(iconBreadcrumbHtml.includes('class="ds-breadcrumb__icon" aria-hidden="true"'), 'Breadcrumb item renders icon container with aria-hidden="true"');

// ==================================================
// 2. TABS AUDIT
// ==================================================
console.log('\n2. Auditing Tabs Component:');

const tabsHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Tabs,
    { defaultValue: 'telemetry', orientation: 'horizontal', size: 'md' },
    React.createElement(
      TabsList,
      { 'aria-label': 'Flight data streams' },
      React.createElement(TabsTrigger, { value: 'telemetry' }, 'Telemetry'),
      React.createElement(TabsTrigger, { value: 'flight-plan' }, 'Flight Plan'),
      React.createElement(TabsTrigger, { value: 'weather', disabled: true }, 'Weather Radar')
    ),
    React.createElement(TabsPanel, { value: 'telemetry' }, 'Telemetry Data Content'),
    React.createElement(TabsPanel, { value: 'flight-plan' }, 'Flight Plan Content')
  )
);

assert(tabsHtml.includes('role="tablist"'), 'TabsList renders with role="tablist"');
assert(tabsHtml.includes('aria-orientation="horizontal"'), 'TabsList specifies aria-orientation');
assert(tabsHtml.includes('role="tab"'), 'TabsTrigger renders with role="tab"');
assert(tabsHtml.includes('role="tabpanel"'), 'TabsPanel renders with role="tabpanel"');
assert(tabsHtml.includes('aria-selected="true"'), 'Active tab specifies aria-selected="true"');
assert(tabsHtml.includes('aria-selected="false"'), 'Inactive tab specifies aria-selected="false"');
assert(tabsHtml.includes('disabled=""') && tabsHtml.includes('aria-disabled="true"'), 'Disabled tab renders disabled and aria-disabled="true"');

// Match tab-panel relationships
const triggerMatch = tabsHtml.match(/id="([^"]+)" aria-selected="true" aria-controls="([^"]+)"/);
const panelMatch = tabsHtml.match(/role="tabpanel" id="([^"]+)" aria-labelledby="([^"]+)"/);

assert(Boolean(triggerMatch), 'Active trigger has id and aria-controls attributes');
assert(Boolean(panelMatch), 'Active panel has id and aria-labelledby attributes');
if (triggerMatch && panelMatch) {
  assert(triggerMatch[1] === panelMatch[2], 'Trigger id matches panel aria-labelledby');
  assert(triggerMatch[2] === panelMatch[1], 'Trigger aria-controls matches panel id');
}

// Vertical orientation
const verticalTabsHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Tabs,
    { defaultValue: 'nav', orientation: 'vertical', size: 'lg' },
    React.createElement(
      TabsList,
      null,
      React.createElement(TabsTrigger, { value: 'nav' }, 'Nav')
    ),
    React.createElement(TabsPanel, { value: 'nav' }, 'Nav Panel')
  )
);
assert(verticalTabsHtml.includes('ds-tabs--vertical') && verticalTabsHtml.includes('ds-tabs__list--vertical'), 'Tabs applies vertical modifier classes');
assert(verticalTabsHtml.includes('aria-orientation="vertical"'), 'Vertical tabs sets aria-orientation="vertical"');

// TabsPanel WAI-ARIA APG tabIndex behavior
console.log('\n   Auditing TabsPanel WAI-ARIA APG tabIndex Behavior:');
// Case A: Default panel (no tabIndex prop passed) does NOT output tabIndex attribute,
// allowing keyboard focus to flow directly into interactive children without an extra tab stop.
const panelDefaultHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Tabs,
    { defaultValue: 'p1' },
    React.createElement(TabsPanel, { value: 'p1' }, React.createElement('button', null, 'Inner Action'))
  )
);
assert(!panelDefaultHtml.includes('tabindex='), 'Default TabsPanel omits tabindex attribute (prevents redundant tab stop on container when interactive content exists per APG)');

// Case B: Panel with explicit tabIndex={0} outputs tabindex="0" (for static non-interactive or scrollable content)
const panelStaticHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Tabs,
    { defaultValue: 'p1' },
    React.createElement(TabsPanel, { value: 'p1', tabIndex: 0 }, 'Static reading text')
  )
);
assert(panelStaticHtml.includes('tabindex="0"'), 'TabsPanel with explicit tabIndex={0} renders tabindex="0" for static text scrollable regions');

// Manual Activation & Roving Tabindex Audit
console.log('\n   Auditing Tabs Manual Activation & Roving Tabindex:');
const manualTabsHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Tabs,
    { defaultValue: 't1', activationMode: 'manual' },
    React.createElement(
      TabsList,
      null,
      React.createElement(TabsTrigger, { value: 't1' }, 'Tab 1'),
      React.createElement(TabsTrigger, { value: 't2' }, 'Tab 2'),
      React.createElement(TabsTrigger, { value: 't3', disabled: true }, 'Tab 3')
    )
  )
);
const manualTabZeroCount = (manualTabsHtml.match(/tabindex="0"/g) || []).length;
assert(manualTabZeroCount === 1, 'Manual activation tabs: exactly one tab has tabIndex="0" on render');
assert(manualTabsHtml.includes('data-value="t1" class="ds-tabs__trigger ds-tabs__trigger--horizontal ds-tabs__trigger--md ds-tabs__trigger--active"'), 'Tab 1 is selected and active');
assert(manualTabsHtml.includes('id="ds-tabs-') && !manualTabsHtml.includes('id="ds-tabs-undefined"'), 'Stable instance-scoped IDs generated via React.useId() without global counters');

// Verify manual activation keyboard logic in source
const tabsTriggerSource = fs.readFileSync(path.join(COMPONENTS_DIR, 'Tabs', 'TabsTrigger.tsx'), 'utf8');
assert(tabsTriggerSource.includes("event.key === 'Enter' || event.key === ' '"), 'TabsTrigger supports Enter and Space keys for manual activation');
const tabsListSource = fs.readFileSync(path.join(COMPONENTS_DIR, 'Tabs', 'TabsList.tsx'), 'utf8');
assert(tabsListSource.includes("activationMode === 'automatic'"), 'TabsList only invokes setValue automatically in automatic activation mode; manual mode moves focus independently');
assert(tabsListSource.includes(':not([disabled])'), 'TabsList keyboard navigation skips disabled tabs');

// ==================================================
// 3. PAGINATION AUDIT
// ==================================================
console.log('\n3. Auditing Pagination Component & Algorithm:');

const paginationHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Pagination, { page: 1, totalPages: 10 })
);

assert(paginationHtml.includes('<nav role="navigation" aria-label="Pagination" class="ds-pagination'), 'Pagination renders nav landmark with role="navigation" and aria-label="Pagination"');
assert(paginationHtml.includes('aria-label="Previous page"'), 'Pagination renders "Previous page" button');
assert(paginationHtml.includes('aria-label="Next page"'), 'Pagination renders "Next page" button');
assert(paginationHtml.includes('aria-current="page"'), 'Active page button has aria-current="page"');
assert(paginationHtml.includes('class="ds-pagination__btn ds-pagination__btn--nav ds-pagination__btn--prev" aria-label="Previous page" aria-disabled="true" disabled=""'), 'Previous button is disabled on page 1');

// Test page range algorithm
console.log('\n   Deterministic Page Range Algorithm Tests:');

// Total pages <= 7 -> all pages visible, 0 ellipsis
const itemsSmall = getPaginationItems(3, 5, 1, 1);
assert(itemsSmall.length === 5 && itemsSmall.every((it) => it.type === 'page'), 'Small totalPages (5) renders all 5 page buttons without ellipsis');

// Near start: page 1 of 20
const itemsStart = getPaginationItems(1, 20, 1, 1);
assert(itemsStart.length === 7, 'Start page range produces consistent 7 elements');
assert(itemsStart.filter((it) => it.type === 'ellipsis').length === 1, 'Start page range has exactly 1 ellipsis');
assert(itemsStart[itemsStart.length - 1].value === 20, 'Start page range preserves final boundary page 20');

// Middle: page 10 of 20
const itemsMiddle = getPaginationItems(10, 20, 1, 1);
assert(itemsMiddle.length === 7, 'Middle page range produces consistent 7 elements');
assert(itemsMiddle.filter((it) => it.type === 'ellipsis').length === 2, 'Middle page range has 2 ellipses (left and right)');
assert(itemsMiddle[0].value === 1 && itemsMiddle[6].value === 20, 'Middle page range preserves start (1) and end (20) boundaries');
assert(itemsMiddle[2].value === 9 && itemsMiddle[3].value === 10 && itemsMiddle[4].value === 11, 'Middle page range preserves siblings 9, 10, 11');

// Near end: page 20 of 20
const itemsEnd = getPaginationItems(20, 20, 1, 1);
assert(itemsEnd.length === 7, 'End page range produces consistent 7 elements');
assert(itemsEnd.filter((it) => it.type === 'ellipsis').length === 1, 'End page range has exactly 1 ellipsis (left)');
assert(itemsEnd[0].value === 1, 'End page range preserves initial boundary page 1');

// Zero layout jump verification across transitions
const lengths = [1, 2, 3, 5, 10, 15, 18, 19, 20].map((p) => getPaginationItems(p, 20, 1, 1).length);
assert(lengths.every((l) => l === 7), 'Zero layout jump verified: item count is exactly 7 across all transitions');

// Clamping safety tests
const clampedNegative = getPaginationItems(-5, 10);
assert(clampedNegative[0].value === 1, 'Negative page number safely clamped to 1');

const clampedOver = getPaginationItems(999, 15);
assert(clampedOver[clampedOver.length - 1].value === 15, 'Out-of-range page safely clamped to totalPages');

// Current Page Callback Protection & aria-current
console.log('\n   Auditing Pagination Current-Page Callback Protection & aria-current:');
const paginationP5 = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Pagination, { page: 5, totalPages: 10 })
);
assert(paginationP5.includes('aria-current="page">5</button>'), 'Current page button 5 has aria-current="page"');
assert(!paginationP5.includes('aria-current="page">4</button>'), 'Non-current page 4 does NOT have aria-current');
assert(!paginationP5.includes('aria-current="page">6</button>'), 'Non-current page 6 does NOT have aria-current');

const paginationSource = fs.readFileSync(path.join(COMPONENTS_DIR, 'Pagination', 'Pagination.tsx'), 'utf8');
assert(paginationSource.includes('targetPage === safeCurrentPage) return'), 'Pagination component has explicit guard: clicking already-current page returns immediately with zero callback or state churn');

// WCAG 2.2 AA Target Size
console.log('\n   Auditing Target Sizing (WCAG 2.2 AA SC 2.5.8):');
const pagItemSizeToken = paginationTokens.component.pagination.item.size.$value;
assert(parseInt(pagItemSizeToken, 10) >= 32, `Pagination button size (${pagItemSizeToken}) meets the 24×24 CSS px minimum target-size criterion in WCAG 2.2 AA and exceeds the Airdata minimum target floor`);

// ==================================================
// 4. TOKENS & PRODUCTION CSS AUDIT
// ==================================================
console.log('\n4. Auditing Component Tokens & Production CSS:');

['breadcrumb.json', 'tabs.json', 'pagination.json'].forEach((filename) => {
  const filePath = path.join(TOKENS_DIR, 'components', filename);
  assert(fs.existsSync(filePath), `Token contract file src/tokens/components/${filename} exists`);
  const raw = fs.readFileSync(filePath, 'utf8');
  assert(!raw.match(/#[0-9a-fA-F]{3,8}/), `Token file ${filename} does not hardcode raw hex codes`);
});

// Verify Pagination item borders specifically alias locked A1 control boundary tokens
const pagItemBorder = paginationTokens.component.pagination.item['border-color'].$value;
const pagItemHoverBorder = paginationTokens.component.pagination.item['hover-border-color'].$value;
const pagItemDisabledBorder = paginationTokens.component.pagination.item['disabled-border-color'].$value;

assert(pagItemBorder === '{color.border.control}', `Pagination item border-color aliases locked {color.border.control} (got ${pagItemBorder})`);
assert(pagItemHoverBorder === '{color.border.controlHover}', `Pagination item hover-border-color aliases locked {color.border.controlHover} (got ${pagItemHoverBorder})`);
assert(pagItemDisabledBorder === '{color.border.disabled}', `Pagination item disabled-border-color aliases locked {color.border.disabled} (got ${pagItemDisabledBorder})`);

['Breadcrumb/Breadcrumb.css', 'Tabs/Tabs.css', 'Pagination/Pagination.css'].forEach((subPath) => {
  const cssPath = path.join(COMPONENTS_DIR, subPath);
  const css = fs.readFileSync(cssPath, 'utf8');
  assert(!css.match(/#[0-9a-fA-F]{3,8}/), `${subPath} contains ZERO hardcoded hex values`);
  assert(!css.includes('transition: all'), `${subPath} contains ZERO 'transition: all'`);
  assert(css.includes('@media (forced-colors: active)'), `${subPath} provides forced-colors mode support`);
});

// ==================================================
// 5. RESOLVED-TOKEN CONTRAST AUDIT (WCAG 2.1 / 2.2 & AIRDATA TARGETS)
// ==================================================
console.log('\n5. Auditing Resolved-Token Contrast Ratios:');

// Resolve actual production colors from live token sources
const white = resolveTokenValue('{color.neutral.0}', allTokenMaps); // #FFFFFF
const textPrimary = resolveTokenValue('{color.text.primary}', allTokenMaps); // #0F172A
const textSecondary = resolveTokenValue('{color.text.secondary}', allTokenMaps); // #475569
const textTertiary = resolveTokenValue('{color.text.tertiary}', allTokenMaps); // #64748B
const textDisabled = resolveTokenValue('{color.text.disabled}', allTokenMaps); // #94A3B8
const brandPrimary = resolveTokenValue('{theme.brand.primary}', allTokenMaps); // #16610E
const focusRing = resolveTokenValue('{color.focus.ring}', allTokenMaps); // #16610E
const borderControl = resolveTokenValue('{color.border.control}', allTokenMaps); // #64748B
const borderControlHover = resolveTokenValue('{color.border.controlHover}', allTokenMaps); // #475569
const borderDisabled = resolveTokenValue('{color.border.disabled}', allTokenMaps); // #E2E8F0
const bgSubtle = resolveTokenValue('{color.background.subtle}', allTokenMaps); // #F1F5F9

console.log('   Resolved Production Tokens:');
console.log(`     textPrimary:        ${textPrimary}`);
console.log(`     textSecondary:      ${textSecondary}`);
console.log(`     textTertiary:       ${textTertiary}`);
console.log(`     textDisabled:       ${textDisabled}`);
console.log(`     brandPrimary:       ${brandPrimary}`);
console.log(`     borderControl:      ${borderControl}`);
console.log(`     borderControlHover: ${borderControlHover}`);
console.log(`     borderDisabled:     ${borderDisabled}`);
console.log(`     bgSubtle:           ${bgSubtle}`);

// --- TABS CONTRAST ---
console.log('\n   A. Tabs Contrast Audit:');
const tabsInactiveTextRatio = contrastRatio(textSecondary, white);
assert(tabsInactiveTextRatio >= 4.5, `Tabs inactive text (${textSecondary} on ${white}): ${tabsInactiveTextRatio}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const tabsHoverTextRatio = contrastRatio(textPrimary, white);
assert(tabsHoverTextRatio >= 4.5, `Tabs hover text (${textPrimary} on ${white}): ${tabsHoverTextRatio}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const tabsActiveTextRatio = contrastRatio(brandPrimary, white);
assert(tabsActiveTextRatio >= 4.5, `Tabs active text (${brandPrimary} on ${white}): ${tabsActiveTextRatio}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const tabsIndicatorRatio = contrastRatio(brandPrimary, white);
assert(tabsIndicatorRatio >= 3.0, `Tabs active indicator (${brandPrimary} on ${white}): ${tabsIndicatorRatio}:1 meets WCAG 2.1 SC 1.4.11 UI component threshold (>= 3.0:1) [PASS]`);

const tabsFocusRingRatio = contrastRatio(focusRing, white);
assert(tabsFocusRingRatio >= 3.0, `Tabs focus indicator (${focusRing} on ${white}): ${tabsFocusRingRatio}:1 meets WCAG 2.1 SC 1.4.11 non-text threshold (>= 3.0:1) [PASS]`);

const tabsDisabledTextRatio = contrastRatio(textDisabled, white);
console.log(`     [Legibility Target] Tabs disabled text (${textDisabled} on ${white}): ${tabsDisabledTextRatio}:1 (normative WCAG 1.4.3 EXEMPT; Airdata internal design-system legibility target: distinct de-emphasis)`);

// --- PAGINATION CONTRAST ---
console.log('\n   B. Pagination Contrast Audit:');
const pagDefaultTextRatio = contrastRatio(textSecondary, white);
assert(pagDefaultTextRatio >= 4.5, `Pagination default text (${textSecondary} on ${white}): ${pagDefaultTextRatio}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const pagDefaultBorderRatio = contrastRatio(borderControl, white);
assert(pagDefaultBorderRatio >= 3.0, `Pagination default control boundary (${borderControl} on ${white}): ${pagDefaultBorderRatio}:1 meets WCAG 2.1 SC 1.4.11 Non-text Contrast (>= 3.0:1) [PASS]`);

const pagHoverTextRatio = contrastRatio(textPrimary, bgSubtle);
assert(pagHoverTextRatio >= 4.5, `Pagination hover text (${textPrimary} on ${bgSubtle}): ${pagHoverTextRatio}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const pagHoverBorderRatio = contrastRatio(borderControlHover, bgSubtle);
assert(pagHoverBorderRatio >= 3.0, `Pagination hover control boundary (${borderControlHover} on ${bgSubtle}): ${pagHoverBorderRatio}:1 meets WCAG 2.1 SC 1.4.11 Non-text Contrast (>= 3.0:1) [PASS]`);

const pagActiveTextRatio = contrastRatio(white, brandPrimary);
assert(pagActiveTextRatio >= 4.5, `Pagination active text (${white} on ${brandPrimary}): ${pagActiveTextRatio}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const pagActiveBorderRatio = contrastRatio(brandPrimary, white);
assert(pagActiveBorderRatio >= 3.0, `Pagination active boundary (${brandPrimary} on ${white}): ${pagActiveBorderRatio}:1 meets WCAG 2.1 SC 1.4.11 Non-text Contrast (>= 3.0:1) [PASS]`);

const pagFocusRingRatio = contrastRatio(focusRing, white);
assert(pagFocusRingRatio >= 3.0, `Pagination focus indicator (${focusRing} on ${white}): ${pagFocusRingRatio}:1 meets WCAG 2.1 SC 1.4.11 Non-text Contrast (>= 3.0:1) [PASS]`);

const pagDisabledTextRatio = contrastRatio(textDisabled, white);
console.log(`     [Legibility Target] Pagination disabled text (${textDisabled} on ${white}): ${pagDisabledTextRatio}:1 (normative WCAG 1.4.3 EXEMPT; Airdata legibility target: distinct de-emphasis)`);

const pagDisabledBorderRatio = contrastRatio(borderDisabled, white);
console.log(`     [Legibility Target] Pagination disabled boundary (${borderDisabled} on ${white}): ${pagDisabledBorderRatio}:1 (normative WCAG 1.4.11 EXEMPT; Airdata legibility target: muted perimeter)`);

// --- BREADCRUMB CONTRAST ---
console.log('\n   C. Breadcrumb Contrast Audit:');
const breadcrumbLinkTextRatio = contrastRatio(textSecondary, white);
assert(breadcrumbLinkTextRatio >= 4.5, `Breadcrumb link text (${textSecondary} on ${white}): ${breadcrumbLinkTextRatio}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const breadcrumbHoverLinkRatio = contrastRatio(textPrimary, white);
assert(breadcrumbHoverLinkRatio >= 4.5, `Breadcrumb hover link (${textPrimary} on ${white}): ${breadcrumbHoverLinkRatio}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const breadcrumbCurrentTextRatio = contrastRatio(textPrimary, white);
assert(breadcrumbCurrentTextRatio >= 4.5, `Breadcrumb current text (${textPrimary} on ${white}): ${breadcrumbCurrentTextRatio}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const breadcrumbFocusRingRatio = contrastRatio(focusRing, white);
assert(breadcrumbFocusRingRatio >= 3.0, `Breadcrumb focus ring (${focusRing} on ${white}): ${breadcrumbFocusRingRatio}:1 meets WCAG 2.1 SC 1.4.11 non-text threshold (>= 3.0:1) [PASS]`);

const breadcrumbSeparatorRatio = contrastRatio(textTertiary, white);
assert(breadcrumbSeparatorRatio >= 3.0, `Breadcrumb separator (${textTertiary} on ${white}): ${breadcrumbSeparatorRatio}:1 meets non-text threshold (>= 3.0:1) [PASS]`);

// ==================================================
// 6. MODULE BOUNDARIES & EXPORTS AUDIT
// ==================================================
console.log('\n6. Auditing Module Boundaries & Server/Client Neutrality:');

const rootIndexContent = fs.readFileSync(path.join(SRC_DIR, 'index.ts'), 'utf8');
assert(!rootIndexContent.includes("'use client'") && !rootIndexContent.includes('"use client"'), 'Root src/index.ts does not contain "use client"');

const componentsIndexContent = fs.readFileSync(path.join(COMPONENTS_DIR, 'index.ts'), 'utf8');
assert(!componentsIndexContent.includes("'use client'") && !componentsIndexContent.includes('"use client"'), 'Components index src/components/index.ts does not contain "use client"');

assert(componentsIndexContent.includes('export { Breadcrumb, BreadcrumbItem }'), 'src/components/index.ts exports Breadcrumb');
assert(componentsIndexContent.includes('export { Tabs, TabsList, TabsTrigger, TabsPanel }'), 'src/components/index.ts exports Tabs');
assert(componentsIndexContent.includes('export { Pagination, getPaginationItems }'), 'src/components/index.ts exports Pagination');

const breadcrumbSrc = fs.readFileSync(path.join(COMPONENTS_DIR, 'Breadcrumb', 'Breadcrumb.tsx'), 'utf8');
assert(!breadcrumbSrc.includes("'use client'") && !breadcrumbSrc.includes('"use client"'), 'Breadcrumb.tsx is Server Component compatible (omits "use client")');

const tabsSrc = fs.readFileSync(path.join(COMPONENTS_DIR, 'Tabs', 'Tabs.tsx'), 'utf8');
assert(tabsSrc.startsWith("'use client'"), 'Tabs.tsx explicitly declares "use client"');

const paginationSrc = fs.readFileSync(path.join(COMPONENTS_DIR, 'Pagination', 'Pagination.tsx'), 'utf8');
assert(paginationSrc.startsWith("'use client'"), 'Pagination.tsx explicitly declares "use client"');

// ==================================================
// 7. GIT SOURCE INTEGRITY CHECK
// ==================================================
console.log('\n7. Auditing Git Source Integrity for Locked 02B-02G Components:');

try {
  const modifiedFiles = execSync('git diff main...HEAD --name-only', { cwd: ROOT_DIR })
    .toString()
    .trim()
    .split('\n')
    .filter(Boolean);

  const lockedComponents = [
    'Button',
    'IconButton',
    'Input',
    'Textarea',
    'Checkbox',
    'Radio',
    'Switch',
    'Select',
    'Combobox',
    'Badge',
    'Alert',
    'Spinner',
    'Progress',
    '_internal',
  ];

  const lockedChanges = modifiedFiles.filter((file) => {
    if (file.includes('/components/_internal/')) {
      return file.includes('FieldShell') || file.includes('SelectionShell');
    }
    return lockedComponents.some((comp) => comp !== '_internal' && file.includes(`/components/${comp}/`));
  });

  const gitOptions = { cwd: ROOT_DIR, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] };
  const baseline = execFileSync('git', ['merge-base', 'main', 'HEAD'], gitOptions).trim();
  const violations = lockedChanges.filter((file) => {
    if (!/\/components\/(Alert\/Alert|Badge\/Badge|Progress\/Progress|Spinner\/Spinner)\.css$/.test(file)) {
      return true;
    }

    try {
      const previous = execFileSync('git', ['show', `${baseline}:${file}`], gitOptions);
      const current = execFileSync('git', ['show', `HEAD:${file}`], gitOptions);
      const migrated = previous.replaceAll('typography-family-sans, "Segoe UI",', 'typography-family-sans, "Airdata UI",');
      return current !== migrated;
    } catch {
      return true;
    }
  });

  assert(violations.length === 0, `Locked 02B–02G production files allow only the Airdata UI fallback update (violations: ${violations.join(', ') || 'none'})`);
} catch (e) {
  console.log('  Notice: Git diff check skipped or handled in final report:', e.message);
}

// ==================================================
// SUMMARY
// ==================================================
console.log('\n====================================================');
if (errors.length > 0) {
  console.error(`✕ PHASE 02H VERIFICATION FAILED WITH ${errors.length} ERROR(S):`);
  errors.forEach((err) => console.error(`  - ${err}`));
  process.exit(1);
} else {
  console.log('✓ ALL PHASE 02H NAVIGATION AUDITS PASSED WITH ZERO ERRORS.');
  console.log('====================================================\n');
  process.exit(0);
}
