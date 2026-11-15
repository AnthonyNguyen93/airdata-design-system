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

interface RollbackPageItem {
  id: string;
  rollbackIndex: number;
  rollbackName: string;
}

interface OrganizePagesResult {
  passed: boolean;
  action: 'ORGANIZE_PAGES';
  timestamp: string;
  targetFileKey: string;
  docName: string;
  totalPages: number;
  before: { index: number; id: string; name: string }[];
  after: { index: number; id: string; name: string }[];
  mapping: PageMappingItem[];
  rollbackPlan: RollbackPageItem[];
  pageCountIntegrity: boolean;
  pageIdsIntegrity: boolean;
  orderAndNamesIntegrity: boolean;
  deepContentVerification: string;
  deepContentNote: string;
}

// Preflight chuyên biệt cho thao tác metadata trang:
// Không gọi loadAsync() hoặc truy vấn sâu toàn bộ baseline/masters, tránh nghẽn mạng/timeout 10s của Figma Desktop.
// Xác thực chính xác figma.root, document identity và tập page IDs hợp lệ.
async function assertAirdataPagesPreflight(api: PluginAPI, targetFileKey = 'MMpjP9AnveDuv43uqRxMsQ'): Promise<void> {
  const root = api.root;
  if (!root) {
    throw new Error('Preflight metadata thất bại: Document root không truy cập được.');
  }

  // 1. Document identity check
  if (api.fileKey && api.fileKey !== targetFileKey) {
    throw new Error('Preflight metadata thất bại: Đang mở sai file Figma (' + api.fileKey + '). Cần mở đúng file Airdata ' + targetFileKey + '.');
  }

  const expectedDocName = 'Airdata DS — 06B.2C Spike Test';
  if (root.name !== expectedDocName) {
    throw new Error('Preflight metadata thất bại: Tên file "' + root.name + '" không khớp file dự kiến "' + expectedDocName + '".');
  }

  // 2. Expected Page IDs check
  const expectedPageIds = [
    '4085:11742', // Catalog v1
    '4034:84',    // Pilot / Airdata Evolution
    '4103:3162',  // States & DatePicker
    '4085:9840',  // Expansion v1
    '4131:6706',  // Product Screens
    '0:1',        // Original Page 1 (Baseline)
    '4016:847',   // Archive / Scratch Spike
  ];

  const actualPageIds = root.children.map(p => p.id);
  const missingPageIds = expectedPageIds.filter(id => !actualPageIds.includes(id));
  if (missingPageIds.length > 0) {
    throw new Error('Preflight metadata thất bại: Thiếu các page ID bắt buộc: ' + missingPageIds.join(', '));
  }

  if (root.children.length !== expectedPageIds.length) {
    throw new Error('Preflight metadata thất bại: Số lượng trang không khớp (tìm thấy ' + root.children.length + ', dự kiến ' + expectedPageIds.length + ').');
  }
}

