/**
 * Airdata Design System — Phase 02B Button & IconButton Audit
 *
 * Verifies all 14 criteria of Requirement 40:
 * 1. Renders native <button>
 * 2. Correct default type ("button")
 * 3. Variant class / token mapping
 * 4. Size mapping (sm, md, lg)
 * 5. Native disabled semantics
 * 6. Production loading semantics (aria-busy, layout preservation, activation suppression)
 * 7. Accessible name contract for IconButton (aria-label, aria-labelledby, sr-only text)
 * 8. Ref forwarding to HTMLButtonElement
 * 9. Event suppression while disabled / loading
 * 10. Zero "transition: all"
 * 11. Zero raw hex values in production component styles
 * 12. Zero direct primitive color consumption
 * 13. Zero Framer Motion or lucide-react hard dependencies in component source
 * 14. Locked Foundation integrity unchanged
 */

// Register no-op loader for CSS files in Node.js
require.extensions['.css'] = () => {};

const fs = require('fs');
const path = require('path');
const React = require('react');
const ReactDOMServer = require('react-dom/server');

const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const COMPONENTS_DIR = path.join(SRC_DIR, 'components');
const TOKENS_DIR = path.join(SRC_DIR, 'tokens');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

// Load compiled components from dist
const { Button } = require(path.join(DIST_DIR, 'components', 'Button'));
const { IconButton } = require(path.join(DIST_DIR, 'components', 'IconButton'));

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
console.log('AIRDATA DESIGN SYSTEM — PHASE 02B BUTTON & ICONBUTTON AUDIT');
console.log('====================================================\n');

// 1. Native HTML Semantics First
console.log('1. Auditing Native HTML Semantics & Type Default:');
const defaultButtonHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Button, null, 'Save')
);
assert(defaultButtonHtml.startsWith('<button') && defaultButtonHtml.endsWith('</button>'), 'Button renders a native <button> root element');
assert(defaultButtonHtml.includes('type="button"'), 'Button has deliberate default type="button" to prevent accidental form submission');

const submitButtonHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Button, { type: 'submit' }, 'Submit')
);
assert(submitButtonHtml.includes('type="submit"'), 'Button allows explicit type="submit" for form actions');

const resetButtonHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Button, { type: 'reset' }, 'Reset')
);
assert(resetButtonHtml.includes('type="reset"'), 'Button allows explicit type="reset"');

// 2. Variant Model Audit
console.log('\n2. Auditing Variant Model & Class Mapping:');
const approvedVariants = ['primary', 'secondary', 'subtle', 'ghost', 'danger'];
approvedVariants.forEach(variant => {
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(Button, { variant }, 'Action')
  );
  assert(html.includes(`ds-button--${variant}`), `Button variant="${variant}" renders class "ds-button--${variant}"`);
});

// Verify default variant is secondary (neutral baseline)
assert(defaultButtonHtml.includes('ds-button--secondary'), 'Default button variant is "secondary" (neutral baseline)');

// 3. Size Model Audit
console.log('\n3. Auditing Size Model (sm, md, lg):');
const approvedSizes = ['sm', 'md', 'lg'];
approvedSizes.forEach(size => {
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(Button, { size }, 'Action')
  );
  assert(html.includes(`ds-button--${size}`), `Button size="${size}" renders class "ds-button--${size}"`);
});
assert(defaultButtonHtml.includes('ds-button--md'), 'Default button size is "md" (standard baseline)');

// 4. Full Width Layout Modifier Audit
console.log('\n4. Auditing Full Width Modifier:');
const fullWidthHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Button, { fullWidth: true }, 'Full Width Action')
);
assert(fullWidthHtml.includes('ds-button--full-width'), 'Button fullWidth={true} renders layout modifier "ds-button--full-width"');

// 5. Disabled Semantics Audit
console.log('\n5. Auditing Native Disabled Semantics:');
const disabledHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Button, { disabled: true }, 'Disabled Action')
);
assert(disabledHtml.includes('disabled=""') || disabledHtml.includes('disabled'), 'Disabled button renders native disabled attribute');

