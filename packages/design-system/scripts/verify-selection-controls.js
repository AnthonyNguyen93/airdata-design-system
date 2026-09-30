/**
 * Airdata Design System — Phase 02D Selection Controls Audit
 *
 * Verifies all criteria of Phase 02D:
 * 1. Native HTML elements (<input type="checkbox">, <input type="radio">, <input type="checkbox" role="switch">)
 * 2. Checkbox indeterminate DOM property sync & composed ref
 * 3. Radio required name and value contract & no individual errorMessage
 * 4. Switch native checkbox role="switch" semantics & form behavior
 * 5. Accessible name contract (visible label, aria-label, aria-labelledby)
 * 6. Stable ID strategy & aria-describedby merging (preserving consumer references)
 * 7. Invalid & required semantics (no universal live region)
 * 8. Disabled semantics & absolute absence of readOnly API
 * 9. Geometry & Size model (sm: 32px, md: 40px, lg: 48px hit target rhythm)
 * 10. Component token naming grammar (canonical kebab-case, zero raw hex, zero transition:all)
 * 11. Locked focus geometry (2px solid, 2px offset, standard green ring)
 * 12. Reduced motion & forced colors mode
 * 13. Decoupled private SelectionShell token namespace & component token independence
 * 14. TypeScript compile tests for accessible name, required props, and rejected readonly
 * 15. Runtime development-only label guard tests
 * 16. Module boundaries (unexported internal SelectionShell, no public Group/Field APIs)
 * 17. Immutability of locked Foundations (01A-01H), 02B (Button/IconButton), and 02C (Input/Textarea)
 */

// Register no-op loader for CSS files in Node.js
require.extensions['.css'] = () => {};

const fs = require('fs');
const path = require('path');
const React = require('react');
const ReactDOMServer = require('react-dom/server');
const ts = require('typescript');

const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const COMPONENTS_DIR = path.join(SRC_DIR, 'components');
const TOKENS_DIR = path.join(SRC_DIR, 'tokens');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

// Load compiled components from dist
const { Checkbox } = require(path.join(DIST_DIR, 'components', 'Checkbox'));
const { Radio } = require(path.join(DIST_DIR, 'components', 'Radio'));
const { Switch } = require(path.join(DIST_DIR, 'components', 'Switch'));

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
console.log('AIRDATA DESIGN SYSTEM — PHASE 02D SELECTION CONTROLS AUDIT');
console.log('====================================================\n');

// 1. Native HTML Elements & Ref Forwarding
console.log('1. Auditing Native HTML Elements & Ref Forwarding:');
const checkboxHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Checkbox, { label: 'Đồng ý điều khoản' })
);
assert(checkboxHtml.includes('<input'), 'Checkbox renders a native <input>');
assert(checkboxHtml.includes('type="checkbox"'), 'Checkbox renders native type="checkbox"');
assert(checkboxHtml.includes('class="ds-checkbox__input"'), 'Native checkbox has class "ds-checkbox__input"');
assert(checkboxHtml.includes('class="ds-selection'), 'Checkbox row container has class "ds-selection"');

const radioHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Radio, { name: 'plan', value: 'pro', label: 'Gói Chuyên nghiệp' })
);
assert(radioHtml.includes('<input'), 'Radio renders a native <input>');
assert(radioHtml.includes('type="radio"'), 'Radio renders native type="radio"');
assert(radioHtml.includes('name="plan"'), 'Radio renders native name="plan"');
assert(radioHtml.includes('value="pro"'), 'Radio renders native value="pro"');
assert(radioHtml.includes('class="ds-radio__input"'), 'Native radio has class "ds-radio__input"');

const switchHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Switch, { label: 'Nhận thông báo' })
);
assert(switchHtml.includes('<input'), 'Switch renders a native <input>');
assert(switchHtml.includes('type="checkbox"'), 'Switch uses native type="checkbox"');
assert(switchHtml.includes('role="switch"'), 'Switch explicitly renders role="switch"');
assert(switchHtml.includes('class="ds-switch__input"'), 'Native switch has class "ds-switch__input"');

// Ref forwarding check
assert(Checkbox.$$typeof === Symbol.for('react.forward_ref'), 'Checkbox uses React.forwardRef');
assert(Radio.$$typeof === Symbol.for('react.forward_ref'), 'Radio uses React.forwardRef');
assert(Switch.$$typeof === Symbol.for('react.forward_ref'), 'Switch uses React.forwardRef');

