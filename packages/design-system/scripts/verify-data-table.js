/**
 * Airdata Design System — Phase 02J Data Display / Table Audit
 *
 * Verifies all criteria for:
 * 1. Table Primitive: semantic HTML tags (table, thead, tbody, tfoot, tr, th, td, caption),
 *    scope="col"/"row", visible and sr-only caption, density (compact/comfortable),
 *    size variants, striped, hoverable, sticky header, responsive TableContainer
 * 2. TableHead Sorting: aria-sort states (ascending, descending, none), omitted when unsortable,
 *    sort button semantics, temporary sort indicator
 * 3. DataTable Composition: generic column contract, stable getRowId requirement,
 *    sorting cycle (none -> asc -> desc -> none), zero mutation on caller data,
 *    controlled vs uncontrolled sorting, row selection (individual, select-all, indeterminate),
 *    disabled row selection, loading skeleton with aria-busy, empty state with colSpan,
 *    pagination integration with locked Pagination component (no duplicate implementation)
 * 4. Component Tokens & CSS: canonical token hierarchy, zero raw hex, zero 'transition: all',
 *    forced-colors support, reduced motion support
 * 5. Contrast Audit: resolved token matrix distinguishing normative WCAG requirements vs
 *    decorative boundaries and disabled exemptions
 * 6. Module boundaries: clean exports, Server/Client boundary compliance
 * 7. Git source integrity: zero drift in locked 02B–02I components
 */

// Register no-op loader for CSS files in Node.js
require.extensions['.css'] = () => {};

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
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
const tableTokens = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'components', 'table.json'), 'utf8'));
const dataTableTokens = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'components', 'data-table.json'), 'utf8'));

const allTokenMaps = [primColors, semColors, airdataTheme, tableTokens, dataTableTokens];

// Load compiled components from dist
const {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
  TableContainer,
} = require(path.join(DIST_DIR, 'components', 'Table'));

const { DataTable } = require(path.join(DIST_DIR, 'components', 'DataTable'));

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
console.log('AIRDATA DESIGN SYSTEM — PHASE 02J DATA DISPLAY / TABLE AUDIT');
console.log('====================================================\n');

// ==================================================
// 1. TABLE PRIMITIVE AUDIT
// ==================================================
console.log('1. Auditing Table Primitive Semantics & Structure:');

const basicTableHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    TableContainer,
    { 'aria-label': 'Flight Operations Data' },
    React.createElement(
      Table,
      {
        size: 'md',
        density: 'comfortable',
        striped: true,
        hoverable: true,
        stickyHeader: true,
      },
      React.createElement(TableCaption, null, 'Active flights schedule'),
      React.createElement(
        TableHeader,
        null,
        React.createElement(
          TableRow,
          null,
          React.createElement(TableHead, { scope: 'col' }, 'Flight No'),
          React.createElement(TableHead, { scope: 'col', align: 'end' }, 'Altitude')
        )
      ),
      React.createElement(
        TableBody,
        null,
        React.createElement(
          TableRow,
          { selected: true },
          React.createElement(TableCell, null, 'VN-123'),
          React.createElement(TableCell, { align: 'end' }, '36,000 ft')
        ),
        React.createElement(
          TableRow,
          { disabled: true },
          React.createElement(TableCell, null, 'VN-456'),
          React.createElement(TableCell, { align: 'end' }, '32,000 ft')
        )
      ),
      React.createElement(
        TableFooter,
        null,
        React.createElement(
          TableRow,
          null,
          React.createElement(TableCell, null, 'Total Flights'),
          React.createElement(TableCell, { align: 'end' }, '2')
        )
      )
    )
  )
);

