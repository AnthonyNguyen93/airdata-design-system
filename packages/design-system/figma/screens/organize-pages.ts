// Airdata Design System — Organize Figma Pages Hierarchy
// Maps and reorders existing pages into the target structured groups:
// 1. 01 · Bắt đầu / Hướng dẫn & Catalog (Page 4085:11742)
// 2. 02 · Components Core (Pilot / Airdata Evolution - Page 4034:84)
// 3. 03 · Components Data & Forms (Airdata / States & DatePicker - Page 4103:3162)
// 4. 04 · Components Expansion (Airdata / Expansion v1 - Page 4085:9840)
// 5. 05 · Product Screens (Airdata / Product Screens - Page 4131:6706)
// 6. 06 · Original — Page 1 (Page 0:1)
// 7. 07 · Archive / Scratch Spike (Page 4016:847)

interface PageMappingItem {
  targetIndex: number;
  id: string;
  originalName: string;
  newName: string;
  group: string;
  action: 'RENAME_AND_REORDER' | 'KEEP';
  reason: string;
}

interface OrganizePagesResult {
  passed: boolean;
  action: 'ORGANIZE_PAGES';
  timestamp: string;
  targetFileKey: string;
  totalPages: number;
  before: { index: number; id: string; name: string }[];
  after: { index: number; id: string; name: string }[];
  mapping: PageMappingItem[];
  baselineVerification: {
    passed: boolean;
    pageId: string;
    pageName: string;
    componentSetsCount: number;
    variantsCount: number;
  };
  productScreensVerification: {
    passed: boolean;
    pageId: string;
    framesCount: number;
    frameNames: string[];
  };
}