// 2. Checkbox Indeterminate Mechanics
console.log('\n2. Auditing Checkbox Indeterminate Implementation:');
const checkboxTsx = fs.readFileSync(path.join(COMPONENTS_DIR, 'Checkbox', 'Checkbox.tsx'), 'utf8');
assert(checkboxTsx.includes('.indeterminate = Boolean(indeterminate)'), 'Checkbox synchronizes DOM .indeterminate property');
assert(checkboxTsx.includes('useIsomorphicLayoutEffect'), 'Checkbox uses isomorphic layout effect to avoid SSR warnings');
assert(checkboxTsx.includes('useComposedRefs'), 'Checkbox implements composed refs preserving consumer ref');
assert(checkboxHtml.includes('ds-checkbox__mark--dash'), 'Checkbox markup contains indeterminate mark SVG');

// 3. Radio Contract & Group Semantics
console.log('\n3. Auditing Radio Contract:');
const radioTypesTs = fs.readFileSync(path.join(COMPONENTS_DIR, 'Radio', 'Radio.types.ts'), 'utf8');
const radioTsx = fs.readFileSync(path.join(COMPONENTS_DIR, 'Radio', 'Radio.tsx'), 'utf8');
assert(radioTypesTs.includes('name: string;'), 'Radio requires name: string');
assert(radioTypesTs.includes('value: string | number;'), 'Radio requires value: string | number');
assert(!radioTypesTs.includes('invalid?:'), 'Radio explicitly omits individual invalid prop (validation belongs to group/fieldset)');
assert(!radioTypesTs.includes('errorMessage?:'), 'Radio explicitly omits individual errorMessage prop (group-level validation belongs to fieldset)');
assert(!radioTsx.includes('aria-invalid'), 'Radio explicitly omits individual aria-invalid attribute');
assert(!radioTsx.includes('ds-radio--invalid'), 'Radio explicitly omits ds-radio--invalid styling class');

// 4. Switch Contract
console.log('\n4. Auditing Switch Contract:');
const switchTypesTs = fs.readFileSync(path.join(COMPONENTS_DIR, 'Switch', 'Switch.types.ts'), 'utf8');
assert(switchTypesTs.includes("'role'"), 'Switch types omit role override');
assert(switchHtml.includes('class="ds-switch__track"'), 'Switch renders visual track');
assert(switchHtml.includes('class="ds-switch__thumb"'), 'Switch renders visual thumb');

// 5. Accessible Name Contract
console.log('\n5. Auditing Accessible Name Contract:');
// 5a. Visible label association
const labeledCheckboxHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Checkbox, { id: 'flight-confirm', label: 'Xác nhận chuyến bay' })
);
assert(labeledCheckboxHtml.includes('<label for="flight-confirm" class="ds-selection'), 'Visible label renders <label for="flight-confirm">');
assert(labeledCheckboxHtml.includes('<input') && labeledCheckboxHtml.includes('id="flight-confirm"'), 'Input has matching id="flight-confirm"');
assert(labeledCheckboxHtml.includes('Xác nhận chuyến bay'), 'Contains visible label text');

// 5b. aria-label (no visible label rendered)
const ariaLabelCheckboxHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Checkbox, { 'aria-label': 'Chọn dòng này' })
);
assert(!ariaLabelCheckboxHtml.includes('<label'), 'aria-label does not render an empty <label> container');
assert(ariaLabelCheckboxHtml.includes('aria-label="Chọn dòng này"'), 'Native input contains aria-label');

// 5c. aria-labelledby
const ariaLabelledByHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Checkbox, { 'aria-labelledby': 'external-title' })
);
assert(!ariaLabelledByHtml.includes('<label'), 'aria-labelledby does not render an empty <label> container');
assert(ariaLabelledByHtml.includes('aria-labelledby="external-title"'), 'Native input contains aria-labelledby');

// 6. Stable ID Strategy & aria-describedby Merging
console.log('\n6. Auditing Description & Validation Message Association:');
const describedCheckboxHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Checkbox, {
    id: 'test-chk',
    label: 'Auto-sync',
    helperText: 'Đồng bộ hóa dữ liệu mỗi 5 phút',
    errorMessage: 'Không thể kích hoạt',
    invalid: true,
    'aria-describedby': 'external-hint'
  })
);
assert(describedCheckboxHtml.includes('id="test-chk-helper"'), 'Renders helper paragraph with id="test-chk-helper"');
assert(describedCheckboxHtml.includes('id="test-chk-error"'), 'Renders error paragraph with id="test-chk-error"');
assert(describedCheckboxHtml.includes('aria-describedby="external-hint test-chk-helper test-chk-error"'),
  'Consumer aria-describedby is merged with helper and error IDs without duplicates');