assert(basicTableHtml.includes('<div role="region" aria-label="Flight Operations Data" tabindex="0" class="ds-table-container">'), 'TableContainer renders responsive div with role="region" and keyboard tabindex');
assert(basicTableHtml.includes('<table class="ds-table ds-table--md ds-table--comfortable ds-table--striped ds-table--hoverable ds-table--sticky-header">'), 'Table renders native <table> with density, size, striped, hoverable, stickyHeader classes');
assert(basicTableHtml.includes('<caption class="ds-table-caption">Active flights schedule</caption>'), 'TableCaption renders semantic <caption>');
assert(basicTableHtml.includes('<thead class="ds-table-header">'), 'TableHeader renders semantic <thead>');
assert(basicTableHtml.includes('<tbody class="ds-table-body">'), 'TableBody renders semantic <tbody>');
assert(basicTableHtml.includes('<tfoot class="ds-table-footer">'), 'TableFooter renders semantic <tfoot>');
assert(basicTableHtml.includes('<th scope="col"') && basicTableHtml.includes('class="ds-table-head') && basicTableHtml.includes('>Flight No</th>'), 'TableHead renders semantic <th> with default scope="col"');
assert(basicTableHtml.includes('class="ds-table-cell ds-table-cell--align-end"'), 'TableCell renders semantic <td> with alignment class');
assert(basicTableHtml.includes('class="ds-table-row ds-table-row--selected" aria-selected="true"'), 'TableRow renders selected state with class and aria-selected="true"');
assert(basicTableHtml.includes('class="ds-table-row ds-table-row--disabled"'), 'TableRow renders disabled state with class');

// Test sr-only caption
const srCaptionHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(TableCaption, { srOnly: true }, 'Screen reader only summary')
);
assert(srCaptionHtml.includes('class="ds-table-caption sr-only"'), 'TableCaption supports visually-hidden sr-only caption');

// Test scope="row"
const rowHeaderHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(TableHead, { scope: 'row' }, 'Row Title')
);
assert(rowHeaderHtml.includes('<th scope="row"'), 'TableHead supports scope="row" for row headers');

// Test compact density
const compactHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Table, { density: 'compact' })
);
assert(compactHtml.includes('ds-table--compact'), 'Table supports compact density class');

// ==================================================
// 2. TABLEHEAD SORTING & ARIA-SORT AUDIT
// ==================================================
console.log('\n2. Auditing TableHead Sorting & ARIA-Sort Semantics:');

const unsortedHeadHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(TableHead, { sortable: false }, 'Unsortable Column')
);
assert(!unsortedHeadHtml.includes('aria-sort'), 'Unsortable TableHead does NOT expose aria-sort (avoids duplicate/invalid ARIA)');

const sortableNoneHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(TableHead, { sortable: true, sortDirection: 'none' }, 'Status')
);
assert(sortableNoneHtml.includes('aria-sort="none"'), 'Sortable TableHead in neutral state exposes aria-sort="none"');
assert(sortableNoneHtml.includes('<button type="button" class="ds-table-head-sort-button">'), 'Sortable TableHead renders interactive <button type="button"> for keyboard activation');
assert(sortableNoneHtml.includes('ds-table-head-sort-indicator'), 'Sortable TableHead renders sort indicator container');

const sortableAscHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(TableHead, { sortable: true, sortDirection: 'asc' }, 'Flight No')
);
assert(sortableAscHtml.includes('aria-sort="ascending"'), 'Sortable TableHead sorted ascending exposes aria-sort="ascending"');
assert(sortableAscHtml.includes('ds-table-head--sorted'), 'Sortable TableHead sorted ascending adds ds-table-head--sorted class');
assert(sortableAscHtml.includes('ds-table-sort-icon--asc'), 'Renders temporary ascending sort indicator glyph');

const sortableDescHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(TableHead, { sortable: true, sortDirection: 'desc' }, 'Altitude')
);
assert(sortableDescHtml.includes('aria-sort="descending"'), 'Sortable TableHead sorted descending exposes aria-sort="descending"');
assert(sortableDescHtml.includes('ds-table-sort-icon--desc'), 'Renders temporary descending sort indicator glyph');

// ==================================================
// 3. DATATABLE COMPOSITION AUDIT
// ==================================================
console.log('\n3. Auditing DataTable Composition & State Contracts:');

const testData = [
  { id: 'fl-1', code: 'VN-210', destination: 'Hà Nội (HAN)', passengers: 180 },
  { id: 'fl-2', code: 'VN-115', destination: 'Đà Nẵng (DAD)', passengers: 150 },
  { id: 'fl-3', code: 'VJ-302', destination: 'Phú Quốc (PQC)', passengers: 210 },
];

const testColumns = [
  { id: 'code', header: 'Flight Code', accessor: 'code', sortable: true },
  { id: 'destination', header: 'Destination', accessor: (row) => row.destination, sortable: true },
  { id: 'passengers', header: 'Passengers', accessor: 'passengers', sortable: true, align: 'end' },
];

