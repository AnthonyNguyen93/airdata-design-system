/**
 * @file build-figma-foundations.js
 * @description Deterministic generator for the Airdata Design System Figma Foundations Sync Kit.
 *
 * Source of Truth: CODE / TOKENS (src/tokens/)
 * Generates:
 * 1. packages/design-system/figma/foundations/variables.json
 * 2. packages/design-system/figma/foundations/text-styles.json
 * 3. packages/design-system/figma/foundations/effect-styles.json
 * 4. packages/design-system/figma/foundations/mapping.json
 * 5. packages/design-system/figma/foundations/mapping.md
 * 6. packages/design-system/figma/foundations/metadata.json
 * 7. packages/design-system/figma/generated/figma-foundations-manifest.json
 *
 * Collections:
 * - DS / Primitives (Single mode: "Value")
 * - DS / Theme (Single mode: "Airdata")
 * - DS / Semantic (Two modes: "Light" and "Dark (Provisional)")
 *
 * Runs on native Node.js with zero external dependencies, no network calls, and no Figma credentials.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src', 'tokens');
const PRIMITIVES_DIR = path.join(SRC_DIR, 'primitives');
const SEMANTIC_DIR = path.join(SRC_DIR, 'semantic');
const THEMES_DIR = path.join(SRC_DIR, 'themes');
const COMPONENTS_DIR = path.join(SRC_DIR, 'components');

const FIGMA_DIR = path.join(ROOT_DIR, 'figma');
const FIGMA_FOUNDATIONS_DIR = path.join(FIGMA_DIR, 'foundations');
const FIGMA_GENERATED_DIR = path.join(FIGMA_DIR, 'generated');

// Read all JSON files in a directory
function readJsonFiles(dir) {
  if (!fs.existsSync(dir)) return {};
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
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
  // Sort keys for strict determinism
  const sortedKeys = Object.keys(obj).sort();
  for (const key of sortedKeys) {
    if (key.startsWith('$')) continue; // Skip metadata
    const value = obj[key];
    const newKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && '$value' in value) {
      result[newKey] = value;
    } else if (value && typeof value === 'object') {
      Object.assign(result, flattenTokens(value, newKey));
    }
  }
  return result;
}

// Convert string values (e.g., "1rem", "16px") to numeric pixel values
function toPixelNumber(val) {
  if (typeof val === 'number') return val;
  if (!val) return 0;
  if (val === 'none') return 0;
  if (val.endsWith('rem')) {
    return parseFloat(val) * 16;
  }
  if (val.endsWith('px')) {
    return parseFloat(val);
  }
  if (val.endsWith('ms')) {
    return parseFloat(val);
  }
  const parsed = parseFloat(val);
  return isNaN(parsed) ? 0 : parsed;
}

// Parse hex or rgba to Figma RGBA color object (0-1 range)
function parseColorToFigmaRgba(colorStr) {
  if (!colorStr) return { r: 0, g: 0, b: 0, a: 1 };
  const str = colorStr.trim();

  // Hex color
  if (str.startsWith('#')) {
    let hex = str.slice(1);
    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }
    const r = parseInt(hex.slice(0, 2), 16) / 255;
    const g = parseInt(hex.slice(2, 4), 16) / 255;
    const b = parseInt(hex.slice(4, 6), 16) / 255;
    const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
    return {
      r: Math.round(r * 10000) / 10000,
      g: Math.round(g * 10000) / 10000,
      b: Math.round(b * 10000) / 10000,
      a: Math.round(a * 10000) / 10000
    };
  }

  // RGBA format
  const rgbaMatch = str.match(/rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)\s*(?:,\s*([0-9.]+)\s*)?\)/i);
  if (rgbaMatch) {
    const r = parseFloat(rgbaMatch[1]) / 255;
    const g = parseFloat(rgbaMatch[2]) / 255;
    const b = parseFloat(rgbaMatch[3]) / 255;
    const a = rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1;
    return {
      r: Math.round(r * 10000) / 10000,
      g: Math.round(g * 10000) / 10000,
      b: Math.round(b * 10000) / 10000,
      a: Math.round(a * 10000) / 10000
    };
  }

  return { r: 0, g: 0, b: 0, a: 1 };
}

// Convert code dot.path to human-readable Figma Slash Name
function toFigmaName(tokenPath, category) {
  // Parts split
  const parts = tokenPath.split('.');

  if (category === 'primitive') {
    // brand.airdata.green -> Primitive / Color / Brand / Airdata / Green
    if (parts[0] === 'brand' && parts[1] === 'airdata') {
      const shade = parts[2].replace('green-', 'Green ').replace('green', 'Green');
      return `Primitive / Color / Brand / Airdata / ${shade.charAt(0).toUpperCase() + shade.slice(1)}`;
    }
    // color.neutral.900 -> Primitive / Color / Neutral / 900
    if (parts[0] === 'color') {
      if (parts[1] === 'alpha') {
        const name = parts[2].replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        return `Primitive / Color / Alpha / ${name}`;
      }
      const group = parts[1].charAt(0).toUpperCase() + parts[1].slice(1);
      const step = parts[2];
      return `Primitive / Color / ${group} / ${step}`;
    }
    // space.16 -> Primitive / Space / 16
    if (parts[0] === 'space') {
      return `Primitive / Space / ${parts[1]}`;
    }
    // radius.full -> Primitive / Radius / Full
    if (parts[0] === 'radius') {
      const step = parts[1] === 'full' ? 'Full' : parts[1];
      return `Primitive / Radius / ${step}`;
    }
    // border.width.1 -> Primitive / Border / 1
    if (parts[0] === 'border' && parts[1] === 'width') {
      return `Primitive / Border / ${parts[2]}`;
    }
    // motion.duration.fast -> Primitive / Motion / Duration / Fast
    if (parts[0] === 'motion' && parts[1] === 'duration') {
      const tier = parts[2].charAt(0).toUpperCase() + parts[2].slice(1);
      return `Primitive / Motion / Duration / ${tier}`;
    }
    // breakpoint.md -> Primitive / Breakpoint / Md
    if (parts[0] === 'breakpoint') {
      const bp = parts[1].charAt(0).toUpperCase() + parts[1].slice(1);
      return `Primitive / Breakpoint / ${bp}`;
    }
    // opacity.50 -> Primitive / Opacity / 50
    if (parts[0] === 'opacity') {
      return `Primitive / Opacity / ${parts[1]}`;
    }
    // zIndex.modal -> Primitive / Z-Index / Modal
    if (parts[0] === 'zIndex') {
      const name = parts[1].replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\b\w/g, c => c.toUpperCase());
      return `Primitive / Z-Index / ${name}`;
    }
  }

  if (category === 'brand' || category === 'theme') {
    // theme.brand.primary -> Brand / Primary
    if (tokenPath.startsWith('theme.brand.')) {
      const prop = tokenPath.replace('theme.brand.', '');
      const formatted = prop.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\b\w/g, c => c.toUpperCase());
      return `Brand / ${formatted}`;
    }
    // theme.radius.sm -> Radius / Sm
    if (tokenPath.startsWith('theme.radius.')) {
      const prop = tokenPath.replace('theme.radius.', '');
      const formatted = prop.charAt(0).toUpperCase() + prop.slice(1);
      return `Radius / ${formatted}`;
    }
    if (tokenPath.startsWith('theme.typography.family.')) {
      const prop = tokenPath.replace('theme.typography.family.', '');
      const formatted = prop.charAt(0).toUpperCase() + prop.slice(1);
      return `Typography / Family ${formatted}`;
    }
  }

  if (category === 'semantic') {
    // color.text.primary -> Semantic / Color / Text / Primary
    // color.action.primary.default -> Semantic / Color / Action / Primary / Default
    if (parts[0] === 'color') {
      const segs = parts.slice(1).map(s => {
        const withSpaces = s.replace(/([a-z])([A-Z])/g, '$1 $2');
        return withSpaces.charAt(0).toUpperCase() + withSpaces.slice(1);
      });
      return `Semantic / Color / ${segs.join(' / ')}`;
    }
    // layout.gutter.compact -> Semantic / Layout / Gutter / Compact
    if (parts[0] === 'layout' && parts[1] === 'gutter') {
      const tier = parts[2].charAt(0).toUpperCase() + parts[2].slice(1);
      return `Semantic / Layout / Gutter / ${tier}`;
    }
    // layer.modal -> Semantic / Layer / Modal
    if (parts[0] === 'layer') {
      const name = parts[1].replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\b\w/g, c => c.toUpperCase());
      return `Semantic / Layer / ${name}`;
    }
  }

  // Fallback
  return parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' / ');
}

// Resolve raw value through reference chains
function resolveRawValue(ref, flatPrimitives, themesData, flatSemantics) {
  if (typeof ref !== 'string') return ref;
  const match = ref.match(/^\{(.+)\}$/);
  if (!match) return ref;

  const target = match[1];

  if (target.startsWith('theme.typography.family.')) {
    const role = target.slice('theme.typography.family.'.length);
    const token = themesData.airdata?.theme?.typography?.family?.[role];
    if (!token) throw new Error('Missing typography family role: ' + target);
    return resolveRawValue(token.$value, flatPrimitives, themesData, flatSemantics);
  }

  // If pointing to theme contract
  if (target.startsWith('theme.brand.')) {
    const prop = target.replace('theme.brand.', '');
    const airdataTheme = themesData['airdata']?.theme?.brand;
    if (airdataTheme && airdataTheme[prop]) {
      return resolveRawValue(airdataTheme[prop].$value, flatPrimitives, themesData, flatSemantics);
    }
  }

  if (target.startsWith('theme.radius.')) {
    const prop = target.replace('theme.radius.', '');
    const airdataTheme = themesData['airdata']?.theme?.radius;
    if (airdataTheme && airdataTheme[prop]) {
      return resolveRawValue(airdataTheme[prop].$value, flatPrimitives, themesData, flatSemantics);
    }
  }

  // If pointing to semantic
  if (flatSemantics[target]) {
    return resolveRawValue(flatSemantics[target].$value, flatPrimitives, themesData, flatSemantics);
  }

  // If pointing to primitive
  if (flatPrimitives[target]) {
    return flatPrimitives[target].$value;
  }

  return ref;
}

// Map reference to target Figma Variable Name
function resolveFigmaAlias(ref, primitivesFigmaMap, brandFigmaMap, semanticFigmaMap) {
  if (typeof ref !== 'string') return null;
  const match = ref.match(/^\{(.+)\}$/);
  if (!match) return null;

  const target = match[1];

  if (target.startsWith('theme.brand.')) {
    return brandFigmaMap[target] || null;
  }
  if (target.startsWith('theme.radius.')) {
    return brandFigmaMap[target] || null;
  }
  if (semanticFigmaMap && semanticFigmaMap[target]) {
    return semanticFigmaMap[target];
  }
  if (primitivesFigmaMap && primitivesFigmaMap[target]) {
    return primitivesFigmaMap[target];
  }

  return null;
}

// Parse box-shadow CSS string into Figma DROP_SHADOW effects
function parseBoxShadowToFigmaEffects(cssValue) {
  if (!cssValue || cssValue === 'none') {
    return [];
  }

  // Split multiple shadow layers: e.g. "0 1px 3px 0 rgba(...), 0 1px 2px -1px rgba(...)"
  // Split on comma not enclosed in parentheses
  const layers = [];
  let current = '';
  let inParens = 0;
  for (let i = 0; i < cssValue.length; i++) {
    const char = cssValue[i];
    if (char === '(') inParens++;
    else if (char === ')') inParens--;
    else if (char === ',' && inParens === 0) {
      layers.push(current.trim());
      current = '';
      continue;
    }
    current += char;
  }
  if (current.trim()) layers.push(current.trim());

  return layers.map(layer => {
    // Regex extracts: x, y, blur, [spread], color
    // e.g. "0 1px 3px 0 rgba(15, 23, 42, 0.06)"
    const colorMatch = layer.match(/(rgba?\([^)]+\)|#[0-9a-fA-F]+)/);
    const colorStr = colorMatch ? colorMatch[1] : 'rgba(0,0,0,0.1)';
    const numPart = layer.replace(colorStr, '').trim();
    const parts = numPart.split(/\s+/).map(p => parseFloat(p));

    const x = parts[0] || 0;
    const y = parts[1] || 0;
    const blur = parts[2] || 0;
    const spread = parts.length > 3 ? parts[3] : 0;

    return {
      type: 'DROP_SHADOW',
      color: parseColorToFigmaRgba(colorStr),
      colorHex: colorStr,
      offset: { x, y },
      radius: blur,
      spread: spread,
      blendMode: 'NORMAL',
      visible: true
    };
  });
}

function build() {
  console.log('[Figma Foundations] Starting Figma foundations compilation...');

  // Ensure directories exist
  [FIGMA_DIR, FIGMA_FOUNDATIONS_DIR, FIGMA_GENERATED_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  });

  // 1. Load source tokens
  const primitivesData = readJsonFiles(PRIMITIVES_DIR);
  const semanticData = readJsonFiles(SEMANTIC_DIR);
  const themesData = readJsonFiles(THEMES_DIR);
  const componentsData = readJsonFiles(COMPONENTS_DIR);

  const flatPrimitives = {};
  for (const groupData of Object.values(primitivesData)) {
    Object.assign(flatPrimitives, flattenTokens(groupData));
  }

  const flatSemantics = {};
  for (const groupData of Object.values(semanticData)) {
    Object.assign(flatSemantics, flattenTokens(groupData));
  }

  const flatComponents = {};
  for (const groupData of Object.values(componentsData)) {
    Object.assign(flatComponents, flattenTokens(groupData));
  }

  // Hash input files for synchronization drift detection
  const inputHash = crypto.createHash('sha256');
  const allInputFiles = [
    ...Object.keys(primitivesData).map(k => path.join(PRIMITIVES_DIR, `${k}.json`)),
    ...Object.keys(semanticData).map(k => path.join(SEMANTIC_DIR, `${k}.json`)),
    ...Object.keys(themesData).map(k => path.join(THEMES_DIR, `${k}.json`)),
    ...Object.keys(componentsData).map(k => path.join(COMPONENTS_DIR, `${k}.json`))
  ].sort();

  for (const file of allInputFiles) {
    inputHash.update(fs.readFileSync(file, 'utf8'));
  }
  const sourceFingerprint = inputHash.digest('hex');

  // Maps for alias resolution
  const primitivesFigmaMap = {};
  const brandFigmaMap = {};
  const semanticFigmaMap = {};

  // =========================================================================
  // 2. Collection: DS / Primitives (Mode: "Value")
  // =========================================================================
  const primitiveVariables = [];

  // Sort primitive tokens by key for determinism
  const sortedPrimitiveKeys = Object.keys(flatPrimitives).sort();

  for (const key of sortedPrimitiveKeys) {
    const token = flatPrimitives[key];
    const type = token.$type;
    const value = token.$value;

    let figmaType = 'STRING';
    let resolvedVal = value;
    let numericValue = null;
    let figmaRgba = null;

    if (type === 'color') {
      figmaType = 'COLOR';
      figmaRgba = parseColorToFigmaRgba(value);
    } else if (type === 'spacing' || type === 'borderRadius' || type === 'borderWidth' || type === 'duration' || type === 'dimension' || type === 'opacity') {
      figmaType = 'FLOAT';
      numericValue = toPixelNumber(value);
      resolvedVal = numericValue;
    }

    const figmaName = toFigmaName(key, 'primitive');
    primitivesFigmaMap[key] = figmaName;

    const varItem = {
      id: `var-primitive-${key.replace(/\./g, '-')}`,
      figmaName,
      collection: 'DS / Primitives',
      mode: 'Value',
      type: figmaType,
      sourceToken: key,
      sourceType: type,
      aliasOf: null,
      rawValue: value,
      resolvedValue: resolvedVal,
      ...(numericValue !== null ? { numericValue } : {}),
      ...(figmaRgba ? { figmaColor: figmaRgba } : {}),
      status: 'stable',
      description: token.$description || ''
    };

    primitiveVariables.push(varItem);
  }

  // =========================================================================
  // 3. Collection: DS / Theme (Mode: "Airdata")
  // =========================================================================
  const themeVariables = [];
  const brandVariables = themeVariables; // alias for backwards compatibility
  const airdataTheme = themesData['airdata']?.theme || {};

  // Brand identity roles
  if (airdataTheme.brand) {
    const brandTokens = flattenTokens(airdataTheme.brand, 'theme.brand');
    const sortedBrandKeys = Object.keys(brandTokens).sort();
    for (const key of sortedBrandKeys) {
      const token = brandTokens[key];
      const figmaName = toFigmaName(key, 'theme');
      brandFigmaMap[key] = figmaName;

      const aliasTarget = resolveFigmaAlias(token.$value, primitivesFigmaMap, brandFigmaMap, semanticFigmaMap);
      const rawResolved = resolveRawValue(token.$value, flatPrimitives, themesData, flatSemantics);

      themeVariables.push({
        id: `var-theme-${key.replace(/\./g, '-')}`,
        figmaName,
        collection: 'DS / Theme',
        mode: 'Airdata',
        type: 'COLOR',
        sourceToken: key,
        sourceType: token.$type,
        aliasOf: aliasTarget,
        rawReference: token.$value,
        resolvedValue: rawResolved,
        figmaColor: parseColorToFigmaRgba(rawResolved),
        status: 'stable',
        description: token.$description || ''
      });
    }
  }

  // Theme radius roles
  if (airdataTheme.radius) {
    const radiusTokens = flattenTokens(airdataTheme.radius, 'theme.radius');
    const sortedRadiusKeys = Object.keys(radiusTokens).sort();
    for (const key of sortedRadiusKeys) {
      const token = radiusTokens[key];
      const figmaName = toFigmaName(key, 'theme');
      brandFigmaMap[key] = figmaName;

      const aliasTarget = resolveFigmaAlias(token.$value, primitivesFigmaMap, brandFigmaMap, semanticFigmaMap);
      const rawResolved = resolveRawValue(token.$value, flatPrimitives, themesData, flatSemantics);
      const numericValue = toPixelNumber(rawResolved);

      themeVariables.push({
        id: `var-theme-${key.replace(/\./g, '-')}`,
        figmaName,
        collection: 'DS / Theme',
        mode: 'Airdata',
        type: 'FLOAT',
        sourceToken: key,
        sourceType: token.$type,
        aliasOf: aliasTarget,
        rawReference: token.$value,
        resolvedValue: numericValue,
        numericValue,
        status: 'stable',
        description: token.$description || ''
      });
    }
  }

  // =========================================================================
  // 4. Collection: DS / Semantic (Modes: "Light", "Dark (Provisional)")
  // =========================================================================
  const semanticVariables = [];
  const darkModeData = themesData['dark-mode'];
  const darkOverrides = darkModeData?.semanticOverrides ? flattenTokens(darkModeData.semanticOverrides) : {};

  // Build semantic names map
  const sortedSemanticKeys = Object.keys(flatSemantics).sort();
  for (const key of sortedSemanticKeys) {
    semanticFigmaMap[key] = toFigmaName(key, 'semantic');
  }

  for (const key of sortedSemanticKeys) {
    const token = flatSemantics[key];
    const type = token.$type;
    const lightRef = token.$value;

    // Determine type
    let figmaType = 'STRING';
    if (type === 'color') figmaType = 'COLOR';
    else if (type === 'dimension' || type === 'spacing' || type === 'borderRadius') figmaType = 'FLOAT';

    // Light Mode resolution
    const lightAlias = resolveFigmaAlias(lightRef, primitivesFigmaMap, brandFigmaMap, semanticFigmaMap);
    const lightResolved = resolveRawValue(lightRef, flatPrimitives, themesData, flatSemantics);
    const lightVal = figmaType === 'FLOAT' ? toPixelNumber(lightResolved) : lightResolved;

    // Dark Mode resolution
    const darkToken = darkOverrides[key];
    let darkRef = lightRef;
    let darkAlias = lightAlias;
    let darkResolved = lightResolved;

    if (darkToken) {
      darkRef = darkToken.$value;
      darkAlias = resolveFigmaAlias(darkRef, primitivesFigmaMap, brandFigmaMap, semanticFigmaMap);
      darkResolved = resolveRawValue(darkRef, flatPrimitives, themesData, flatSemantics);
    }
    const darkVal = figmaType === 'FLOAT' ? toPixelNumber(darkResolved) : darkResolved;

    const figmaName = semanticFigmaMap[key];

    semanticVariables.push({
      id: `var-semantic-${key.replace(/\./g, '-')}`,
      figmaName,
      collection: 'DS / Semantic',
      type: figmaType,
      sourceToken: key,
      sourceType: type,
      description: token.$description || '',
      modes: {
        'Light': {
          aliasOf: lightAlias,
          rawReference: lightRef,
          resolvedValue: lightVal,
          ...(figmaType === 'COLOR' ? { figmaColor: parseColorToFigmaRgba(lightResolved) } : {}),
          status: 'stable'
        },
        'Dark (Provisional)': {
          aliasOf: darkAlias,
          rawReference: darkRef,
          resolvedValue: darkVal,
          ...(figmaType === 'COLOR' ? { figmaColor: parseColorToFigmaRgba(darkResolved) } : {}),
          status: 'provisional'
        }
      }
    });
  }

  // Combine all variables for variables.json
  const variablesPayload = {
    $schema: "https://airdata.design/schema/figma-variables-v1.json",
    version: "0.1.0",
    sourceFingerprint,
    collections: [
      {
        name: "DS / Primitives",
        modes: ["Value"],
        variableCount: primitiveVariables.length,
        variables: primitiveVariables
      },
      {
        name: "DS / Theme",
        modes: ["Airdata"],
        variableCount: themeVariables.length,
        variables: themeVariables
      },
      {
        name: "DS / Semantic",
        modes: ["Light", "Dark (Provisional)"],
        variableCount: semanticVariables.length,
        variables: semanticVariables
      }
    ]
  };

  fs.writeFileSync(path.join(FIGMA_FOUNDATIONS_DIR, 'variables.json'), JSON.stringify(variablesPayload, null, 2));

  // =========================================================================
  // 5. Typography: Figma Text Styles (13 Roles)
  // =========================================================================
  const textStyles = [];
  const semTypography = semanticData['typography']?.text || {};

  function parseTypographyRole(roleKey, roleObj, usageDesc) {
    const fontSizeRef = roleObj.fontSize?.$value || '{font.size.md}';
    const fontWeightRef = roleObj.fontWeight?.$value || '{font.weight.regular}';
    const lineHeightRef = roleObj.lineHeight?.$value || '{font.lineHeight.normal}';
    const letterSpacingRef = roleObj.letterSpacing?.$value || '{font.letterSpacing.normal}';
    const fontFamilyRef = roleObj.fontFamily?.$value || '{theme.typography.family.sans}';

    const fontSizeRaw = resolveRawValue(fontSizeRef, flatPrimitives, themesData, flatSemantics);
    const fontWeightRaw = resolveRawValue(fontWeightRef, flatPrimitives, themesData, flatSemantics);
    const lineHeightRaw = resolveRawValue(lineHeightRef, flatPrimitives, themesData, flatSemantics);
    const letterSpacingRaw = resolveRawValue(letterSpacingRef, flatPrimitives, themesData, flatSemantics);
    const fontFamilyRaw = resolveRawValue(fontFamilyRef, flatPrimitives, themesData, flatSemantics);

    const fontSizePx = toPixelNumber(fontSizeRaw);
    const fontWeightNum = parseInt(fontWeightRaw, 10);
    const lineHeightVal = parseFloat(lineHeightRaw);
    const lineHeightPx = Math.round(fontSizePx * lineHeightVal * 10) / 10;

    let letterSpacingPx = 0;
    if (letterSpacingRaw.endsWith('em')) {
      letterSpacingPx = Math.round(parseFloat(letterSpacingRaw) * fontSizePx * 100) / 100;
    }

    // Weight names
    let fontWeightName = 'Regular';
    if (fontWeightNum >= 700) fontWeightName = 'Bold';
    else if (fontWeightNum >= 600) fontWeightName = 'SemiBold';
    else if (fontWeightNum >= 500) fontWeightName = 'Medium';

    // Primary font family for Figma (strip quotes and fallback stacks)
    const primaryFamily = fontFamilyRaw.split(',')[0].trim().replace(/^["']|["']$/g, '');

    // Figma Name formatting: e.g. "Typography / Heading / Xl"
    const parts = roleKey.split('.');
    const figmaCategory = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
    const figmaVariant = parts[1] ? (parts[1].toUpperCase() === 'XL' || parts[1].toUpperCase() === 'LG' || parts[1].toUpperCase() === 'MD' || parts[1].toUpperCase() === 'SM' ? parts[1].charAt(0).toUpperCase() + parts[1].slice(1) : parts[1].charAt(0).toUpperCase() + parts[1].slice(1)) : '';
    const figmaName = figmaVariant ? `Typography / ${figmaCategory} / ${figmaVariant}` : `Typography / ${figmaCategory}`;

    return {
      id: `style-text-${roleKey.replace(/\./g, '-')}`,
      figmaName,
      sourceTokenRole: `text.${roleKey}`,
      fontFamily: primaryFamily,
      fallbackStack: fontFamilyRaw,
      fontSize: fontSizePx,
      fontWeight: fontWeightNum,
      fontWeightName,
      lineHeight: lineHeightPx,
      lineHeightUnit: 'PIXELS',
      lineHeightMultiplier: lineHeightVal,
      letterSpacing: letterSpacingPx,
      letterSpacingUnit: 'PIXELS',
      letterSpacingEm: letterSpacingRaw,
      intendedUsage: usageDesc,
      resolvedTokens: {
        fontSize: fontSizeRaw,
        fontWeight: fontWeightRaw,
        lineHeight: lineHeightRaw,
        letterSpacing: letterSpacingRaw,
        fontFamily: fontFamilyRaw
      }
    };
  }

  // Map 13 canonical roles
  textStyles.push(parseTypographyRole('display.lg', semTypography.display.lg, 'Display hero titles, high-impact splash numbers'));
  textStyles.push(parseTypographyRole('heading.xl', semTypography.heading.xl, 'Primary page headlines, main dashboard view titles'));
  textStyles.push(parseTypographyRole('heading.lg', semTypography.heading.lg, 'Major section titles, modal headers, drawer titles'));
  textStyles.push(parseTypographyRole('heading.md', semTypography.heading.md, 'Sub-section headers, card group titles, panel headers'));
  textStyles.push(parseTypographyRole('heading.sm', semTypography.heading.sm, 'Lead body paragraphs, emphasized callouts, subheadings'));
  textStyles.push(parseTypographyRole('body.lg', semTypography.body.lg, 'Lead paragraphs and long-form editorial reading'));
  textStyles.push(parseTypographyRole('body.md', semTypography.body.md, 'Standard baseline body copy, descriptions, input values'));
  textStyles.push(parseTypographyRole('body.sm', semTypography.body.sm, 'Dense table cells, secondary descriptions, metadata'));
  textStyles.push(parseTypographyRole('label.lg', semTypography.label.lg, 'Prominent interactive labels, large buttons'));
  textStyles.push(parseTypographyRole('label.md', semTypography.label.md, 'Standard form control labels, tabs, table column headers'));
  textStyles.push(parseTypographyRole('label.sm', semTypography.label.sm, 'Compact controls, small badges, auxiliary action tags'));
  textStyles.push(parseTypographyRole('caption', semTypography.caption, 'Captions, helper hints, legal text, timestamps'));
  textStyles.push(parseTypographyRole('code', semTypography.code, 'Inline code snippets, tabular technical data, flight hex codes'));

  const textStylesPayload = {
    $schema: "https://airdata.design/schema/figma-text-styles-v1.json",
    version: "0.1.0",
    sourceFingerprint,
    fontFamilyContract: {
      primarySans: "Airdata UI",
      primaryMono: "Airdata UI",
      availabilityNotice: "Sync contract requires Airdata UI availability and prohibits silent font substitution. Local plugin scaffold implements planned fail-stop behavior."
    },
    stylesCount: textStyles.length,
    styles: textStyles
  };

  fs.writeFileSync(path.join(FIGMA_FOUNDATIONS_DIR, 'text-styles.json'), JSON.stringify(textStylesPayload, null, 2));

  // =========================================================================
  // 6. Effect Styles: Elevations 0–3
  // =========================================================================
  const effectStyles = [];
  const elevationTokens = primitivesData['elevation']?.shadow || {};

  for (const [level, token] of Object.entries(elevationTokens)) {
    const figmaName = `Effect / Elevation / ${level}`;
    const effects = parseBoxShadowToFigmaEffects(token.$value);

    effectStyles.push({
      id: `style-effect-elevation-${level}`,
      figmaName,
      sourceToken: `shadow.${level}`,
      level: parseInt(level, 10),
      description: token.$description || `Airdata elevation level ${level}`,
      cssValue: token.$value,
      effects
    });
  }

  const effectStylesPayload = {
    $schema: "https://airdata.design/schema/figma-effect-styles-v1.json",
    version: "0.1.0",
    sourceFingerprint,
    stylesCount: effectStyles.length,
    styles: effectStyles
  };

  fs.writeFileSync(path.join(FIGMA_FOUNDATIONS_DIR, 'effect-styles.json'), JSON.stringify(effectStylesPayload, null, 2));

  // =========================================================================
  // 7. Metadata: Layout, Motion, Component Token Binding Targets (04B)
  // =========================================================================
  const componentBindingTargets = [];
  const sortedComponentKeys = Object.keys(flatComponents).sort();

  for (const key of sortedComponentKeys) {
    const token = flatComponents[key];
    const ref = token.$value;
    const targetAlias = resolveFigmaAlias(ref, primitivesFigmaMap, brandFigmaMap, semanticFigmaMap);
    const resolved = resolveRawValue(ref, flatPrimitives, themesData, flatSemantics);

    const compParts = key.split('.');
    const componentName = compParts[1] ? compParts[1].charAt(0).toUpperCase() + compParts[1].slice(1) : 'Component';

    componentBindingTargets.push({
      codeToken: key,
      component: componentName,
      tokenType: token.$type,
      sourceReference: ref,
      targetFigmaVariable: targetAlias,
      resolvedValue: resolved,
      classification: "04B binding target",
      status: "ready"
    });
  }

  const metadataPayload = {
    $schema: "https://airdata.design/schema/figma-metadata-v1.json",
    version: "0.1.0",
    sourceFingerprint,
    layout: {
      breakpoints: [
        {
          name: "Base",
          value: "0px",
          representation: "documentation",
          usageMetadata: ["mobile-first-baseline"],
          note: "Starting mobile-first viewport (320px–767px)"
        },
        {
          name: "md",
          value: "768px",
          numericValue: 768,
          representation: "variable",
          usageMetadata: ["responsive-breakpoint"],
          figmaVariable: "Primitive / Breakpoint / Md",
          note: "Medium tablet/compact viewport threshold"
        },
        {
          name: "lg",
          value: "1024px",
          numericValue: 1024,
          representation: "variable",
          usageMetadata: ["responsive-breakpoint"],
          figmaVariable: "Primitive / Breakpoint / Lg",
          note: "Desktop viewport threshold"
        }
      ],
      gutters: [
        { name: "compact", value: "16px", numericValue: 16, classification: "Variable & Layout Grid Metadata", figmaVariable: "Semantic / Layout / Gutter / Compact" },
        { name: "default", value: "24px", numericValue: 24, classification: "Variable & Layout Grid Metadata", figmaVariable: "Semantic / Layout / Gutter / Default" },
        { name: "wide", value: "32px", numericValue: 32, classification: "Variable & Layout Grid Metadata", figmaVariable: "Semantic / Layout / Gutter / Wide" }
      ],
      grids: [
        { name: "4 Columns (Compact)", columns: 4, gutter: 16, margin: 16, classification: "Figma layout-grid metadata", targetBreakpoint: "Base (<768px)" },
        { name: "8 Columns (Intermediate)", columns: 8, gutter: 24, margin: 24, classification: "Figma layout-grid metadata", targetBreakpoint: "md (768px–1023px)" },
        { name: "12 Columns (Desktop)", columns: 12, gutter: 32, margin: 32, classification: "Figma layout-grid metadata", targetBreakpoint: "lg (>=1024px)" }
      ],
      containers: [
        { name: "fluid", value: "100%", classification: "Documentation-only", note: "Full width flexible layout container" },
        { name: "pageMax", value: "80rem", numericPx: 1280, classification: "Documentation-only", note: "1280px maximum content width frame constraint" },
        { name: "proseMax", value: "65ch", classification: "Documentation-only", note: "Optimal reading line length constraint" }
      ]
    },
    motion: {
      durations: [
        { name: "none", codeToken: "motion.duration.none", value: "0ms", numericMs: 0, figmaVariable: "Primitive / Motion / Duration / None", classification: "Variable" },
        { name: "fast", codeToken: "motion.duration.fast", value: "100ms", numericMs: 100, figmaVariable: "Primitive / Motion / Duration / Fast", classification: "Variable" },
        { name: "standard", codeToken: "motion.duration.standard", value: "200ms", numericMs: 200, figmaVariable: "Primitive / Motion / Duration / Standard", classification: "Variable" },
        { name: "slow", codeToken: "motion.duration.slow", value: "300ms", numericMs: 300, figmaVariable: "Primitive / Motion / Duration / Slow", classification: "Variable" }
      ],
      easings: [
        { name: "standard", codeToken: "motion.easing.standard", value: "cubic-bezier(0.4, 0, 0.2, 1)", classification: "Documentation-only metadata", note: "Balanced easing for in-place state transitions" },
        { name: "enter", codeToken: "motion.easing.enter", value: "cubic-bezier(0, 0, 0.2, 1)", classification: "Documentation-only metadata", note: "Decelerating entrance for entering overlays" },
        { name: "exit", codeToken: "motion.easing.exit", value: "cubic-bezier(0.4, 0, 1, 1)", classification: "Documentation-only metadata", note: "Accelerating exit for dismissing overlays" }
      ]
    },
    phase04bPreparation: {
      description: "Component token binding targets for Phase 04B Figma Component Library construction. Zero token alterations made in Phase 04A.",
      totalComponentTokens: componentBindingTargets.length,
      targets: componentBindingTargets
    }
  };

  fs.writeFileSync(path.join(FIGMA_FOUNDATIONS_DIR, 'metadata.json'), JSON.stringify(metadataPayload, null, 2));

  // =========================================================================
  // 8. Mapping JSON & Markdown (mapping.json, mapping.md)
  // =========================================================================
  const allMappings = [
    ...primitiveVariables.map(v => ({
      codeToken: v.sourceToken,
      figmaName: v.figmaName,
      type: v.type,
      kind: 'variable',
      collection: v.collection,
      mode: v.mode,
      aliasOf: v.aliasOf,
      resolvedValue: v.resolvedValue
    })),
    ...brandVariables.map(v => ({
      codeToken: v.sourceToken,
      figmaName: v.figmaName,
      type: v.type,
      kind: 'variable',
      collection: v.collection,
      mode: v.mode,
      aliasOf: v.aliasOf,
      resolvedValue: v.resolvedValue
    })),
    ...semanticVariables.map(v => ({
      codeToken: v.sourceToken,
      figmaName: v.figmaName,
      type: v.type,
      kind: 'variable',
      collection: v.collection,
      mode: 'Light & Dark (Provisional)',
      lightAlias: v.modes['Light'].aliasOf,
      lightValue: v.modes['Light'].resolvedValue,
      darkAlias: v.modes['Dark (Provisional)'].aliasOf,
      darkValue: v.modes['Dark (Provisional)'].resolvedValue
    })),
    ...textStyles.map(s => ({
      codeToken: s.sourceTokenRole,
      figmaName: s.figmaName,
      type: 'TEXT_STYLE',
      kind: 'textStyle',
      collection: null,
      mode: null,
      aliasOf: null,
      resolvedValue: `${s.fontFamily} ${s.fontWeight} (${s.fontWeightName}) ${s.fontSize}px / ${s.lineHeight}px`
    })),
    ...effectStyles.map(e => ({
      codeToken: e.sourceToken,
      figmaName: e.figmaName,
      type: 'EFFECT_STYLE',
      kind: 'effectStyle',
      collection: null,
      mode: null,
      aliasOf: null,
      resolvedValue: e.cssValue
    }))
  ];

  fs.writeFileSync(path.join(FIGMA_FOUNDATIONS_DIR, 'mapping.json'), JSON.stringify({
    version: "0.1.0",
    sourceFingerprint,
    totalMappedItems: allMappings.length,
    mappings: allMappings
  }, null, 2));

  // Build mapping.md
  let mappingMd = `# Airdata Design System — Code to Figma Mapping Directory

This document provides a human-readable bridge between the authoritative code design tokens and their corresponding Figma variables and styles.

**Source of Truth:** Code Design Tokens (\`packages/design-system/src/tokens/\`)  
**Sync Status:** Phase 04A Foundations Synchronized  
**Fingerprint:** \`${sourceFingerprint}\`

---

## 1. Variable Collections & Modes Architecture

| Collection | Mode(s) | Status | Purpose |
|---|---|---|---|
| **DS / Primitives** | \`Value\` | Stable | Raw color scales, dimensions, borders, and radius steps |
| **DS / Theme** | \`Airdata\` | Stable | Official Airdata corporate identity roles (\`#16610E\`) and theme radius roles |
| **DS / Semantic** | \`Light\` / \`Dark (Provisional)\` | Light: Stable<br>Dark: Provisional | Contextual UI purpose (text, surface, border, action, feedback) |

---

## 2. Theme Roles & Brand Identity Alias Contract

| Code Token | Figma Variable Name | Collection | Raw Alias Reference | Resolved Value |
|---|---|---|---|---|
| \`theme.brand.primary\` | \`Brand / Primary\` | DS / Theme | \`{brand.airdata.green}\` | Resolved \`#16610E\` (Contrast reference: 7.64:1 on white) |
| \`theme.brand.primaryHover\` | \`Brand / Primary Hover\` | DS / Theme | \`{brand.airdata.green-800}\` | Resolved \`#10470A\` |
| \`theme.brand.primaryActive\` | \`Brand / Primary Active\` | DS / Theme | \`{brand.airdata.green-900}\` | Resolved \`#0A2E06\` |
| \`theme.brand.primarySubtle\` | \`Brand / Primary Subtle\` | DS / Theme | \`{brand.airdata.green-50}\` | Resolved \`#E8F5E5\` |
| \`theme.brand.primaryBorder\` | \`Brand / Primary Border\` | DS / Theme | \`{brand.airdata.green-300}\` | Resolved \`#77C265\` |
| \`theme.brand.onPrimary\` | \`Brand / On Primary\` | DS / Theme | \`{color.neutral.0}\` | Resolved \`#FFFFFF\` |
| \`theme.brand.focus\` | \`Brand / Focus\` | DS / Theme | \`{brand.airdata.green}\` | Resolved \`#16610E\` (Contrast reference: 7.64:1 on white) |
| \`theme.radius.none\` | \`Radius / None\` | DS / Theme | \`{radius.0}\` | 0px |
| \`theme.radius.sm\` | \`Radius / Sm\` | DS / Theme | \`{radius.4}\` | 4px |
| \`theme.radius.md\` | \`Radius / Md\` | DS / Theme | \`{radius.8}\` | 8px |
| \`theme.radius.lg\` | \`Radius / Lg\` | DS / Theme | \`{radius.12}\` | 12px |
| \`theme.radius.full\` | \`Radius / Full\` | DS / Theme | \`{radius.full}\` | 9999px |

---

## 3. Key Semantic Color Roles (Light vs Dark Provisional)

| Code Token | Figma Variable Name | Light Alias / Value | Dark (Provisional) Alias / Value |
|---|---|---|---|
| \`color.text.primary\` | \`Semantic / Color / Text / Primary\` | \`Primitive / Color / Neutral / 900\` (\`#0F172A\`) | \`Primitive / Color / Neutral / 50\` (\`#F8FAFC\`) |
| \`color.text.secondary\` | \`Semantic / Color / Text / Secondary\` | \`Primitive / Color / Neutral / 600\` (\`#475569\`) | \`Primitive / Color / Neutral / 400\` (\`#94A3B8\`) |
| \`color.text.tertiary\` | \`Semantic / Color / Text / Tertiary\` | \`Primitive / Color / Neutral / 500\` (\`#64748B\`) | \`Primitive / Color / Neutral / 500\` (\`#64748B\`) |
| \`color.text.brand\` | \`Semantic / Color / Text / Brand\` | \`Brand / Primary\` (\`#16610E\`) | \`Brand / Primary\` (\`#16610E\`) |
| \`color.background.canvas\` | \`Semantic / Color / Background / Canvas\` | \`Primitive / Color / Neutral / 50\` (\`#F8FAFC\`) | \`Primitive / Color / Neutral / 950\` (\`#020617\`) |
| \`color.surface.default\` | \`Semantic / Color / Surface / Default\` | \`Primitive / Color / Neutral / 0\` (\`#FFFFFF\`) | \`Primitive / Color / Neutral / 900\` (\`#0F172A\`) |
| \`color.surface.brandSubtle\` | \`Semantic / Color / Surface / Brand Subtle\` | \`Brand / Primary Subtle\` (\`#E8F5E5\`) | \`Primitive / Color / Neutral / 800\` (\`#1E293B\`) |
| \`color.border.default\` | \`Semantic / Color / Border / Default\` | \`Primitive / Color / Neutral / 200\` (\`#E2E8F0\`) | \`Primitive / Color / Neutral / 800\` (\`#1E293B\`) |
| \`color.border.control\` | \`Semantic / Color / Border / Control\` | \`Primitive / Color / Neutral / 500\` (\`#64748B\`) | \`Primitive / Color / Neutral / 500\` (\`#64748B\`) |
| \`color.border.controlHover\` | \`Semantic / Color / Border / Control Hover\` | \`Primitive / Color / Neutral / 600\` (\`#475569\`) | \`Primitive / Color / Neutral / 400\` (\`#94A3B8\`) |
| \`color.action.primary.default\` | \`Semantic / Color / Action / Primary / Default\` | \`Brand / Primary\` (\`#16610E\`) | \`Brand / Primary\` (\`#16610E\`) |

---

## 4. Typography Styles (13 Roles — Airdata UI Locked)

| Figma Text Style Name | Source Token Role | Family | Size | Weight | Line Height | Tracking |
|---|---|---|---|---|---|---|
| \`Typography / Display / Lg\` | \`text.display.lg\` | Airdata UI | 48px | 700 (Bold) | 60px (1.25) | -0.48px (-0.01em) |
| \`Typography / Heading / Xl\` | \`text.heading.xl\` | Airdata UI | 32px | 700 (Bold) | 40px (1.25) | -0.32px (-0.01em) |
| \`Typography / Heading / Lg\` | \`text.heading.lg\` | Airdata UI | 24px | 600 (Semibold) | 33px (1.375) | 0px |
| \`Typography / Heading / Md\` | \`text.heading.md\` | Airdata UI | 20px | 600 (Semibold) | 27.5px (1.375) | 0px |
| \`Typography / Heading / Sm\` | \`text.heading.sm\` | Airdata UI | 16px | 600 (Semibold) | 22px (1.375) | 0px |
| \`Typography / Body / Lg\` | \`text.body.lg\` | Airdata UI | 18px | 400 (Regular) | 29.3px (1.625) | 0px |
| \`Typography / Body / Md\` | \`text.body.md\` | Airdata UI | 16px | 400 (Regular) | 24px (1.5) | 0px |
| \`Typography / Body / Sm\` | \`text.body.sm\` | Airdata UI | 14px | 400 (Regular) | 21px (1.5) | 0px |
| \`Typography / Label / Lg\` | \`text.label.lg\` | Airdata UI | 16px | 500 (Medium) | 20px (1.25) | 0px |
| \`Typography / Label / Md\` | \`text.label.md\` | Airdata UI | 14px | 500 (Medium) | 17.5px (1.25) | 0px |
| \`Typography / Label / Sm\` | \`text.label.sm\` | Airdata UI | 12px | 500 (Medium) | 15px (1.25) | 0px |
| \`Typography / Caption\` | \`text.caption\` | Airdata UI | 12px | 400 (Regular) | 18px (1.5) | 0px |
| \`Typography / Code\` | \`text.code\` | Airdata UI | 14px | 400 (Regular) | 21px (1.5) | 0px |

---

## 5. Effect Styles (Elevation Levels 0–3)

| Figma Effect Style Name | Level | CSS Shadow Value | Figma Layers |
|---|---|---|---|
| \`Effect / Elevation / 0\` | 0 | \`none\` | 0 (Flat surface reset) |
| \`Effect / Elevation / 1\` | 1 | \`0 1px 3px 0 rgba(15,23,42,0.06), 0 1px 2px -1px rgba(15,23,42,0.06)\` | 2 drop-shadow layers |
| \`Effect / Elevation / 2\` | 2 | \`0 6px 12px -2px rgba(15,23,42,0.08), 0 2px 4px -2px rgba(15,23,42,0.06)\` | 2 drop-shadow layers |
| \`Effect / Elevation / 3\` | 3 | \`0 16px 24px -4px rgba(15,23,42,0.10), 0 4px 8px -2px rgba(15,23,42,0.06)\` | 2 drop-shadow layers |

---

## 6. Numerical Foundations (Spacing, Radius, Borders)

- **Spacing Scale (14 steps):** \`0\`, \`2\`, \`4\`, \`8\`, \`12\`, \`16\`, \`20\`, \`24\`, \`32\`, \`40\`, \`48\`, \`64\`, \`80\`, \`96\` (mapped to \`Primitive / Space / {step}\`)
- **Radius Scale (7 steps):** \`0\`, \`2\`, \`4\`, \`8\`, \`12\`, \`16\`, \`Full\` (mapped to \`Primitive / Radius / {step}\`, where \`Full = 9999px\`)
- **Border Scale (3 steps):** \`0\`, \`1\`, \`2\` (mapped to \`Primitive / Border / {step}\`)

---

## 7. Layout & Motion Classifications

| Concept | Code Token | Representation | Usage Metadata | Figma Implementation |
|---|---|---|---|---|
| Breakpoint Base | - | documentation | mobile-first-baseline | Mobile canvas guideline |
| Breakpoint md (768px) | \`breakpoint.md\` | variable | responsive-breakpoint | \`Primitive / Breakpoint / Md\` |
| Breakpoint lg (1024px) | \`breakpoint.lg\` | variable | responsive-breakpoint | \`Primitive / Breakpoint / Lg\` |
| Gutters (16, 24, 32px) | \`layout.gutter.*\` | variable | layout-grid-gutter | \`Semantic / Layout / Gutter / *\` |
| Grids (4, 8, 12 cols) | - | documentation | figma-layout-grid | Frame grid guides |
| Containers (fluid, 80rem, 65ch) | - | documentation | frame-constraints | Frame max constraints (80rem = 1280px) |
| Motion Durations (0, 100, 200, 300ms) | \`motion.duration.*\` | variable | animation-duration | \`Primitive / Motion / Duration / *\` |
| Motion Easings (cubic-bezier) | \`motion.easing.*\` | documentation | transition-timing-function | Prototyping transition curves |
`;

  fs.writeFileSync(path.join(FIGMA_FOUNDATIONS_DIR, 'mapping.md'), mappingMd);

  // =========================================================================
  // 9. Canonical Figma Foundations Manifest (figma-foundations-manifest.json)
  // =========================================================================
  const manifestItems = [];

  // Add primitive variables
  for (const v of primitiveVariables) {
    manifestItems.push({
      id: v.id,
      figmaName: v.figmaName,
      kind: 'variable',
      collection: v.collection,
      mode: v.mode,
      type: v.type,
      sourceToken: v.sourceToken,
      aliasOf: v.aliasOf,
      resolvedValue: v.resolvedValue,
      status: v.status,
      description: v.description
    });
  }

  // Add theme variables
  for (const v of themeVariables) {
    manifestItems.push({
      id: v.id,
      figmaName: v.figmaName,
      kind: 'variable',
      collection: v.collection,
      mode: v.mode,
      type: v.type,
      sourceToken: v.sourceToken,
      aliasOf: v.aliasOf,
      resolvedValue: v.resolvedValue,
      status: v.status,
      description: v.description
    });
  }

  // Add semantic variables
  for (const v of semanticVariables) {
    manifestItems.push({
      id: `${v.id}-light`,
      figmaName: v.figmaName,
      kind: 'variable',
      collection: v.collection,
      mode: 'Light',
      type: v.type,
      sourceToken: v.sourceToken,
      aliasOf: v.modes['Light'].aliasOf,
      resolvedValue: v.modes['Light'].resolvedValue,
      status: 'stable',
      description: v.description
    });
    manifestItems.push({
      id: `${v.id}-dark`,
      figmaName: v.figmaName,
      kind: 'variable',
      collection: v.collection,
      mode: 'Dark (Provisional)',
      type: v.type,
      sourceToken: v.sourceToken,
      aliasOf: v.modes['Dark (Provisional)'].aliasOf,
      resolvedValue: v.modes['Dark (Provisional)'].resolvedValue,
      status: 'provisional',
      description: v.description
    });
  }

  // Add text styles
  for (const s of textStyles) {
    manifestItems.push({
      id: s.id,
      figmaName: s.figmaName,
      kind: 'textStyle',
      collection: null,
      mode: null,
      type: 'TEXT_STYLE',
      sourceToken: s.sourceTokenRole,
      aliasOf: null,
      resolvedValue: `${s.fontFamily} ${s.fontWeight} (${s.fontWeightName}) ${s.fontSize}px / ${s.lineHeight}px`,
      status: 'stable',
      description: s.intendedUsage
    });
  }

  // Add effect styles
  for (const e of effectStyles) {
    manifestItems.push({
      id: e.id,
      figmaName: e.figmaName,
      kind: 'effectStyle',
      collection: null,
      mode: null,
      type: 'EFFECT_STYLE',
      sourceToken: e.sourceToken,
      aliasOf: null,
      resolvedValue: e.cssValue,
      status: 'stable',
      description: e.description
    });
  }

  const manifestPayload = {
    $schema: "https://airdata.design/schema/figma-foundations-manifest-v1.json",
    name: "@airdata/design-system-figma-foundations",
    version: "0.1.0",
    sourceFingerprint,
    summary: {
      totalItems: manifestItems.length,
      primitivesCount: primitiveVariables.length,
      themeCount: themeVariables.length,
      brandCount: themeVariables.length, // alias for backwards compatibility
      semanticVariableCount: semanticVariables.length,
      textStylesCount: textStyles.length,
      effectStylesCount: effectStyles.length
    },
    items: manifestItems
  };

  fs.writeFileSync(path.join(FIGMA_GENERATED_DIR, 'figma-foundations-manifest.json'), JSON.stringify(manifestPayload, null, 2));

  console.log('[Figma Foundations] Compilation succeeded with zero errors:');
  console.log(`  - ${FIGMA_FOUNDATIONS_DIR}/variables.json (${primitiveVariables.length} primitives, ${themeVariables.length} theme, ${semanticVariables.length} semantic)`);
  console.log(`  - ${FIGMA_FOUNDATIONS_DIR}/text-styles.json (${textStyles.length} text styles)`);
  console.log(`  - ${FIGMA_FOUNDATIONS_DIR}/effect-styles.json (${effectStyles.length} effect styles)`);
  console.log(`  - ${FIGMA_FOUNDATIONS_DIR}/metadata.json (Layout, motion & 04B preparation)`);
  console.log(`  - ${FIGMA_FOUNDATIONS_DIR}/mapping.json`);
  console.log(`  - ${FIGMA_FOUNDATIONS_DIR}/mapping.md`);
  console.log(`  - ${FIGMA_GENERATED_DIR}/figma-foundations-manifest.json (${manifestItems.length} total manifest items)`);
  console.log(`  - Source Fingerprint: ${sourceFingerprint}`);
}

build();