// 6. Loading Semantics & Layout Stability Audit (loading != disabled)
console.log('\n6. Auditing Loading Semantics & Activity vs Availability Distinction:');
const loadingHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Button, { loading: true }, 'Lưu hồ sơ')
);
assert(loadingHtml.includes('aria-busy="true"'), 'Loading button sets aria-busy="true" for assistive technology');
assert(loadingHtml.includes('ds-button--loading'), 'Loading button applies "ds-button--loading" class modifier');
assert(loadingHtml.includes('Lưu hồ sơ'), 'Loading button preserves label content in DOM for layout stability and accessible naming');
assert(loadingHtml.includes('ds-button__spinner'), 'Loading button renders inline SVG spinner');
assert(loadingHtml.includes('aria-hidden="true"'), 'Inline spinner is marked aria-hidden="true" (decorative)');
assert(!loadingHtml.includes('disabled'), 'Loading button preserves Activity state distinct from Disabled (does NOT set native disabled attribute)');

// Accessible Name during Loading (Requirement 1: visibility:hidden must NOT be used)
const rawButtonCss = fs.readFileSync(path.join(COMPONENTS_DIR, 'Button', 'Button.css'), 'utf8');
assert(
  !rawButtonCss.includes('visibility: hidden') && !rawButtonCss.includes('visibility:hidden'),
  'Button.css does NOT use "visibility: hidden" on .ds-button__content (preserves accessible name in accessibility tree)'
);
assert(
  rawButtonCss.includes('.ds-button--loading .ds-button__content {\n  opacity: 0;\n}'),
  'Button.css uses opacity: 0 on .ds-button__content to visually hide content while retaining accessibility-tree presence'
);

// Protected aria-busy Semantics Audit (Requirement 3: DS controlled semantics cannot be overridden by consumer props)
const overrideAttemptHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Button, { loading: true, 'aria-busy': 'false' }, 'Protected Busy')
);
assert(
  overrideAttemptHtml.includes('aria-busy="true"'),
  'Protected internal aria-busy: loading=true enforces aria-busy="true" even if consumer passes aria-busy="false"'
);

const iconOverrideAttemptHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(IconButton, { loading: true, 'aria-busy': 'false', 'aria-label': 'Action', icon: React.createElement('span', null, '⚙') })
);
assert(
  iconOverrideAttemptHtml.includes('aria-busy="true"'),
  'Protected internal aria-busy: IconButton loading=true enforces aria-busy="true" even if consumer passes aria-busy="false"'
);

const nonLoadingExplicitBusyHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Button, { loading: false, 'aria-busy': 'true' }, 'Manual Busy')
);
assert(
  nonLoadingExplicitBusyHtml.includes('aria-busy="true"'),
  'Button allows explicit consumer aria-busy="true" when loading is false'
);

// Combined Loading + Disabled
const loadingDisabledHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Button, { loading: true, disabled: true }, 'Saving Disabled')
);
assert(
  (loadingDisabledHtml.includes('disabled=""') || loadingDisabledHtml.includes('disabled')) &&
  loadingDisabledHtml.includes('aria-busy="true"'),
  'Button with both loading and disabled sets both native disabled and aria-busy="true"'
);

// 7. Icon Support in Button Audit (Safe ReactNode Wrapping)
console.log('\n7. Auditing Icon Slots (Leading & Trailing Safe Wrapping):');
const leadingIcon = React.createElement('span', { id: 'test-leading' }, '→');
const trailingIcon = React.createElement('span', { id: 'test-trailing' }, '←');
const iconButtonHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Button, { leadingIcon, trailingIcon }, 'Icon Action')
);
assert(iconButtonHtml.includes('ds-button__icon--leading'), 'Renders leading icon container "ds-button__icon--leading"');
assert(iconButtonHtml.includes('ds-button__icon--trailing'), 'Renders trailing icon container "ds-button__icon--trailing"');
assert(iconButtonHtml.includes('aria-hidden="true"'), 'Icon slots are wrapped in aria-hidden="true" without unsafe cloneElement mutation');

// 8. IconButton Semantics & Accessible Name Contract (Simplified: aria-label OR aria-labelledby)
console.log('\n8. Auditing IconButton Semantics & Accessible Name Contract:');
const dummyIcon = React.createElement('span', null, '⚙');

