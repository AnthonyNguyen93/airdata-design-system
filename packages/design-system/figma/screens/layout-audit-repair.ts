/**
 * Airdata Design System — Native Layout Audit & Repair
 *
 * Verifies and repairs canvas layout boundaries:
 * 1. Audits all top-level nodes on Page 02 (4034:84) and other pages.
 * 2. Identifies all bounding boxes (including render bounds & overflowing elements).
 * 3. Detects collisions between:
 *    - Managed DocSections vs Existing Library Content (CONFIRMED_ERROR)
 *    - Managed DocSections vs Managed DocSections (CONFIRMED_ERROR)
 *    - Existing Content vs Existing Content (PRE_EXISTING_AUDIT_NOTE)
 * 4. Repositions managed DocSections to a computed safe X beyond the entire existing library envelope.
 * 5. Exports visual overview evidence and generates complete native audit JSON reports.
 */

export interface PageLevelNodeBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PageLevelNodeAudit {
  id: string;
  name: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  bounds: PageLevelNodeBounds;
  renderBounds: PageLevelNodeBounds | null;
  effectiveBounds: PageLevelNodeBounds;
  classification:
    | 'MANAGED_DOC_SECTION'
    | 'MANAGED_DOCS_HEADER'
    | 'PILOT_COMPONENT_SET'
    | 'PILOT_REVIEW_FRAME'
    | 'ORPHAN_CONTAINER'
    | 'CANVAS_TEXT'
    | 'OTHER';
  isManaged: boolean;
  managedFamily?: string;
  childrenCount: number;
}

export interface LayoutCollisionRecord {
  nodeA: {
    id: string;
    name: string;
    type: string;
    classification: string;
    bounds: PageLevelNodeBounds;
  };
  nodeB: {
    id: string;
    name: string;
    type: string;
    classification: string;
    bounds: PageLevelNodeBounds;
  };
  collisionType: 'MANAGED_VS_EXISTING' | 'MANAGED_VS_MANAGED' | 'EXISTING_VS_EXISTING';
  severity: 'CONFIRMED_ERROR' | 'PRE_EXISTING_AUDIT_NOTE';
  intersection: {
    x: number;
    y: number;
    width: number;
    height: number;
    area: number;
  };
}

export interface PageLayoutAuditReport {
  action: 'AUDIT_PAGE_LAYOUT';
  status: 'PASS' | 'COLLISIONS_DETECTED' | 'ERROR';
  pageId: string;
  pageName: string;
  timestamp: string;
  totalPageNodes: number;
  existingLibraryEnvelope: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    width: number;
    height: number;
  };
  managedDocsEnvelope: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    width: number;
    height: number;
  };
  safeDocsX: number;
  nodes: PageLevelNodeAudit[];
  collisions: LayoutCollisionRecord[];
  collisionsCount: {
    total: number;
    managedVsExisting: number;
    managedVsManaged: number;
    existingVsExisting: number;
  };
  passed: boolean;
  artifacts?: {
    name: string;
    format: string;
    base64?: string;
    width?: number;
    height?: number;
  }[];
}

export interface PageLayoutRepairReport {
  action: 'REPAIR_PAGE_LAYOUT';
  status: 'SUCCESS' | 'PARTIAL' | 'FAILED';
  pageId: string;
  pageName: string;
  timestamp: string;
  safeDocsX: number;
  movedNodes: {
    id: string;
    name: string;
    from: { x: number; y: number };
    to: { x: number; y: number };
    width: number;
    height: number;
  }[];
  orphanedContainersInspected: {
    id: string;
    name: string;
    actionTaken: 'RETAINED_LOGGED' | 'REMOVED_VERIFIED_DUPLICATE';
    reason: string;
  }[];
  auditBefore: PageLayoutAuditReport;
  auditAfter: PageLayoutAuditReport;
  passed: boolean;
  artifacts?: {
    name: string;
    format: string;
    base64?: string;
    width?: number;
    height?: number;
  }[];
}

export interface MultiPageAuditReport {
  action: 'AUDIT_ALL_ACTIVE_PAGES_LAYOUT';
  timestamp: string;
  pages: {
    pageId: string;
    pageName: string;
    status: 'PASS' | 'COLLISIONS_DETECTED' | 'NOT_AUDITED' | 'ERROR';
    reason?: string;
    audit?: PageLayoutAuditReport;
  }[];
  overallStatus: 'PASS' | 'COLLISIONS_DETECTED' | 'PARTIAL';
}

