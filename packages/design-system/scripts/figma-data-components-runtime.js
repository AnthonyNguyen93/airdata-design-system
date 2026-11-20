/**
 * @file figma-data-components-runtime.js
 * @description Phase 06B.2C Data Components runtime: Table / Cell (42), Table / Row (16),
 * Table (12), DataTable (24), and Visual QA Board.
 *
 * Source-grounded in Airdata Design System Phase 06B.2C Implementation Contract:
 * - Table / Cell: 42 variants (24 head + 18 data) with bottom-only borders & transparent fills.
 * - Table / Row: 16 variants (4 backgrounds x 2 disabled x 2 densities) with dual-styling & zero row strokes.
 * - Table: 12 variants (Size sm/md/lg x Density comfortable/compact x Striped false/true).
 * - DataTable: 24 variants (State populated/loading/empty x Selectable false/true x Pagination false/true x Density comfortable/compact).
 *   Mutually exclusive State variant matching React's ternary evaluation (loading takes precedence over empty).
 * - Selection: Indeterminate header, selected, unselected, and non-selectable rows retaining checked state by ID.
 * - Skeletons: Height 16px, Neutral 200 (#E2E8F0), 4px radius, widths 90%/75%/45%, checkbox skeleton 16x16px (2px radius).
 * - Empty State: Text-only "No data available.", padding-block 32px (85px height), color #475569.
 * - Pagination Footer: Width 100% (layoutAlign = STRETCH), 9 atomic pagination items.
 * - In-place reconciliation: Preserves ComponentNode IDs and descendant layer IDs across reruns.
 * - Unmanaged subtree protection: Aborts cleanup if unmanaged user nodes are detected.
 */

// =========================================================================
// SECTION LAYOUT METRICS & TUPLE MATRICES
// =========================================================================

const DATA_COMPONENTS_SECTION_LAYOUT = {
  sectionName: 'Airdata Design System / Data Components',
  sectionSourceId: 'airdata-data-components-section',
  paddingX: 60,
  paddingY: 80,
  sets: {
    TableCell: {
      name: 'Table / Cell',
      x: 60,
      y: 80,
      width: 1280,
      height: 640
    },
    TableRow: {
      name: 'Table / Row',
      x: 1400,
      y: 80,
      width: 1560,
      height: 640
    },
    Table: {
      name: 'Table',
      x: 60,
      y: 780,
      width: 2900,
      height: 700
    },
    DataTable: {
      name: 'DataTable',
      x: 60,
      y: 1540,
      width: 2900,
      height: 1800
    },
    VisualQABoard: {
      name: 'Table & DataTable Visual QA Board',
      x: 60,
      y: 3400,
      width: 2900,
      height: 1600
    }
  },
  minWidth: 3040,
  minHeight: 5100
};

// 42 Cell variant tuples (24 head + 18 data)
const CELL_VARIANTS_TUPLES = [
  // 24 Head Cell Tuples
  { Type: 'head', Size: 'none', Density: 'comfortable', Align: 'left',   Sortable: 'false', SortDirection: 'none' },
  { Type: 'head', Size: 'none', Density: 'comfortable', Align: 'center', Sortable: 'false', SortDirection: 'none' },
  { Type: 'head', Size: 'none', Density: 'comfortable', Align: 'right',  Sortable: 'false', SortDirection: 'none' },
  { Type: 'head', Size: 'none', Density: 'compact',     Align: 'left',   Sortable: 'false', SortDirection: 'none' },
  { Type: 'head', Size: 'none', Density: 'compact',     Align: 'center', Sortable: 'false', SortDirection: 'none' },
  { Type: 'head', Size: 'none', Density: 'compact',     Align: 'right',  Sortable: 'false', SortDirection: 'none' },
  { Type: 'head', Size: 'none', Density: 'comfortable', Align: 'left',   Sortable: 'true',  SortDirection: 'none' },
  { Type: 'head', Size: 'none', Density: 'comfortable', Align: 'left',   Sortable: 'true',  SortDirection: 'asc' },
  { Type: 'head', Size: 'none', Density: 'comfortable', Align: 'left',   Sortable: 'true',  SortDirection: 'desc' },
  { Type: 'head', Size: 'none', Density: 'comfortable', Align: 'center', Sortable: 'true',  SortDirection: 'none' },
  { Type: 'head', Size: 'none', Density: 'comfortable', Align: 'center', Sortable: 'true',  SortDirection: 'asc' },
  { Type: 'head', Size: 'none', Density: 'comfortable', Align: 'center', Sortable: 'true',  SortDirection: 'desc' },
  { Type: 'head', Size: 'none', Density: 'comfortable', Align: 'right',  Sortable: 'true',  SortDirection: 'none' },
  { Type: 'head', Size: 'none', Density: 'comfortable', Align: 'right',  Sortable: 'true',  SortDirection: 'asc' },
  { Type: 'head', Size: 'none', Density: 'comfortable', Align: 'right',  Sortable: 'true',  SortDirection: 'desc' },
  { Type: 'head', Size: 'none', Density: 'compact',     Align: 'left',   Sortable: 'true',  SortDirection: 'none' },
  { Type: 'head', Size: 'none', Density: 'compact',     Align: 'left',   Sortable: 'true',  SortDirection: 'asc' },
  { Type: 'head', Size: 'none', Density: 'compact',     Align: 'left',   Sortable: 'true',  SortDirection: 'desc' },
  { Type: 'head', Size: 'none', Density: 'compact',     Align: 'center', Sortable: 'true',  SortDirection: 'none' },
  { Type: 'head', Size: 'none', Density: 'compact',     Align: 'center', Sortable: 'true',  SortDirection: 'asc' },
  { Type: 'head', Size: 'none', Density: 'compact',     Align: 'center', Sortable: 'true',  SortDirection: 'desc' },
  { Type: 'head', Size: 'none', Density: 'compact',     Align: 'right',  Sortable: 'true',  SortDirection: 'none' },
  { Type: 'head', Size: 'none', Density: 'compact',     Align: 'right',  Sortable: 'true',  SortDirection: 'asc' },
  { Type: 'head', Size: 'none', Density: 'compact',     Align: 'right',  Sortable: 'true',  SortDirection: 'desc' },

  // 18 Data Cell Tuples
  { Type: 'data', Size: 'sm',   Density: 'comfortable', Align: 'left',   Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'sm',   Density: 'comfortable', Align: 'center', Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'sm',   Density: 'comfortable', Align: 'right',  Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'sm',   Density: 'compact',     Align: 'left',   Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'sm',   Density: 'compact',     Align: 'center', Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'sm',   Density: 'compact',     Align: 'right',  Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'md',   Density: 'comfortable', Align: 'left',   Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'md',   Density: 'comfortable', Align: 'center', Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'md',   Density: 'comfortable', Align: 'right',  Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'md',   Density: 'compact',     Align: 'left',   Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'md',   Density: 'compact',     Align: 'center', Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'md',   Density: 'compact',     Align: 'right',  Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'lg',   Density: 'comfortable', Align: 'left',   Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'lg',   Density: 'comfortable', Align: 'center', Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'lg',   Density: 'comfortable', Align: 'right',  Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'lg',   Density: 'compact',     Align: 'left',   Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'lg',   Density: 'compact',     Align: 'center', Sortable: 'none',  SortDirection: 'none' },
  { Type: 'data', Size: 'lg',   Density: 'compact',     Align: 'right',  Sortable: 'none',  SortDirection: 'none' }
];

// 16 Row variant tuples (4 backgrounds x 2 disabled x 2 densities)
const ROW_VARIANTS_TUPLES = [
  { Background: 'default',  Disabled: 'false', Density: 'comfortable' },
  { Background: 'default',  Disabled: 'true',  Density: 'comfortable' },
  { Background: 'striped',  Disabled: 'false', Density: 'comfortable' },
  { Background: 'striped',  Disabled: 'true',  Density: 'comfortable' },
  { Background: 'hover',    Disabled: 'false', Density: 'comfortable' },
  { Background: 'hover',    Disabled: 'true',  Density: 'comfortable' },
  { Background: 'selected', Disabled: 'false', Density: 'comfortable' },
  { Background: 'selected', Disabled: 'true',  Density: 'comfortable' },
  { Background: 'default',  Disabled: 'false', Density: 'compact' },
  { Background: 'default',  Disabled: 'true',  Density: 'compact' },
  { Background: 'striped',  Disabled: 'false', Density: 'compact' },
  { Background: 'striped',  Disabled: 'true',  Density: 'compact' },
  { Background: 'hover',    Disabled: 'false', Density: 'compact' },
  { Background: 'hover',    Disabled: 'true',  Density: 'compact' },
  { Background: 'selected', Disabled: 'false', Density: 'compact' },
  { Background: 'selected', Disabled: 'true',  Density: 'compact' }
];

// 12 Table variant tuples (3 sizes x 2 densities x 2 striped)
const TABLE_VARIANTS_TUPLES = [
  { Size: 'sm', Density: 'comfortable', Striped: 'false' },
  { Size: 'sm', Density: 'comfortable', Striped: 'true' },
  { Size: 'sm', Density: 'compact',     Striped: 'false' },
  { Size: 'sm', Density: 'compact',     Striped: 'true' },
  { Size: 'md', Density: 'comfortable', Striped: 'false' },
  { Size: 'md', Density: 'comfortable', Striped: 'true' },
  { Size: 'md', Density: 'compact',     Striped: 'false' },
  { Size: 'md', Density: 'compact',     Striped: 'true' },
  { Size: 'lg', Density: 'comfortable', Striped: 'false' },
  { Size: 'lg', Density: 'comfortable', Striped: 'true' },
  { Size: 'lg', Density: 'compact',     Striped: 'false' },
  { Size: 'lg', Density: 'compact',     Striped: 'true' }
];

// 24 DataTable variant tuples (3 states x 2 selectable x 2 pagination x 2 densities)
const DATA_TABLE_VARIANTS_TUPLES = [];
const DT_STATES = ['populated', 'loading', 'empty'];
const DT_SELECTABLE = ['false', 'true'];
const DT_PAGINATION = ['false', 'true'];
const DT_DENSITIES = ['comfortable', 'compact'];

for (const state of DT_STATES) {
  for (const sel of DT_SELECTABLE) {
    for (const pag of DT_PAGINATION) {
      for (const den of DT_DENSITIES) {
        DATA_TABLE_VARIANTS_TUPLES.push({
          State: state,
          Selectable: sel,
          Pagination: pag,
          Density: den
        });
      }
    }
  }
}

// Source Sort Indicator SVGs (TableHead.tsx lines 11-55: 14x14 rendered, 0 0 16 16 viewBox)
const SORT_SVGS = {
  none: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8 2.5l3 3.5H5l3-3.5zm0 11l-3-3.5h6l-3 3.5z" fill="#94A3B8"/></svg>',
  asc: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8 4l4 5H4l4-5z" fill="#0F766E"/></svg>',
  desc: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8 12L4 7h8l-4 5z" fill="#0F766E"/></svg>'
};

const DATA_COMPONENT_EXPECTED_SOURCE_IDS = {
  'Table / Cell': 'airdata-table-cell-set',
  'Table / Row': 'airdata-table-row-set',
  'Table': 'airdata-table-set',
  'DataTable': 'airdata-data-table-set'
};

function formatVariantTupleName(tuple) {
  return Object.entries(tuple).map(([k, v]) => `${k}=${v}`).join(', ');
}

function bindFillColor(node, variable, defaultRgb) {
  if (!node) return;
  const paint = {
    type: 'SOLID',
    color: defaultRgb || { r: 0, g: 0, b: 0 }
  };
  if (variable && typeof figma.variables.setBoundVariableForPaint === 'function') {
    node.fills = [figma.variables.setBoundVariableForPaint(paint, 'color', variable)];
  } else {
    node.fills = [paint];
  }
}

function bindStrokeColor(node, variable, defaultRgb) {
  if (!node) return;
  const paint = {
    type: 'SOLID',
    color: defaultRgb || { r: 0, g: 0, b: 0 }
  };
  if (variable && typeof figma.variables.setBoundVariableForPaint === 'function') {
    node.strokes = [figma.variables.setBoundVariableForPaint(paint, 'color', variable)];
  } else {
    node.strokes = [paint];
  }
}

/**
 * Finds all Data Component Sets across the active page.
 * STRICT: Only returns component sets owned by this plugin with expected phase source IDs.
 * Never adopts scratch helpers or unmanaged user nodes automatically.
 */
