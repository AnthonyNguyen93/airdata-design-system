// Airdata Design System — Bounded Library & Master Audit
// Inspects baseline, pilot components, datepicker, product screens, bindings, typography, clipping, overlap, and instance linkage.

interface AirdataLibraryAuditIssue {
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  category: 'INVENTORY' | 'COLOR_BINDING' | 'TYPOGRAPHY' | 'PROPERTIES' | 'INSTANCE_LINKAGE' | 'CLIPPING' | 'OVERLAP' | 'SCOPE';
  nodeId?: string;
  name?: string;
  message: string;
}

interface AirdataLibraryAuditResult {
  passed: boolean;
  action: 'AUDIT_LIBRARY';
  timestamp: string;
  targetFileKey: string;
  document: {
    fileKey: string;
    docName: string;
    totalPages: number;
    currentPage: string;
    pages: { id: string; name: string; isCurrent: boolean }[];
  };
  inventory: {
    totalComponentSets: number;
    totalVariants: number;
    baseline: {
      passed: boolean;
      setsCount: number;
      variantsCount: number;
      sets: { id: string; name: string; variantCount: number; propertyNames: string[] }[];
    };
    pilot: {
      passed: boolean;
      setsCount: number;
      variantsCount: number;
      sets: { id: string; name: string; variantCount: number }[];
    };
    datepicker: {
      passed: boolean;
      setsCount: number;
      variantsCount: number;
      sets: { id: string; name: string; variantCount: number }[];
    };
    screens: {
      passed: boolean;
      framesCount: number;
      frames: { id: string; name: string; instancesCount: number }[];
    };
  };
  bindings: {
    totalInspected: number;
    boundToVariable: number;
    unboundRaw: number;
    unresolvedAliases: { nodeId: string; variableId: string }[];
  };
  typography: {
    textLayersInspected: number;
    boundToStyle: number;
    unstyledCount: number;
    stylesUsed: string[];
    unstyledSamples: { id: string; name: string; text: string }[];
  };
  instanceLinkage: {
    totalInstancesInScreens: number;
    validLinkages: number;
    brokenLinkages: { id: string; name: string; frameId: string }[];
  };
  clippingAndOverlap: {
    clippingIssues: { containerId: string; containerName: string; issue: string }[];
    overlaps: { setA: string; setB: string; page: string }[];
  };
  inspectedScope: string[];
  uninspectedScope: { scope: string; reason: string }[];
  issues: AirdataLibraryAuditIssue[];
}

