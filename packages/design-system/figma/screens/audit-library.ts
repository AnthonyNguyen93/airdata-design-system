// Airdata Design System — Bounded Library & Master Audit (Local-First Engine)
// Inspects baseline, pilot components, datepicker, product screens, bindings, typography, clipping, overlap, and instance linkage.
// Uses local-first enumeration to avoid triggering Figma cloud network timeouts (10s connection error).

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

  const currentDocName = api.root ? api.root.name : 'Airdata Design System';
  const currentFileKey = api.fileKey || 'MMpjP9AnveDuv43uqRxMsQ';

  const allPages = api.root ? api.root.children : [];
  const docPages = allPages.map(p => ({
    id: p.id,
    name: p.name,
    isCurrent: api.currentPage ? p.id === api.currentPage.id : false,
  }));

  // 0. Pre-load local foundations without network calls
  const localVariables = (api.variables && typeof api.variables.getLocalVariablesAsync === 'function')
    ? await api.variables.getLocalVariablesAsync()
    : [];
  const varMap = new Map<string, Variable>(localVariables.map(v => [v.id, v]));

  const localStyles = (typeof api.getLocalTextStylesAsync === 'function')
    ? await api.getLocalTextStylesAsync()
    : [];
  const styleMap = new Map<string, TextStyle>(localStyles.map(s => [s.id, s]));

  // Helper to safely load a page with local timeout
  async function safeLoadPage(page: PageNode): Promise<boolean> {
    try {
      if ('children' in page && Array.isArray(page.children) && page.children.length > 0) {
        return true;
      }
    } catch (_) {}
    if (typeof page.loadAsync !== 'function') return true;
    try {
      const loadPromise = page.loadAsync();
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Page load timeout (8s)')), 8000)
      );
      await Promise.race([loadPromise, timeoutPromise]);
      return true;
    } catch (err) {
      try {
        if ('children' in page && Array.isArray(page.children) && page.children.length > 0) {
          return true;
        }
      } catch (_) {}
      uninspectedScope.push({
        scope: `Page ${page.id} (${page.name})`,
        reason: `Remote load timeout or network block: ${String((err as any)?.message || err)}`,
      });
      return false;
    }
  }

  // 1. Audit Baseline Page (0:1)
  const baselineSetsData: { id: string; name: string; variantCount: number; propertyNames: string[] }[] = [];
  let baselinePassed = false;
  let baselineVariantsCount = 0;

  const baselinePage = allPages.find(p => p.id === '0:1' || p.name.includes('Baseline') || p.name.includes('Design System') || p.name === 'Page 1');
  if (baselinePage) {
    const loaded = await safeLoadPage(baselinePage);
    if (loaded) {
      inspectedScope.push(`Baseline (Page ${baselinePage.id}: "${baselinePage.name}")`);
      const bSets = baselinePage.findAllWithCriteria({ types: ['COMPONENT_SET'] });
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
          nodeId: baselinePage.id,
          message: `Baseline inventory mismatch: found ${bSets.length} sets / ${baselineVariantsCount} variants (expected 20 sets / 198 variants).`,
        });
      }
    }
  } else {
    uninspectedScope.push({ scope: 'Baseline Page (0:1)', reason: 'Baseline page not found in document root' });
    issues.push({
      severity: 'CRITICAL',
      category: 'INVENTORY',
      nodeId: '0:1',
      message: 'Baseline page 0:1 missing from document',
    });
  }

  // 2. Audit Pilot Evolution Page (Input, Table, Checkbox)
  const pilotSetsData: { id: string; name: string; variantCount: number }[] = [];
  let pilotPassed = false;
  let pilotVariantsCount = 0;

  const pilotPage = allPages.find(p => p.name.includes('Pilot') || p.id === '4034:84');
  if (pilotPage) {
    const loaded = await safeLoadPage(pilotPage);
    if (loaded) {
      inspectedScope.push(`Pilot Evolution (Page ${pilotPage.id}: "${pilotPage.name}")`);
      const pSets = pilotPage.findAllWithCriteria({ types: ['COMPONENT_SET'] });
      for (const s of pSets) {
        pilotVariantsCount += s.children.length;
        pilotSetsData.push({ id: s.id, name: s.name, variantCount: s.children.length });
      }

      // Look for target components
      const hasInput = pSets.some(s => s.name.includes('Input') && s.children.length === 16);
      const hasTable = pSets.some(s => s.name.includes('Table') && s.children.length === 18);
      const hasCheckbox = pSets.some(s => s.name.includes('Checkbox'));

      if (hasInput && hasTable && hasCheckbox) {
        pilotPassed = true;
      } else {
        issues.push({
          severity: 'HIGH',
          category: 'INVENTORY',
          nodeId: pilotPage.id,
          message: `Pilot evolution page missing one or more required sets (Input=16, Table=18, Checkbox).`,
        });
      }
    }
  } else {
    uninspectedScope.push({ scope: 'Pilot Evolution Page', reason: 'Pilot page not found in document root' });
  }

  // 3. Audit DatePicker Page
  const datepickerSetsData: { id: string; name: string; variantCount: number }[] = [];
  let datepickerPassed = false;
  let datepickerVariantsCount = 0;

  const datepickerPage = allPages.find(p => p.name.includes('DatePicker') || p.name.includes('Calendar') || p.id === '4103:3162');
  if (datepickerPage) {
    const loaded = await safeLoadPage(datepickerPage);
    if (loaded) {
      inspectedScope.push(`DatePicker (Page ${datepickerPage.id}: "${datepickerPage.name}")`);
      const dpSets = datepickerPage.findAllWithCriteria({ types: ['COMPONENT_SET'] });
      for (const s of dpSets) {
        datepickerVariantsCount += s.children.length;
        datepickerSetsData.push({ id: s.id, name: s.name, variantCount: s.children.length });
      }
      datepickerPassed = dpSets.length > 0;
    }
  } else {
    uninspectedScope.push({ scope: 'DatePicker Page', reason: 'DatePicker page not found in document root' });
  }

  // 4. Audit Product Screens & Instance Linkage
  const screensData: { id: string; name: string; instancesCount: number }[] = [];
  const brokenLinkages: { id: string; name: string; frameId: string }[] = [];
  const clippingIssues: { containerId: string; containerName: string; issue: string }[] = [];
  let totalScreenInstances = 0;

  const screensPage = allPages.find(p => p.name.includes('Product Screens') || p.id === '4131:6706');
  if (screensPage) {
    const loaded = await safeLoadPage(screensPage);
    if (loaded) {
      inspectedScope.push(`Product Screens (Page ${screensPage.id}: "${screensPage.name}")`);
      const targetFrames = screensPage.children.filter(n => n.type === 'FRAME');

      for (const frame of targetFrames) {
        const instances = frame.findAllWithCriteria({ types: ['INSTANCE'] });
        totalScreenInstances += instances.length;

        for (const inst of instances) {
          let mainComp: ComponentNode | null = null;
          try {
            if (typeof inst.getMainComponentAsync === 'function') {
              mainComp = await inst.getMainComponentAsync();
            } else {
              mainComp = inst.mainComponent;
            }
          } catch (_) {
            await new Promise(r => setTimeout(r, 500));
            try {
              if (typeof inst.getMainComponentAsync === 'function') {
                mainComp = await inst.getMainComponentAsync();
              } else {
                mainComp = inst.mainComponent;
              }
            } catch (err2) {
              mainComp = null;
            }
          }
          if (!mainComp) {
            brokenLinkages.push({ id: inst.id, name: inst.name, frameId: frame.id });
          }
        }

        // Check root frame clipping
        if (frame.clipsContent === false) {
          clippingIssues.push({
            containerId: frame.id,
            containerName: frame.name,
            issue: 'Screen frame clipsContent=false (potential bleed).',
          });
        }

        screensData.push({ id: frame.id, name: frame.name, instancesCount: instances.length });
      }

      if (clippingIssues.length > 0) {
        issues.push({
          severity: 'MEDIUM',
          category: 'CLIPPING',
          message: `Found ${clippingIssues.length} screen frames with clipsContent=false (potential bleed).`,
        });
      }

      if (brokenLinkages.length > 0) {
        issues.push({
          severity: 'HIGH',
          category: 'INSTANCE_LINKAGE',
          message: `Found ${brokenLinkages.length} instances in product screens with unreachable/null mainComponent.`,
        });
      }
    }
  } else {
    uninspectedScope.push({ scope: 'Product Screens Page', reason: 'Product Screens page not found' });
  }

  // 5. Audit Color Bindings & Typography on All Loaded Component Sets
  let totalFillsStrokes = 0;
  let boundToVariableCount = 0;
  let unboundRawCount = 0;
  const unresolvedAliases: { nodeId: string; variableId: string }[] = [];

  let textLayersInspected = 0;
  let boundToStyleCount = 0;
  const unstyledSamples: { id: string; name: string; text: string }[] = [];
  const stylesUsedSet = new Set<string>();

  const setsToDeepScan: ComponentSetNode[] = [];
  if (baselinePage) {
    setsToDeepScan.push(...baselinePage.findAllWithCriteria({ types: ['COMPONENT_SET'] }));
  }
  if (pilotPage) {
    setsToDeepScan.push(...pilotPage.findAllWithCriteria({ types: ['COMPONENT_SET'] }));
  }

  // Sample variants per set
  for (const cSet of setsToDeepScan) {
    const variants = cSet.children.filter(n => n.type === 'COMPONENT') as ComponentNode[];
    const sampleVariants = variants.slice(0, 6);

    for (const v of sampleVariants) {
      const innerNodes: SceneNode[] = [];
      const collect = (n: SceneNode) => {
        innerNodes.push(n);
        if ('children' in n && n.type !== 'INSTANCE') {
          for (const ch of n.children) collect(ch);
        }
      };
      collect(v);

      for (const node of innerNodes) {
        // Check paints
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
                    const resolvedVar = varMap.get(vId);
                    if (!resolvedVar) {
                      unresolvedAliases.push({ nodeId: node.id, variableId: vId });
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
            const st = styleMap.get(textNode.textStyleId);
            if (st) stylesUsedSet.add(st.name);
          } else {
            if (unstyledSamples.length < 8) {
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
      message: `Found ${unresolvedAliases.length} unresolved color variable aliases (not found in local collections).`,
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

  // 6. Overlap Check between sibling component sets on loaded pages
  const overlapsFound: { setA: string; setB: string; page: string }[] = [];
  for (const p of [baselinePage, pilotPage, datepickerPage]) {
    if (!p) continue;
    const pSets = p.findAllWithCriteria({ types: ['COMPONENT_SET'] });
    for (let i = 0; i < pSets.length; i++) {
      for (let j = i + 1; j < pSets.length; j++) {
        const a = pSets[i], b = pSets[j];
        const xOverlap = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
        const yOverlap = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
        if (xOverlap > 1 && yOverlap > 1) {
          overlapsFound.push({ setA: a.name, setB: b.name, page: p.name });
        }
      }
    }
  }

  if (overlapsFound.length > 0) {
    issues.push({
      severity: 'HIGH',
      category: 'OVERLAP',
      message: `Found ${overlapsFound.length} overlapping component sets across loaded pages.`,
    });
  }

  // 7. Expansion Page (record as uninspected to protect session stability)
  const expPage = allPages.find(p => p.id === '4085:9840' || p.name.includes('Expansion'));
  if (expPage) {
    uninspectedScope.push({
      scope: `Expansion Page (${expPage.id}: "${expPage.name}")`,
      reason: 'Remote page requiring network load. Kept in uninspected scope per bounded audit instructions to prevent connection timeout.',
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