function findDataComponentSets(rootPage) {
  const setMap = new Map();
  const canvasNodes = collectCanvasNodes(rootPage, 4);

  for (let i = 0; i < canvasNodes.length; i++) {
    const item = canvasNodes[i];
    const node = item.node;

    if (node.type !== 'COMPONENT_SET') continue;
    const expectedId = DATA_COMPONENT_EXPECTED_SOURCE_IDS[node.name];
    if (!expectedId) continue;

    const managed = isAirdataManaged(node);
    const sourceId = typeof node.getPluginData === 'function' ? node.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) : '';

    if (!managed || sourceId !== expectedId) {
      continue;
    }

    const kind = typeof node.getPluginData === 'function' ? node.getPluginData(PLUGIN_DATA_KEYS.KIND) : '';
    const variantsCount = node.children ? node.children.length : 0;

    if (!setMap.has(node.name)) {
      setMap.set(node.name, {
        node: node,
        name: node.name,
        parentHierarchy: item.parentHierarchy,
        parentNode: item.parentNode,
        isManaged: managed,
        kind: kind || 'componentSet',
        sourceId: sourceId,
        variantsCount: variantsCount
      });
    }
  }

  return setMap;
}

/**
 * Safely removes empty duplicate Data Components sections outside the active one.
 */
function cleanupDataComponentsOrphans(rootPage, currentSection) {
  const sections = (rootPage.children || []).filter(function(c) {
    return (c.type === 'SECTION' || c.type === 'FRAME') &&
      c !== currentSection &&
      isAirdataManaged(c) &&
      typeof c.getPluginData === 'function' &&
      c.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === DATA_COMPONENTS_SECTION_LAYOUT.sectionSourceId;
  });

  for (let i = 0; i < sections.length; i++) {
    const s = sections[i];
    if (!s.children || s.children.length === 0) {
      try { s.remove(); } catch (e) {}
    }
  }
}

/**
 * Reconciles the Data Components section hierarchy and dynamic placement.
 */
async function reconcileDataComponentsSectionHierarchy(optionalPage) {
  checkEnvironment();
  const targetPage = optionalPage || figma.currentPage;

  const allSections = (targetPage.children || []).filter(function(c) {
    return (c.type === 'SECTION' || c.type === 'FRAME') &&
      isAirdataManaged(c) &&
      typeof c.getPluginData === 'function' &&
      c.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === DATA_COMPONENTS_SECTION_LAYOUT.sectionSourceId;
  });

  let dataSection = allSections.length > 0 ? allSections[0] : null;

  if (allSections.length > 1) {
    for (let i = 1; i < allSections.length; i++) {
      const extra = allSections[i];
      if (!extra.children || extra.children.length === 0) {
        try { extra.remove(); } catch (e) {}
      }
    }
  }

  const dataSetMap = findDataComponentSets(targetPage);
  const foundSets = [];
  const setNames = ['Table / Cell', 'Table / Row', 'Table', 'DataTable'];
  for (let i = 0; i < setNames.length; i++) {
    const entry = dataSetMap.get(setNames[i]);
    if (entry && entry.node && entry.node.type === 'COMPONENT_SET') {
      foundSets.push(entry.node);
    }
  }

  const occupied = getOccupiedCanvasBounds(targetPage, [dataSection].concat(foundSets));
  const dynamicY = occupied.hasNodes ? Math.max(occupied.maxY + 120, 5200) : 5200;

  if (!dataSection) {
    if (typeof figma.createSection === 'function') {
      try {
        dataSection = figma.createSection();
      } catch (e) {
        dataSection = figma.createFrame();
      }
    } else {
      dataSection = figma.createFrame();
    }
    targetPage.appendChild(dataSection);
  } else if (dataSection.parent !== targetPage) {
    targetPage.appendChild(dataSection);
  }

  dataSection.name = DATA_COMPONENTS_SECTION_LAYOUT.sectionName;
  dataSection.x = 0;
  if (dataSection.y < dynamicY - 40) {
    dataSection.y = dynamicY;
  }
  setAirdataOwnership(dataSection, DATA_COMPONENTS_SECTION_LAYOUT.sectionSourceId, DATA_COMPONENTS_SECTION_LAYOUT.sectionName, 'section');

  cleanupDataComponentsOrphans(targetPage, dataSection);

  let reparentedCount = 0;
  let repositionedCount = 0;

  for (let i = 0; i < foundSets.length; i++) {
    const s = foundSets[i];
    let key = 'TableCell';
    if (s.name === 'Table / Row') key = 'TableRow';
    else if (s.name === 'Table') key = 'Table';
    else if (s.name === 'DataTable') key = 'DataTable';

    const layout = DATA_COMPONENTS_SECTION_LAYOUT.sets[key];
    if (!layout) continue;

    if (s.parent !== dataSection) {
      dataSection.appendChild(s);
      reparentedCount++;
    }

    s.x = layout.x;
    s.y = layout.y;
    if (typeof s.resize === 'function') {
      s.resize(layout.width, layout.height);
    }
    repositionedCount++;
  }

  let maxChildX = 0;
  let maxChildY = 0;
  if (dataSection.children) {
    for (let i = 0; i < dataSection.children.length; i++) {
      const ch = dataSection.children[i];
      maxChildX = Math.max(maxChildX, (ch.x || 0) + (ch.width || 0));
      maxChildY = Math.max(maxChildY, (ch.y || 0) + (ch.height || 0));
    }
  }

  const finalW = Math.max(DATA_COMPONENTS_SECTION_LAYOUT.minWidth, maxChildX + 60);
  const finalH = Math.max(DATA_COMPONENTS_SECTION_LAYOUT.minHeight, maxChildY + 60);
  if (typeof dataSection.resizeWithoutConstraints === 'function') {
    dataSection.resizeWithoutConstraints(finalW, finalH);
  } else if (typeof dataSection.resize === 'function') {
    dataSection.resize(finalW, finalH);
  }

  return {
    success: true,
    section: dataSection,
    reparentedCount: reparentedCount,
    repositionedCount: repositionedCount,
    sectionBounds: { x: dataSection.x, y: dataSection.y, width: finalW, height: finalH }
  };
}

function setAirdataOwnershipSubtree(node, sourceId, figmaName, kind, phase) {
  if (!node) return;
  setAirdataOwnership(node, sourceId, figmaName, kind, phase);
  if (node.children) {
    for (const child of node.children) {
      setAirdataOwnershipSubtree(child, sourceId, child.name || figmaName, kind, phase);
    }
  }
}

/**
 * Conflict guard: Recursively checks whether a subtree contains any unmanaged user nodes.
 */
function findUnmanagedDataDescendant(node) {
  if (!node) return null;
  if (!isAirdataManaged(node)) {
    return node;
  }
  if (node.type === 'INSTANCE') {
    return null;
  }
  if (node.children) {
    for (const child of node.children) {
      const unmanaged = findUnmanagedDataDescendant(child);
      if (unmanaged) return unmanaged;
    }
  }
  return null;
}

/**
 * Resolves or adds a TEXT component property safely.
 */
function resolveOrAddTextProperty(componentSet, baseName, defaultValue) {
  if (!componentSet || typeof componentSet.addComponentProperty !== 'function') {
    return baseName;
  }
  const existingDefs = componentSet.componentPropertyDefinitions || {};
  for (const key of Object.keys(existingDefs)) {
    const def = existingDefs[key];
    const strippedName = key.includes('#') ? key.split('#')[0] : key;
    if (strippedName === baseName && def.type === 'TEXT') {
      return key;
    }
  }
  return componentSet.addComponentProperty(baseName, 'TEXT', defaultValue);
}

/**
 * Resolves or adds a BOOLEAN component property safely.
 */
function resolveOrAddBooleanProperty(componentSet, baseName, defaultValue) {
  if (!componentSet || typeof componentSet.addComponentProperty !== 'function') {
    return baseName;
  }
  const existingDefs = componentSet.componentPropertyDefinitions || {};
  for (const key of Object.keys(existingDefs)) {
    const def = existingDefs[key];
    const strippedName = key.includes('#') ? key.split('#')[0] : key;
    if (strippedName === baseName && def.type === 'BOOLEAN') {
      return key;
    }
  }
  return componentSet.addComponentProperty(baseName, 'BOOLEAN', defaultValue);
}

/**
 * Resolves the exact scoped component property key on an instance matching baseName.
 */
function resolveInstancePropertyKey(instance, baseName) {
  if (!instance) return null;
  if (instance.componentProperties) {
    for (const key of Object.keys(instance.componentProperties)) {
      const stripped = key.includes('#') ? key.split('#')[0] : key;
      if (stripped === baseName) {
        return key;
      }
    }
  }
  const main = instance.mainComponent;
  if (main && main.parent && main.parent.componentPropertyDefinitions) {
    const defs = main.parent.componentPropertyDefinitions;
    for (const key of Object.keys(defs)) {
      const stripped = key.includes('#') ? key.split('#')[0] : key;
      if (stripped === baseName) {
        return key;
      }
    }
  }
  if (main && main.componentPropertyDefinitions) {
    const defs = main.componentPropertyDefinitions;
    for (const key of Object.keys(defs)) {
      const stripped = key.includes('#') ? key.split('#')[0] : key;
      if (stripped === baseName) {
        return key;
      }
    }
  }
  return baseName;
}

/**
 * Applies a text property to an instance using the exact scoped property key without empty catch blocks.
 */
function applyInstanceTextProperty(instance, baseName, value) {
  if (!instance) return;
  const propKey = resolveInstancePropertyKey(instance, baseName) || baseName;
  if (typeof instance.setProperties === 'function') {
    instance.setProperties({ [propKey]: value });
  } else {
    const txt = instance.findOne ? instance.findOne(n => n.name === 'Cell Text') : null;
    if (txt) {
      txt.characters = value;
    }
  }
}

/**
 * Configures Checkbox instance properties using resolved scoped keys.
 */
function configureCheckboxInstance(instance, { checked = false, indeterminate = false, hasLabel = false }) {
  if (!instance) return;
  if (typeof instance.setProperties === 'function') {
    const props = {};
    const checkedKey = resolveInstancePropertyKey(instance, 'Checked');
    if (checkedKey) props[checkedKey] = checked;
    const indetKey = resolveInstancePropertyKey(instance, 'Indeterminate');
    if (indetKey) props[indetKey] = indeterminate;
    const labelKey = resolveInstancePropertyKey(instance, 'HasLabel');
    if (labelKey) props[labelKey] = hasLabel;

    if (Object.keys(props).length > 0) {
      instance.setProperties(props);
    }
  }
}

// =========================================================================
// 1. TABLE / CELL COMPONENT SET (42 VARIANTS)
// =========================================================================