async function auditAirdataLibrary(api: PluginAPI): Promise<AirdataLibraryAuditResult> {
  const issues: AirdataLibraryAuditIssue[] = [];
  const inspectedScope: string[] = [];
  const uninspectedScope: { scope: string; reason: string }[] = [];

  const docPages = (api.root ? api.root.children : []).map(p => ({
    id: p.id,
    name: p.name,
    isCurrent: api.currentPage ? p.id === api.currentPage.id : false,
  }));

  const currentDocName = api.root ? api.root.name : 'Airdata Design System';
  const currentFileKey = api.fileKey || 'MMpjP9AnveDuv43uqRxMsQ';

  // 1. Audit Baseline Page (0:1)
  const baselineSetsData: { id: string; name: string; variantCount: number; propertyNames: string[] }[] = [];
  let baselinePassed = false;
  let baselineVariantsCount = 0;
  const baselineNode = await api.getNodeByIdAsync('0:1');

  if (baselineNode && baselineNode.type === 'PAGE') {
    inspectedScope.push('Baseline (Page 0:1)');
    if (typeof baselineNode.loadAsync === 'function') {
      try { await baselineNode.loadAsync(); } catch (_) {}
    }
    const bSets = baselineNode.findAllWithCriteria({ types: ['COMPONENT_SET'] });
    baselineVariantsCount = bSets.reduce((sum, s) => sum + s.children.length, 0);

    for (const s of bSets) {
      const propDefs = (s as ComponentSetNode).componentPropertyDefinitions || {};
      baselineSetsData.push({
        id: s.id,
        name: s.name,
        variantCount: s.children.length,
        propertyNames: Object.keys(propDefs),
      });
    }

    if (bSets.length === 20 && baselineVariantsCount === 198) {
      baselinePassed = true;
    } else {
      issues.push({
        severity: 'HIGH',
        category: 'INVENTORY',
        nodeId: '0:1',
        message: `Baseline inventory mismatch: found ${bSets.length} sets / ${baselineVariantsCount} variants (expected 20 sets / 198 variants).`,
      });
    }
  } else {
    uninspectedScope.push({ scope: 'Baseline (0:1)', reason: 'Node 0:1 not accessible or not a page' });
    issues.push({
      severity: 'CRITICAL',
      category: 'INVENTORY',
      nodeId: '0:1',
      message: 'Missing or inaccessible baseline page 0:1',
    });
  }

  // 2. Audit Pilot Evolution Page (Input, Table, Checkbox)
  const pilotSetsData: { id: string; name: string; variantCount: number }[] = [];
  let pilotPassed = false;
  let pilotVariantsCount = 0;

  const pilotTargets = [
    { id: '4075:2462', name: 'Pilot / Input (wired)', expected: 16 },
    { id: '4045:2249', name: 'Pilot / Table', expected: 18 },
    { id: '4072:1973', name: 'Pilot / Checkbox (wired)', expected: 12 },
  ];

  let pilotFoundCount = 0;
  for (const t of pilotTargets) {
    try {
      const n = await api.getNodeByIdAsync(t.id);
      if (n && n.type === 'COMPONENT_SET') {
        pilotFoundCount++;
        pilotVariantsCount += n.children.length;
        pilotSetsData.push({ id: n.id, name: n.name, variantCount: n.children.length });
        if (n.children.length !== t.expected) {
          issues.push({
            severity: 'HIGH',
            category: 'INVENTORY',
            nodeId: n.id,
            name: n.name,
            message: `${t.name} has ${n.children.length} variants, expected ${t.expected}`,
          });
        }
      } else {
        issues.push({
          severity: 'HIGH',
          category: 'INVENTORY',
          nodeId: t.id,
          message: `Target component set ${t.name} (${t.id}) not found`,
        });
      }
    } catch (err) {
      issues.push({
        severity: 'MEDIUM',
        category: 'INVENTORY',
        nodeId: t.id,
        message: `Error inspecting ${t.name}: ${err}`,
      });
    }
  }
  if (pilotFoundCount === pilotTargets.length) {
    pilotPassed = true;
    inspectedScope.push('Pilot Evolution (Input, Table, Checkbox)');
  }

  // 3. Audit DatePicker Page
  const datepickerSetsData: { id: string; name: string; variantCount: number }[] = [];
  let datepickerPassed = false;
  let datepickerVariantsCount = 0;
  const datepickerTargets = [
    { id: '4103:5307', name: 'DatePicker', expected: 12 },
    { id: '4103:3183', name: 'Calendar Day', expected: undefined },
    { id: '4103:4186', name: 'Calendar Panel', expected: undefined },
  ];

  let dpFound = 0;
  for (const dt of datepickerTargets) {
    try {
      const n = await api.getNodeByIdAsync(dt.id);
      if (n && n.type === 'COMPONENT_SET') {
        dpFound++;
        datepickerVariantsCount += n.children.length;
        datepickerSetsData.push({ id: n.id, name: n.name, variantCount: n.children.length });
      }
    } catch (_) {}
  }
  if (dpFound > 0) {
    datepickerPassed = true;
    inspectedScope.push('DatePicker & Calendar Families');
  }

  // 4. Audit Product Screens & Instance Linkage
  const screensData: { id: string; name: string; instancesCount: number }[] = [];
  const brokenLinkages: { id: string; name: string; frameId: string }[] = [];
  const clippingIssues: { containerId: string; containerName: string; issue: string }[] = [];
  let totalScreenInstances = 0;
  const targetFrameIds = ['4131:6707', '4131:7021', '4131:7335', '4131:7675'];

  for (const fId of targetFrameIds) {
    try {
      const frame = await api.getNodeByIdAsync(fId);
      if (frame && frame.type === 'FRAME') {
        const instances = frame.findAllWithCriteria({ types: ['INSTANCE'] });
        totalScreenInstances += instances.length;

        for (const inst of instances) {
          if (!inst.mainComponent) {
            brokenLinkages.push({ id: inst.id, name: inst.name, frameId: fId });
          }
        }

        // Check clipping on frame and direct children
        if (frame.clipsContent === false) {
          clippingIssues.push({
            containerId: frame.id,
            containerName: frame.name,
            issue: 'Root screen frame clipsContent is false; potential visual bleed outside bounds.',
          });
        }

        screensData.push({ id: frame.id, name: frame.name, instancesCount: instances.length });
      } else {
        issues.push({
          severity: 'HIGH',
          category: 'INSTANCE_LINKAGE',
          nodeId: fId,
          message: `Product screen frame ${fId} not found or not a frame.`,
        });
      }
    } catch (e) {
      issues.push({
        severity: 'MEDIUM',
        category: 'INSTANCE_LINKAGE',
        nodeId: fId,
        message: `Error inspecting frame ${fId}: ${e}`,
      });
    }
  }

  if (brokenLinkages.length > 0) {
    issues.push({
      severity: 'CRITICAL',
      category: 'INSTANCE_LINKAGE',
      message: `Found ${brokenLinkages.length} instances in product screens with detached / null mainComponent.`,
    });
  }
  if (screensData.length === 4) {
    inspectedScope.push('Product Screens (4 frames: 1024px & 1440px)');
  }

  // 5. Audit Color Bindings and Typography across Inspected Sets
  let totalFillsStrokes = 0;
  let boundToVariableCount = 0;
  let unboundRawCount = 0;
  const unresolvedAliases: { nodeId: string; variableId: string }[] = [];

  let textLayersInspected = 0;
  let boundToStyleCount = 0;
  const unstyledSamples: { id: string; name: string; text: string }[] = [];
  const stylesUsedSet = new Set<string>();

  const setsToDeepScan: ComponentSetNode[] = [];
  if (baselineNode && baselineNode.type === 'PAGE') {
    const bSets = baselineNode.findAllWithCriteria({ types: ['COMPONENT_SET'] });
    setsToDeepScan.push(...bSets);
  }

  // Inspect up to 10 sample variants per set to stay fast and responsive
  for (const cSet of setsToDeepScan) {
    const variants = cSet.children.filter(n => n.type === 'COMPONENT') as ComponentNode[];
    const sampleVariants = variants.slice(0, 8);

    for (const v of sampleVariants) {
      // Find all scene nodes inside variant
      const innerNodes: SceneNode[] = [];
      const collect = (n: SceneNode) => {
        innerNodes.push(n);
        if ('children' in n && n.type !== 'INSTANCE') {
          for (const ch of n.children) collect(ch);
        }
      };
      collect(v);

      for (const node of innerNodes) {
        // Check fills and strokes
        for (const kind of ['fills', 'strokes'] as const) {
          if (kind in node) {
            const paints = (node as any)[kind];
            if (Array.isArray(paints)) {
              for (const p of paints) {
                if (p.type === 'SOLID') {
                  totalFillsStrokes++;
                  if (p.boundVariables?.color) {
                    boundToVariableCount++;
                    const vId = p.boundVariables.color.id;
                    if (api.variables && typeof api.variables.getVariableByIdAsync === 'function') {
                      try {
                        const resolvedVar = await api.variables.getVariableByIdAsync(vId);
                        if (!resolvedVar) {
                          unresolvedAliases.push({ nodeId: node.id, variableId: vId });
                        }
                      } catch (_) {}
                    }
                  } else {
                    unboundRawCount++;
                  }
                }
              }
            }
          }
        }

        // Check text nodes
        if (node.type === 'TEXT') {
          textLayersInspected++;
          const textNode = node as TextNode;
          if (textNode.textStyleId && typeof textNode.textStyleId === 'string' && textNode.textStyleId.length > 0) {
            boundToStyleCount++;
            try {
              const st = await api.getStyleByIdAsync(textNode.textStyleId);
              if (st) stylesUsedSet.add(st.name);
            } catch (_) {}
          } else {
            if (unstyledSamples.length < 10) {
              unstyledSamples.push({
                id: textNode.id,
                name: textNode.name,
                text: textNode.characters.slice(0, 30),
              });
            }
          }
        }
      }
    }
  }

  if (unresolvedAliases.length > 0) {
    issues.push({
      severity: 'HIGH',
      category: 'COLOR_BINDING',
      message: `Found ${unresolvedAliases.length} unresolved color variable aliases.`,
    });
  }

  const unstyledCount = textLayersInspected - boundToStyleCount;
  if (unstyledCount > 0 && textLayersInspected > 0) {
    issues.push({
      severity: 'LOW',
      category: 'TYPOGRAPHY',
      message: `${unstyledCount}/${textLayersInspected} text layers are using local styling rather than bound TextStyle.`,
    });
  }

  // 6. Check Overlap on Baseline
  const overlapsFound: { setA: string; setB: string; page: string }[] = [];
  if (baselineNode && baselineNode.type === 'PAGE') {
    const bSets = baselineNode.findAllWithCriteria({ types: ['COMPONENT_SET'] });
    for (let i = 0; i < bSets.length; i++) {
      for (let j = i + 1; j < bSets.length; j++) {
        const a = bSets[i], b = bSets[j];
        const xOverlap = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
        const yOverlap = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
        if (xOverlap > 1 && yOverlap > 1) {
          overlapsFound.push({ setA: a.name, setB: b.name, page: '0:1' });
        }
      }
    }
  }

  if (overlapsFound.length > 0) {
    issues.push({
      severity: 'HIGH',
      category: 'OVERLAP',
      message: `Found ${overlapsFound.length} overlapping component sets on page 0:1.`,
    });
  }

  // 7. Check Expansion Page status (bounded check, don't stall on network timeout)
  const expPage = (api.root ? api.root.children : []).find(p => p.id === '4085:9840' || p.name.includes('Expansion'));
  if (expPage) {
    uninspectedScope.push({
      scope: `Expansion Page (${expPage.id}: ${expPage.name})`,
      reason: 'Remote page requiring network load in Figma Desktop. Kept in uninspected scope to protect session stability per bounded audit instructions.',
    });
  }

  const totalInspectedSets = baselineSetsData.length + pilotSetsData.length + datepickerSetsData.length;
  const totalInspectedVariants = baselineVariantsCount + pilotVariantsCount + datepickerVariantsCount;

  const passed = issues.filter(i => i.severity === 'CRITICAL' || i.severity === 'HIGH').length === 0;

  return {
    passed,
    action: 'AUDIT_LIBRARY',
    timestamp: new Date().toISOString(),
    targetFileKey: currentFileKey,
    document: {
      fileKey: currentFileKey,
      docName: currentDocName,
      totalPages: docPages.length,
      currentPage: api.currentPage ? api.currentPage.name : '',
      pages: docPages,
    },
    inventory: {
      totalComponentSets: totalInspectedSets,
      totalVariants: totalInspectedVariants,
      baseline: {
        passed: baselinePassed,
        setsCount: baselineSetsData.length,
        variantsCount: baselineVariantsCount,
        sets: baselineSetsData,
      },
      pilot: {
        passed: pilotPassed,
        setsCount: pilotSetsData.length,
        variantsCount: pilotVariantsCount,
        sets: pilotSetsData,
      },
      datepicker: {
        passed: datepickerPassed,
        setsCount: datepickerSetsData.length,
        variantsCount: datepickerVariantsCount,
        sets: datepickerSetsData,
      },
      screens: {
        passed: brokenLinkages.length === 0 && screensData.length === 4,
        framesCount: screensData.length,
        frames: screensData,
      },
    },
    bindings: {
      totalInspected: totalFillsStrokes,
      boundToVariable: boundToVariableCount,
      unboundRaw: unboundRawCount,
      unresolvedAliases,
    },
    typography: {
      textLayersInspected,
      boundToStyle: boundToStyleCount,
      unstyledCount,
      stylesUsed: Array.from(stylesUsedSet),
      unstyledSamples,
    },
    instanceLinkage: {
      totalInstancesInScreens: totalScreenInstances,
      validLinkages: totalScreenInstances - brokenLinkages.length,
      brokenLinkages,
    },
    clippingAndOverlap: {
      clippingIssues,
      overlaps: overlapsFound,
    },
    inspectedScope,
    uninspectedScope,
    issues,
  };
}
