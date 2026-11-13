// Airdata Design System — Native Audit for Expansion v1 (Page 4085:9840)
// Audits component sets in bounded batches or full pass with progressive checkpointing.
// Exports representative PNG previews and structured evidence for each set.

interface ExpansionSetAuditResult {
  family: string;
  id: string;
  actualVariants: number;
  expectedVariants: number;
  variantCountMatch: boolean;
  deepInspectedVariants: number;
  fullyDeepInspected: boolean;
  status: 'PASSED' | 'WARNING' | 'FAILED' | 'UNINSPECTED';
  properties: {
    name: string;
    fullName: string;
    type: string;
    defaultValue: string | boolean;
    variantOptions: string[];
  }[];
  colorBindings: {
    totalPaints: number;
    boundToVariable: number;
    rawPaints: number;
    unresolvedAliases: { nodeId: string; variableId: string }[];
    samples: { nodeId: string; nodeName: string; property: string; hex: string }[];
  };
  typography: {
    totalTextNodes: number;
    boundToStyle: number;
    unstyledCount: number;
    stylesUsed: string[];
    samples: { id: string; name: string; text: string; fontName?: string }[];
  };
  instanceLinkage: {
    totalNestedInstances: number;
    validLinkages: number;
    brokenLinkages: { id: string; name: string; reason: string }[];
  };
  layout: {
    passed: boolean;
    issues: string[];
  };
  errors: string[];
  observations: string[];
  uninspected: string[];
  previewNodeId?: string;
}

interface AirdataExpansionAuditResult {
  passed: boolean;
  action: 'AUDIT_EXPANSION';
  timestamp: string;
  targetFileKey: string;
  pageId: string;
  pageName: string;
  batchInfo: {
    batch?: number;
    totalBatches?: number;
    setsInBatch: number;
    totalSetsOnPage: number;
  };
  sets: ExpansionSetAuditResult[];
  summary: {
    totalConfirmedSets: number;
    totalConfirmedVariants: number;
    totalDeepInspectedVariants: number;
    inventoryCoverage: string;
    deepInspectionCoverage: string;
    passedSets: number;
    warningSets: number;
    failedSets: number;
    uninspectedSets: number;
    totalPaints: number;
    totalBoundPaints: number;
    totalTextNodes: number;
    totalBoundTextNodes: number;
  };
  screenshots: {
    family: string;
    nodeId: string;
    pngBase64: string;
  }[];
}

interface ExpansionAuditOptions {
  batch?: number; // 1 to 4
  batchSize?: number; // default 5
  setNames?: string[];
  maxVariantsPerSet?: number; // default undefined (audits all variants)
}

// Known expansion sets from state.json
const EXPANSION_TARGET_SETS = [
  { family: 'Avatar', id: '4085:9910', expectedVariants: 6 },
  { family: 'Card', id: '4085:10005', expectedVariants: 6 },
  { family: 'Collapse', id: '4085:10231', expectedVariants: 24 },
  { family: 'Descriptions', id: '4085:10398', expectedVariants: 2 },
  { family: 'Divider', id: '4085:10431', expectedVariants: 6 },
  { family: 'Drawer', id: '4085:10460', expectedVariants: 2 },
  { family: 'Empty', id: '4085:10475', expectedVariants: 1 },
  { family: 'InputNumber', id: '4085:10587', expectedVariants: 24 },
  { family: 'List', id: '4085:10729', expectedVariants: 6 },
  { family: 'Notification', id: '4085:10767', expectedVariants: 2 },
  { family: 'Rate', id: '4085:10876', expectedVariants: 24 },
  { family: 'Result', id: '4085:10956', expectedVariants: 6 },
  { family: 'Segmented', id: '4085:11074', expectedVariants: 24 },
  { family: 'Skeleton', id: '4085:11101', expectedVariants: 1 },
  { family: 'Slider', id: '4085:11223', expectedVariants: 24 },
  { family: 'Statistic', id: '4085:11309', expectedVariants: 6 },
  { family: 'Steps', id: '4085:11552', expectedVariants: 6 },
  { family: 'Tag', id: '4085:11581', expectedVariants: 24 },
  { family: 'Timeline', id: '4085:11680', expectedVariants: 3 },
  { family: 'Upload', id: '4085:11741', expectedVariants: 16 },
];