async function buildOrReconcileCellSet(section, varMap) {
  const textPrimaryVar = varMap.get('Semantic / Color / Text / Primary');
  const textSecondaryVar = varMap.get('Semantic / Color / Text / Secondary');
  const textTertiaryVar = varMap.get('Semantic / Color / Text / Tertiary');
  const brandPrimaryVar = varMap.get('Brand / Primary');
  const borderDefaultVar = varMap.get('Semantic / Color / Border / Default');
  const borderSubtleVar = varMap.get('Semantic / Color / Border / Subtle');

  let existingCellSet = null;
  for (const child of (section.children || [])) {
    if (child.type === 'COMPONENT_SET' &&
        isAirdataManaged(child) &&
        safeGetPluginData(child, PLUGIN_DATA_KEYS.SOURCE_ID) === 'airdata-table-cell-set') {
      existingCellSet = child;
      break;
    }
  }

  if (existingCellSet) {
    const unmanaged = findUnmanagedDataDescendant(existingCellSet);
    if (unmanaged) {
      throw new Error(`Conflict detected: Table / Cell component set contains an unmanaged user node ("${unmanaged.name}"). Aborting to prevent data loss.`);
    }
  }

  async function populateCellVariant(comp, tuple, idx) {
    for (const child of (comp.children || [])) {
      const unmanaged = findUnmanagedDataDescendant(child);
      if (unmanaged) {
        throw new Error(`Conflict detected: Cell variant "${comp.name}" contains an unmanaged user node ("${unmanaged.name}"). Aborting to prevent data loss.`);
      }
    }

    comp.name = formatVariantTupleName(tuple);
    setAirdataOwnership(comp, 'airdata-table-cell-' + idx, comp.name, 'variant');
    comp.setPluginData('cell-variant-index', String(idx));
    comp.layoutMode = 'HORIZONTAL';
    comp.counterAxisAlignItems = 'CENTER';
    comp.itemSpacing = 6;
    comp.fills = []; // 100% transparent fills so row backgrounds render cleanly!

    if (tuple.Density === 'compact') {
      comp.paddingLeft = 12;
      comp.paddingRight = 12;
      comp.paddingTop = 8;
      comp.paddingBottom = 8;
      comp.resize(180, 34);
    } else {
      comp.paddingLeft = 16;
      comp.paddingRight = 16;
      comp.paddingTop = 12;
      comp.paddingBottom = 12;
      comp.resize(180, 44);
    }

    if (tuple.Align === 'center') {
      comp.primaryAxisAlignItems = 'CENTER';
    } else if (tuple.Align === 'right') {
      comp.primaryAxisAlignItems = 'MAX';
    } else {
      comp.primaryAxisAlignItems = 'MIN';
    }

    // Bottom-only border per Table.css
    if (tuple.Type === 'head') {
      bindStrokeColor(comp, borderDefaultVar, { r: 0.89, g: 0.91, b: 0.93 });
    } else {
      bindStrokeColor(comp, borderSubtleVar, { r: 0.94, g: 0.95, b: 0.96 });
    }
    comp.strokeWeight = 1;
    comp.strokeTopWeight = 0;
    comp.strokeRightWeight = 0;
    comp.strokeBottomWeight = 1;
    comp.strokeLeftWeight = 0;

    // In-place reconciliation: preserve existing "Cell Text" node and ID
    let isNewText = false;
    let textNode = comp.children.find(c => c.name === 'Cell Text' || (typeof c.getPluginData === 'function' && c.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === 'cell-text'));
    if (!textNode) {
      textNode = figma.createText();
      textNode.name = 'Cell Text';
      setAirdataOwnership(textNode, 'cell-text', 'Cell Text', 'text');
      isNewText = true;
      comp.appendChild(textNode);
    }

    if (tuple.Type === 'head') {
      textNode.fontName = { family: 'Airdata UI', style: 'SemiBold' };
      textNode.fontSize = 12;
      textNode.lineHeight = { value: 18, unit: 'PIXELS' };
      if (isNewText || !textNode.characters) {
        textNode.characters = 'Header';
      }
      bindFillColor(textNode, textSecondaryVar, { r: 0.28, g: 0.33, b: 0.41 });
    } else {
      textNode.fontName = { family: 'Airdata UI', style: 'Regular' };
      if (tuple.Size === 'sm') {
        textNode.fontSize = 12;
        textNode.lineHeight = { value: 18, unit: 'PIXELS' };
      } else if (tuple.Size === 'lg') {
        textNode.fontSize = 16;
        textNode.lineHeight = { value: 24, unit: 'PIXELS' };
      } else {
        textNode.fontSize = 14;
        textNode.lineHeight = { value: 21, unit: 'PIXELS' };
      }
      if (isNewText || !textNode.characters) {
        textNode.characters = 'Cell text';
      }
      bindFillColor(textNode, textPrimaryVar, { r: 0.06, g: 0.09, b: 0.16 });
    }

    // In-place reconciliation: preserve existing "Sort Indicator" node and ID
    const shouldHaveSort = tuple.Type === 'head' && tuple.Sortable === 'true';
    let sortNode = comp.children.find(c => c.name === 'Sort Indicator' || (typeof c.getPluginData === 'function' && c.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === 'sort-svg'));

    if (shouldHaveSort) {
      const currentDir = sortNode && typeof sortNode.getPluginData === 'function' ? sortNode.getPluginData('sort-direction') : null;
      if (sortNode && currentDir !== tuple.SortDirection) {
        sortNode.remove();
        sortNode = null;
      }
      if (!sortNode) {
        if (typeof figma.createNodeFromSvg === 'function') {
          const svgStr = SORT_SVGS[tuple.SortDirection] || SORT_SVGS.none;
          sortNode = figma.createNodeFromSvg(svgStr);
          sortNode.name = 'Sort Indicator';
          if (typeof sortNode.setPluginData === 'function') {
            sortNode.setPluginData('sort-direction', tuple.SortDirection);
          }
          setAirdataOwnershipSubtree(sortNode, 'sort-svg', 'Sort Indicator', 'vector');
          sortNode.resize(14, 14);
          comp.appendChild(sortNode);
        }
      }
      if (sortNode) {
        const sortVar = tuple.SortDirection === 'none' ? textTertiaryVar : brandPrimaryVar;
        for (const ch of (sortNode.children || [])) {
          bindFillColor(ch, sortVar, tuple.SortDirection === 'none' ? { r: 0.58, g: 0.64, b: 0.72 } : { r: 0.06, g: 0.46, b: 0.43 });
        }
      }
    } else if (sortNode) {
      sortNode.remove();
      sortNode = null;
    }

    // Ensure strict child order: textNode first, sortNode second
    if (comp.children[0] !== textNode && typeof comp.insertChild === 'function') {
      comp.insertChild(0, textNode);
    }
    if (sortNode && comp.children[comp.children.length - 1] !== sortNode && typeof comp.appendChild === 'function') {
      comp.appendChild(sortNode);
    }

    for (const ch of comp.children.slice()) {
      if (ch !== textNode && ch !== sortNode) {
        ch.remove();
      }
    }
  }

  let cellSet = existingCellSet;

  if (cellSet) {
    for (let i = 0; i < CELL_VARIANTS_TUPLES.length; i++) {
      const tuple = CELL_VARIANTS_TUPLES[i];
      let variantComp = cellSet.children.find(c => c.getPluginData('cell-variant-index') === String(i) || c.name === formatVariantTupleName(tuple));
      if (!variantComp) {
        variantComp = figma.createComponent();
        cellSet.appendChild(variantComp);
      }
      await populateCellVariant(variantComp, tuple, i);
      const col = i % 6;
      const row = Math.floor(i / 6);
      variantComp.x = 40 + col * 200;
      variantComp.y = 40 + row * 80;
    }
  } else {
    const variants = [];
    for (let i = 0; i < CELL_VARIANTS_TUPLES.length; i++) {
      const tuple = CELL_VARIANTS_TUPLES[i];
      const comp = figma.createComponent();
      await populateCellVariant(comp, tuple, i);
      const col = i % 6;
      const row = Math.floor(i / 6);
      comp.x = 40 + col * 200;
      comp.y = 40 + row * 80;
      variants.push(comp);
    }
    cellSet = figma.combineAsVariants(variants, section);
    cellSet.name = 'Table / Cell';
    setAirdataOwnership(cellSet, 'airdata-table-cell-set', 'Table / Cell', 'componentSet');
  }

  cellSet.x = DATA_COMPONENTS_SECTION_LAYOUT.sets.TableCell.x;
  cellSet.y = DATA_COMPONENTS_SECTION_LAYOUT.sets.TableCell.y;
  if (typeof cellSet.resize === 'function') {
    cellSet.resize(DATA_COMPONENTS_SECTION_LAYOUT.sets.TableCell.width, DATA_COMPONENTS_SECTION_LAYOUT.sets.TableCell.height);
  }

  const labelTextPropKey = resolveOrAddTextProperty(cellSet, 'LabelText', 'Cell text');
  for (const v of cellSet.children) {
    const t = v.findOne ? v.findOne(n => n.name === 'Cell Text') : null;
    if (t) {
      t.componentPropertyReferences = { characters: labelTextPropKey };
    }
  }

  return cellSet;
}

// =========================================================================
// 2. TABLE / ROW COMPONENT SET (16 VARIANTS)
// =========================================================================

async function buildOrReconcileRowSet(section, cellSet, varMap) {
  const textPrimaryVar = varMap.get('Semantic / Color / Text / Primary');
  const surfaceDefaultVar = varMap.get('Semantic / Color / Surface / Default');
  const surfaceSubtleVar = varMap.get('Semantic / Color / Surface / Subtle');
  const surfaceBrandSubtleVar = varMap.get('Semantic / Color / Surface / Brand Subtle');
  const actionGhostHoverVar = varMap.get('Semantic / Color / Action / Ghost / Hover');
  const textDisabledVar = varMap.get('Semantic / Color / Text / Disabled');

  let existingRowSet = null;
  for (const child of (section.children || [])) {
    if (child.type === 'COMPONENT_SET' &&
        isAirdataManaged(child) &&
        safeGetPluginData(child, PLUGIN_DATA_KEYS.SOURCE_ID) === 'airdata-table-row-set') {
      existingRowSet = child;
      break;
    }
  }

  if (existingRowSet) {
    const unmanaged = findUnmanagedDataDescendant(existingRowSet);
    if (unmanaged) {
      throw new Error(`Conflict detected: Table / Row component set contains an unmanaged user node ("${unmanaged.name}"). Aborting to prevent data loss.`);
    }
  }

  function getCellMasterForDensity(density) {
    const targetName = `Type=data, Size=md, Density=${density}, Align=left, Sortable=none, SortDirection=none`;
    const found = cellSet.children.find(c => c.name === targetName);
    return found || cellSet.children[0];
  }

  async function populateRowVariant(comp, tuple, idx) {
    for (const child of (comp.children || [])) {
      const unmanaged = findUnmanagedDataDescendant(child);
      if (unmanaged) {
        throw new Error(`Conflict detected: Row variant "${comp.name}" contains an unmanaged user node ("${unmanaged.name}"). Aborting to prevent data loss.`);
      }
    }

    comp.name = formatVariantTupleName(tuple);
    setAirdataOwnership(comp, 'airdata-table-row-' + idx, comp.name, 'variant');
    comp.setPluginData('row-variant-index', String(idx));
    comp.layoutMode = 'HORIZONTAL';
    comp.counterAxisAlignItems = 'CENTER';
    comp.itemSpacing = 0;
    comp.resize(720, tuple.Density === 'compact' ? 34 : 44);

    if (tuple.Background === 'selected') {
      bindFillColor(comp, surfaceBrandSubtleVar, { r: 0.91, g: 0.96, b: 0.90 });
    } else if (tuple.Background === 'striped') {
      bindFillColor(comp, surfaceSubtleVar, { r: 0.97, g: 0.98, b: 0.99 });
    } else if (tuple.Background === 'hover') {
      if (tuple.Disabled === 'true') {
        bindFillColor(comp, surfaceDefaultVar, { r: 1, g: 1, b: 1 });
      } else {
        bindFillColor(comp, actionGhostHoverVar, { r: 0.95, g: 0.96, b: 0.98 });
      }
    } else {
      bindFillColor(comp, surfaceDefaultVar, { r: 1, g: 1, b: 1 });
    }

    if (tuple.Disabled === 'true') {
      comp.opacity = 0.5;
    } else {
      comp.opacity = 1.0;
    }

    comp.strokes = [];
    comp.strokeWeight = 0;
    comp.strokeTopWeight = 0;
    comp.strokeRightWeight = 0;
    comp.strokeBottomWeight = 0;
    comp.strokeLeftWeight = 0;

    const cellMaster = getCellMasterForDensity(tuple.Density);
    const activeInstances = [];

    for (let c = 0; c < 3; c++) {
      const modelTag = `row-cell-${c + 1}`;
      const cellName = `Data Cell ${c + 1}`;
      let cellInst = comp.children.find(ch => ch.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === modelTag || ch.name === cellName);

      if (!cellInst) {
        cellInst = cellMaster.createInstance();
        cellInst.name = cellName;
        setAirdataOwnership(cellInst, modelTag, cellName, 'instance');
        comp.appendChild(cellInst);
      } else if (cellInst.mainComponent && cellInst.mainComponent.id !== cellMaster.id) {
        if (typeof cellInst.swapComponent === 'function') {
          cellInst.swapComponent(cellMaster);
        }
      }

      cellInst.resize(240, tuple.Density === 'compact' ? 34 : 44);

      if (tuple.Disabled === 'true') {
        const textNode = cellInst.findOne ? cellInst.findOne(n => n.name === 'Cell Text') : null;
        if (textNode) {
          bindFillColor(textNode, textDisabledVar, { r: 0.58, g: 0.64, b: 0.72 });
        }
      } else {
        const textNode = cellInst.findOne ? cellInst.findOne(n => n.name === 'Cell Text') : null;
        if (textNode) {
          bindFillColor(textNode, textPrimaryVar, { r: 0.06, g: 0.09, b: 0.16 });
        }
      }

      activeInstances.push(cellInst);
    }

    for (const ch of comp.children.slice()) {
      if (!activeInstances.includes(ch)) {
        ch.remove();
      }
    }
  }

  let rowSet = existingRowSet;
  if (rowSet) {
    for (let i = 0; i < ROW_VARIANTS_TUPLES.length; i++) {
      const tuple = ROW_VARIANTS_TUPLES[i];
      let variantComp = rowSet.children.find(c => c.getPluginData('row-variant-index') === String(i) || c.name === formatVariantTupleName(tuple));
      if (!variantComp) {
        variantComp = figma.createComponent();
        rowSet.appendChild(variantComp);
      }
      await populateRowVariant(variantComp, tuple, i);
      const col = i % 4;
      const row = Math.floor(i / 4);
      variantComp.x = 40 + col * 740;
      variantComp.y = 40 + row * 80;
    }
  } else {
    const variants = [];
    for (let i = 0; i < ROW_VARIANTS_TUPLES.length; i++) {
      const tuple = ROW_VARIANTS_TUPLES[i];
      const comp = figma.createComponent();
      await populateRowVariant(comp, tuple, i);
      const col = i % 4;
      const row = Math.floor(i / 4);
      comp.x = 40 + col * 740;
      comp.y = 40 + row * 80;
      variants.push(comp);
    }
    rowSet = figma.combineAsVariants(variants, section);
    rowSet.name = 'Table / Row';
    setAirdataOwnership(rowSet, 'airdata-table-row-set', 'Table / Row', 'componentSet');
  }

  rowSet.x = DATA_COMPONENTS_SECTION_LAYOUT.sets.TableRow.x;
  rowSet.y = DATA_COMPONENTS_SECTION_LAYOUT.sets.TableRow.y;
  if (typeof rowSet.resize === 'function') {
    rowSet.resize(DATA_COMPONENTS_SECTION_LAYOUT.sets.TableRow.width, DATA_COMPONENTS_SECTION_LAYOUT.sets.TableRow.height);
  }

  return rowSet;
}