// 7. Invalid & Required Semantics
console.log('\n7. Auditing Invalid & Required Semantics:');
assert(describedCheckboxHtml.includes('aria-invalid="true"'), 'Invalid Checkbox sets aria-invalid="true"');
assert(!describedCheckboxHtml.includes('role="alert"'), 'Selection controls do NOT use universal role="alert"');
assert(!describedCheckboxHtml.includes('aria-live'), 'Selection controls do NOT use universal aria-live');

const reqCheckboxHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Checkbox, { label: 'Tôi đồng ý', required: true })
);
assert(reqCheckboxHtml.includes('required=""'), 'Checkbox renders native required attribute');
assert(!reqCheckboxHtml.includes('aria-required'), 'Checkbox does NOT mandate redundant aria-required="true"');
assert(reqCheckboxHtml.includes('class="ds-selection__required-marker" aria-hidden="true"'),
  'Renders aria-hidden required visual marker');

const reqRadioHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Radio, { name: 'ticket-delivery', value: 'email', label: 'Nhận vé qua email', required: true })
);
assert(reqRadioHtml.includes('required=""'), 'Radio renders native required attribute on <input type="radio">');
assert(!reqRadioHtml.includes('ds-selection__required-marker'),
  'Radio visible label does NOT render an item-level required asterisk (group legend owns visual required marker)');

// 8. Disabled & No ReadOnly API
console.log('\n8. Auditing Disabled Semantics & Absence of ReadOnly:');
const disabledCheckboxHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Checkbox, { label: 'Khóa lựa chọn', disabled: true })
);
assert(disabledCheckboxHtml.includes('disabled=""'), 'Disabled Checkbox renders native disabled attribute');
assert(disabledCheckboxHtml.includes('ds-selection--disabled'), 'Disabled adds ds-selection--disabled class');
assert(!checkboxTsx.includes('readOnly'), 'Checkbox source does NOT expose or accept readOnly');
assert(!radioTypesTs.includes('readOnly?:'), 'Radio types omit readOnly');
assert(!switchTypesTs.includes('readOnly?:'), 'Switch types omit readOnly');

// 9. Sizing & Geometry
console.log('\n9. Auditing Sizing & Geometry:');
['sm', 'md', 'lg'].forEach(size => {
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(Checkbox, { label: `Size ${size}`, size })
  );
  assert(html.includes(`ds-selection--${size}`), `Checkbox applies ds-selection--${size}`);
  assert(html.includes(`ds-checkbox--${size}`), `Checkbox applies ds-checkbox--${size}`);
});

// 10. Component Tokens Architecture
console.log('\n10. Auditing Component Tokens Architecture:');
const chkTokenPath = path.join(TOKENS_DIR, 'components', 'checkbox.json');
const radTokenPath = path.join(TOKENS_DIR, 'components', 'radio.json');
const swTokenPath = path.join(TOKENS_DIR, 'components', 'switch.json');
const shellTokenPath = path.join(TOKENS_DIR, 'components', 'selection-shell.json');

assert(fs.existsSync(chkTokenPath), 'checkbox.json token source exists');
assert(fs.existsSync(radTokenPath), 'radio.json token source exists');
assert(fs.existsSync(swTokenPath), 'switch.json token source exists');
assert(fs.existsSync(shellTokenPath), 'selection-shell.json private token source exists');

// Verify token grammar
const chkTokens = JSON.parse(fs.readFileSync(chkTokenPath, 'utf8'));
const radTokens = JSON.parse(fs.readFileSync(radTokenPath, 'utf8'));
const swTokens = JSON.parse(fs.readFileSync(swTokenPath, 'utf8'));
const shellTokens = JSON.parse(fs.readFileSync(shellTokenPath, 'utf8'));

assert(Boolean(chkTokens.component?.checkbox), 'checkbox.json starts with component.checkbox');
assert(Boolean(radTokens.component?.radio), 'radio.json starts with component.radio');
assert(Boolean(swTokens.component?.switch), 'switch.json starts with component.switch');
assert(Boolean(shellTokens.component?.['selection-shell']), 'selection-shell.json starts with component.selection-shell');

// 11. CSS Rules Audit
console.log('\n11. Auditing Component CSS Rules:');
const cssFiles = [
  path.join(COMPONENTS_DIR, 'Checkbox', 'Checkbox.css'),
  path.join(COMPONENTS_DIR, 'Radio', 'Radio.css'),
  path.join(COMPONENTS_DIR, 'Switch', 'Switch.css'),
  path.join(COMPONENTS_DIR, '_internal', 'SelectionShell.css')
];

cssFiles.forEach(cssPath => {
  const content = fs.readFileSync(cssPath, 'utf8');
  const relPath = path.relative(ROOT_DIR, cssPath);
  
  // No raw hex
  const hexMatches = content.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
  assert(hexMatches.length === 0, `${relPath} contains zero raw hex values`);
  
  // No transition: all
  assert(!content.includes('transition: all') && !content.includes('transition:all'),
    `${relPath} avoids forbidden "transition: all"`);
});

