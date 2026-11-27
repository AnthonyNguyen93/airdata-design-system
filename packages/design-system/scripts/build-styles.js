/**
 * Airdata Design System — Canonical Consumer Stylesheet Compiler
 *
 * Compiles the single self-contained public stylesheet: `@airdata/design-system/styles.css`
 *
 * Enforces deterministic 5-tier layer ordering:
 * 1. Primitives (generated token CSS variables)
 * 2. Theme Roles ([data-theme="airdata"], multi-theme, dark-scheme overrides)
 * 3. Semantic Roles (surface, text, border, status colors)
 * 4. Component Token Variables (component-scoped design tokens)
 * 5. Component Styles (internal shells, interactive controls, layouts, icons)
 *
 * Outputs:
 * - packages/design-system/styles.css
 * - packages/design-system/dist/styles.css
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_CSS_DIR = path.join(ROOT_DIR, 'dist', 'css');
const COMP_SRC_DIR = path.join(ROOT_DIR, 'src', 'components');

const COMPONENT_CSS_ORDER = [
  // Tier 5A: Internal structural shells
  '_internal/FieldShell.css',
  '_internal/SelectionShell.css',
  // Tier 5B: Core controls & forms
  'Button/Button.css',
  'IconButton/IconButton.css',
  'Input/Input.css',
  'Textarea/Textarea.css',
  'Checkbox/Checkbox.css',
  'Radio/Radio.css',
  'Switch/Switch.css',
  'Select/Select.css',
  'Combobox/Combobox.css',
  'DatePicker/DatePicker.css',
  'Rate/Rate.css',
  'Slider/Slider.css',
  'Upload/Upload.css',
  // Tier 5C: Feedback & Status
  'Badge/Badge.css',
  'Alert/Alert.css',
  'Spinner/Spinner.css',
  'Progress/Progress.css',
  // Tier 5D: Navigation
  'Breadcrumb/Breadcrumb.css',
  'Tabs/Tabs.css',
  'Pagination/Pagination.css',
  // Tier 5E: Overlays & floating surfaces
  'Tooltip/Tooltip.css',
  'Popover/Popover.css',
  'Menu/Menu.css',
  'Dialog/Dialog.css',
  'Drawer/Drawer.css',
  'Notification/Notification.css',
  // Tier 5F: Data Display & Content Layout
  'Table/Table.css',
  'DataTable/DataTable.css',
  'Card/Card.css',
  'Divider/Divider.css',
  'Empty/Empty.css',
  'Skeleton/Skeleton.css',
  'Descriptions/Descriptions.css',
  'Statistic/Statistic.css',
  'List/List.css',
  'Timeline/Timeline.css',
  'Avatar/Avatar.css',
  'Tag/Tag.css',
  'Segmented/Segmented.css',
  'InputNumber/InputNumber.css',
  'Collapse/Collapse.css',
  'Steps/Steps.css',
  'Result/Result.css',
  // Tier 5G: Iconography
  'Icon/Icon.css',
];

function buildStyles() {
  console.log('[Airdata Styles] Building canonical consumer stylesheet (styles.css)...');

  // Verify token CSS files exist
  const primitivesPath = path.join(DIST_CSS_DIR, 'primitives.css');
  const themesPath = path.join(DIST_CSS_DIR, 'themes.css');
  const semanticPath = path.join(DIST_CSS_DIR, 'semantic.css');
  const componentsPath = path.join(DIST_CSS_DIR, 'components.css');

  if (!fs.existsSync(primitivesPath) || !fs.existsSync(themesPath) || !fs.existsSync(semanticPath) || !fs.existsSync(componentsPath)) {
    throw new Error('Token CSS artifacts missing in dist/css/. Run "npm run build:tokens" first.');
  }

  const primitivesCss = fs.readFileSync(primitivesPath, 'utf8').trim();
  const themesCss = fs.readFileSync(themesPath, 'utf8').trim();
  const semanticCss = fs.readFileSync(semanticPath, 'utf8').trim();
  const componentsTokenCss = fs.readFileSync(componentsPath, 'utf8').trim();

  let banner = `/**
 * Airdata Design System — Canonical Production Stylesheet
 * Package: @airdata/design-system
 * Version: 0.1.0
 *
 * Deterministic Layer Cascade:
 *   1. Primitives (raw token variables)
 *   2. Theme Roles (multi-theme & dark-mode mappings)
 *   3. Semantic Roles (UI purpose & feedback tokens)
 *   4. Component Tokens (component-scoped variables)
 *   5. Component Styles (interactive controls & layouts)
 *
 * Usage:
 *   import '@airdata/design-system/styles.css';
 */
`;

  let output = banner + '\n';
  for (const [style, file] of [['normal', 'airdata-ui'], ['italic', 'airdata-ui-italic']]) {
    output += `@font-face {\n  font-family: "Airdata UI";\n  font-style: ${style};\n  font-weight: 200 800;\n  font-display: swap;\n  src: url("./fonts/${file}.woff2") format("woff2");\n}\n\n`;
  }

  // 1. Primitives
  output += `/* ==========================================================================\n   Tier 1: Primitives (Base Token Custom Properties)\n   ========================================================================== */\n\n`;
  output += primitivesCss + '\n\n';

  // 2. Themes
  output += `/* ==========================================================================\n   Tier 2: Theme Roles (Default, Airdata Brand, Multi-Product, Dark Scheme)\n   ========================================================================== */\n\n`;
  output += themesCss + '\n\n';

  // 3. Semantic
  output += `/* ==========================================================================\n   Tier 3: Semantic Roles (Color Intent, Surface, Text, Borders)\n   ========================================================================== */\n\n`;
  output += semanticCss + '\n\n';

  // 4. Component Token Variables
  output += `/* ==========================================================================\n   Tier 4: Component Token Variables (Canonical Component Contracts)\n   ========================================================================== */\n\n`;
  output += componentsTokenCss + '\n\n';

  // 5. Component Styles
  output += `/* ==========================================================================\n   Tier 5: Component Styles (Production Component CSS)\n   ========================================================================== */\n\n`;

  let bundledCount = 0;
  for (const relPath of COMPONENT_CSS_ORDER) {
    const fullPath = path.join(COMP_SRC_DIR, relPath);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Component CSS file not found: ${fullPath}`);
    }
    const cssContent = fs.readFileSync(fullPath, 'utf8').trim();
    const componentName = path.basename(relPath, '.css');
    output += `/* --- Component: ${componentName} (${relPath}) --- */\n`;
    output += cssContent + '\n\n';
    bundledCount++;
  }

  // Write root styles.css and dist/styles.css
  const rootStylesPath = path.join(ROOT_DIR, 'styles.css');
  const distStylesPath = path.join(ROOT_DIR, 'dist', 'styles.css');

  fs.writeFileSync(rootStylesPath, output, 'utf8');
  fs.writeFileSync(distStylesPath, output.replaceAll('url("./fonts/', 'url("../fonts/'), 'utf8');

  const byteSize = Buffer.byteLength(output, 'utf8');
  console.log(`[Airdata Styles] Successfully bundled ${bundledCount} component styles + 4 token tiers.`);
  console.log(`  - ${rootStylesPath} (${byteSize} bytes)`);
  console.log(`  - ${distStylesPath} (${byteSize} bytes)`);
}

if (require.main === module) {
  buildStyles();
}

module.exports = { buildStyles, COMPONENT_CSS_ORDER };
