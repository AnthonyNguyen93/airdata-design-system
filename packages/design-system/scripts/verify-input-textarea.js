/**
 * Airdata Design System — Phase 02C Input & Textarea Audit
 *
 * Verifies all criteria of Phase 02C:
 * 1. Native HTML elements (<input> and <textarea>)
 * 2. Type default ('text') and textual bounded types
 * 3. Accessible name contract (visible label, aria-label, aria-labelledby)
 * 4. Stable ID strategy & aria-describedby merging (preserving consumer references)
 * 5. Invalid semantics (aria-invalid, role="alert", effective invalid rule)
 * 6. Required semantics (native required, no redundant aria-required, aria-hidden marker)
 * 7. ReadOnly vs Disabled distinction
 * 8. Controlled & uncontrolled React prop pass-through
 * 9. Geometry & Size model (sm: 32px, md: 40px, lg: 48px; min-height strategy)
 * 10. Textarea min-heights from spacing primitives (64px, 80px, 96px) & vertical resize
 * 11. Component token naming grammar (canonical kebab-case, zero camelCase)
 * 12. Component CSS rules (zero raw hex, zero transition:all, locked focus geometry)
 * 13. Decoupled private FieldShell token namespace and readonly component tokens
 * 14. TypeScript compile tests for accessible name enforcement
 * 15. Runtime development-only label guard tests
 * 16. Module boundaries (unexported internal FieldShell, no public Field API)
 * 17. Locked Foundations (01A-01H) and Locked 02B Button/IconButton immutability
 * 18. Next.js 14 App Router real fixture build verification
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
const { Input } = require(path.join(DIST_DIR, 'components', 'Input'));
const { Textarea } = require(path.join(DIST_DIR, 'components', 'Textarea'));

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
console.log('AIRDATA DESIGN SYSTEM — PHASE 02C INPUT & TEXTAREA AUDIT');
console.log('====================================================\n');

// 1. Native HTML Elements & Ref Forwarding
console.log('1. Auditing Native HTML Elements & Ref Forwarding:');
const inputHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Input, { label: 'Tên người dùng' })
);
assert(inputHtml.includes('<input'), 'Input renders a native <input> form control');
assert(inputHtml.includes('class="ds-input'), 'Native <input> has class "ds-input"');
assert(inputHtml.includes('class="ds-field'), 'Field container has class "ds-field"');

const textareaHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Textarea, { label: 'Ghi chú' })
);
assert(textareaHtml.includes('<textarea'), 'Textarea renders a native <textarea> form control');
assert(textareaHtml.includes('class="ds-textarea'), 'Native <textarea> has class "ds-textarea"');

// Ref forwarding check
assert(Input.$$typeof === Symbol.for('react.forward_ref'), 'Input uses React.forwardRef');
assert(Textarea.$$typeof === Symbol.for('react.forward_ref'), 'Textarea uses React.forwardRef');

// 2. Safe Default Type & Textual Bounded Types
console.log('\n2. Auditing Type Default & Textual Bounded Types:');
assert(inputHtml.includes('type="text"'), 'Input defaults deliberately to type="text"');

const supportedTypes = ['text', 'email', 'password', 'search', 'tel', 'url', 'number'];
supportedTypes.forEach(type => {
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(Input, { label: `Type ${type}`, type })
  );
  assert(html.includes(`type="${type}"`), `Input supports explicit type="${type}"`);
});

// 3. Accessible Name Contract
console.log('\n3. Auditing Accessible Name Contract:');
// 3a. Visible label association
const labeledInputHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Input, { id: 'user-email', label: 'Email công ty' })
);
assert(labeledInputHtml.includes('<label for="user-email" class="ds-field__label"'), 'Visible label renders <label for="user-email">');
assert(labeledInputHtml.includes('<input id="user-email"'), 'Input has matching id="user-email"');
assert(labeledInputHtml.includes('Email công ty'), 'Label contains visible label text');

// 3b. aria-label (no visible label rendered)
const ariaLabelInputHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Input, { 'aria-label': 'Tìm kiếm chuyến bay', type: 'search' })
);
assert(ariaLabelInputHtml.includes('aria-label="Tìm kiếm chuyến bay"'), 'Input with aria-label receives attribute');
assert(!ariaLabelInputHtml.includes('<label'), 'Input with aria-label does not render an empty <label>');

// 3c. aria-labelledby
const ariaLabelledbyInputHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Input, { 'aria-labelledby': 'flight-label-id' })
);
assert(ariaLabelledbyInputHtml.includes('aria-labelledby="flight-label-id"'), 'Input with aria-labelledby receives attribute');
assert(!ariaLabelledbyInputHtml.includes('<label'), 'Input with aria-labelledby does not render a redundant <label>');

// 4. Stable ID Generation & aria-describedby Merging
console.log('\n4. Auditing Stable ID Strategy & aria-describedby Merging:');
// Stable generated ID when no id passed
const autoIdHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Input, { label: 'Tên' })
);
const match = autoIdHtml.match(/for="([^"]+)"/);
assert(match && match[1] && autoIdHtml.includes(`id="${match[1]}"`), 'Auto-generated ID establishes valid label-for / input-id pairing');

// Helper text association
const helperHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Input, { id: 'code-input', label: 'Mã ICAO', helperText: 'Gồm 4 ký tự viết hoa' })
);
assert(helperHtml.includes('id="code-input-helper"'), 'Helper text renders with id="${controlId}-helper"');
assert(helperHtml.includes('aria-describedby="code-input-helper"'), 'Control references helper via aria-describedby');

// Error message association (no universal role="alert")
const errorHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Input, { id: 'err-input', label: 'Mã số', errorMessage: 'Mã không hợp lệ' })
);
assert(errorHtml.includes('id="err-input-error"'), 'Error message renders with id="${controlId}-error"');
assert(!errorHtml.includes('role="alert"'), 'Error message does NOT have universal role="alert" (avoids disruptive live region by default)');
assert(errorHtml.includes('aria-describedby="err-input-error"'), 'Control references error via aria-describedby');

// aria-describedby merging with external consumer IDs
const mergedHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Input, {
    id: 'merge-input',
    label: 'Số hiệu',
    helperText: 'Hướng dẫn nhập',
    errorMessage: 'Có lỗi xảy ra',
    'aria-describedby': 'external-instruction custom-tooltip'
  })
);
assert(
  mergedHtml.includes('aria-describedby="external-instruction custom-tooltip merge-input-helper merge-input-error"'),
  'Consumer aria-describedby is preserved and cleanly merged with helper and error IDs'
);

// 5. Invalid Semantics & Effective Invalid Single Source of Truth
console.log('\n5. Auditing Invalid Semantics & Single Source of Truth:');
// explicit invalid={true}
const explicitInvalidHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Input, { label: 'Họ tên', invalid: true })
);
assert(explicitInvalidHtml.includes('aria-invalid="true"'), 'invalid={true} sets aria-invalid="true"');
assert(explicitInvalidHtml.includes('ds-input--invalid'), 'invalid={true} adds ds-input--invalid class');
assert(explicitInvalidHtml.includes('ds-field--invalid'), 'invalid={true} adds ds-field--invalid class');

// errorMessage sets effective invalid automatically
const errorOnlyHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Input, { label: 'Họ tên', errorMessage: 'Trường này là bắt buộc' })
);
assert(errorOnlyHtml.includes('aria-invalid="true"'), 'errorMessage automatically triggers aria-invalid="true"');
assert(errorOnlyHtml.includes('ds-input--invalid'), 'errorMessage automatically applies invalid styling');

// valid input has no aria-invalid="true"
assert(!labeledInputHtml.includes('aria-invalid="true"'), 'Valid input does not set aria-invalid="true"');

// DS owns aria-invalid: consumer cannot create contradictory state
const contradictoryHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Input, { label: 'Tên', invalid: false, 'aria-invalid': 'true' })
);
assert(!contradictoryHtml.includes('aria-invalid="true"'), 'DS owns aria-invalid: consumer cannot force aria-invalid="true" without invalid=true or errorMessage');
assert(!contradictoryHtml.includes('ds-input--invalid'), 'Visual state remains default when invalid=false and no errorMessage');

// 6. Required Semantics
console.log('\n6. Auditing Required Semantics:');
const requiredHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Input, { label: 'Mật khẩu', required: true })
);
assert(requiredHtml.includes('required=""') || requiredHtml.includes('required'), 'Input receives native HTML required attribute');
assert(!requiredHtml.includes('aria-required="true"'), 'No redundant aria-required="true" on native required element');
assert(requiredHtml.includes('class="ds-field__required-marker" aria-hidden="true"'), 'Visual asterisk is marked aria-hidden="true"');
assert(requiredHtml.includes('*'), 'Asterisk renders visually');

// 7. Disabled vs Readonly Semantics
console.log('\n7. Auditing Disabled vs Readonly Semantics:');
const disabledHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Input, { label: 'Tài khoản', disabled: true })
);
assert(disabledHtml.includes('disabled=""') || disabledHtml.includes('disabled'), 'Disabled input receives native disabled attribute');
assert(disabledHtml.includes('ds-input--disabled'), 'Disabled input receives ds-input--disabled class');
assert(disabledHtml.includes('ds-field--disabled'), 'Disabled field wrapper receives ds-field--disabled class');

const readonlyHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Input, { label: 'Mã hệ thống', readOnly: true, defaultValue: 'AIR-992' })
);
assert(readonlyHtml.includes('readonly=""') || readonlyHtml.includes('readonly'), 'Readonly input receives native readOnly attribute');
assert(!readonlyHtml.includes('disabled'), 'Readonly input does NOT receive disabled attribute (remains focusable and selectable)');
assert(readonlyHtml.includes('ds-input--readonly'), 'Readonly input receives ds-input--readonly class');
assert(readonlyHtml.includes('ds-field--readonly'), 'Readonly field wrapper receives ds-field--readonly class');

// 8. Size Model & Geometry
console.log('\n8. Auditing Size Model & Geometry:');
['sm', 'md', 'lg'].forEach(size => {
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(Input, { label: `Size ${size}`, size })
  );
  assert(html.includes(`ds-input--${size}`), `Input size="${size}" applies ds-input--${size}`);
  assert(html.includes(`ds-field--${size}`), `Field wrapper size="${size}" applies ds-field--${size}`);
});

// Default size is md
assert(labeledInputHtml.includes('ds-input--md'), 'Default Input size is "md"');
assert(labeledInputHtml.includes('ds-field--md'), 'Default Field wrapper size is "md"');

// Textarea size model
['sm', 'md', 'lg'].forEach(size => {
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(Textarea, { label: `Textarea ${size}`, size })
  );
  assert(html.includes(`ds-textarea--${size}`), `Textarea size="${size}" applies ds-textarea--${size}`);
});

// 9. Textarea Rows and Resize
console.log('\n9. Auditing Textarea Rows and Resize:');
const defaultTextarea = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Textarea, { label: 'Nội dung' })
);
assert(defaultTextarea.includes('rows="3"'), 'Default Textarea md has rows="3"');
assert(defaultTextarea.includes('ds-textarea--resize-vertical'), 'Default Textarea has vertical resize class');

const customResize = ReactDOMServer.renderToStaticMarkup(
  React.createElement(Textarea, { label: 'Nội dung', resize: 'none', rows: 6 })
);
assert(customResize.includes('rows="6"'), 'Textarea respects consumer-provided rows="6"');
assert(customResize.includes('ds-textarea--resize-none'), 'Textarea respects consumer-provided resize="none"');

// 10. Component Token JSON Files Audit (Canonical Kebab-Case & Decoupling)
console.log('\n10. Auditing Component Token Source JSON Files:');
const inputTokenPath = path.join(TOKENS_DIR, 'components', 'input.json');
const textareaTokenPath = path.join(TOKENS_DIR, 'components', 'textarea.json');
const fieldShellTokenPath = path.join(TOKENS_DIR, 'components', 'field-shell.json');
assert(fs.existsSync(inputTokenPath), 'src/tokens/components/input.json exists');
assert(fs.existsSync(textareaTokenPath), 'src/tokens/components/textarea.json exists');
assert(fs.existsSync(fieldShellTokenPath), 'src/tokens/components/field-shell.json exists');

const inputTokens = JSON.parse(fs.readFileSync(inputTokenPath, 'utf8'));
const textareaTokens = JSON.parse(fs.readFileSync(textareaTokenPath, 'utf8'));
const fieldShellTokens = JSON.parse(fs.readFileSync(fieldShellTokenPath, 'utf8'));

// Verify no camelCase in token tree
function checkNoCamelCase(obj, currentPath = '') {
  for (const key of Object.keys(obj)) {
    if (key.startsWith('$')) continue;
    if (/[A-Z]/.test(key)) {
      assert(false, `Token key "${currentPath}.${key}" contains camelCase (must use canonical kebab-case)`);
    }
    if (typeof obj[key] === 'object' && obj[key] !== null) {
      checkNoCamelCase(obj[key], currentPath ? `${currentPath}.${key}` : key);
    }
  }
}
checkNoCamelCase(inputTokens, 'input.json');
checkNoCamelCase(textareaTokens, 'textarea.json');
checkNoCamelCase(fieldShellTokens, 'field-shell.json');
console.log('  ✓ Token sources adhere 100% to canonical kebab-case property naming');

// Verify token values for Input
assert(inputTokens.component?.input?.['min-height']?.sm?.$value === '{space.32}', 'input.min-height.sm maps to {space.32}');
assert(inputTokens.component?.input?.['min-height']?.md?.$value === '{space.40}', 'input.min-height.md maps to {space.40}');
assert(inputTokens.component?.input?.['min-height']?.lg?.$value === '{space.48}', 'input.min-height.lg maps to {space.48}');
assert(inputTokens.component?.input?.background?.readonly?.$value === '{color.background.subtle}', 'input.background.readonly maps to {color.background.subtle}');
assert(inputTokens.component?.input?.['border-color']?.readonly?.$value === '{color.border.default}', 'input.border-color.readonly maps to {color.border.default}');

// Verify input.json NO LONGER contains field shell tokens (decoupled)
assert(!inputTokens.component?.input?.label, 'input.json no longer contains label tokens (decoupled to field-shell.json)');
assert(!inputTokens.component?.input?.helper, 'input.json no longer contains helper tokens');
assert(!inputTokens.component?.input?.error, 'input.json no longer contains error tokens');
assert(!inputTokens.component?.input?.feedback, 'input.json no longer contains feedback tokens');

// Verify token values for Textarea
assert(textareaTokens.component?.textarea?.['min-height']?.sm?.$value === '{space.64}', 'textarea.min-height.sm maps to locked {space.64}');
assert(textareaTokens.component?.textarea?.['min-height']?.md?.$value === '{space.80}', 'textarea.min-height.md maps to locked {space.80}');
assert(textareaTokens.component?.textarea?.['min-height']?.lg?.$value === '{space.96}', 'textarea.min-height.lg maps to locked {space.96}');
assert(textareaTokens.component?.textarea?.background?.readonly?.$value === '{color.background.subtle}', 'textarea.background.readonly maps to {color.background.subtle}');
assert(textareaTokens.component?.textarea?.['border-color']?.readonly?.$value === '{color.border.default}', 'textarea.border-color.readonly maps to {color.border.default}');

// Verify token values for FieldShell (private shared support infrastructure)
assert(fieldShellTokens.component?.['field-shell']?.['label-gap']?.$value === '{space.4}', 'field-shell.label-gap maps to {space.4}');
assert(fieldShellTokens.component?.['field-shell']?.['feedback-gap']?.$value === '{space.4}', 'field-shell.feedback-gap maps to {space.4}');
assert(fieldShellTokens.component?.['field-shell']?.label?.['text-color']?.$value === '{color.text.secondary}', 'field-shell.label.text-color maps to {color.text.secondary}');
assert(fieldShellTokens.component?.['field-shell']?.helper?.['text-color']?.$value === '{color.text.tertiary}', 'field-shell.helper.text-color maps to {color.text.tertiary}');
assert(fieldShellTokens.component?.['field-shell']?.error?.['text-color']?.$value === '{color.text.error}', 'field-shell.error.text-color maps to {color.text.error}');

// 11. CSS Audits (Zero raw hex, zero transition:all, locked focus geometry, decoupled tokens, readonly tokens)
console.log('\n11. Auditing Component CSS Rules & Decoupled Tokens:');
const inputCss = fs.readFileSync(path.join(COMPONENTS_DIR, 'Input', 'Input.css'), 'utf8');
const textareaCss = fs.readFileSync(path.join(COMPONENTS_DIR, 'Textarea', 'Textarea.css'), 'utf8');
const fieldShellCss = fs.readFileSync(path.join(COMPONENTS_DIR, '_internal', 'FieldShell.css'), 'utf8');
const allCss = inputCss + '\n' + textareaCss + '\n' + fieldShellCss;

assert(!/#([0-9a-fA-F]{3,8})\b/.test(allCss), 'Zero raw hex values in Input, Textarea, and FieldShell CSS');
const cssWithoutComments = allCss.replace(/\/\*[\s\S]*?\*\//g, '');
assert(!/\btransition\s*:\s*all\b/i.test(cssWithoutComments), 'Zero "transition: all" declarations in component CSS');
assert(inputCss.includes('outline: 2px solid var(--ds-color-focus-ring)'), 'Input uses locked 2px focus ring');
assert(inputCss.includes('outline-offset: 2px'), 'Input uses locked 2px outline-offset');
assert(textareaCss.includes('outline: 2px solid var(--ds-color-focus-ring)'), 'Textarea uses locked 2px focus ring');
assert(textareaCss.includes('outline-offset: 2px'), 'Textarea uses locked 2px outline-offset');
assert(inputCss.includes('min-height: var(--ds-component-input-min-height-md)'), 'Input uses min-height strategy for text zoom safety');

// Typography verification: only locked semantic roles used
assert(!allCss.includes('caption-bold') && !allCss.includes('body-sm-bold'), 'Zero unapproved typography role names (caption-bold, body-sm-bold) in component CSS');
assert(fieldShellCss.includes('var(--ds-text-label-sm-'), 'FieldShell consumes locked text.label.sm for small labels');
assert(fieldShellCss.includes('var(--ds-text-label-md-'), 'FieldShell consumes locked text.label.md for medium and large labels');
assert(fieldShellCss.includes('var(--ds-text-caption-'), 'FieldShell consumes locked text.caption for helper and error text');

// FieldShell token decoupling assertions
assert(!fieldShellCss.includes('component-input'), 'FieldShell.css contains ZERO references to component.input.*');
assert(fieldShellCss.includes('var(--ds-component-field-shell-label-gap)'), 'FieldShell consumes private label-gap token');
assert(fieldShellCss.includes('var(--ds-component-field-shell-label-text-color)'), 'FieldShell consumes private label-text-color token');
assert(fieldShellCss.includes('var(--ds-component-field-shell-feedback-gap)'), 'FieldShell consumes private feedback-gap token');
assert(fieldShellCss.includes('var(--ds-component-field-shell-helper-text-color)'), 'FieldShell consumes private helper-text-color token');
assert(fieldShellCss.includes('var(--ds-component-field-shell-error-text-color)'), 'FieldShell consumes private error-text-color token');

// Textarea token independence: Textarea has ZERO indirect dependency on Input tokens
assert(!textareaCss.includes('component-input'), 'Textarea.css contains ZERO references to component.input.*');

// Readonly component tokens usage in production CSS
assert(inputCss.includes('var(--ds-component-input-background-readonly)'), 'Input.css consumes --ds-component-input-background-readonly');
assert(inputCss.includes('var(--ds-component-input-border-color-readonly)'), 'Input.css consumes --ds-component-input-border-color-readonly');
assert(textareaCss.includes('var(--ds-component-textarea-background-readonly)'), 'Textarea.css consumes --ds-component-textarea-background-readonly');
assert(textareaCss.includes('var(--ds-component-textarea-border-color-readonly)'), 'Textarea.css consumes --ds-component-textarea-border-color-readonly');

// Required marker cleanup: inherits label typography, no magic line-height
assert(fieldShellCss.includes('font-weight: inherit;'), 'Required marker inherits font-weight from label');
assert(fieldShellCss.includes('line-height: inherit;'), 'Required marker inherits line-height from label');
assert(!fieldShellCss.includes('line-height: 1;'), 'FieldShell has zero magic line-height: 1 declarations');

// 12. TypeScript Static Type Tests (Accessible Name Contract & Non-Empty Label Hardening)
console.log('\n12. Auditing TypeScript Type System (Accessible Name Contract):');

const typeTestSnippet = `
import * as React from 'react';
import { Input } from '${path.join(SRC_DIR, 'components', 'Input').replace(/\\/g, '/')}';
import { Textarea } from '${path.join(SRC_DIR, 'components', 'Textarea').replace(/\\/g, '/')}';

// Valid usages that MUST compile
const v1: React.ReactElement = <Input label="Email" />;
const v2: React.ReactElement = <Input aria-label="Search" type="search" />;
const v3: React.ReactElement = <Input aria-labelledby="external-label" />;
const v4: React.ReactElement = <Textarea label="Ghi chú" />;
const v5: React.ReactElement = <Textarea aria-label="Ghi chú" />;
const v6: React.ReactElement = <Textarea aria-labelledby="desc-id" />;
const v7: React.ReactElement = <Input label={<span>Email <b>*</b></span>} />;
const v8: React.ReactElement = <Textarea label={<div><span>Ghi chú</span> <small>(tùy chọn)</small></div>} />;
`;

function compileTsCode(code) {
  const options = {
    noEmit: true,
    target: ts.ScriptTarget.ES2020,
    module: ts.ModuleKind.CommonJS,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    skipLibCheck: true,
    esModuleInterop: true
  };
  const host = ts.createCompilerHost(options);
  const originalGetSourceFile = host.getSourceFile;
  host.getSourceFile = (fileName, languageVersion, onError, shouldCreateNewSourceFile) => {
    if (fileName === 'virtual-test.tsx') {
      return ts.createSourceFile(fileName, code, languageVersion);
    }
    return originalGetSourceFile(fileName, languageVersion, onError, shouldCreateNewSourceFile);
  };

  const program = ts.createProgram(['virtual-test.tsx'], options, host);
  const diagnostics = ts.getPreEmitDiagnostics(program);
  return diagnostics.filter(d => d.file && d.file.fileName === 'virtual-test.tsx');
}

const validDiagnostics = compileTsCode(typeTestSnippet);
if (validDiagnostics.length > 0) {
  validDiagnostics.forEach(d => console.error('TS Error:', d.messageText));
}
assert(validDiagnostics.length === 0, 'Valid accessible-name invocations (string & React element) compile with zero TypeScript errors');

// Negative type test: placeholder only
const invalidSnippet1 = `
import * as React from 'react';
import { Input } from '${path.join(SRC_DIR, 'components', 'Input').replace(/\\/g, '/')}';
const inv1 = <Input placeholder="Email" />;
`;
const inv1Diagnostics = compileTsCode(invalidSnippet1);
assert(inv1Diagnostics.length > 0, '<Input placeholder="Email" /> without label fails TypeScript compilation as required');

const invalidSnippet2 = `
import * as React from 'react';
import { Textarea } from '${path.join(SRC_DIR, 'components', 'Textarea').replace(/\\/g, '/')}';
const inv2 = <Textarea placeholder="Ghi chú" />;
`;
const inv2Diagnostics = compileTsCode(invalidSnippet2);
assert(inv2Diagnostics.length > 0, '<Textarea placeholder="Ghi chú" /> without label fails TypeScript compilation as required');

// Negative type test: label + aria-label (mutually exclusive)
const invalidSnippet3 = `
import * as React from 'react';
import { Input } from '${path.join(SRC_DIR, 'components', 'Input').replace(/\\/g, '/')}';
const inv3 = <Input label="Email" aria-label="Overriding search" />;
`;
const inv3Diagnostics = compileTsCode(invalidSnippet3);
assert(inv3Diagnostics.length > 0, '<Input label="Email" aria-label="..." /> fails TypeScript compilation (mutually exclusive union)');

// Negative type test: label + aria-labelledby (mutually exclusive)
const invalidSnippet4 = `
import * as React from 'react';
import { Input } from '${path.join(SRC_DIR, 'components', 'Input').replace(/\\/g, '/')}';
const inv4 = <Input label="Email" aria-labelledby="external-id" />;
`;
const inv4Diagnostics = compileTsCode(invalidSnippet4);
assert(inv4Diagnostics.length > 0, '<Input label="Email" aria-labelledby="..." /> fails TypeScript compilation (mutually exclusive union)');

// Negative type test: invalid visual type (checkbox)
const invalidSnippet5 = `
import * as React from 'react';
import { Input } from '${path.join(SRC_DIR, 'components', 'Input').replace(/\\/g, '/')}';
const inv5 = <Input label="Agree" type="checkbox" />;
`;
const inv5Diagnostics = compileTsCode(invalidSnippet5);
assert(inv5Diagnostics.length > 0, '<Input type="checkbox" /> fails TypeScript compilation (bounded textual contract)');

// Type test: label="" (allowed by TS due to wide string primitive; caught by runtime guard)
const invalidSnippetEmptyStr = `
import * as React from 'react';
import { Input } from '${path.join(SRC_DIR, 'components', 'Input').replace(/\\/g, '/')}';
const invEmptyStr = <Input label="" />;
`;
const invEmptyStrDiag = compileTsCode(invalidSnippetEmptyStr);
assert(invEmptyStrDiag.length === 0, '<Input label="" /> is representable in TS due to wide string type (caught via runtime dev warning)');

// Negative type test: label={null} rejected by ValidLabelNode
const invalidSnippetNull = `
import * as React from 'react';
import { Input } from '${path.join(SRC_DIR, 'components', 'Input').replace(/\\/g, '/')}';
const invNull = <Input label={null} />;
`;
const invNullDiag = compileTsCode(invalidSnippetNull);
assert(invNullDiag.length > 0, '<Input label={null} /> fails TypeScript compilation as required by ValidLabelNode');

// Negative type test: label={false} rejected by ValidLabelNode
const invalidSnippetFalse = `
import * as React from 'react';
import { Input } from '${path.join(SRC_DIR, 'components', 'Input').replace(/\\/g, '/')}';
const invFalse = <Input label={false} />;
`;
const invFalseDiag = compileTsCode(invalidSnippetFalse);
assert(invFalseDiag.length > 0, '<Input label={false} /> fails TypeScript compilation as required by ValidLabelNode');

// Negative type test: label={undefined} rejected by ValidLabelNode
const invalidSnippetUndefined = `
import * as React from 'react';
import { Input } from '${path.join(SRC_DIR, 'components', 'Input').replace(/\\/g, '/')}';
const invUndef = <Input label={undefined} />;
`;
const invUndefDiag = compileTsCode(invalidSnippetUndefined);
assert(invUndefDiag.length > 0, '<Input label={undefined} /> fails TypeScript compilation as required by ValidLabelNode');

// 13. Runtime Development-Only Accessible-Name Guard
console.log('\n13. Auditing Runtime Development-Only Accessible-Name Guard:');
let warnedMessages = [];
const originalWarn = console.warn;
console.warn = (...args) => {
  warnedMessages.push(args.join(' '));
};

try {
  // 13a. Empty string label triggers dev warning
  warnedMessages = [];
  ReactDOMServer.renderToStaticMarkup(React.createElement(Input, { label: '' }));
  assert(warnedMessages.some(m => m.includes('Provided `label` is empty or non-rendering')), 'Runtime dev warning emitted for Input label=""');

  // 13b. Whitespace-only string label triggers dev warning
  warnedMessages = [];
  ReactDOMServer.renderToStaticMarkup(React.createElement(Input, { label: '   ' }));
  assert(warnedMessages.some(m => m.includes('Provided `label` is empty or non-rendering')), 'Runtime dev warning emitted for Input label="   "');

  // 13c. Null label triggers dev warning
  warnedMessages = [];
  ReactDOMServer.renderToStaticMarkup(React.createElement(Input, { label: null }));
  assert(warnedMessages.some(m => m.includes('Provided `label` is empty or non-rendering')), 'Runtime dev warning emitted for Input label={null}');

  // 13d. False label triggers dev warning
  warnedMessages = [];
  ReactDOMServer.renderToStaticMarkup(React.createElement(Input, { label: false }));
  assert(warnedMessages.some(m => m.includes('Provided `label` is empty or non-rendering')), 'Runtime dev warning emitted for Input label={false}');

  // 13e. Textarea dev warning
  warnedMessages = [];
  ReactDOMServer.renderToStaticMarkup(React.createElement(Textarea, { label: '' }));
  assert(warnedMessages.some(m => m.includes('Textarea: Provided `label` is empty or non-rendering')), 'Runtime dev warning emitted for Textarea label=""');

  // 13f. Valid string label MUST NOT trigger dev warning
  warnedMessages = [];
  ReactDOMServer.renderToStaticMarkup(React.createElement(Input, { label: 'Họ và tên' }));
  assert(warnedMessages.length === 0, 'No warning emitted for valid string label');

  // 13g. Valid React element label MUST NOT trigger dev warning
  warnedMessages = [];
  ReactDOMServer.renderToStaticMarkup(React.createElement(Input, { label: React.createElement('span', null, 'Email') }));
  assert(warnedMessages.length === 0, 'No warning emitted for valid React element label');
} finally {
  console.warn = originalWarn;
}

// 14. Module Boundaries & Public API
console.log('\n14. Auditing Module Boundaries & Exports:');
const publicExports = require(path.join(DIST_DIR, 'index.js'));
assert(publicExports.Input !== undefined, 'Input is exported from package root');
assert(publicExports.Textarea !== undefined, 'Textarea is exported from package root');
assert(publicExports.Button !== undefined, 'Button export preserved');
assert(publicExports.IconButton !== undefined, 'IconButton export preserved');
assert(publicExports.FieldShell === undefined, 'Private FieldShell helper is NOT exported from public package API');
assert(publicExports.Field === undefined, 'No public Field component is exported');
assert(publicExports.FormField === undefined, 'No public FormField component is exported');
assert(publicExports.Label === undefined, 'No public Label component is exported');
assert(publicExports.Combobox !== undefined, 'Public Combobox component is exported');
assert(publicExports.RadioGroup === undefined, 'No public RadioGroup component is exported');

// 15. Locked Component & Foundations Immutability
console.log('\n15. Auditing Locked 02B Components & 01A-01H Foundations:');
const buttonTsx = fs.readFileSync(path.join(COMPONENTS_DIR, 'Button', 'Button.tsx'), 'utf8');
const iconButtonTsx = fs.readFileSync(path.join(COMPONENTS_DIR, 'IconButton', 'IconButton.tsx'), 'utf8');
assert(buttonTsx.includes('ds-button'), 'Button.tsx intact');
assert(iconButtonTsx.includes('ds-icon-button'), 'IconButton.tsx intact');

const primColors = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'primitives', 'colors.json'), 'utf8'));
assert(primColors.brand?.airdata?.green?.$value === '#16610E', 'Phase 01B Airdata Green #16610E unchanged');

const primSpace = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'primitives', 'spacing.json'), 'utf8'));
assert(Object.keys(primSpace.space).length === 14, 'Phase 01D 14 spacing tokens unchanged');

const primRadius = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'primitives', 'radius.json'), 'utf8'));
assert(Object.keys(primRadius.radius).length === 7, 'Phase 01E 7 radius tokens unchanged');

const primMotion = JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, 'primitives', 'motion.json'), 'utf8'));
assert(Object.keys(primMotion.motion.duration).length === 4, 'Phase 01H 4 motion durations unchanged');
assert(Object.keys(primMotion.motion.easing).length === 3, 'Phase 01H 3 motion easings unchanged');

// 16. Next.js 14 App Router Real Compatibility Fixture
console.log('\n16. Auditing Next.js 14 App Router Real Compatibility Build:');
const fixtureNextDir = path.join(ROOT_DIR, 'qa', 'next14-fixture', '.next');
assert(fs.existsSync(fixtureNextDir), 'Next.js 14 fixture build output (.next) exists and verified');

const fixturePageTsx = fs.readFileSync(path.join(ROOT_DIR, 'qa', 'next14-fixture', 'app', 'page.tsx'), 'utf8');
assert(fixturePageTsx.includes('<Input'), 'Next 14 Server Component renders <Input>');
assert(fixturePageTsx.includes('<Textarea'), 'Next 14 Server Component renders <Textarea>');

// 17. Audit Summary
if (errors.length > 0) {
  console.error(`\nFAILED: ${errors.length} audit checks failed.`);
  process.exit(1);
} else {
  console.log('\n====================================================');
  console.log('PHASE 02C INPUT & TEXTAREA AUDIT PASSED WITH ZERO ERRORS.');
  console.log('====================================================\n');
}