async function organizeAirdataPages(api: PluginAPI): Promise<OrganizePagesResult> {
  // 1. Preflight check
  await assertAirdataDocumentPreflight(api, 'MMpjP9AnveDuv43uqRxMsQ');

  const root = api.root;
  if (!root) throw new Error('Document root not accessible');

  const beforePages = root.children.map((p, idx) => ({
    index: idx,
    id: p.id,
    name: p.name,
  }));

  // 2. Define target specifications matching existing pages
  const targetSpecs = [
    {
      group: 'Bắt đầu / hướng dẫn',
      targetIndex: 0,
      id: '4085:11742',
      nameMatch: (name: string) => name.includes('Catalog') || name.includes('Bắt đầu'),
      newName: '01 · Bắt đầu / Hướng dẫn & Catalog',
      reason: 'Trang tổng quan thư viện, hướng dẫn sử dụng và catalog trực quan 40 component families.',
    },
    {
      group: 'Components Core',
      targetIndex: 1,
      id: '4034:84',
      nameMatch: (name: string) => name.includes('Pilot') || name.includes('Components Core'),
      newName: '02 · Components Core (Pilot / Airdata Evolution)',
      reason: 'Các components tương tác nền tảng: Input (wired), Checkbox (wired), 12 pilot icons và Table & Form Review.',
    },
    {
      group: 'Components Data & Forms',
      targetIndex: 2,
      id: '4103:3162',
      nameMatch: (name: string) => name.includes('DatePicker') || name.includes('States') || name.includes('Data & Forms'),
      newName: '03 · Components Data & Forms (Airdata / States & DatePicker)',
      reason: 'DatePicker (12 variants), matrix trạng thái và bảng chọn ngày tháng nghiệp vụ.',
    },
    {
      group: 'Components Expansion',
      targetIndex: 3,
      id: '4085:9840',
      nameMatch: (name: string) => name.includes('Expansion') || name.includes('Components Expansion'),
      newName: '04 · Components Expansion (Airdata / Expansion v1)',
      reason: '20 component sets mở rộng (213 variants): Avatar, Card, Collapse, Descriptions, Divider, Drawer, Empty, InputNumber, List, Notification, Rate, Result, Segmented, Skeleton, Slider, Statistic, Steps, Tag, Timeline, Upload.',
    },
    {
      group: 'Product Screens',
      targetIndex: 4,
      id: '4131:6706',
      nameMatch: (name: string) => name.includes('Product Screens') || name.includes('Screens'),
      newName: '05 · Product Screens (Airdata / Product Screens)',
      reason: '4 màn hình nghiệp vụ hoàn chỉnh (Booking 1440 & 1024, Accounting 1440 & 1024) ráp từ design system components.',
    },
    {
      group: 'Original — Page 1',
      targetIndex: 5,
      id: '0:1',
      nameMatch: (name: string) => name.includes('Page 1') || name.includes('Baseline') || name.includes('Original'),
      newName: '06 · Original — Page 1',
      reason: 'Trang baseline nguyên bản kế thừa ban đầu (20 component sets, 198 variants). Giữ nguyên tuyệt đối 100% node IDs và vị trí toạ độ canvas.',
    },
    {
      group: 'Archive',
      targetIndex: 6,
      id: '4016:847',
      nameMatch: (name: string) => name.includes('Archive') || name.includes('Spike'),
      newName: '07 · Archive / Scratch Spike',
      reason: 'Lưu trữ các khung phác thảo, spike thử nghiệm ban đầu.',
    },
  ];

  const mapping: PageMappingItem[] = [];

  // 3. Rename and prepare mapping
  for (const spec of targetSpecs) {
    const page = root.children.find(p => p.id === spec.id) || root.children.find(p => spec.nameMatch(p.name));
    if (!page) {
      throw new Error(`Không tìm thấy trang ID ${spec.id} (${spec.group})`);
    }
    const origName = page.name;
    page.name = spec.newName;
    mapping.push({
      targetIndex: spec.targetIndex,
      id: page.id,
      originalName: origName,
      newName: spec.newName,
      group: spec.group,
      action: 'RENAME_AND_REORDER',
      reason: spec.reason,
    });
  }

  // 4. Reorder pages in root
  for (let i = 0; i < targetSpecs.length; i++) {
    const spec = targetSpecs[i];
    const page = root.children.find(p => p.id === spec.id);
    if (page) {
      root.insertChild(i, page);
    }
  }

  const afterPages = root.children.map((p, idx) => ({
    index: idx,
    id: p.id,
    name: p.name,
  }));

  // 5. Verify baseline integrity
  const baseline = await api.getNodeByIdAsync('0:1') as PageNode;
  if (!baseline) throw new Error('Mất trang baseline 0:1');
  if (typeof baseline.loadAsync === 'function') await baseline.loadAsync();
  const bSets = baseline.findAllWithCriteria({ types: ['COMPONENT_SET'] });
  const bVariants = bSets.reduce((sum, s) => sum + s.children.length, 0);

  // 6. Verify product screens integrity
  const screensPage = (await api.getNodeByIdAsync('4131:6706') || root.children.find(p => p.name.includes('Product Screens'))) as PageNode;
  if (typeof screensPage?.loadAsync === 'function') await screensPage.loadAsync();
  let screenFrames: FrameNode[] = [];
  try {
    screenFrames = screensPage ? screensPage.findAllWithCriteria({ types: ['FRAME'] }).filter(f => f.parent?.id === screensPage.id) : [];
  } catch (_) {
    screenFrames = [];
  }

  return {
    passed: true,
    action: 'ORGANIZE_PAGES',
    timestamp: new Date().toISOString(),
    targetFileKey: api.fileKey || 'MMpjP9AnveDuv43uqRxMsQ',
    totalPages: root.children.length,
    before: beforePages,
    after: afterPages,
    mapping,
    baselineVerification: {
      passed: bSets.length === 20 && bVariants === 198,
      pageId: baseline.id,
      pageName: baseline.name,
      componentSetsCount: bSets.length,
      variantsCount: bVariants,
    },
    productScreensVerification: {
      passed: screenFrames.length === 4,
      pageId: screensPage ? screensPage.id : '',
      framesCount: screenFrames.length,
      frameNames: screenFrames.map(f => f.name),
    },
  };
}