// =========================================================================
// 3. TABLE COMPONENT SET (12 VARIANTS)
// =========================================================================

async function buildOrReconcileTableSet(section, cellSet, rowSet, varMap) {
  const surfaceDefaultVar = varMap.get('Semantic / Color / Surface / Default');
  const borderDefaultVar = varMap.get('Semantic / Color / Border / Default');

  let existingTableSet = null;
  for (const child of (section.children || [])) {
    if (child.type === 'COMPONENT_SET' &&
        isAirdataManaged(child) &&
        safeGetPluginData(child, PLUGIN_DATA_KEYS.SOURCE_ID) === 'airdata-table-set') {
      existingTableSet = child;
      break;
    }
  }

  if (existingTableSet) {
    const unmanaged = findUnmanagedDataDescendant(existingTableSet);
    if (unmanaged) {
      throw new Error(`Conflict detected: Table component set contains an unmanaged user node ("${unmanaged.name}"). Aborting to prevent data loss.`);
    }
  }

  function getHeadCellMaster(density, align, sortable, sortDir) {
    const targetName = `Type=head, Size=none, Density=${density}, Align=${align}, Sortable=${sortable}, SortDirection=${sortDir}`;
    const found = cellSet.children.find(c => c.name === targetName);
    return found || cellSet.children[0];
  }

  function getRowMaster(bg, disabled, density) {
    const targetName = `Background=${bg}, Disabled=${disabled}, Density=${density}`;
    const found = rowSet.children.find(c => c.name === targetName);
    return found || rowSet.children[0];
  }

  function getDataCellMaster(size, density, align = 'left') {
    const targetName = `Type=data, Size=${size}, Density=${density}, Align=${align}, Sortable=none, SortDirection=none`;
    const found = cellSet.children.find(c => c.name === targetName);
    return found || cellSet.children[24];
  }

  async function populateTableVariant(comp, tuple, idx) {
    for (const child of (comp.children || [])) {
      const unmanaged = findUnmanagedDataDescendant(child);
      if (unmanaged) {
        throw new Error(`Conflict detected: Table variant "${comp.name}" contains an unmanaged user node ("${unmanaged.name}"). Aborting to prevent data loss.`);
      }
    }

    comp.name = formatVariantTupleName(tuple);
    setAirdataOwnership(comp, 'airdata-table-' + idx, comp.name, 'variant');
    comp.setPluginData('table-variant-index', String(idx));
    comp.layoutMode = 'VERTICAL';
    comp.counterAxisSizingMode = 'FIXED';
    comp.primaryAxisSizingMode = 'AUTO'; // Hug vertical content
    comp.itemSpacing = 0;
    comp.cornerRadius = 8; // theme.radius.lg
    comp.clipsContent = false;
    comp.resize(640, 240);

    bindFillColor(comp, surfaceDefaultVar, { r: 1, g: 1, b: 1 });
    bindStrokeColor(comp, borderDefaultVar, { r: 0.89, g: 0.91, b: 0.93 });
    comp.strokeWeight = 1;

    // 1. Header Row Frame
    let headRow = comp.children.find(c => c.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === 'table-head-row' || c.name === 'Header Row');
    if (!headRow) {
      headRow = figma.createFrame();
      headRow.name = 'Header Row';
      setAirdataOwnership(headRow, 'table-head-row', 'Header Row', 'frame');
      comp.appendChild(headRow);
    }
    headRow.layoutMode = 'HORIZONTAL';
    headRow.counterAxisAlignItems = 'CENTER';
    headRow.itemSpacing = 0;
    headRow.fills = [];
    headRow.resize(638, tuple.Density === 'compact' ? 34 : 44);

    const headDefs = [
      { col: 1, label: 'Flight', width: 200, align: 'left', sortable: 'true', sortDir: 'asc' },
      { col: 2, label: 'Destination', width: 240, align: 'left', sortable: 'false', sortDir: 'none' },
      { col: 3, label: 'Status', width: 198, align: 'right', sortable: 'false', sortDir: 'none' }
    ];

    const activeHeadCells = [];
    for (let h = 0; h < headDefs.length; h++) {
      const def = headDefs[h];
      const modelTag = `table-head-cell-${def.col}`;
      let cellInst = headRow.children.find(ch => ch.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === modelTag || ch.name === `Head Cell ${def.col}`);
      const headMaster = getHeadCellMaster(tuple.Density, def.align, def.sortable, def.sortDir);

      let isNewHeadCell = false;
      if (!cellInst) {
        cellInst = headMaster.createInstance();
        cellInst.name = `Head Cell ${def.col}`;
        setAirdataOwnership(cellInst, modelTag, cellInst.name, 'instance');
        headRow.appendChild(cellInst);
        isNewHeadCell = true;
      } else if (cellInst.mainComponent && cellInst.mainComponent.id !== headMaster.id) {
        if (typeof cellInst.swapComponent === 'function') cellInst.swapComponent(headMaster);
      }

      cellInst.resize(def.width, tuple.Density === 'compact' ? 34 : 44);
      if (isNewHeadCell) {
        applyInstanceTextProperty(cellInst, 'LabelText', def.label);
      }
      activeHeadCells.push(cellInst);
    }

    for (const ch of headRow.children.slice()) {
      if (!activeHeadCells.includes(ch)) ch.remove();
    }

    // 2. Body Rows (4 rows)
    const isStriped = tuple.Striped === 'true';
    const rowSpecs = [
      { row: 1, bg: 'default', flight: 'VN-101', dest: 'Hanoi', status: 'On Time' },
      { row: 2, bg: isStriped ? 'striped' : 'default', flight: 'VN-202', dest: 'Da Nang', status: 'Boarding' },
      { row: 3, bg: 'default', flight: 'VN-303', dest: 'Hue', status: 'Delayed' },
      { row: 4, bg: isStriped ? 'striped' : 'default', flight: 'VN-404', dest: 'Singapore', status: 'Scheduled' }
    ];

    const activeRows = [headRow];

    for (let r = 0; r < rowSpecs.length; r++) {
      const spec = rowSpecs[r];
      const modelTag = `table-body-row-${spec.row}`;
      let rowInst = comp.children.find(ch => ch.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === modelTag || ch.name === `Row ${spec.row}`);
      const rowMaster = getRowMaster(spec.bg, 'false', tuple.Density);

      let isNewRow = false;
      if (!rowInst) {
        rowInst = rowMaster.createInstance();
        rowInst.name = `Row ${spec.row}`;
        setAirdataOwnership(rowInst, modelTag, rowInst.name, 'instance');
        comp.appendChild(rowInst);
        isNewRow = true;
      } else if (rowInst.mainComponent && rowInst.mainComponent.id !== rowMaster.id) {
        if (typeof rowInst.swapComponent === 'function') rowInst.swapComponent(rowMaster);
      }

      rowInst.resize(638, tuple.Density === 'compact' ? 34 : 44);

      // Reconcile nested cell size, alignment & labels inside row
      const nestedCells = rowInst.children || [];
      const labels = [spec.flight, spec.dest, spec.status];
      const widths = [200, 240, 198];
      const aligns = ['left', 'left', 'right'];

      for (let c = 0; c < 3 && c < nestedCells.length; c++) {
        const cell = nestedCells[c];
        const targetMaster = getDataCellMaster(tuple.Size, tuple.Density, aligns[c]);
        if (cell.mainComponent && cell.mainComponent.id !== targetMaster.id) {
          if (typeof cell.swapComponent === 'function') cell.swapComponent(targetMaster);
        }
        cell.resize(widths[c], tuple.Density === 'compact' ? 34 : 44);
        if (isNewRow) {
          applyInstanceTextProperty(cell, 'LabelText', labels[c]);
        }
      }

      activeRows.push(rowInst);
    }

    for (const ch of comp.children.slice()) {
      if (!activeRows.includes(ch)) ch.remove();
    }
  }

  let tableSet = existingTableSet;
  if (tableSet) {
    for (let i = 0; i < TABLE_VARIANTS_TUPLES.length; i++) {
      const tuple = TABLE_VARIANTS_TUPLES[i];
      let variantComp = tableSet.children.find(c => c.getPluginData('table-variant-index') === String(i) || c.name === formatVariantTupleName(tuple));
      if (!variantComp) {
        variantComp = figma.createComponent();
        tableSet.appendChild(variantComp);
      }
      await populateTableVariant(variantComp, tuple, i);
      const col = i % 4;
      const row = Math.floor(i / 4);
      variantComp.x = 40 + col * 680;
      variantComp.y = 40 + row * 280;
    }
  } else {
    const variants = [];
    for (let i = 0; i < TABLE_VARIANTS_TUPLES.length; i++) {
      const tuple = TABLE_VARIANTS_TUPLES[i];
      const comp = figma.createComponent();
      await populateTableVariant(comp, tuple, i);
      const col = i % 4;
      const row = Math.floor(i / 4);
      comp.x = 40 + col * 680;
      comp.y = 40 + row * 280;
      variants.push(comp);
    }
    tableSet = figma.combineAsVariants(variants, section);
    tableSet.name = 'Table';
    setAirdataOwnership(tableSet, 'airdata-table-set', 'Table', 'componentSet');
  }

  tableSet.x = DATA_COMPONENTS_SECTION_LAYOUT.sets.Table.x;
  tableSet.y = DATA_COMPONENTS_SECTION_LAYOUT.sets.Table.y;
  if (typeof tableSet.resize === 'function') {
    tableSet.resize(DATA_COMPONENTS_SECTION_LAYOUT.sets.Table.width, DATA_COMPONENTS_SECTION_LAYOUT.sets.Table.height);
  }

  resolveOrAddBooleanProperty(tableSet, 'StickyHeader', false);

  return tableSet;
}

// =========================================================================
// 4. DATATABLE COMPONENT SET (24 VARIANTS)
// =========================================================================

