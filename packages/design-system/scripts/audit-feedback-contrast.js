const fs = require('fs');
const path = require('path');
const { contrastRatio } = require('./contrast-util.js');

const cssFiles = [
  'dist/css/primitives.css',
  'dist/css/themes.css',
  'dist/css/semantic.css',
  'dist/css/components.css'
];

const varMap = {};
for (const file of cssFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const matches = content.matchAll(/--([a-zA-Z0-9_-]+):\s*([^;]+);/g);
  for (const m of matches) {
    varMap['--' + m[1]] = m[2].trim();
  }
}

function resolveVar(val) {
  if (!val) return val;
  val = val.trim();
  if (val.startsWith('#') || val === 'transparent' || val.startsWith('rgba')) return val;
  const match = val.match(/var\((--[a-zA-Z0-9_-]+)(?:,\s*([^)]+))?\)/);
  if (match) {
    const varName = match[1];
    const fallback = match[2];
    if (varMap[varName]) {
      return resolveVar(varMap[varName]);
    }
    if (fallback) return resolveVar(fallback);
  }
  return val;
}

console.log('=== BADGE CONTRAST AUDIT ===');
const badgeVariants = ['neutral', 'brand', 'success', 'warning', 'error', 'info'];
const appearances = ['subtle', 'solid', 'outline'];

const badgeResults = [];

for (const v of badgeVariants) {
  for (const a of appearances) {
    const bgVar = `--ds-component-badge-${v}-${a}-background`;
    const textVar = `--ds-component-badge-${v}-${a}-text`;
    const borderVar = `--ds-component-badge-${v}-${a}-border`;
    
    let bg = resolveVar(varMap[bgVar]);
    let text = resolveVar(varMap[textVar]);
    let border = resolveVar(varMap[borderVar]);
    
    // For outline, effective bg is canvas/white
    const effectiveBg = (bg === 'transparent' || !bg) ? '#FFFFFF' : bg;
    
    let textRatio = 'N/A';
    if (text && text.startsWith('#') && effectiveBg.startsWith('#')) {
      textRatio = contrastRatio(text, effectiveBg);
    }
    
    let borderRatio = 'N/A';
    if (border && border.startsWith('#') && effectiveBg.startsWith('#')) {
      borderRatio = contrastRatio(border, effectiveBg);
    }

    badgeResults.push({
      variant: v,
      appearance: a,
      bg: effectiveBg,
      text,
      border,
      textRatio,
      passText: textRatio >= 4.5,
      borderRatio
    });

    console.log(`Badge ${v.padEnd(7)} [${a.padEnd(7)}]: text=${text} on bg=${effectiveBg} -> ratio: ${textRatio}:1 (pass >= 4.5: ${textRatio >= 4.5})`);
  }
}

console.log('\n=== ALERT CONTRAST AUDIT ===');
const alertVariants = ['info', 'success', 'warning', 'error'];
const alertResults = [];

for (const v of alertVariants) {
  const bg = resolveVar(varMap[`--ds-component-alert-${v}-background`]);
  const text = resolveVar(varMap[`--ds-component-alert-${v}-text`]);
  const border = resolveVar(varMap[`--ds-component-alert-${v}-border`]);
  const icon = resolveVar(varMap[`--ds-component-alert-${v}-icon`]);

  const textRatio = (text && text.startsWith('#') && bg.startsWith('#')) ? contrastRatio(text, bg) : 'N/A';
  const iconRatio = (icon && icon.startsWith('#') && bg.startsWith('#')) ? contrastRatio(icon, bg) : 'N/A';
  const borderRatio = (border && border.startsWith('#') && bg.startsWith('#')) ? contrastRatio(border, bg) : 'N/A';
  
  alertResults.push({
    variant: v,
    bg,
    text,
    border,
    icon,
    textRatio,
    passText: textRatio >= 4.5,
    iconRatio,
    passIcon: iconRatio >= 3.0,
    borderRatio
  });

  console.log(`Alert ${v.padEnd(7)}:`);
  console.log(`  bg: ${bg}, text: ${text}, icon: ${icon}, border: ${border}`);
  console.log(`  title/body text vs bg: ${textRatio}:1 (pass >= 4.5: ${textRatio >= 4.5})`);
  console.log(`  icon vs bg:            ${iconRatio}:1 (pass >= 3.0: ${iconRatio >= 3.0})`);
  console.log(`  border vs bg:          ${borderRatio}:1`);
}

module.exports = { badgeResults, alertResults };