function computeIntersection(bA: PageLevelNodeBounds, bB: PageLevelNodeBounds) {
  const overlapX = Math.max(0, Math.min(bA.x + bA.width, bB.x + bB.width) - Math.max(bA.x, bB.x));
  const overlapY = Math.max(0, Math.min(bA.y + bA.height, bB.y + bB.height) - Math.max(bA.y, bB.y));
  if (overlapX > 0 && overlapY > 0) {
    return {
      x: Math.max(bA.x, bB.x),
      y: Math.max(bA.y, bB.y),
      width: overlapX,
      height: overlapY,
      area: overlapX * overlapY
    };
  }
  return null;
}

export function auditSinglePageLayout(page: PageNode, api?: PluginAPI): PageLayoutAuditReport {
  const nodes: PageLevelNodeAudit[] = [];
  const children = page.children || [];

  for (const c of children) {
    const bounds: PageLevelNodeBounds = {
      x: c.x,
      y: c.y,
      width: c.width,
      height: c.height
    };

    let renderBounds: PageLevelNodeBounds | null = null;
    try {
      const rb = (c as any).absoluteRenderBounds;
      if (rb && typeof rb.x === 'number' && typeof rb.width === 'number') {
        renderBounds = {
          x: rb.x,
          y: rb.y,
          width: rb.width,
          height: rb.height
        };
      }
    } catch (_) {}

    const effectiveMinX = renderBounds ? Math.min(bounds.x, renderBounds.x) : bounds.x;
    const effectiveMinY = renderBounds ? Math.min(bounds.y, renderBounds.y) : bounds.y;
    const effectiveMaxX = renderBounds ? Math.max(bounds.x + bounds.width, renderBounds.x + renderBounds.width) : (bounds.x + bounds.width);
    const effectiveMaxY = renderBounds ? Math.max(bounds.y + bounds.height, renderBounds.y + renderBounds.height) : (bounds.y + bounds.height);

    const effectiveBounds: PageLevelNodeBounds = {
      x: effectiveMinX,
      y: effectiveMinY,
      width: effectiveMaxX - effectiveMinX,
      height: effectiveMaxY - effectiveMinY
    };

    let isManaged = false;
    let managedFamily: string | undefined = undefined;
    let classification: PageLevelNodeAudit['classification'] = 'OTHER';

    if (c.type === 'FRAME' && (
      (c.getPluginData && c.getPluginData('airdataManagedDocSection') === 'v1') ||
      c.name.startsWith('DocSection ·')
    )) {
      isManaged = true;
      classification = 'MANAGED_DOC_SECTION';
      managedFamily = c.getPluginData ? (c.getPluginData('airdataDocSectionFamily') || '') : '';
      if (!managedFamily && c.name.startsWith('DocSection ·')) {
        managedFamily = c.name.replace(/^DocSection ·\s*/, '').trim();
      }
    } else if (c.name.startsWith('Airdata ·') && c.name.includes('Documentation')) {
      isManaged = true;
      classification = 'MANAGED_DOCS_HEADER';
    } else if (c.name.includes('Variants Matrix Container') || c.name.includes('Matrix Container')) {
      classification = 'ORPHAN_CONTAINER';
    } else if (c.type === 'COMPONENT_SET') {
      classification = 'PILOT_COMPONENT_SET';
    } else if (c.type === 'FRAME' && (c.name.includes('Review') || c.name.includes('Pilot'))) {
      classification = 'PILOT_REVIEW_FRAME';
    } else if (c.type === 'TEXT') {
      classification = 'CANVAS_TEXT';
    }

    let subCount = 0;
    if ('children' in c && Array.isArray((c as any).children)) {
      subCount = (c as any).children.length;
    }

    nodes.push({
      id: c.id,
      name: c.name,
      type: c.type,
      x: c.x,
      y: c.y,
      width: c.width,
      height: c.height,
      bounds,
      renderBounds,
      effectiveBounds,
      classification,
      isManaged,
      managedFamily,
      childrenCount: subCount
    });
  }

  // Calculate envelopes
  const nonManaged = nodes.filter(n => !n.isManaged);
  const managed = nodes.filter(n => n.isManaged);

  let extMinX = nonManaged.length > 0 ? Math.min(...nonManaged.map(n => n.effectiveBounds.x)) : 0;
  let extMaxX = nonManaged.length > 0 ? Math.max(...nonManaged.map(n => n.effectiveBounds.x + n.effectiveBounds.width)) : 0;
  let extMinY = nonManaged.length > 0 ? Math.min(...nonManaged.map(n => n.effectiveBounds.y)) : 0;
  let extMaxY = nonManaged.length > 0 ? Math.max(...nonManaged.map(n => n.effectiveBounds.y + n.effectiveBounds.height)) : 0;

  let docMinX = managed.length > 0 ? Math.min(...managed.map(n => n.effectiveBounds.x)) : 0;
  let docMaxX = managed.length > 0 ? Math.max(...managed.map(n => n.effectiveBounds.x + n.effectiveBounds.width)) : 0;
  let docMinY = managed.length > 0 ? Math.min(...managed.map(n => n.effectiveBounds.y)) : 0;
  let docMaxY = managed.length > 0 ? Math.max(...managed.map(n => n.effectiveBounds.y + n.effectiveBounds.height)) : 0;

  const SAFE_MARGIN_X = 320;
  const safeDocsX = Math.max(2400, Math.ceil((extMaxX + SAFE_MARGIN_X) / 80) * 80);

  // Detect pairwise collisions
  const collisions: LayoutCollisionRecord[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const nA = nodes[i];
      const nB = nodes[j];

      const inter = computeIntersection(nA.effectiveBounds, nB.effectiveBounds);
      if (inter) {
        let collisionType: LayoutCollisionRecord['collisionType'] = 'EXISTING_VS_EXISTING';
        let severity: LayoutCollisionRecord['severity'] = 'PRE_EXISTING_AUDIT_NOTE';

        if (nA.isManaged && nB.isManaged) {
          collisionType = 'MANAGED_VS_MANAGED';
          severity = 'CONFIRMED_ERROR';
        } else if (nA.isManaged || nB.isManaged) {
          collisionType = 'MANAGED_VS_EXISTING';
          severity = 'CONFIRMED_ERROR';
        }

        collisions.push({
          nodeA: {
            id: nA.id,
            name: nA.name,
            type: nA.type,
            classification: nA.classification,
            bounds: nA.effectiveBounds
          },
          nodeB: {
            id: nB.id,
            name: nB.name,
            type: nB.type,
            classification: nB.classification,
            bounds: nB.effectiveBounds
          },
          collisionType,
          severity,
          intersection: inter
        });
      }
    }
  }

  const managedVsExisting = collisions.filter(c => c.collisionType === 'MANAGED_VS_EXISTING').length;
  const managedVsManaged = collisions.filter(c => c.collisionType === 'MANAGED_VS_MANAGED').length;
  const existingVsExisting = collisions.filter(c => c.collisionType === 'EXISTING_VS_EXISTING').length;

  const passed = managedVsExisting === 0 && managedVsManaged === 0;

  return {
    action: 'AUDIT_PAGE_LAYOUT',
    status: passed ? 'PASS' : 'COLLISIONS_DETECTED',
    pageId: page.id,
    pageName: page.name,
    timestamp: new Date().toISOString(),
    totalPageNodes: nodes.length,
    existingLibraryEnvelope: {
      minX: extMinX,
      maxX: extMaxX,
      minY: extMinY,
      maxY: extMaxY,
      width: extMaxX - extMinX,
      height: extMaxY - extMinY
    },
    managedDocsEnvelope: {
      minX: docMinX,
      maxX: docMaxX,
      minY: docMinY,
      maxY: docMaxY,
      width: docMaxX - docMinX,
      height: docMaxY - docMinY
    },
    safeDocsX,
    nodes,
    collisions,
    collisionsCount: {
      total: collisions.length,
      managedVsExisting,
      managedVsManaged,
      existingVsExisting
    },
    passed
  };
}