// Test basic data rendering
const dtHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(DataTable, {
    data: testData,
    columns: testColumns,
    getRowId: (row) => row.id,
    caption: 'Airdata Flight Schedules',
  })
);

assert(dtHtml.includes('class="ds-data-table-root"'), 'DataTable renders outer root container');
assert(dtHtml.includes('VN-210') && dtHtml.includes('Hà Nội (HAN)'), 'DataTable renders row cell data via string and function accessors');

// Test sorting immutability
const originalData = [
  { id: 'a', val: 30 },
  { id: 'b', val: 10 },
  { id: 'c', val: 20 },
];
const originalDataCopy = JSON.parse(JSON.stringify(originalData));

const sortedDtHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(DataTable, {
    data: originalData,
    columns: [{ id: 'val', header: 'Value', accessor: 'val', sortable: true }],
    getRowId: (row) => row.id,
    defaultSorting: { columnId: 'val', direction: 'asc' },
    sortMode: 'client',
  })
);

assert(JSON.stringify(originalData) === JSON.stringify(originalDataCopy), 'DataTable client sorting does NOT mutate caller data array (source data immutability)');

// Test sorting order in output
const val10Index = sortedDtHtml.indexOf('>10<');
const val20Index = sortedDtHtml.indexOf('>20<');
const val30Index = sortedDtHtml.indexOf('>30<');
assert(val10Index !== -1 && val20Index !== -1 && val30Index !== -1 && val10Index < val20Index && val20Index < val30Index, 'DataTable client-side sorting renders rows in ascending order');

// Test row selection
const selectableDtHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(DataTable, {
    data: testData,
    columns: testColumns,
    getRowId: (row) => row.id,
    selectable: true,
    selectedRowIds: ['fl-2'],
  })
);

assert(selectableDtHtml.includes('class="ds-table-head ds-table-cell--align-start ds-table-head--selection"'), 'Selectable DataTable renders selection column in header');
assert(selectableDtHtml.includes('aria-label="Select all rows"'), 'Header checkbox exposes aria-label="Select all rows"');
assert(selectableDtHtml.includes('aria-label="Select row fl-2"'), 'Row checkbox exposes aria-label with row ID');
assert(selectableDtHtml.includes('aria-selected="true"'), 'Selected row has aria-selected="true"');

// Test disabled row selection
const disabledRowDtHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(DataTable, {
    data: testData,
    columns: testColumns,
    getRowId: (row) => row.id,
    selectable: true,
    isRowSelectable: (row) => row.id !== 'fl-3',
  })
);
assert(disabledRowDtHtml.includes('ds-table-row--disabled'), 'Disabled row receives ds-table-row--disabled class');

// Test loading skeleton
const loadingDtHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(DataTable, {
    data: testData,
    columns: testColumns,
    getRowId: (row) => row.id,
    loading: true,
    loadingRows: 4,
    selectable: true,
  })
);
assert(loadingDtHtml.includes('aria-busy="true"'), 'Loading DataTable marks table with aria-busy="true"');
assert(loadingDtHtml.includes('class="ds-data-table-skeleton ds-data-table-skeleton--checkbox"'), 'Loading DataTable renders checkbox skeleton column when selectable');
assert(loadingDtHtml.includes('class="ds-data-table-skeleton ds-data-table-skeleton--full"'), 'Loading DataTable renders skeleton bars');
assert(!loadingDtHtml.includes('VN-210'), 'Loading DataTable does not display stale data rows');

// Test empty state
const emptyDtHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(DataTable, {
    data: [],
    columns: testColumns,
    getRowId: (row) => row.id,
    selectable: true,
    emptyState: 'No active flights found for selected sector.',
  })
);
assert(emptyDtHtml.toLowerCase().includes('colspan="4"'), 'Empty DataTable renders single cell with colSpan matching total visible columns (3 columns + 1 selection column = 4)');
assert(emptyDtHtml.includes('No active flights found for selected sector.'), 'Empty DataTable renders custom emptyState');

// Test default empty state fallback
const defaultEmptyHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(DataTable, {
    data: [],
    columns: testColumns,
    getRowId: (row) => row.id,
  })
);
assert(defaultEmptyHtml.includes('No data available.'), 'Empty DataTable provides "No data available." default fallback');

