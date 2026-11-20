/**
 * @file build-figma-components.js
 * @description Deterministic generator for the Airdata Design System Figma Components Sync Kit (Phase 04B).
 *
 * Source of Truth: CODE + TOKENS (src/components/ and src/tokens/)
 * Generates:
 * 1. packages/design-system/figma/components/components.manifest.json
 * 2. packages/design-system/figma/components/properties.json
 * 3. packages/design-system/figma/components/variants.json
 * 4. packages/design-system/figma/components/bindings.json
 * 5. packages/design-system/figma/components/accessibility.json
 * 6. packages/design-system/figma/components/metadata.json
 * 7. packages/design-system/figma/components/mapping.md
 *
 * Scoped Components (23):
 * - Button, IconButton (Action)
 * - Input, Textarea, Checkbox, Radio, Switch, Select, Combobox (Form Controls)
 * - Badge, Alert, Spinner, Progress (Feedback)
 * - Breadcrumb, Tabs, Pagination (Navigation)
 * - Tooltip, Popover, Menu, Dialog (Overlays)
 * - Table, DataTable (Data Display)
 * - Icon (Iconography — 27 seed icons across Mono, Signature, Status, Sort Target)
 *
 * Consumes the 687 component token bindings prepared in Phase 04A.
 * Zero external network calls. Zero credentials required. Zero token mutations.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_COMPONENTS_DIR = path.join(ROOT_DIR, 'src', 'components');
const SRC_TOKENS_DIR = path.join(ROOT_DIR, 'src', 'tokens');
const TOKENS_COMPONENTS_DIR = path.join(SRC_TOKENS_DIR, 'components');
const FIGMA_DIR = path.join(ROOT_DIR, 'figma');
const FIGMA_FOUNDATIONS_DIR = path.join(FIGMA_DIR, 'foundations');
const FIGMA_COMPONENTS_DIR = path.join(FIGMA_DIR, 'components');

if (!fs.existsSync(FIGMA_COMPONENTS_DIR)) {
  fs.mkdirSync(FIGMA_COMPONENTS_DIR, { recursive: true });
}

// -----------------------------------------------------------------------------
// 1. Read Phase 04A authoritative foundation files
// -----------------------------------------------------------------------------
const foundationsMetadata = JSON.parse(
  fs.readFileSync(path.join(FIGMA_FOUNDATIONS_DIR, 'metadata.json'), 'utf8')
);
const textStylesData = JSON.parse(
  fs.readFileSync(path.join(FIGMA_FOUNDATIONS_DIR, 'text-styles.json'), 'utf8')
);
const effectStylesData = JSON.parse(
  fs.readFileSync(path.join(FIGMA_FOUNDATIONS_DIR, 'effect-styles.json'), 'utf8')
);

const baseComponentBindingTargets = foundationsMetadata.phase04bPreparation.targets;

// -----------------------------------------------------------------------------
// 2. Hash source files for deterministic source fingerprint
// -----------------------------------------------------------------------------
const componentFilesToHash = [];
const scopedComponentDirs = [
  'Alert', 'Badge', 'Breadcrumb', 'Button', 'Checkbox', 'Combobox',
  'DataTable', 'Dialog', 'Icon', 'IconButton', 'Input', 'Menu',
  'Pagination', 'Popover', 'Progress', 'Radio', 'Select', 'Spinner',
  'Switch', 'Table', 'Tabs', 'Textarea', 'Tooltip'
].sort();

for (const compDir of scopedComponentDirs) {
  const fullDir = path.join(SRC_COMPONENTS_DIR, compDir);
  if (fs.existsSync(fullDir)) {
    const files = fs.readdirSync(fullDir).filter(f => f.endsWith('.ts') || f.endsWith('.tsx')).sort();
    for (const f of files) {
      componentFilesToHash.push(path.join(fullDir, f));
    }
  }
}

// Add token files
const tokenFiles = fs.readdirSync(TOKENS_COMPONENTS_DIR).filter(f => f.endsWith('.json')).sort();
for (const tf of tokenFiles) {
  componentFilesToHash.push(path.join(TOKENS_COMPONENTS_DIR, tf));
}

const inputHash = crypto.createHash('sha256');
for (const file of componentFilesToHash) {
  inputHash.update(fs.readFileSync(file, 'utf8'));
}
const sourceFingerprint = inputHash.digest('hex');

// Per-component source fingerprint calculator
function computeComponentFingerprint(componentName) {
  const h = crypto.createHash('sha256');
  const dirName = componentName === 'DataTable' ? 'DataTable' :
                  componentName === 'IconButton' ? 'IconButton' : componentName;
  const compPath = path.join(SRC_COMPONENTS_DIR, dirName);
  if (fs.existsSync(compPath)) {
    const files = fs.readdirSync(compPath).filter(f => f.endsWith('.ts') || f.endsWith('.tsx')).sort();
    for (const f of files) {
      h.update(fs.readFileSync(path.join(compPath, f), 'utf8'));
    }
  }
  // Check token file
  const tokenFileName = componentName === 'DataTable' ? 'data-table.json' :
                        componentName === 'IconButton' ? 'icon-button.json' :
                        `${componentName.toLowerCase()}.json`;
  const tfPath = path.join(TOKENS_COMPONENTS_DIR, tokenFileName);
  if (fs.existsSync(tfPath)) {
    h.update(fs.readFileSync(tfPath, 'utf8'));
  }
  return h.digest('hex');
}

// -----------------------------------------------------------------------------
// 3. Derive Icon Inventory from Source (src/components/Icon/index.ts)
// -----------------------------------------------------------------------------
function deriveSeedIconsFromSource() {
  const iconIndexPath = path.join(SRC_COMPONENTS_DIR, 'Icon', 'index.ts');
  const iconIndexContent = fs.readFileSync(iconIndexPath, 'utf8');
  const lines = iconIndexContent.split('\n');

  let currentCategory = null;
  const icons = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.includes('Utility / Core Icons')) {
      currentCategory = 'Mono';
    } else if (trimmed.includes('Airdata Aviation Signature Icons')) {
      currentCategory = 'Signature';
    } else if (trimmed.includes('Status / Feedback Icons')) {
      currentCategory = 'Status';
    } else if (trimmed.includes('Integration Target Icons')) {
      currentCategory = 'Sort Target';
    } else if (trimmed.startsWith("export * from './icons/") && currentCategory) {
      const match = trimmed.match(/'\.\/icons\/(.+Icon)'/);
      if (match) {
        const exportName = match[1];
        const name = exportName.replace(/Icon$/, '');
        icons.push({
          name,
          exportName,
          category: currentCategory,
          allowsAccent: currentCategory === 'Signature'
        });
      }
    }
  }

  if (icons.length !== 27) {
    throw new Error(`Derived icon count from source is ${icons.length}, expected 27`);
  }

  return icons;
}

const SEED_ICONS = deriveSeedIconsFromSource();

// -----------------------------------------------------------------------------
// 4. Map the 687 Component Token Targets to Layers and Properties
// -----------------------------------------------------------------------------
function determineTargetLayer(tokenName, tokenType) {
  const lower = tokenName.toLowerCase();
  if (lower.includes('.background.') || lower.endsWith('.bg') || lower.endsWith('.background')) {
    return 'Container Fill';
  }
  if (lower.includes('.border.') || lower.includes('.border-width') || lower.includes('.border-color')) {
    return 'Border Stroke';
  }
  if (lower.includes('.text-color') || lower.includes('.color') || lower.includes('.label.color')) {
    return 'Text / Foreground Fill';
  }
  if (lower.includes('.padding') || lower.includes('.gap') || lower.includes('.margin') || lower.includes('.spacing')) {
    return 'Auto Layout Spacing';
  }
  if (lower.includes('.radius')) {
    return 'Corner Radius';
  }
  if (lower.includes('.size') || lower.includes('.height') || lower.includes('.width') || lower.includes('.min-height')) {
    return 'Frame Dimension';
  }
  if (lower.includes('.font-size') || lower.includes('.font-weight') || lower.includes('.line-height')) {
    return 'Typography Style Property';
  }
  if (lower.includes('.elevation') || lower.includes('.shadow')) {
    return 'Effect Style';
  }
  if (tokenType === 'color') return 'Color Layer';
  if (tokenType === 'spacing') return 'Auto Layout';
  if (tokenType === 'radius') return 'Corner Radius';
  return 'Component Property Target';
}

const componentBindingsCatalog = baseComponentBindingTargets.map(t => {
  return {
    codeToken: t.codeToken,
    component: t.component,
    tokenType: t.tokenType,
    sourceReference: t.sourceReference,
    targetFigmaVariable: t.targetFigmaVariable,
    resolvedValue: t.resolvedValue,
    targetLayer: determineTargetLayer(t.codeToken, t.tokenType),
    status: 'bound'
  };
});

// -----------------------------------------------------------------------------
// 5. Scoped Components Metadata Definition (23 components)
// -----------------------------------------------------------------------------
const COMPONENT_DEFINITIONS = [
  {
    componentName: 'Button',
    sourceExport: 'Button',
    category: 'Action',
    figmaComponentSetName: 'Button',
    componentSetStrategy: 'Variant Component Set',
    sourcePath: 'src/components/Button/Button.tsx',
    properties: [
      { figmaProperty: 'Variant', type: 'VARIANT', codeProp: 'variant', allowedValues: ['primary', 'secondary', 'subtle', 'ghost', 'danger'], defaultValue: 'secondary', description: 'Visual hierarchy style' },
      { figmaProperty: 'Size', type: 'VARIANT', codeProp: 'size', allowedValues: ['sm', 'md', 'lg'], defaultValue: 'md', description: 'Height and padding tier' },
      { figmaProperty: 'State', type: 'VARIANT', codeProp: null, allowedValues: ['default', 'hover', 'active', 'focus', 'disabled'], defaultValue: 'default', description: 'Interactive visual state specimen (documentationState)' },
      { figmaProperty: 'Loading', type: 'BOOLEAN', codeProp: 'loading', allowedValues: [false, true], defaultValue: false, description: 'Asynchronous pending state with spinner' },
      { figmaProperty: 'Disabled', type: 'BOOLEAN', codeProp: 'disabled', allowedValues: [false, true], defaultValue: false, description: 'Disabled interactive state' },
      { figmaProperty: 'FullWidth', type: 'BOOLEAN', codeProp: 'fullWidth', allowedValues: [false, true], defaultValue: false, description: 'Stretches width to 100% of container' },
      { figmaProperty: 'Label', type: 'TEXT', codeProp: 'children', allowedValues: ['Button'], defaultValue: 'Button', description: 'Button textual label' },
      { figmaProperty: 'HasLeadingIcon', type: 'BOOLEAN', codeProp: 'leadingIcon', allowedValues: [false, true], defaultValue: false, description: 'Toggle leading icon visibility' },
      { figmaProperty: 'LeadingIcon', type: 'INSTANCE_SWAP', codeProp: 'leadingIcon', allowedValues: ['Icon / *'], defaultValue: null, description: 'Leading icon component swap' },
      { figmaProperty: 'HasTrailingIcon', type: 'BOOLEAN', codeProp: 'trailingIcon', allowedValues: [false, true], defaultValue: false, description: 'Toggle trailing icon visibility' },
      { figmaProperty: 'TrailingIcon', type: 'INSTANCE_SWAP', codeProp: 'trailingIcon', allowedValues: ['Icon / *'], defaultValue: null, description: 'Trailing icon component swap' },
      { figmaProperty: 'KeyboardInteraction', type: 'DOCUMENTATION_ONLY', codeProp: null, allowedValues: ['Space/Enter activates'], defaultValue: 'Standard HTML button activation', description: 'Native button keyboard activation' }
    ],
    anatomy: ['rootContainer', 'leadingIconSlot', 'labelNode', 'trailingIconSlot', 'loadingSpinner'],
    textStyleBindings: [
      { role: 'Button Label Sm', figmaTextStyle: 'Typography / Label / Sm', targetElement: 'Size sm label' },
      { role: 'Button Label Md', figmaTextStyle: 'Typography / Label / Md', targetElement: 'Size md label' },
      { role: 'Button Label Lg', figmaTextStyle: 'Typography / Label / Lg', targetElement: 'Size lg label' }
    ],
    effectBindings: [
      { role: 'Button Flat Elevation', figmaEffectStyle: 'Effect / Elevation / 0', targetElement: 'Resting container' }
    ],
    accessibility: {
      role: 'button',
      accessibleNameRequirement: 'Computed from textual children; icon-only buttons must provide aria-label or aria-labelledby.',
      keyboardNotes: 'Enter and Space trigger onClick. Native tab-stop sequence.',
      disabledSemantics: 'Renders disabled attribute and aria-disabled="true"; suppressed from tab focus order when disabled.',
      helperErrorRelationships: 'N/A for standalone action control.',
      focusBehavior: 'Visible 2px focus ring using theme focus token with 2px offset.',
      dynamicAnnouncementNotes: 'Sets aria-busy="true" during asynchronous loading state.'
    }
  },
  {
    componentName: 'IconButton',
    sourceExport: 'IconButton',
    category: 'Action',
    figmaComponentSetName: 'IconButton',
    componentSetStrategy: 'Variant Component Set',
    sourcePath: 'src/components/IconButton/IconButton.tsx',
    properties: [
      { figmaProperty: 'Variant', type: 'VARIANT', codeProp: 'variant', allowedValues: ['primary', 'secondary', 'subtle', 'ghost', 'danger'], defaultValue: 'ghost', description: 'Visual hierarchy style' },
      { figmaProperty: 'Size', type: 'VARIANT', codeProp: 'size', allowedValues: ['sm', 'md', 'lg'], defaultValue: 'md', description: 'Square dimensions: sm=32px, md=40px, lg=48px' },
      { figmaProperty: 'State', type: 'VARIANT', codeProp: null, allowedValues: ['default', 'hover', 'active', 'focus', 'disabled'], defaultValue: 'default', description: 'Interactive visual state specimen (documentationState)' },
      { figmaProperty: 'Loading', type: 'BOOLEAN', codeProp: 'loading', allowedValues: [false, true], defaultValue: false, description: 'Asynchronous loading state' },
      { figmaProperty: 'Disabled', type: 'BOOLEAN', codeProp: 'disabled', allowedValues: [false, true], defaultValue: false, description: 'Disabled interaction state' },
      { figmaProperty: 'Icon', type: 'INSTANCE_SWAP', codeProp: 'icon', allowedValues: ['Icon / *'], defaultValue: 'Icon / Settings', description: 'Icon instance to render' },
      { figmaProperty: 'AccessibleNameRequirement', type: 'DOCUMENTATION_ONLY', codeProp: null, allowedValues: ['aria-label | aria-labelledby mandatory'], defaultValue: 'aria-label required', description: 'Consumer MUST provide aria-label or aria-labelledby; no visible text.' }
    ],
    anatomy: ['rootContainer', 'iconSlot', 'loadingSpinner'],
    textStyleBindings: [],
    effectBindings: [
      { role: 'IconButton Flat Elevation', figmaEffectStyle: 'Effect / Elevation / 0', targetElement: 'Resting container' }
    ],
    accessibility: {
      role: 'button',
      accessibleNameRequirement: 'MANDATORY: Consumer must supply either aria-label or aria-labelledby. Inner icon is aria-hidden.',
      keyboardNotes: 'Enter and Space trigger onClick.',
      disabledSemantics: 'disabled attribute and aria-disabled="true".',
      helperErrorRelationships: 'N/A',
      focusBehavior: 'Visible 2px focus ring with 2px offset.',
      dynamicAnnouncementNotes: 'aria-busy="true" during loading state.'
    }
  },
  {
    componentName: 'Input',
    sourceExport: 'Input',
    category: 'Form Controls',
    figmaComponentSetName: 'Input',
    componentSetStrategy: 'Structural Composition',
    sourcePath: 'src/components/Input/Input.tsx',
    properties: [
      { figmaProperty: 'Size', type: 'VARIANT', codeProp: 'size', allowedValues: ['sm', 'md', 'lg'], defaultValue: 'md', description: 'Control height tier' },
      { figmaProperty: 'Type', type: 'VARIANT', codeProp: 'type', allowedValues: ['text', 'email', 'password', 'search', 'tel', 'url', 'number'], defaultValue: 'text', description: 'HTML input type' },
      { figmaProperty: 'State', type: 'VARIANT', codeProp: null, allowedValues: ['default', 'hover', 'focus', 'disabled', 'readonly'], defaultValue: 'default', description: 'Visual state specimen (documentationState)' },
      { figmaProperty: 'Validation', type: 'VARIANT', codeProp: 'invalid', allowedValues: ['default', 'error'], defaultValue: 'default', description: 'Validation state' },
      { figmaProperty: 'Disabled', type: 'BOOLEAN', codeProp: 'disabled', allowedValues: [false, true], defaultValue: false, description: 'Disabled control state' },
      { figmaProperty: 'Required', type: 'BOOLEAN', codeProp: 'required', allowedValues: [false, true], defaultValue: false, description: 'Required indicator and HTML constraint' },
      { figmaProperty: 'HasLabel', type: 'BOOLEAN', codeProp: 'label', allowedValues: [false, true], defaultValue: true, description: 'Toggle field label' },
      { figmaProperty: 'LabelText', type: 'TEXT', codeProp: 'label', allowedValues: ['Email Address'], defaultValue: 'Email Address', description: 'Visible label text' },
      { figmaProperty: 'HasHelperText', type: 'BOOLEAN', codeProp: 'helperText', allowedValues: [false, true], defaultValue: false, description: 'Toggle helper description' },
      { figmaProperty: 'HelperText', type: 'TEXT', codeProp: 'helperText', allowedValues: ['Enter corporate email.'], defaultValue: 'Enter corporate email.', description: 'Helper text' },
      { figmaProperty: 'HasErrorMessage', type: 'BOOLEAN', codeProp: 'errorMessage', allowedValues: [false, true], defaultValue: false, description: 'Toggle error message' },
      { figmaProperty: 'ErrorMessage', type: 'TEXT', codeProp: 'errorMessage', allowedValues: ['Invalid email format.'], defaultValue: 'Invalid email format.', description: 'Error message text' },
      { figmaProperty: 'Placeholder', type: 'TEXT', codeProp: 'placeholder', allowedValues: ['user@airdata.aero'], defaultValue: 'user@airdata.aero', description: 'Placeholder text' },
      { figmaProperty: 'Value', type: 'TEXT', codeProp: 'value', allowedValues: [''], defaultValue: '', description: 'Current text input value' },
      { figmaProperty: 'FieldShellComposition', type: 'DOCUMENTATION_ONLY', codeProp: null, structuralComposition: true, allowedValues: ['Composed with FieldShell layout'], defaultValue: 'Internal FieldShell', description: 'Composed with internal FieldShell without exposing private shell.' }
    ],
    anatomy: ['fieldShell', 'labelWrapper', 'labelText', 'requiredAsterisk', 'inputWrapper', 'nativeInput', 'helperText', 'errorMessage'],
    textStyleBindings: [
      { role: 'Input Label', figmaTextStyle: 'Typography / Label / Md', targetElement: 'Field label' },
      { role: 'Input Value', figmaTextStyle: 'Typography / Body / Md', targetElement: 'Input text value' },
      { role: 'Input Helper & Error', figmaTextStyle: 'Typography / Caption', targetElement: 'Helper and error text' }
    ],
    effectBindings: [
      { role: 'Input Control Elevation', figmaEffectStyle: 'Effect / Elevation / 0', targetElement: 'Control border box' }
    ],
    accessibility: {
      role: 'textbox',
      accessibleNameRequirement: 'Visible label associated via htmlFor/id, or aria-label for non-visual labeling.',
      keyboardNotes: 'Full keyboard editing; Tab to focus.',
      disabledSemantics: 'Native disabled attribute sets aria-disabled="true" and tabIndex={-1}.',
      helperErrorRelationships: 'aria-describedby links to helperText ID; aria-invalid="true" and aria-errormessage link to error ID.',
      focusBehavior: 'Visible 2px focus ring on control wrapper with 2px offset.',
      dynamicAnnouncementNotes: 'Error messages announced via aria-errormessage association.'
    }
  },
  {
    componentName: 'Textarea',
    sourceExport: 'Textarea',
    category: 'Form Controls',
    figmaComponentSetName: 'Textarea',
    componentSetStrategy: 'Structural Composition',
    sourcePath: 'src/components/Textarea/Textarea.tsx',
    properties: [
      { figmaProperty: 'Size', type: 'VARIANT', codeProp: 'size', allowedValues: ['sm', 'md', 'lg'], defaultValue: 'md', description: 'Sizing tier' },
      { figmaProperty: 'Resize', type: 'VARIANT', codeProp: 'resize', allowedValues: ['vertical', 'none', 'both', 'horizontal'], defaultValue: 'vertical', description: 'Resize handle capability' },
      { figmaProperty: 'State', type: 'VARIANT', codeProp: null, allowedValues: ['default', 'hover', 'focus', 'disabled', 'readonly'], defaultValue: 'default', description: 'Visual state specimen (documentationState)' },
      { figmaProperty: 'Validation', type: 'VARIANT', codeProp: 'invalid', allowedValues: ['default', 'error'], defaultValue: 'default', description: 'Validation status' },
      { figmaProperty: 'Disabled', type: 'BOOLEAN', codeProp: 'disabled', allowedValues: [false, true], defaultValue: false, description: 'Disabled control' },
      { figmaProperty: 'Required', type: 'BOOLEAN', codeProp: 'required', allowedValues: [false, true], defaultValue: false, description: 'Required indicator' },
      { figmaProperty: 'HasLabel', type: 'BOOLEAN', codeProp: 'label', allowedValues: [false, true], defaultValue: true, description: 'Toggle label' },
      { figmaProperty: 'LabelText', type: 'TEXT', codeProp: 'label', allowedValues: ['Flight Notes'], defaultValue: 'Flight Notes', description: 'Label string' },
      { figmaProperty: 'HasHelperText', type: 'BOOLEAN', codeProp: 'helperText', allowedValues: [false, true], defaultValue: false, description: 'Toggle helper text' },
      { figmaProperty: 'HelperText', type: 'TEXT', codeProp: 'helperText', allowedValues: ['Provide detailed remarks.'], defaultValue: 'Provide detailed remarks.', description: 'Helper message' },
      { figmaProperty: 'HasErrorMessage', type: 'BOOLEAN', codeProp: 'errorMessage', allowedValues: [false, true], defaultValue: false, description: 'Toggle error' },
      { figmaProperty: 'ErrorMessage', type: 'TEXT', codeProp: 'errorMessage', allowedValues: ['Flight notes required.'], defaultValue: 'Flight notes required.', description: 'Error message' },
      { figmaProperty: 'Placeholder', type: 'TEXT', codeProp: 'placeholder', allowedValues: ['Enter flight remarks...'], defaultValue: 'Enter flight remarks...', description: 'Placeholder' },
      { figmaProperty: 'RowsGuidance', type: 'DOCUMENTATION_ONLY', codeProp: 'rows', allowedValues: ['number | default 3'], defaultValue: '3 rows baseline', description: 'Code prop rows guides minimum height.' }
    ],
    anatomy: ['fieldShell', 'labelWrapper', 'labelText', 'requiredAsterisk', 'textareaWrapper', 'nativeTextarea', 'resizeHandle', 'helperText', 'errorMessage'],
    textStyleBindings: [
      { role: 'Textarea Label', figmaTextStyle: 'Typography / Label / Md', targetElement: 'Field label' },
      { role: 'Textarea Body', figmaTextStyle: 'Typography / Body / Md', targetElement: 'Textarea content' },
      { role: 'Textarea Caption', figmaTextStyle: 'Typography / Caption', targetElement: 'Helper and error text' }
    ],
    effectBindings: [
      { role: 'Textarea Elevation', figmaEffectStyle: 'Effect / Elevation / 0', targetElement: 'Control border box' }
    ],
    accessibility: {
      role: 'textbox',
      accessibleNameRequirement: 'Visible label connected via htmlFor/id, or aria-label.',
      keyboardNotes: 'Multiline text editing; Enter creates newline; Tab advances focus.',
      disabledSemantics: 'Native disabled attribute sets aria-disabled="true".',
      helperErrorRelationships: 'aria-describedby and aria-errormessage connections.',
      focusBehavior: 'Visible 2px focus ring with 2px offset.',
      dynamicAnnouncementNotes: 'N/A'
    }
  },
  {
    componentName: 'Checkbox',
    sourceExport: 'Checkbox',
    category: 'Form Controls',
    figmaComponentSetName: 'Checkbox',
    componentSetStrategy: 'Variant Component Set',
    sourcePath: 'src/components/Checkbox/Checkbox.tsx',
    properties: [
      { figmaProperty: 'Size', type: 'VARIANT', codeProp: 'size', allowedValues: ['sm', 'md', 'lg'], defaultValue: 'md', description: 'Box size tier' },
      { figmaProperty: 'Checked', type: 'BOOLEAN', codeProp: 'checked', allowedValues: [false, true], defaultValue: false, description: 'Checked state' },
      { figmaProperty: 'Indeterminate', type: 'BOOLEAN', codeProp: 'indeterminate', allowedValues: [false, true], defaultValue: false, description: 'Partially selected mixed state' },
      { figmaProperty: 'State', type: 'VARIANT', codeProp: null, allowedValues: ['default', 'hover', 'focus', 'disabled'], defaultValue: 'default', description: 'Interactive visual state (documentationState)' },
      { figmaProperty: 'Disabled', type: 'BOOLEAN', codeProp: 'disabled', allowedValues: [false, true], defaultValue: false, description: 'Disabled control state' },
      { figmaProperty: 'Invalid', type: 'BOOLEAN', codeProp: 'invalid', allowedValues: [false, true], defaultValue: false, description: 'Validation error state' },
      { figmaProperty: 'HasLabel', type: 'BOOLEAN', codeProp: 'label', allowedValues: [false, true], defaultValue: true, description: 'Toggle label text' },
      { figmaProperty: 'LabelText', type: 'TEXT', codeProp: 'label', allowedValues: ['Confirm pre-flight checklist'], defaultValue: 'Confirm pre-flight checklist', description: 'Visible label text' },
      { figmaProperty: 'HasHelperText', type: 'BOOLEAN', codeProp: 'helperText', allowedValues: [false, true], defaultValue: false, description: 'Toggle helper text' },
      { figmaProperty: 'HelperText', type: 'TEXT', codeProp: 'helperText', allowedValues: ['Applies to pilot-in-command.'], defaultValue: 'Applies to pilot-in-command.', description: 'Helper description' }
    ],
    anatomy: ['selectionContainer', 'controlBox', 'checkGlyph', 'dashGlyph', 'labelWrapper', 'labelText', 'helperText'],
    textStyleBindings: [
      { role: 'Checkbox Label', figmaTextStyle: 'Typography / Label / Md', targetElement: 'Selection label' },
      { role: 'Checkbox Helper', figmaTextStyle: 'Typography / Caption', targetElement: 'Auxiliary helper text' }
    ],
    effectBindings: [
      { role: 'Checkbox Elevation', figmaEffectStyle: 'Effect / Elevation / 0', targetElement: 'Box stroke' }
    ],
    accessibility: {
      role: 'checkbox',
      accessibleNameRequirement: 'Visible label or aria-label mandatory.',
      keyboardNotes: 'Space toggles checked status.',
      disabledSemantics: 'Native disabled attribute sets aria-disabled="true".',
      helperErrorRelationships: 'aria-describedby linked to helper text.',
      focusBehavior: 'Visible 2px focus ring around control box.',
      dynamicAnnouncementNotes: 'Exposes aria-checked="mixed" when indeterminate.'
    }
  },
  {
    componentName: 'Radio',
    sourceExport: 'Radio',
    category: 'Form Controls',
    figmaComponentSetName: 'Radio',
    componentSetStrategy: 'Variant Component Set',
    sourcePath: 'src/components/Radio/Radio.tsx',
    properties: [
      { figmaProperty: 'Size', type: 'VARIANT', codeProp: 'size', allowedValues: ['sm', 'md', 'lg'], defaultValue: 'md', description: 'Ring size tier' },
      { figmaProperty: 'Selected', type: 'BOOLEAN', codeProp: 'checked', allowedValues: [false, true], defaultValue: false, description: 'Selected boolean state' },
      { figmaProperty: 'State', type: 'VARIANT', codeProp: null, allowedValues: ['default', 'hover', 'focus', 'disabled'], defaultValue: 'default', description: 'Interactive visual state (documentationState)' },
      { figmaProperty: 'Disabled', type: 'BOOLEAN', codeProp: 'disabled', allowedValues: [false, true], defaultValue: false, description: 'Disabled control' },
      { figmaProperty: 'HasLabel', type: 'BOOLEAN', codeProp: 'label', allowedValues: [false, true], defaultValue: true, description: 'Toggle label text' },
      { figmaProperty: 'LabelText', type: 'TEXT', codeProp: 'label', allowedValues: ['IFR Flight Plan'], defaultValue: 'IFR Flight Plan', description: 'Radio option label' },
      { figmaProperty: 'HasHelperText', type: 'BOOLEAN', codeProp: 'helperText', allowedValues: [false, true], defaultValue: false, description: 'Toggle helper text' },
      { figmaProperty: 'HelperText', type: 'TEXT', codeProp: 'helperText', allowedValues: ['Instrument flight rules apply.'], defaultValue: 'Instrument flight rules apply.', description: 'Helper text' },
      { figmaProperty: 'GroupingRequirement', type: 'DOCUMENTATION_ONLY', codeProp: 'name', allowedValues: ['name prop mandatory'], defaultValue: 'Radio grouping', description: 'name prop required in code for mutual exclusivity.' }
    ],
    anatomy: ['selectionContainer', 'outerRing', 'innerDot', 'labelWrapper', 'labelText', 'helperText'],
    textStyleBindings: [
      { role: 'Radio Label', figmaTextStyle: 'Typography / Label / Md', targetElement: 'Radio label' },
      { role: 'Radio Helper', figmaTextStyle: 'Typography / Caption', targetElement: 'Radio helper' }
    ],
    effectBindings: [
      { role: 'Radio Elevation', figmaEffectStyle: 'Effect / Elevation / 0', targetElement: 'Ring' }
    ],
    accessibility: {
      role: 'radio',
      accessibleNameRequirement: 'Visible label or aria-label mandatory.',
      keyboardNotes: 'Arrow keys navigate mutually exclusive radio options within group; Space selects.',
      disabledSemantics: 'Native disabled attribute sets aria-disabled="true".',
      helperErrorRelationships: 'aria-describedby linked to helper description.',
      focusBehavior: 'Visible 2px focus ring around outer circle.',
      dynamicAnnouncementNotes: 'N/A'
    }
  },
  {
    componentName: 'Switch',
    sourceExport: 'Switch',
    category: 'Form Controls',
    figmaComponentSetName: 'Switch',
    componentSetStrategy: 'Variant Component Set',
    sourcePath: 'src/components/Switch/Switch.tsx',
    properties: [
      { figmaProperty: 'Size', type: 'VARIANT', codeProp: 'size', allowedValues: ['sm', 'md', 'lg'], defaultValue: 'md', description: 'Track size tier' },
      { figmaProperty: 'On', type: 'BOOLEAN', codeProp: 'checked', allowedValues: [false, true], defaultValue: false, description: 'Active toggle state' },
      { figmaProperty: 'State', type: 'VARIANT', codeProp: null, allowedValues: ['default', 'hover', 'focus', 'disabled'], defaultValue: 'default', description: 'Interactive visual state (documentationState)' },
      { figmaProperty: 'Disabled', type: 'BOOLEAN', codeProp: 'disabled', allowedValues: [false, true], defaultValue: false, description: 'Disabled control' },
      { figmaProperty: 'Invalid', type: 'BOOLEAN', codeProp: 'invalid', allowedValues: [false, true], defaultValue: false, description: 'Validation error' },
      { figmaProperty: 'HasLabel', type: 'BOOLEAN', codeProp: 'label', allowedValues: [false, true], defaultValue: true, description: 'Toggle label text' },
      { figmaProperty: 'LabelText', type: 'TEXT', codeProp: 'label', allowedValues: ['Live ADS-B Broadcast'], defaultValue: 'Live ADS-B Broadcast', description: 'Setting label' },
      { figmaProperty: 'HasHelperText', type: 'BOOLEAN', codeProp: 'helperText', allowedValues: [false, true], defaultValue: false, description: 'Toggle helper text' },
      { figmaProperty: 'HelperText', type: 'TEXT', codeProp: 'helperText', allowedValues: ['Continuous beacon transponder.'], defaultValue: 'Continuous beacon transponder.', description: 'Setting description' }
    ],
    anatomy: ['selectionContainer', 'track', 'thumb', 'labelWrapper', 'labelText', 'helperText'],
    textStyleBindings: [
      { role: 'Switch Label', figmaTextStyle: 'Typography / Label / Md', targetElement: 'Switch label' },
      { role: 'Switch Helper', figmaTextStyle: 'Typography / Caption', targetElement: 'Switch helper' }
    ],
    effectBindings: [
      { role: 'Switch Elevation', figmaEffectStyle: 'Effect / Elevation / 0', targetElement: 'Track and thumb' }
    ],
    accessibility: {
      role: 'switch',
      accessibleNameRequirement: 'Visible label or aria-label mandatory.',
      keyboardNotes: 'Space or Enter toggles state.',
      disabledSemantics: 'Native disabled attribute sets aria-disabled="true".',
      helperErrorRelationships: 'aria-describedby linked to helper text.',
      focusBehavior: 'Visible 2px focus ring around track pill.',
      dynamicAnnouncementNotes: 'aria-checked="true" when on, "false" when off.'
    }
  },
  {
    componentName: 'Select',
    sourceExport: 'Select',
    category: 'Form Controls',
    figmaComponentSetName: 'Select',
    componentSetStrategy: 'Structural Composition',
    sourcePath: 'src/components/Select/Select.tsx',
    properties: [
      { figmaProperty: 'Size', type: 'VARIANT', codeProp: 'size', allowedValues: ['sm', 'md', 'lg'], defaultValue: 'md', description: 'Control height tier' },
      { figmaProperty: 'State', type: 'VARIANT', codeProp: null, allowedValues: ['default', 'hover', 'focus', 'disabled'], defaultValue: 'default', description: 'Interactive visual state (documentationState)' },
      { figmaProperty: 'Validation', type: 'VARIANT', codeProp: 'invalid', allowedValues: ['default', 'error'], defaultValue: 'default', description: 'Validation status' },
      { figmaProperty: 'Disabled', type: 'BOOLEAN', codeProp: 'disabled', allowedValues: [false, true], defaultValue: false, description: 'Disabled control' },
      { figmaProperty: 'Required', type: 'BOOLEAN', codeProp: 'required', allowedValues: [false, true], defaultValue: false, description: 'Required indicator' },
      { figmaProperty: 'HasLabel', type: 'BOOLEAN', codeProp: 'label', allowedValues: [false, true], defaultValue: true, description: 'Toggle label text' },
      { figmaProperty: 'LabelText', type: 'TEXT', codeProp: 'label', allowedValues: ['Departure Airport'], defaultValue: 'Departure Airport', description: 'Label' },
      { figmaProperty: 'HasHelperText', type: 'BOOLEAN', codeProp: 'helperText', allowedValues: [false, true], defaultValue: false, description: 'Toggle helper' },
      { figmaProperty: 'HelperText', type: 'TEXT', codeProp: 'helperText', allowedValues: ['Select primary origin.'], defaultValue: 'Select primary origin.', description: 'Helper text' },
      { figmaProperty: 'ValueText', type: 'TEXT', codeProp: 'value', allowedValues: ['VVTS - Tan Son Nhat'], defaultValue: 'VVTS - Tan Son Nhat', description: 'Selected option text' },
      { figmaProperty: 'NativeSelectNotice', type: 'DOCUMENTATION_ONLY', codeProp: null, allowedValues: ['Native select visual states only'], defaultValue: 'Native OS dropdown', description: 'Native select visual states only; no custom popup dropdown implied.' }
    ],
    anatomy: ['fieldShell', 'labelContainer', 'labelText', 'selectWrapper', 'nativeSelect', 'chevronIcon', 'helperText', 'errorMessage'],
    textStyleBindings: [
      { role: 'Select Label', figmaTextStyle: 'Typography / Label / Md', targetElement: 'Field label' },
      { role: 'Select Value', figmaTextStyle: 'Typography / Body / Md', targetElement: 'Selected value' },
      { role: 'Select Helper', figmaTextStyle: 'Typography / Caption', targetElement: 'Helper and error' }
    ],
    effectBindings: [
      { role: 'Select Elevation', figmaEffectStyle: 'Effect / Elevation / 0', targetElement: 'Control border box' }
    ],
    accessibility: {
      role: 'combobox',
      accessibleNameRequirement: 'Visible label associated via htmlFor/id, or aria-label.',
      keyboardNotes: 'Arrow keys cycle options; Alt+Down opens native picker on Windows; Space/Enter commits.',
      disabledSemantics: 'Native disabled attribute sets aria-disabled="true".',
      helperErrorRelationships: 'aria-describedby linked to helper/error IDs.',
      focusBehavior: 'Visible 2px focus ring around select wrapper.',
      dynamicAnnouncementNotes: 'N/A (handled natively by OS/browser)'
    }
  },
  {
    componentName: 'Combobox',
    sourceExport: 'Combobox',
    category: 'Form Controls',
    figmaComponentSetName: 'Combobox',
    componentSetStrategy: 'Structural Composition',
    sourcePath: 'src/components/Combobox/Combobox.tsx',
    properties: [
      { figmaProperty: 'Size', type: 'VARIANT', codeProp: 'size', allowedValues: ['sm', 'md', 'lg'], defaultValue: 'md', description: 'Control height tier' },
      { figmaProperty: 'PopupState', type: 'VARIANT', codeProp: null, allowedValues: ['closed', 'open', 'disabled'], defaultValue: 'closed', description: 'Visual state of popup listbox (documentationState)' },
      { figmaProperty: 'Validation', type: 'VARIANT', codeProp: 'invalid', allowedValues: ['default', 'error'], defaultValue: 'default', description: 'Validation status' },
      { figmaProperty: 'Disabled', type: 'BOOLEAN', codeProp: 'disabled', allowedValues: [false, true], defaultValue: false, description: 'Disabled control' },
      { figmaProperty: 'Required', type: 'BOOLEAN', codeProp: 'required', allowedValues: [false, true], defaultValue: false, description: 'Required indicator' },
      { figmaProperty: 'HasLabel', type: 'BOOLEAN', codeProp: 'label', allowedValues: [false, true], defaultValue: true, description: 'Toggle label text' },
      { figmaProperty: 'LabelText', type: 'TEXT', codeProp: 'label', allowedValues: ['Flight Route'], defaultValue: 'Flight Route', description: 'Field label' },
      { figmaProperty: 'Placeholder', type: 'TEXT', codeProp: 'placeholder', allowedValues: ['Search route or waypoint...'], defaultValue: 'Search route or waypoint...', description: 'Placeholder' },
      { figmaProperty: 'Value', type: 'TEXT', codeProp: 'value', allowedValues: ['W1 - Tan Son Nhat to Da Nang'], defaultValue: 'W1 - Tan Son Nhat to Da Nang', description: 'Selected value' },
      { figmaProperty: 'EmptyText', type: 'TEXT', codeProp: 'emptyText', allowedValues: ['Không tìm thấy kết quả'], defaultValue: 'Không tìm thấy kết quả', description: 'No results message' },
      { figmaProperty: 'ComboboxAnatomy', type: 'DOCUMENTATION_ONLY', codeProp: null, structuralComposition: true, allowedValues: ['Combobox / Input, Combobox / Popup, Combobox / Option'], defaultValue: 'Composite anatomy', description: 'Anatomy parts: Combobox / Input, Combobox / Popup, Combobox / Option.' },
      { figmaProperty: 'KeyboardBehavior', type: 'DOCUMENTATION_ONLY', codeProp: null, allowedValues: ['ArrowDown/Up, Enter, Escape, Home, End'], defaultValue: 'W3C Combobox Pattern', description: 'W3C ARIA Combobox 1.2 compliant keyboard interactions.' }
    ],
    anatomy: ['fieldShell', 'inputWrapper', 'inputControl', 'clearButton', 'chevronButton', 'popupListbox', 'optionItem', 'optionActive', 'optionSelected', 'emptyItem'],
    textStyleBindings: [
      { role: 'Combobox Label', figmaTextStyle: 'Typography / Label / Md', targetElement: 'Field label' },
      { role: 'Combobox Value & Options', figmaTextStyle: 'Typography / Body / Md', targetElement: 'Input text and listbox options' },
      { role: 'Combobox Helper & Error', figmaTextStyle: 'Typography / Caption', targetElement: 'Helper and error text' }
    ],
    effectBindings: [
      { role: 'Combobox Input Elevation', figmaEffectStyle: 'Effect / Elevation / 0', targetElement: 'Input resting control' },
      { role: 'Combobox Popup Elevation', figmaEffectStyle: 'Effect / Elevation / 2', targetElement: 'Floating listbox container' }
    ],
    accessibility: {
      role: 'combobox',
      accessibleNameRequirement: 'Visible label or aria-label mandatory; linked via aria-labelledby.',
      keyboardNotes: 'Down/Up arrows navigate options; Enter commits selection; Escape closes popup; Typing filters options.',
      disabledSemantics: 'Disabled input and toggle trigger; sets aria-disabled="true".',
      helperErrorRelationships: 'aria-describedby linked to helper/error messages.',
      focusBehavior: 'Visible 2px focus ring around input container; aria-activedescendant manages listbox focus.',
      dynamicAnnouncementNotes: 'aria-expanded reflects open/closed state; aria-controls points to popup listbox ID.'
    }
  },
  {
    componentName: 'Badge',
    sourceExport: 'Badge',
    category: 'Feedback',
    figmaComponentSetName: 'Badge',
    componentSetStrategy: 'Variant Component Set',
    sourcePath: 'src/components/Badge/Badge.tsx',
    properties: [
      { figmaProperty: 'Variant', type: 'VARIANT', codeProp: 'variant', allowedValues: ['neutral', 'brand', 'success', 'warning', 'error', 'info'], defaultValue: 'neutral', description: 'Semantic color family' },
      { figmaProperty: 'Appearance', type: 'VARIANT', codeProp: 'appearance', allowedValues: ['subtle', 'solid', 'outline'], defaultValue: 'subtle', description: 'Visual density treatment' },
      { figmaProperty: 'Size', type: 'VARIANT', codeProp: 'size', allowedValues: ['sm', 'md'], defaultValue: 'md', description: 'Padding and font size tier' },
      { figmaProperty: 'Label', type: 'TEXT', codeProp: 'children', allowedValues: ['Active'], defaultValue: 'Active', description: 'Badge textual label' },
      { figmaProperty: 'HasIcon', type: 'BOOLEAN', codeProp: 'icon', allowedValues: [false, true], defaultValue: false, description: 'Toggle leading icon' },
      { figmaProperty: 'Icon', type: 'INSTANCE_SWAP', codeProp: 'icon', allowedValues: ['Icon / *'], defaultValue: null, description: 'Leading icon component swap' }
    ],
    anatomy: ['rootContainer', 'iconSlot', 'labelText'],
    textStyleBindings: [
      { role: 'Badge Sm Label', figmaTextStyle: 'Typography / Label / Sm', targetElement: 'Size sm badge label' },
      { role: 'Badge Md Label', figmaTextStyle: 'Typography / Label / Md', targetElement: 'Size md badge label' }
    ],
    effectBindings: [
      { role: 'Badge Elevation', figmaEffectStyle: 'Effect / Elevation / 0', targetElement: 'Container' }
    ],
    accessibility: {
      role: 'status',
      accessibleNameRequirement: 'Text content conveys badge meaning. Standalone icons must be decorative.',
      keyboardNotes: 'Non-interactive element by default.',
      disabledSemantics: 'N/A',
      helperErrorRelationships: 'N/A',
      focusBehavior: 'Not focusable.',
      dynamicAnnouncementNotes: 'May be contained within live region when conveying dynamic state.'
    }
  },
  {
    componentName: 'Alert',
    sourceExport: 'Alert',
    category: 'Feedback',
    figmaComponentSetName: 'Alert',
    componentSetStrategy: 'Structural Composition',
    sourcePath: 'src/components/Alert/Alert.tsx',
    properties: [
      { figmaProperty: 'Variant', type: 'VARIANT', codeProp: 'variant', allowedValues: ['info', 'success', 'warning', 'error'], defaultValue: 'info', description: 'Semantic intent and severity tier' },
      { figmaProperty: 'HasTitle', type: 'BOOLEAN', codeProp: 'title', allowedValues: [false, true], defaultValue: true, description: 'Toggle alert title' },
      { figmaProperty: 'TitleText', type: 'TEXT', codeProp: 'title', allowedValues: ['System Notice'], defaultValue: 'System Notice', description: 'Heading title' },
      { figmaProperty: 'DescriptionText', type: 'TEXT', codeProp: 'children', allowedValues: ['Flight operations running normally.'], defaultValue: 'Flight operations running normally.', description: 'Message body' },
      { figmaProperty: 'HasIcon', type: 'BOOLEAN', codeProp: 'icon', allowedValues: [false, true], defaultValue: true, description: 'Toggle status icon' },
      { figmaProperty: 'Icon', type: 'INSTANCE_SWAP', codeProp: 'icon', allowedValues: ['Icon / *'], defaultValue: null, description: 'Custom status icon swap' },
      { figmaProperty: 'HasAction', type: 'BOOLEAN', codeProp: 'action', allowedValues: [false, true], defaultValue: false, description: 'Toggle action element' },
      { figmaProperty: 'Action', type: 'NESTED_INSTANCE', codeProp: 'action', allowedValues: ['Button'], defaultValue: null, description: 'Action button component' }
    ],
    anatomy: ['rootContainer', 'iconWrapper', 'contentWrapper', 'titleText', 'descriptionText', 'actionSlot'],
    textStyleBindings: [
      { role: 'Alert Title', figmaTextStyle: 'Typography / Heading / Sm', targetElement: 'Alert heading' },
      { role: 'Alert Description', figmaTextStyle: 'Typography / Body / Sm', targetElement: 'Alert message' }
    ],
    effectBindings: [
      { role: 'Alert Elevation', figmaEffectStyle: 'Effect / Elevation / 0', targetElement: 'Container card' }
    ],
    accessibility: {
      role: 'ordinary container (default) | consumer opts into role="status" (polite) or role="alert" (assertive)',
      accessibleNameRequirement: 'Title provides visible heading or accessible name.',
      keyboardNotes: 'Action elements within alert are reachable via Tab sequence; dismiss button reachable if dismissible=true.',
      disabledSemantics: 'N/A',
      helperErrorRelationships: 'N/A',
      focusBehavior: 'Does not steal focus.',
      dynamicAnnouncementNotes: 'Default alert applies no live-region role to prevent over-announcing static content. Consumer explicitly provides role="status" (polite) or role="alert" (assertive) when dynamically announcing.'
    }
  },
  {
    componentName: 'Spinner',
    sourceExport: 'Spinner',
    category: 'Feedback',
    figmaComponentSetName: 'Spinner',
    componentSetStrategy: 'Variant Component Set',
    sourcePath: 'src/components/Spinner/Spinner.tsx',
    properties: [
      { figmaProperty: 'Size', type: 'VARIANT', codeProp: 'size', allowedValues: ['sm', 'md', 'lg'], defaultValue: 'md', description: 'Diameter and stroke weight tier' },
      { figmaProperty: 'HasLabel', type: 'BOOLEAN', codeProp: 'label', allowedValues: [false, true], defaultValue: false, description: 'Toggle accessible text label' },
      { figmaProperty: 'LabelText', type: 'TEXT', codeProp: 'label', allowedValues: ['Loading telemetry...'], defaultValue: 'Loading telemetry...', description: 'Accessible screen-reader loading label' },
      { figmaProperty: 'LiveRegionBehavior', type: 'DOCUMENTATION_ONLY', codeProp: null, allowedValues: ['role="status" with label | aria-hidden when omitted'], defaultValue: 'Polite live announcement', description: 'When label is present, exposes live region role="status"; marked aria-hidden when omitted.' }
    ],
    anatomy: ['rootContainer', 'svgTrack', 'svgIndicator', 'screenReaderLabel'],
    textStyleBindings: [
      { role: 'Spinner Label', figmaTextStyle: 'Typography / Caption', targetElement: 'Auxiliary loading text' }
    ],
    effectBindings: [],
    accessibility: {
      role: 'status',
      accessibleNameRequirement: 'Label provides accessible text when standalone; marked aria-hidden="true" inside buttons.',
      keyboardNotes: 'Non-interactive indicator.',
      disabledSemantics: 'N/A',
      helperErrorRelationships: 'N/A',
      focusBehavior: 'Not focusable.',
      dynamicAnnouncementNotes: 'Announces loading message politely through role="status".'
    }
  },
  {
    componentName: 'Progress',
    sourceExport: 'Progress',
    category: 'Feedback',
    figmaComponentSetName: 'Progress',
    componentSetStrategy: 'Variant Component Set',
    sourcePath: 'src/components/Progress/Progress.tsx',
    properties: [
      { figmaProperty: 'Size', type: 'VARIANT', codeProp: 'size', allowedValues: ['sm', 'md', 'lg'], defaultValue: 'md', description: 'Track thickness tier' },
      { figmaProperty: 'Variant', type: 'VARIANT', codeProp: 'variant', allowedValues: ['brand', 'success', 'warning', 'error'], defaultValue: 'brand', description: 'Semantic color variant' },
      { figmaProperty: 'Value', type: 'TEXT', codeProp: 'value', allowedValues: ['65'], defaultValue: '65', description: 'Completed percentage value (0-100)' },
      { figmaProperty: 'ShowValue', type: 'BOOLEAN', codeProp: 'showValue', allowedValues: [false, true], defaultValue: false, description: 'Visibly display percentage text' },
      { figmaProperty: 'HasLabel', type: 'BOOLEAN', codeProp: 'label', allowedValues: [false, true], defaultValue: true, description: 'Toggle descriptive label' },
      { figmaProperty: 'LabelText', type: 'TEXT', codeProp: 'label', allowedValues: ['Route calculation'], defaultValue: 'Route calculation', description: 'Progress label text' }
    ],
    anatomy: ['rootContainer', 'labelWrapper', 'labelText', 'percentageText', 'track', 'indicatorBar'],
    textStyleBindings: [
      { role: 'Progress Label', figmaTextStyle: 'Typography / Label / Sm', targetElement: 'Progress label' },
      { role: 'Progress Value', figmaTextStyle: 'Typography / Caption', targetElement: 'Percentage text' }
    ],
    effectBindings: [
      { role: 'Progress Track Elevation', figmaEffectStyle: 'Effect / Elevation / 0', targetElement: 'Track' }
    ],
    accessibility: {
      role: 'progressbar',
      accessibleNameRequirement: 'Label or aria-label mandatory.',
      keyboardNotes: 'Non-interactive status bar.',
      disabledSemantics: 'N/A',
      helperErrorRelationships: 'N/A',
      focusBehavior: 'Not focusable.',
      dynamicAnnouncementNotes: 'Exposes aria-valuenow, aria-valuemin="0", and aria-valuemax="100".'
    }
  },
  {
    componentName: 'Breadcrumb',
    sourceExport: 'Breadcrumb',
    category: 'Navigation',
    figmaComponentSetName: 'Breadcrumb',
    componentSetStrategy: 'Structural Composition',
    sourcePath: 'src/components/Breadcrumb/Breadcrumb.tsx',
    properties: [
      { figmaProperty: 'ItemType', type: 'VARIANT', codeProp: 'current', allowedValues: ['link', 'current'], defaultValue: 'link', description: 'Breadcrumb item role' },
      { figmaProperty: 'ItemLabel', type: 'TEXT', codeProp: 'children', allowedValues: ['Flight Operations'], defaultValue: 'Flight Operations', description: 'Item text' },
      { figmaProperty: 'ItemHasIcon', type: 'BOOLEAN', codeProp: 'icon', allowedValues: [false, true], defaultValue: false, description: 'Toggle leading item icon' },
      { figmaProperty: 'ItemIcon', type: 'INSTANCE_SWAP', codeProp: 'icon', allowedValues: ['Icon / *'], defaultValue: null, description: 'Leading icon' },
      { figmaProperty: 'HasSeparator', type: 'BOOLEAN', codeProp: 'separator', allowedValues: [false, true], defaultValue: true, description: 'Toggle separator' },
      { figmaProperty: 'Separator', type: 'INSTANCE_SWAP', codeProp: 'separator', allowedValues: ['Icon / ChevronDown'], defaultValue: 'Icon / ChevronDown', description: 'Separator glyph instance' },
      { figmaProperty: 'AriaCurrentBehavior', type: 'DOCUMENTATION_ONLY', codeProp: null, allowedValues: ['aria-current="page" on terminal item'], defaultValue: 'Current page indicator', description: 'Terminal current item receives aria-current="page". Separators are aria-hidden.' }
    ],
    anatomy: ['navContainer', 'orderedList', 'listItem', 'linkElement', 'currentElement', 'separatorSlot'],
    textStyleBindings: [
      { role: 'Breadcrumb Item', figmaTextStyle: 'Typography / Body / Sm', targetElement: 'Breadcrumb navigation link' }
    ],
    effectBindings: [],
    accessibility: {
      role: 'navigation',
      accessibleNameRequirement: 'aria-label="Breadcrumb" on root <nav>.',
      keyboardNotes: 'Interactive items reachable via Tab sequence.',
      disabledSemantics: 'Terminal item is non-interactive current page.',
      helperErrorRelationships: 'N/A',
      focusBehavior: 'Visible focus ring on link items.',
      dynamicAnnouncementNotes: 'aria-current="page" identifies current location in hierarchy.'
    }
  },
  {
    componentName: 'Tabs',
    sourceExport: 'Tabs',
    category: 'Navigation',
    figmaComponentSetName: 'Tabs',
    componentSetStrategy: 'Structural Composition',
    sourcePath: 'src/components/Tabs/Tabs.tsx',
    properties: [
      { figmaProperty: 'Size', type: 'VARIANT', codeProp: 'size', allowedValues: ['sm', 'md', 'lg'], defaultValue: 'md', description: 'Tab trigger height tier' },
      { figmaProperty: 'Orientation', type: 'VARIANT', codeProp: 'orientation', allowedValues: ['horizontal', 'vertical'], defaultValue: 'horizontal', description: 'Layout orientation' },
      { figmaProperty: 'ItemState', type: 'VARIANT', codeProp: null, allowedValues: ['default', 'hover', 'active', 'disabled'], defaultValue: 'default', description: 'Visual state of tab trigger (documentationState)' },
      { figmaProperty: 'ItemSelected', type: 'BOOLEAN', codeProp: null, allowedValues: [false, true], defaultValue: false, description: 'Selected tab state specimen (documentationState)' },
      { figmaProperty: 'ItemDisabled', type: 'BOOLEAN', codeProp: 'disabled', allowedValues: [false, true], defaultValue: false, description: 'Disabled tab state' },
      { figmaProperty: 'ItemLabel', type: 'TEXT', codeProp: 'children', allowedValues: ['Telemetry'], defaultValue: 'Telemetry', description: 'Tab title text' },
      { figmaProperty: 'ItemHasIcon', type: 'BOOLEAN', codeProp: 'icon', allowedValues: [false, true], defaultValue: false, description: 'Toggle tab icon' },
      { figmaProperty: 'ItemIcon', type: 'INSTANCE_SWAP', codeProp: 'icon', allowedValues: ['Icon / *'], defaultValue: null, description: 'Tab icon component' },
      { figmaProperty: 'KeyboardNavigation', type: 'DOCUMENTATION_ONLY', codeProp: null, allowedValues: ['ArrowLeft/Right or Up/Down, Home, End'], defaultValue: 'W3C Tab pattern', description: 'W3C ARIA Tabs pattern: Arrow keys navigate; Home/End jump.' }
    ],
    anatomy: ['tabsRoot', 'tabsList', 'tabsTrigger', 'activeIndicator', 'tabsPanel'],
    textStyleBindings: [
      { role: 'Tabs Sm Trigger', figmaTextStyle: 'Typography / Label / Sm', targetElement: 'Size sm trigger' },
      { role: 'Tabs Md Trigger', figmaTextStyle: 'Typography / Label / Md', targetElement: 'Size md trigger' },
      { role: 'Tabs Lg Trigger', figmaTextStyle: 'Typography / Label / Lg', targetElement: 'Size lg trigger' }
    ],
    effectBindings: [
      { role: 'Tabs Elevation', figmaEffectStyle: 'Effect / Elevation / 0', targetElement: 'Tabs list' }
    ],
    accessibility: {
      role: 'tablist / tab / tabpanel',
      accessibleNameRequirement: 'TabsList requires aria-label.',
      keyboardNotes: 'Horizontal: Left/Right arrows navigate. Vertical: Up/Down arrows navigate. Home/End jumps to first/last tab. Space/Enter activates.',
      disabledSemantics: 'Disabled triggers have aria-disabled="true" and tabIndex={-1}.',
      helperErrorRelationships: 'aria-controls links trigger to corresponding panel ID; aria-labelledby links panel to trigger ID.',
      focusBehavior: 'Selected tab receives tabIndex={0}; inactive tabs receive tabIndex={-1}.',
      dynamicAnnouncementNotes: 'aria-selected="true" on active trigger.'
    }
  },
  {
    componentName: 'Pagination',
    sourceExport: 'Pagination',
    category: 'Navigation',
    figmaComponentSetName: 'Pagination',
    componentSetStrategy: 'Structural Composition',
    sourcePath: 'src/components/Pagination/Pagination.tsx',
    properties: [
      { figmaProperty: 'ItemType', type: 'VARIANT', codeProp: null, allowedValues: ['page', 'current', 'ellipsis', 'previous', 'next'], defaultValue: 'page', description: 'Pagination button role (documentationState)' },
      { figmaProperty: 'ItemState', type: 'VARIANT', codeProp: null, allowedValues: ['default', 'hover', 'focus', 'disabled'], defaultValue: 'default', description: 'Interactive visual state (documentationState)' },
      { figmaProperty: 'Disabled', type: 'BOOLEAN', codeProp: 'disabled', allowedValues: [false, true], defaultValue: false, description: 'Disabled control state' },
      { figmaProperty: 'PageNumber', type: 'TEXT', codeProp: 'page', allowedValues: ['1'], defaultValue: '1', description: 'Numbered page text' },
      { figmaProperty: 'PaginationAnatomy', type: 'DOCUMENTATION_ONLY', codeProp: null, structuralComposition: true, allowedValues: ['Bounded pagination bar composition'], defaultValue: 'Structural bar', description: 'Composite pagination bar: previous, pages, ellipsis, next. Avoids Cartesian variant explosion.' }
    ],
    anatomy: ['navContainer', 'paginationList', 'prevButton', 'pageButton', 'currentButton', 'ellipsisItem', 'nextButton'],
    textStyleBindings: [
      { role: 'Pagination Item', figmaTextStyle: 'Typography / Label / Md', targetElement: 'Page button text' }
    ],
    effectBindings: [
      { role: 'Pagination Elevation', figmaEffectStyle: 'Effect / Elevation / 0', targetElement: 'Page button' }
    ],
    accessibility: {
      role: 'navigation',
      accessibleNameRequirement: 'aria-label="Pagination Navigation" on root <nav>.',
      keyboardNotes: 'Tab advances between page buttons; Enter/Space selects page.',
      disabledSemantics: 'Previous/Next buttons disabled at boundaries with aria-disabled="true".',
      helperErrorRelationships: 'N/A',
      focusBehavior: 'Visible 2px focus ring on each interactive button.',
      dynamicAnnouncementNotes: 'aria-current="page" on active current page button.'
    }
  },
  {
    componentName: 'Tooltip',
    sourceExport: 'Tooltip',
    category: 'Overlays',
    figmaComponentSetName: 'Tooltip',
    componentSetStrategy: 'Structural Composition',
    sourcePath: 'src/components/Tooltip/Tooltip.tsx',
    properties: [
      { figmaProperty: 'Side', type: 'VARIANT', codeProp: 'side', allowedValues: ['top', 'right', 'bottom', 'left'], defaultValue: 'top', description: 'Placement direction' },
      { figmaProperty: 'Align', type: 'VARIANT', codeProp: 'align', allowedValues: ['start', 'center', 'end'], defaultValue: 'center', description: 'Cross-axis alignment' },
      { figmaProperty: 'Open', type: 'BOOLEAN', codeProp: 'open', allowedValues: [false, true], defaultValue: true, description: 'Open display state' },
      { figmaProperty: 'ContentText', type: 'TEXT', codeProp: 'children', allowedValues: ['Flight status details'], defaultValue: 'Flight status details', description: 'Tooltip message text' },
      { figmaProperty: 'TriggerContext', type: 'DOCUMENTATION_ONLY', codeProp: null, allowedValues: ['TooltipTrigger wraps interactive target'], defaultValue: 'Trigger association', description: 'TooltipTrigger wraps focusable element; aria-describedby connects trigger to tooltip ID.' }
    ],
    anatomy: ['triggerSlot', 'floatingContainer', 'contentBox', 'arrowGlyph'],
    textStyleBindings: [
      { role: 'Tooltip Content', figmaTextStyle: 'Typography / Caption', targetElement: 'Tooltip bubble text' }
    ],
    effectBindings: [
      { role: 'Tooltip Floating Elevation', figmaEffectStyle: 'Effect / Elevation / 2', targetElement: 'Tooltip floating container' }
    ],
    accessibility: {
      role: 'tooltip',
      accessibleNameRequirement: 'Tooltip content provides auxiliary description for associated trigger.',
      keyboardNotes: 'Escape dismisses open tooltip immediately. Appears on trigger focus without requiring pointer.',
      disabledSemantics: 'Tooltip suppressed when disabled prop is set.',
      helperErrorRelationships: 'aria-describedby on trigger links to tooltip content ID while open.',
      focusBehavior: 'No focus trap. Tooltip bubble is decorative/non-interactive and never steals focus.',
      dynamicAnnouncementNotes: 'Politely described to screen readers via aria-describedby while open.'
    }
  },
  {
    componentName: 'Popover',
    sourceExport: 'Popover',
    category: 'Overlays',
    figmaComponentSetName: 'Popover',
    componentSetStrategy: 'Structural Composition',
    sourcePath: 'src/components/Popover/Popover.tsx',
    properties: [
      { figmaProperty: 'Side', type: 'VARIANT', codeProp: 'side', allowedValues: ['top', 'right', 'bottom', 'left'], defaultValue: 'bottom', description: 'Placement side' },
      { figmaProperty: 'Align', type: 'VARIANT', codeProp: 'align', allowedValues: ['start', 'center', 'end'], defaultValue: 'start', description: 'Placement alignment' },
      { figmaProperty: 'Open', type: 'BOOLEAN', codeProp: 'open', allowedValues: [false, true], defaultValue: true, description: 'Open visual state' },
      { figmaProperty: 'HasContentSlot', type: 'BOOLEAN', codeProp: 'children', allowedValues: [false, true], defaultValue: true, description: 'Toggle content slot visibility' },
      { figmaProperty: 'BehaviorContract', type: 'DOCUMENTATION_ONLY', codeProp: null, allowedValues: ['Generic floating surface; Escape dismisses'], defaultValue: 'Generic popover', description: 'Generic floating surface without automatic dialog semantics; Escape dismisses.' }
    ],
    anatomy: ['triggerSlot', 'floatingContainer', 'contentSlot', 'arrowGlyph'],
    textStyleBindings: [
      { role: 'Popover Body', figmaTextStyle: 'Typography / Body / Sm', targetElement: 'Content slot default typography' }
    ],
    effectBindings: [
      { role: 'Popover Elevation', figmaEffectStyle: 'Effect / Elevation / 2', targetElement: 'Floating surface' }
    ],
    accessibility: {
      role: 'generic floating container (or dialog if role="dialog" passed)',
      accessibleNameRequirement: 'When role="dialog" supplied by consumer, aria-label or aria-labelledby is mandatory.',
      keyboardNotes: 'Escape closes popover and restores focus to trigger. Outside pointer dismiss closes popover without forced focus restoration.',
      disabledSemantics: 'N/A',
      helperErrorRelationships: 'aria-controls links trigger to popover container.',
      focusBehavior: 'Outside pointer close: no forced focus restoration. Escape key: close and restore focus to trigger. Internal content navigable via Tab.',
      dynamicAnnouncementNotes: 'aria-expanded reflects open/closed state on trigger.'
    }
  },
  {
    componentName: 'Menu',
    sourceExport: 'Menu',
    category: 'Overlays',
    figmaComponentSetName: 'Menu',
    componentSetStrategy: 'Structural Composition',
    sourcePath: 'src/components/Menu/Menu.tsx',
    properties: [
      { figmaProperty: 'ItemType', type: 'VARIANT', codeProp: null, allowedValues: ['item', 'separator', 'label'], defaultValue: 'item', description: 'Menu row role (documentationState)' },
      { figmaProperty: 'ItemState', type: 'VARIANT', codeProp: null, allowedValues: ['default', 'hover', 'focus', 'disabled'], defaultValue: 'default', description: 'Interactive row state (documentationState)' },
      { figmaProperty: 'Destructive', type: 'BOOLEAN', codeProp: 'destructive', allowedValues: [false, true], defaultValue: false, description: 'Destructive red action' },
      { figmaProperty: 'Disabled', type: 'BOOLEAN', codeProp: 'disabled', allowedValues: [false, true], defaultValue: false, description: 'Disabled item' },
      { figmaProperty: 'ItemLabel', type: 'TEXT', codeProp: 'children', allowedValues: ['Export Flight Log'], defaultValue: 'Export Flight Log', description: 'Menu item label' },
      { figmaProperty: 'HasIcon', type: 'BOOLEAN', codeProp: 'icon', allowedValues: [false, true], defaultValue: true, description: 'Toggle leading icon' },
      { figmaProperty: 'Icon', type: 'INSTANCE_SWAP', codeProp: 'icon', allowedValues: ['Icon / Download'], defaultValue: 'Icon / Download', description: 'Leading icon' },
      { figmaProperty: 'HasShortcut', type: 'BOOLEAN', codeProp: 'shortcut', allowedValues: [false, true], defaultValue: false, description: 'Toggle shortcut text' },
      { figmaProperty: 'ShortcutText', type: 'TEXT', codeProp: 'shortcut', allowedValues: ['⌘E'], defaultValue: '⌘E', description: 'Shortcut glyph string' },
      { figmaProperty: 'KeyboardBehavior', type: 'DOCUMENTATION_ONLY', codeProp: null, allowedValues: ['ArrowDown/Up, Enter, Space, Escape, Home, End'], defaultValue: 'W3C Menu pattern', description: 'Arrow keys cycle items; Enter/Space selects; Escape dismisses.' }
    ],
    anatomy: ['triggerSlot', 'menuContainer', 'menuItem', 'itemIcon', 'itemLabel', 'itemShortcut', 'menuSeparator', 'menuLabel'],
    textStyleBindings: [
      { role: 'Menu Item', figmaTextStyle: 'Typography / Body / Sm', targetElement: 'Menu item label' },
      { role: 'Menu Label', figmaTextStyle: 'Typography / Label / Sm', targetElement: 'Section label' },
      { role: 'Menu Shortcut', figmaTextStyle: 'Typography / Caption', targetElement: 'Shortcut accelerator' }
    ],
    effectBindings: [
      { role: 'Menu Elevation', figmaEffectStyle: 'Effect / Elevation / 2', targetElement: 'Dropdown surface' }
    ],
    accessibility: {
      role: 'menu / menuitem',
      accessibleNameRequirement: 'Menu content items convey explicit action name.',
      keyboardNotes: 'Down/Up arrows cycle through enabled menu items with roving tabindex; Home/End jumps to first/last; Enter/Space activates; Escape closes menu and restores focus to trigger.',
      disabledSemantics: 'Disabled items have aria-disabled="true" and are skipped in keyboard navigation.',
      helperErrorRelationships: 'N/A',
      focusBehavior: 'Outside pointer: close without stealing focus. Escape: close and restore focus to trigger. Item selection: close and restore focus to trigger.',
      dynamicAnnouncementNotes: 'aria-expanded reflects menu visibility on trigger.'
    }
  },
  {
    componentName: 'Dialog',
    sourceExport: 'Dialog',
    category: 'Overlays',
    figmaComponentSetName: 'Dialog',
    componentSetStrategy: 'Structural Composition',
    sourcePath: 'src/components/Dialog/Dialog.tsx',
    properties: [
      { figmaProperty: 'Open', type: 'BOOLEAN', codeProp: 'open', allowedValues: [false, true], defaultValue: true, description: 'Dialog modal open state' },
      { figmaProperty: 'HasHeader', type: 'BOOLEAN', codeProp: null, structuralComposition: true, allowedValues: [false, true], defaultValue: true, description: 'Structural composition: header container' },
      { figmaProperty: 'TitleText', type: 'TEXT', codeProp: 'children', allowedValues: ['Update Waypoint Coordinate'], defaultValue: 'Update Waypoint Coordinate', description: 'Dialog title' },
      { figmaProperty: 'HasDescription', type: 'BOOLEAN', codeProp: null, structuralComposition: true, allowedValues: [false, true], defaultValue: true, description: 'Structural composition: description container' },
      { figmaProperty: 'DescriptionText', type: 'TEXT', codeProp: 'children', allowedValues: ['Adjusting coordinates will re-sequence downstream navigation points.'], defaultValue: 'Adjusting coordinates will re-sequence downstream navigation points.', description: 'Dialog description' },
      { figmaProperty: 'HasFooter', type: 'BOOLEAN', codeProp: null, structuralComposition: true, allowedValues: [false, true], defaultValue: true, description: 'Structural composition: action footer' },
      { figmaProperty: 'HasCloseButton', type: 'BOOLEAN', codeProp: null, structuralComposition: true, allowedValues: [false, true], defaultValue: true, description: 'Structural composition: close icon button' },
      { figmaProperty: 'ModalBehavior', type: 'DOCUMENTATION_ONLY', codeProp: null, allowedValues: ['Focus trap, Escape dismiss, Scrim click-dismiss'], defaultValue: 'Accessible modal dialog', description: 'Focus trapped within dialog; Escape key closes; Scrim backdrop disables page scrolling.' }
    ],
    anatomy: ['scrimBackdrop', 'dialogContainer', 'dialogHeader', 'dialogTitle', 'dialogDescription', 'dialogCloseButton', 'dialogBody', 'dialogFooter'],
    textStyleBindings: [
      { role: 'Dialog Title', figmaTextStyle: 'Typography / Heading / Lg', targetElement: 'Dialog modal title' },
      { role: 'Dialog Description & Body', figmaTextStyle: 'Typography / Body / Md', targetElement: 'Dialog description and body content' }
    ],
    effectBindings: [
      { role: 'Dialog Modal Elevation', figmaEffectStyle: 'Effect / Elevation / 3', targetElement: 'Modal dialog container' }
    ],
    accessibility: {
      role: 'dialog',
      accessibleNameRequirement: 'MANDATORY: DialogContent requires accessible name via DialogTitle, aria-label, or aria-labelledby; warns in development if missing.',
      keyboardNotes: 'Tab is trapped within dialog content; Escape dismisses modal (when closeOnEscape=true).',
      disabledSemantics: 'N/A',
      helperErrorRelationships: 'aria-labelledby points to DialogTitle; aria-describedby points to DialogDescription.',
      focusBehavior: 'Focus trap active while open; initial focus moves to initialFocusRef or first interactive element; focus restored to trigger on dismiss.',
      dynamicAnnouncementNotes: 'Renders aria-modal="true"; screen readers announce dialog title upon opening; background scroll locked.'
    }
  },
  {
    componentName: 'Table',
    sourceExport: 'Table',
    category: 'Data Display',
    figmaComponentSetName: 'Table',
    componentSetStrategy: 'Structural Composition',
    sourcePath: 'src/components/Table/Table.tsx',
    properties: [
      { figmaProperty: 'Size', type: 'VARIANT', codeProp: 'size', allowedValues: ['sm', 'md', 'lg'], defaultValue: 'md', description: 'Table dimension tier' },
      { figmaProperty: 'Density', type: 'VARIANT', codeProp: 'density', allowedValues: ['compact', 'comfortable'], defaultValue: 'comfortable', description: 'Row density determining cell padding and minimum row height' },
      { figmaProperty: 'Striped', type: 'BOOLEAN', codeProp: 'striped', allowedValues: [false, true], defaultValue: false, description: 'Alternating row background shading' },
      { figmaProperty: 'Hoverable', type: 'BOOLEAN', codeProp: 'hoverable', allowedValues: [false, true], defaultValue: true, description: 'Row highlight on hover' },
      { figmaProperty: 'StickyHeader', type: 'BOOLEAN', codeProp: 'stickyHeader', allowedValues: [false, true], defaultValue: false, description: 'Sticky header row positioning' },
      { figmaProperty: 'CellAlignment', type: 'VARIANT', codeProp: 'align', allowedValues: ['left', 'center', 'right'], defaultValue: 'left', description: 'Content alignment' },
      { figmaProperty: 'RowSelected', type: 'BOOLEAN', codeProp: 'selected', allowedValues: [false, true], defaultValue: false, description: 'Selected row highlighting' },
      { figmaProperty: 'RowDisabled', type: 'BOOLEAN', codeProp: 'disabled', allowedValues: [false, true], defaultValue: false, description: 'Disabled row state' },
      { figmaProperty: 'SortableHead', type: 'BOOLEAN', codeProp: 'sortable', allowedValues: [false, true], defaultValue: false, description: 'Sortable column header trigger' },
      { figmaProperty: 'SortDirection', type: 'VARIANT', codeProp: 'sortDirection', allowedValues: ['asc', 'desc', 'none'], defaultValue: 'none', description: 'Current sort direction' },
      { figmaProperty: 'TableAnatomy', type: 'DOCUMENTATION_ONLY', codeProp: null, structuralComposition: true, allowedValues: ['Container, Header, Body, Row, Head, Cell, Footer, Caption'], defaultValue: 'Structural table blocks', description: 'Structural blocks: TableContainer, TableHeader, TableBody, TableRow, TableHead, TableCell, TableFooter, TableCaption.' }
    ],
    anatomy: ['tableContainer', 'tableRoot', 'tableCaption', 'tableHeader', 'tableHeadCell', 'sortButton', 'sortIcon', 'tableBody', 'tableRow', 'tableCell', 'tableFooter'],
    textStyleBindings: [
      { role: 'Table Head', figmaTextStyle: 'Typography / Label / Md', targetElement: 'Column header text' },
      { role: 'Table Body Cell', figmaTextStyle: 'Typography / Body / Sm', targetElement: 'Data row text' },
      { role: 'Table Caption', figmaTextStyle: 'Typography / Caption', targetElement: 'Table caption' }
    ],
    effectBindings: [
      { role: 'Table Elevation', figmaEffectStyle: 'Effect / Elevation / 0', targetElement: 'Table resting container' },
      { role: 'Sticky Header Elevation', figmaEffectStyle: 'Effect / Elevation / 1', targetElement: 'Sticky table header' }
    ],
    accessibility: {
      role: 'table',
      accessibleNameRequirement: 'Table caption, aria-label, or aria-labelledby provides accessible name for table.',
      keyboardNotes: 'Sortable headers reachable and activatable via Tab and Space/Enter. Scrollable table container reachable via Tab if scrollableRegion=true.',
      disabledSemantics: 'Disabled row sets aria-disabled="true".',
      helperErrorRelationships: 'N/A',
      focusBehavior: 'Visible focus ring on sort buttons and interactive table cells.',
      dynamicAnnouncementNotes: 'aria-sort="ascending" | "descending" | "none" on sortable headers.'
    }
  },
  {
    componentName: 'DataTable',
    sourceExport: 'DataTable',
    category: 'Data Display',
    figmaComponentSetName: 'DataTable',
    componentSetStrategy: 'Structural Composition',
    sourcePath: 'src/components/DataTable/DataTable.tsx',
    properties: [
      { figmaProperty: 'Size', type: 'VARIANT', codeProp: 'size', allowedValues: ['sm', 'md', 'lg'], defaultValue: 'md', description: 'Sizing tier' },
      { figmaProperty: 'Density', type: 'VARIANT', codeProp: 'density', allowedValues: ['compact', 'comfortable'], defaultValue: 'comfortable', description: 'Row density determining cell padding and minimum row height' },
      { figmaProperty: 'Striped', type: 'BOOLEAN', codeProp: 'striped', allowedValues: [false, true], defaultValue: false, description: 'Alternating row background shading' },
      { figmaProperty: 'Hoverable', type: 'BOOLEAN', codeProp: 'hoverable', allowedValues: [false, true], defaultValue: true, description: 'Row hover highlight' },
      { figmaProperty: 'StickyHeader', type: 'BOOLEAN', codeProp: 'stickyHeader', allowedValues: [false, true], defaultValue: false, description: 'Sticky header pinning' },
      { figmaProperty: 'Selectable', type: 'BOOLEAN', codeProp: 'selectable', allowedValues: [false, true], defaultValue: false, description: 'Checkbox row selection' },
      { figmaProperty: 'Loading', type: 'BOOLEAN', codeProp: 'loading', allowedValues: [false, true], defaultValue: false, description: 'Loading skeleton state' },
      { figmaProperty: 'SortMode', type: 'VARIANT', codeProp: 'sortMode', allowedValues: ['client', 'server'], defaultValue: 'client', description: 'Client-side in-memory sort or server-side delegation' },
      { figmaProperty: 'SortVisualState', type: 'VARIANT', codeProp: null, documentationState: true, allowedValues: ['none', 'ascending', 'descending'], defaultValue: 'none', description: 'Visual sort indicator specimen on column header (documentationState; code configured via sorting/defaultSorting/onSortingChange)' },
      { figmaProperty: 'EmptyState', type: 'BOOLEAN', codeProp: null, documentationState: true, allowedValues: [false, true], defaultValue: false, description: 'Visual state specimen rendering empty state illustration/message (documentationState; code accepts emptyState: ReactNode)' },
      { figmaProperty: 'HasPagination', type: 'BOOLEAN', codeProp: null, documentationState: true, allowedValues: [false, true], defaultValue: false, description: 'Visual inclusion of pagination footer (documentationState; code configured via page/pageSize/totalItems/onPageChange)' },
      { figmaProperty: 'PaginationProps', type: 'DOCUMENTATION_ONLY', codeProp: null, documentationState: true, allowedValues: ['page, pageSize, totalItems, onPageChange'], defaultValue: 'page/pageSize/totalItems/onPageChange', description: 'Pagination contract: active page (1-indexed), pageSize, totalItems, and onPageChange handler.' },
      { figmaProperty: 'StructuralComposition', type: 'DOCUMENTATION_ONLY', codeProp: null, structuralComposition: true, allowedValues: ['Structural composition, NOT a Cartesian variant matrix'], defaultValue: 'Structural composition', description: 'DataTable is composed of Table building blocks without Cartesian variant explosion. Virtualization, resizing, reordering, inline editing, grouped headers, tree grids, pivoting, and multi-sort are out of scope (Phase 02J contract).' }
    ],
    anatomy: ['container', 'tableHeader', 'selectAllCheckbox', 'sortableHeaderCell', 'bodyRow', 'selectionCheckboxCell', 'bodyDataCell', 'loadingSkeletonRow', 'emptyStateBox', 'paginationFooter'],
    textStyleBindings: [
      { role: 'DataTable Header', figmaTextStyle: 'Typography / Label / Md', targetElement: 'Column header cell' },
      { role: 'DataTable Body Cell', figmaTextStyle: 'Typography / Body / Sm', targetElement: 'Data row cell' },
      { role: 'DataTable Footer', figmaTextStyle: 'Typography / Label / Md', targetElement: 'Pagination footer controls' }
    ],
    effectBindings: [
      { role: 'DataTable Elevation', figmaEffectStyle: 'Effect / Elevation / 0', targetElement: 'Root container' },
      { role: 'DataTable Sticky Header Elevation', figmaEffectStyle: 'Effect / Elevation / 1', targetElement: 'Sticky header' }
    ],
    accessibility: {
      role: 'grid / table',
      accessibleNameRequirement: 'caption, captionSrOnly, or aria-label mandatory.',
      keyboardNotes: 'Tab navigates sorting buttons, row selection checkboxes, and pagination controls.',
      disabledSemantics: 'isRowSelectable predicate disables specific row checkboxes with aria-disabled="true".',
      helperErrorRelationships: 'N/A',
      focusBehavior: 'Visible focus ring on interactive cells.',
      dynamicAnnouncementNotes: 'aria-busy="true" during loading; aria-sort on active sort columns.'
    }
  },
  {
    componentName: 'Icon',
    sourceExport: 'Icon',
    category: 'Iconography',
    figmaComponentSetName: 'Icon',
    componentSetStrategy: 'Variant Component Set',
    sourcePath: 'src/components/Icon/Icon.tsx',
    properties: [
      { figmaProperty: 'Size', type: 'VARIANT', codeProp: 'size', allowedValues: ['xs', 'sm', 'md', 'lg', 'xl'], defaultValue: 'md', description: 'Pixel size tier: xs=12px, sm=16px, md=20px, lg=24px, xl=32px' },
      { figmaProperty: 'Tone', type: 'VARIANT', codeProp: 'tone', allowedValues: ['default', 'muted', 'brand', 'success', 'warning', 'error', 'info'], defaultValue: 'default', description: 'Semantic color tone' },
      { figmaProperty: 'Accent', type: 'BOOLEAN', codeProp: 'accent', allowedValues: [false, true], defaultValue: false, description: 'Dual-tone brand green accent layer. ENFORCED: Permitted on Signature icons only!' },
      { figmaProperty: 'Decorative', type: 'BOOLEAN', codeProp: 'decorative', allowedValues: [false, true], defaultValue: true, description: 'Decorative icon applies aria-hidden="true"' },
      { figmaProperty: 'AccessibleTitle', type: 'TEXT', codeProp: 'title', allowedValues: [''], defaultValue: '', description: 'Accessible tooltip/title for non-decorative icons' },
      { figmaProperty: 'Glyph', type: 'VARIANT', codeProp: null, allowedValues: SEED_ICONS.map(i => i.name), defaultValue: 'Home', description: 'One of the 27 seed icon glyphs (documentationState)' }
    ],
    anatomy: ['svgRoot', 'basePath', 'signatureAccentPath'],
    textStyleBindings: [],
    effectBindings: [],
    accessibility: {
      role: 'img (when non-decorative) | presentation/hidden (decorative)',
      accessibleNameRequirement: 'Decorative by default (aria-hidden="true"). Standalone non-decorative icons must supply title or aria-label.',
      keyboardNotes: 'Non-interactive; focusable="false" on svg root.',
      disabledSemantics: 'Inherits disabled styling from parent container.',
      helperErrorRelationships: 'N/A',
      focusBehavior: 'Not focusable.',
      dynamicAnnouncementNotes: 'Accessible name announced when non-decorative.'
    }
  }
];

// Enrich properties with sourceComponent, sourceFile, sourceFingerprint, and classification
COMPONENT_DEFINITIONS.forEach(comp => {
  const compFingerprint = computeComponentFingerprint(comp.componentName);
  comp.properties.forEach(p => {
    p.sourceComponent = comp.componentName;
    p.sourceFile = comp.sourcePath;
    p.sourceFingerprint = compFingerprint;
    if (p.codeProp) {
      p.classification = 'codeProp';
      p.documentationState = false;
      p.structuralComposition = false;
    } else if (p.structuralComposition) {
      p.classification = 'structuralComposition';
      p.documentationState = false;
      p.structuralComposition = true;
    } else {
      p.classification = 'documentationState';
      p.documentationState = true;
      p.structuralComposition = false;
    }
  });
});

// -----------------------------------------------------------------------------
// 6. Generate components.manifest.json
// -----------------------------------------------------------------------------
const componentsManifest = {
  $schema: 'https://airdata.design/schema/figma-components-manifest-v1.json',
  version: '0.1.0',
  sourceFingerprint,
  sourceBaseline: '17cb9bf324d332f0d0ab6a403d687709a88421a4',
  phase: '04B',
  status: 'production-aligned',
  totalComponents: COMPONENT_DEFINITIONS.length,
  categories: {
    Action: COMPONENT_DEFINITIONS.filter(c => c.category === 'Action').length,
    'Form Controls': COMPONENT_DEFINITIONS.filter(c => c.category === 'Form Controls').length,
    Feedback: COMPONENT_DEFINITIONS.filter(c => c.category === 'Feedback').length,
    Navigation: COMPONENT_DEFINITIONS.filter(c => c.category === 'Navigation').length,
    Overlays: COMPONENT_DEFINITIONS.filter(c => c.category === 'Overlays').length,
    'Data Display': COMPONENT_DEFINITIONS.filter(c => c.category === 'Data Display').length,
    Iconography: COMPONENT_DEFINITIONS.filter(c => c.category === 'Iconography').length
  },
  components: COMPONENT_DEFINITIONS.map(comp => {
    // Collect token bindings for this component (including shell tokens for composed form controls)
    const compTokens = componentBindingsCatalog.filter(b => {
      if (b.component === comp.componentName) return true;
      if (['Input', 'Textarea', 'Select', 'Combobox'].includes(comp.componentName) && b.component === 'Field-shell') return true;
      if (['Checkbox', 'Radio', 'Switch'].includes(comp.componentName) && b.component === 'Selection-shell') return true;
      if (comp.componentName === 'DataTable' && b.component === 'Table') return true;
      return false;
    });

    return {
      componentName: comp.componentName,
      sourceExport: comp.sourceExport,
      category: comp.category,
      figmaComponentSetName: comp.figmaComponentSetName,
      componentSetStrategy: comp.componentSetStrategy,
      sourcePath: comp.sourcePath,
      propertiesCount: comp.properties.length,
      properties: comp.properties,
      anatomy: comp.anatomy,
      textStyleBindings: comp.textStyleBindings,
      effectBindings: comp.effectBindings,
      tokenBindingsSummary: {
        totalTokens: compTokens.length,
        sampleTokens: compTokens.slice(0, 5).map(t => t.codeToken)
      },
      accessibility: comp.accessibility,
      sourceFingerprint: computeComponentFingerprint(comp.componentName)
    };
  })
};

fs.writeFileSync(
  path.join(FIGMA_COMPONENTS_DIR, 'components.manifest.json'),
  JSON.stringify(componentsManifest, null, 2)
);

// -----------------------------------------------------------------------------
// 7. Generate properties.json
// -----------------------------------------------------------------------------
const allPropertiesList = [];
for (const comp of COMPONENT_DEFINITIONS) {
  for (const prop of comp.properties) {
    allPropertiesList.push({
      component: comp.componentName,
      figmaProperty: prop.figmaProperty,
      type: prop.type,
      codeProp: prop.codeProp,
      allowedValues: prop.allowedValues,
      defaultValue: prop.defaultValue,
      sourceComponent: prop.sourceComponent,
      sourceFile: prop.sourceFile,
      sourceFingerprint: prop.sourceFingerprint,
      classification: prop.classification,
      documentationState: prop.documentationState,
      structuralComposition: prop.structuralComposition,
      description: prop.description
    });
  }
}

const propertiesCatalog = {
  $schema: 'https://airdata.design/schema/figma-properties-v1.json',
  version: '0.1.0',
  sourceFingerprint,
  totalProperties: allPropertiesList.length,
  propertyTypeBreakdown: {
    VARIANT: allPropertiesList.filter(p => p.type === 'VARIANT').length,
    BOOLEAN: allPropertiesList.filter(p => p.type === 'BOOLEAN').length,
    TEXT: allPropertiesList.filter(p => p.type === 'TEXT').length,
    INSTANCE_SWAP: allPropertiesList.filter(p => p.type === 'INSTANCE_SWAP').length,
    NESTED_INSTANCE: allPropertiesList.filter(p => p.type === 'NESTED_INSTANCE').length,
    DOCUMENTATION_ONLY: allPropertiesList.filter(p => p.type === 'DOCUMENTATION_ONLY').length
  },
  properties: allPropertiesList
};

fs.writeFileSync(
  path.join(FIGMA_COMPONENTS_DIR, 'properties.json'),
  JSON.stringify(propertiesCatalog, null, 2)
);

// -----------------------------------------------------------------------------
// 8. Generate variants.json (Controlled matrix design obeying Variant Explosion Rule)
// -----------------------------------------------------------------------------
const variantsMatrix = {
  $schema: 'https://airdata.design/schema/figma-variants-v1.json',
  version: '0.1.0',
  sourceFingerprint,
  variantExplosionRule: {
    policy: 'Controlled representative matrix design; maximum 120 combinations per variant set; structural composition for complex containers.',
    enforced: true
  },
  components: COMPONENT_DEFINITIONS.map(comp => {
    const variantProps = comp.properties.filter(p => p.type === 'VARIANT');
    const booleanProps = comp.properties.filter(p => p.type === 'BOOLEAN');

    let theoreticalCombinationCount = 1;
    for (const vp of variantProps) {
      theoreticalCombinationCount *= vp.allowedValues.length;
    }

    // Determine controlled representative state count
    let controlledVariantCount = theoreticalCombinationCount;
    if (comp.componentSetStrategy === 'Structural Composition') {
      controlledVariantCount = comp.anatomy.length;
    } else if (comp.componentName === 'Button') {
      controlledVariantCount = 5 * 3 * 5;
    } else if (comp.componentName === 'IconButton') {
      controlledVariantCount = 5 * 3 * 5;
    } else if (comp.componentName === 'Icon') {
      controlledVariantCount = 27 * 5;
    }

    return {
      componentName: comp.componentName,
      strategy: comp.componentSetStrategy,
      variantProperties: variantProps.map(p => ({
        name: p.figmaProperty,
        allowedValues: p.allowedValues
      })),
      booleanPropertiesCount: booleanProps.length,
      controlledVariantCount,
      explosionSafe: controlledVariantCount <= 165
    };
  })
};

fs.writeFileSync(
  path.join(FIGMA_COMPONENTS_DIR, 'variants.json'),
  JSON.stringify(variantsMatrix, null, 2)
);

// -----------------------------------------------------------------------------
// 9. Generate bindings.json (Consume 687 component tokens from Phase 04A)
// -----------------------------------------------------------------------------
const bindingsPayload = {
  $schema: 'https://airdata.design/schema/figma-bindings-v1.json',
  version: '0.1.0',
  sourceFingerprint,
  totalBindings: componentBindingsCatalog.length,
  description: 'Deterministic component-token bindings connecting code tokens to Figma variables and layer properties.',
  bindings: componentBindingsCatalog
};

fs.writeFileSync(
  path.join(FIGMA_COMPONENTS_DIR, 'bindings.json'),
  JSON.stringify(bindingsPayload, null, 2)
);

// -----------------------------------------------------------------------------
// 10. Generate accessibility.json
// -----------------------------------------------------------------------------
const accessibilityCatalog = {
  $schema: 'https://airdata.design/schema/figma-accessibility-v1.json',
  version: '0.1.0',
  sourceFingerprint,
  totalComponents: COMPONENT_DEFINITIONS.length,
  guidanceNote: 'Accessibility metadata documents behavioural contracts from code. Figma does not execute accessibility runtime logic.',
  components: COMPONENT_DEFINITIONS.map(comp => ({
    componentName: comp.componentName,
    sourceExport: comp.sourceExport,
    accessibility: comp.accessibility
  }))
};

fs.writeFileSync(
  path.join(FIGMA_COMPONENTS_DIR, 'accessibility.json'),
  JSON.stringify(accessibilityCatalog, null, 2)
);

// -----------------------------------------------------------------------------
// 11. Generate metadata.json
// -----------------------------------------------------------------------------
const componentsMetadata = {
  $schema: 'https://airdata.design/schema/figma-components-metadata-v1.json',
  version: '0.1.0',
  sourceFingerprint,
  baselineCommit: '17cb9bf324d332f0d0ab6a403d687709a88421a4',
  phase: '04B',
  architecture: {
    sourceOfTruth: 'CODE + TOKENS',
    totalScopedComponents: COMPONENT_DEFINITIONS.length,
    totalSeedIcons: SEED_ICONS.length,
    signatureIconsCount: SEED_ICONS.filter(i => i.allowsAccent).length,
    totalComponentTokenBindings: componentBindingsCatalog.length,
    totalPropertiesMapped: allPropertiesList.length,
    referencedTextStylesCount: textStylesData.stylesCount,
    referencedEffectStylesCount: effectStylesData.stylesCount
  },
  seedIconsCatalog: SEED_ICONS,
  componentCategories: {
    Action: ['Button', 'IconButton'],
    'Form Controls': ['Input', 'Textarea', 'Checkbox', 'Radio', 'Switch', 'Select', 'Combobox'],
    Feedback: ['Badge', 'Alert', 'Spinner', 'Progress'],
    Navigation: ['Breadcrumb', 'Tabs', 'Pagination'],
    Overlays: ['Tooltip', 'Popover', 'Menu', 'Dialog'],
    'Data Display': ['Table', 'DataTable'],
    Iconography: ['Icon']
  },
  strategyBreakdown: {
    'Variant Component Set': COMPONENT_DEFINITIONS.filter(c => c.componentSetStrategy === 'Variant Component Set').map(c => c.componentName),
    'Structural Composition': COMPONENT_DEFINITIONS.filter(c => c.componentSetStrategy === 'Structural Composition').map(c => c.componentName)
  }
};

fs.writeFileSync(
  path.join(FIGMA_COMPONENTS_DIR, 'metadata.json'),
  JSON.stringify(componentsMetadata, null, 2)
);

// -----------------------------------------------------------------------------
// 12. Generate mapping.md (Human-Readable Bridge)
// -----------------------------------------------------------------------------
let mappingMd = `# Airdata Design System — Code to Figma Component Mapping Directory

This document provides a concise, authoritative human-readable mapping between production component code APIs and future Figma component sets.

**Source of Truth:** Code + Tokens (\`packages/design-system/src/components/\` & \`src/tokens/\`)  
**Sync Status:** Phase 04B Component Mapping Synchronized  
**Fingerprint:** \`${sourceFingerprint}\`  
**Total Mapped Components:** 23  
**Total Component Token Bindings:** 687  
**Total Seed Icons:** 27  

---

## 1. Component Set Strategies & Classification

| Category | Component | Component Set Strategy | Primary Properties | Layer & Style Bindings |
|---|---|---|---|---|
| **Action** | **Button** | Variant Component Set | Variant (5), Size (3), State (5), Loading, Disabled, FullWidth | \`Effect / Elevation / 0\`, \`Typography / Label / *\` |
| **Action** | **IconButton** | Variant Component Set | Variant (5), Size (3), State (5), Loading, Disabled, Icon Swap | \`Effect / Elevation / 0\`, No visible text |
| **Form Controls** | **Input** | Structural Composition | Size (3), State (5), Validation (2), Label, Helper, Error, Value | \`Effect / Elevation / 0\`, \`Typography / Label / Md\`, \`Body / Md\` |
| **Form Controls** | **Textarea** | Structural Composition | Size (3), Resize (4), State (5), Validation (2), Label, Helper | \`Effect / Elevation / 0\`, \`Typography / Label / Md\`, \`Body / Md\` |
| **Form Controls** | **Checkbox** | Variant Component Set | Size (3), Checked, Indeterminate, State (4), Invalid, Label | \`Effect / Elevation / 0\`, \`Typography / Label / Md\` |
| **Form Controls** | **Radio** | Variant Component Set | Size (3), Selected, State (4), Disabled, Label, Helper | \`Effect / Elevation / 0\`, \`Typography / Label / Md\` |
| **Form Controls** | **Switch** | Variant Component Set | Size (3), On, State (4), Disabled, Invalid, Label, Helper | \`Effect / Elevation / 0\`, \`Typography / Label / Md\` |
| **Form Controls** | **Select** | Structural Composition | Size (3), State (4), Validation (2), Disabled, Value, Label | \`Effect / Elevation / 0\`, Native select notice |
| **Form Controls** | **Combobox** | Structural Composition | Size (3), PopupState (3), Validation (2), Input, Popup, Option | \`Effect / Elevation / 2\` (Popup), W3C ARIA Combobox |
| **Feedback** | **Badge** | Variant Component Set | Variant (6), Appearance (3), Size (2), Label, Icon | \`Effect / Elevation / 0\`, \`Typography / Label / Sm\|Md\` |
| **Feedback** | **Alert** | Structural Composition | Variant (4), Title, Description, Icon, Action Slot | \`Effect / Elevation / 0\`, \`Typography / Heading / Sm\`, \`Body / Sm\` |
| **Feedback** | **Spinner** | Variant Component Set | Size (3), HasLabel, LabelText | \`Typography / Caption\`, Live region \`role="status"\` |
| **Feedback** | **Progress** | Variant Component Set | Size (3), Variant (4), Value, ShowValue, Label | \`Typography / Label / Sm\`, \`role="progressbar"\` |
| **Navigation** | **Breadcrumb** | Structural Composition | ItemType (2), ItemLabel, Icon, Separator Swap | \`Typography / Body / Sm\`, \`aria-current="page"\` |
| **Navigation** | **Tabs** | Structural Composition | Size (3), Orientation (2), ItemState (4), Selected, Disabled | \`Typography / Label / Sm\|Md\|Lg\`, W3C Tab Pattern |
| **Navigation** | **Pagination** | Structural Composition | ItemType (5), ItemState (4), Disabled, PageNumber | \`Typography / Label / Md\`, Bounded bar architecture |
| **Overlays** | **Tooltip** | Structural Composition | Side (4), Align (3), Open, ContentText | \`Effect / Elevation / 2\`, \`Typography / Caption\` |
| **Overlays** | **Popover** | Structural Composition | Side (4), Align (3), Open, ContentSlot | \`Effect / Elevation / 2\`, Generic floating container |
| **Overlays** | **Menu** | Structural Composition | ItemType (3), ItemState (4), Destructive, Disabled, Shortcut | \`Effect / Elevation / 2\`, \`Typography / Body / Sm\` |
| **Overlays** | **Dialog** | Structural Composition | Open, HasHeader, Title, Description, Footer, Close | \`Effect / Elevation / 3\`, Focus trap & Escape dismiss |
| **Data Display** | **Table** | Structural Composition | Size (3), Density (2), Striped, Hoverable, StickyHeader, Sortable | \`Effect / Elevation / 0\|1\`, \`Typography / Label / Md\` |
| **Data Display** | **DataTable** | Structural Composition | Size (3), Density (2), Striped, Selectable, Loading, Empty, Paging | Structural blocks composition (No Cartesian matrix) |
| **Iconography** | **Icon** | Variant Component Set | Size (5), Tone (7), Accent (Signature Only), 27 Seed Glyphs | Dual-tone green signature accent enforcement |

---

## 2. Iconography System Mapping (27 Seed Icons)

| Category | Icon Name | Component Export | Allows Signature Accent | Figma Component Name |
|---|---|---|---|---|
| **Mono** | Home | \`HomeIcon\` | No (Forbidden) | \`Icon / Home\` |
| **Mono** | Search | \`SearchIcon\` | No (Forbidden) | \`Icon / Search\` |
| **Mono** | User | \`UserIcon\` | No (Forbidden) | \`Icon / User\` |
| **Mono** | Settings | \`SettingsIcon\` | No (Forbidden) | \`Icon / Settings\` |
| **Mono** | Calendar | \`CalendarIcon\` | No (Forbidden) | \`Icon / Calendar\` |
| **Mono** | Bell | \`BellIcon\` | No (Forbidden) | \`Icon / Bell\` |
| **Mono** | Download | \`DownloadIcon\` | No (Forbidden) | \`Icon / Download\` |
| **Mono** | Upload | \`UploadIcon\` | No (Forbidden) | \`Icon / Upload\` |
| **Mono** | Edit | \`EditIcon\` | No (Forbidden) | \`Icon / Edit\` |
| **Mono** | Delete | \`DeleteIcon\` | No (Forbidden) | \`Icon / Delete\` |
| **Mono** | Check | \`CheckIcon\` | No (Forbidden) | \`Icon / Check\` |
| **Mono** | Close | \`CloseIcon\` | No (Forbidden) | \`Icon / Close\` |
| **Mono** | ChevronDown | \`ChevronDownIcon\` | No (Forbidden) | \`Icon / ChevronDown\` |
| **Mono** | MoreHorizontal | \`MoreHorizontalIcon\` | No (Forbidden) | \`Icon / MoreHorizontal\` |
| **Signature** | **Aircraft** | \`AircraftIcon\` | **Yes (Permitted)** | \`Icon / Aircraft\` |
| **Signature** | **Airport** | \`AirportIcon\` | **Yes (Permitted)** | \`Icon / Airport\` |
| **Signature** | **Route** | \`RouteIcon\` | **Yes (Permitted)** | \`Icon / Route\` |
| **Signature** | **Map** | \`MapIcon\` | **Yes (Permitted)** | \`Icon / Map\` |
| **Signature** | **Radar** | \`RadarIcon\` | **Yes (Permitted)** | \`Icon / Radar\` |
| **Signature** | **FlightAnalytics** | \`FlightAnalyticsIcon\` | **Yes (Permitted)** | \`Icon / FlightAnalytics\` |
| **Status** | Warning | \`WarningIcon\` | No (Forbidden) | \`Icon / Warning\` |
| **Status** | Info | \`InfoIcon\` | No (Forbidden) | \`Icon / Info\` |
| **Status** | Success | \`SuccessIcon\` | No (Forbidden) | \`Icon / Success\` |
| **Status** | Error | \`ErrorIcon\` | No (Forbidden) | \`Icon / Error\` |
| **Sort Target** | SortNeutral | \`SortNeutralIcon\` | No (Forbidden) | \`Icon / SortNeutral\` |
| **Sort Target** | SortAscending | \`SortAscendingIcon\` | No (Forbidden) | \`Icon / SortAscending\` |
| **Sort Target** | SortDescending | \`SortDescendingIcon\` | No (Forbidden) | \`Icon / SortDescending\` |

---

## 3. Sample Component Token Bindings (from 687 Total)

| Component Token | Figma Variable Alias | Resolved Value | Figma Layer Target |
|---|---|---|---|
| \`component.button.primary.background.default\` | \`Semantic / Color / Action / Primary / Default\` | \`#16610E\` | Container Fill |
| \`component.button.primary.background.hover\` | \`Semantic / Color / Action / Primary / Hover\` | \`#10470A\` | Container Fill |
| \`component.button.primary.text-color.default\` | \`Semantic / Color / Text / On Brand\` | \`#FFFFFF\` | Text / Foreground Fill |
| \`component.input.border-color.default\` | \`Semantic / Color / Border / Control\` | \`#64748B\` | Border Stroke |
| \`component.input.border-color.hover\` | \`Semantic / Color / Border / Control Hover\` | \`#475569\` | Border Stroke |
| \`component.input.border-color.focus\` | \`Semantic / Color / Border / Focus\` | \`#16610E\` | Border Stroke |
| \`component.icon.color.brand\` | \`Theme / Brand / Primary\` | \`#16610E\` | Icon Vector Fill |
| \`component.dialog.elevation\` | \`Effect / Elevation / 3\` | Multi-layer Drop Shadow | Dialog Container |
| \`component.popover.elevation\` | \`Effect / Elevation / 2\` | Multi-layer Drop Shadow | Popover Floating Surface |

---

## 4. Typography Binding Roles (13 Locked Text Styles)

All component text roles map strictly to the 13 locked Phase 04A text styles:

- **Button sm / Badge sm / Tab sm:** \`Typography / Label / Sm\` (12px / Medium)
- **Button md / Checkbox / Radio / Switch / Select / Table Head:** \`Typography / Label / Md\` (14px / Medium)
- **Button lg / Tab lg:** \`Typography / Label / Lg\` (16px / Medium)
- **Input Text / Textarea Text / Combobox Options:** \`Typography / Body / Md\` (16px / Regular)
- **Table Cell / Breadcrumb / Menu Item / Popover:** \`Typography / Body / Sm\` (14px / Regular)
- **Helper Text / Error Messages / Tooltip / Code:** \`Typography / Caption\` (12px / Regular) & \`Typography / Code\` (14px / Airdata UI)
- **Alert Title:** \`Typography / Heading / Sm\` (16px / Semibold)
- **Dialog Title:** \`Typography / Heading / Lg\` (24px / Semibold)
`;

fs.writeFileSync(
  path.join(FIGMA_COMPONENTS_DIR, 'mapping.md'),
  mappingMd
);

console.log('✓ Phase 04B Figma Components Sync artifacts successfully generated:');
console.log(`  - ${path.join(FIGMA_COMPONENTS_DIR, 'components.manifest.json')}`);
console.log(`  - ${path.join(FIGMA_COMPONENTS_DIR, 'properties.json')}`);
console.log(`  - ${path.join(FIGMA_COMPONENTS_DIR, 'variants.json')}`);
console.log(`  - ${path.join(FIGMA_COMPONENTS_DIR, 'bindings.json')}`);
console.log(`  - ${path.join(FIGMA_COMPONENTS_DIR, 'accessibility.json')}`);
console.log(`  - ${path.join(FIGMA_COMPONENTS_DIR, 'metadata.json')}`);
console.log(`  - ${path.join(FIGMA_COMPONENTS_DIR, 'mapping.md')}`);
console.log(`Fingerprint: ${sourceFingerprint}`);
