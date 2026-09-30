/**
 * Airdata Design System — Control Boundary & Fill Contrast Regression Test
 * Validates WCAG 2.1 SC 1.4.11 (Non-text Contrast >= 3:1) across all form control boundaries and fills.
 * Calculates mathematical relative luminance at test runtime from live token sources.
 */

const fs = require('fs');
const path = require('path');
const { contrastRatio, resolveTokenValue } = require('./contrast-util');

const ROOT_DIR = path.resolve(__dirname, '..');

function loadJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8'));
}

const primColors = loadJson('src/tokens/primitives/colors.json');
const semColors = loadJson('src/tokens/semantic/colors.json');
const inputTokens = loadJson('src/tokens/components/input.json');
const textareaTokens = loadJson('src/tokens/components/textarea.json');
const selectTokens = loadJson('src/tokens/components/select.json');
const checkboxTokens = loadJson('src/tokens/components/checkbox.json');
const radioTokens = loadJson('src/tokens/components/radio.json');
const switchTokens = loadJson('src/tokens/components/switch.json');
const comboboxTokens = loadJson('src/tokens/components/combobox.json');

const allTokenMaps = [primColors, semColors];

let totalPassed = 0;
let totalFailed = 0;

function assert(condition, message) {
  if (!condition) {
    console.error(`  ✕ FAIL: ${message}`);
    totalFailed++;
  } else {
    console.log(`  ✓ ${message}`);
    totalPassed++;
  }
}

console.log('\n====================================================');
console.log('AIRDATA DESIGN SYSTEM — CONTROL BOUNDARY CONTRAST AUDIT');
console.log('====================================================\n');

// 1. Semantic Token Resolution & Contrast Ratios
console.log('1. Auditing Semantic Control Boundary & Fill Contrast (WCAG SC 1.4.11 >= 3:1):');

const hexBorderControl = resolveTokenValue('{color.border.control}', allTokenMaps);
const hexBorderControlHover = resolveTokenValue('{color.border.controlHover}', allTokenMaps);
const hexBgControlOff = resolveTokenValue('{color.background.controlOff}', allTokenMaps);
const hexBgDefault = resolveTokenValue('{color.background.default}', allTokenMaps);
const hexBgSubtle = resolveTokenValue('{color.background.subtle}', allTokenMaps);
const hexSurfCanvas = resolveTokenValue('{color.background.canvas}', allTokenMaps);
const hexSurfSubtle = resolveTokenValue('{color.surface.subtle}', allTokenMaps);
const hexSurfDefault = resolveTokenValue('{color.surface.default}', allTokenMaps);

assert(hexBorderControl === '#64748B', `color.border.control resolves to #64748B (got ${hexBorderControl})`);
assert(hexBorderControlHover === '#475569', `color.border.controlHover resolves to #475569 (got ${hexBorderControlHover})`);
assert(hexBgControlOff === '#64748B', `color.background.controlOff resolves to #64748B (got ${hexBgControlOff})`);
assert(hexBgDefault === '#FFFFFF', `color.background.default resolves to #FFFFFF (got ${hexBgDefault})`);

const ratioControlOnWhite = contrastRatio(hexBorderControl, hexBgDefault);
const ratioControlOnSubtle = contrastRatio(hexBorderControl, hexBgSubtle);
const ratioControlOnCanvas = contrastRatio(hexBorderControl, hexSurfCanvas);

assert(ratioControlOnWhite >= 3.0, `color.border.control on white: ${ratioControlOnWhite}:1 >= 3.0:1 (PASS)`);
assert(ratioControlOnSubtle >= 3.0, `color.border.control on subtle (#F1F5F9): ${ratioControlOnSubtle}:1 >= 3.0:1 (PASS)`);
assert(ratioControlOnCanvas >= 3.0, `color.border.control on canvas (#F8FAFC): ${ratioControlOnCanvas}:1 >= 3.0:1 (PASS)`);

const ratioHoverOnWhite = contrastRatio(hexBorderControlHover, hexBgDefault);
const ratioHoverOnSubtle = contrastRatio(hexBorderControlHover, hexBgSubtle);

assert(ratioHoverOnWhite >= 3.0, `color.border.controlHover on white: ${ratioHoverOnWhite}:1 >= 3.0:1 (PASS)`);
assert(ratioHoverOnSubtle >= 3.0, `color.border.controlHover on subtle: ${ratioHoverOnSubtle}:1 >= 3.0:1 (PASS)`);

const ratioSwitchOffOnWhite = contrastRatio(hexBgControlOff, hexBgDefault);
const ratioSwitchOffOnSubtle = contrastRatio(hexBgControlOff, hexBgSubtle);
const ratioSwitchOffThumb = contrastRatio(hexBgControlOff, hexSurfDefault);