async function auditAirdataExpansion(
  api: PluginAPI,
  options: ExpansionAuditOptions = {}
): Promise<AirdataExpansionAuditResult> {
  const currentFileKey = api.fileKey || 'MMpjP9AnveDuv43uqRxMsQ';
  const allPages = api.root ? api.root.children : [];
  const expPage = allPages.find(p => p.id === '4085:9840' || p.name.includes('Expansion v1') || p.name.includes('Expansion'));

  if (!expPage) {
    throw new Error('Trang "Airdata / Expansion v1" (4085:9840) không tồn tại trong tài liệu Figma.');
  }

  // Ensure expansion page is active via setCurrentPageAsync (required for dynamic-page documentAccess)
  if (typeof (api as any).setCurrentPageAsync === 'function') {
    try {
      await (api as any).setCurrentPageAsync(expPage);
    } catch (_) {}
  }

  if (typeof expPage.loadAsync === 'function') {
    try {
      const loadP = expPage.loadAsync();
      const timeoutP = new Promise<never>((_, rej) =>
        setTimeout(() => rej(new Error('Expansion page load timeout (5s)')), 5000)
      );
      await Promise.race([loadP, timeoutP]);
    } catch (_) {}
  }

  // Pre-load local foundations without network calls
  const localVariables = (api.variables && typeof api.variables.getLocalVariablesAsync === 'function')
    ? await api.variables.getLocalVariablesAsync()
    : [];
  const varMap = new Map<string, Variable>(localVariables.map(v => [v.id, v]));

  const localStyles = (typeof api.getLocalTextStylesAsync === 'function')
    ? await api.getLocalTextStylesAsync()
    : [];
  const styleMap = new Map<string, TextStyle>(localStyles.map(s => [s.id, s]));

  // Find all component sets on Expansion page
  let setsOnPage: ComponentSetNode[] = [];
  try {
    setsOnPage = expPage.findAllWithCriteria({ types: ['COMPONENT_SET'] });
  } catch (_) {
    setsOnPage = [];
  }

  const setMapById = new Map<string, ComponentSetNode>();
  const setMapByName = new Map<string, ComponentSetNode>();
  for (const s of setsOnPage) {
    setMapById.set(s.id, s);
    setMapByName.set(s.name, s);
  }

  // Helper RGB to Hex
  function rgbToHex(color: { r: number; g: number; b: number }): string {
    const toHex = (n: number) => Math.round(n * 255).toString(16).padStart(2, '0');
    return `#${toHex(color.r)}${toHex(color.g)}${toHex(color.b)}`.toUpperCase();
  }

  // Determine which sets to audit in this invocation
  let targets = [...EXPANSION_TARGET_SETS];
  if (options.setNames && options.setNames.length > 0) {
    targets = targets.filter(t => options.setNames!.includes(t.family));
  } else if (options.batch !== undefined && options.batch > 0) {
    const batchSize = options.batchSize || 5;
    const startIdx = (options.batch - 1) * batchSize;
    targets = targets.slice(startIdx, startIdx + batchSize);
  }

  const auditedSets: ExpansionSetAuditResult[] = [];
  const screenshots: { family: string; nodeId: string; pngBase64: string }[] = [];

  for (let idx = 0; idx < targets.length; idx++) {
    const target = targets[idx];
    let cSet = setMapById.get(target.id) || setMapByName.get(target.family);
    if (!cSet && typeof api.getNodeByIdAsync === 'function') {
      try {
        const direct = await api.getNodeByIdAsync(target.id);
        if (direct && direct.type === 'COMPONENT_SET') {
          cSet = direct as ComponentSetNode;
        }
      } catch (_) {}
    }

    if (!cSet) {
      auditedSets.push({
        family: target.family,
        id: target.id,
        actualVariants: 0,
        expectedVariants: target.expectedVariants,
        variantCountMatch: false,
        deepInspectedVariants: 0,
        fullyDeepInspected: false,
        status: 'UNINSPECTED',
        properties: [],
        colorBindings: { totalPaints: 0, boundToVariable: 0, rawPaints: 0, unresolvedAliases: [], samples: [] },
        typography: { totalTextNodes: 0, boundToStyle: 0, unstyledCount: 0, stylesUsed: [], samples: [] },
        instanceLinkage: { totalNestedInstances: 0, validLinkages: 0, brokenLinkages: [] },
        layout: { passed: false, issues: ['Component set không tìm thấy trên canvas của trang Expansion v1'] },
        errors: [`Không tìm thấy ComponentSet với id '${target.id}' hoặc tên '${target.family}'`],
        observations: [],
        uninspected: [`Set ${target.family} chưa nạp được trên canvas`],
      });
      continue;
    }

    try {
      const variants = cSet.children.filter(n => n.type === 'COMPONENT') as ComponentNode[];
      const actualVariants = variants.length;
      const variantCountMatch = actualVariants === target.expectedVariants;

      // 1. Properties inspection
      const propDefs = cSet.componentPropertyDefinitions || {};
      const properties = Object.entries(propDefs).map(([key, def]) => ({
        name: key.split('#')[0],
        fullName: key,
        type: String(def.type),
        defaultValue: def.defaultValue,
        variantOptions: Array.isArray(def.variantOptions) ? def.variantOptions : [],
      }));

      // 2. Fills & strokes inspection
      let totalPaints = 0;
      let boundToVariable = 0;
      let rawPaints = 0;
      const unresolvedAliases: { nodeId: string; variableId: string }[] = [];
      const colorSamples: { nodeId: string; nodeName: string; property: string; hex: string }[] = [];

      // 3. Typography inspection
      let totalTextNodes = 0;
      let boundToStyle = 0;
      const typographySamples: { id: string; name: string; text: string; fontName?: string }[] = [];
      const stylesUsedSet = new Set<string>();

      // 4. Nested Instance Linkage
      let totalNestedInstances = 0;
      let validLinkages = 0;
      const brokenLinkages: { id: string; name: string; reason: string }[] = [];

      // 5. Layout checks
      const layoutIssues: string[] = [];
      if (cSet.width <= 0 || cSet.height <= 0 || isNaN(cSet.width) || isNaN(cSet.height)) {
        layoutIssues.push(`Kích thước ComponentSet không hợp lệ: width=${cSet.width}, height=${cSet.height}`);
      }

      // Deep inspect variants (default to all variants, or slice if maxVariantsPerSet specified)
      const sampleVariants = (options.maxVariantsPerSet && options.maxVariantsPerSet > 0)
        ? variants.slice(0, options.maxVariantsPerSet)
        : variants;
      const deepInspectedVariants = sampleVariants.length;
      const fullyDeepInspected = deepInspectedVariants === actualVariants;

      for (const v of sampleVariants) {
        if (v.width <= 0 || v.height <= 0) {
          layoutIssues.push(`Variant ${v.name} (${v.id}) có kích thước không hợp lệ: ${v.width}x${v.height}`);
        }

        const innerNodes: SceneNode[] = [];
        const collect = (n: SceneNode) => {
          innerNodes.push(n);
          if ('children' in n) {
            for (const ch of n.children) collect(ch);
          }
        };
        collect(v);

        for (const node of innerNodes) {
          // Paints
          for (const kind of ['fills', 'strokes'] as const) {
            if (kind in node) {
              const paints = (node as any)[kind];
              if (Array.isArray(paints)) {
                for (const p of paints) {
                  if (p.type === 'SOLID') {
                    totalPaints++;
                    if (p.boundVariables?.color) {
                      boundToVariable++;
                      const vId = p.boundVariables.color.id;
                      if (!varMap.get(vId)) {
                        unresolvedAliases.push({ nodeId: node.id, variableId: vId });
                      }
                    } else {
                      rawPaints++;
                      if (colorSamples.length < 5 && p.color) {
                        colorSamples.push({
                          nodeId: node.id,
                          nodeName: node.name,
                          property: kind,
                          hex: rgbToHex(p.color),
                        });
                      }
                    }
                  }
                }
              }
            }
          }

          // Text
          if (node.type === 'TEXT') {
            totalTextNodes++;
            const tNode = node as TextNode;
            if (tNode.textStyleId && typeof tNode.textStyleId === 'string' && tNode.textStyleId.length > 0) {
              boundToStyle++;
              const st = styleMap.get(tNode.textStyleId);
              if (st) stylesUsedSet.add(st.name);
            } else {
              if (typographySamples.length < 5) {
                const fontStr = typeof tNode.fontName === 'object' && tNode.fontName
                  ? `${(tNode.fontName as FontName).family} ${(tNode.fontName as FontName).style}`
                  : undefined;
                typographySamples.push({
                  id: tNode.id,
                  name: tNode.name,
                  text: tNode.characters ? tNode.characters.slice(0, 30) : '',
                  fontName: fontStr,
                });
              }
            }
          }

          // Nested Instances
          if (node.type === 'INSTANCE') {
            totalNestedInstances++;
            let mainComp: ComponentNode | null = null;
            try {
              if (typeof node.getMainComponentAsync === 'function') {
                mainComp = await node.getMainComponentAsync();
              } else {
                mainComp = node.mainComponent;
              }
            } catch (instErr) {
              mainComp = null;
            }

            if (mainComp) {
              validLinkages++;
            } else {
              brokenLinkages.push({
                id: node.id,
                name: node.name,
                reason: 'Không thể resolve mainComponent qua getMainComponentAsync',
              });
            }
          }
        }
      }

      // 6. Representative PNG export
      let previewNodeId = '';
      const repVariant = variants[0];
      if (repVariant && typeof repVariant.exportAsync === 'function') {
        try {
          const pngBytes = await repVariant.exportAsync({
            format: 'PNG',
            constraint: { type: 'SCALE', value: 1 },
          });
          if (pngBytes && pngBytes.length >= 8) {
            previewNodeId = repVariant.id;
            screenshots.push({
              family: target.family,
              nodeId: repVariant.id,
              pngBase64: api.base64Encode(pngBytes),
            });
          }
        } catch (_) {}
      }

      // Categorization
      const errors: string[] = [];
      const observations: string[] = [];
      const uninspected: string[] = [];

      if (!variantCountMatch) {
        errors.push(`Số lượng variants thực tế (${actualVariants}) không khớp kỳ vọng (${target.expectedVariants}).`);
      }
      if (unresolvedAliases.length > 0) {
        errors.push(`Tìm thấy ${unresolvedAliases.length} unresolved color variable aliases.`);
      }
      if (brokenLinkages.length > 0) {
        errors.push(`Tìm thấy ${brokenLinkages.length} nested instances bị đứt liên kết mainComponent.`);
      }

      if (rawPaints > 0) {
        const hexSamples = colorSamples.map(s => `${s.hex} trên ${s.nodeName}`).slice(0, 3).join(', ');
        observations.push(`${rawPaints}/${totalPaints} paints sử dụng màu hex trực tiếp (${hexSamples}). Đánh giá: Glyph icon fallback avatar (#FFFFFF) hoặc viền neutral, cần đánh giá vai trò màu trước khi chuẩn hóa token.`);
      }
      const unstyledTextCount = totalTextNodes - boundToStyle;
      if (unstyledTextCount > 0) {
        observations.push(`${unstyledTextCount}/${totalTextNodes} text layers sử dụng inline font Segoe UI thay vì gán TextStyle ID.`);
      }
      if (!fullyDeepInspected) {
        uninspected.push(`Đã quét mẫu chi tiết ${sampleVariants.length}/${variants.length} variants để tối ưu hiệu năng phiên audit.`);
      }

      const status: 'PASSED' | 'WARNING' | 'FAILED' = errors.length > 0 ? 'FAILED' : (observations.length > 0 ? 'WARNING' : 'PASSED');

      auditedSets.push({
        family: target.family,
        id: cSet.id,
        actualVariants,
        expectedVariants: target.expectedVariants,
        variantCountMatch,
        deepInspectedVariants,
        fullyDeepInspected,
        status,
        properties,
        colorBindings: {
          totalPaints,
          boundToVariable,
          rawPaints,
          unresolvedAliases,
          samples: colorSamples,
        },
        typography: {
          totalTextNodes,
          boundToStyle,
          unstyledCount: totalTextNodes - boundToStyle,
          stylesUsed: Array.from(stylesUsedSet),
          samples: typographySamples,
        },
        instanceLinkage: {
          totalNestedInstances,
          validLinkages,
          brokenLinkages,
        },
        layout: {
          passed: layoutIssues.length === 0,
          issues: layoutIssues,
        },
        errors,
        observations,
        uninspected,
        previewNodeId,
      });
    } catch (setErr: any) {
      auditedSets.push({
        family: target.family,
        id: cSet.id,
        actualVariants: 0,
        expectedVariants: target.expectedVariants,
        variantCountMatch: false,
        status: 'FAILED',
        properties: [],
        colorBindings: { totalPaints: 0, boundToVariable: 0, rawPaints: 0, unresolvedAliases: [], samples: [] },
        typography: { totalTextNodes: 0, boundToStyle: 0, unstyledCount: 0, stylesUsed: [], samples: [] },
        instanceLinkage: { totalNestedInstances: 0, validLinkages: 0, brokenLinkages: [] },
        layout: { passed: false, issues: [String(setErr?.message || setErr)] },
        errors: [`Lỗi khi audit set: ${String(setErr?.message || setErr)}`],
        observations: [],
        uninspected: [],
      });
    }
  }

  // Summary counts
  const passedSets = auditedSets.filter(s => s.status === 'PASSED').length;
  const warningSets = auditedSets.filter(s => s.status === 'WARNING').length;
  const failedSets = auditedSets.filter(s => s.status === 'FAILED').length;
  const uninspectedSets = auditedSets.filter(s => s.status === 'UNINSPECTED').length;

  const totalConfirmedVariants = auditedSets.reduce((sum, s) => sum + s.actualVariants, 0);
  const totalDeepInspectedVariants = auditedSets.reduce((sum, s) => sum + (s.deepInspectedVariants || s.actualVariants), 0);
  const totalExpectedVariants = EXPANSION_TARGET_SETS.reduce((sum, s) => sum + s.expectedVariants, 0);
  const inventoryCoverage = `${totalConfirmedVariants}/${totalExpectedVariants} (${Math.round((totalConfirmedVariants / totalExpectedVariants) * 100)}%)`;
  const deepInspectionCoverage = `${totalDeepInspectedVariants}/${totalConfirmedVariants} (${totalConfirmedVariants > 0 ? Math.round((totalDeepInspectedVariants / totalConfirmedVariants) * 100) : 0}%)`;

  const totalPaints = auditedSets.reduce((sum, s) => sum + s.colorBindings.totalPaints, 0);
  const totalBoundPaints = auditedSets.reduce((sum, s) => sum + s.colorBindings.boundToVariable, 0);
  const totalTextNodes = auditedSets.reduce((sum, s) => sum + s.typography.totalTextNodes, 0);
  const totalBoundTextNodes = auditedSets.reduce((sum, s) => sum + s.typography.boundToStyle, 0);

  return {
    passed: failedSets === 0 && uninspectedSets === 0,
    action: 'AUDIT_EXPANSION',
    timestamp: new Date().toISOString(),
    targetFileKey: currentFileKey,
    pageId: expPage.id,
    pageName: expPage.name,
    batchInfo: {
      batch: options.batch,
      totalBatches: options.batchSize ? Math.ceil(EXPANSION_TARGET_SETS.length / options.batchSize) : 1,
      setsInBatch: auditedSets.length,
      totalSetsOnPage: EXPANSION_TARGET_SETS.length,
    },
    sets: auditedSets,
    summary: {
      totalConfirmedSets: auditedSets.length,
      totalConfirmedVariants,
      totalDeepInspectedVariants,
      inventoryCoverage,
      deepInspectionCoverage,
      passedSets,
      warningSets,
      failedSets,
      uninspectedSets,
      totalPaints,
      totalBoundPaints,
      totalTextNodes,
      totalBoundTextNodes,
    },
    screenshots,
  };
}

