/**
 * Airdata Design System — WCAG 2.1 Relative Luminance & Contrast Ratio Utility
 * Implements mathematically exact WCAG 2.1 relative luminance (SC 1.4.3 & SC 1.4.11).
 */

function hexToRgb(hex) {
  const cleanHex = hex.replace(/^#/, '').trim();
  if (cleanHex.length === 3) {
    return {
      r: parseInt(cleanHex[0] + cleanHex[0], 16),
      g: parseInt(cleanHex[1] + cleanHex[1], 16),
      b: parseInt(cleanHex[2] + cleanHex[2], 16)
    };
  }
  if (cleanHex.length === 6) {
    return {
      r: parseInt(cleanHex.slice(0, 2), 16),
      g: parseInt(cleanHex.slice(2, 4), 16),
      b: parseInt(cleanHex.slice(4, 6), 16)
    };
  }
  throw new Error(`Invalid hex color: "${hex}"`);
}

function sRgbToLinear(c) {
  const norm = c / 255;
  return norm <= 0.04045
    ? norm / 12.92
    : Math.pow((norm + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const rLin = sRgbToLinear(r);
  const gLin = sRgbToLinear(g);
  const bLin = sRgbToLinear(b);
  return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
}

function contrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const ratio = (lighter + 0.05) / (darker + 0.05);
  return Math.round(ratio * 100) / 100;
}

function resolveTokenValue(tokenPath, allTokenMaps) {
  let cur = tokenPath.replace(/^\{|\}$/g, '');
  const visited = new Set();

  while (cur.startsWith('color.') || cur.startsWith('theme.') || cur.startsWith('border.') || cur.startsWith('space.') || cur.startsWith('motion.') || cur.startsWith('brand.')) {
    if (visited.has(cur)) {
      throw new Error(`Circular reference detected in token path: ${cur}`);
    }
    visited.add(cur);

    let foundVal = null;
    for (const map of allTokenMaps) {
      const parts = cur.split('.');
      let ptr = map;
      for (const p of parts) {
        if (ptr && typeof ptr === 'object' && p in ptr) {
          ptr = ptr[p];
        } else {
          ptr = null;
          break;
        }
      }
      if (ptr && typeof ptr === 'object' && '$value' in ptr) {
        foundVal = ptr.$value;
        break;
      }
    }

    if (foundVal === null) {
      throw new Error(`Token reference unresolved: ${cur}`);
    }

    if (typeof foundVal === 'string' && foundVal.startsWith('{') && foundVal.endsWith('}')) {
      cur = foundVal.slice(1, -1);
    } else {
      return foundVal;
    }
  }

  return cur;
}

module.exports = {
  hexToRgb,
  sRgbToLinear,
  relativeLuminance,
  contrastRatio,
  resolveTokenValue
};