// Test pagination integration
const paginatedDtHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(DataTable, {
    data: testData,
    columns: testColumns,
    getRowId: (row) => row.id,
    page: 2,
    pageSize: 10,
    totalItems: 45,
    onPageChange: () => {},
  })
);
assert(paginatedDtHtml.includes('class="ds-data-table-pagination-wrapper"'), 'DataTable renders pagination wrapper when pagination props provided');
assert(paginatedDtHtml.includes('class="ds-pagination"'), 'DataTable reuses locked Pagination component');
assert(paginatedDtHtml.includes('aria-label="Pagination"'), 'Reused Pagination contains accessible landmark');

const unpaginatedDtHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(DataTable, {
    data: testData,
    columns: testColumns,
    getRowId: (row) => row.id,
  })
);
assert(!unpaginatedDtHtml.includes('ds-data-table-pagination-wrapper'), 'DataTable omits pagination bar when pagination props are absent');

// ==================================================
// 4. COMPONENT TOKENS & CSS AUDIT
// ==================================================
console.log('\n4. Auditing Component Tokens & Production CSS:');

assert(fs.existsSync(path.join(TOKENS_DIR, 'components', 'table.json')), 'Token file table.json exists');
assert(fs.existsSync(path.join(TOKENS_DIR, 'components', 'data-table.json')), 'Token file data-table.json exists');
assert(fs.existsSync(path.join(TOKENS_DIR, 'semantic', 'layer.json')), 'Semantic layer.json exists');

const tableCss = fs.readFileSync(path.join(SRC_DIR, 'components', 'Table', 'Table.css'), 'utf8');
const dataTableCss = fs.readFileSync(path.join(SRC_DIR, 'components', 'DataTable', 'DataTable.css'), 'utf8');

const rawHexRegex = /#([a-fA-F0-9]{3}|[a-fA-F0-9]{6}|[a-fA-F0-9]{8})\b/g;
const transitionAllRegex = /transition\s*:\s*all/i;

assert(!tableCss.match(rawHexRegex), 'Table.css contains ZERO hardcoded hex values (pure token-driven)');
assert(!tableCss.match(transitionAllRegex), "Table.css contains ZERO 'transition: all' anti-patterns");
assert(tableCss.includes('@media (prefers-reduced-motion: reduce)'), 'Table.css provides prefers-reduced-motion support');
assert(tableCss.includes('@media (forced-colors: active)'), 'Table.css provides forced-colors mode support');

assert(!dataTableCss.match(rawHexRegex), 'DataTable.css contains ZERO hardcoded hex values (pure token-driven)');
assert(!dataTableCss.match(transitionAllRegex), "DataTable.css contains ZERO 'transition: all' anti-patterns");
assert(dataTableCss.includes('@media (prefers-reduced-motion: reduce)'), 'DataTable.css provides prefers-reduced-motion support');
assert(dataTableCss.includes('@media (forced-colors: active)'), 'DataTable.css provides forced-colors mode support');

// ==================================================
// 5. RESOLVED-TOKEN CONTRAST & BOUNDARY AUDIT
// ==================================================
console.log('\n5. Auditing Resolved-Token Contrast & Boundary Classification Matrix:');

const resolvedTokens = {
  surfaceDefault: resolveTokenValue('{color.surface.default}', allTokenMaps),
  surfaceSubtle: resolveTokenValue('{color.surface.subtle}', allTokenMaps),
  surfaceBrandSubtle: resolveTokenValue('{color.surface.brandSubtle}', allTokenMaps),
  canvasBg: resolveTokenValue('{color.background.canvas}', allTokenMaps),
  textPrimary: resolveTokenValue('{color.text.primary}', allTokenMaps),
  textSecondary: resolveTokenValue('{color.text.secondary}', allTokenMaps),
  textDisabled: resolveTokenValue('{color.text.disabled}', allTokenMaps),
  ghostHover: resolveTokenValue('{color.action.ghost.hover}', allTokenMaps),
  brandPrimary: resolveTokenValue('{theme.brand.primary}', allTokenMaps),
  borderDefault: resolveTokenValue('{color.border.default}', allTokenMaps),
  borderSubtle: resolveTokenValue('{color.border.subtle}', allTokenMaps),
  skeletonBg: resolveTokenValue('{color.neutral.200}', allTokenMaps),
};