async function buildOrReconcileDataTableSet(section, cellSet, rowSet, checkboxSet, paginationSet, varMap) {
  const surfaceDefaultVar = varMap.get('Semantic / Color / Surface / Default');
  const borderDefaultVar = varMap.get('Semantic / Color / Border / Default');
  const textSecondaryVar = varMap.get('Semantic / Color / Text / Secondary');
  const neutral200Var = varMap.get('Primitive / Neutral / 200') || varMap.get('Semantic / Color / Border / Default');

  let existingDataTableSet = null;
  for (const child of (section.children || [])) {
    if (child.type === 'COMPONENT_SET' &&
        isAirdataManaged(child) &&
        safeGetPluginData(child, PLUGIN_DATA_KEYS.SOURCE_ID) === 'airdata-data-table-set') {
      existingDataTableSet = child;
      break;
    }
  }

  if (existingDataTableSet) {
    const unmanaged = findUnmanagedDataDescendant(existingDataTableSet);
    if (unmanaged) {
      throw new Error(`Conflict detected: DataTable component set contains an unmanaged user node ("${unmanaged.name}"). Aborting to prevent data loss.`);
    }
  }

  function getHeadCellMaster(density, align, sortable, sortDir) {
    const targetName = `Type=head, Size=none, Density=${density}, Align=${align}, Sortable=${sortable}, SortDirection=${sortDir}`;
    const found = cellSet.children.find(c => c.name === targetName);
    return found || cellSet.children[0];
  }

  function getRowMaster(bg, disabled, density) {
    const targetName = `Background=${bg}, Disabled=${disabled}, Density=${density}`;
    const found = rowSet.children.find(c => c.name === targetName);
    return found || rowSet.children[0];
  }

  function getDataCellMaster(size = 'md', density = 'comfortable', align = 'left') {
    const targetName = `Type=data, Size=${size}, Density=${density}, Align=${align}, Sortable=none, SortDirection=none`;
    const found = cellSet.children.find(c => c.name === targetName);
    return found || cellSet.children[24];
  }

  function getCheckboxMaster(size = 'sm', state = 'default') {
    if (!checkboxSet || !checkboxSet.children) return null;
    const target = checkboxSet.children.find(c => {
      const n = c.name;
      const sMatch = n.includes(`Size=${size}`) || n.includes(`size=${size}`);
      const stMatch = n.includes(`State=${state}`) || n.includes(`state=${state}`) ||
        (state === 'disabled' && (n.includes('Disabled=true') || n.includes('disabled=true')));
      return sMatch && stMatch;
    });
    return target || checkboxSet.children[0];
  }

  async function populateDataTableVariant(comp, tuple, idx) {
    for (const child of (comp.children || [])) {
      const unmanaged = findUnmanagedDataDescendant(child);
      if (unmanaged) {
        throw new Error(`Conflict detected: DataTable variant "${comp.name}" contains an unmanaged user node ("${unmanaged.name}"). Aborting to prevent data loss.`);
      }
    }

    comp.name = formatVariantTupleName(tuple);
    setAirdataOwnership(comp, 'airdata-data-table-' + idx, comp.name, 'variant');
    comp.setPluginData('data-table-variant-index', String(idx));
    comp.layoutMode = 'VERTICAL';
    comp.counterAxisSizingMode = 'FIXED';
    comp.primaryAxisSizingMode = 'AUTO'; // Hug vertical content
    comp.itemSpacing = 0;
    comp.cornerRadius = 8; // theme.radius.lg
    comp.clipsContent = false;
    comp.resize(760, 360);

    bindFillColor(comp, surfaceDefaultVar, { r: 1, g: 1, b: 1 });
    bindStrokeColor(comp, borderDefaultVar, { r: 0.89, g: 0.91, b: 0.93 });
    comp.strokeWeight = 1;

    const isSelectable = tuple.Selectable === 'true';
    const isCompact = tuple.Density === 'compact';
    const rowHeight = isCompact ? 34 : 44;
    const activeTopChildren = [];

    // 1. Header Row
    let headRow = comp.children.find(c => c.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === 'dt-head-row' || c.name === 'Header Row');
    if (!headRow) {
      headRow = figma.createFrame();
      headRow.name = 'Header Row';
      setAirdataOwnership(headRow, 'dt-head-row', 'Header Row', 'frame');
      comp.appendChild(headRow);
    }
    headRow.layoutMode = 'HORIZONTAL';
    headRow.counterAxisAlignItems = 'CENTER';
    headRow.itemSpacing = 0;
    headRow.fills = [];
    headRow.resize(758, rowHeight);
    activeTopChildren.push(headRow);

    const activeHeadElements = [];

    // Header Selection Column (48px)
    if (isSelectable) {
      let selHead = headRow.children.find(c => c.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === 'dt-head-sel' || c.name === 'Head Selection');
      if (!selHead) {
        selHead = figma.createFrame();
        selHead.name = 'Head Selection';
        setAirdataOwnership(selHead, 'dt-head-sel', 'Head Selection', 'frame');
        headRow.appendChild(selHead);
      }
      selHead.layoutMode = 'HORIZONTAL';
      selHead.primaryAxisAlignItems = 'CENTER';
      selHead.counterAxisAlignItems = 'CENTER';
      selHead.fills = [];
      selHead.resize(48, rowHeight);

      // Selection header evaluation strictly per DataTable.tsx (lines 205-220, 310-316):
      // - selectableRows = processedData.filter(row => isRowSelectable(row))
      // - isAllSelected = selectableRows.length > 0 && selectableRows.every(r => r.checked)
      // - isIndeterminate = selectableRows.length > 0 && selectableRows.some(r => r.checked) && !isAllSelected
      // - disabled = selectableRows.length === 0 (do not disable header solely because loading=true)
      // - checked = isAllSelected (never hardcode checked=true for mixed/indeterminate selection)
      const dtRowsForSelection = tuple.State === 'empty' ? [] : [
        { row: 1, checked: true,  disabled: false },
        { row: 2, checked: false, disabled: false },
        { row: 3, checked: true,  disabled: true  },
        { row: 4, checked: false, disabled: true  }
      ];
      const selectableRows = dtRowsForSelection.filter(r => !r.disabled);
      const isAllSelected = selectableRows.length > 0 && selectableRows.every(r => r.checked);
      const isIndeterminate = selectableRows.length > 0 && selectableRows.some(r => r.checked) && !isAllSelected;
      const isHeaderDisabled = selectableRows.length === 0;

      const cbState = isHeaderDisabled ? 'disabled' : 'default';
      const cbMaster = getCheckboxMaster('sm', cbState);

      let cbInst = selHead.children.find(c => c.name === 'Header Checkbox');
      if (!cbInst && cbMaster) {
        cbInst = cbMaster.createInstance();
        cbInst.name = 'Header Checkbox';
        setAirdataOwnership(cbInst, 'dt-head-cb', 'Header Checkbox', 'instance');
        selHead.appendChild(cbInst);
      } else if (cbInst && cbMaster && cbInst.mainComponent && cbInst.mainComponent.id !== cbMaster.id) {
        if (typeof cbInst.swapComponent === 'function') cbInst.swapComponent(cbMaster);
      }

      if (cbInst) {
        configureCheckboxInstance(cbInst, {
          checked: isAllSelected,
          indeterminate: isIndeterminate,
          hasLabel: false
        });
      }

      for (const ch of selHead.children.slice()) {
        if (ch !== cbInst) ch.remove();
      }
      activeHeadElements.push(selHead);
    }

    // Header Data Columns
    const dtHeadDefs = [
      { col: 1, label: 'Flight', width: 240, align: 'left', sortable: 'true', sortDir: 'asc' },
      { col: 2, label: 'Route', width: 240, align: 'left', sortable: 'false', sortDir: 'none' },
      { col: 3, label: 'Status', width: isSelectable ? 230 : 278, align: 'right', sortable: 'false', sortDir: 'none' }
    ];

    for (let h = 0; h < dtHeadDefs.length; h++) {
      const def = dtHeadDefs[h];
      const modelTag = `dt-head-cell-${def.col}`;
      let cellInst = headRow.children.find(ch => ch.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === modelTag || ch.name === `Head Cell ${def.col}`);
      const headMaster = getHeadCellMaster(tuple.Density, def.align, def.sortable, def.sortDir);

      let isNewDtHeadCell = false;
      if (!cellInst) {
        cellInst = headMaster.createInstance();
        cellInst.name = `Head Cell ${def.col}`;
        setAirdataOwnership(cellInst, modelTag, cellInst.name, 'instance');
        headRow.appendChild(cellInst);
        isNewDtHeadCell = true;
      } else if (cellInst.mainComponent && cellInst.mainComponent.id !== headMaster.id) {
        if (typeof cellInst.swapComponent === 'function') cellInst.swapComponent(headMaster);
      }

      cellInst.resize(def.width, rowHeight);
      if (isNewDtHeadCell) {
        applyInstanceTextProperty(cellInst, 'LabelText', def.label);
      }
      activeHeadElements.push(cellInst);
    }

    for (const ch of headRow.children.slice()) {
      if (!activeHeadElements.includes(ch)) ch.remove();
    }

    // 2. Body Section
    if (tuple.State === 'loading') {
      // Exactly 5 Skeleton Rows
      for (let s = 1; s <= 5; s++) {
        const modelTag = `dt-skel-row-${s}`;
        let skelRow = comp.children.find(c => c.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === modelTag || c.name === `Skeleton Row ${s}`);
        if (!skelRow) {
          skelRow = figma.createFrame();
          skelRow.name = `Skeleton Row ${s}`;
          setAirdataOwnership(skelRow, modelTag, skelRow.name, 'frame');
          comp.appendChild(skelRow);
        }
        skelRow.layoutMode = 'HORIZONTAL';
        skelRow.counterAxisAlignItems = 'CENTER';
        skelRow.itemSpacing = 0;
        skelRow.fills = [];
        skelRow.resize(758, rowHeight);
        bindStrokeColor(skelRow, borderDefaultVar, { r: 0.89, g: 0.91, b: 0.93 });
        skelRow.strokeWeight = 1;
        skelRow.strokeTopWeight = 0;
        skelRow.strokeRightWeight = 0;
        skelRow.strokeBottomWeight = 1;
        skelRow.strokeLeftWeight = 0;

        const activeSkelCells = [];

        if (isSelectable) {
          let selCell = skelRow.children.find(c => c.name === 'Selection Cell');
          if (!selCell) {
            selCell = figma.createFrame();
            selCell.name = 'Selection Cell';
            setAirdataOwnership(selCell, 'skel-sel-cell', 'Selection Cell', 'frame');
            skelRow.appendChild(selCell);
          }
          selCell.layoutMode = 'HORIZONTAL';
          selCell.primaryAxisAlignItems = 'CENTER';
          selCell.counterAxisAlignItems = 'CENTER';
          selCell.fills = [];
          selCell.resize(48, rowHeight);

          let cbBox = selCell.children.find(c => c.name === 'Checkbox Skeleton');
          if (!cbBox) {
            cbBox = figma.createFrame();
            cbBox.name = 'Checkbox Skeleton';
            setAirdataOwnership(cbBox, 'cb-skel-box', 'Checkbox Skeleton', 'frame');
            selCell.appendChild(cbBox);
          }
          cbBox.resize(16, 16);
          cbBox.cornerRadius = 2; // theme.radius.xs
          bindFillColor(cbBox, neutral200Var, { r: 0.89, g: 0.91, b: 0.94 });
          activeSkelCells.push(selCell);
        }

        // 3 Data Column Skeletons: 90% first, 75% middle, 45% last
        const skelCols = [
          { width: 240, barW: 216 }, // 90%
          { width: 240, barW: 180 }, // 75%
          { width: isSelectable ? 230 : 278, barW: isSelectable ? 104 : 125 } // 45%
        ];

        for (let sc = 0; sc < skelCols.length; sc++) {
          const colInfo = skelCols[sc];
          let colCell = skelRow.children.find(c => c.name === `Skel Cell ${sc + 1}`);
          if (!colCell) {
            colCell = figma.createFrame();
            colCell.name = `Skel Cell ${sc + 1}`;
            setAirdataOwnership(colCell, `skel-cell-${sc + 1}`, colCell.name, 'frame');
            skelRow.appendChild(colCell);
          }
          colCell.layoutMode = 'HORIZONTAL';
          colCell.counterAxisAlignItems = 'CENTER';
          colCell.paddingLeft = isCompact ? 12 : 16;
          colCell.paddingRight = isCompact ? 12 : 16;
          colCell.fills = [];
          colCell.resize(colInfo.width, rowHeight);

          let bar = colCell.children.find(c => c.name === 'Skeleton Bar');
          if (!bar) {
            bar = figma.createFrame();
            bar.name = 'Skeleton Bar';
            setAirdataOwnership(bar, 'skel-bar', 'Skeleton Bar', 'frame');
            colCell.appendChild(bar);
          }
          bar.resize(colInfo.barW, 16); // 16px height
          bar.cornerRadius = 4; // theme.radius.sm
          bindFillColor(bar, neutral200Var, { r: 0.89, g: 0.91, b: 0.94 });
          activeSkelCells.push(colCell);
        }

        for (const ch of skelRow.children.slice()) {
          if (!activeSkelCells.includes(ch)) ch.remove();
        }

        activeTopChildren.push(skelRow);
      }
    } else if (tuple.State === 'empty') {
      // Text-only Empty State
      let emptyRow = comp.children.find(c => c.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === 'dt-empty-row' || c.name === 'Empty Row');
      if (!emptyRow) {
        emptyRow = figma.createFrame();
        emptyRow.name = 'Empty Row';
        setAirdataOwnership(emptyRow, 'dt-empty-row', 'Empty Row', 'frame');
        comp.appendChild(emptyRow);
      }
      emptyRow.layoutMode = 'HORIZONTAL';
      emptyRow.primaryAxisAlignItems = 'CENTER';
      emptyRow.counterAxisAlignItems = 'CENTER';
      emptyRow.paddingTop = 32;
      emptyRow.paddingBottom = 32;
      emptyRow.fills = [];
      emptyRow.resize(758, 85);

      let emptyText = emptyRow.children.find(c => c.name === 'Empty Text');
      if (!emptyText) {
        emptyText = figma.createText();
        emptyText.name = 'Empty Text';
        setAirdataOwnership(emptyText, 'empty-text', 'Empty Text', 'text');
        emptyRow.appendChild(emptyText);
      }
      emptyText.fontName = { family: 'Airdata UI', style: 'Regular' };
      emptyText.fontSize = 14;
      emptyText.lineHeight = { value: 21, unit: 'PIXELS' };
      emptyText.characters = 'No data available.';
      bindFillColor(emptyText, textSecondaryVar, { r: 0.28, g: 0.33, b: 0.41 });

      activeTopChildren.push(emptyRow);
    } else {
      // Populated State: 4 Data Rows
      const dtRowSpecs = [
        { row: 1, checked: true,  disabled: false, bg: 'selected', flight: 'VN-101', route: 'HAN → SGN', status: 'On Time' },
        { row: 2, checked: false, disabled: false, bg: 'default',  flight: 'VN-202', route: 'DAD → SGN', status: 'Boarding' },
        { row: 3, checked: true,  disabled: true,  bg: 'selected', flight: 'VN-303', route: 'HUI → HAN', status: 'Delayed' }, // Selected+Disabled retains Checked=true!
        { row: 4, checked: false, disabled: true,  bg: 'default',  flight: 'VN-404', route: 'SIN → SGN', status: 'Scheduled' }
      ];

      for (let r = 0; r < dtRowSpecs.length; r++) {
        const spec = dtRowSpecs[r];
        const modelTag = `dt-data-row-${spec.row}`;
        let isNewDtRow = false;
        let rowWrap = comp.children.find(c => c.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === modelTag || c.name === `Data Row ${spec.row}`);
        if (!rowWrap) {
          rowWrap = figma.createFrame();
          rowWrap.name = `Data Row ${spec.row}`;
          setAirdataOwnership(rowWrap, modelTag, rowWrap.name, 'frame');
          comp.appendChild(rowWrap);
          isNewDtRow = true;
        }
        rowWrap.layoutMode = 'HORIZONTAL';
        rowWrap.counterAxisAlignItems = 'CENTER';
        rowWrap.itemSpacing = 0;
        rowWrap.fills = [];
        rowWrap.resize(758, rowHeight);

        const activeRowCells = [];

        if (isSelectable) {
          let selCell = rowWrap.children.find(c => c.name === 'Row Selection');
          if (!selCell) {
            selCell = figma.createFrame();
            selCell.name = 'Row Selection';
            setAirdataOwnership(selCell, 'row-sel-cell', 'Row Selection', 'frame');
            rowWrap.appendChild(selCell);
          }
          selCell.layoutMode = 'HORIZONTAL';
          selCell.primaryAxisAlignItems = 'CENTER';
          selCell.counterAxisAlignItems = 'CENTER';
          selCell.fills = [];
          selCell.resize(48, rowHeight);

          const cbMaster = getCheckboxMaster('sm', spec.disabled ? 'disabled' : 'default');
          let cbInst = selCell.children.find(c => c.name === 'Row Checkbox');
          if (!cbInst && cbMaster) {
            cbInst = cbMaster.createInstance();
            cbInst.name = 'Row Checkbox';
            setAirdataOwnership(cbInst, 'dt-row-cb', 'Row Checkbox', 'instance');
            selCell.appendChild(cbInst);
          } else if (cbInst && cbMaster && cbInst.mainComponent && cbInst.mainComponent.id !== cbMaster.id) {
            if (typeof cbInst.swapComponent === 'function') cbInst.swapComponent(cbMaster);
          }
          if (cbInst) {
            configureCheckboxInstance(cbInst, {
              checked: spec.checked,
              indeterminate: false,
              hasLabel: false
            });
          }
          activeRowCells.push(selCell);
        }

        // Nested Row Instance for Data Cells
        const rowMaster = getRowMaster(isSelectable ? spec.bg : (r === 1 ? 'striped' : r === 2 ? 'selected' : 'default'), spec.disabled ? 'true' : 'false', tuple.Density);
        let rowInst = rowWrap.children.find(c => c.name === 'Nested Row Content');
        if (!rowInst) {
          rowInst = rowMaster.createInstance();
          rowInst.name = 'Nested Row Content';
          setAirdataOwnership(rowInst, 'dt-nested-row', 'Nested Row Content', 'instance');
          rowWrap.appendChild(rowInst);
        } else if (rowInst.mainComponent && rowInst.mainComponent.id !== rowMaster.id) {
          if (typeof rowInst.swapComponent === 'function') rowInst.swapComponent(rowMaster);
        }

        const usableRowW = isSelectable ? 710 : 758;
        rowInst.resize(usableRowW, rowHeight);

        const cells = rowInst.children || [];
        const labels = [spec.flight, spec.route, spec.status];
        const widths = [240, 240, isSelectable ? 230 : 278];
        const aligns = ['left', 'left', 'right'];

        for (let c = 0; c < 3 && c < cells.length; c++) {
          const cell = cells[c];
          const targetMaster = getDataCellMaster('md', tuple.Density, aligns[c]);
          if (cell.mainComponent && cell.mainComponent.id !== targetMaster.id) {
            if (typeof cell.swapComponent === 'function') cell.swapComponent(targetMaster);
          }
          cell.resize(widths[c], rowHeight);
          if (isNewDtRow) {
            applyInstanceTextProperty(cell, 'LabelText', labels[c]);
          }
        }

        activeRowCells.push(rowInst);

        for (const ch of rowWrap.children.slice()) {
          if (!activeRowCells.includes(ch)) ch.remove();
        }

        activeTopChildren.push(rowWrap);
      }
    }

    // 3. Pagination Footer
    if (tuple.Pagination === 'true') {
      let footer = comp.children.find(c => c.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === 'dt-footer' || c.name === 'Pagination Footer');
      if (!footer) {
        footer = figma.createFrame();
        footer.name = 'Pagination Footer';
        setAirdataOwnership(footer, 'dt-footer', 'Pagination Footer', 'frame');
        comp.appendChild(footer);
      }
      footer.layoutMode = 'HORIZONTAL';
      footer.layoutAlign = 'STRETCH'; // Fills 100% of table container!
      footer.primaryAxisAlignItems = 'MAX'; // Flex-end alignment
      footer.counterAxisAlignItems = 'CENTER';
      footer.paddingTop = 12;
      footer.paddingBottom = 12;
      footer.paddingLeft = 16;
      footer.paddingRight = 16;
      footer.itemSpacing = 4;
      footer.fills = [];
      footer.resize(758, 48);

      bindStrokeColor(footer, borderDefaultVar, { r: 0.89, g: 0.91, b: 0.93 });
      footer.strokeWeight = 1;
      footer.strokeTopWeight = 1;
      footer.strokeRightWeight = 0;
      footer.strokeBottomWeight = 0;
      footer.strokeLeftWeight = 0;

      // 9 atomic pagination buttons
      const pagLabels = ['Prev', '1', '2', '3', '4', '5', '…', '10', 'Next'];
      const activePagItems = [];

      for (let p = 0; p < pagLabels.length; p++) {
        const lbl = pagLabels[p];
        let pBtn = footer.children.find(c => c.name === `Pagination ${lbl}`);
        if (!pBtn) {
          if (paginationSet && paginationSet.children && paginationSet.children.length > 0) {
            const pMaster = paginationSet.children[p % paginationSet.children.length];
            pBtn = pMaster.createInstance();
          } else {
            pBtn = figma.createFrame();
            pBtn.resize(32, 32);
            pBtn.cornerRadius = 4;
            bindStrokeColor(pBtn, borderDefaultVar, { r: 0.89, g: 0.91, b: 0.93 });
            pBtn.strokeWeight = 1;
          }
          pBtn.name = `Pagination ${lbl}`;
          setAirdataOwnership(pBtn, `pag-btn-${p}`, pBtn.name, 'instance');
          footer.appendChild(pBtn);
        }
        activePagItems.push(pBtn);
      }

      for (const ch of footer.children.slice()) {
        if (!activePagItems.includes(ch)) ch.remove();
      }

      activeTopChildren.push(footer);
    }

    for (const ch of comp.children.slice()) {
      if (!activeTopChildren.includes(ch)) ch.remove();
    }
  }

  let dataTableSet = existingDataTableSet;
  if (dataTableSet) {
    for (let i = 0; i < DATA_TABLE_VARIANTS_TUPLES.length; i++) {
      const tuple = DATA_TABLE_VARIANTS_TUPLES[i];
      let variantComp = dataTableSet.children.find(c => c.getPluginData('data-table-variant-index') === String(i) || c.name === formatVariantTupleName(tuple));
      if (!variantComp) {
        variantComp = figma.createComponent();
        dataTableSet.appendChild(variantComp);
      }
      await populateDataTableVariant(variantComp, tuple, i);
      const col = i % 4;
      const row = Math.floor(i / 4);
      variantComp.x = 40 + col * 800;
      variantComp.y = 40 + row * 400;
    }
  } else {
    const variants = [];
    for (let i = 0; i < DATA_TABLE_VARIANTS_TUPLES.length; i++) {
      const tuple = DATA_TABLE_VARIANTS_TUPLES[i];
      const comp = figma.createComponent();
      await populateDataTableVariant(comp, tuple, i);
      const col = i % 4;
      const row = Math.floor(i / 4);
      comp.x = 40 + col * 800;
      comp.y = 40 + row * 400;
      variants.push(comp);
    }
    dataTableSet = figma.combineAsVariants(variants, section);
    dataTableSet.name = 'DataTable';
    setAirdataOwnership(dataTableSet, 'airdata-data-table-set', 'DataTable', 'componentSet');
  }

  dataTableSet.x = DATA_COMPONENTS_SECTION_LAYOUT.sets.DataTable.x;
  dataTableSet.y = DATA_COMPONENTS_SECTION_LAYOUT.sets.DataTable.y;
  if (typeof dataTableSet.resize === 'function') {
    dataTableSet.resize(DATA_COMPONENTS_SECTION_LAYOUT.sets.DataTable.width, DATA_COMPONENTS_SECTION_LAYOUT.sets.DataTable.height);
  }

  return dataTableSet;
}

