/**
 * @file build-tokens.js
 * @description Single-source-of-truth compiler for Airdata Design Tokens.
 * Validates unidirectional dependency hierarchy and absence of circular references:
 *   PRIMITIVES (Tier 1: raw values only)
 *     ↓
 *   THEME / BRAND ROLES (Tier 2: product identity mappings)
 *     ↓
 *   SEMANTIC TOKENS (Tier 3: UI purpose & roles)
 *     ↓
 *   COMPONENT TOKENS (Tier 4: component-scoped tokens)
 *
 * Generates:
 * 1. CSS Custom Properties (Primitives, Semantics, Themes, Components, Dark Mode)
 * 2. TypeScript types & constant objects
 * 3. Figma Variables exchange JSON artifact (W3C DTCG format)
 *
 * Runs on native Node.js with zero external dependencies.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src', 'tokens');
const PRIMITIVES_DIR = path.join(SRC_DIR, 'primitives');
const SEMANTIC_DIR = path.join(SRC_DIR, 'semantic');
const THEMES_DIR = path.join(SRC_DIR, 'themes');
const COMPONENTS_DIR = path.join(SRC_DIR, 'components');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

// Read all JSON files in a directory
function readJsonFiles(dir) {
  if (!fs.existsSync(dir)) return {};
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
  const data = {};
  for (const file of files) {
    const filePath = path.join(dir, file);
    const content = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    data[file.replace('.json', '')] = content;
  }
  return data;
}

// Flatten token trees into key-value pairs
function flattenTokens(obj, prefix = '') {
  let result = {};
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith('$')) continue; // Skip metadata keys like $description
    const newKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && '$value' in value) {
      result[newKey] = value;
    } else if (value && typeof value === 'object') {
      Object.assign(result, flattenTokens(value, newKey));
    }
  }
  return result;
}

// Convert dot.path to kebab-case CSS variable name
function toCssVarName(tokenPath, categoryPrefix = '') {
  const sanitized = tokenPath
    .replace(/\./g, '-')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();
  return categoryPrefix ? `--ds-${categoryPrefix}-${sanitized}` : `--ds-${sanitized}`;
}

function resolveTokenReference(ref, primitivesMap = {}, themeMap = {}, semanticMap = {}) {
  const match = ref.match(/^\{(.+)\}$/);
  if (!match) return ref;

  const targetPath = match[1];

  // Check if reference is to a theme contract
  if (targetPath.startsWith('theme.')) {
    const themeProp = targetPath.replace('theme.', '');
    return `var(${toCssVarName(themeProp, 'theme')})`;
  }

  // Check semantic tokens
  if (semanticMap && semanticMap[targetPath]) {
    return `var(${toCssVarName(targetPath)})`;
  }

  // Check primitives
  if (primitivesMap && primitivesMap[targetPath]) {
    return `var(${toCssVarName(targetPath, 'primitive')})`;
  }

  // Fallback to direct resolution if available in theme
  if (themeMap && themeMap[targetPath]) {
    return themeMap[targetPath];
  }

  return ref;
}

/**
 * Validates unidirectional token dependencies and checks for circular references
 * Hierarchy: Primitives (Tier 1) -> Theme Roles (Tier 2) -> Semantic (Tier 3) -> Components (Tier 4)
 */