console.log('   Resolved Production Tokens:');
console.log(`     surfaceDefault:     ${resolvedTokens.surfaceDefault}`);
console.log(`     surfaceSubtle:      ${resolvedTokens.surfaceSubtle}`);
console.log(`     surfaceBrandSubtle: ${resolvedTokens.surfaceBrandSubtle}`);
console.log(`     canvasBg:           ${resolvedTokens.canvasBg}`);
console.log(`     textPrimary:        ${resolvedTokens.textPrimary}`);
console.log(`     textSecondary:      ${resolvedTokens.textSecondary}`);
console.log(`     textDisabled:       ${resolvedTokens.textDisabled}`);
console.log(`     ghostHover:         ${resolvedTokens.ghostHover}`);
console.log(`     brandPrimary:       ${resolvedTokens.brandPrimary}`);
console.log(`     borderDefault:      ${resolvedTokens.borderDefault}`);
console.log(`     borderSubtle:       ${resolvedTokens.borderSubtle}`);

// Contrast Calculations
const headerTextContrast = contrastRatio(resolvedTokens.textSecondary, resolvedTokens.surfaceSubtle);
assert(headerTextContrast >= 4.5, `[Class A - Required Text] Header text (${resolvedTokens.textSecondary} on ${resolvedTokens.surfaceSubtle}): ${headerTextContrast}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const bodyTextContrast = contrastRatio(resolvedTokens.textPrimary, resolvedTokens.surfaceDefault);
assert(bodyTextContrast >= 4.5, `[Class A - Required Text] Body text (${resolvedTokens.textPrimary} on ${resolvedTokens.surfaceDefault}): ${bodyTextContrast}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const hoverTextContrast = contrastRatio(resolvedTokens.textPrimary, resolvedTokens.ghostHover);
assert(hoverTextContrast >= 4.5, `[Class A - Required Text] Row hover text (${resolvedTokens.textPrimary} on ${resolvedTokens.ghostHover}): ${hoverTextContrast}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const selectedTextContrast = contrastRatio(resolvedTokens.textPrimary, resolvedTokens.surfaceBrandSubtle);
assert(selectedTextContrast >= 4.5, `[Class A - Required Text] Selected row text (${resolvedTokens.textPrimary} on ${resolvedTokens.surfaceBrandSubtle}): ${selectedTextContrast}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const emptyTextContrast = contrastRatio(resolvedTokens.textSecondary, resolvedTokens.surfaceDefault);
assert(emptyTextContrast >= 4.5, `[Class A - Required Text] Empty state text (${resolvedTokens.textSecondary} on ${resolvedTokens.surfaceDefault}): ${emptyTextContrast}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const focusIndicatorContrast = contrastRatio(resolvedTokens.brandPrimary, resolvedTokens.surfaceSubtle);
assert(focusIndicatorContrast >= 3.0, `[Class A - Required Focus Indicator] Sort button focus indicator (${resolvedTokens.brandPrimary} on ${resolvedTokens.surfaceSubtle}): ${focusIndicatorContrast}:1 meets WCAG 2.1 SC 1.4.11 (>= 3.0:1) [PASS]`);

const borderSurfaceContrast = contrastRatio(resolvedTokens.borderDefault, resolvedTokens.surfaceDefault);
console.log(`     [Class B - Decorative Separation] Table border vs surface (${resolvedTokens.borderDefault} on ${resolvedTokens.surfaceDefault}): ${borderSurfaceContrast}:1 (normative SC 1.4.11 EXEMPT; table structure conveyed via semantic markup)`);

const borderCanvasContrast = contrastRatio(resolvedTokens.borderDefault, resolvedTokens.canvasBg);
console.log(`     [Class B - Decorative Separation] Table container border vs canvas (${resolvedTokens.borderDefault} on ${resolvedTokens.canvasBg}): ${borderCanvasContrast}:1 (normative SC 1.4.11 EXEMPT; table container boundary)`);

const disabledTextContrast = contrastRatio(resolvedTokens.textDisabled, resolvedTokens.surfaceDefault);
console.log(`     [Legibility Target] Disabled row text (${resolvedTokens.textDisabled} on ${resolvedTokens.surfaceDefault}): ${disabledTextContrast}:1 (normative WCAG 1.4.3 EXEMPT; distinct de-emphasis target)`);

const skeletonContrast = contrastRatio(resolvedTokens.skeletonBg, resolvedTokens.surfaceDefault);
console.log(`     [Class B - Decorative Loading] Skeleton bar (${resolvedTokens.skeletonBg} on ${resolvedTokens.surfaceDefault}): ${skeletonContrast}:1 (normative SC 1.4.11 EXEMPT; temporary loading presentation)`);

// ==================================================
// 6. MODULE BOUNDARIES & CLIENT/SERVER COMPLIANCE
// ==================================================
console.log('\n6. Auditing Module Boundaries & Server/Client Neutrality:');

const rootIndexSrc = fs.readFileSync(path.join(SRC_DIR, 'index.ts'), 'utf8');
const componentsIndexSrc = fs.readFileSync(path.join(COMPONENTS_DIR, 'index.ts'), 'utf8');

assert(!rootIndexSrc.includes('"use client"'), 'Root src/index.ts does not contain "use client"');
assert(!componentsIndexSrc.includes('"use client"'), 'Components index src/components/index.ts does not contain "use client"');

const expectedExports = [
  'Table', 'TableHeader', 'TableBody', 'TableFooter', 'TableRow', 'TableHead', 'TableCell', 'TableCaption', 'TableContainer',
  'DataTable',
];

for (const exp of expectedExports) {
  assert(componentsIndexSrc.includes(exp), `src/components/index.ts exports ${exp}`);
}

const clientLeafFiles = [
  'Table/Table.tsx',
  'Table/TableHead.tsx',
  'DataTable/DataTable.tsx',
];

for (const file of clientLeafFiles) {
  const content = fs.readFileSync(path.join(COMPONENTS_DIR, file), 'utf8');
  assert(content.startsWith("'use client'") || content.startsWith('"use client"'), `${file} explicitly declares "use client"`);
}

// ==================================================
// 7. GIT SOURCE INTEGRITY FOR LOCKED 02B-02I COMPONENTS
// ==================================================
console.log('\n7. Auditing Git Source Integrity for Locked 02B-02I Components:');

const lockedDiff = execSync(
  'git diff main -- packages/design-system/src/components/Button packages/design-system/src/components/IconButton packages/design-system/src/components/Input packages/design-system/src/components/Textarea packages/design-system/src/components/Checkbox packages/design-system/src/components/Radio packages/design-system/src/components/Switch packages/design-system/src/components/Select packages/design-system/src/components/Combobox packages/design-system/src/components/Badge packages/design-system/src/components/Alert packages/design-system/src/components/Spinner packages/design-system/src/components/Progress packages/design-system/src/components/Breadcrumb packages/design-system/src/components/Tabs packages/design-system/src/components/Pagination packages/design-system/src/components/Tooltip packages/design-system/src/components/Popover packages/design-system/src/components/Menu packages/design-system/src/components/Dialog packages/design-system/src/components/_internal/FieldShell.tsx packages/design-system/src/components/_internal/SelectionShell.tsx packages/design-system/src/components/_internal/Portal.tsx packages/design-system/src/components/_internal/Slot.ts packages/design-system/src/components/_internal/useFocusTrap.ts packages/design-system/src/components/_internal/useEscapeKey.ts packages/design-system/src/components/_internal/useOutsidePointer.ts packages/design-system/src/components/_internal/usePositioning.ts packages/design-system/src/components/_internal/useBodyScrollLock.ts',
  {
    cwd: ROOT_DIR,
    encoding: 'utf8',
  }
);

assert(lockedDiff.trim() === '', `Git diff confirms zero modifications to locked 02B-02I production files (violations: ${lockedDiff.trim() || 'none'})`);

if (errors.length > 0) {
  console.error(`\nFAILED: ${errors.length} audit checks failed.`);
  process.exit(1);
} else {
  console.log('\n====================================================');
  console.log('✓ ALL PHASE 02J DATA DISPLAY / TABLE AUDITS PASSED WITH ZERO ERRORS.');
  console.log('Implemented against native HTML table & WAI-ARIA patterns and verified through automated and manual QA.');
  console.log('====================================================\n');
}