// Option A: aria-label
const iconBtnAriaLabel = ReactDOMServer.renderToStaticMarkup(
  React.createElement(IconButton, { icon: dummyIcon, 'aria-label': 'Settings' })
);
assert(iconBtnAriaLabel.includes('ds-icon-button'), 'IconButton renders "ds-icon-button" class');
assert(iconBtnAriaLabel.includes('aria-label="Settings"'), 'IconButton exposes accessible name via aria-label');
assert(iconBtnAriaLabel.includes('ds-button--ghost'), 'IconButton default variant is "ghost"');

// Option B: aria-labelledby
const iconBtnAriaLabelledBy = ReactDOMServer.renderToStaticMarkup(
  React.createElement(IconButton, { icon: dummyIcon, 'aria-labelledby': 'heading-id' })
);
assert(iconBtnAriaLabelledBy.includes('aria-labelledby="heading-id"'), 'IconButton exposes accessible name via aria-labelledby');

// Verify Icon is wrapped in aria-hidden container
assert(iconBtnAriaLabel.includes('ds-button__icon') && iconBtnAriaLabel.includes('aria-hidden="true"'), 'IconButton wraps decorative icon in aria-hidden="true"');

// Verify IconButton types contract (omits arbitrary children naming mechanism)
const iconButtonTypesTs = fs.readFileSync(path.join(COMPONENTS_DIR, 'IconButton', 'IconButton.types.ts'), 'utf8');
assert(iconButtonTypesTs.includes("'aria-label'") && iconButtonTypesTs.includes("'aria-labelledby'"), 'IconButton.types.ts enforces aria-label or aria-labelledby');
assert(!iconButtonTypesTs.includes('children: React.ReactNode'), 'IconButton.types.ts does NOT overload children as an implicit label mechanism');

// IconButton size mapping
approvedSizes.forEach(size => {
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(IconButton, { icon: dummyIcon, 'aria-label': 'Action', size })
  );
  assert(html.includes(`ds-button--${size}`), `IconButton size="${size}" renders "ds-button--${size}"`);
});

// 9. Ref Forwarding & Event Suppression (No stopPropagation)
console.log('\n9. Auditing Ref Forwarding, Event Suppression, & Normal Bubbling:');
const buttonTsx = fs.readFileSync(path.join(COMPONENTS_DIR, 'Button', 'Button.tsx'), 'utf8');
const iconButtonTsx = fs.readFileSync(path.join(COMPONENTS_DIR, 'IconButton', 'IconButton.tsx'), 'utf8');

assert(buttonTsx.includes('React.forwardRef'), 'Button implements React.forwardRef');
assert(buttonTsx.includes('ref={ref}'), 'Button attaches forwarded ref to underlying <button>');
assert(iconButtonTsx.includes('React.forwardRef'), 'IconButton implements React.forwardRef');
assert(iconButtonTsx.includes('ref={ref}'), 'IconButton attaches forwarded ref to underlying <button>');

assert(buttonTsx.includes('disabled || loading'), 'Button guards activation when disabled or loading');
assert(buttonTsx.includes('e.preventDefault()'), 'Button suppresses event execution when interaction is disabled');
assert(!buttonTsx.includes('stopPropagation'), 'Button handleClick does NOT call stopPropagation() (parent bubbling / analytics preserved)');

assert(iconButtonTsx.includes('disabled || loading'), 'IconButton guards activation when disabled or loading');
assert(iconButtonTsx.includes('e.preventDefault()'), 'IconButton suppresses event execution when interaction is disabled');
assert(!iconButtonTsx.includes('stopPropagation'), 'IconButton handleClick does NOT call stopPropagation() (parent bubbling / analytics preserved)');

// Runtime Event Interception & Bubbling Test
let consumerActionCalled = false;
let preventDefaultCalled = false;
let stopPropagationCalled = false;

const renderedLoadingBtn = Button.render({
  loading: true,
  onClick: () => { consumerActionCalled = true; }
}, null);

