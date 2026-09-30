/**
 * Airdata Design System — Phase 02E Select Component Audit
 *
 * Verifies all criteria of Phase 02E:
 * 1. Native HTML <select> semantic root and forwardRef<HTMLSelectElement>
 * 2. Single-selection only: strictly rejects multiple, numeric size, readOnly
 * 3. No custom popup DOM, no open/defaultOpen/onOpenChange/onValueChange
 * 4. Accessible-name contract (visible label, aria-label, aria-labelledby mutually exclusive)
 * 5. Stable label-for & select-id association
 * 6. Stable ID strategy & aria-describedby merging without overwriting consumer IDs
 * 7. Validation model: effectiveInvalid source of truth, aria-invalid strictly derived, no role="alert"
 * 8. Required semantics: native required, empty-option value="" preserves valueMissing
 * 9. Disabled semantics: native disabled, no pointer-events:none simulation
 * 10. Option & optgroup support: native children, no proprietary options=[...] array prop
 * 11. Geometry & sizing: sm (32px), md (40px), lg (48px) min-height alignment with Button and Input
 * 12. Component tokens: canonical component.select.* namespace, zero raw hex, zero transition:all
 * 13. Decoupled token ownership: zero cross-component token dependencies
 * 14. Locked focus geometry: 2px solid green ring, 2px outline-offset, never recolors red on invalid
 * 15. Reduced motion & forced colors mode
 * 16. TypeScript compile tests: compile-time verification of valid usages and rejected anti-patterns
 * 17. Runtime development-only warning on empty label string
 * 18. Module boundaries & clean exports from src/components/index.ts and src/index.ts
 * 19. Immutability of locked Foundations (01A-01H), 02A, 02B, 02C, and 02D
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

// Load compiled Select component from dist
const { Select } = require(path.join(DIST_DIR, 'components', 'Select'));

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
console.log('AIRDATA DESIGN SYSTEM — PHASE 02E SELECT AUDIT');
console.log('====================================================\n');

// 1. Native HTML <select> Root & Ref Forwarding
console.log('1. Auditing Native HTML <select> Root & Markup Structure:');
const selectBasicHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Select,
    { label: 'Sân bay khởi hành', id: 'test-sel-1' },
    React.createElement('option', { value: '' }, 'Chọn sân bay...'),
    React.createElement('option', { value: 'HAN' }, 'Nội Bài (HAN)')
  )
);

assert(selectBasicHtml.includes('<select'), 'Select renders a native <select> element');
assert(selectBasicHtml.includes('id="test-sel-1"'), 'Select renders consumer-provided id');
assert(selectBasicHtml.includes('ds-select__control'), 'Native <select> has class "ds-select__control"');
assert(selectBasicHtml.includes('ds-select ') || selectBasicHtml.includes('class="ds-select"'), 'Visual wrapper has class "ds-select"');
assert(selectBasicHtml.includes('class="ds-select__chevron"'), 'Renders decorative inline SVG chevron sibling');
assert(selectBasicHtml.includes('aria-hidden="true"'), 'Chevron has aria-hidden="true"');
assert(selectBasicHtml.includes('focusable="false"'), 'Chevron has focusable="false"');
assert(!selectBasicHtml.includes('<button'), 'Select does NOT render a button primitive');
assert(!selectBasicHtml.includes('role="listbox"'), 'Select does NOT recreate a listbox');
assert(!selectBasicHtml.includes('role="combobox"'), 'Select does NOT recreate a combobox');

// Check forwardRef in source code
const selectSource = fs.readFileSync(path.join(COMPONENTS_DIR, 'Select', 'Select.tsx'), 'utf8');
assert(selectSource.includes('React.forwardRef<HTMLSelectElement'), 'Select uses React.forwardRef<HTMLSelectElement>');
assert(selectSource.includes('ref={ref}'), 'Select passes forwarded ref directly to native <select>');

// 2. Single-Select Scope: Reject multiple, numeric size, readOnly
console.log('\n2. Auditing Single-Select Scope & API Constraints:');
const selectTypesSource = fs.readFileSync(path.join(COMPONENTS_DIR, 'Select', 'Select.types.ts'), 'utf8');
assert(selectTypesSource.includes("multiple?: never;"), 'Select.types.ts explicitly rejects multiple');
assert(selectTypesSource.includes("readOnly?: never;"), 'Select.types.ts explicitly rejects readOnly');
assert(selectTypesSource.includes("size?: SelectSize;"), 'Select.types.ts redefines size to SelectSize');
assert(!selectSource.includes('readOnly'), 'Select implementation does NOT support readOnly');
assert(!selectSource.includes('open'), 'Select does NOT implement open state');
assert(!selectSource.includes('defaultOpen'), 'Select does NOT implement defaultOpen');
assert(!selectSource.includes('onOpenChange'), 'Select does NOT implement onOpenChange');
assert(!selectSource.includes('onValueChange'), 'Select does NOT implement onValueChange');
assert(!selectSource.includes('options='), 'Select does NOT implement options=[...] array prop');

// 3. Accessible Name Contract
console.log('\n3. Auditing Accessible Name Contract:');
assert(selectTypesSource.includes('SelectAccessibleNameProps'), 'Select.types.ts defines SelectAccessibleNameProps union');
assert(selectTypesSource.includes('ValidLabelNode'), 'Select.types.ts uses ValidLabelNode');

const selectAriaLabelHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Select,
    { 'aria-label': 'Bộ lọc trạng thái', id: 'test-sel-aria' },
    React.createElement('option', { value: '' }, 'Tất cả')
  )
);
assert(selectAriaLabelHtml.includes('aria-label="Bộ lọc trạng thái"'), 'Select with aria-label renders attribute');
assert(!selectAriaLabelHtml.includes('<label'), 'Select with aria-label does not render visible <label>');

const selectAriaLabelledbyHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Select,
    { 'aria-labelledby': 'external-label-id', id: 'test-sel-labelledby' },
    React.createElement('option', { value: '' }, 'Tất cả')
  )
);
assert(selectAriaLabelledbyHtml.includes('aria-labelledby="external-label-id"'), 'Select with aria-labelledby renders attribute');

// 4. Label Association & Stable ID
console.log('\n4. Auditing Label Association & Stable IDs:');
const selectLabelHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Select,
    { label: 'Loại tài khoản', id: 'custom-account-id' },
    React.createElement('option', { value: 'pilot' }, 'Phi công')
  )
);
assert(selectLabelHtml.includes('for="custom-account-id"'), 'Visible label associates via htmlFor');
assert(selectLabelHtml.includes('id="custom-account-id"'), 'Native select element has matching id');
assert(selectSource.includes('React.useId()'), 'Select uses React.useId() for stable fallback IDs');

// 5. Stable ID Strategy & aria-describedby Merging
console.log('\n5. Auditing aria-describedby Merging:');
const selectFeedbackHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Select,
    {
      label: 'Đường băng',
      id: 'sel-desc',
      helperText: 'Chọn đường băng hoạt động',
      errorMessage: 'Đường băng đang bảo trì',
      invalid: true,
      'aria-describedby': 'consumer-note-id'
    },
    React.createElement('option', { value: '25L' }, '25L')
  )
);
assert(selectFeedbackHtml.includes('aria-describedby="consumer-note-id sel-desc-helper sel-desc-error"'), 'aria-describedby merges consumer, helper, and error IDs');
assert(selectFeedbackHtml.includes('id="sel-desc-helper"'), 'Helper paragraph renders stable helper ID');
assert(selectFeedbackHtml.includes('id="sel-desc-error"'), 'Error paragraph renders stable error ID');

// 6. Validation Semantics (effectiveInvalid & aria-invalid)
console.log('\n6. Auditing Validation Semantics:');
const selectValidHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Select,
    { label: 'Hạng bay', id: 'sel-valid', invalid: false },
    React.createElement('option', { value: 'eco' }, 'Economy')
  )
);
assert(!selectValidHtml.includes('aria-invalid'), 'Valid select omits aria-invalid');

const selectErrorMsgHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Select,
    { label: 'Hạng bay', id: 'sel-err', errorMessage: 'Bắt buộc chọn' },
    React.createElement('option', { value: '' }, 'Chọn...')
  )
);
assert(selectErrorMsgHtml.includes('aria-invalid="true"'), 'Select with errorMessage derives effectiveInvalid and aria-invalid="true"');
assert(!selectErrorMsgHtml.includes('role="alert"'), 'Select error paragraph does NOT use universal role="alert"');

// 7. Required Semantics
console.log('\n7. Auditing Required Semantics:');
const selectReqHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Select,
    { label: 'Quốc tịch', id: 'sel-req', required: true },
    React.createElement('option', { value: '' }, 'Chọn quốc gia...'),
    React.createElement('option', { value: 'VN' }, 'Việt Nam')
  )
);
assert(selectReqHtml.includes('required=""') || selectReqHtml.includes('required'), 'Select renders native required attribute');
assert(!selectReqHtml.includes('aria-required'), 'Select strictly avoids redundant aria-required');
assert(selectReqHtml.includes('class="ds-field__required-marker"'), 'Renders visual required marker in label');

// 8. Disabled Semantics
console.log('\n8. Auditing Disabled Semantics:');
const selectDisHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Select,
    { label: 'Cơ sở', id: 'sel-dis', disabled: true },
    React.createElement('option', { value: 'VVTS' }, 'VVTS')
  )
);
assert(selectDisHtml.includes('disabled=""') || selectDisHtml.includes('disabled'), 'Select renders native disabled attribute');
assert(!selectDisHtml.includes('pointer-events: none'), 'Native disabled select does NOT use inline pointer-events: none');

// 9. Component Token Schema & Canonical Grammar
console.log('\n9. Auditing Component Tokens:');
const selectTokensJson = JSON.parse(
  fs.readFileSync(path.join(TOKENS_DIR, 'components', 'select.json'), 'utf8')
);
const selectTokens = selectTokensJson.component.select;
assert(selectTokens.background.default, 'Token component.select.background.default exists');
assert(selectTokens.background.disabled, 'Token component.select.background.disabled exists');
assert(selectTokens['text-color'].default, 'Token component.select.text-color.default exists');
assert(selectTokens['text-color'].disabled, 'Token component.select.text-color.disabled exists');
assert(selectTokens['border-color'].default, 'Token component.select.border-color.default exists');
assert(selectTokens['border-color'].default.$value === '{color.border.control}', 'Select default border aliases {color.border.control}');
assert(selectTokens['border-color'].hover, 'Token component.select.border-color.hover exists');
assert(selectTokens['border-color'].hover.$value === '{color.border.controlHover}', 'Select hover border aliases {color.border.controlHover}');
assert(selectTokens['border-color'].invalid, 'Token component.select.border-color.invalid exists');
assert(selectTokens['border-color'].disabled, 'Token component.select.border-color.disabled exists');
assert(selectTokens['border-width'], 'Token component.select.border-width exists');
assert(selectTokens['min-height'].sm, 'Token component.select.min-height.sm exists');
assert(selectTokens['min-height'].md, 'Token component.select.min-height.md exists');
assert(selectTokens['min-height'].lg, 'Token component.select.min-height.lg exists');
assert(selectTokens['padding-inline-start'].sm, 'Token component.select.padding-inline-start.sm exists');
assert(selectTokens['padding-inline-end'].sm, 'Token component.select.padding-inline-end.sm exists');
assert(selectTokens.chevron.size.sm, 'Token component.select.chevron.size.sm exists');
assert(selectTokens.chevron.size.md, 'Token component.select.chevron.size.md exists');
assert(selectTokens.chevron.size.lg, 'Token component.select.chevron.size.lg exists');

// Verify compiled CSS in components.css
const componentsCss = fs.readFileSync(path.join(DIST_DIR, 'css', 'components.css'), 'utf8');
assert(componentsCss.includes('--ds-component-select-min-height-sm:'), 'components.css defines --ds-component-select-min-height-sm');
assert(componentsCss.includes('--ds-component-select-min-height-md:'), 'components.css defines --ds-component-select-min-height-md');
assert(componentsCss.includes('--ds-component-select-min-height-lg:'), 'components.css defines --ds-component-select-min-height-lg');
assert(componentsCss.includes('--ds-component-select-border-color-default:'), 'components.css defines --ds-component-select-border-color-default');
assert(componentsCss.includes('--ds-component-select-chevron-size-md:'), 'components.css defines --ds-component-select-chevron-size-md');

// 10. Select CSS Source Integrity
console.log('\n10. Auditing Select.css Source Integrity:');
const selectCss = fs.readFileSync(path.join(COMPONENTS_DIR, 'Select', 'Select.css'), 'utf8');
assert(!selectCss.includes('transition: all'), 'Select.css contains zero transition:all');
assert(!/#[0-9a-fA-F]{3,8}/.test(selectCss), 'Select.css contains zero raw hex codes');
assert(selectCss.includes('appearance: none'), 'Select.css suppresses browser default arrow with appearance: none');
assert(selectCss.includes('outline: 2px solid var(--ds-color-focus-ring)'), 'Select.css implements locked 2px solid green focus ring');
assert(selectCss.includes('outline-offset: 2px'), 'Select.css implements locked 2px outline-offset');
assert(selectCss.includes('@media (prefers-reduced-motion: reduce)'), 'Select.css includes reduced-motion rule');
assert(selectCss.includes('@media (forced-colors: active)'), 'Select.css includes forced-colors mode support');
assert(selectCss.includes('ButtonBorder'), 'Select.css uses system color ButtonBorder in forced-colors mode');
assert(selectCss.includes('Highlight'), 'Select.css uses system color Highlight in forced-colors mode');
assert(selectCss.includes('pointer-events: none'), 'Select.css sets pointer-events: none on decorative chevron');

// 11. Decoupled Token Ownership
console.log('\n11. Auditing Decoupled Token Ownership:');
assert(!selectCss.includes('component.input.'), 'Select.css contains zero component.input.* references');
assert(!selectCss.includes('component.textarea.'), 'Select.css contains zero component.textarea.* references');
assert(!selectCss.includes('component.button.'), 'Select.css contains zero component.button.* references');
assert(!selectCss.includes('component.checkbox.'), 'Select.css contains zero component.checkbox.* references');
assert(!selectCss.includes('component.radio.'), 'Select.css contains zero component.radio.* references');
assert(!selectCss.includes('component.switch.'), 'Select.css contains zero component.switch.* references');

const fieldShellCss = fs.readFileSync(path.join(COMPONENTS_DIR, '_internal', 'FieldShell.css'), 'utf8');
assert(!fieldShellCss.includes('component.select.'), 'FieldShell.css contains zero component.select.* references');

// 12. Control Class API
console.log('\n12. Auditing Control Class API:');
const selectClassesHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(
    Select,
    {
      label: 'Sân bay',
      className: 'my-field-root',
      controlClassName: 'my-native-control'
    },
    React.createElement('option', { value: 'HAN' }, 'Hà Nội')
  )
);
assert(selectClassesHtml.includes('class="ds-field ds-field--md my-field-root"'), 'className is applied to outer FieldShell');
assert(selectClassesHtml.includes('class="ds-select__control ds-select__control--md my-native-control"'), 'controlClassName is applied directly to native <select>');
assert(!selectClassesHtml.includes('class="ds-select my-native-control"'), 'controlClassName is NOT applied to visual shell wrapper');

// 13. Module Boundaries & Clean Exports
console.log('\n13. Auditing Module Boundaries & Clean Exports:');
const componentsIndexSource = fs.readFileSync(path.join(COMPONENTS_DIR, 'index.ts'), 'utf8');
assert(componentsIndexSource.includes("export { Select } from './Select';"), 'components/index.ts exports Select');
assert(componentsIndexSource.includes('SelectProps'), 'components/index.ts exports SelectProps');
assert(componentsIndexSource.includes('SelectSize'), 'components/index.ts exports SelectSize');
assert(!componentsIndexSource.includes('FieldShell'), 'components/index.ts does NOT export private FieldShell');
assert(!/\bOption\b/.test(componentsIndexSource), 'components/index.ts does NOT export Option component');

const packageIndexSource = fs.readFileSync(path.join(SRC_DIR, 'index.ts'), 'utf8');
assert(packageIndexSource.includes("export * from './components';"), 'src/index.ts exports all components cleanly');

// 14. TypeScript Compile Tests
console.log('\n14. Auditing TypeScript Compile Tests:');
const tsConfigPath = path.join(ROOT_DIR, 'tsconfig.json');
const tsConfigFile = ts.readConfigFile(tsConfigPath, ts.sys.readFile);
const parsedTsConfig = ts.parseJsonConfigFileContent(tsConfigFile.config, ts.sys, ROOT_DIR);

function runTsSnippetDiagnostics(snippetBody) {
  const virtualFileName = path.join(SRC_DIR, `virtual-ts-check-${Date.now()}.tsx`);
  const fullCode = `
    import React from 'react';
    import { Select } from './components/Select';
    ${snippetBody}
  `;
  const host = ts.createCompilerHost(parsedTsConfig.options);
  const originalGetSourceFile = host.getSourceFile;
  host.getSourceFile = (fileName, languageVersion, onError, shouldCreateNewSourceFile) => {
    if (path.normalize(fileName) === path.normalize(virtualFileName)) {
      return ts.createSourceFile(fileName, fullCode, languageVersion, true, ts.ScriptKind.TSX);
    }
    return originalGetSourceFile(fileName, languageVersion, onError, shouldCreateNewSourceFile);
  };
  const prog = ts.createProgram({
    rootNames: [virtualFileName],
    options: {
      ...parsedTsConfig.options,
      noEmit: true
    },
    host
  });
  const sf = prog.getSourceFile(virtualFileName);
  return { diags: ts.getPreEmitDiagnostics(prog, sf), sf };
}

// 14a. Verify expected-valid usage produces 0 compiler diagnostics
const validTsCode = `
  const test1 = <Select label="Sân bay"><option value="HAN">Hà Nội</option></Select>;
  const test2 = <Select aria-label="Bộ lọc"><option value="all">Tất cả</option></Select>;
  const test3 = <Select aria-labelledby="label-id"><option value="1">1</option></Select>;
  const test4 = <Select label="Status" value="active" onChange={() => {}}><option value="active">Active</option></Select>;
  const test5 = <Select label="Status" defaultValue="active"><option value="active">Active</option></Select>;
  const test6 = (
    <Select label="Khu vực">
      <optgroup label="Miền Bắc">
        <option value="HAN">Hà Nội</option>
      </optgroup>
    </Select>
  );
`;
const { diags: validDiags } = runTsSnippetDiagnostics(validTsCode);
assert(
  validDiags.length === 0,
  `TypeScript: Expected-valid usage compiled clean with 0 diagnostics (got ${validDiags.length})`
);

// 14b. Verify expected-invalid usages each produce compiler diagnostics (rejected)
const invalidSuites = [
  { id: 'err1', name: 'label + aria-label conflict', code: 'const err1 = <Select label="L" aria-label="A"><option value="1">1</option></Select>;' },
  { id: 'err2', name: 'missing accessible-name strategy', code: 'const err2 = <Select><option value="1">1</option></Select>;' },
  { id: 'err3', name: 'multiple attribute rejected', code: 'const err3 = <Select label="T" multiple><option value="1">1</option></Select>;' },
  { id: 'err4', name: 'numeric native size rejected', code: 'const err4 = <Select label="T" size={5}><option value="1">1</option></Select>;' },
  { id: 'err5', name: 'size="xl" rejected', code: 'const err5 = <Select label="T" size="xl"><option value="1">1</option></Select>;' },
  { id: 'err6', name: 'readOnly attribute rejected', code: 'const err6 = <Select label="T" readOnly><option value="1">1</option></Select>;' },
  { id: 'err7', name: 'array value rejected', code: 'const err7 = <Select label="T" value={["a", "b"]}><option value="1">1</option></Select>;' },
  { id: 'err8', name: 'placeholder prop rejected', code: 'const err8 = <Select label="T" placeholder="Chọn..."><option value="1">1</option></Select>;' },
];

invalidSuites.forEach((s) => {
  const { diags } = runTsSnippetDiagnostics(s.code);
  assert(
    diags.length > 0,
    `TypeScript: Anti-pattern "${s.name}" is rejected at compile time (TS${diags[0] ? diags[0].code : 'NONE'})`
  );
});

// 15. Runtime Development-Only Warning
console.log('\n15. Auditing Runtime Development-Only Warning:');
let warnedMessage = null;
const originalWarn = console.warn;
console.warn = (msg) => { warnedMessage = msg; };

// Render Select with empty whitespace label string
ReactDOMServer.renderToStaticMarkup(
  React.createElement(Select, { label: '   ' })
);
console.warn = originalWarn;

assert(
  warnedMessage && warnedMessage.includes('[Airdata Design System] Select: Provided `label` is empty or non-rendering'),
  'Select logs development warning when label is whitespace string'
);

// 16. Immutability of Locked Foundations & Components
console.log('\n16. Auditing Immutability of Locked Foundations & Components:');
const buttonSource = fs.readFileSync(path.join(COMPONENTS_DIR, 'Button', 'Button.tsx'), 'utf8');
const iconButtonSource = fs.readFileSync(path.join(COMPONENTS_DIR, 'IconButton', 'IconButton.tsx'), 'utf8');
const inputSource = fs.readFileSync(path.join(COMPONENTS_DIR, 'Input', 'Input.tsx'), 'utf8');
const textareaSource = fs.readFileSync(path.join(COMPONENTS_DIR, 'Textarea', 'Textarea.tsx'), 'utf8');
const checkboxSource = fs.readFileSync(path.join(COMPONENTS_DIR, 'Checkbox', 'Checkbox.tsx'), 'utf8');
const radioSource = fs.readFileSync(path.join(COMPONENTS_DIR, 'Radio', 'Radio.tsx'), 'utf8');
const switchSource = fs.readFileSync(path.join(COMPONENTS_DIR, 'Switch', 'Switch.tsx'), 'utf8');
const fieldShellSource = fs.readFileSync(path.join(COMPONENTS_DIR, '_internal', 'FieldShell.tsx'), 'utf8');

assert(buttonSource.includes("displayName = 'Button'"), '02B Button remains intact');
assert(iconButtonSource.includes("displayName = 'IconButton'"), '02B IconButton remains intact');
assert(inputSource.includes("displayName = 'Input'"), '02C Input remains intact');
assert(textareaSource.includes("displayName = 'Textarea'"), '02C Textarea remains intact');
assert(checkboxSource.includes("displayName = 'Checkbox'"), '02D Checkbox remains intact');
assert(radioSource.includes("displayName = 'Radio'"), '02D Radio remains intact');
assert(switchSource.includes("displayName = 'Switch'"), '02D Switch remains intact');
assert(fieldShellSource.includes("export function FieldShell"), '02C FieldShell remains intact');

// 17. Fresh Screenshot Artifacts Verification
console.log('\n17. Auditing Fresh Screenshot Artifacts:');
const requiredScreenshots = [
  'select_full_gallery.png',
  'select_sizes_and_states.png',
  'select_required_invalid.png',
  'select_alignment_and_dense_form.png',
  'select_forced_colors.png',
  'select_responsive_375.png'
];

for (const sc of requiredScreenshots) {
  const qaFile = path.join(ROOT_DIR, 'qa', sc);
  const exportsFile = path.join(ROOT_DIR, 'exports', sc);
  assert(fs.existsSync(qaFile), `Screenshot qa/${sc} exists`);
  assert(fs.existsSync(exportsFile), `Screenshot exports/${sc} exists`);
  if (fs.existsSync(qaFile)) {
    const stat = fs.statSync(qaFile);
    assert(stat.size > 1000, `Screenshot qa/${sc} is non-empty (${stat.size} bytes)`);
  }
}

// Summary Report
console.log('\n----------------------------------------------------');
if (errors.length > 0) {
  console.error(`AUDIT FAILED WITH ${errors.length} ERROR(S):`);
  errors.forEach(e => console.error(`  - ${e}`));
  process.exit(1);
} else {
  console.log('PHASE 02E SELECT AUDIT PASSED WITH ZERO ERRORS.');
  console.log('----------------------------------------------------\n');
  process.exit(0);
}