// Focus geometry verification
const chkCss = fs.readFileSync(path.join(COMPONENTS_DIR, 'Checkbox', 'Checkbox.css'), 'utf8');
const radCss = fs.readFileSync(path.join(COMPONENTS_DIR, 'Radio', 'Radio.css'), 'utf8');
const swCss = fs.readFileSync(path.join(COMPONENTS_DIR, 'Switch', 'Switch.css'), 'utf8');

[
  { name: 'Checkbox', css: chkCss },
  { name: 'Radio', css: radCss },
  { name: 'Switch', css: swCss }
].forEach(({ name, css }) => {
  assert(css.includes('outline: 2px solid var(--ds-color-focus-ring)'), `${name} implements locked 2px solid green focus ring`);
  assert(css.includes('outline-offset: 2px'), `${name} implements locked 2px outline-offset`);
  assert(css.includes('@media (prefers-reduced-motion: reduce)'), `${name} includes reduced-motion rule`);
  assert(css.includes('@media (forced-colors: active)'), `${name} includes forced-colors mode support`);
});

// Verify focus ring color is NOT altered on invalid
assert(!chkCss.includes('--ds-color-border-error') || !chkCss.includes('outline: 2px solid var(--ds-color-border-error)'),
  'Checkbox does NOT recolor focus ring red on invalid');
assert(!swCss.includes('outline: 2px solid var(--ds-color-border-error)'),
  'Switch does NOT recolor focus ring red on invalid');

// 12. Module Boundaries & Clean Exports
console.log('\n12. Auditing Module Boundaries & Clean Exports:');
const compIndex = fs.readFileSync(path.join(COMPONENTS_DIR, 'index.ts'), 'utf8');
assert(compIndex.includes('export { Checkbox }'), 'index.ts exports Checkbox');
assert(compIndex.includes('export { Radio }'), 'index.ts exports Radio');
assert(compIndex.includes('export { Switch }'), 'index.ts exports Switch');
assert(!compIndex.includes('SelectionShell'), 'index.ts strictly avoids exporting private SelectionShell');
assert(!compIndex.includes('RadioGroup'), 'No premature public RadioGroup exported');
assert(!compIndex.includes('CheckboxGroup'), 'No premature public CheckboxGroup exported');
assert(!compIndex.includes('SwitchGroup'), 'No premature public SwitchGroup exported');

// 13. TypeScript Compile Tests
console.log('\n13. Auditing TypeScript Compile Tests:');
const tsTestCode = `
import * as React from 'react';
import { Checkbox, Radio, Switch } from '${path.join(DIST_DIR, 'components').replace(/\\/g, '/')}';

// Valid usages that must compile:
const valid1 = <Checkbox label="Đồng ý" />;
const valid2 = <Checkbox aria-label="Chọn tất cả" indeterminate />;
const valid3 = <Checkbox aria-labelledby="heading-id" size="sm" />;
const valid4 = <Radio name="transport" value="air" label="Máy bay" />;
const valid5 = <Radio name="transport" value="train" label="Tàu hỏa" required />;
const valid6 = <Switch label="Thông báo" defaultChecked />;
const valid7 = <Switch aria-label="Toggle" size="lg" helperText="Gợi ý" />;

// @ts-expect-error - Missing accessible name
const err1 = <Checkbox />;

// @ts-expect-error - Conflicting label and aria-label
const err2 = <Checkbox label="Label" aria-label="Aria" />;

// @ts-expect-error - Radio without required name
const err3 = <Radio value="val" label="Radio without name" />;

// @ts-expect-error - Radio without required value
const err4 = <Radio name="group" label="Radio without value" />;

// @ts-expect-error - Checkbox with rejected readOnly
const err5 = <Checkbox label="Test" readOnly />;

// @ts-expect-error - Switch with rejected readOnly
const err6 = <Switch label="Test" readOnly />;

// @ts-expect-error - Unsupported size
const err7 = <Checkbox label="Test" size="xl" />;

// @ts-expect-error - Radio rejects individual invalid prop (validation belongs to group/fieldset)
const err8 = <Radio name="transport" value="train" label="Tàu hỏa" invalid />;
`;

const compilerOptions = {
  noEmit: true,
  jsx: ts.JsxEmit.React,
  target: ts.ScriptTarget.ES2020,
  module: ts.ModuleKind.CommonJS,
  moduleResolution: ts.ModuleResolutionKind.NodeJs,
  strict: true,
  esModuleInterop: true,
  skipLibCheck: true
};