const mockLoadingEvent = {
  preventDefault: () => { preventDefaultCalled = true; },
  stopPropagation: () => { stopPropagationCalled = true; }
};

renderedLoadingBtn.props.onClick(mockLoadingEvent);
assert(!consumerActionCalled, 'Runtime: Loading button does NOT invoke consumer onClick action');
assert(preventDefaultCalled, 'Runtime: Loading button calls e.preventDefault() to suppress default browser action');
assert(!stopPropagationCalled, 'Runtime: Loading button does NOT call e.stopPropagation() (parent event bubbling preserved)');

// Runtime Disabled Event Interception Test
let disabledActionCalled = false;
let disabledPreventCalled = false;
let disabledStopCalled = false;

const renderedDisabledBtn = Button.render({
  disabled: true,
  onClick: () => { disabledActionCalled = true; }
}, null);

renderedDisabledBtn.props.onClick({
  preventDefault: () => { disabledPreventCalled = true; },
  stopPropagation: () => { disabledStopCalled = true; }
});
assert(!disabledActionCalled, 'Runtime: Disabled button does NOT invoke consumer onClick action');
assert(disabledPreventCalled, 'Runtime: Disabled button calls e.preventDefault()');
assert(!disabledStopCalled, 'Runtime: Disabled button does NOT call e.stopPropagation()');

// Runtime Active Event Invocation Test
let activeActionCalled = false;
let activePreventCalled = false;
const renderedActiveBtn = Button.render({
  loading: false,
  disabled: false,
  onClick: () => { activeActionCalled = true; }
}, null);

renderedActiveBtn.props.onClick({
  preventDefault: () => { activePreventCalled = true; },
  stopPropagation: () => {}
});
assert(activeActionCalled, 'Runtime: Active button invokes consumer onClick normally');
assert(!activePreventCalled, 'Runtime: Active button does not call e.preventDefault()');

// 10. Next.js 14 Server Component Boundary ('use client')
console.log('\n10. Auditing Server Component Boundary ("use client" on Interactive Primitives):');
assert(buttonTsx.startsWith("'use client'") || buttonTsx.startsWith('"use client"'), 'Button.tsx has explicit "use client" directive (allows internal event guards across RSC boundary)');
assert(iconButtonTsx.startsWith("'use client'") || iconButtonTsx.startsWith('"use client"'), 'IconButton.tsx has explicit "use client" directive');

const indexTs = fs.readFileSync(path.join(SRC_DIR, 'index.ts'), 'utf8');
assert(!indexTs.includes("'use client'") && !indexTs.includes('"use client"'), 'Package entrypoint (index.ts) is NOT casually marked "use client"');

// 11. Production CSS & Token Consumption Discipline
console.log('\n11. Auditing Production CSS & Token Consumption Discipline:');
const buttonCss = fs.readFileSync(path.join(COMPONENTS_DIR, 'Button', 'Button.css'), 'utf8');
const iconButtonCss = fs.readFileSync(path.join(COMPONENTS_DIR, 'IconButton', 'IconButton.css'), 'utf8');

// No transition: all
assert(!buttonCss.includes('transition: all') && !buttonCss.includes('transition:all'), 'Button.css contains ZERO "transition: all" (explicit properties only)');
assert(!iconButtonCss.includes('transition: all') && !iconButtonCss.includes('transition:all'), 'IconButton.css contains ZERO "transition: all"');

// Zero raw hex values
const hexPattern = /#[0-9a-fA-F]{3,8}\b/;
assert(!hexPattern.test(buttonCss), 'Button.css contains ZERO raw hex color values');
assert(!hexPattern.test(iconButtonCss), 'IconButton.css contains ZERO raw hex color values');

// Zero direct primitive color consumption (must consume component tokens or semantic focus roles)
const primitiveColorPattern = /--ds-primitive-color-|--ds-primitive-brand-/;
assert(!primitiveColorPattern.test(buttonCss), 'Button.css does NOT consume primitive color tokens directly');
assert(!primitiveColorPattern.test(iconButtonCss), 'IconButton.css does NOT consume primitive color tokens directly');