function validateHierarchyAndCycles(flatPrimitives, themesData, flatSemantics, flatComponents = {}) {
  const errors = [];
  const dependencyGraph = {}; // namespacedNode -> array of referenced namespacedNodes

  // 1. Validate Primitives: Must contain RAW values only (no references to anything)
  for (const [name, tokenObj] of Object.entries(flatPrimitives)) {
    const node = `primitive:${name}`;
    dependencyGraph[node] = [];
    const val = tokenObj.$value;
    if (typeof val === 'string' && val.startsWith('{') && val.endsWith('}')) {
      const ref = val.slice(1, -1);
      // If primitive references another primitive, record dependency
      if (flatPrimitives[ref]) {
        dependencyGraph[node].push(`primitive:${ref}`);
      } else {
        errors.push(`Primitive "${name}" invalid reference: Primitives must not reference "${ref}". Raw values only.`);
      }
    }
  }

  // 2. Validate Theme Roles: Can reference Primitives only (cannot reference semantic or other themes)
  for (const [themeFile, themeContent] of Object.entries(themesData)) {
    const themeRoles = {};
    if (themeContent.theme?.brand) {
      Object.assign(themeRoles, flattenTokens(themeContent.theme.brand, 'theme.brand'));
    }
    if (themeContent.theme?.typography) {
      Object.assign(themeRoles, flattenTokens(themeContent.theme.typography, 'theme.typography'));
    }
    if (themeContent.theme?.radius) {
      Object.assign(themeRoles, flattenTokens(themeContent.theme.radius, 'theme.radius'));
    }
    if (themeContent.theme?.elevation) {
      Object.assign(themeRoles, flattenTokens(themeContent.theme.elevation, 'theme.elevation'));
    }
    for (const [themeTokenName, tokenObj] of Object.entries(themeRoles)) {
      const node = `theme:${themeTokenName}`;
      dependencyGraph[node] = [];
      const val = tokenObj.$value;
      if (typeof val === 'string' && val.startsWith('{') && val.endsWith('}')) {
        const ref = val.slice(1, -1);
        if (flatPrimitives[ref]) {
          dependencyGraph[node].push(`primitive:${ref}`);
        } else {
          errors.push(`Theme role "${themeTokenName}" in theme "${themeFile}" invalid reference: Must reference primitives only, got "${ref}".`);
        }
      }
    }
  }

  // 3. Validate Semantic Tokens: Can reference Primitives or Theme Roles (cannot reference Component tokens)
  for (const [semName, tokenObj] of Object.entries(flatSemantics)) {
    const node = `semantic:${semName}`;
    dependencyGraph[node] = [];
    const val = tokenObj.$value;
    if (typeof val === 'string' && val.startsWith('{') && val.endsWith('}')) {
      const ref = val.slice(1, -1);
      if (ref.startsWith('theme.')) {
        dependencyGraph[node].push(`theme:${ref}`);
      } else if (flatPrimitives[ref]) {
        dependencyGraph[node].push(`primitive:${ref}`);
      } else {
        errors.push(`Semantic token "${semName}" has unresolved reference: "${val}".`);
      }
    }
  }

  // 4. Validate Component Tokens: Can reference Semantic, Theme, or Primitive tokens
  for (const [compName, tokenObj] of Object.entries(flatComponents)) {
    const node = `component:${compName}`;
    dependencyGraph[node] = [];
    const val = tokenObj.$value;
    if (typeof val === 'string' && val.startsWith('{') && val.endsWith('}')) {
      const ref = val.slice(1, -1);
      if (ref.startsWith('theme.')) {
        dependencyGraph[node].push(`theme:${ref}`);
      } else if (flatSemantics[ref]) {
        dependencyGraph[node].push(`semantic:${ref}`);
      } else if (flatPrimitives[ref]) {
        dependencyGraph[node].push(`primitive:${ref}`);
      } else {
        errors.push(`Component token "${compName}" has unresolved reference: "${val}".`);
      }
    }
  }

  // 5. Cycle Detection using DFS
  const visited = {}; // 0 = unvisited, 1 = visiting (in stack), 2 = visited

  function detectCycle(node, pathStack = []) {
    visited[node] = 1; // Mark visiting
    pathStack.push(node);

    const neighbors = dependencyGraph[node] || [];
    for (const neighbor of neighbors) {
      if (!visited[neighbor]) {
        if (detectCycle(neighbor, pathStack)) return true;
      } else if (visited[neighbor] === 1) {
        // Cycle found!
        const cycleStartIndex = pathStack.indexOf(neighbor);
        const cycleNodes = pathStack.slice(cycleStartIndex).concat(neighbor);
        errors.push(`Circular reference detected: ${cycleNodes.join(' -> ')}`);
        return true;
      }
    }

    pathStack.pop();
    visited[node] = 2; // Mark fully processed
    return false;
  }

  for (const node of Object.keys(dependencyGraph)) {
    if (!visited[node]) {
      detectCycle(node);
    }
  }

  return errors;
}

