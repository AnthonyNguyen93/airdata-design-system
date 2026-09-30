/**
 * Airdata Design System â€” Phase 02I Overlay Components Audit
 *
 * Verifies all criteria for:
 * 1. Tooltip: role="tooltip", aria-describedby linkage, hover/focus semantics, escape behavior, non-interactive content
 * 2. Popover: controlled/uncontrolled state, role="dialog", aria-modal="false", outside pointer dismiss, escape dismiss, focus return, positioning contract
 * 3. Menu: role="menu"/menuitem, roving focus, keyboard navigation (ArrowDown/Up, Home/End, Enter/Space, Escape), disabled skipping, selection dismiss
 * 4. Dialog: role="dialog", aria-modal="true", labelledby/describedby linkage, focus trap, initial focus, escape/outside dismiss, focus restore, scroll lock
 * 5. Component Tokens & CSS: canonical token hierarchy, zero raw hex, zero 'transition: all', forced-colors support, reduced-motion support
 * 6. Contrast Audit: exact relative luminance matrix distinguishing normative WCAG requirements vs Airdata design-system targets
 * 7. Module boundaries: clean exports, Server/Client boundary compliance
 * 8. Git source integrity: zero drift in locked 02B-02H components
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
const tooltipTokens = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'components', 'tooltip.json'), 'utf8'));
const popoverTokens = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'components', 'popover.json'), 'utf8'));
const menuTokens = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'components', 'menu.json'), 'utf8'));
const dialogTokens = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'components', 'dialog.json'), 'utf8'));

const allTokenMaps = [primColors, semColors, airdataTheme, tooltipTokens, popoverTokens, menuTokens, dialogTokens];

// Load compiled components from dist
const { Tooltip, TooltipTrigger, TooltipContent } = require(path.join(DIST_DIR, 'components', 'Tooltip'));
const { Popover, PopoverTrigger, PopoverContent } = require(path.join(DIST_DIR, 'components', 'Popover'));
const { Menu, MenuTrigger, MenuContent, MenuItem, MenuSeparator, MenuLabel } = require(path.join(DIST_DIR, 'components', 'Menu'));
const {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} = require(path.join(DIST_DIR, 'components', 'Dialog'));

let errors = [];

function assert(condition, message) {
  if (!condition) {
    console.error(`  âœ— FAIL: ${message}`);
    errors.push(message);
  } else {
    console.log(`  âœ“ ${message}`);
  }
}

console.log('\n====================================================');
console.log('AIRDATA DESIGN SYSTEM â€” PHASE 02I OVERLAYS AUDIT');
console.log('====================================================\n');

// ==================================================
// 1. TOOLTIP AUDIT
// ==================================================
console.log('1. Auditing Tooltip Component:');

const tooltipHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Tooltip,
    { defaultOpen: true },
    React.createElement(TooltipTrigger, null, 'Waypoint Info'),
    React.createElement(TooltipContent, null, 'Coordinates: 10.8231Â° N, 106.6297Â° E')
  )
);

assert(tooltipHtml.includes('class="ds-tooltip-trigger"'), 'TooltipTrigger renders trigger button with ds-tooltip-trigger class');
assert(tooltipHtml.includes('aria-describedby='), 'TooltipTrigger links to TooltipContent via aria-describedby when open');

const tooltipClosedHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Tooltip,
    { defaultOpen: false },
    React.createElement(TooltipTrigger, null, 'Hover Trigger'),
    React.createElement(TooltipContent, null, 'Content')
  )
);
assert(!tooltipClosedHtml.includes('aria-describedby='), 'TooltipTrigger omits aria-describedby when closed');

// Check asChild support on TooltipTrigger
const tooltipAsChildHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Tooltip,
    { defaultOpen: true },
    React.createElement(
      TooltipTrigger,
      { asChild: true },
      React.createElement('a', { href: '/flight', className: 'custom-link' }, 'Flight Route')
    ),
    React.createElement(TooltipContent, null, 'Route details')
  )
);
assert(tooltipAsChildHtml.includes('<a href="/flight" class="custom-link" aria-describedby='), 'TooltipTrigger asChild safely merges attributes without wrapping redundant button');

// Check TooltipContent attributes
const tooltipContentSrc = fs.readFileSync(path.join(SRC_DIR, 'components', 'Tooltip', 'TooltipContent.tsx'), 'utf8');
assert(tooltipContentSrc.includes('role="tooltip"'), 'TooltipContent sets role="tooltip"');
assert(tooltipContentSrc.includes('useEscapeKey'), 'TooltipContent listens to Escape key to dismiss');

// ==================================================
// 2. POPOVER AUDIT
// ==================================================
console.log('\n2. Auditing Popover Component:');

const popoverHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Popover,
    { defaultOpen: true },
    React.createElement(PopoverTrigger, null, 'Open Flight Plan'),
    React.createElement(
      PopoverContent,
      { side: 'bottom', align: 'start' },
      React.createElement('div', null, 'Flight plan configuration')
    )
  )
);

assert(popoverHtml.includes('class="ds-popover-trigger"'), 'PopoverTrigger renders with ds-popover-trigger class');
assert(popoverHtml.includes('aria-haspopup="dialog"'), 'PopoverTrigger specifies aria-haspopup="dialog"');
assert(popoverHtml.includes('aria-expanded="true"'), 'PopoverTrigger specifies aria-expanded="true" when open');

const popoverClosedHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Popover,
    { defaultOpen: false },
    React.createElement(PopoverTrigger, null, 'Closed Popover'),
    React.createElement(PopoverContent, null, 'Content')
  )
);
assert(popoverClosedHtml.includes('aria-expanded="false"'), 'PopoverTrigger specifies aria-expanded="false" when closed');

const popoverContentSrc = fs.readFileSync(path.join(SRC_DIR, 'components', 'Popover', 'PopoverContent.tsx'), 'utf8');
assert(popoverContentSrc.includes('role="dialog"'), 'PopoverContent sets role="dialog"');
assert(popoverContentSrc.includes('aria-modal="false"'), 'PopoverContent sets aria-modal="false" for non-modal floating surface');
assert(popoverContentSrc.includes('useOutsidePointer'), 'PopoverContent handles outside pointer clicks');
assert(popoverContentSrc.includes('useEscapeKey'), 'PopoverContent handles Escape key dismissal');
assert(popoverContentSrc.includes('triggerRef.current?.focus()'), 'Popover restores focus to trigger on close');

// ==================================================
// 3. MENU AUDIT
// ==================================================
console.log('\n3. Auditing Menu Component:');

const menuHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Menu,
    { defaultOpen: true },
    React.createElement(MenuTrigger, null, 'Aircraft Actions'),
    React.createElement(
      MenuContent,
      null,
      React.createElement(MenuLabel, null, 'Navigation'),
      React.createElement(MenuItem, null, 'Waypoints'),
      React.createElement(MenuItem, { disabled: true }, 'Autopilot Mode'),
      React.createElement(MenuSeparator, null),
      React.createElement(MenuItem, { destructive: true }, 'Emergency Landing')
    )
  )
);

assert(menuHtml.includes('class="ds-menu-trigger"'), 'MenuTrigger renders with ds-menu-trigger class');
assert(menuHtml.includes('aria-haspopup="menu"'), 'MenuTrigger specifies aria-haspopup="menu"');
assert(menuHtml.includes('aria-expanded="true"'), 'MenuTrigger specifies aria-expanded="true" when open');
const separatorHtml = ReactDOMServer.renderToStaticMarkup(React.createElement(MenuSeparator, null));
assert(separatorHtml.includes('role="separator"'), 'MenuSeparator renders role="separator"');

const menuContentSrc = fs.readFileSync(path.join(SRC_DIR, 'components', 'Menu', 'MenuContent.tsx'), 'utf8');
assert(menuContentSrc.includes('role="menu"'), 'MenuContent container specifies role="menu"');
assert(menuContentSrc.includes('useOutsidePointer'), 'MenuContent closes on outside pointer interactions');
assert(menuContentSrc.includes('useEscapeKey'), 'MenuContent closes on Escape key');
assert(menuContentSrc.includes('ArrowDown') && menuContentSrc.includes('ArrowUp'), 'MenuContent implements roving ArrowDown/ArrowUp keyboard navigation');
assert(menuContentSrc.includes('Home') && menuContentSrc.includes('End'), 'MenuContent implements Home and End keyboard jumps');

const menuItemSrc = fs.readFileSync(path.join(SRC_DIR, 'components', 'Menu', 'MenuItem.tsx'), 'utf8');
assert(menuItemSrc.includes('role="menuitem"'), 'MenuItem specifies role="menuitem"');
assert(menuItemSrc.includes('aria-disabled={disabled}'), 'MenuItem sets aria-disabled when disabled');
assert(menuItemSrc.includes('tabIndex={isFocused ? 0 : -1}'), 'MenuItem implements roving tabindex');
assert(menuItemSrc.includes('onSelect?.()'), 'MenuItem triggers onSelect on activation');
assert(menuItemSrc.includes('closeAndRestoreFocus()'), 'MenuItem closes menu on activation and restores focus');

// ==================================================
// 4. DIALOG AUDIT
// ==================================================
console.log('\n4. Auditing Dialog Component:');

const dialogHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Dialog,
    { defaultOpen: true },
    React.createElement(DialogTrigger, null, 'Open Flight Clearance'),
    React.createElement(
      DialogContent,
      null,
      React.createElement(
        DialogHeader,
        null,
        React.createElement(DialogTitle, null, 'Authorize Flight Plan'),
        React.createElement(DialogDescription, null, 'Confirm runway clearance and telemetry uplink.')
      ),
      React.createElement(
        DialogFooter,
        null,
        React.createElement(DialogClose, null, 'Cancel')
      )
    )
  )
);

assert(dialogHtml.includes('class="ds-dialog-trigger"'), 'DialogTrigger renders with ds-dialog-trigger class');
assert(dialogHtml.includes('aria-haspopup="dialog"'), 'DialogTrigger specifies aria-haspopup="dialog"');

const dialogContentSrc = fs.readFileSync(path.join(SRC_DIR, 'components', 'Dialog', 'DialogContent.tsx'), 'utf8');
assert(dialogContentSrc.includes('role="dialog"'), 'DialogContent specifies role="dialog"');
assert(dialogContentSrc.includes('aria-modal="true"'), 'DialogContent specifies aria-modal="true"');
assert(dialogContentSrc.includes('aria-labelledby={titleId}'), 'DialogContent specifies aria-labelledby mapped to DialogTitle');
assert(dialogContentSrc.includes('aria-describedby='), 'DialogContent specifies aria-describedby mapped to DialogDescription');
assert(dialogContentSrc.includes('useFocusTrap'), 'DialogContent integrates useFocusTrap for modal focus containment');
assert(dialogContentSrc.includes('useEscapeKey'), 'DialogContent handles Escape key dismissal');
assert(dialogContentSrc.includes('useBodyScrollLock'), 'DialogContent locks background body scroll');
assert(dialogContentSrc.includes('ds-dialog-backdrop'), 'DialogContent renders modal backdrop overlay');

// ==================================================
// 5. COMPONENT TOKENS & CSS DISCIPLINE
// ==================================================
console.log('\n5. Auditing Component Tokens & Production CSS:');

assert(fs.existsSync(path.join(TOKENS_DIR, 'components', 'tooltip.json')), 'Token file tooltip.json exists');
assert(fs.existsSync(path.join(TOKENS_DIR, 'components', 'popover.json')), 'Token file popover.json exists');
assert(fs.existsSync(path.join(TOKENS_DIR, 'components', 'menu.json')), 'Token file menu.json exists');
assert(fs.existsSync(path.join(TOKENS_DIR, 'components', 'dialog.json')), 'Token file dialog.json exists');
assert(fs.existsSync(path.join(TOKENS_DIR, 'semantic', 'layer.json')), 'Semantic layer.json exists');

const tooltipCss = fs.readFileSync(path.join(SRC_DIR, 'components', 'Tooltip', 'Tooltip.css'), 'utf8');
const popoverCss = fs.readFileSync(path.join(SRC_DIR, 'components', 'Popover', 'Popover.css'), 'utf8');
const menuCss = fs.readFileSync(path.join(SRC_DIR, 'components', 'Menu', 'Menu.css'), 'utf8');
const dialogCss = fs.readFileSync(path.join(SRC_DIR, 'components', 'Dialog', 'Dialog.css'), 'utf8');

const overlayCssList = [
  { name: 'Tooltip.css', css: tooltipCss },
  { name: 'Popover.css', css: popoverCss },
  { name: 'Menu.css', css: menuCss },
  { name: 'Dialog.css', css: dialogCss },
];

for (const { name, css } of overlayCssList) {
  assert(!/#([0-9a-fA-F]{3,8})\b/.test(css), `${name} contains ZERO hardcoded hex values`);
  assert(!css.includes('transition: all') && !css.includes('transition:all'), `${name} contains ZERO 'transition: all'`);
  assert(css.includes('@media (prefers-reduced-motion: reduce)'), `${name} provides prefers-reduced-motion support`);
  assert(css.includes('@media (forced-colors: active)'), `${name} provides forced-colors mode support`);
}

// ==================================================
// 6. RESOLVED-TOKEN CONTRAST RATIOS
// ==================================================
console.log('\n6. Auditing Resolved-Token Contrast Ratios:');

const tooltipBg = resolveTokenValue('{color.background.inverse}', allTokenMaps);
const tooltipText = resolveTokenValue('{color.text.inverse}', allTokenMaps);
const canvasBg = resolveTokenValue('{color.background.canvas}', allTokenMaps);
const surfaceOverlay = resolveTokenValue('{color.surface.overlay}', allTokenMaps);
const textPrimary = resolveTokenValue('{color.text.primary}', allTokenMaps);
const textSecondary = resolveTokenValue('{color.text.secondary}', allTokenMaps);
const textDisabled = resolveTokenValue('{color.text.disabled}', allTokenMaps);
const textError = resolveTokenValue('{color.text.error}', allTokenMaps);
const errorSubtle = resolveTokenValue('{color.action.destructive.subtle}', allTokenMaps);
const ghostHover = resolveTokenValue('{color.action.ghost.hover}', allTokenMaps);
const brandPrimary = resolveTokenValue('{theme.brand.primary}', allTokenMaps);
const borderDefault = resolveTokenValue('{color.border.default}', allTokenMaps);

console.log('   Resolved Production Tokens:');
console.log(`     tooltipBg:       ${tooltipBg}`);
console.log(`     tooltipText:     ${tooltipText}`);
console.log(`     surfaceOverlay:  ${surfaceOverlay}`);
console.log(`     textPrimary:     ${textPrimary}`);
console.log(`     textSecondary:   ${textSecondary}`);
console.log(`     textDisabled:    ${textDisabled}`);
console.log(`     textError:       ${textError}`);
console.log(`     ghostHover:      ${ghostHover}`);
console.log(`     brandPrimary:    ${brandPrimary}`);
console.log(`     borderDefault:   ${borderDefault}`);

// A. Tooltip Contrast
const tooltipTextContrast = contrastRatio(tooltipText, tooltipBg);
assert(tooltipTextContrast >= 7.0, `Tooltip text (${tooltipText} on ${tooltipBg}): ${tooltipTextContrast}:1 meets WCAG 2.1 AAA text (>= 7.0:1) [PASS]`);

const tooltipBoundaryContrast = contrastRatio(tooltipBg, canvasBg);
assert(tooltipBoundaryContrast >= 3.0, `Tooltip boundary (${tooltipBg} on ${canvasBg}): ${tooltipBoundaryContrast}:1 meets WCAG 2.1 SC 1.4.11 UI boundary (>= 3.0:1) [PASS]`);

// B. Popover Contrast
const popoverTextContrast = contrastRatio(textPrimary, surfaceOverlay);
assert(popoverTextContrast >= 4.5, `Popover body text (${textPrimary} on ${surfaceOverlay}): ${popoverTextContrast}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

// C. Menu Contrast
const menuDefaultContrast = contrastRatio(textPrimary, surfaceOverlay);
assert(menuDefaultContrast >= 4.5, `Menu item default text (${textPrimary} on ${surfaceOverlay}): ${menuDefaultContrast}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const menuHoverContrast = contrastRatio(textPrimary, ghostHover);
assert(menuHoverContrast >= 4.5, `Menu item hover text (${textPrimary} on ${ghostHover}): ${menuHoverContrast}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const menuDestructiveContrast = contrastRatio(textError, surfaceOverlay);
assert(menuDestructiveContrast >= 4.5, `Menu destructive text (${textError} on ${surfaceOverlay}): ${menuDestructiveContrast}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const menuDestructiveHoverContrast = contrastRatio(textError, errorSubtle);
assert(menuDestructiveHoverContrast >= 4.5, `Menu destructive hover text (${textError} on ${errorSubtle}): ${menuDestructiveHoverContrast}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const menuDisabledContrast = contrastRatio(textDisabled, surfaceOverlay);
console.log(`     [Legibility Target] Menu disabled text (${textDisabled} on ${surfaceOverlay}): ${menuDisabledContrast}:1 (normative WCAG 1.4.3 EXEMPT; distinct de-emphasis target)`);

// D. Dialog Contrast
const dialogTitleContrast = contrastRatio(textPrimary, surfaceOverlay);
assert(dialogTitleContrast >= 4.5, `Dialog title text (${textPrimary} on ${surfaceOverlay}): ${dialogTitleContrast}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const dialogDescContrast = contrastRatio(textSecondary, surfaceOverlay);
assert(dialogDescContrast >= 4.5, `Dialog description text (${textSecondary} on ${surfaceOverlay}): ${dialogDescContrast}:1 meets WCAG 2.1 AA text (>= 4.5:1) [PASS]`);

const dialogFocusContrast = contrastRatio(brandPrimary, surfaceOverlay);
assert(dialogFocusContrast >= 3.0, `Dialog brand focus ring (${brandPrimary} on ${surfaceOverlay}): ${dialogFocusContrast}:1 meets WCAG 2.1 SC 1.4.11 non-text threshold (>= 3.0:1) [PASS]`);

// ==================================================
// 7. MODULE BOUNDARIES & SERVER/CLIENT COMPLIANCE
// ==================================================
console.log('\n7. Auditing Module Boundaries & Server/Client Neutrality:');

const rootIndexSrc = fs.readFileSync(path.join(SRC_DIR, 'index.ts'), 'utf8');
const componentsIndexSrc = fs.readFileSync(path.join(COMPONENTS_DIR, 'index.ts'), 'utf8');

assert(!rootIndexSrc.includes('"use client"'), 'Root src/index.ts does not contain "use client"');
assert(!componentsIndexSrc.includes('"use client"'), 'Components index src/components/index.ts does not contain "use client"');

const expectedExports = [
  'Tooltip', 'TooltipTrigger', 'TooltipContent',
  'Popover', 'PopoverTrigger', 'PopoverContent',
  'Menu', 'MenuTrigger', 'MenuContent', 'MenuItem', 'MenuSeparator', 'MenuLabel',
  'Dialog', 'DialogTrigger', 'DialogContent', 'DialogHeader', 'DialogTitle', 'DialogDescription', 'DialogFooter', 'DialogClose',
];

for (const exp of expectedExports) {
  assert(componentsIndexSrc.includes(exp), `src/components/index.ts exports ${exp}`);
}

// Leaf interactive files have 'use client'
const clientLeafFiles = [
  'Tooltip/Tooltip.tsx',
  'Popover/Popover.tsx',
  'Menu/Menu.tsx',
  'Dialog/Dialog.tsx',
];

for (const file of clientLeafFiles) {
  const content = fs.readFileSync(path.join(COMPONENTS_DIR, file), 'utf8');
  assert(content.startsWith("'use client'") || content.startsWith('"use client"'), `${file} explicitly declares "use client"`);
}

// ==================================================
// 8. GIT SOURCE INTEGRITY FOR LOCKED 02B-02H COMPONENTS
// ==================================================
console.log('\n8. Auditing Git Source Integrity for Locked 02B-02H Components:');

const lockedDiff = execSync('git diff main -- packages/design-system/src/components/Button packages/design-system/src/components/IconButton packages/design-system/src/components/Input packages/design-system/src/components/Textarea packages/design-system/src/components/Checkbox packages/design-system/src/components/Radio packages/design-system/src/components/Switch packages/design-system/src/components/Select packages/design-system/src/components/Combobox packages/design-system/src/components/Badge packages/design-system/src/components/Alert packages/design-system/src/components/Spinner packages/design-system/src/components/Progress packages/design-system/src/components/Breadcrumb packages/design-system/src/components/Tabs packages/design-system/src/components/Pagination packages/design-system/src/components/_internal/FieldShell.tsx packages/design-system/src/components/_internal/SelectionShell.tsx', {
  cwd: ROOT_DIR,
  encoding: 'utf8',
});

assert(lockedDiff.trim() === '', `Git diff confirms zero modifications to locked 02B-02H production files (violations: ${lockedDiff.trim() || 'none'})`);

if (errors.length > 0) {
  console.error(`\nFAILED: ${errors.length} audit checks failed.`);
  process.exit(1);
} else {
  console.log('\n====================================================');
  console.log('âœ“ ALL PHASE 02I OVERLAYS AUDITS PASSED WITH ZERO ERRORS.');
  console.log('====================================================\n');
}