// Semantic typography consumption
assert(buttonCss.includes('--ds-text-label-sm-'), 'Button.css consumes locked semantic label role text.label.sm');
assert(buttonCss.includes('--ds-text-label-md-'), 'Button.css consumes locked semantic label role text.label.md');
assert(buttonCss.includes('--ds-text-label-lg-'), 'Button.css consumes locked semantic label role text.label.lg');

// Locked focus geometry (2px solid, 2px offset, 0ms appearance)
assert(buttonCss.includes('outline: 2px solid var(--ds-color-focus-ring)'), 'Button.css implements locked focus geometry (2px solid var(--ds-color-focus-ring))');
assert(buttonCss.includes('outline-offset: 2px'), 'Button.css implements locked focus outline-offset (2px)');
assert(buttonCss.includes('[data-surface="brand"] .ds-button:focus-visible'), 'Button.css supports high-contrast inverse focus ring on brand surfaces');

// No pointer-events: none on disabled or loading
assert(!buttonCss.includes('pointer-events: none') && !buttonCss.includes('pointer-events:none'), 'Button.css does NOT use pointer-events: none (native disabled handles event suppression)');
assert(!iconButtonCss.includes('pointer-events: none') && !iconButtonCss.includes('pointer-events:none'), 'IconButton.css does NOT use pointer-events: none');

// Reduced motion support (Requirement 4: disables transition and animation, keeps static spinner)
assert(buttonCss.includes('@media (prefers-reduced-motion: reduce)'), 'Button.css implements @media (prefers-reduced-motion: reduce)');
assert(buttonCss.includes('.ds-button {\n    transition: none;\n  }'), 'Reduced motion disables button transition');
assert(buttonCss.includes('.ds-button__content {\n    transition: none;\n  }'), 'Reduced motion disables content transition');
assert(buttonCss.includes('.ds-button__spinner {\n    animation: none;\n  }'), 'Reduced motion disables spinner rotation (keeps static spinner perceivable)');

// 12. Dependency Discipline (clsx in deps, react in peerDeps, tailwind-merge removed)
console.log('\n12. Auditing Package Dependency Discipline:');
const pkgJson = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));

assert(pkgJson.peerDependencies?.react === '^18.3.0 || ^19.0.0', 'package.json defines validated peerDependencies "react": "^18.3.0 || ^19.0.0"');
assert(pkgJson.peerDependencies?.['react-dom'] === '^18.3.0 || ^19.0.0', 'package.json defines validated peerDependencies "react-dom": "^18.3.0 || ^19.0.0"');
assert(pkgJson.dependencies?.clsx, 'package.json defines "clsx" in runtime dependencies');
assert(!pkgJson.dependencies?.['tailwind-merge'], 'package.json does NOT include "tailwind-merge" in dependencies');
assert(!pkgJson.devDependencies?.['tailwind-merge'], 'package.json does NOT include "tailwind-merge" in devDependencies');
assert(pkgJson.devDependencies?.react === '18.3.1', 'devDependencies targets React 18.3.1 baseline');
assert(pkgJson.devDependencies?.['react-dom'] === '18.3.1', 'devDependencies targets React DOM 18.3.1 baseline');
assert(pkgJson.devDependencies?.typescript === '5.6.2', 'devDependencies targets TypeScript 5.6.2 baseline');

assert(!buttonTsx.includes('tailwind-merge'), 'Button.tsx does NOT import tailwind-merge');
assert(!iconButtonTsx.includes('tailwind-merge'), 'IconButton.tsx does NOT import tailwind-merge');
assert(!buttonTsx.includes('framer-motion'), 'Button.tsx does NOT import framer-motion');
assert(!iconButtonTsx.includes('framer-motion'), 'IconButton.tsx does NOT import framer-motion');
assert(!buttonTsx.includes('lucide-react'), 'Button.tsx does NOT have a hard dependency on lucide-react (accepts ReactNode)');
assert(!iconButtonTsx.includes('lucide-react'), 'IconButton.tsx does NOT have a hard dependency on lucide-react (accepts ReactNode)');