assert(ratioSwitchOffOnWhite >= 3.0, `Switch OFF track on white: ${ratioSwitchOffOnWhite}:1 >= 3.0:1 (PASS)`);
assert(ratioSwitchOffOnSubtle >= 3.0, `Switch OFF track on subtle: ${ratioSwitchOffOnSubtle}:1 >= 3.0:1 (PASS)`);
assert(ratioSwitchOffThumb >= 3.0, `Switch OFF track vs white thumb: ${ratioSwitchOffThumb}:1 >= 3.0:1 (PASS)`);

// 2. Component Token Aliases
console.log('\n2. Auditing Form-Control Component Token Aliases:');

const inputDefBorder = inputTokens.component.input['border-color'].default.$value;
const inputHovBorder = inputTokens.component.input['border-color'].hover.$value;
assert(inputDefBorder === '{color.border.control}', `Input default border aliases {color.border.control} (got ${inputDefBorder})`);
assert(inputHovBorder === '{color.border.controlHover}', `Input hover border aliases {color.border.controlHover} (got ${inputHovBorder})`);

const textareaDefBorder = textareaTokens.component.textarea['border-color'].default.$value;
const textareaHovBorder = textareaTokens.component.textarea['border-color'].hover.$value;
assert(textareaDefBorder === '{color.border.control}', `Textarea default border aliases {color.border.control} (got ${textareaDefBorder})`);
assert(textareaHovBorder === '{color.border.controlHover}', `Textarea hover border aliases {color.border.controlHover} (got ${textareaHovBorder})`);

const selectDefBorder = selectTokens.component.select['border-color'].default.$value;
const selectHovBorder = selectTokens.component.select['border-color'].hover.$value;
assert(selectDefBorder === '{color.border.control}', `Select default border aliases {color.border.control} (got ${selectDefBorder})`);
assert(selectHovBorder === '{color.border.controlHover}', `Select hover border aliases {color.border.controlHover} (got ${selectHovBorder})`);

const chkUncheckedBorder = checkboxTokens.component.checkbox['border-color'].unchecked.$value;
const chkHoverBorder = checkboxTokens.component.checkbox['border-color'].hover.$value;
assert(chkUncheckedBorder === '{color.border.control}', `Checkbox unchecked border aliases {color.border.control} (got ${chkUncheckedBorder})`);
assert(chkHoverBorder === '{color.border.controlHover}', `Checkbox hover border aliases {color.border.controlHover} (got ${chkHoverBorder})`);

const radioUncheckedBorder = radioTokens.component.radio['border-color'].unchecked.$value;
const radioHoverBorder = radioTokens.component.radio['border-color'].hover.$value;
assert(radioUncheckedBorder === '{color.border.control}', `Radio unchecked border aliases {color.border.control} (got ${radioUncheckedBorder})`);
assert(radioHoverBorder === '{color.border.controlHover}', `Radio hover border aliases {color.border.controlHover} (got ${radioHoverBorder})`);

const switchTrackOffBg = switchTokens.component.switch.track.background.off.$value;
assert(switchTrackOffBg === '{color.background.controlOff}', `Switch OFF track background aliases {color.background.controlOff} (got ${switchTrackOffBg})`);
assert(switchTrackOffBg !== '{color.border.control}', `Switch OFF track background strictly avoids reusing border token`);

const comboboxDefBorder = comboboxTokens.component.combobox['border-color'].default.$value;
const comboboxHovBorder = comboboxTokens.component.combobox['border-color'].hover.$value;
assert(comboboxDefBorder === '{color.border.control}', `Combobox default border aliases {color.border.control} (got ${comboboxDefBorder})`);
assert(comboboxHovBorder === '{color.border.controlHover}', `Combobox hover border aliases {color.border.controlHover} (got ${comboboxHovBorder})`);

// 3. Unrelated Borders Immutability Check
console.log('\n3. Auditing Immutability of Unrelated Structural Borders:');
const semBorderDefault = semColors.color.border.default.$value;
const semBorderStrong = semColors.color.border.strong.$value;
assert(semBorderDefault === '{color.neutral.200}', `color.border.default remains locked to {color.neutral.200} (got ${semBorderDefault})`);
assert(semBorderStrong === '{color.neutral.400}', `color.border.strong remains locked to {color.neutral.400} (got ${semBorderStrong})`);

console.log(`\nResults: ${totalPassed} passed, ${totalFailed} failed.`);

if (totalFailed > 0) {
  console.error('\nControl boundary contrast regression audit FAILED.');
  process.exit(1);
}

console.log('\nCONTROL BOUNDARY CONTRAST REGRESSION AUDIT PASSED WITH ZERO ERRORS.\n');