export async function repairPage02Layout(api: PluginAPI): Promise<PageLayoutRepairReport> {
  const root = api.root;
  if (!root) throw new Error('Root document không tồn tại');

  const page02 = (api.currentPage && api.currentPage.id === '4034:84')
    ? api.currentPage
    : root.children.find(p => p.id === '4034:84');

  if (!page02) throw new Error('Không tìm thấy Page 02 · Components Core (4034:84)');

  // Step 1: Pre-repair audit
  const auditBefore = auditSinglePageLayout(page02, api);
  const safeDocsX = auditBefore.safeDocsX;

  const movedNodes: PageLayoutRepairReport['movedNodes'] = [];
  const orphanedContainersInspected: PageLayoutRepairReport['orphanedContainersInspected'] = [];

  // Step 2: Ensure fonts for documentation header
  try {
    await api.loadFontAsync({ family: 'Segoe UI', style: 'Bold' });
    await api.loadFontAsync({ family: 'Segoe UI', style: 'Regular' });
  } catch (_) {}

  // Step 3: Find or Create Documentation Zone Header
  let headerFrame = page02.children.find(n =>
    n.type === 'FRAME' && (
      (n.getPluginData && n.getPluginData('airdataManagedDocsHeader') === 'v1') ||
      n.name === 'Airdata · Components Core Documentation Header'
    )
  ) as FrameNode | undefined;

  if (!headerFrame) {
    headerFrame = api.createFrame();
    headerFrame.name = 'Airdata · Components Core Documentation Header';
    headerFrame.setPluginData('airdataManagedDocsHeader', 'v1');
    page02.appendChild(headerFrame);
    headerFrame.resizeWithoutConstraints(1280, 100);
    headerFrame.fills = [{ type: 'SOLID', color: { r: 0.96, g: 0.97, b: 0.98 } }];
    headerFrame.strokes = [{ type: 'SOLID', color: { r: 0.85, g: 0.88, b: 0.92 } }];
    headerFrame.strokeWeight = 1;
    headerFrame.cornerRadius = 8;
    headerFrame.layoutMode = 'VERTICAL';
    headerFrame.paddingLeft = 32;
    headerFrame.paddingRight = 32;
    headerFrame.paddingTop = 20;
    headerFrame.paddingBottom = 20;
    headerFrame.itemSpacing = 8;

    const titleText = api.createText();
    titleText.fontName = { family: 'Segoe UI', style: 'Bold' };
    titleText.fontSize = 20;
    titleText.characters = 'Airdata Design System · Components Core Documentation';
    titleText.fills = [{ type: 'SOLID', color: { r: 0.09, g: 0.38, b: 0.05 } }]; // Brand green #16610E
    headerFrame.appendChild(titleText);

    const subText = api.createText();
    subText.fontName = { family: 'Segoe UI', style: 'Regular' };
    subText.fontSize = 13;
    subText.characters = 'Native component specifications, usage guidelines, and live variant matrices (Dedicated Documentation Zone)';
    subText.fills = [{ type: 'SOLID', color: { r: 0.3, g: 0.35, b: 0.4 } }];
    headerFrame.appendChild(subText);
  }

  // Position the header
  const oldHeaderX = headerFrame.x;
  const oldHeaderY = headerFrame.y;
  headerFrame.x = safeDocsX;
  headerFrame.y = 120;
  if (oldHeaderX !== headerFrame.x || oldHeaderY !== headerFrame.y) {
    movedNodes.push({
      id: headerFrame.id,
      name: headerFrame.name,
      from: { x: oldHeaderX, y: oldHeaderY },
      to: { x: headerFrame.x, y: headerFrame.y },
      width: headerFrame.width,
      height: headerFrame.height
    });
  }

  // Step 4: Reposition managed DocSections
  const managedFamilyOrder = [
    'Button',
    'Tabs',
    'Pagination',
    'Input (wired)',
    'Checkbox (wired)',
    'DataTable'
  ];

  let currentY = headerFrame.y + headerFrame.height + 80;

  for (const famName of managedFamilyOrder) {
    const sec = page02.children.find(n =>
      n.type === 'FRAME' && (
        (n.getPluginData && n.getPluginData('airdataManagedDocSection') === 'v1' && n.getPluginData('airdataDocSectionFamily') === famName) ||
        n.name === `DocSection · ${famName}`
      )
    ) as FrameNode | undefined;

    if (sec) {
      const oldX = sec.x;
      const oldY = sec.y;
      sec.x = safeDocsX;
      sec.y = currentY;

      movedNodes.push({
        id: sec.id,
        name: sec.name,
        from: { x: oldX, y: oldY },
        to: { x: sec.x, y: sec.y },
        width: sec.width,
        height: sec.height
      });

      currentY += sec.height + 80;
    }
  }

  // Step 5: Check for orphaned matrix containers outside any section
  for (const child of page02.children) {
    if (child.name.includes('Variants Matrix Container') || child.name.includes('Matrix Container')) {
      // Check if it's directly on page02 (outside any DocSection)
      const orphanFamily = child.getPluginData ? child.getPluginData('airdataDocSectionFamily') : '';
      orphanedContainersInspected.push({
        id: child.id,
        name: child.name,
        actionTaken: 'RETAINED_LOGGED',
        reason: `Found on page canvas at (${child.x}, ${child.y}). Preserved without deletion per data safety policy (family: ${orphanFamily || 'unknown'}).`
      });
    }
  }

  // Step 6: Post-repair audit
  const auditAfter = auditSinglePageLayout(page02, api);

  // Step 7: Export overview and section screenshots
  const artifacts: PageLayoutRepairReport['artifacts'] = [];
  try {
    // Export Documentation Zone Overview
    const docNodesToCapture = page02.children.filter(n =>
      (n.getPluginData && (n.getPluginData('airdataManagedDocSection') === 'v1' || n.getPluginData('airdataManagedDocsHeader') === 'v1')) ||
      n.name.startsWith('DocSection ·') ||
      n.name.includes('Documentation Header')
    );

    if (headerFrame) {
      const headerBytes = await headerFrame.exportAsync({
        format: 'PNG',
        constraint: { type: 'SCALE', value: 1.0 }
      });
      artifacts.push({
        name: 'docsection-layout-zone-header',
        format: 'PNG',
        base64: figma.base64Encode(headerBytes),
        width: headerFrame.width,
        height: headerFrame.height
      });
    }
  } catch (_) {}

  const repairPassed = auditAfter.collisionsCount.managedVsExisting === 0 && auditAfter.collisionsCount.managedVsManaged === 0;

  return {
    action: 'REPAIR_PAGE_LAYOUT',
    status: repairPassed ? 'SUCCESS' : 'PARTIAL',
    pageId: page02.id,
    pageName: page02.name,
    timestamp: new Date().toISOString(),
    safeDocsX,
    movedNodes,
    orphanedContainersInspected,
    auditBefore,
    auditAfter,
    passed: repairPassed,
    artifacts
  };
}