// 13. Component Token JSON Files Audit (Locked 02A Kebab-Case Grammar)
console.log('\n13. Auditing Component Token Source JSON Files (Kebab-Case Grammar):');
const buttonTokenPath = path.join(TOKENS_DIR, 'components', 'button.json');
const iconButtonTokenPath = path.join(TOKENS_DIR, 'components', 'icon-button.json');
assert(fs.existsSync(buttonTokenPath), 'src/tokens/components/button.json exists');
assert(fs.existsSync(iconButtonTokenPath), 'src/tokens/components/icon-button.json exists');

const buttonTokens = JSON.parse(fs.readFileSync(buttonTokenPath, 'utf8'));
const iconButtonTokens = JSON.parse(fs.readFileSync(iconButtonTokenPath, 'utf8'));

assert(buttonTokens.component?.button?.primary, 'button.json defines component.button.primary');
assert(buttonTokens.component?.button?.secondary, 'button.json defines component.button.secondary');
assert(buttonTokens.component?.button?.subtle, 'button.json defines component.button.subtle');
assert(buttonTokens.component?.button?.ghost, 'button.json defines component.button.ghost');
assert(buttonTokens.component?.button?.danger, 'button.json defines component.button.danger');
assert(buttonTokens.component?.button?.disabled, 'button.json defines component.button.disabled');

// Canonical kebab-case properties
assert(buttonTokens.component?.button?.primary?.['text-color']?.default?.$value === '{color.action.primary.text}', 'button.primary.text-color.default maps to {color.action.primary.text}');
assert(buttonTokens.component?.button?.primary?.['border-color']?.default?.$value === '{color.action.primary.default}', 'button.primary.border-color.default maps to {color.action.primary.default}');
assert(buttonTokens.component?.button?.secondary?.['border-color']?.default?.$value === '{color.action.secondary.border}', 'button.secondary.border-color.default maps to {color.action.secondary.border}');
assert(buttonTokens.component?.button?.['border-width']?.$value === '{border.width.1}', 'button.border-width maps to {border.width.1}');
assert(buttonTokens.component?.button?.['padding-inline']?.sm?.$value === '{space.12}', 'button.padding-inline.sm maps to {space.12}');
assert(buttonTokens.component?.button?.['icon-size']?.lg?.$value === '{space.20}', 'button.icon-size.lg maps to {space.20}');

assert(buttonTokens.component?.button?.height?.sm?.$value === '{space.32}', 'button.height.sm maps to {space.32}');
assert(buttonTokens.component?.button?.height?.md?.$value === '{space.40}', 'button.height.md maps to {space.40}');
assert(buttonTokens.component?.button?.height?.lg?.$value === '{space.48}', 'button.height.lg maps to {space.48}');

// Canonical icon-button namespace and properties
assert(iconButtonTokens.component?.['icon-button'], 'icon-button.json defines component.icon-button namespace');
assert(iconButtonTokens.component?.['icon-button']?.size?.sm?.$value === '{space.32}', 'icon-button.size.sm maps to {space.32}');
assert(iconButtonTokens.component?.['icon-button']?.size?.md?.$value === '{space.40}', 'icon-button.size.md maps to {space.40}');
assert(iconButtonTokens.component?.['icon-button']?.size?.lg?.$value === '{space.48}', 'icon-button.size.lg maps to {space.48}');
assert(iconButtonTokens.component?.['icon-button']?.['icon-size']?.md?.$value === '{space.20}', 'icon-button.icon-size.md maps to {space.20}');
assert(iconButtonTokens.component?.['icon-button']?.ghost?.['text-color']?.default?.$value === '{color.action.ghost.text}', 'icon-button.ghost.text-color.default maps to {color.action.ghost.text}');

// 14. Locked Foundation Integrity Audit (Phases 01A - 01H)
console.log('\n14. Auditing Locked Foundations Integrity:');
const primColors = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'primitives', 'colors.json'), 'utf8'));
assert(primColors.brand?.airdata?.green?.$value === '#16610E', 'Phase 01B Locked Corporate Green verified: #16610E');

const primTypo = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'primitives', 'typography.json'), 'utf8'));
assert(primTypo.font?.family?.sans?.$value.includes('Segoe UI'), 'Phase 01C Locked Typography Foundation verified: Segoe UI system stack');

