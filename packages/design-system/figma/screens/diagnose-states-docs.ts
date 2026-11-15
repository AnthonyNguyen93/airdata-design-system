/**
 * Airdata Design System — Read-Only Diagnostic Probe for States & Variants Docs
 * Target Document: MMpjP9AnveDuv43uqRxMsQ
 *
 * Strictly Read-Only: ZERO mutations on the canvas.
 * Step-by-step milestone logging with high-resolution timers and exact error traps.
 */

interface DiagnosticMilestone {
  step: string;
  startedAt: string;
  durationMs: number;
  status: 'OK' | 'ERROR' | 'SKIPPED';
  detail?: any;
  error?: string;
  stack?: string;
}

interface DiagnosticSectionInspection {
  found: boolean;
  nodeId: string;
  nodeName?: string;
  nodeType?: string;
  pageId?: string;
  pageName?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  layoutMode?: string;
  pluginData?: {
    airdataManagedDocSection: string;
    airdataDocSectionFamily: string;
  };
  totalSubtreeNodes?: number;
  directChildren?: {
    id: string;
    name: string;
    type: string;
    width: number;
    height: number;
    childrenCount: number;
  }[];
  instances?: {
    id: string;
    name: string;
    containerName: string;
    mainComponentId: string | null;
    mainComponentName: string | null;
    mainComponentParentId: string | null;
    isLinkedToMasterSet: boolean;
  }[];
  matrixCoverage?: {
    masterSetId: string;
    masterVariantsCount: number;
    masterVariantIds: string[];
    uniqueInstanceMainCompIds: string[];
    matchedVariantIds: string[];
    missingVariantIds: string[];
    coverageRatio: string;
    isFullCoverage: boolean;
  };
}

interface DiagnosticReport {
  action: 'DIAGNOSE_STATES_DOCS';
  codeBuild: string;
  timestamp: string;
  docName: string;
  targetFileKey: string;
  currentPage: { id: string; name: string };
  pagesOverview: { id: string; name: string; isLoaded: boolean }[];
  milestones: DiagnosticMilestone[];
  sectionInspection: DiagnosticSectionInspection;
  exportProbes: {
    target: string;
    nodeId: string;
    width: number;
    height: number;
    scale: number;
    durationMs: number;
    success: boolean;
    bytesLength?: number;
    error?: string;
  }[];
  failingStep?: string;
  summary: {
    sectionExists: boolean;
    hasManagementMetadata: boolean;
    isContentComplete: boolean;
    missingContentDescription?: string;
    variantsCoverage: string;
    failingApiCall?: string;
  };
}