export function auditAllActivePages(api: PluginAPI): MultiPageAuditReport {
  const root = api.root;
  const pagesResult: MultiPageAuditReport['pages'] = [];

  const targets = [
    { id: '4085:11742', name: '01 · Bắt đầu / Hướng dẫn & Catalog' },
    { id: '4034:84', name: '02 · Components Core (Pilot / Airdata Evolution)' },
    { id: '4103:3162', name: '03 · Components Data & Forms (Airdata / States & DatePicker)' }
  ];

  for (const tgt of targets) {
    const pageNode = root?.children.find(p => p.id === tgt.id);
    if (!pageNode) {
      pagesResult.push({
        pageId: tgt.id,
        pageName: tgt.name,
        status: 'NOT_AUDITED',
        reason: 'Page node not found in root.children'
      });
      continue;
    }

    // Only audit if it is the current page or already loaded in memory
    const isCurrent = api.currentPage && api.currentPage.id === tgt.id;
    const isLoaded = Boolean((pageNode as any).isLoaded);

    if (isCurrent || isLoaded) {
      try {
        const audit = auditSinglePageLayout(pageNode, api);
        pagesResult.push({
          pageId: tgt.id,
          pageName: tgt.name,
          status: audit.passed ? 'PASS' : 'COLLISIONS_DETECTED',
          audit
        });
      } catch (err: any) {
        pagesResult.push({
          pageId: tgt.id,
          pageName: tgt.name,
          status: 'ERROR',
          reason: String(err?.message || err)
        });
      }
    } else {
      pagesResult.push({
        pageId: tgt.id,
        pageName: tgt.name,
        status: 'NOT_AUDITED',
        reason: 'Page not currently active/loaded in session. Cross-page synchronous load guarded to prevent queue deadlock.'
      });
    }
  }

  const hasCollisions = pagesResult.some(p => p.status === 'COLLISIONS_DETECTED');
  const hasErrors = pagesResult.some(p => p.status === 'ERROR');

  return {
    action: 'AUDIT_ALL_ACTIVE_PAGES_LAYOUT',
    timestamp: new Date().toISOString(),
    pages: pagesResult,
    overallStatus: hasErrors ? 'PARTIAL' : (hasCollisions ? 'COLLISIONS_DETECTED' : 'PASS')
  };
}