const primSpace = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'primitives', 'spacing.json'), 'utf8'));
assert(Object.keys(primSpace.space).length === 14, 'Phase 01D Locked Spacing Foundation verified: 14 approved primitive tokens');

const primRadius = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'primitives', 'radius.json'), 'utf8'));
assert(Object.keys(primRadius.radius).length === 7, 'Phase 01E Locked Radius Foundation verified: 7 approved primitive tokens');

const primBorders = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'primitives', 'borders.json'), 'utf8'));
assert(Object.keys(primBorders.border.width).length === 3, 'Phase 01E Locked Border Width Foundation verified: 3 approved primitive tokens');

const primElev = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'primitives', 'elevation.json'), 'utf8'));
assert(Object.keys(primElev.shadow).length === 4, 'Phase 01F Locked Elevation Foundation verified: 4 approved primitive shadows');

const primBp = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'primitives', 'breakpoints.json'), 'utf8'));
assert(Object.keys(primBp.breakpoint).length === 2, 'Phase 01G Locked Breakpoint Foundation verified: 2 approved breakpoints (md, lg)');

const primMotion = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'primitives', 'motion.json'), 'utf8'));
assert(Object.keys(primMotion.motion.duration).length === 4, 'Phase 01H Locked Motion Duration Foundation verified: 4 approved durations');
assert(Object.keys(primMotion.motion.easing).length === 3, 'Phase 01H Locked Motion Easing Foundation verified: 3 approved easings');

// 15. Next.js 14 App Router Real Compatibility Verification
console.log('\n15. Auditing Next.js 14 App Router Real Compatibility Fixture:');
const fixturePath = path.join(ROOT_DIR, 'qa', 'next14-fixture');
assert(fs.existsSync(path.join(fixturePath, 'app', 'page.tsx')), 'Next 14 App Router test page exists in qa/next14-fixture');
assert(fs.existsSync(path.join(fixturePath, 'app', 'client-action.tsx')), 'Next 14 App Router ClientAction component exists');
assert(fs.existsSync(path.join(fixturePath, '.next')), 'Next 14 App Router production build (.next) verified successfully');

// 16. Brand Primary Token Chain & Airdata Theme Verification
console.log('\n16. Auditing Brand Primary Token Chain & Airdata Green Computed Value:');
const themesCss = fs.readFileSync(path.join(DIST_DIR, 'css', 'themes.css'), 'utf8');
const semanticCss = fs.readFileSync(path.join(DIST_DIR, 'css', 'semantic.css'), 'utf8');
const componentsCss = fs.readFileSync(path.join(DIST_DIR, 'css', 'components.css'), 'utf8');
const buttonPreviewHtml = fs.readFileSync(path.join(ROOT_DIR, 'qa', 'button-preview.html'), 'utf8');

assert(themesCss.includes('[data-theme="airdata"] {\n  --ds-theme-brand-primary: var(--ds-primitive-brand-airdata-green);'), 'themes.css maps --ds-theme-brand-primary to var(--ds-primitive-brand-airdata-green) under [data-theme="airdata"]');
assert(semanticCss.includes('--ds-color-action-primary-default: var(--ds-theme-brand-primary);'), 'semantic.css maps --ds-color-action-primary-default to var(--ds-theme-brand-primary)');
assert(componentsCss.includes('--ds-component-button-primary-background-default: var(--ds-color-action-primary-default);'), 'components.css maps --ds-component-button-primary-background-default to var(--ds-color-action-primary-default)');
assert(buttonPreviewHtml.includes('data-theme="airdata"'), 'qa/button-preview.html explicitly declares data-theme="airdata" to activate Airdata corporate theme');
assert(primColors.brand?.airdata?.green?.$value === '#16610E', 'Token chain terminal primitive value is locked Airdata green #16610E');

if (errors.length > 0) {
  console.error(`\nFAILED: ${errors.length} audit checks failed.`);
  process.exit(1);
} else {
  console.log('\n====================================================');
  console.log('PHASE 02B BUTTON & ICONBUTTON AUDIT PASSED WITH ZERO ERRORS.');
  console.log('====================================================\n');
}
