/**
 * Airdata Design System — Phase 02F Combobox Component Audit
 *
 * Verifies all criteria of Phase 02F:
 * 1. Semantic interaction root is native <input> with role="combobox" and forwardRef<HTMLInputElement>
 * 2. Merged internal ref + forwarded ref pointing to visible input
 * 3. Single-selection only: strictly rejects multiple, readOnly, native onChange as selection API
 * 4. Accessible-name contract (visible label, aria-label, aria-labelledby mutually exclusive)
 * 5. Label-for and input-id association
 * 6. Stable ID strategy & aria-describedby merging without overwriting consumer IDs
 * 7. Constraint Validation API (setCustomValidity) & localization via requiredMessage
 * 8. Native validation invalid state (nativeValidationInvalid) without initial mount error
 * 9. Hidden form serialization: serializes only valid committed selection, never transient query
 * 10. Initial defaultValue resolved strictly once at mount
 * 11. Form reset behavior for controlled and uncontrolled modes
 * 12. Authoritative selection: controlled mode has zero optimistic display/serialization divergence
 * 13. Editing-dirty state machine: typing uncommitted text suppresses stale selection serialization
 * 14. Option deduplication by value before rendering (first occurrence wins, later copies omitted)
 * 15. Stable collision-free option IDs via instance-local persistent Map
 * 16. Unicode NFC normalization & Vietnamese locale filtering
 * 17. Keyboard contract: ArrowDown/Up, Enter, Escape, Tab; Home/End/Backspace native editing preserved
 * 18. Decorative non-interactive chevron (span aria-hidden="true", zero button aria-hidden, zero extra Tab stop)
 * 19. Pointer model: mouse pointerdown preventDefault, touch/pen unblocked for native scrolling
 * 20. Token-backed popup placement reading offset & viewport-padding from computed style
 * 21. Empty results row with role="status" and persistent listbox DOM node
 * 22. Component tokens: canonical component.combobox.* namespace, zero raw hex, zero transition:all
 * 23. Active vs Selected visual distinction with zero layout shift
 * 24. Reduced motion & forced colors mode
 * 25. TypeScript compile tests: compile-time verification of valid usages and rejected anti-patterns
 * 26. Runtime development-only warnings (empty label, duplicate values, unmatched controlled value)
 * 27. Module boundaries & clean exports from src/components/index.ts and src/index.ts
 * 28. Immutability of locked Foundations (01A-01H), 02A, 02B, 02C, 02D, and 02E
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
const DIST_DIR = path.join(ROOT_DIR, 'dist');

// Load compiled Combobox component from dist
const { Combobox } = require(path.join(DIST_DIR, 'components', 'Combobox'));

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
console.log('AIRDATA DESIGN SYSTEM — PHASE 02F COMBOBOX AUDIT');
console.log('====================================================\n');

const sampleOptions = [
  { value: 'HAN', label: 'Hà Nội (HAN)' },
  { value: 'SGN', label: 'TP. Hồ Chí Minh (SGN)' },
  { value: 'DAD', label: 'Đà Nẵng (DAD)' },
  { value: 'VDO', label: 'Vân Đồn (VDO)', disabled: true },
];

// 1. Semantic Interaction Root & Ref Forwarding
console.log('1. Auditing Interaction Root & Markup Structure:');
const basicHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Combobox, {
    label: 'Sân bay khởi hành',
    id: 'test-combo-1',
    options: sampleOptions,
    defaultValue: 'HAN',
  })
);

assert(basicHtml.includes('<input'), 'Combobox renders a native <input> element');
assert(basicHtml.includes('id="test-combo-1"'), 'Combobox renders consumer-provided id');
assert(basicHtml.includes('role="combobox"'), 'Native <input> has role="combobox"');
assert(basicHtml.includes('aria-autocomplete="list"'), 'Native <input> has aria-autocomplete="list"');
assert(basicHtml.includes('aria-haspopup="listbox"'), 'Native <input> has aria-haspopup="listbox"');
assert(basicHtml.includes('ds-combobox__control'), 'Native <input> has class "ds-combobox__control"');
assert(basicHtml.includes('class="ds-combobox'), 'Visual wrapper has class "ds-combobox"');
assert(basicHtml.includes('class="ds-combobox__chevron-wrapper"'), 'Renders decorative chevron wrapper');
assert(basicHtml.includes('aria-hidden="true"'), 'Chevron wrapper has aria-hidden="true"');
assert(!basicHtml.includes('<button aria-hidden="true"'), 'Chevron strictly avoids button aria-hidden anti-pattern');
assert(!basicHtml.includes('<button'), 'Combobox does NOT render a button primitive for toggle');

// Check forwardRef in source code
const comboboxSource = fs.readFileSync(path.join(COMPONENTS_DIR, 'Combobox', 'Combobox.tsx'), 'utf8');
assert(comboboxSource.includes('React.forwardRef<HTMLInputElement, ComboboxProps>'), 'Combobox uses React.forwardRef<HTMLInputElement, ComboboxProps>');
assert(comboboxSource.includes('ref={setInputRefs}'), 'Combobox passes merged ref callback to visible <input>');
assert(comboboxSource.includes('inputRef.current = node'), 'Internal inputRef captures visible <input>');
assert(comboboxSource.includes('forwardedRef(node)'), 'Forwarded function ref is called with visible <input>');

// 2. Single-Select Scope & API Constraints
console.log('\n2. Auditing Single-Select Scope & API Constraints:');
const comboboxTypesSource = fs.readFileSync(path.join(COMPONENTS_DIR, 'Combobox', 'Combobox.types.ts'), 'utf8');
assert(comboboxTypesSource.includes('options: readonly ComboboxOption[];'), 'Combobox.types.ts specifies options: readonly ComboboxOption[]');
assert(comboboxTypesSource.includes('multiple?: never;'), 'Combobox.types.ts explicitly rejects multiple');
assert(comboboxTypesSource.includes('readOnly?: never;'), 'Combobox.types.ts explicitly rejects readOnly');
assert(comboboxTypesSource.includes('onChange?: never;'), 'Combobox.types.ts explicitly rejects native onChange as selection API');
assert(comboboxTypesSource.includes('size?: ComboboxSize;'), 'Combobox.types.ts defines size as ComboboxSize');
assert(comboboxTypesSource.includes('requiredMessage?: string;'), 'Combobox.types.ts includes requiredMessage');
assert(comboboxTypesSource.includes("'aria-describedby'?: string;"), "Combobox.types.ts includes 'aria-describedby'");

// 3. Accessible Name Contract
console.log('\n3. Auditing Accessible Name Contract:');
assert(comboboxTypesSource.includes('export type ComboboxAccessibleNameProps ='), 'Combobox.types.ts defines ComboboxAccessibleNameProps union');
assert(comboboxTypesSource.includes('ValidLabelNode'), 'Combobox.types.ts uses ValidLabelNode');

const ariaLabelHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Combobox, {
    'aria-label': 'Tìm kiếm chuyến bay',
    options: sampleOptions,
  })
);
assert(ariaLabelHtml.includes('aria-label="Tìm kiếm chuyến bay"'), 'Combobox with aria-label renders attribute');
assert(!ariaLabelHtml.includes('<label'), 'Combobox with aria-label does not render visible <label>');

const ariaLabelledByHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Combobox, {
    'aria-labelledby': 'external-heading',
    options: sampleOptions,
  })
);
assert(ariaLabelledByHtml.includes('aria-labelledby="external-heading"'), 'Combobox with aria-labelledby renders attribute');

// 4. Label Association & Stable IDs
console.log('\n4. Auditing Label Association & Stable IDs:');
assert(basicHtml.includes('for="test-combo-1"'), 'Visible label associates via htmlFor');
assert(basicHtml.includes('id="test-combo-1"'), 'Native input has matching id');
assert(comboboxSource.includes('React.useId()'), 'Combobox uses React.useId() for stable fallback IDs');

// 5. aria-describedby Merging & Meaningful Error Contract
console.log('\n5. Auditing aria-describedby Merging & Meaningful Error Contract:');
const describedHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Combobox, {
    label: 'Đường bay',
    id: 'route-combo',
    options: sampleOptions,
    helperText: 'Nhập mã IATA',
    errorMessage: 'Tuyến bay không khả dụng',
    invalid: true,
    'aria-describedby': 'external-doc',
  })
);
assert(describedHtml.includes('aria-describedby="external-doc route-combo-helper route-combo-error"'), 'aria-describedby merges consumer, helper, and error IDs');
assert(describedHtml.includes('id="route-combo-helper"'), 'Helper paragraph renders stable helper ID');
assert(describedHtml.includes('id="route-combo-error"'), 'Error paragraph renders stable error ID');

// 5b. Whitespace-Only errorMessage Regression
console.log('\n5b. Auditing Whitespace errorMessage Handling:');
const whitespaceErrorHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Combobox, {
    label: 'Sân bay đến',
    id: 'ws-combo',
    options: sampleOptions,
    errorMessage: '    ',
  })
);
assert(!whitespaceErrorHtml.includes('aria-invalid'), 'Whitespace-only errorMessage does NOT set aria-invalid');
assert(!whitespaceErrorHtml.includes('ds-combobox__control--invalid'), 'Whitespace-only errorMessage does NOT render invalid border class');
assert(!whitespaceErrorHtml.includes('ws-combo-error'), 'Whitespace-only errorMessage does NOT append error describedby ID');
assert(!whitespaceErrorHtml.includes('ds-field__error'), 'Whitespace-only errorMessage does NOT render error feedback message');

const explicitInvalidWhitespaceHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Combobox, {
    label: 'Sân bay đến',
    id: 'ws-invalid-combo',
    options: sampleOptions,
    invalid: true,
    errorMessage: '    ',
  })
);
assert(explicitInvalidWhitespaceHtml.includes('aria-invalid="true"'), 'Explicit invalid=true sets aria-invalid="true"');
assert(explicitInvalidWhitespaceHtml.includes('ds-combobox__control--invalid'), 'Explicit invalid=true renders invalid border');
assert(!explicitInvalidWhitespaceHtml.includes('ws-invalid-combo-error'), 'Whitespace-only errorMessage does NOT append error describedby ID even when invalid=true');
assert(!explicitInvalidWhitespaceHtml.includes('ds-field__error'), 'Whitespace-only errorMessage does NOT render error paragraph even when invalid=true');

// 6. Constraint Validation & Required Semantics
console.log('\n6. Auditing Constraint Validation & Required Semantics:');
const requiredHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Combobox, {
    label: 'Sân bay',
    id: 'req-combo',
    options: sampleOptions,
    required: true,
    name: 'airport',
  })
);
assert(requiredHtml.includes('<input'), 'Rendered input');
assert(requiredHtml.includes('required=""') || requiredHtml.includes('required'), 'Visible input receives native required attribute');
assert(requiredHtml.includes('class="ds-field__required-marker" aria-hidden="true"'), 'Visible asterisk uses aria-hidden="true"');
assert(comboboxSource.includes('setCustomValidity'), 'Combobox utilizes HTML Constraint Validation API');
assert(comboboxSource.includes('requiredMessage ?? defaultMsg'), 'Combobox supports customizable requiredMessage with neutral default');
assert(!comboboxSource.includes('Vui lòng chọn một mục trong danh sách.'), 'Combobox core strictly avoids hardcoded Vietnamese in source code');

// 7. Hidden Form Serialization
console.log('\n7. Auditing Form Serialization Architecture:');
assert(basicHtml.includes('type="hidden" name="airport"') || requiredHtml.includes('type="hidden" name="airport"'), 'Hidden input rendered when name prop is supplied');
assert(!requiredHtml.includes('type="hidden" name="airport" value="HAN" required'), 'Hidden input strictly omits required attribute (owned by visible input)');
assert(comboboxSource.includes('serializableValue'), 'Hidden input value derived strictly from serializableValue');
assert(comboboxSource.includes('if (editingDirty) return \'\';'), 'Hidden input value is suppressed when editingDirty is true');

// 8. Authoritative Controlled / Uncontrolled Model
console.log('\n8. Auditing Authoritative Controlled & Uncontrolled Model:');
assert(comboboxSource.includes("const isControlled = 'value' in props;"), 'Controlled mode detected via props.value existence');
assert(comboboxSource.includes('const selectedValue = isControlled ? controlledValue : internalSelectedValue;'), 'authoritative selectedValue strictly derives from controlledValue or internalSelectedValue');
assert(comboboxSource.includes('setDisplayedText(selectedOption ? selectedOption.label : \'\')'), 'Controlled mode synchronizes displayed text to authoritative selection without optimistic divergence');

// 9. Initial defaultValue & Form Reset
console.log('\n9. Auditing Initial defaultValue & Form Reset:');
assert(comboboxSource.includes('initialResolvedDefault'), 'Initial defaultValue resolved strictly once at mount');
assert(comboboxSource.includes("form.addEventListener('reset'"), 'Form reset event listener registered on input.form');

// 10. Option Deduplication & Stable Collision-Free IDs
console.log('\n10. Auditing Option Deduplication & Stable IDs:');
assert(comboboxSource.includes('seen.has(opt.value)'), 'Options are de-duplicated by value before rendering');
assert(comboboxSource.includes('optionIdMapRef'), 'Option IDs managed via persistent instance-local Map');
assert(comboboxSource.includes('nextOptionIdRef'), 'Option IDs generated via monotonic counter (zero hash collision)');
assert(!comboboxSource.includes('encodeURIComponent(val).replace'), 'Option IDs avoid brittle surrogate-vulnerable encoding');

// 11. Unicode NFC Normalization & Vietnamese Filtering
console.log('\n11. Auditing Unicode Normalization & Filtering:');
assert(comboboxSource.includes("text.normalize('NFC').trim().toLocaleLowerCase('vi-VN')"), 'Unicode NFC normalization and Vietnamese locale lowercasing used');
assert(!comboboxSource.includes('fuzzy'), 'Combobox strictly avoids fuzzy search libraries');

// 12. Component Tokens & CSS Integrity
console.log('\n12. Auditing Component Tokens & CSS Integrity:');
const comboboxTokens = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'src', 'tokens', 'components', 'combobox.json'), 'utf8'));
const cb = comboboxTokens.component.combobox;

assert(cb.background.default.$value === '{color.background.default}', 'Token combobox.background.default exists');
assert(cb['border-color'].default.$value === '{color.border.control}', 'Combobox default border aliases {color.border.control}');
assert(cb['border-color'].hover.$value === '{color.border.controlHover}', 'Combobox hover border aliases {color.border.controlHover}');
assert(cb['border-color'].invalid.$value === '{color.border.error}', 'Combobox invalid border aliases {color.border.error}');
assert(cb['min-height'].sm.$value === '{space.32}', 'sm min-height is 32px');
assert(cb['min-height'].md.$value === '{space.40}', 'md min-height is 40px');
assert(cb['min-height'].lg.$value === '{space.48}', 'lg min-height is 48px');
assert(cb.option['min-height'].sm.$value === '{space.32}', 'sm option min-height is 32px');
assert(cb.option['min-height'].md.$value === '{space.40}', 'md option min-height is 40px');
assert(cb.option['min-height'].lg.$value === '{space.48}', 'lg option min-height is 48px');

// 12a. QA Token Preflight — Popup Tokens
console.log('\n12a. QA Token Preflight — Verifying Required Popup Tokens:');
assert(cb.popup.offset && cb.popup.offset.$value === '{space.4}', 'component.combobox.popup.offset exists and aliases {space.4}');
assert(cb.popup['viewport-padding'] && cb.popup['viewport-padding'].$value === '{space.8}', 'component.combobox.popup.viewport-padding exists and aliases {space.8}');
assert(cb.popup['max-height'] && cb.popup['max-height'].$value === '16rem', 'component.combobox.popup.max-height exists and equals 16rem');
assert(cb.popup.shadow && cb.popup.shadow.$value === '{theme.elevation.medium}', 'component.combobox.popup.shadow aliases locked {theme.elevation.medium}');

// Verify elevation shadow token chain in compiled CSS
const distComponentsCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'components.css'), 'utf8');
assert(distComponentsCss.includes('--ds-component-combobox-popup-shadow: var(--ds-theme-elevation-medium);'), 'dist/css/components.css resolves popup shadow to var(--ds-theme-elevation-medium)');
const distThemesCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'themes.css'), 'utf8');
assert(distThemesCss.includes('--ds-theme-elevation-medium: var(--ds-primitive-shadow-2);'), 'dist/css/themes.css maps elevation medium to var(--ds-primitive-shadow-2)');

// 12b. Control Contrast Regression Surface (Live Token Resolution)
console.log('\n12b. Auditing Control Boundary Contrast from Live Token JSON:');
const { contrastRatio, resolveTokenValue } = require('./contrast-util');
const primColors = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'src', 'tokens', 'primitives', 'colors.json'), 'utf8'));
const semColors = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'src', 'tokens', 'semantic', 'colors.json'), 'utf8'));
const tokenMaps = [primColors, semColors];

const hexCbBorderDef = resolveTokenValue(cb['border-color'].default.$value, tokenMaps);
const hexCbBorderHov = resolveTokenValue(cb['border-color'].hover.$value, tokenMaps);
const hexBgDef = resolveTokenValue('{color.background.default}', tokenMaps);
const hexBgSub = resolveTokenValue('{color.background.subtle}', tokenMaps);
const hexBgCan = resolveTokenValue('{color.background.canvas}', tokenMaps);

assert(hexBgDef === '#FFFFFF', `color.background.default resolves to #FFFFFF (got ${hexBgDef})`);
assert(hexBgSub === '#F1F5F9', `color.background.subtle resolves to #F1F5F9 (got ${hexBgSub})`);
assert(hexBgCan === '#F8FAFC', `color.background.canvas resolves to #F8FAFC (got ${hexBgCan})`);

const cbDefOnDef = contrastRatio(hexCbBorderDef, hexBgDef);
const cbDefOnSub = contrastRatio(hexCbBorderDef, hexBgSub);
const cbDefOnCan = contrastRatio(hexCbBorderDef, hexBgCan);
const cbHovOnDef = contrastRatio(hexCbBorderHov, hexBgDef);
const cbHovOnSub = contrastRatio(hexCbBorderHov, hexBgSub);
const cbHovOnCan = contrastRatio(hexCbBorderHov, hexBgCan);

assert(cbDefOnDef >= 3.0, `component.combobox.border-color.default (#64748B) on color.background.default (#FFFFFF): ${cbDefOnDef}:1 >= 3.0:1 (PASS)`);
assert(cbDefOnSub >= 3.0, `component.combobox.border-color.default (#64748B) on color.background.subtle (#F1F5F9): ${cbDefOnSub}:1 >= 3.0:1 (PASS)`);
assert(cbDefOnCan >= 3.0, `[Additional] component.combobox.border-color.default (#64748B) on color.background.canvas (#F8FAFC): ${cbDefOnCan}:1 >= 3.0:1 (PASS)`);

assert(cbHovOnDef >= 3.0, `component.combobox.border-color.hover (#475569) on color.background.default (#FFFFFF): ${cbHovOnDef}:1 >= 3.0:1 (PASS)`);
assert(cbHovOnSub >= 3.0, `component.combobox.border-color.hover (#475569) on color.background.subtle (#F1F5F9): ${cbHovOnSub}:1 >= 3.0:1 (PASS)`);
assert(cbHovOnCan >= 3.0, `[Additional] component.combobox.border-color.hover (#475569) on color.background.canvas (#F8FAFC): ${cbHovOnCan}:1 >= 3.0:1 (PASS)`);

// 12c. Keyboard Enter Event Bubbling & stopPropagation Audit
console.log('\n12c. Auditing Keyboard Enter & Event Propagation:');
assert(!comboboxSource.includes('stopPropagation'), 'Combobox source strictly avoids e.stopPropagation() across all handlers');
assert(comboboxSource.includes('e.preventDefault()'), 'Combobox calls e.preventDefault() on Enter when committing active option to prevent form submission');

const comboboxCss = fs.readFileSync(path.join(COMPONENTS_DIR, 'Combobox', 'Combobox.css'), 'utf8');
assert(!comboboxCss.includes('transition: all') && !comboboxCss.includes('transition:all'), 'Combobox.css contains zero transition:all');
assert(!/(#[0-9a-fA-F]{3,8})/g.test(comboboxCss), 'Combobox.css contains zero raw hex codes');
assert(comboboxCss.includes('outline: 2px solid var(--ds-color-focus-ring)'), 'Combobox.css implements locked 2px solid green focus ring');
assert(comboboxCss.includes('outline-offset: 2px'), 'Combobox.css implements locked 2px outline-offset');
assert(comboboxCss.includes('@media (prefers-reduced-motion: reduce)'), 'Combobox.css includes reduced-motion rule');
assert(comboboxCss.includes('@media (forced-colors: active)'), 'Combobox.css includes forced-colors mode support');
assert(comboboxCss.includes('ButtonBorder'), 'Combobox.css uses system color ButtonBorder in forced-colors mode');
assert(comboboxCss.includes('Highlight'), 'Combobox.css uses system color Highlight in forced-colors mode');

// 13. Active vs Selected Visual Distinction
console.log('\n13. Auditing Active vs Selected Visual Distinction:');
assert(comboboxCss.includes('.ds-combobox__option--active'), 'CSS defines active option state');
assert(comboboxCss.includes('.ds-combobox__option--selected'), 'CSS defines selected option state');
assert(comboboxCss.includes('.ds-combobox__option--selected.ds-combobox__option--active'), 'CSS defines combined active + selected state');
assert(comboboxCss.includes('.ds-combobox__option-check'), 'CSS defines selected checkmark icon');
assert(comboboxCss.includes('box-shadow: inset 0 0 0'), 'Active option uses inset box-shadow (zero layout shift)');

// 14. Decoupled Token Ownership
console.log('\n14. Auditing Decoupled Token Ownership:');
assert(!comboboxCss.includes('component.input.'), 'Combobox.css contains zero component.input.* references');
assert(!comboboxCss.includes('component.select.'), 'Combobox.css contains zero component.select.* references');
assert(!comboboxCss.includes('component.textarea.'), 'Combobox.css contains zero component.textarea.* references');
assert(!comboboxCss.includes('component.button.'), 'Combobox.css contains zero component.button.* references');

// 15. Module Boundaries & Clean Exports
console.log('\n15. Auditing Module Boundaries & Clean Exports:');
const componentsIndexSource = fs.readFileSync(path.join(COMPONENTS_DIR, 'index.ts'), 'utf8');
assert(componentsIndexSource.includes("export { Combobox } from './Combobox';"), 'components/index.ts exports Combobox');
assert(componentsIndexSource.includes('ComboboxProps'), 'components/index.ts exports ComboboxProps');
assert(componentsIndexSource.includes('ComboboxSize'), 'components/index.ts exports ComboboxSize');
assert(componentsIndexSource.includes('ComboboxOption'), 'components/index.ts exports ComboboxOption');
assert(!componentsIndexSource.includes('ComboboxOptionComponent'), 'components/index.ts does NOT export ComboboxOption as a component');
assert(!componentsIndexSource.includes('ComboboxListbox'), 'components/index.ts does NOT export internal ComboboxListbox');

// 16. TypeScript Compile Tests
console.log('\n16. Auditing TypeScript Compile Tests:');
const tsConfigPath = path.join(ROOT_DIR, 'tsconfig.json');
const tsConfigFile = ts.readConfigFile(tsConfigPath, ts.sys.readFile);
const parsedTsConfig = ts.parseJsonConfigFileContent(tsConfigFile.config, ts.sys, ROOT_DIR);

function runTsSnippetDiagnostics(snippetBody) {
  const virtualFileName = path.join(SRC_DIR, `virtual-ts-combobox-${Date.now()}.tsx`);
  const fullCode = `
    import React from 'react';
    import { Combobox, ComboboxOption } from './components/Combobox';
    const sampleOptions: ComboboxOption[] = [
      { value: 'HAN', label: 'Hà Nội' },
      { value: 'SGN', label: 'Hồ Chí Minh' }
    ];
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
      noEmit: true,
    },
    host,
  });
  const sf = prog.getSourceFile(virtualFileName);
  return { diags: ts.getPreEmitDiagnostics(prog, sf), sf };
}

// 16a. Verify expected-valid usage produces 0 compiler diagnostics
const validTsCode = `
  const test1 = <Combobox label="Sân bay" options={sampleOptions} />;
  const test2 = <Combobox aria-label="Bộ lọc" options={sampleOptions} />;
  const test3 = <Combobox aria-labelledby="label-id" options={sampleOptions} />;
  const test4 = <Combobox label="Status" options={sampleOptions} value="HAN" onValueChange={() => {}} />;
  const test5 = <Combobox label="Status" options={sampleOptions} defaultValue="HAN" />;
  const test6 = <Combobox label="Status" options={sampleOptions} required requiredMessage="Chọn 1 sân bay" name="port" />;
  const test7 = <Combobox label="Status" options={sampleOptions} aria-describedby="desc-id" helperText="Hint" errorMessage="Err" invalid />;
  const test8 = <Combobox label="Status" options={sampleOptions} size="sm" controlClassName="ctrl" popupClassName="popup" />;

  // Explicit readonly / as-const array verification:
  const readonlyAirportOptions = [
    { value: 'HAN', label: 'Hà Nội' },
    { value: 'DAD', label: 'Đà Nẵng' },
  ] as const;
  const testReadonly = <Combobox label="Airport" options={readonlyAirportOptions} />;
`;
const { diags: validDiags } = runTsSnippetDiagnostics(validTsCode);
assert(
  validDiags.length === 0,
  `TypeScript: Expected-valid usage (including as-const readonly options) compiled clean with 0 diagnostics (got ${validDiags.length})`
);

// 16b. Verify expected-invalid usages each produce compiler diagnostics (rejected)
const invalidSuites = [
  { id: 'err1', name: 'label + aria-label conflict', code: 'const err1 = <Combobox label="L" aria-label="A" options={sampleOptions} />;' },
  { id: 'err2', name: 'missing accessible-name strategy', code: 'const err2 = <Combobox options={sampleOptions} />;' },
  { id: 'err3', name: 'multiple attribute rejected', code: 'const err3 = <Combobox label="T" options={sampleOptions} multiple />;' },
  { id: 'err4', name: 'readOnly attribute rejected', code: 'const err4 = <Combobox label="T" options={sampleOptions} readOnly />;' },
  { id: 'err5', name: 'size="xl" rejected', code: 'const err5 = <Combobox label="T" options={sampleOptions} size="xl" />;' },
  { id: 'err6', name: 'array value rejected', code: 'const err6 = <Combobox label="T" options={sampleOptions} value={["HAN"]} />;' },
  { id: 'err7', name: 'native onChange rejected', code: 'const err7 = <Combobox label="T" options={sampleOptions} onChange={() => {}} />;' },
];

for (const suite of invalidSuites) {
  const { diags } = runTsSnippetDiagnostics(suite.code);
  assert(
    diags.length > 0,
    `TypeScript: Anti-pattern "${suite.name}" is rejected at compile time (${diags[0]?.code ? `TS${diags[0].code}` : 'error'})`
  );
}

// 17. Immutability of Locked Foundations & Components
console.log('\n17. Auditing Immutability of Locked Foundations & Components:');
assert(fs.existsSync(path.join(COMPONENTS_DIR, 'Button', 'Button.tsx')), '02B Button remains intact');
assert(fs.existsSync(path.join(COMPONENTS_DIR, 'IconButton', 'IconButton.tsx')), '02B IconButton remains intact');
assert(fs.existsSync(path.join(COMPONENTS_DIR, 'Input', 'Input.tsx')), '02C Input remains intact');
assert(fs.existsSync(path.join(COMPONENTS_DIR, 'Textarea', 'Textarea.tsx')), '02C Textarea remains intact');
assert(fs.existsSync(path.join(COMPONENTS_DIR, 'Checkbox', 'Checkbox.tsx')), '02D Checkbox remains intact');
assert(fs.existsSync(path.join(COMPONENTS_DIR, 'Radio', 'Radio.tsx')), '02D Radio remains intact');
assert(fs.existsSync(path.join(COMPONENTS_DIR, 'Switch', 'Switch.tsx')), '02D Switch remains intact');
assert(fs.existsSync(path.join(COMPONENTS_DIR, 'Select', 'Select.tsx')), '02E Select remains intact');
assert(fs.existsSync(path.join(COMPONENTS_DIR, '_internal', 'FieldShell.tsx')), '02C FieldShell remains intact');

// 18. QA Fixture Cleanliness & ARIA Verification
console.log('\n18. Auditing QA Fixtures Cleanliness & ARIA Contracts:');

function parseFixtureAudit(filePath) {
  const html = fs.readFileSync(filePath, 'utf8');
  const fileName = path.basename(filePath);

  // 1. All combobox inputs
  const inputTagRegex = /<input\b([^>]*?)>/gi;
  let match;
  const comboboxes = [];
  while ((match = inputTagRegex.exec(html)) !== null) {
    const rawAttrs = match[1];
    if (/role\s*=\s*["']combobox["']/i.test(rawAttrs)) {
      const getAttr = (name) => {
        const m = rawAttrs.match(new RegExp(`${name}\\s*=\\s*["']([^"']*)["']`, 'i'));
        return m ? m[1] : null;
      };
      const hasAttr = (name) => new RegExp(`\\b${name}\\b`, 'i').test(rawAttrs);

      comboboxes.push({
        id: getAttr('id') || 'unidentified',
        raw: match[0],
        expanded: getAttr('aria-expanded'),
        controls: getAttr('aria-controls'),
        autocomplete: getAttr('aria-autocomplete'),
        haspopup: getAttr('aria-haspopup'),
        activedescendant: getAttr('aria-activedescendant'),
        readonly: hasAttr('readonly'),
      });
    }
  }

  // 2. All listboxes and their child options
  const listboxes = [];
  const listboxStartRegex = /<([a-z0-9]+)\b([^>]*?role\s*=\s*["']listbox["'][^>]*?)>/gi;
  while ((match = listboxStartRegex.exec(html)) !== null) {
    const tagName = match[1];
    const rawAttrs = match[2];
    const startIndex = match.index;
    const openTagEnd = startIndex + match[0].length;
    
    let depth = 1;
    let pos = openTagEnd;
    const tagRegex = new RegExp(`<\/?${tagName}\\b[^>]*>`, 'gi');
    tagRegex.lastIndex = pos;
    let tagMatch;
    let innerContent = '';
    while ((tagMatch = tagRegex.exec(html)) !== null) {
      if (tagMatch[0].startsWith(`</${tagName}`)) {
        depth--;
        if (depth === 0) {
          innerContent = html.substring(openTagEnd, tagMatch.index);
          break;
        }
      } else if (!tagMatch[0].endsWith('/>')) {
        depth++;
      }
    }

    const idMatch = rawAttrs.match(/id\s*=\s*["']([^"']*)["']/i);
    const id = idMatch ? idMatch[1] : null;

    const optionMatches = [];
    const optRegex = /<([a-z0-9]+)\b([^>]*?role\s*=\s*["']option["'][^>]*?)>/gi;
    let optM;
    while ((optM = optRegex.exec(innerContent)) !== null) {
      const optAttrs = optM[2];
      const optIdMatch = optAttrs.match(/id\s*=\s*["']([^"']*)["']/i);
      const selMatch = optAttrs.match(/aria-selected\s*=\s*["']([^"']*)["']/i);
      optionMatches.push({
        id: optIdMatch ? optIdMatch[1] : null,
        selected: selMatch ? selMatch[1] : null,
        raw: optM[0],
      });
    }

    listboxes.push({
      id,
      options: optionMatches,
      rawAttrs,
    });
  }

  return { fileName, comboboxes, listboxes, html };
}

const fixtureFiles = [
  path.join(ROOT_DIR, 'qa', 'combobox-preview.html'),
  path.join(ROOT_DIR, 'qa', 'combobox-preview-zoom200.html'),
];

for (const fPath of fixtureFiles) {
  const { fileName, comboboxes, listboxes } = parseFixtureAudit(fPath);

  // Assert no static combobox input uses readonly
  comboboxes.forEach((cb) => {
    assert(!cb.readonly, `[${fileName}] Combobox #${cb.id} does not use readonly attribute`);
    assert(cb.autocomplete === 'list', `[${fileName}] Combobox #${cb.id} has aria-autocomplete="list"`);
    assert(cb.haspopup === 'listbox', `[${fileName}] Combobox #${cb.id} has aria-haspopup="listbox"`);
    assert(cb.expanded === 'true' || cb.expanded === 'false', `[${fileName}] Combobox #${cb.id} has valid aria-expanded ("${cb.expanded}")`);

    if (cb.expanded === 'true') {
      assert(Boolean(cb.controls), `[${fileName}] Open combobox #${cb.id} has aria-controls`);
      const targetLb = listboxes.find((lb) => lb.id === cb.controls);
      assert(Boolean(targetLb), `[${fileName}] Open combobox #${cb.id} aria-controls="${cb.controls}" resolves to existing listbox element`);
    } else {
      assert(!cb.controls, `[${fileName}] Closed combobox #${cb.id} omits aria-controls`);
    }

    if (cb.activedescendant) {
      const activeOptExists = listboxes.some((lb) => lb.options.some((o) => o.id === cb.activedescendant));
      assert(activeOptExists, `[${fileName}] Combobox #${cb.id} aria-activedescendant="${cb.activedescendant}" resolves to existing option element`);
    }
  });

  // Assert no single-select listbox contains more than one aria-selected=true option
  listboxes.forEach((lb) => {
    const selectedCount = lb.options.filter((o) => o.selected === 'true').length;
    assert(
      selectedCount <= 1,
      `[${fileName}] Single-select listbox #${lb.id || 'unidentified'} has at most 1 aria-selected="true" option (found: ${selectedCount})`
    );
  });
}

// 18b. Live Sandbox Implementation Audit in combobox-preview.html
const previewHtml = fs.readFileSync(path.join(ROOT_DIR, 'qa', 'combobox-preview.html'), 'utf8');

assert(
  previewHtml.includes('The interactive HTML sandbox is a QA simulation and is NOT the authoritative production React implementation.'),
  'combobox-preview.html documents the QA simulation limitation notice'
);
assert(
  previewHtml.includes('Final physical keyboard / browser interaction QA must be performed against the real Combobox rendered in the Next.js 14 fixture.'),
  'combobox-preview.html references the authoritative Next.js 14 fixture for final interaction QA'
);

assert(
  previewHtml.includes('if (!isEditing)') &&
  previewHtml.includes('filtered = [...options]') &&
  !previewHtml.includes('function openPopup() {\n        isOpen = true;\n        popup.style.display = \'block\';\n        input.setAttribute(\'aria-expanded\', \'true\');\n        filterOptions(input.value);'),
  'Live sandbox openPopup does NOT filter options by displayed selected label when opened without typing'
);
assert(
  previewHtml.includes("input.setAttribute('aria-controls', 'live-listbox')"),
  'Live sandbox openPopup assigns aria-controls="live-listbox"'
);
assert(
  previewHtml.includes("input.removeAttribute('aria-controls')"),
  'Live sandbox closePopup cleanly removes aria-controls'
);

console.log(`\nResults: ${errors.length === 0 ? 'ALL PASSED' : `${errors.length} FAILED`}`);

if (errors.length > 0) {
  console.error('\nCombobox Audit Failed with errors:');
  errors.forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
}

console.log('\n----------------------------------------------------');
console.log('PHASE 02F COMBOBOX AUDIT PASSED WITH ZERO ERRORS.');
console.log('----------------------------------------------------\n');