// =========================================================================
// 5. VISUAL QA BOARD (COMPACT, LABELED, ZERO CLIPPING)
// =========================================================================

async function buildDataComponentsVisualQABoard(section, cellSet, rowSet, tableSet, dataTableSet, checkboxSet, paginationSet, varMap) {
  const surfaceDefaultVar = varMap.get('Semantic / Color / Surface / Default');
  const surfaceSubtleVar = varMap.get('Semantic / Color / Surface / Subtle');
  const borderDefaultVar = varMap.get('Semantic / Color / Border / Default');
  const textPrimaryVar = varMap.get('Semantic / Color / Text / Primary');
  const textSecondaryVar = varMap.get('Semantic / Color / Text / Secondary');

  let board = section.children.find(c => 
    isAirdataManaged(c) &&
    typeof c.getPluginData === 'function' &&
    c.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === 'airdata-data-components-qa-board'
  );

  if (board) {
    const unmanaged = findUnmanagedDataDescendant(board);
    if (unmanaged) {
      throw new Error(`Conflict detected: Visual QA board contains an unmanaged user node ("${unmanaged.name}"). Aborting to prevent data loss.`);
    }
  } else {
    board = figma.createFrame();
    board.name = 'Table & DataTable Visual QA Board';
    setAirdataOwnership(board, 'airdata-data-components-qa-board', 'Table & DataTable Visual QA Board', 'frame');
    section.appendChild(board);
  }

  board.x = DATA_COMPONENTS_SECTION_LAYOUT.sets.VisualQABoard.x;
  board.y = DATA_COMPONENTS_SECTION_LAYOUT.sets.VisualQABoard.y;
  board.resize(2800, 1500);
  board.layoutMode = 'VERTICAL';
  board.counterAxisSizingMode = 'FIXED';
  board.primaryAxisSizingMode = 'AUTO'; // Hug vertical content
  board.paddingTop = 32;
  board.paddingBottom = 32;
  board.paddingLeft = 32;
  board.paddingRight = 32;
  board.itemSpacing = 24;
  board.cornerRadius = 12;
  board.clipsContent = false;

  bindFillColor(board, surfaceSubtleVar, { r: 0.97, g: 0.98, b: 0.99 });
  bindStrokeColor(board, borderDefaultVar, { r: 0.89, g: 0.91, b: 0.93 });
  board.strokeWeight = 1;

  // Header Title & Description
  let headerWrap = board.children.find(c => c.name === 'Board Header');
  if (!headerWrap) {
    headerWrap = figma.createFrame();
    headerWrap.name = 'Board Header';
    setAirdataOwnership(headerWrap, 'board-header', 'Board Header', 'frame');
    board.appendChild(headerWrap);
  }
  headerWrap.layoutMode = 'VERTICAL';
  headerWrap.layoutAlign = 'STRETCH';
  headerWrap.itemSpacing = 4;
  headerWrap.fills = [];

  let titleText = headerWrap.children.find(c => c.name === 'Title');
  if (!titleText) {
    titleText = figma.createText();
    titleText.name = 'Title';
    setAirdataOwnership(titleText, 'board-title', 'Title', 'text');
    headerWrap.appendChild(titleText);
  }
  titleText.fontName = { family: 'Airdata UI', style: 'SemiBold' };
  titleText.fontSize = 20;
  titleText.lineHeight = { value: 28, unit: 'PIXELS' };
  titleText.characters = 'Table & DataTable Visual Verification Board (Phase 06B.2C)';
  bindFillColor(titleText, textPrimaryVar, { r: 0.06, g: 0.09, b: 0.16 });

  let descText = headerWrap.children.find(c => c.name === 'Description');
  if (!descText) {
    descText = figma.createText();
    descText.name = 'Description';
    setAirdataOwnership(descText, 'board-desc', 'Description', 'text');
    headerWrap.appendChild(descText);
  }
  descText.fontName = { family: 'Airdata UI', style: 'Regular' };
  descText.fontSize = 13;
  descText.lineHeight = { value: 20, unit: 'PIXELS' };
  descText.characters = 'Comprehensive visual verification: 42 Cell helpers, 16 Row helpers with disabled dual-styling, 12 Table variants, and 24 DataTable variants covering Populated, Selectable, Loading (16px Neutral 200 skeleton), Empty (text-only 32px padding-block), and 100% width Pagination.';
  bindFillColor(descText, textSecondaryVar, { r: 0.28, g: 0.33, b: 0.41 });

  function createOrGetCard(cardName, modelTag) {
    let card = board.children.find(c => c.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === modelTag || c.name === cardName);
    if (!card) {
      card = figma.createFrame();
      card.name = cardName;
      setAirdataOwnership(card, modelTag, cardName, 'frame');
      board.appendChild(card);
    }
    card.layoutMode = 'VERTICAL';
    card.layoutAlign = 'STRETCH';
    card.counterAxisSizingMode = 'FIXED';
    card.primaryAxisSizingMode = 'AUTO';
    card.paddingTop = 20;
    card.paddingBottom = 20;
    card.paddingLeft = 24;
    card.paddingRight = 24;
    card.itemSpacing = 16;
    card.cornerRadius = 8;
    card.clipsContent = false;
    bindFillColor(card, surfaceDefaultVar, { r: 1, g: 1, b: 1 });
    bindStrokeColor(card, borderDefaultVar, { r: 0.89, g: 0.91, b: 0.93 });
    card.strokeWeight = 1;

    let cTitle = card.children.find(c => c.name === 'Card Title');
    if (!cTitle) {
      cTitle = figma.createText();
      cTitle.name = 'Card Title';
      setAirdataOwnership(cTitle, `${modelTag}-title`, 'Card Title', 'text');
      card.appendChild(cTitle);
    }
    cTitle.fontName = { family: 'Airdata UI', style: 'SemiBold' };
    cTitle.fontSize = 15;
    cTitle.lineHeight = { value: 22, unit: 'PIXELS' };
    bindFillColor(cTitle, textPrimaryVar, { r: 0.06, g: 0.09, b: 0.16 });
    return { card, cTitle };
  }

  // Card 1: Cell & Row Helpers
  const { card: card1, cTitle: title1 } = createOrGetCard('Card 1: Table Cell & Row Helpers Overview', 'qa-card-1');
  title1.characters = 'Card 1: Table Cell & Row Helpers (42 Cell Variants & 16 Row Variants)';

  let rowSpecimens = card1.children.find(c => c.name === 'Row Specimens Frame');
  if (!rowSpecimens) {
    rowSpecimens = figma.createFrame();
    rowSpecimens.name = 'Row Specimens Frame';
    setAirdataOwnership(rowSpecimens, 'card1-rows', 'Row Specimens Frame', 'frame');
    card1.appendChild(rowSpecimens);
  }
  rowSpecimens.layoutMode = 'VERTICAL';
  rowSpecimens.layoutAlign = 'STRETCH';
  rowSpecimens.itemSpacing = 8;
  rowSpecimens.fills = [];

  const rowSamples = [
    { name: 'Row 1: Default (Enabled)', bg: 'default', dis: 'false' },
    { name: 'Row 2: Striped (Enabled)', bg: 'striped', dis: 'false' },
    { name: 'Row 3: Selected (Enabled)', bg: 'selected', dis: 'false' },
    { name: 'Row 4: Selected + Disabled (Dual Styling)', bg: 'selected', dis: 'true' }
  ];

  for (const s of rowSamples) {
    let rInst = rowSpecimens.children.find(c => c.name === s.name);
    const targetName = `Background=${s.bg}, Disabled=${s.dis}, Density=comfortable`;
    const master = rowSet.children.find(c => c.name === targetName) || rowSet.children[0];
    if (!rInst) {
      rInst = master.createInstance();
      rInst.name = s.name;
      setAirdataOwnership(rInst, `qa-row-${s.bg}-${s.dis}`, s.name, 'instance');
      rowSpecimens.appendChild(rInst);
    } else if (rInst.mainComponent && rInst.mainComponent.id !== master.id) {
      if (typeof rInst.swapComponent === 'function') rInst.swapComponent(master);
    }
    rInst.resize(720, 44);
  }

  // Card 2: Table Matrix
  const { card: card2, cTitle: title2 } = createOrGetCard('Card 2: Table Component Matrix', 'qa-card-2');
  title2.characters = 'Card 2: Table Component Matrix (Size sm/md/lg x Density comfortable/compact x Striped)';

  let tableSpecimens = card2.children.find(c => c.name === 'Table Specimens Grid');
  if (!tableSpecimens) {
    tableSpecimens = figma.createFrame();
    tableSpecimens.name = 'Table Specimens Grid';
    setAirdataOwnership(tableSpecimens, 'card2-tables', 'Table Specimens Grid', 'frame');
    card2.appendChild(tableSpecimens);
  }
  tableSpecimens.layoutMode = 'HORIZONTAL';
  tableSpecimens.layoutAlign = 'STRETCH';
  tableSpecimens.itemSpacing = 24;
  tableSpecimens.fills = [];

  const tableSamples = [
    { name: 'Table: sm comfortable', size: 'sm', den: 'comfortable', str: 'false' },
    { name: 'Table: md comfortable striped', size: 'md', den: 'comfortable', str: 'true' },
    { name: 'Table: md compact', size: 'md', den: 'compact', str: 'false' },
    { name: 'Table: lg comfortable striped', size: 'lg', den: 'comfortable', str: 'true' }
  ];

  for (const ts of tableSamples) {
    let tInst = tableSpecimens.children.find(c => c.name === ts.name);
    const targetName = `Size=${ts.size}, Density=${ts.den}, Striped=${ts.str}`;
    const master = tableSet.children.find(c => c.name === targetName) || tableSet.children[0];
    if (!tInst) {
      tInst = master.createInstance();
      tInst.name = ts.name;
      setAirdataOwnership(tInst, `qa-table-${ts.size}-${ts.den}`, ts.name, 'instance');
      tableSpecimens.appendChild(tInst);
    } else if (tInst.mainComponent && tInst.mainComponent.id !== master.id) {
      if (typeof tInst.swapComponent === 'function') tInst.swapComponent(master);
    }
    tInst.resize(640, 240);
  }

  // Card 3: DataTable States & Selection Matrix
  const { card: card3, cTitle: title3 } = createOrGetCard('Card 3: DataTable States & Selection Matrix', 'qa-card-3');
  title3.characters = 'Card 3: DataTable States & Selection Matrix (Populated, Loading, Empty, Paginated)';

  let dtSpecimens = card3.children.find(c => c.name === 'DataTable Specimens Grid');
  if (!dtSpecimens) {
    dtSpecimens = figma.createFrame();
    dtSpecimens.name = 'DataTable Specimens Grid';
    setAirdataOwnership(dtSpecimens, 'card3-dts', 'DataTable Specimens Grid', 'frame');
    card3.appendChild(dtSpecimens);
  }
  dtSpecimens.layoutMode = 'HORIZONTAL';
  dtSpecimens.layoutAlign = 'STRETCH';
  dtSpecimens.itemSpacing = 24;
  dtSpecimens.fills = [];

  const dtSamples = [
    { name: 'DataTable: Populated Selectable Paginated', state: 'populated', sel: 'true', pag: 'true', den: 'comfortable' },
    { name: 'DataTable: Loading Skeleton (16px Neutral 200)', state: 'loading', sel: 'true', pag: 'false', den: 'comfortable' },
    { name: 'DataTable: Empty State (32px padding-block)', state: 'empty', sel: 'false', pag: 'false', den: 'comfortable' }
  ];

  for (const ds of dtSamples) {
    let dInst = dtSpecimens.children.find(c => c.name === ds.name);
    const targetName = `State=${ds.state}, Selectable=${ds.sel}, Pagination=${ds.pag}, Density=${ds.den}`;
    const master = dataTableSet.children.find(c => c.name === targetName) || dataTableSet.children[0];
    if (!dInst) {
      dInst = master.createInstance();
      dInst.name = ds.name;
      setAirdataOwnership(dInst, `qa-dt-${ds.state}`, ds.name, 'instance');
      dtSpecimens.appendChild(dInst);
    } else if (dInst.mainComponent && dInst.mainComponent.id !== master.id) {
      if (typeof dInst.swapComponent === 'function') dInst.swapComponent(master);
    }
    dInst.resize(760, 360);
  }

  return board;
}