async function diagnoseAirdataStatesDocs(api: PluginAPI): Promise<DiagnosticReport> {
  const tStart = Date.now();
  const milestones: DiagnosticMilestone[] = [];
  const exportProbes: DiagnosticReport['exportProbes'] = [];
  let failingStep: string | undefined = undefined;

  async function recordMilestone<T>(step: string, fn: () => Promise<T>): Promise<T | null> {
    const mStart = Date.now();
    const milestone: DiagnosticMilestone = {
      step,
      startedAt: new Date(mStart).toISOString(),
      durationMs: 0,
      status: 'OK'
    };
    try {
      const res = await fn();
      milestone.durationMs = Date.now() - mStart;
      milestone.status = 'OK';
      milestone.detail = res;
      milestones.push(milestone);
      return res;
    } catch (err: any) {
      milestone.durationMs = Date.now() - mStart;
      milestone.status = 'ERROR';
      milestone.error = String(err?.message || err);
      milestone.stack = err?.stack ? String(err.stack) : undefined;
      milestones.push(milestone);
      if (!failingStep) failingStep = `${step}: ${milestone.error}`;
      return null;
    }
  }

  const root = api.root;
  const currentPage = api.currentPage ? { id: api.currentPage.id, name: api.currentPage.name } : { id: 'unknown', name: 'unknown' };
  const pagesOverview = root ? root.children.map(p => ({ id: p.id, name: p.name, isLoaded: Boolean((p as any).isLoaded) })) : [];

  // --- MILESTONE 1: PAGE LOADING ---
  const page0 = root?.children.find(p => p.id === '0:1');
  const pageCatalog = root?.children.find(p => p.id === '4085:11742');
  const page02 = root?.children.find(p => p.id === '4034:84');
  const page03 = root?.children.find(p => p.id === '4103:3162');

  await recordMilestone('LOAD_PAGE_CATALOG (4085:11742)', async () => {
    if (!pageCatalog) throw new Error('Page Catalog not found in root.children');
    const wasLoaded = Boolean((pageCatalog as any).isLoaded);
    if (typeof pageCatalog.loadAsync === 'function') await pageCatalog.loadAsync();
    return { id: pageCatalog.id, name: pageCatalog.name, wasLoaded, isLoadedNow: Boolean((pageCatalog as any).isLoaded) };
  });

  await recordMilestone('LOAD_PAGE_02_COMPONENTS_CORE (4034:84)', async () => {
    if (!page02) throw new Error('Page 02 not found in root.children');
    const wasLoaded = Boolean((page02 as any).isLoaded);
    if (typeof page02.loadAsync === 'function') await page02.loadAsync();
    return { id: page02.id, name: page02.name, wasLoaded, isLoadedNow: Boolean((page02 as any).isLoaded) };
  });

  await recordMilestone('LOAD_PAGE_03_DATA_FORMS (4103:3162)', async () => {
    if (!page03) throw new Error('Page 03 not found in root.children');
    const wasLoaded = Boolean((page03 as any).isLoaded);
    if (typeof page03.loadAsync === 'function') await page03.loadAsync();
    return { id: page03.id, name: page03.name, wasLoaded, isLoadedNow: Boolean((page03 as any).isLoaded) };
  });

  await recordMilestone('LOAD_PAGE_0_BASELINE (0:1)', async () => {
    if (!page0) throw new Error('Page 0:1 not found in root.children');
    const wasLoaded = Boolean((page0 as any).isLoaded);
    if (typeof page0.loadAsync === 'function') await page0.loadAsync();
    return { id: page0.id, name: page0.name, wasLoaded, isLoadedNow: Boolean((page0 as any).isLoaded) };
  });

  // --- MILESTONE 2: FONT LOADING TEST ---
  const fontsToTest: FontName[] = [
    { family: 'Segoe UI', style: 'Regular' },
    { family: 'Segoe UI', style: 'Semibold' },
    { family: 'Segoe UI', style: 'Bold' }
  ];
  for (const f of fontsToTest) {
    await recordMilestone(`LOAD_FONT (${f.family} ${f.style})`, async () => {
      const p = api.loadFontAsync(f);
      p.catch(() => {});
      const to = new Promise<void>((_, reject) => setTimeout(() => reject(new Error(`Timeout 3000ms loading font ${f.family} ${f.style}`)), 3000));
      await Promise.race([p, to]);
      return { font: f, loaded: true };
    });
  }

  // --- MILESTONE 3: MASTER COMPONENTSET RESOLUTION ---
  const masterSetId = '1:548';
  let masterSetNode: ComponentSetNode | null = null;
  let masterVariantNodes: ComponentNode[] = [];

  await recordMilestone(`RESOLVE_MASTER_SET (${masterSetId})`, async () => {
    const node = await api.getNodeByIdAsync(masterSetId);
    if (!node) throw new Error(`Node ${masterSetId} not found`);
    if (node.type !== 'COMPONENT_SET') throw new Error(`Node ${masterSetId} is not COMPONENT_SET (actual: ${node.type})`);
    masterSetNode = node as ComponentSetNode;
    masterVariantNodes = masterSetNode.children.filter(c => c.type === 'COMPONENT') as ComponentNode[];
    return {
      id: masterSetNode.id,
      name: masterSetNode.name,
      variantCount: masterVariantNodes.length,
      variants: masterVariantNodes.map(v => ({ id: v.id, name: v.name }))
    };
  });

  // --- MILESTONE 4: SECTION INSPECTION ---
  const targetSectionId = '4176:11126';
  let sectionFrame: FrameNode | null = null;
  const sectionInspection: DiagnosticSectionInspection = {
    found: false,
    nodeId: targetSectionId
  };

  await recordMilestone(`INSPECT_SECTION (${targetSectionId})`, async () => {
    let node = (await api.getNodeByIdAsync(targetSectionId)) as FrameNode | null;
    if (!node && page02) {
      // Fallback: lookup inside page02 children
      node = (page02.children.find(c => c.name.startsWith('DocSection · Button') || c.id === targetSectionId) as FrameNode) || null;
    }
    if (!node) {
      sectionInspection.found = false;
      return { found: false, detail: 'Node 4176:11126 not found on canvas or page 02' };
    }

    sectionFrame = node;
    sectionInspection.found = true;
    sectionInspection.nodeName = node.name;
    sectionInspection.nodeType = node.type;
    sectionInspection.pageId = node.parent ? node.parent.id : undefined;
    sectionInspection.pageName = node.parent ? node.parent.name : undefined;
    sectionInspection.x = node.x;
    sectionInspection.y = node.y;
    sectionInspection.width = node.width;
    sectionInspection.height = node.height;
    sectionInspection.layoutMode = (node as any).layoutMode;
    sectionInspection.pluginData = {
      airdataManagedDocSection: node.getPluginData('airdataManagedDocSection'),
      airdataDocSectionFamily: node.getPluginData('airdataDocSectionFamily')
    };

    // Direct children
    const directChildren = ('children' in node && Array.isArray(node.children)) ? node.children.map(c => ({
      id: c.id,
      name: c.name,
      type: c.type,
      width: c.width,
      height: c.height,
      childrenCount: ('children' in c && Array.isArray((c as any).children)) ? (c as any).children.length : 0
    })) : [];
    sectionInspection.directChildren = directChildren;

    // Total subtree nodes
    let totalNodes = 1;
    if ('findAll' in node && typeof (node as any).findAll === 'function') {
      try { totalNodes = (node as any).findAll().length + 1; } catch (_) {}
    }
    sectionInspection.totalSubtreeNodes = totalNodes;

    // Subtree instances inspection
    const instanceList: DiagnosticSectionInspection['instances'] = [];
    if ('findAll' in node && typeof (node as any).findAll === 'function') {
      try {
        const instNodes = (node as any).findAll((n: any) => n.type === 'INSTANCE') as InstanceNode[];
        for (const inst of instNodes) {
          let mainComp: ComponentNode | null = null;
          try {
            if (typeof (inst as any).getMainComponentAsync === 'function') {
              mainComp = await (inst as any).getMainComponentAsync();
            } else {
              mainComp = inst.mainComponent;
            }
          } catch (_) {}

          let containerName = 'Root Subtree';
          let curr: BaseNode | null = inst.parent;
          while (curr && curr.id !== node.id) {
            if (curr.name === 'Default Specimen Container' || curr.name === 'Variant Matrix Container' || curr.name === 'Header Block' || curr.name.includes('Specimen') || curr.name.includes('Matrix')) {
              containerName = curr.name;
              break;
            }
            curr = curr.parent;
          }

          instanceList.push({
            id: inst.id,
            name: inst.name,
            containerName,
            mainComponentId: mainComp ? mainComp.id : null,
            mainComponentName: mainComp ? mainComp.name : null,
            mainComponentParentId: mainComp && mainComp.parent ? mainComp.parent.id : null,
            isLinkedToMasterSet: Boolean(mainComp && mainComp.parent && mainComp.parent.id === masterSetId)
          });
        }
      } catch (_) {}
    }
    sectionInspection.instances = instanceList;

    // Matrix coverage comparison (Requirement 5)
    if (masterVariantNodes.length > 0) {
      const masterVariantIds = masterVariantNodes.map(v => v.id);
      const uniqueInstanceMainCompIds = Array.from(new Set(instanceList.map(i => i.mainComponentId).filter(Boolean) as string[]));
      const matchedVariantIds = masterVariantIds.filter(id => uniqueInstanceMainCompIds.includes(id));
      const missingVariantIds = masterVariantIds.filter(id => !uniqueInstanceMainCompIds.includes(id));
      sectionInspection.matrixCoverage = {
        masterSetId,
        masterVariantsCount: masterVariantIds.length,
        masterVariantIds,
        uniqueInstanceMainCompIds,
        matchedVariantIds,
        missingVariantIds,
        coverageRatio: `${matchedVariantIds.length}/${masterVariantIds.length} (${Math.round((matchedVariantIds.length / masterVariantIds.length) * 100)}%)`,
        isFullCoverage: matchedVariantIds.length === masterVariantIds.length
      };
    }

    return {
      sectionId: node.id,
      dimensions: `${node.width}x${node.height}`,
      directChildrenCount: directChildren.length,
      directChildrenNames: directChildren.map(c => c.name),
      instancesCount: instanceList.length,
      coverage: sectionInspection.matrixCoverage?.coverageRatio
    };
  });

  // --- MILESTONE 5: READ-ONLY EXPORT PROBES ---
  if (sectionFrame) {
    // Probe A: Direct Child 0 (e.g. Header Block) at scale 1.0
    const headerBlock = (sectionFrame.children && sectionFrame.children[0]) as FrameNode | undefined;
    if (headerBlock) {
      await recordMilestone(`EXPORT_PROBE_A (Small block: ${headerBlock.name})`, async () => {
        const t0 = Date.now();
        const expP = headerBlock.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1.0 } });
        expP.catch(() => {});
        const timeoutP = new Promise<Uint8Array | null>(resolve => setTimeout(() => resolve(null), 10000));
        const bytes = await Promise.race([expP, timeoutP]);
        const dur = Date.now() - t0;
        const success = Boolean(bytes && bytes.length > 0);
        exportProbes.push({
          target: headerBlock.name,
          nodeId: headerBlock.id,
          width: headerBlock.width,
          height: headerBlock.height,
          scale: 1.0,
          durationMs: dur,
          success,
          bytesLength: bytes ? bytes.length : 0,
          error: success ? undefined : `exportAsync timed out after ${dur}ms`
        });
        if (!success) throw new Error(`Small block exportAsync timed out after ${dur}ms`);
        return { target: headerBlock.name, durationMs: dur, bytesLength: bytes ? bytes.length : 0 };
      });
    }

    // Probe B: Default Specimen Container (if present)
    const specimenBlock = sectionFrame.children?.find(c => c.name.includes('Specimen') || c.name === 'Default Specimen Container') as FrameNode | undefined;
    if (specimenBlock) {
      await recordMilestone(`EXPORT_PROBE_B (Specimen: ${specimenBlock.name})`, async () => {
        const t0 = Date.now();
        const expP = specimenBlock.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1.0 } });
        expP.catch(() => {});
        const timeoutP = new Promise<Uint8Array | null>(resolve => setTimeout(() => resolve(null), 10000));
        const bytes = await Promise.race([expP, timeoutP]);
        const dur = Date.now() - t0;
        const success = Boolean(bytes && bytes.length > 0);
        exportProbes.push({
          target: specimenBlock.name,
          nodeId: specimenBlock.id,
          width: specimenBlock.width,
          height: specimenBlock.height,
          scale: 1.0,
          durationMs: dur,
          success,
          bytesLength: bytes ? bytes.length : 0,
          error: success ? undefined : `exportAsync timed out after ${dur}ms`
        });
        if (!success) throw new Error(`Specimen exportAsync timed out after ${dur}ms`);
        return { target: specimenBlock.name, durationMs: dur, bytesLength: bytes ? bytes.length : 0 };
      });
    }

    // Probe C: Entire section at scale 1.0
    await recordMilestone(`EXPORT_PROBE_C (Full section: ${sectionFrame.name} at scale 1.0)`, async () => {
      const t0 = Date.now();
      const expP = sectionFrame!.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1.0 } });
      expP.catch(() => {});
      const timeoutP = new Promise<Uint8Array | null>(resolve => setTimeout(() => resolve(null), 10000));
      const bytes = await Promise.race([expP, timeoutP]);
      const dur = Date.now() - t0;
      const success = Boolean(bytes && bytes.length > 0);
      exportProbes.push({
        target: sectionFrame!.name,
        nodeId: sectionFrame!.id,
        width: sectionFrame!.width,
        height: sectionFrame!.height,
        scale: 1.0,
        durationMs: dur,
        success,
        bytesLength: bytes ? bytes.length : 0,
        error: success ? undefined : `exportAsync timed out after ${dur}ms`
      });
      if (!success) throw new Error(`Full section exportAsync timed out after ${dur}ms`);
      return { target: sectionFrame!.name, durationMs: dur, bytesLength: bytes ? bytes.length : 0 };
    });
  }

  // --- SUMMARY SYNTHESIS ---
  const isSectionComplete = Boolean(
    sectionInspection.found &&
    sectionInspection.matrixCoverage &&
    sectionInspection.matrixCoverage.isFullCoverage &&
    (sectionInspection.instances?.length || 0) >= (masterVariantNodes.length || 15)
  );

  let missingDesc = '';
  if (!sectionInspection.found) {
    missingDesc = 'Section 4176:11126 không tồn tại trên canvas';
  } else if (!isSectionComplete) {
    const directNames = sectionInspection.directChildren?.map(c => c.name).join(', ') || 'không có';
    const cov = sectionInspection.matrixCoverage?.coverageRatio || '0/15';
    missingDesc = `Section hiện chỉ có ${sectionInspection.directChildren?.length || 0} node con trực tiếp [${directNames}], kích thước ${sectionInspection.width}x${sectionInspection.height}. Coverage variants: ${cov}.`;
  }

  return {
    action: 'DIAGNOSE_STATES_DOCS',
    codeBuild: '20261110.1745-r24-diagnostics-v1',
    timestamp: new Date().toISOString(),
    docName: root ? root.name : '',
    targetFileKey: 'MMpjP9AnveDuv43uqRxMsQ',
    currentPage,
    pagesOverview,
    milestones,
    sectionInspection,
    exportProbes,
    failingStep,
    summary: {
      sectionExists: sectionInspection.found,
      hasManagementMetadata: Boolean(sectionInspection.pluginData?.airdataManagedDocSection === 'v1'),
      isContentComplete: isSectionComplete,
      missingContentDescription: missingDesc || undefined,
      variantsCoverage: sectionInspection.matrixCoverage?.coverageRatio || '0/15',
      failingApiCall: failingStep
    }
  };
}