function build() {
  const isValidateOnly = process.argv.includes('--validate-only');
  console.log('[Airdata Tokens] Starting token compilation...');

  // 1. Load tokens
  const primitivesData = readJsonFiles(PRIMITIVES_DIR);
  const semanticData = readJsonFiles(SEMANTIC_DIR);
  const themesData = readJsonFiles(THEMES_DIR);
  const componentsData = readJsonFiles(COMPONENTS_DIR);

  // 2. Flatten primitives
  const flatPrimitives = {};
  for (const [groupName, groupData] of Object.entries(primitivesData)) {
    Object.assign(flatPrimitives, flattenTokens(groupData));
  }

  // 3. Flatten semantics
  const flatSemantics = {};
  for (const [groupName, groupData] of Object.entries(semanticData)) {
    Object.assign(flatSemantics, flattenTokens(groupData));
  }

  // 4. Flatten components
  const flatComponents = {};
  for (const [groupName, groupData] of Object.entries(componentsData)) {
    Object.assign(flatComponents, flattenTokens(groupData));
  }

  // 5. Validate hierarchy & circular dependencies
  const validationErrors = validateHierarchyAndCycles(flatPrimitives, themesData, flatSemantics, flatComponents);

  if (validationErrors.length > 0) {
    console.error('[Airdata Tokens] Validation failed:');
    validationErrors.forEach(e => console.error(`  - ${e}`));
    process.exit(1);
  }

  console.log(`[Airdata Tokens] Validation passed! Found 0 circular references.`);
  console.log(`[Airdata Tokens] Verified ${Object.keys(flatPrimitives).length} primitives, ${Object.keys(flatSemantics).length} semantic tokens, and ${Object.keys(flatComponents).length} component tokens.`);
  console.log(`[Airdata Tokens] Unidirectional flow verified: Primitives -> Theme Roles -> Semantic -> Components.`);

  if (isValidateOnly) {
    console.log('[Airdata Tokens] Validation only mode complete.');
    return;
  }

  // Ensure dist directories
  const cssDir = path.join(DIST_DIR, 'css');
  const tsDir = path.join(DIST_DIR, 'ts');
  const figmaDir = path.join(DIST_DIR, 'figma');
  [cssDir, tsDir, figmaDir].forEach(d => fs.mkdirSync(d, { recursive: true }));

  // 6. Generate primitives.css
  let primitivesCss = `/**\n * Airdata Design System - Primitives\n * AUTO-GENERATED from src/tokens/primitives. DO NOT EDIT DIRECTLY.\n *\n * NOTE ON BREAKPOINTS: Breakpoint tokens (md: 768px / 48em, lg: 1024px / 64em) are emitted\n * as JS/TS compile constants and media queries in tokens.ts, not CSS custom properties.\n */\n:root {\n`;
  for (const [key, obj] of Object.entries(flatPrimitives)) {
    if (key.startsWith('breakpoint.')) {
      continue; // Suppress emitting misleading CSS variables that cannot be used in @media queries
    }
    const cssVar = toCssVarName(key, 'primitive');
    const comment = obj.$description ? ` /* ${obj.$description} */` : '';
    primitivesCss += `  ${cssVar}: ${obj.$value};${comment}\n`;
  }
  primitivesCss += `}\n`;
  fs.writeFileSync(path.join(cssDir, 'primitives.css'), primitivesCss);

  // 7. Generate semantic.css
  let semanticCss = `/**\n * Airdata Design System - Semantic Tokens\n * AUTO-GENERATED from src/tokens/semantic. DO NOT EDIT DIRECTLY.\n */\n:root {\n`;
  for (const [key, obj] of Object.entries(flatSemantics)) {
    const cssVar = toCssVarName(key);
    const resolvedVal = resolveTokenReference(obj.$value, flatPrimitives);
    const comment = obj.$description ? ` /* ${obj.$description} */` : '';
    semanticCss += `  ${cssVar}: ${resolvedVal};${comment}\n`;
  }
  semanticCss += `}\n`;
  fs.writeFileSync(path.join(cssDir, 'semantic.css'), semanticCss);

  // 8. Generate components.css
  let componentsCss = `/**\n * Airdata Design System - Component Tokens (Tier 4)\n * AUTO-GENERATED from src/tokens/components. DO NOT EDIT DIRECTLY.\n */\n:root {\n`;
  for (const [key, obj] of Object.entries(flatComponents)) {
    const cssVar = toCssVarName(key);
    const resolvedVal = resolveTokenReference(obj.$value, flatPrimitives, {}, flatSemantics);
    const comment = obj.$description ? ` /* ${obj.$description} */` : '';
    componentsCss += `  ${cssVar}: ${resolvedVal};${comment}\n`;
  }
  componentsCss += `}\n`;
  fs.writeFileSync(path.join(cssDir, 'components.css'), componentsCss);

  // 9. Generate themes.css
  let themesCss = `/**\n * Airdata Design System - Themes & Overrides\n * AUTO-GENERATED from src/tokens/themes. DO NOT EDIT DIRECTLY.\n */\n\n`;

  function extractThemeTokens(themeObj) {
    const result = {};
    if (themeObj.brand) {
      Object.assign(result, flattenTokens(themeObj.brand, 'brand'));
    }
    if (themeObj.typography) {
      Object.assign(result, flattenTokens(themeObj.typography, 'typography'));
    }
    if (themeObj.radius) {
      Object.assign(result, flattenTokens(themeObj.radius, 'radius'));
    }
    if (themeObj.elevation) {
      Object.assign(result, flattenTokens(themeObj.elevation, 'elevation'));
    }
    return result;
  }

  // Process core theme (sets default theme variables at :root)
  const coreTheme = themesData['core']?.theme || {};
  const coreTokens = extractThemeTokens(coreTheme);
  themesCss += `/* Baseline Brand-Neutral Theme */\n:root,\n[data-theme="core"] {\n`;
  for (const [key, obj] of Object.entries(coreTokens)) {
    const cssVar = toCssVarName(key, 'theme');
    const resolvedVal = resolveTokenReference(obj.$value, flatPrimitives);
    themesCss += `  ${cssVar}: ${resolvedVal};\n`;
  }
  themesCss += `}\n\n`;

  // Process Airdata corporate theme
  const airdataTheme = themesData['airdata']?.theme || {};
  const airdataTokens = extractThemeTokens(airdataTheme);
  themesCss += `/* Airdata Corporate Theme (Approved Corporate Mapping: brand.airdata.green = #16610E) */\n[data-theme="airdata"] {\n`;
  for (const [key, obj] of Object.entries(airdataTokens)) {
    const cssVar = toCssVarName(key, 'theme');
    const resolvedVal = resolveTokenReference(obj.$value, flatPrimitives);
    themesCss += `  ${cssVar}: ${resolvedVal};\n`;
  }
  themesCss += `}\n\n`;

  // Process Product A theme (Marked as Example Only)
  const productATheme = themesData['product-a']?.theme || {};
  const productATokens = extractThemeTokens(productATheme);
  themesCss += `/* EXAMPLE ONLY — NOT AN APPROVED PRODUCT THEME. FOR ARCHITECTURE VALIDATION ONLY. */\n[data-theme="product-a"] {\n`;
  for (const [key, obj] of Object.entries(productATokens)) {
    const cssVar = toCssVarName(key, 'theme');
    const resolvedVal = resolveTokenReference(obj.$value, flatPrimitives);
    themesCss += `  ${cssVar}: ${resolvedVal};\n`;
  }
  themesCss += `}\n\n`;

  // Process Product B theme (Marked as Example Only)
  const productBTheme = themesData['product-b']?.theme || {};
  const productBTokens = extractThemeTokens(productBTheme);
  themesCss += `/* EXAMPLE ONLY — NOT AN APPROVED PRODUCT THEME. FOR ARCHITECTURE VALIDATION ONLY. */\n[data-theme="product-b"] {\n`;
  for (const [key, obj] of Object.entries(productBTokens)) {
    const cssVar = toCssVarName(key, 'theme');
    const resolvedVal = resolveTokenReference(obj.$value, flatPrimitives);
    themesCss += `  ${cssVar}: ${resolvedVal};\n`;
  }
  themesCss += `}\n\n`;

  // Process Dark Mode overrides (Marked as Provisional / Architecture Demonstration Only)
  const darkModeData = themesData['dark-mode'];
  if (darkModeData && darkModeData.semanticOverrides) {
    const darkSemantics = flattenTokens(darkModeData.semanticOverrides);
    themesCss += `/* PROVISIONAL / ARCHITECTURE DEMONSTRATION ONLY. NOT AN APPROVED AIRDATA DARK MODE. */\n[data-color-scheme="dark"],\n[data-theme="dark"] {\n`;
    for (const [key, obj] of Object.entries(darkSemantics)) {
      const cssVar = toCssVarName(key);
      const resolvedVal = resolveTokenReference(obj.$value, flatPrimitives);
      themesCss += `  ${cssVar}: ${resolvedVal};\n`;
    }
    themesCss += `}\n`;
  }

  fs.writeFileSync(path.join(cssDir, 'themes.css'), themesCss);

  // 10. Generate combined tokens.css
  const combinedCss = `/**\n * Airdata Design System - Complete Token Bundle\n * Import this single file in product applications.\n */\n@import './primitives.css';\n@import './semantic.css';\n@import './themes.css';\n@import './components.css';\n`;
  fs.writeFileSync(path.join(cssDir, 'tokens.css'), combinedCss);

  // 11. Generate TypeScript definitions (tokens.ts & tokens.d.ts)
  const breakpointMap = {};
  const mediaQueryMap = {};
  const motionDurationMap = {};
  const motionEasingMap = {};
  for (const [key, obj] of Object.entries(flatPrimitives)) {
    if (key.startsWith('breakpoint.')) {
      const bpName = key.replace('breakpoint.', '');
      breakpointMap[bpName] = obj.$value;
      const pxNum = parseInt(obj.$value, 10);
      const emVal = `${pxNum / 16}em`;
      mediaQueryMap[bpName] = `(min-width: ${emVal})`;
    } else if (key.startsWith('motion.duration.')) {
      const name = key.replace('motion.duration.', '');
      motionDurationMap[name] = obj.$value;
    } else if (key.startsWith('motion.easing.')) {
      const name = key.replace('motion.easing.', '');
      motionEasingMap[name] = obj.$value;
    }
  }

  let tsSource = `/**\n * Airdata Design System - Token Constants & Types\n * AUTO-GENERATED. DO NOT EDIT DIRECTLY.\n */\n\n`;
  tsSource += `export const primitiveTokens = ${JSON.stringify(flatPrimitives, null, 2)} as const;\n\n`;
  tsSource += `export const semanticTokens = ${JSON.stringify(flatSemantics, null, 2)} as const;\n\n`;
  tsSource += `export const componentTokens = ${JSON.stringify(flatComponents, null, 2)} as const;\n\n`;
  tsSource += `export const breakpoints = ${JSON.stringify(breakpointMap, null, 2)} as const;\n\n`;
  tsSource += `export const mediaQueries = ${JSON.stringify(mediaQueryMap, null, 2)} as const;\n\n`;
  tsSource += `export const motionDurations = ${JSON.stringify(motionDurationMap, null, 2)} as const;\n\n`;
  tsSource += `export const motionEasings = ${JSON.stringify(motionEasingMap, null, 2)} as const;\n\n`;
  tsSource += `export type BreakpointTier = keyof typeof breakpoints;\n\n`;
  tsSource += `export type MotionDurationTier = keyof typeof motionDurations;\n\n`;
  tsSource += `export type MotionEasingTier = keyof typeof motionEasings;\n\n`;
  tsSource += `export type ThemeName = 'core' | 'airdata' | 'product-a' | 'product-b';\n\n`;
  tsSource += `export type ColorScheme = 'light' | 'dark' | 'system';\n\n`;
  tsSource += `export interface ThemeBrandContract {\n  primary: string;\n  primaryHover: string;\n  primaryActive: string;\n  primarySubtle: string;\n  primaryBorder: string;\n  onPrimary: string;\n  focus: string;\n}\n\n`;
  tsSource += `export interface ThemeTypographyContract {\n  familySans: string;\n  familyMono: string;\n}\n\n`;
  tsSource += `export interface ThemeRadiusContract {\n  none: string;\n  sm: string;\n  md: string;\n  lg: string;\n  full: string;\n}\n\n`;
  tsSource += `export interface ThemeElevationContract {\n  none: string;\n  low: string;\n  medium: string;\n  high: string;\n}\n\n`;
  tsSource += `export interface ThemeContract {\n  brand: ThemeBrandContract;\n  typography: ThemeTypographyContract;\n  radius: ThemeRadiusContract;\n  elevation: ThemeElevationContract;\n}\n\n`;
  tsSource += `export const themeNames: ThemeName[] = ['core', 'airdata', 'product-a', 'product-b'];\n`;

  fs.writeFileSync(path.join(tsDir, 'tokens.ts'), tsSource);

  // Simple JS export for CommonJS/ESM
  let jsSource = `// Airdata Token Constants\nmodule.exports = {\n  primitiveTokens: ${JSON.stringify(flatPrimitives)},\n  semanticTokens: ${JSON.stringify(flatSemantics)},\n  componentTokens: ${JSON.stringify(flatComponents)},\n  breakpoints: ${JSON.stringify(breakpointMap)},\n  mediaQueries: ${JSON.stringify(mediaQueryMap)},\n  motionDurations: ${JSON.stringify(motionDurationMap)},\n  motionEasings: ${JSON.stringify(motionEasingMap)},\n  themeNames: ['core', 'airdata', 'product-a', 'product-b']\n};\n`;
  fs.writeFileSync(path.join(tsDir, 'tokens.js'), jsSource);

  let dtsSource = `// Airdata Token Types\nexport declare const primitiveTokens: Record<string, { $value: string; $type: string; $description?: string }>;\nexport declare const semanticTokens: Record<string, { $value: string; $type: string; $description?: string }>;\nexport declare const componentTokens: Record<string, { $value: string; $type: string; $description?: string }>;\nexport declare const breakpoints: {\n  readonly md: '768px';\n  readonly lg: '1024px';\n};\nexport declare const mediaQueries: {\n  readonly md: '(min-width: 48em)';\n  readonly lg: '(min-width: 64em)';\n};\nexport declare const motionDurations: {\n  readonly none: '0ms';\n  readonly fast: '100ms';\n  readonly standard: '200ms';\n  readonly slow: '300ms';\n};\nexport declare const motionEasings: {\n  readonly standard: 'cubic-bezier(0.4, 0, 0.2, 1)';\n  readonly enter: 'cubic-bezier(0, 0, 0.2, 1)';\n  readonly exit: 'cubic-bezier(0.4, 0, 1, 1)';\n};\nexport declare type BreakpointTier = keyof typeof breakpoints;\nexport declare type MotionDurationTier = keyof typeof motionDurations;\nexport declare type MotionEasingTier = keyof typeof motionEasings;\nexport declare type ThemeName = 'core' | 'airdata' | 'product-a' | 'product-b';\nexport declare type ColorScheme = 'light' | 'dark' | 'system';\nexport declare interface ThemeBrandContract {\n  primary: string;\n  primaryHover: string;\n  primaryActive: string;\n  primarySubtle: string;\n  primaryBorder: string;\n  onPrimary: string;\n  focus: string;\n}\nexport declare interface ThemeTypographyContract {\n  familySans: string;\n  familyMono: string;\n}\nexport declare interface ThemeRadiusContract {\n  none: string;\n  sm: string;\n  md: string;\n  lg: string;\n  full: string;\n}\nexport declare interface ThemeElevationContract {\n  none: string;\n  low: string;\n  medium: string;\n  high: string;\n}\nexport declare interface ThemeContract {\n  brand: ThemeBrandContract;\n  typography: ThemeTypographyContract;\n  radius: ThemeRadiusContract;\n  elevation: ThemeElevationContract;\n}\nexport declare const themeNames: ThemeName[];\n`;
  fs.writeFileSync(path.join(tsDir, 'tokens.d.ts'), dtsSource);

  // 12. Generate Figma Variables exchange JSON export (W3C DTCG format)
  const figmaPayload = {
    $schema: "https://design-tokens.github.io/community-group/format/",
    $description: "Exchange/generated token artifact intended for later Figma Variables mapping/import validation. Actual Figma collections, modes, aliases, and library structure will be validated in a later phase.",
    collections: {
      "01-Primitives": primitivesData,
      "02-Semantic": semanticData,
      "03-Themes": themesData,
      "04-Components": componentsData
    }
  };
  fs.writeFileSync(path.join(figmaDir, 'figma-variables.json'), JSON.stringify(figmaPayload, null, 2));

  console.log('[Airdata Tokens] Successfully generated:');
  console.log('  - dist/css/primitives.css');
  console.log('  - dist/css/semantic.css');
  console.log('  - dist/css/components.css');
  console.log('  - dist/css/themes.css');
  console.log('  - dist/css/tokens.css');
  console.log('  - dist/ts/tokens.ts');
  console.log('  - dist/figma/figma-variables.json');
}

build();