// =========================================================================
// 6. PREFLIGHT, IMPORTER & AUDIT FOR DATA COMPONENTS
// =========================================================================

async function runDataComponentsPreflight() {
  checkEnvironment();
  const blockingIssues = [];
  const targetPage = figma.currentPage;

  // 1. Verify foundations prerequisite
  let collections = [];
  try {
    collections = typeof figma.variables.getLocalVariableCollectionsAsync === 'function'
      ? await figma.variables.getLocalVariableCollectionsAsync()
      : figma.variables.getLocalVariableCollections();
  } catch (e) {
    collections = [];
  }

  let totalVariables = 0;
  let allVars = [];
  try {
    allVars = typeof figma.variables.getLocalVariablesAsync === 'function'
      ? await figma.variables.getLocalVariablesAsync()
      : figma.variables.getLocalVariables();
    totalVariables = allVars ? allVars.length : 0;
  } catch (e) {
    allVars = [];
    totalVariables = 0;
  }

  const collectionsFound = collections ? collections.length : 0;
  const foundationsValid = collectionsFound >= 3 && totalVariables >= 320;
  if (!foundationsValid) {
    blockingIssues.push(`Foundations prerequisite missing: Found ${collectionsFound}/3 collections, ${totalVariables}/337 variables. Please run Foundations Import first.`);
  }

  // 1B. Verify required semantic and primitive variables
  const varNames = (allVars || []).map(v => v.name);
  const requiredVarPatterns = [
    'Text / Primary',
    'Text / Secondary',
    'Text / Tertiary',
    'Text / Disabled',
    'Brand / Primary',
    'Border / Default'
  ];
  for (const pat of requiredVarPatterns) {
    const found = varNames.some(vn => vn.includes(pat));
    if (!found) {
      blockingIssues.push(`Required variable missing matching pattern "${pat}". Please ensure Design System foundations are fully imported.`);
    }
  }

  // 1C. Verify required fonts without swallowing errors
  const requiredFonts = [
    { family: 'Airdata UI', style: 'Regular' },
    { family: 'Airdata UI', style: 'SemiBold' },
    { family: 'Inter', style: 'Regular' }
  ];
  for (const font of requiredFonts) {
    try {
      if (typeof figma.loadFontAsync === 'function') {
        await figma.loadFontAsync(font);
      }
    } catch (err) {
      blockingIssues.push(`Required font unavailable: ${font.family} ${font.style} (${err && err.message ? err.message : String(err)})`);
    }
  }

  // 2A. Verify basic components (Checkbox prerequisite)
  const basicSetMap = findBasicComponentSets(targetPage);
  const recognizedBasicSets = Array.from(basicSetMap.values()).filter(e => e.node && e.node.type === 'COMPONENT_SET' && e.isManaged);
  const hasCheckbox = recognizedBasicSets.some(e => e.name === 'Checkbox');

  if (!hasCheckbox) {
    blockingIssues.push('Phase 06B.1 prerequisite missing: Checkbox component set not found. Please run Icons & Basic Components Import first.');
  }

  // 2B. Verify navigation components (Pagination prerequisite)
  const navSetMap = findNavOverlaysComponentSets(targetPage);
  const recognizedNavSets = Array.from(navSetMap.values()).filter(e => e.node && e.node.type === 'COMPONENT_SET' && e.isManaged);
  const hasPagination = recognizedNavSets.some(e => e.name === 'Pagination');

  if (!hasPagination) {
    blockingIssues.push('Phase 06B.2 prerequisite missing: Pagination component set not found. Please run Navigation & Overlays Import first.');
  }

  // 3. Collision protection: Check for unmanaged/scratch nodes with matching component set names or scratch sections
  const dataFamilies = [
    { name: 'Table / Cell', variants: 42 },
    { name: 'Table / Row', variants: 16 },
    { name: 'Table', variants: 12 },
    { name: 'DataTable', variants: 24 }
  ];
  const targetNames = dataFamilies.map(f => f.name);
  const scratchSectionNames = [
    'Airdata Design System / Table Helper Test',
    'Airdata Design System / Spike 06B.2C'
  ];
  const collisions = [];
  const canvasNodes = collectCanvasNodes(targetPage, 4);

  for (let i = 0; i < canvasNodes.length; i++) {
    const item = canvasNodes[i];
    const node = item.node;

    // Check for target component sets that are unmanaged or have foreign source ID
    if (targetNames.indexOf(node.name) !== -1) {
      const isManaged = isAirdataManaged(node);
      const expectedId = DATA_COMPONENT_EXPECTED_SOURCE_IDS[node.name];
      const sourceId = typeof node.getPluginData === 'function' ? node.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) : '';
      if (!isManaged || sourceId !== expectedId) {
        collisions.push(`Blocked by scratch/unmanaged collision: Found existing "${node.name}" (${node.type}) at "${item.parentHierarchy}" not owned by Phase 06B.2C Data Components plugin. Airdata importer will not adopt or overwrite foreign/scratch nodes. Test file procedure: (1) If keeping scratch helpers or spike benches for comparison, move them or their section to a separate archive page (e.g. "Archive / Scratch Spike"). (2) Or if no longer needed, delete the scratch nodes from the active page. (3) Re-run Data Components Preflight on the active page.`);
      }
    }

    // Check for scratch helper sections
    if (scratchSectionNames.indexOf(node.name) !== -1) {
      const isManaged = isAirdataManaged(node);
      const sourceId = typeof node.getPluginData === 'function' ? node.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) : '';
      if (!isManaged || sourceId !== DATA_COMPONENTS_SECTION_LAYOUT.sectionSourceId) {
        collisions.push(`Blocked by scratch/unmanaged collision: Found existing scratch section "${node.name}" at "${item.parentHierarchy}". Airdata importer will not adopt or overwrite foreign/scratch sections. Test file procedure: (1) If keeping scratch helpers or spike benches for comparison, move them or their section to a separate archive page (e.g. "Archive / Scratch Spike"). (2) Or if no longer needed, delete the scratch nodes from the active page. (3) Re-run Data Components Preflight on the active page.`);
      }
    }
  }

  if (collisions.length > 0) {
    for (const c of collisions) {
      blockingIssues.push(c);
    }
  }

  const occupied = getOccupiedCanvasBounds(targetPage);
  const plannedSectionY = occupied.hasNodes ? Math.max(occupied.maxY + 120, 5200) : 5200;
  const readyToImport = blockingIssues.length === 0;

  return {
    readyToImport: readyToImport,
    blockingIssues: blockingIssues,
    collisions: collisions,
    prerequisites: {
      foundationsValid: foundationsValid,
      basicSetsValid: hasCheckbox,
      navSetsValid: hasPagination
    },
    plan: {
      scope: 'Data Components (Phase 06B.2C: Table & DataTable)',
      section: DATA_COMPONENTS_SECTION_LAYOUT.sectionName,
      sectionBounds: { x: 0, y: plannedSectionY, width: DATA_COMPONENTS_SECTION_LAYOUT.minWidth, height: DATA_COMPONENTS_SECTION_LAYOUT.minHeight },
      families: dataFamilies,
      totalComponentSets: 4,
      totalVariants: 94
    }
  };
}