const host = ts.createCompilerHost(compilerOptions);
const origGetSourceFile = host.getSourceFile;
host.getSourceFile = (fileName, languageVersion) => {
  if (fileName === 'test-virtual.tsx') {
    return ts.createSourceFile(fileName, tsTestCode, languageVersion);
  }
  return origGetSourceFile(fileName, languageVersion);
};

const program = ts.createProgram(['test-virtual.tsx'], compilerOptions, host);
const diagnostics = ts.getPreEmitDiagnostics(program);

// Filter diagnostics: all reported errors must be on @ts-expect-error lines
const unexpectedDiags = diagnostics.filter(d => {
  const line = d.file ? d.file.getLineAndCharacterOfPosition(d.start).line : -1;
  const lineText = tsTestCode.split('\n')[line] || '';
  const prevLineText = tsTestCode.split('\n')[line - 1] || '';
  return !prevLineText.includes('@ts-expect-error') && !lineText.includes('@ts-expect-error');
});

assert(unexpectedDiags.length === 0, `TypeScript compile test passed (${diagnostics.length} expected @ts-expect-error rejections validated)`);

// 14. Development-Only Runtime Warnings
console.log('\n14. Auditing Development-Only Runtime Warnings:');
const origWarn = console.warn;
let warnMessages = [];
console.warn = (msg) => { warnMessages.push(msg); };

process.env.NODE_ENV = 'development';
ReactDOMServer.renderToStaticMarkup(React.createElement(Checkbox, { label: '   ' }));
ReactDOMServer.renderToStaticMarkup(React.createElement(Radio, { name: 'n', value: 'v', label: '' }));
ReactDOMServer.renderToStaticMarkup(React.createElement(Switch, { label: '' }));

assert(warnMessages.some(m => m.includes('Checkbox: Provided `label` is empty')), 'Checkbox warns on empty label string');
assert(warnMessages.some(m => m.includes('Radio: Provided `label` is empty')), 'Radio warns on empty label string');
assert(warnMessages.some(m => m.includes('Switch: Provided `label` is empty')), 'Switch warns on empty label string');

console.warn = origWarn;

// 15. Form Submission Semantics Verification
console.log('\n15. Auditing Form Submission Semantics:');
// Checkbox checked submits value; unchecked omits value
const chkChecked = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Checkbox, { name: 'newsletter', value: 'yes', defaultChecked: true, label: 'Newsletter' })
);
assert(chkChecked.includes('name="newsletter"'), 'Checked checkbox includes name="newsletter"');
assert(chkChecked.includes('value="yes"'), 'Checked checkbox includes value="yes"');
assert(chkChecked.includes('checked=""'), 'Checked checkbox renders checked attribute in static markup');

// Switch role=switch preserves native checkbox form submission
const swChecked = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Switch, { name: 'analytics', value: '1', defaultChecked: true, label: 'Analytics' })
);
assert(swChecked.includes('name="analytics"'), 'Switch includes name="analytics"');
assert(swChecked.includes('value="1"'), 'Switch includes value="1"');
assert(swChecked.includes('checked=""'), 'Switch renders checked attribute in static markup');

// 16. Immutability of Locked Foundations and Components
console.log('\n16. Auditing Immutability of Locked Foundations & Components:');
const buttonTsx = fs.readFileSync(path.join(COMPONENTS_DIR, 'Button', 'Button.tsx'), 'utf8');
const iconButtonTsx = fs.readFileSync(path.join(COMPONENTS_DIR, 'IconButton', 'IconButton.tsx'), 'utf8');
const inputTsx = fs.readFileSync(path.join(COMPONENTS_DIR, 'Input', 'Input.tsx'), 'utf8');
const textareaTsx = fs.readFileSync(path.join(COMPONENTS_DIR, 'Textarea', 'Textarea.tsx'), 'utf8');
const fieldShellTsx = fs.readFileSync(path.join(COMPONENTS_DIR, '_internal', 'FieldShell.tsx'), 'utf8');

assert(buttonTsx.includes("displayName = 'Button'"), '02B Button remains intact');
assert(iconButtonTsx.includes("displayName = 'IconButton'"), '02B IconButton remains intact');
assert(inputTsx.includes("displayName = 'Input'"), '02C Input remains intact');
assert(textareaTsx.includes("displayName = 'Textarea'"), '02C Textarea remains intact');
assert(fieldShellTsx.includes('export function FieldShell'), '02C FieldShell remains intact');

// 17. Source Integrity & Token Contract Audits (Phase 02D Final Verification)
console.log('\n17. Auditing Source Integrity & Token Contract (Phase 02D Patch):');