async function organizeAirdataPages(api: PluginAPI): Promise<OrganizePagesResult> {
  // 1. Dedicated lightweight metadata preflight (không gọi loadAsync sâu)
  await assertAirdataPagesPreflight(api, 'MMpjP9AnveDuv43uqRxMsQ');

  const root = api.root;
  if (!root) throw new Error('Document root not accessible');

  // 2. Thu thập live native inventory trước khi sửa
  const beforePages = root.children.map((p, idx) => ({
    index: idx,
    id: p.id,
    name: p.name,
  }));

  // Kế hoạch phục hồi (Rollback mapping plan)
  const rollbackPlan: RollbackPageItem[] = beforePages.map(p => ({
    id: p.id,
    rollbackIndex: p.index,
    rollbackName: p.name,
  }));

  // 3. Định nghĩa thông số 7 trang theo cấu trúc mục tiêu
  const targetSpecs = [
    {
      group: 'Bắt đầu / hướng dẫn',
      targetIndex: 0,
      id: '4085:11742',
      newName: '01 · Bắt đầu / Hướng dẫn & Catalog',
      reason: 'Trang tổng quan thư viện, hướng dẫn sử dụng và catalog trực quan 40 component families.',
    },
    {
      group: 'Components Core',
      targetIndex: 1,
      id: '4034:84',
      newName: '02 · Components Core (Pilot / Airdata Evolution)',
      reason: 'Các components tương tác nền tảng: Input (wired), Checkbox (wired), 12 pilot icons và Table & Form Review.',
    },
    {
      group: 'Components Data & Forms',
      targetIndex: 2,
      id: '4103:3162',
      newName: '03 · Components Data & Forms (Airdata / States & DatePicker)',
      reason: 'DatePicker (12 variants), matrix trạng thái và bảng chọn ngày tháng nghiệp vụ.',
    },
    {
      group: 'Components Expansion',
      targetIndex: 3,
      id: '4085:9840',
      newName: '04 · Components Expansion (Airdata / Expansion v1)',
      reason: '20 component sets mở rộng (213 variants): Avatar, Card, Collapse, Descriptions, Divider, Drawer, Empty, InputNumber, List, Notification, Rate, Result, Segmented, Skeleton, Slider, Statistic, Steps, Tag, Timeline, Upload.',
    },
    {
      group: 'Product Screens',
      targetIndex: 4,
      id: '4131:6706',
      newName: '05 · Product Screens (Airdata / Product Screens)',
      reason: '4 màn hình nghiệp vụ hoàn chỉnh (Booking 1440 & 1024, Accounting 1440 & 1024) ráp từ design system components.',
    },
    {
      group: 'Original — Page 1',
      targetIndex: 5,
      id: '0:1',
      newName: '06 · Original — Page 1',
      reason: 'Trang baseline nguyên bản kế thừa ban đầu (20 component sets, 198 variants). Giữ nguyên tuyệt đối 100% node IDs và vị trí toạ độ canvas.',
    },
    {
      group: 'Archive',
      targetIndex: 6,
      id: '4016:847',
      newName: '07 · Archive / Scratch Spike',
      reason: 'Lưu trữ các khung phác thảo, spike thử nghiệm ban đầu.',
    },
  ];

  const mapping: PageMappingItem[] = [];

  // 4. Bước A: Đổi tên từng trang
  for (const spec of targetSpecs) {
    const page = root.children.find(p => p.id === spec.id);
    if (!page) {
      throw new Error('Không tìm thấy trang ID ' + spec.id + ' (' + spec.group + ')');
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

  // 5. Bước B: Sắp xếp lại thứ tự trang trong document root
  for (let i = 0; i < targetSpecs.length; i++) {
    const spec = targetSpecs[i];
    const page = root.children.find(p => p.id === spec.id);
    if (page) {
      root.insertChild(i, page);
    }
  }

  // 6. Kiểm tra lại bằng metadata native sau khi đổi
  const afterPages = root.children.map((p, idx) => ({
    index: idx,
    id: p.id,
    name: p.name,
  }));

  const expectedPageIds = targetSpecs.map(s => s.id);
  const pageCountIntegrity = beforePages.length === afterPages.length && afterPages.length === targetSpecs.length;
  const pageIdsIntegrity = expectedPageIds.every(id => afterPages.some(p => p.id === id));
  const orderAndNamesIntegrity = afterPages.every((p, i) => p.id === targetSpecs[i].id && p.name === targetSpecs[i].newName);

  const passed = pageCountIntegrity && pageIdsIntegrity && orderAndNamesIntegrity;

  return {
    passed,
    action: 'ORGANIZE_PAGES',
    timestamp: new Date().toISOString(),
    targetFileKey: api.fileKey || 'MMpjP9AnveDuv43uqRxMsQ',
    docName: root.name,
    totalPages: root.children.length,
    before: beforePages,
    after: afterPages,
    mapping,
    rollbackPlan,
    pageCountIntegrity,
    pageIdsIntegrity,
    orderAndNamesIntegrity,
    deepContentVerification: 'chưa kiểm tra lại nội dung/linkage',
    deepContentNote: 'Thao tác chỉ thay đổi metadata trang (rename/reorder); không gọi loadAsync tải sâu các trang nền để tránh nghẽn mạng theo yêu cầu. Chưa kiểm tra lại nội dung/linkage.',
  };
}