async function runDataComponentsImport(progressCallback) {
  checkEnvironment();
  const startTime = Date.now();
  const targetPage = figma.currentPage;

  const preflight = await runDataComponentsPreflight();
  if (!preflight.readyToImport) {
    throw new Error('Preflight checks failed: ' + preflight.blockingIssues.join('; '));
  }

  const notify = (compName, currentIdx, totalIdx, msg) => {
    if (typeof progressCallback === 'function') {
      progressCallback({
        component: compName,
        current: currentIdx,
        total: totalIdx,
        percent: Math.round((currentIdx / totalIdx) * 100),
        message: msg
      });
    }
  };

  // Safe font loading before canvas mutation (do not swallow errors)
  for (const font of [
    { family: 'Inter', style: 'Regular' },
    { family: 'Airdata UI', style: 'Regular' },
    { family: 'Airdata UI', style: 'SemiBold' }
  ]) {
    await figma.loadFontAsync(font);
  }

  let allVariables = [];
  try {
    allVariables = typeof figma.variables.getLocalVariablesAsync === 'function'
      ? await figma.variables.getLocalVariablesAsync()
      : figma.variables.getLocalVariables();
  } catch (e) {
    allVariables = [];
  }
  const varMap = new Map();
  for (const v of allVariables) {
    varMap.set(v.name, v);
  }

  const basicSetMap = findBasicComponentSets(targetPage);
  const checkboxSetEntry = basicSetMap.get('Checkbox');
  const checkboxSet = checkboxSetEntry ? checkboxSetEntry.node : null;

  const navSetMap = findNavOverlaysComponentSets(targetPage);
  const paginationSetEntry = navSetMap.get('Pagination');
  const paginationSet = paginationSetEntry ? paginationSetEntry.node : null;

  // Reconcile Section
  notify('Section', 0, 5, 'Reconciling Data Components section hierarchy...');
  const sectionRecon = await reconcileDataComponentsSectionHierarchy(targetPage);
  const dataSection = sectionRecon.section;

  // 1. Table / Cell
  notify('Table / Cell', 1, 5, 'Building Table / Cell component set (42 variants)...');
  const cellSet = await buildOrReconcileCellSet(dataSection, varMap);

  // 2. Table / Row
  notify('Table / Row', 2, 5, 'Building Table / Row component set (16 variants)...');
  const rowSet = await buildOrReconcileRowSet(dataSection, cellSet, varMap);

  // 3. Table
  notify('Table', 3, 5, 'Building Table component set (12 variants)...');
  const tableSet = await buildOrReconcileTableSet(dataSection, cellSet, rowSet, varMap);

  // 4. DataTable
  notify('DataTable', 4, 5, 'Building DataTable component set (24 variants)...');
  const dataTableSet = await buildOrReconcileDataTableSet(dataSection, cellSet, rowSet, checkboxSet, paginationSet, varMap);

  // 5. Visual QA Board
  notify('Visual QA Board', 5, 5, 'Building Table & DataTable Visual QA Board...');
  const qaBoard = await buildDataComponentsVisualQABoard(dataSection, cellSet, rowSet, tableSet, dataTableSet, checkboxSet, paginationSet, varMap);

  const durationMs = Date.now() - startTime;

  return {
    success: true,
    message: 'Data Components imported successfully: 4 component sets (94 variants) and 1 Visual QA Board.',
    durationMs: durationMs,
    stats: {
      componentSets: 4,
      variants: 94,
      cellVariants: 42,
      rowVariants: 16,
      tableVariants: 12,
      dataTableVariants: 24,
      qaBoardSpecimens: 11
    }
  };
}

async function runDataComponentsAudit() {
  checkEnvironment();
  const targetPage = figma.currentPage;
  const checks = [];

  const addCheck = (id, name, passed, details) => {
    checks.push({ id, name, passed, details });
  };

  // 1. Section verification
  const allSections = (targetPage.children || []).filter(c =>
    (c.type === 'SECTION' || c.type === 'FRAME') &&
    (c.name === DATA_COMPONENTS_SECTION_LAYOUT.sectionName ||
     (typeof c.getPluginData === 'function' && c.getPluginData(PLUGIN_DATA_KEYS.SOURCE_ID) === DATA_COMPONENTS_SECTION_LAYOUT.sectionSourceId))
  );
  const dataSection = allSections[0] || null;

  addCheck('data-section-exists', 'Data Components Section exists on active page', dataSection !== null,
    dataSection ? `Found section "${dataSection.name}" at Y=${Math.round(dataSection.y)}` : 'Section missing');

  // 2. Component Sets presence
  const dataSetMap = findDataComponentSets(targetPage);
  const cellEntry = dataSetMap.get('Table / Cell');
  const rowEntry = dataSetMap.get('Table / Row');
  const tableEntry = dataSetMap.get('Table');
  const dtEntry = dataSetMap.get('DataTable');

  addCheck('cell-set-exists', 'Table / Cell component set exists with 42 variants',
    cellEntry && cellEntry.node && cellEntry.variantsCount === 42,
    cellEntry ? `Found Table / Cell with ${cellEntry.variantsCount}/42 variants` : 'Missing Table / Cell');

  addCheck('row-set-exists', 'Table / Row component set exists with 16 variants',
    rowEntry && rowEntry.node && rowEntry.variantsCount === 16,
    rowEntry ? `Found Table / Row with ${rowEntry.variantsCount}/16 variants` : 'Missing Table / Row');

  addCheck('table-set-exists', 'Table component set exists with 12 variants',
    tableEntry && tableEntry.node && tableEntry.variantsCount === 12,
    tableEntry ? `Found Table with ${tableEntry.variantsCount}/12 variants` : 'Missing Table');

  addCheck('data-table-set-exists', 'DataTable component set exists with 24 variants',
    dtEntry && dtEntry.node && dtEntry.variantsCount === 24,
    dtEntry ? `Found DataTable with ${dtEntry.variantsCount}/24 variants` : 'Missing DataTable');

  // 3. Transparent fills on Cell
  let cellTransparent = true;
  if (cellEntry && cellEntry.node && cellEntry.node.children) {
    for (const v of cellEntry.node.children) {
      if (v.fills && v.fills.length > 0) {
        cellTransparent = false;
        break;
      }
    }
  }
  addCheck('cell-transparent-fills', '100% of Table / Cell variants have transparent fills', cellTransparent,
    cellTransparent ? 'All 42 cell variants have fills = []' : 'Some cell variants have opaque fills');

  // 4. Bottom-only strokes on Cell
  let cellBottomOnly = true;
  if (cellEntry && cellEntry.node && cellEntry.node.children) {
    for (const v of cellEntry.node.children) {
      if (v.strokeBottomWeight !== 1 || v.strokeTopWeight !== 0 || v.strokeLeftWeight !== 0 || v.strokeRightWeight !== 0) {
        cellBottomOnly = false;
        break;
      }
    }
  }
  addCheck('cell-bottom-strokes', 'Table / Cell uses bottom-only dividers per Table.css', cellBottomOnly,
    cellBottomOnly ? 'All 42 cell variants use strokeBottomWeight=1 and top/left/right=0' : 'Some cells have 4-sided strokes');

  // 5. Zero strokes on Row
  let rowZeroStrokes = true;
  if (rowEntry && rowEntry.node && rowEntry.node.children) {
    for (const v of rowEntry.node.children) {
      if (v.strokes && v.strokes.length > 0) {
        rowZeroStrokes = false;
        break;
      }
    }
  }
  addCheck('row-zero-strokes', 'Table / Row has zero strokes (eliminates doubled borders)', rowZeroStrokes,
    rowZeroStrokes ? 'All 16 row variants have strokes = []' : 'Some row variants have frame strokes');

  // 6. Visual QA Board presence
  const board = dataSection ? (dataSection.children || []).find(c => c.name === 'Table & DataTable Visual QA Board') : null;
  addCheck('qa-board-exists', 'Table & DataTable Visual QA Board generated and intact', board !== null,
    board ? `Found Visual QA Board with ${board.children ? board.children.length : 0} children` : 'QA Board missing');

  const passedCount = checks.filter(c => c.passed).length;
  const totalChecks = checks.length;

  return {
    passed: passedCount === totalChecks,
    passedCount: passedCount,
    totalChecks: totalChecks,
    checks: checks
  };
}