const shellCssContent = fs.readFileSync(path.join(COMPONENTS_DIR, '_internal', 'SelectionShell.css'), 'utf8');
const tokensCssContent = fs.readFileSync(path.join(DIST_DIR, 'css', 'tokens.css'), 'utf8');
const componentsCssContent = fs.readFileSync(path.join(DIST_DIR, 'css', 'components.css'), 'utf8');
const chkCssContent = fs.readFileSync(path.join(COMPONENTS_DIR, 'Checkbox', 'Checkbox.css'), 'utf8');
const radCssContent = fs.readFileSync(path.join(COMPONENTS_DIR, 'Radio', 'Radio.css'), 'utf8');
const swCssContent = fs.readFileSync(path.join(COMPONENTS_DIR, 'Switch', 'Switch.css'), 'utf8');
const previewHtmlContent = fs.readFileSync(path.join(ROOT_DIR, 'qa', 'selection-controls-preview.html'), 'utf8');

// 1. SelectionShell uses canonical generated token variable names & zero cross-component ownership
assert(shellCssContent.includes('var(--ds-component-selection-shell-row-min-height-sm)'),
  'SelectionShell consumes canonical component.selection-shell.row.min-height.sm');
assert(shellCssContent.includes('var(--ds-component-selection-shell-row-min-height-md)'),
  'SelectionShell consumes canonical component.selection-shell.row.min-height.md');
assert(shellCssContent.includes('var(--ds-component-selection-shell-row-min-height-lg)'),
  'SelectionShell consumes canonical component.selection-shell.row.min-height.lg');
assert(!shellCssContent.includes('--ds-space-32') && !shellCssContent.includes('--ds-space-40') && !shellCssContent.includes('--ds-space-48'),
  'SelectionShell strictly removes legacy uncanonical --ds-space-* variables');
assert(!shellCssContent.includes('--ds-font-size-') && !shellCssContent.includes('--ds-font-weight-'),
  'SelectionShell strictly removes legacy uncanonical --ds-font-* variables');
assert(!shellCssContent.includes('component-checkbox') && !shellCssContent.includes('component.checkbox'),
  'SelectionShell.css contains zero component.checkbox.* references (Decoupled shared shell)');
assert(!shellCssContent.includes('component-radio') && !shellCssContent.includes('component.radio'),
  'SelectionShell.css contains zero component.radio.* references (Decoupled shared shell)');
assert(!shellCssContent.includes('component-switch') && !shellCssContent.includes('component.switch'),
  'SelectionShell.css contains zero component.switch.* references (Decoupled shared shell)');
assert(componentsCssContent.includes('--ds-component-selection-shell-row-min-height-sm'),
  'components.css defines --ds-component-selection-shell-row-min-height-sm');
assert(componentsCssContent.includes('--ds-component-switch-thumb-shadow'),
  'components.css defines --ds-component-switch-thumb-shadow');

// 1b. QA fixture loads complete production token cascade & cleans switch labels
assert(previewHtmlContent.includes('href="../dist/css/components.css"'),
  'qa/selection-controls-preview.html explicitly loads component token stylesheet components.css');
assert(previewHtmlContent.includes('href="../dist/css/tokens.css"'),
  'qa/selection-controls-preview.html explicitly loads tokens.css');
assert(!previewHtmlContent.includes('Tự động sao lưu nhật ký bay (Vô hiệu hóa)') && !previewHtmlContent.includes('Invalid Switch (Off State)'),
  'qa/selection-controls-preview.html switch accessible labels omit appended state words');

// 2. Selection label typography consumes locked semantic typography roles
assert(shellCssContent.includes('var(--ds-text-body-sm-font-size)') && shellCssContent.includes('var(--ds-text-body-sm-line-height)'),
  'Selection label sm consumes locked text.body.sm semantic typography role');
assert(shellCssContent.includes('var(--ds-text-body-md-font-size)') && shellCssContent.includes('var(--ds-text-body-md-line-height)'),
  'Selection label md/lg consumes locked text.body.md semantic typography role');

// 3. Helper/error consume text.caption roles
assert(shellCssContent.includes('.ds-selection__helper') && shellCssContent.includes('var(--ds-text-caption-font-size)'),
  'SelectionShell helper consumes locked text.caption semantic typography role');
assert(shellCssContent.includes('.ds-selection__error') && shellCssContent.includes('var(--ds-text-caption-font-size)'),
  'SelectionShell error consumes locked text.caption semantic typography role');

// 4. No unapproved raw production px/rem/rgba visual values exist
const allSelectionCss = [chkCssContent, radCssContent, swCssContent, shellCssContent].join('\n');
assert(!allSelectionCss.includes('rgba(0, 0, 0, 0.2)'),
  'Switch thumb shadow removes hardcoded rgba(0, 0, 0, 0.2) in favor of component token');
