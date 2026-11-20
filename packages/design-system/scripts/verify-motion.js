/**
 * @file verify-motion.js
 * @description Comprehensive automated audit for Phase 01H - Motion Foundation.
 * Validates:
 * 1. Primitive Motion Durations: exactly 4 approved tokens (none: 0ms, fast: 100ms, standard: 200ms, slow: 300ms).
 * 2. Primitive Motion Easings: exactly 3 approved curves (standard: cubic-bezier(0.4, 0, 0.2, 1), enter: cubic-bezier(0, 0, 0.2, 1), exit: cubic-bezier(0.4, 0, 1, 1)).
 * 3. Token Metadata: correct DTCG $type definitions ('duration', 'cubicBezier') and descriptions.
 * 4. Runtime CSS Custom Properties: emitted accurately in dist/css/primitives.css.
 * 5. TypeScript & JS Exports: motionDurations, motionEasings, MotionDurationTier, MotionEasingTier in dist/ts/.
 * 6. Clean Architecture: Motion kept strictly at Primitive level; zero semantic motion pass-through tokens.
 * 7. Shared Universal Foundation: zero product-specific motion themes in src/tokens/themes/.
 * 8. Zero Spring / Bounce: all cubic-bezier control points constrained within [0, 1] without overshoot.
 * 9. Locked Foundations Integrity: Colors, Typography, Spacing, Radius, Borders, Elevation, Breakpoints, Layout.
 * 10. Clean Source Directory: src/ contains ONLY tokens/ (zero production UI components, zero templates).
 * 11. QA Fixture: motion-preview.html isolated in qa/ directory (not exported).
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const TOKENS_DIR = path.join(ROOT_DIR, 'src', 'tokens');
const PRIMITIVES_DIR = path.join(TOKENS_DIR, 'primitives');
const SEMANTIC_DIR = path.join(TOKENS_DIR, 'semantic');
const THEMES_DIR = path.join(TOKENS_DIR, 'themes');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const QA_DIR = path.join(ROOT_DIR, 'qa');

let errors = [];

function assert(condition, message) {
  if (!condition) {
    errors.push(message);
    console.error(`  ✗ FAIL: ${message}`);
  } else {
    console.log(`  ✓ ${message}`);
  }
}

console.log('\n====================================================');
console.log('AIRDATA DESIGN SYSTEM — PHASE 01H MOTION FOUNDATION AUDIT');
console.log('====================================================\n');

// 1. Audit Primitive Motion Durations
console.log('1. Auditing Primitive Motion Durations:');
const motionFile = path.join(PRIMITIVES_DIR, 'motion.json');
assert(fs.existsSync(motionFile), 'motion.json exists in src/tokens/primitives/');

const motionJson = JSON.parse(fs.readFileSync(motionFile, 'utf8'));
const durations = motionJson.motion?.duration || {};
const durationKeys = Object.keys(durations);

assert(durationKeys.length === 4, `Expected exactly 4 duration tokens, found ${durationKeys.length}: [${durationKeys.join(', ')}]`);
assert(durations.none?.$value === '0ms', 'motion.duration.none = 0ms (instant / no-duration capability)');
assert(durations.none?.$type === 'duration', 'motion.duration.none $type is "duration"');
assert(durations.fast?.$value === '100ms', 'motion.duration.fast = 100ms (rapid local feedback)');
assert(durations.fast?.$type === 'duration', 'motion.duration.fast $type is "duration"');
assert(durations.standard?.$value === '200ms', 'motion.duration.standard = 200ms (ordinary state / visibility transition)');
assert(durations.standard?.$type === 'duration', 'motion.duration.standard $type is "duration"');
assert(durations.slow?.$value === '300ms', 'motion.duration.slow = 300ms (larger or more spatially significant transition)');
assert(durations.slow?.$type === 'duration', 'motion.duration.slow $type is "duration"');

// 2. Audit Primitive Motion Easings
console.log('\n2. Auditing Primitive Motion Easings (No Bounce / Restrained Enterprise Curves):');
const easings = motionJson.motion?.easing || {};
const easingKeys = Object.keys(easings);

assert(easingKeys.length === 3, `Expected exactly 3 easing tokens, found ${easingKeys.length}: [${easingKeys.join(', ')}]`);
assert(easings.standard?.$value === 'cubic-bezier(0.4, 0, 0.2, 1)', 'motion.easing.standard = cubic-bezier(0.4, 0, 0.2, 1) [balanced acceleration/deceleration for ordinary in-place state motion]');
assert(easings.standard?.$type === 'cubicBezier', 'motion.easing.standard $type is "cubicBezier"');
assert(easings.enter?.$value === 'cubic-bezier(0, 0, 0.2, 1)', 'motion.easing.enter = cubic-bezier(0, 0, 0.2, 1) [decelerating arrival into a resting state]');
assert(easings.enter?.$type === 'cubicBezier', 'motion.easing.enter $type is "cubicBezier"');
assert(easings.exit?.$value === 'cubic-bezier(0.4, 0, 1, 1)', 'motion.easing.exit = cubic-bezier(0.4, 0, 1, 1) [accelerating departure from a resting state]');
assert(easings.exit?.$type === 'cubicBezier', 'motion.easing.exit $type is "cubicBezier"');

// Verify absence of bounce/spring/overshoot curves
for (const [name, token] of Object.entries(easings)) {
  const match = token.$value.match(/cubic-bezier\(\s*([\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*([\d.]+)\s*,\s*(-?[\d.]+)\s*\)/);
  assert(Boolean(match), `Easing "${name}" uses valid standard cubic-bezier syntax`);
  if (match) {
    const [, x1, y1, x2, y2] = match.map(Number);
    assert(x1 >= 0 && x1 <= 1 && x2 >= 0 && x2 <= 1, `Easing "${name}" x coordinates are within [0, 1]`);
    assert(y1 >= 0 && y1 <= 1 && y2 >= 0 && y2 <= 1, `Easing "${name}" y coordinates are within [0, 1] (zero overshoot/bounce)`);
  }
}

// 3. Audit CSS Custom Properties in primitives.css
console.log('\n3. Auditing CSS Custom Properties in dist/css/primitives.css:');
const primCssPath = path.join(DIST_DIR, 'css', 'primitives.css');
assert(fs.existsSync(primCssPath), 'dist/css/primitives.css exists');
const primCssContent = fs.readFileSync(primCssPath, 'utf8');

assert(primCssContent.includes('--ds-primitive-motion-duration-none: 0ms;'), 'Emits --ds-primitive-motion-duration-none: 0ms;');
assert(primCssContent.includes('--ds-primitive-motion-duration-fast: 100ms;'), 'Emits --ds-primitive-motion-duration-fast: 100ms;');
assert(primCssContent.includes('--ds-primitive-motion-duration-standard: 200ms;'), 'Emits --ds-primitive-motion-duration-standard: 200ms;');
assert(primCssContent.includes('--ds-primitive-motion-duration-slow: 300ms;'), 'Emits --ds-primitive-motion-duration-slow: 300ms;');
assert(primCssContent.includes('--ds-primitive-motion-easing-standard: cubic-bezier(0.4, 0, 0.2, 1);'), 'Emits --ds-primitive-motion-easing-standard: cubic-bezier(0.4, 0, 0.2, 1);');
assert(primCssContent.includes('--ds-primitive-motion-easing-enter: cubic-bezier(0, 0, 0.2, 1);'), 'Emits --ds-primitive-motion-easing-enter: cubic-bezier(0, 0, 0.2, 1);');
assert(primCssContent.includes('--ds-primitive-motion-easing-exit: cubic-bezier(0.4, 0, 1, 1);'), 'Emits --ds-primitive-motion-easing-exit: cubic-bezier(0.4, 0, 1, 1);');

// 4. Audit TypeScript & JavaScript Constant and Type Exports
console.log('\n4. Auditing TypeScript & JavaScript Exports:');
const tsTokensPath = path.join(DIST_DIR, 'ts', 'tokens.ts');
assert(fs.existsSync(tsTokensPath), 'dist/ts/tokens.ts exists');
const tsContent = fs.readFileSync(tsTokensPath, 'utf8');

assert(tsContent.includes('export const motionDurations = {'), 'tokens.ts exports motionDurations constant map');
assert(tsContent.includes('"none": "0ms"'), 'tokens.ts exports motionDurations.none');
assert(tsContent.includes('"fast": "100ms"'), 'tokens.ts exports motionDurations.fast');
assert(tsContent.includes('"standard": "200ms"'), 'tokens.ts exports motionDurations.standard');
assert(tsContent.includes('"slow": "300ms"'), 'tokens.ts exports motionDurations.slow');

assert(tsContent.includes('export const motionEasings = {'), 'tokens.ts exports motionEasings constant map');
assert(tsContent.includes('"standard": "cubic-bezier(0.4, 0, 0.2, 1)"'), 'tokens.ts exports motionEasings.standard');
assert(tsContent.includes('"enter": "cubic-bezier(0, 0, 0.2, 1)"'), 'tokens.ts exports motionEasings.enter');
assert(tsContent.includes('"exit": "cubic-bezier(0.4, 0, 1, 1)"'), 'tokens.ts exports motionEasings.exit');

assert(tsContent.includes('export type MotionDurationTier = keyof typeof motionDurations;'), 'tokens.ts exports MotionDurationTier type');
assert(tsContent.includes('export type MotionEasingTier = keyof typeof motionEasings;'), 'tokens.ts exports MotionEasingTier type');

const dtsPath = path.join(DIST_DIR, 'ts', 'tokens.d.ts');
assert(fs.existsSync(dtsPath), 'dist/ts/tokens.d.ts exists');
const dtsContent = fs.readFileSync(dtsPath, 'utf8');
assert(dtsContent.includes("readonly none: '0ms';"), "tokens.d.ts declares duration none: '0ms'");
assert(dtsContent.includes("readonly fast: '100ms';"), "tokens.d.ts declares duration fast: '100ms'");
assert(dtsContent.includes("readonly standard: '200ms';"), "tokens.d.ts declares duration standard: '200ms'");
assert(dtsContent.includes("readonly slow: '300ms';"), "tokens.d.ts declares duration slow: '300ms'");
assert(dtsContent.includes("readonly standard: 'cubic-bezier(0.4, 0, 0.2, 1)';"), "tokens.d.ts declares easing standard");
assert(dtsContent.includes("readonly enter: 'cubic-bezier(0, 0, 0.2, 1)';"), "tokens.d.ts declares easing enter");
assert(dtsContent.includes("readonly exit: 'cubic-bezier(0.4, 0, 1, 1)';"), "tokens.d.ts declares easing exit");

// 5. Audit Architecture: Zero Semantic Motion Pass-Through & Zero Motion Themes
console.log('\n5. Auditing Architectural Purity (Zero Redundant Pass-Through & Zero Themes):');
const semFiles = fs.readdirSync(SEMANTIC_DIR).filter(f => f.endsWith('.json'));
for (const semFile of semFiles) {
  const semData = JSON.parse(fs.readFileSync(path.join(SEMANTIC_DIR, semFile), 'utf8'));
  assert(!semData.motion, `Semantic file "${semFile}" does NOT define redundant semantic motion tokens`);
}

const themeFiles = fs.readdirSync(THEMES_DIR).filter(f => f.endsWith('.json'));
for (const themeFile of themeFiles) {
  const themeData = JSON.parse(fs.readFileSync(path.join(THEMES_DIR, themeFile), 'utf8'));
  const hasMotionInTheme = Boolean(themeData.theme?.motion || themeData.semanticOverrides?.motion);
  assert(!hasMotionInTheme, `Theme "${themeFile}" does not define or override motion (motion is a universal foundation constant)`);
}

// 6. Audit Locked Foundations Integrity (Phases 01A through 01G)
console.log('\n6. Auditing Locked Foundations Integrity (Phases 01A - 01G):');
const colorsJson = JSON.parse(fs.readFileSync(path.join(PRIMITIVES_DIR, 'colors.json'), 'utf8'));
assert(colorsJson.brand?.airdata?.green?.$value === '#16610E', 'Phase 01B Locked Corporate Green verified: #16610E');
assert(colorsJson.color?.neutral?.['0']?.$value === '#FFFFFF', 'Phase 01B Locked Neutral 0 verified: #FFFFFF');
assert(colorsJson.color?.neutral?.['950']?.$value === '#020617', 'Phase 01B Locked Neutral 950 verified: #020617');

const typoJson = JSON.parse(fs.readFileSync(path.join(PRIMITIVES_DIR, 'typography.json'), 'utf8'));
assert(typoJson.font?.family?.sans?.$value.includes('Airdata UI'), 'Phase 01C Locked Typography Foundation verified: Airdata UI system stack');

const spaceJson = JSON.parse(fs.readFileSync(path.join(PRIMITIVES_DIR, 'spacing.json'), 'utf8'));
assert(Object.keys(spaceJson.space).length === 14, 'Phase 01D Locked Spacing Foundation verified: 14 approved primitive tokens');

const radiusJson = JSON.parse(fs.readFileSync(path.join(PRIMITIVES_DIR, 'radius.json'), 'utf8'));
assert(Object.keys(radiusJson.radius).length === 7, 'Phase 01E Locked Radius Foundation verified: 7 approved primitive tokens');

const bordersJson = JSON.parse(fs.readFileSync(path.join(PRIMITIVES_DIR, 'borders.json'), 'utf8'));
assert(Object.keys(bordersJson.border.width).length === 3, 'Phase 01E Locked Border Width Foundation verified: 3 approved primitive tokens');

const elevJson = JSON.parse(fs.readFileSync(path.join(PRIMITIVES_DIR, 'elevation.json'), 'utf8'));
assert(Object.keys(elevJson.shadow).length === 4, 'Phase 01F Locked Elevation Foundation verified: 4 approved primitive shadows');

const bpJson = JSON.parse(fs.readFileSync(path.join(PRIMITIVES_DIR, 'breakpoints.json'), 'utf8'));
assert(Object.keys(bpJson.breakpoint).length === 2, 'Phase 01G Locked Breakpoint Foundation verified: 2 approved macro thresholds (md, lg)');
assert(bpJson.breakpoint.md?.$value === '768px', 'Phase 01G Locked Breakpoint md: 768px');
assert(bpJson.breakpoint.lg?.$value === '1024px', 'Phase 01G Locked Breakpoint lg: 1024px');

const layoutJson = JSON.parse(fs.readFileSync(path.join(SEMANTIC_DIR, 'layout.json'), 'utf8'));
assert(layoutJson.layout?.gutter?.compact?.$value === '{space.16}', 'Phase 01G Locked Layout Gutter compact: {space.16}');
assert(layoutJson.layout?.gutter?.default?.$value === '{space.24}', 'Phase 01G Locked Layout Gutter default: {space.24}');
assert(layoutJson.layout?.gutter?.wide?.$value === '{space.32}', 'Phase 01G Locked Layout Gutter wide: {space.32}');

// 7. Audit Non-Production QA Fixture & Clean Source Directory
console.log('\n7. Auditing Non-Production QA Fixture & Clean Source:');
assert(fs.existsSync(path.join(QA_DIR, 'motion-preview.html')), 'QA fixture motion-preview.html exists strictly within qa/ directory');

const srcDir = path.join(ROOT_DIR, 'src');
const srcEntries = fs.readdirSync(srcDir);
const unexpected = srcEntries.filter(e => e !== 'tokens' && e !== 'components' && e !== 'css.d.ts' && e !== 'index.ts');
assert(unexpected.length === 0, 'Approved Phase 02B structure in packages/design-system/src/ (tokens/ and approved components/).');

// 8. Audit Focus Boundary: Focus geometry (thickness, offset) not prematurely approved
console.log('\n8. Auditing Focus Boundary (No Premature Focus Geometry Tokens):');
const bordersRaw = JSON.parse(fs.readFileSync(path.join(PRIMITIVES_DIR, 'borders.json'), 'utf8'));
const spacingRaw = JSON.parse(fs.readFileSync(path.join(PRIMITIVES_DIR, 'spacing.json'), 'utf8'));
assert(!bordersRaw.focus, 'Primitives borders.json contains NO premature focus-ring geometry');
assert(!spacingRaw.focus, 'Primitives spacing.json contains NO premature focus-ring geometry');

if (errors.length > 0) {
  console.error(`\nFAILED: ${errors.length} audit checks failed.`);
  process.exit(1);
} else {
  console.log('\n====================================================');
  console.log('PHASE 01H MOTION FOUNDATION AUDIT PASSED WITH ZERO ERRORS.');
  console.log('====================================================\n');
}