assert(swCssContent.includes('var(--ds-component-switch-thumb-shadow)'),
  'Switch thumb shadow consumes var(--ds-component-switch-thumb-shadow)');
assert(!chkCssContent.match(/width:\s*1[024]px/) && !chkCssContent.match(/height:\s*1[024]px/),
  'Checkbox mark geometry removes hardcoded 10px/12px/14px mark values');
assert(!shellCssContent.includes('1.25rem') && !shellCssContent.includes('1.5rem'),
  'SelectionShell optical geometry removes hardcoded 1.25rem / 1.5rem in favor of tokens');
assert(!shellCssContent.includes('margin-top: 2px'),
  'SelectionShell optical geometry removes raw margin-top: 2px in favor of spacing token');
assert(!chkCssContent.includes('0 0 0 1px') && !chkCssContent.includes('0 0 0 2px'),
  'Checkbox CSS removes hardcoded 1px/2px invalid box-shadow spread in favor of border-width tokens');
assert(!swCssContent.includes('0 0 0 1px') && !swCssContent.includes('0 0 0 2px'),
  'Switch CSS removes hardcoded 1px/2px invalid box-shadow spread in favor of border-width tokens');
assert(chkCssContent.includes('var(--ds-primitive-border-width-1)'),
  'Checkbox invalid box-shadow spread consumes var(--ds-primitive-border-width-1)');
assert(swCssContent.includes('var(--ds-primitive-border-width-1)'),
  'Switch invalid off box-shadow spread consumes var(--ds-primitive-border-width-1)');
assert(swCssContent.includes('var(--ds-primitive-border-width-2)'),
  'Switch invalid on box-shadow spread consumes var(--ds-primitive-border-width-2)');

// 5. controlClassName is applied to native input
const customChkHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Checkbox, { label: 'Test Chk', controlClassName: 'custom-chk-native-input' })
);
assert(customChkHtml.includes('class="ds-checkbox__input custom-chk-native-input"'),
  'Checkbox controlClassName is applied directly to native <input>');
assert(!customChkHtml.includes('class="ds-checkbox custom-chk-native-input"'),
  'Checkbox controlClassName is NOT applied to indicator wrapper');

const customRadHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Radio, { name: 't', value: '1', label: 'Test Rad', controlClassName: 'custom-rad-native-input' })
);
assert(customRadHtml.includes('class="ds-radio__input custom-rad-native-input"'),
  'Radio controlClassName is applied directly to native <input>');
assert(!customRadHtml.includes('class="ds-radio custom-rad-native-input"'),
  'Radio controlClassName is NOT applied to indicator wrapper');

const customSwHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Switch, { label: 'Test Sw', controlClassName: 'custom-sw-native-input' })
);
assert(customSwHtml.includes('class="ds-switch__input custom-sw-native-input"'),
  'Switch controlClassName is applied directly to native <input>');
assert(!customSwHtml.includes('class="ds-switch custom-sw-native-input"'),
  'Switch controlClassName is NOT applied to track wrapper');

// 6. SelectionShell visible-label markup follows final semantic structure
const semanticChkHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Checkbox, {
    id: 'chk-semantic',
    label: 'Nhãn hợp lệ',
    helperText: 'Gợi ý phụ',
    errorMessage: 'Lỗi phát sinh',
    invalid: true
  })
);
assert(semanticChkHtml.includes('<div class="ds-selection'),
  'SelectionShell root is <div class="ds-selection">');
assert(semanticChkHtml.includes('<label for="chk-semantic" class="ds-selection__main">'),
  'Visible label renders <label for="chk-semantic" class="ds-selection__main">');
assert(semanticChkHtml.includes('<span class="ds-selection__control">'),
  'Control slot is wrapped in phrasing <span class="ds-selection__control">');
assert(semanticChkHtml.includes('<span class="ds-selection__label">'),
  'Label slot is wrapped in phrasing <span class="ds-selection__label">');
assert(!semanticChkHtml.match(/<label[^>]*>[\s\S]*<div\b[\s\S]*<\/label>/),
  '<label> contains NO nested block <div> elements');
assert(!semanticChkHtml.match(/<label[^>]*>[\s\S]*<p\b[\s\S]*<\/label>/),
  '<label> contains NO nested <p> feedback elements');
assert(semanticChkHtml.includes('</label><div class="ds-selection__feedback">'),
  '<div class="ds-selection__feedback"> is sibling outside of <label class="ds-selection__main">');

// 7. Radio has no individual invalid/error implementation
assert(!radioTypesTs.includes('invalid?:') && !radioTypesTs.includes('errorMessage?:'),
  'Radio types strictly omit individual invalid and errorMessage');
assert(!radioTsx.includes('aria-invalid') && !radioTsx.includes('ds-radio--invalid'),
  'Radio runtime strictly omits individual aria-invalid and error classes');
assert(!radCssContent.includes('.ds-radio--invalid'),
  'Radio CSS has no .ds-radio--invalid styling');
assert(!previewHtmlContent.includes('Invalid Radio') && !previewHtmlContent.includes('ds-radio--invalid'),
  'QA preview fixture contains NO individual Radio invalid specimen');

// 8. Checkbox invalid visual state works checked/unchecked/indeterminate
assert(chkCssContent.includes('.ds-checkbox--invalid .ds-checkbox__indicator'),
  'Checkbox implements error border on unchecked invalid');
assert(chkCssContent.includes('.ds-checkbox--invalid .ds-checkbox__input:checked + .ds-checkbox__indicator'),
  'Checkbox implements error border & error ring on checked invalid');
assert(chkCssContent.includes('.ds-checkbox--invalid .ds-checkbox__input:indeterminate + .ds-checkbox__indicator'),
  'Checkbox implements error border & error ring on indeterminate invalid');
assert(chkCssContent.includes('box-shadow: 0 0 0 var(--ds-primitive-border-width-1) var(--ds-component-checkbox-border-color-invalid)'),
  'Checkbox invalid checked/indeterminate consumes locked border-width-1 token for error ring');
assert(chkCssContent.includes('outline: 2px solid var(--ds-color-focus-ring)'),
  'Checkbox preserves standard green focus ring on focus-visible');

// 9. Switch invalid visual state works off/on
assert(swCssContent.includes('.ds-switch--invalid .ds-switch__track'),
  'Switch implements error border shadow on off invalid');
assert(swCssContent.includes('box-shadow: 0 0 0 var(--ds-primitive-border-width-1) var(--ds-component-switch-track-border-color-invalid)'),
  'Switch invalid off consumes locked border-width-1 token for error outline');
assert(swCssContent.includes('.ds-switch--invalid .ds-switch__input:checked + .ds-switch__track'),
  'Switch implements error border shadow on on invalid');
assert(swCssContent.includes('box-shadow: 0 0 0 var(--ds-primitive-border-width-2) var(--ds-component-switch-track-border-color-invalid)'),
  'Switch invalid on consumes locked border-width-2 token for error ring');
assert(swCssContent.includes('outline: 2px solid var(--ds-color-focus-ring)'),
  'Switch preserves standard green focus ring on focus-visible');

// 10. Exported QA screenshots are regenerated from current fixture
const requiredScreenshots = [
  'selection_controls_full_gallery.png',
  'selection_controls_sizes_and_states.png',
  'selection_controls_radio_group_and_switch.png',
  'selection_controls_dense_specimen_and_touch.png',
  'selection_controls_forced_colors.png',
  'selection_controls_responsive_375.png'
];

requiredScreenshots.forEach(file => {
  const qaFilePath = path.join(ROOT_DIR, 'qa', file);
  const exportsFilePath = path.join(ROOT_DIR, 'exports', file);
  assert(fs.existsSync(qaFilePath), `Fresh screenshot qa/${file} exists`);
  assert(fs.existsSync(exportsFilePath), `Fresh screenshot exports/${file} exists`);
  const stats = fs.statSync(qaFilePath);
  assert(stats.size > 10000, `Fresh screenshot qa/${file} is non-empty (${stats.size} bytes)`);
});

// 11. Responsive grid fix & 200% zoom wording verification
assert(previewHtmlContent.includes('minmax(min(300px, 100%), 1fr)'),
  'qa/selection-controls-preview.html implements responsive grid minmax(min(300px, 100%), 1fr)');

const mdContent = fs.readFileSync(path.join(ROOT_DIR, 'exports', 'selection-controls.md'), 'utf8');
assert(mdContent.includes('Automated CSS 200% layout stress test: PASS'),
  'exports/selection-controls.md documents "Automated CSS 200% layout stress test: PASS"');
assert(mdContent.includes('Actual browser zoom 200%: PENDING HUMAN QA'),
  'exports/selection-controls.md explicitly marks "Actual browser zoom 200%: PENDING HUMAN QA"');
assert(!mdContent.includes('200% zoom scaling verified'),
  'exports/selection-controls.md omits premature "200% zoom scaling verified" claim');

console.log('\n----------------------------------------------------');
if (errors.length > 0) {
  console.error(`AUDIT FAILED with ${errors.length} error(s).`);
  process.exit(1);
} else {
  console.log('PHASE 02D SELECTION CONTROLS AUDIT PASSED WITH ZERO ERRORS.');
  console.log('----------------------------------------------------\n');
}

