/**
 * Airdata Design System — Visual States & Variants Documentation Generator
 * Target Document: MMpjP9AnveDuv43uqRxMsQ (Airdata DS — 06B.2C Spike Test)
 *
 * Scope: 8 heavily used families:
 * 1. Button (Master: 1:548, 15 variants) -> Page 02 · Components Core
 * 2. Tabs (Master: 2004:100, 5 variants) -> Page 02 · Components Core
 * 3. Pagination (Master: 2004:121, 7 variants) -> Page 02 · Components Core
 * 4. Input wired (Master: 4075:2462, 16 variants) -> Page 02 · Components Core
 * 5. Checkbox wired (Master: 4072:1973, 12 variants) -> Page 02 · Components Core
 * 6. DataTable (Master: 4045:2249, 18 variants) -> Page 02 · Components Core
 * 7. Select (Master: 9:103, 8 variants) -> Page 03 · Components Data & Forms
 * 8. DatePicker (Master: 4103:5307, 12 variants) -> Page 03 · Components Data & Forms
 */

interface StateDocFamilySpec {
  family: string;
  masterSetId: string;
  targetPageId: string;
  targetPageName: string;
  originBadge: string;
  variantCount: number;
  batch: 1 | 2 | 3;
  usageGuide: string[];
  propertyNames: string[];
  missingStatesNotice: string[];
  recommendedVariantProps: Record<string, string>;
  catalogCardFamilyName?: string;
}

interface StateDocFamilyResult {
  family: string;
  sectionId: string;
  targetPageId: string;
  targetPageName: string;
  masterSetId: string;
  expectedVariantsCount: number;
  actualVariantsCount: number;
  matrixInstancesCount: number;
  matrixInstancesVerified: number;
  defaultInstanceVerified: boolean;
  verifiedLinkage: boolean;
  catalogCardLinked: boolean;
  hasValidScreenshot: boolean;
  screenshotsCount?: number;
  dimensions?: { width: number; height: number };
  nodeCount?: number;
  screenshotFilename?: string;
  wasReused: boolean;
  status: 'VERIFIED' | 'PARTIAL' | 'ERROR';
}

interface StateDocResult {
  passed: boolean;
  status: 'COMPLETED' | 'PARTIAL' | 'FAILED';
  action: 'BUILD_STATES_DOCS';
  timestamp: string;
  targetFileKey: string;
  docName: string;
  requestedBatch: string | number;
  stuckStep?: string;
  completedFamiliesCount: number;
  totalTargetFamilies: number;
  batchFamiliesCount: number;
  completedFamilies: string[];
  pendingFamilies: string[];
  partialFamilies: string[];
  baselinePreservedScope: string;
  catalogPaginationHighlighted: boolean;
  sectionsCreated: StateDocFamilyResult[];
  screenshots: {
    nodeId: string;
    family: string;
    name: string;
    filename: string;
    pngBase64: string;
    width?: number;
    height?: number;
    nodeCount?: number;
    exportTimeMs?: number;
    scale?: number;
  }[];
}

const TARGET_8_FAMILIES: StateDocFamilySpec[] = [
  // --- BATCH 1: Actions & Navigation ---
  {
    family: 'Button',
    masterSetId: '1:548',
    targetPageId: '4034:84',
    targetPageName: '02 · Components Core (Pilot / Airdata Evolution)',
    originBadge: 'Core Baseline',
    variantCount: 15,
    batch: 1,
    usageGuide: [
      'Nút tương tác chính của giao diện Airdata, điều hướng luồng nghiệp vụ tìm kiếm và đặt vé.',
      'Primary: Nút hành động chính duy nhất trên màn hình hoặc modal (ví dụ: "Tìm chuyến bay", "Xác nhận đặt chỗ", "Thanh toán").',
      'Secondary: Nút hành động bổ trợ, không mang tính quyết định (ví dụ: "Đổi lịch bay", "Quay lại").',
      'Outline: Nút phụ có viền nhẹ, dùng khi cần tương phản nhẹ với nền (ví dụ: "Tải vé điện tử", "In biên nhận").',
      'Text: Nút hành động không viền, dùng cho tác vụ phụ kín đáo (ví dụ: "Bỏ qua", "Chi tiết điều kiện vé").',
      'Danger: Nút cảnh báo hành động có rủi ro hoặc hủy giao dịch (ví dụ: "Hủy đặt chỗ", "Xóa hành khách").'
    ],
    propertyNames: [
      'Variant (primary | secondary | outline | text | danger)',
      'Size (sm | md | lg)',
      'Label#1:6 (Text)',
      'Disabled#1:22 (Boolean)',
      'Loading#1:38 (Boolean)',
      'FullWidth#1:54 (Boolean)',
      'HasLeadingIcon#1:70 (Boolean)',
      'HasTrailingIcon#1:86 (Boolean)'
    ],
    missingStatesNotice: [
      'Trạng thái Hover, Focused, Pressed/Active không phải là physical variants trong ComponentSet (được xử lý qua Figma Prototype interactions hoặc CSS web).',
      'Chưa hỗ trợ biến thể "Ghost" hoặc "Warning" chuyên biệt.',
      'Kích thước chỉ hỗ trợ sm (32px), md (40px), lg (48px); chưa có kích thước xs hoặc xl.'
    ],
    recommendedVariantProps: { Variant: 'primary', Size: 'md' },
    catalogCardFamilyName: 'Button'
  },
  {
    family: 'Tabs',
    masterSetId: '2004:100',
    targetPageId: '4034:84',
    targetPageName: '02 · Components Core (Pilot / Airdata Evolution)',
    originBadge: 'Core Baseline',
    variantCount: 5,
    batch: 1,
    usageGuide: [
      'Thanh chuyển đổi các khung nhìn/luồng nghiệp vụ song song trên cùng một màn hình.',
      'Ứng dụng tiêu biểu trong Airdata: Phân loại chặng bay "Khứ hồi", "Một chiều", "Nhiều chặng".',
      'Chỉ duy nhất một tab ở trạng thái Active tại một thời điểm, hiển thị thanh chỉ báo gạch chân màu xanh thương hiệu Airdata (#16610E).'
    ],
    propertyNames: [
      'ItemState (default | active | disabled)',
      'Size (md | sm)',
      'Label (Text)',
      'Active (Boolean)',
      'Disabled (Boolean)'
    ],
    missingStatesNotice: [
      'Chưa hỗ trợ dạng Tab có Icon kèm theo (Tab with Icon) hoặc Tab có huy hiệu số lượng (Tab with Badge).',
      'Chưa có biến thể Card Tabs (dạng viên thuốc/hộp viền); nếu cần dạng này khuyến nghị dùng component "Segmented".'
    ],
    recommendedVariantProps: { ItemState: 'active' },
    catalogCardFamilyName: 'Tabs'
  },
  {
    family: 'Pagination',
    masterSetId: '2004:121',
    targetPageId: '4034:84',
    targetPageName: '02 · Components Core (Pilot / Airdata Evolution)',
    originBadge: 'Core Baseline',
    variantCount: 7,
    batch: 1,
    usageGuide: [
      'Thành phần điều hướng phân trang cho danh sách dữ liệu chuyến bay, lịch sử đặt chỗ và đối soát kế toán.',
      'Gồm các item số trang, nút tiến/lùi (‹ / ›) và nút ngắt quãng (…).',
      'Trang hiện tại (Current=true) được làm nổi bật với màu xanh thương hiệu. Nút Prev bị disabled khi đang ở trang 1.'
    ],
    propertyNames: [
      'ItemType (page | prev | next | jump)',
      'ItemState (default | current | disabled)',
      'Label (Text)',
      'Current (Boolean)',
      'Disabled (Boolean)'
    ],
    missingStatesNotice: [
      'Chưa có ô nhập số trang trực tiếp (QuickJumper / Go to page input).',
      'Chưa tích hợp bộ chọn số dòng trên mỗi trang (Page Size Selector: "10 / trang", "20 / trang").'
    ],
    recommendedVariantProps: { ItemType: 'page', ItemState: 'current' },
    catalogCardFamilyName: 'Pagination'
  },

  // --- BATCH 2: Core Forms & Controls ---
  {
    family: 'Input (wired)',
    masterSetId: '4075:2462',
    targetPageId: '4034:84',
    targetPageName: '02 · Components Core (Pilot / Airdata Evolution)',
    originBadge: 'Core Wired ⭐',
    variantCount: 16,
    batch: 2,
    usageGuide: [
      'Trường nhập văn bản đơn dòng tiêu chuẩn cho họ tên hành khách, số điện thoại, mã đặt chỗ PNR.',
      'Khuyến nghị bắt buộc: Luôn sử dụng bản Wired tại Page 02 (#4075:2462) thay cho bản baseline tĩnh tại Page 06.',
      'Trục Content: "Content=value" nối với chữ nhập thực tế; "Content=placeholder" hiển thị gợi ý mờ. Cần chọn đúng variant khi thiết kế vì Figma không tự suy luận từ chuỗi rỗng.',
      'Validation: Hỗ trợ Validation=error cho thông báo lỗi trường bắt buộc hoặc sai định dạng.'
    ],
    propertyNames: [
      'Size (md | sm)',
      'State (default | disabled)',
      'Validation (default | error)',
      'Content (value | placeholder)',
      'LabelText (Text)',
      'Value / Placeholder (Text)',
      'HasLeadingIcon (Boolean)',
      'HasTrailingIcon (Boolean)',
      'HasClearButton (Boolean)'
    ],
    missingStatesNotice: [
      'Chưa có Size=lg trong bản Wired (chỉ hỗ trợ sm và md).',
      'Chưa có trạng thái Validation=warning hoặc success (chỉ có default và error).',
      'Trạng thái Focused/Active là tương tác động, không tồn tại dưới dạng physical variant riêng biệt.'
    ],
    recommendedVariantProps: { Size: 'md', State: 'default', Validation: 'default', Content: 'value' },
    catalogCardFamilyName: 'Input'
  },
  {
    family: 'Checkbox (wired)',
    masterSetId: '4072:1973',
    targetPageId: '4034:84',
    targetPageName: '02 · Components Core (Pilot / Airdata Evolution)',
    originBadge: 'Core Wired ⭐',
    variantCount: 12,
    batch: 2,
    usageGuide: [
      'Hộp kiểm lựa chọn một hoặc nhiều phương án: điều khoản dịch vụ, dịch vụ cộng thêm, chọn hàng trong bảng.',
      'Khuyến nghị bắt buộc: Luôn sử dụng bản Wired tại Page 02 (#4072:1973). Đã đấu nối trực tiếp vector marks điều khiển qua properties.',
      'Trạng thái Indeterminate: Khi cả Checked và Indeterminate đều bật, vector gạch ngang được ưu tiên hiển thị trên vector dấu tích. Dùng cho tiêu đề chọn tất cả khi mới chọn một phần danh sách.'
    ],
    propertyNames: [
      'Size (sm | md | lg)',
      'State (default | hover | focus | disabled)',
      'Checked (Boolean - hiển thị vector Checkmark)',
      'Indeterminate (Boolean - hiển thị vector Indeterminate)',
      'LabelText (Text)',
      'HasLabel (Boolean)',
      'HasHelperText (Boolean)',
      'Invalid (Boolean)'
    ],
    missingStatesNotice: [
      'Variant focus thể hiện viền ring tĩnh phục vụ thiết kế; trên web được bổ sung tự động qua CSS :focus-visible.',
      'Bản baseline tại Page 06 (#1:840) không tự động đổi vector mark qua boolean property (chỉ bản Wired #4072:1973 hỗ trợ).'
    ],
    recommendedVariantProps: { Size: 'md', State: 'default' },
    catalogCardFamilyName: 'Checkbox'
  },

  // --- BATCH 3: Data Display & Form Evolution ---
  {
    family: 'DataTable',
    masterSetId: '4045:2249',
    targetPageId: '4034:84',
    targetPageName: '02 · Components Core (Pilot / Airdata Evolution)',
    originBadge: 'Core Table ⭐',
    variantCount: 18,
    batch: 3,
    usageGuide: [
      'Bảng dữ liệu chuyến bay, danh sách hành khách và báo cáo công nợ đại lý của Airdata.',
      'Được hợp thành từ hệ thống phân cấp: Cell (#4042:814) -> Row (#4045:966) -> DataTable (#4045:2249).',
      'State=populated: Hiển thị đầy đủ các dòng dữ liệu. State=loading: Trạng thái đang tải. State=empty: Trạng thái không có bản ghi.',
      'Selection=multiple: Tích hợp sẵn Checkbox wired ở cột đầu tiên cho từng hàng và header.'
    ],
    propertyNames: [
      'State (populated | loading | empty)',
      'Density (comfortable | compact)',
      'Selection (none | single | multiple)'
    ],
    missingStatesNotice: [
      'Chưa hỗ trợ tính năng cố định cột (Fixed/Pinned Column) hoặc ghim hàng tổng kết (Summary Row).',
      'Bộ phân trang (Pagination) là thành phần độc lập đặt dưới bảng, không ghép cứng trong Table master set.'
    ],
    recommendedVariantProps: { State: 'populated', Density: 'comfortable', Selection: 'multiple' },
    catalogCardFamilyName: 'Table (DataTable)'
  },
  {
    family: 'Select',
    masterSetId: '9:103',
    targetPageId: '4103:3162',
    targetPageName: '03 · Components Data & Forms (Airdata / States & DatePicker)',
    originBadge: 'Core Baseline',
    variantCount: 8,
    batch: 3,
    usageGuide: [
      'Menu thả xuống chọn một giá trị duy nhất từ danh sách hữu hạn định sẵn (ví dụ: Hạng vé, Quốc tịch, Đơn vị tiền tệ).',
      'Gồm nhãn trường (LabelText), giá trị được chọn (ValueText), văn bản trợ giúp (HelperText) và mũi tên dropdown.',
      'Hỗ trợ Validation=error với viền đỏ khi người dùng chưa chọn giá trị bắt buộc.'
    ],
    propertyNames: [
      'Size (md | sm)',
      'State (default | disabled)',
      'Validation (default | error)',
      'LabelText#9:0 (Text)',
      'HasLabel#9:9 (Boolean)',
      'ValueText#9:18 (Text)',
      'HasHelperText#9:27 (Boolean)',
      'HelperText#9:36 (Text)',
      'Disabled#9:45 (Boolean)',
      'Required#9:54 (Boolean)'
    ],
    missingStatesNotice: [
      'Chưa có Size=lg (chỉ hỗ trợ sm và md).',
      'Chưa hỗ trợ tính năng chọn nhiều mục (Multi-Select) hoặc hiển thị thẻ Tags bên trong khung nhập.',
      'Khung danh sách lựa chọn xổ xuống (Dropdown Menu List) là popover riêng biệt, không đính kèm bên trong ComponentSet.'
    ],
    recommendedVariantProps: { Size: 'md', State: 'default', Validation: 'default' },
    catalogCardFamilyName: 'Select'
  },
  {
    family: 'DatePicker',
    masterSetId: '4103:5307',
    targetPageId: '4103:3162',
    targetPageName: '03 · Components Data & Forms (Airdata / States & DatePicker)',
    originBadge: 'Data & Forms ⭐',
    variantCount: 12,
    batch: 3,
    usageGuide: [
      'Bộ chọn ngày bay chuyên sâu của Airdata, tích hợp các Calendar Panels trực quan.',
      'Mode=single: Dùng cho chuyến bay một chiều hoặc ngày khởi hành đơn.',
      'Mode=range: Dùng cho chuyến bay khứ hồi (ngày đi - ngày về).',
      'Open=true: Hiển thị panel lịch tháng trực tiếp dưới trường nhập để người dùng chọn ngày.'
    ],
    propertyNames: [
      'Mode (single | range)',
      'State (default | disabled | error)',
      'Open (false | true)'
    ],
    missingStatesNotice: [
      'Chưa hỗ trợ bộ chọn giờ (TimePicker) hoặc chọn tháng/năm độc lập (Month/Year Picker).',
      'Các phím tắt chọn nhanh ("Hôm nay", "Tuần này", "Tháng tới") chưa được tích hợp sẵn trong panel variant.'
    ],
    recommendedVariantProps: { Mode: 'single', State: 'default', Open: 'false' },
    catalogCardFamilyName: 'DatePicker'
  }
];

// Helper styles and colors (Airdata Brand Green #16610E - 7.64:1 AAA contrast on white)
const BRAND_GREEN = { r: 22 / 255, g: 97 / 255, b: 14 / 255 }; // #16610E
const BRAND_GREEN_LIGHT = { r: 232 / 255, g: 245 / 255, b: 229 / 255 }; // #E8F5E5 (brand.airdata.green-50)
const BRAND_GREEN_BORDER = { r: 199 / 255, g: 231 / 255, b: 191 / 255 }; // #C7E7BF (brand.airdata.green-100)
const SLATE_900 = { r: 15 / 255, g: 23 / 255, b: 42 / 255 };
const SLATE_700 = { r: 51 / 255, g: 65 / 255, b: 85 / 255 };
const SLATE_500 = { r: 100 / 255, g: 116 / 255, b: 139 / 255 };
const SLATE_200 = { r: 226 / 255, g: 232 / 255, b: 240 / 255 };
const SLATE_50 = { r: 248 / 255, g: 250 / 255, b: 252 / 255 };
const WHITE = { r: 1, g: 1, b: 1 };
const AMBER_BG = { r: 255 / 255, g: 251 / 255, b: 235 / 255 };
const AMBER_BORDER = { r: 217 / 255, g: 119 / 255, b: 6 / 255 };
const AMBER_TEXT = { r: 146 / 255, g: 64 / 255, b: 14 / 255 };

const PLUGIN_DATA_KEY_MANAGED = 'airdataManagedDocSection';
const PLUGIN_DATA_KEY_FAMILY = 'airdataDocSectionFamily';
const PLUGIN_DATA_VERSION = 'v1';

function isManagedDocSection(node: SceneNode, family?: string): boolean {
  if (node.type !== 'FRAME') return false;
  const isManaged = node.getPluginData(PLUGIN_DATA_KEY_MANAGED) === PLUGIN_DATA_VERSION;
  const nodeFamily = node.getPluginData(PLUGIN_DATA_KEY_FAMILY);
  if (isManaged) {
    return family ? nodeFamily === family : true;
  }
  // Fallback nhận diện section r17 đã tạo trước khi có pluginData:
  // Khung có tên bắt đầu bằng "DocSection · " và nằm ở toạ độ x >= 5000
  if (family) {
    return node.name === `DocSection · ${family}` && node.x >= 5000;
  }
  return node.name.startsWith('DocSection · ') && node.x >= 5000;
}

function countSubtreeNodes(node: SceneNode): number {
  if ('findAll' in node && typeof (node as any).findAll === 'function') {
    try {
      return (node as any).findAll().length + 1;
    } catch (_) {}
  }
  let count = 1;
  if ('children' in node && Array.isArray((node as any).children)) {
    for (const c of (node as any).children) {
      count += countSubtreeNodes(c);
    }
  }
  return count;
}

async function safeLoadFontWithTimeout(api: PluginAPI, font: FontName, timeoutMs = 2000): Promise<boolean> {
  try {
    const loadPromise = api.loadFontAsync(font);
    loadPromise.catch(() => {});
    const timeoutPromise = new Promise<'TIMEOUT'>(resolve => setTimeout(() => resolve('TIMEOUT'), timeoutMs));
    const res = await Promise.race([loadPromise, timeoutPromise]);
    return res !== 'TIMEOUT';
  } catch (_) {
    return false;
  }
}

async function safeSetText(api: PluginAPI, textNode: TextNode, chars: string, font?: FontName): Promise<void> {
  const targetFont = font ? { ...font } : { family: 'Segoe UI', style: 'Regular' };
  if (targetFont.style === 'SemiBold') {
    targetFont.style = 'Semibold';
  }
  try {
    if (typeof targetFont === 'object' && targetFont.family) {
      await safeLoadFontWithTimeout(api, targetFont, 2000);
      textNode.fontName = targetFont;
    }
    textNode.characters = chars;
  } catch (_) {
    try {
      await safeLoadFontWithTimeout(api, { family: 'Segoe UI', style: 'Regular' }, 2000);
      textNode.fontName = { family: 'Segoe UI', style: 'Regular' };
      textNode.characters = chars;
    } catch (_) {}
  }
}

function createDocsAutoLayout(name: string, direction: 'HORIZONTAL' | 'VERTICAL', spacing: number): FrameNode {
  const frame = figma.createFrame();
  frame.name = name;
  frame.layoutMode = direction;
  frame.itemSpacing = spacing;
  frame.paddingTop = 0;
  frame.paddingBottom = 0;
  frame.paddingLeft = 0;
  frame.paddingRight = 0;
  frame.fills = [];
  frame.strokes = [];
  return frame;
}

function findNodeDescendant<T extends BaseNode>(parent: BaseNode, predicate: (n: BaseNode) => boolean): T | null {
  if (predicate(parent)) return parent as T;
  if ('children' in parent) {
    for (const child of (parent as any).children) {
      const found = findNodeDescendant<T>(child, predicate);
      if (found) return found;
    }
  }
  return null;
}

function findNodeDescendants<T extends BaseNode>(parent: BaseNode, predicate: (n: BaseNode) => boolean): T[] {
  const results: T[] = [];
  if (predicate(parent)) results.push(parent as T);
  if ('children' in parent) {
    for (const child of (parent as any).children) {
      results.push(...findNodeDescendants<T>(child, predicate));
    }
  }
  return results;
}

async function safeGetAsyncMainComp(instance: InstanceNode, timeoutMs = 2000): Promise<ComponentNode | null> {
  try {
    const p = instance.getMainComponentAsync();
    const timeout = new Promise<null>(resolve => setTimeout(() => resolve(null), timeoutMs));
    return await Promise.race([p, timeout]);
  } catch (_) {
    return null;
  }
}

async function buildAirdataStatesDocs(api: PluginAPI, params: { batch?: number | string; preserveExistingButton?: boolean } = {}): Promise<StateDocResult> {
  const root = api.root;
  if (!root) throw new Error('Root document không tồn tại.');

  const requestedBatch = params.batch !== undefined ? params.batch : 'all';

  // 1. Phân loại các families cần làm dựa trên requestedBatch
  let targetFamilies = TARGET_8_FAMILIES;
  if (requestedBatch === 1 || requestedBatch === '1') {
    targetFamilies = TARGET_8_FAMILIES.filter(f => f.batch === 1);
  } else if (requestedBatch === 2 || requestedBatch === '2') {
    targetFamilies = TARGET_8_FAMILIES.filter(f => f.batch === 2);
  } else if (requestedBatch === 3 || requestedBatch === '3') {
    targetFamilies = TARGET_8_FAMILIES.filter(f => f.batch === 3);
  }

  // 2. Nạp các trang cơ sở bắt buộc (dynamic-page)
  const page0 = root.children.find(p => p.id === '0:1');
  const pageCatalog = root.children.find(p => p.id === '4085:11742');
  const page02 = root.children.find(p => p.id === '4034:84');
  const page03 = root.children.find(p => p.id === '4103:3162');
  const page05 = root.children.find(p => p.id === '4131:6706');

  if (!page0 || !page02 || !page03 || !pageCatalog) {
    throw new Error('Thiếu các trang cơ sở bắt buộc (0:1, 4034:84, 4103:3162, 4085:11742).');
  }

  // Tải ngầm các trang để truy cập ComponentSets
  if (typeof page0.loadAsync === 'function') await page0.loadAsync();
  if (typeof page02.loadAsync === 'function') await page02.loadAsync();
  if (typeof page03.loadAsync === 'function') await page03.loadAsync();
  if (typeof pageCatalog.loadAsync === 'function') await pageCatalog.loadAsync();

  // Đảm bảo Segoe UI có sẵn cho rendered instances
  const fontsToLoad: FontName[] = [
    { family: 'Segoe UI', style: 'Regular' },
    { family: 'Segoe UI', style: 'Semibold' },
    { family: 'Segoe UI', style: 'Bold' }
  ];
  for (const f of fontsToLoad) {
    await safeLoadFontWithTimeout(api, f, 1500);
  }

  // 3. Highlight trang 1 trong preview Pagination trên Catalog Board (Page 01)
  let catalogPaginationHighlighted = false;
  try {
    const catalogBoard = pageCatalog.children.find(n => n.name.includes('Component catalog v2') || n.id === '4172:9866') as FrameNode;
    if (catalogBoard) {
      const pagCard = findNodeDescendant<FrameNode>(catalogBoard, n => n.name === 'Card · Pagination');
      if (pagCard) {
        const instP1 = findNodeDescendant<InstanceNode>(pagCard, n => n.name === 'Page / 1 (Active)');
        if (instP1) {
          // Làm nổi bật trang 1: Tô màu xanh thương hiệu Airdata #16610E, chữ trắng in đậm
          instP1.fills = [{ type: 'SOLID', color: BRAND_GREEN }];
          instP1.strokes = [{ type: 'SOLID', color: BRAND_GREEN }];
          instP1.strokeWeight = 1;
          instP1.cornerRadius = 4;
          const textNodes = findNodeDescendants<TextNode>(instP1, n => n.type === 'TEXT');
          for (const t of textNodes) {
            await safeSetText(api, t, '1', { family: 'Segoe UI', style: 'Bold' });
            t.fills = [{ type: 'SOLID', color: WHITE }];
          }
          catalogPaginationHighlighted = true;
        }
      }
    }
  } catch (err) {
    console.warn('Lỗi khi highlight Pagination preview trên catalog:', err);
  }

  // 4. Nhóm các families theo Target Page để tối ưu hóa việc chuyển trang
  const sectionsCreated: StateDocFamilyResult[] = [];
  const screenshots: StateDocResult['screenshots'] = [];
  let stuckStep: string | undefined = undefined;

  // Nhóm theo trang
  const targetPageMap = new Map<PageNode, StateDocFamilySpec[]>();
  for (const fam of targetFamilies) {
    const p = fam.targetPageId === '4034:84' ? page02 : page03;
    if (!targetPageMap.has(p)) targetPageMap.set(p, []);
    targetPageMap.get(p)!.push(fam);
  }

  for (const [targetPage, pageFams] of targetPageMap.entries()) {
    if (stuckStep) break;

    // Chuyển currentPage sang targetPage trước khi tạo và xuất PNG
    if (api.currentPage?.id !== targetPage.id && typeof api.setCurrentPageAsync === 'function') {
      await api.setCurrentPageAsync(targetPage);
    }

    // 1. Tính toán toạ độ Y an toàn: xét TOÀN BỘ các frame trên targetPage có x >= 5000 (Item 1)
    // (Bao gồm cả các DocSection đã tồn tại từ các batch trước hoặc frames cũ)
    let maxY = 120;
    for (const child of targetPage.children) {
      if (child.x >= 5000) {
        maxY = Math.max(maxY, child.y + child.height + 80);
      }
    }

    for (const fam of pageFams) {
      if (stuckStep) break;

      // Tìm master set
      const masterSetNode = (await api.getNodeByIdAsync(fam.masterSetId)) as ComponentSetNode;
      if (!masterSetNode || masterSetNode.type !== 'COMPONENT_SET') {
        console.warn(`Không tìm thấy master ComponentSet cho ${fam.family} (${fam.masterSetId})`);
        continue;
      }

      const compChildren = masterSetNode.children.filter(c => c.type === 'COMPONENT') as ComponentNode[];

      // --- BƯỚC 1: DỰNG HOẶC TÁI SỬ DỤNG VÀ KIỂM TRA LINKAGE ---
      const existingSection = targetPage.children.find(n => isManagedDocSection(n, fam.family)) as FrameNode | undefined;
      let isAlreadyComplete = false;
      let existingInstances: InstanceNode[] = [];
      if (existingSection) {
        existingInstances = findNodeDescendants<InstanceNode>(existingSection, n => n.type === 'INSTANCE');
        if (existingInstances.length >= compChildren.length) {
          isAlreadyComplete = true;
        }
      }

      let sectionFrame: FrameNode;
      let wasReused = false;
      let defaultLinkage = false;
      let createdInstancesInMatrix = 0;
      let verifiedInstancesInMatrix = 0;
      let overallLinkage = false;

      if (isAlreadyComplete && existingSection) {
        // TÁI SỬ DỤNG NGUYÊN VẸN SECTION ĐÃ ĐẠT (Button hoặc các section đã dựng ở checkpoint b9eb51d)
        sectionFrame = existingSection;
        wasReused = true;
        sectionFrame.setPluginData(PLUGIN_DATA_KEY_MANAGED, PLUGIN_DATA_VERSION);
        sectionFrame.setPluginData(PLUGIN_DATA_KEY_FAMILY, fam.family);

        console.log(`[Airdata Docs] Tái sử dụng nguyên vẹn DocSection · ${fam.family} (Node ID: ${sectionFrame.id}, ${existingInstances.length} instances có sẵn).`);

        createdInstancesInMatrix = compChildren.length;
        let verifiedCount = 0;
        for (const inst of existingInstances) {
          const mainComp = await safeGetAsyncMainComp(inst);
          const isLinked = Boolean(mainComp && mainComp.parent && mainComp.parent.id === fam.masterSetId);
          if (isLinked) {
            verifiedCount++;
            if (inst.name.includes('(Default)') || inst.name.includes('Variant [1]')) {
              defaultLinkage = true;
            }
          }
        }
        verifiedInstancesInMatrix = verifiedCount >= compChildren.length ? compChildren.length : verifiedCount;
        overallLinkage = defaultLinkage && (verifiedInstancesInMatrix >= compChildren.length);
      } else {
        if (existingSection) {
          sectionFrame = existingSection;
          wasReused = true;
          sectionFrame.setPluginData(PLUGIN_DATA_KEY_MANAGED, PLUGIN_DATA_VERSION);
          sectionFrame.setPluginData(PLUGIN_DATA_KEY_FAMILY, fam.family);
          for (const c of [...sectionFrame.children]) {
            c.remove();
          }
        } else {
          sectionFrame = figma.createFrame();
          sectionFrame.name = `DocSection · ${fam.family}`;
          sectionFrame.setPluginData(PLUGIN_DATA_KEY_MANAGED, PLUGIN_DATA_VERSION);
          sectionFrame.setPluginData(PLUGIN_DATA_KEY_FAMILY, fam.family);
          targetPage.appendChild(sectionFrame);
          sectionFrame.x = 5200;
          sectionFrame.y = maxY;
          maxY += 800;
        }

        // Thiết lập thuộc tính container
        sectionFrame.layoutMode = 'VERTICAL';
        sectionFrame.itemSpacing = 28;
        sectionFrame.paddingTop = 36;
        sectionFrame.paddingBottom = 36;
        sectionFrame.paddingLeft = 40;
        sectionFrame.paddingRight = 40;
        sectionFrame.fills = [{ type: 'SOLID', color: WHITE }];
        sectionFrame.strokes = [{ type: 'SOLID', color: SLATE_200 }];
        sectionFrame.strokeWeight = 1;
        sectionFrame.cornerRadius = 16;
        sectionFrame.clipsContent = false;
        sectionFrame.counterAxisSizingMode = 'FIXED';
        sectionFrame.primaryAxisSizingMode = 'AUTO';
        try {
          sectionFrame.resize(1280, Math.max(100, sectionFrame.height || 100));
        } catch (_) {}

      // --- Header Block ---
      const headerBlock = createDocsAutoLayout('Header Block', 'VERTICAL', 12);
      headerBlock.counterAxisSizingMode = 'FIXED';
      headerBlock.resize(1200, 80);

      const eyebrowRow = createDocsAutoLayout('Eyebrow Row', 'HORIZONTAL', 12);
      eyebrowRow.counterAxisAlignItems = 'CENTER';

      const eyebrow = figma.createText();
      await safeSetText(api, eyebrow, 'AIRDATA DESIGN SYSTEM · STATES & VARIANTS SPECIFICATION', { family: 'Segoe UI', style: 'Bold' });
      eyebrow.fontSize = 11;
      eyebrow.fills = [{ type: 'SOLID', color: BRAND_GREEN }];

      const badge = createDocsAutoLayout('Origin Badge', 'HORIZONTAL', 0);
      badge.paddingTop = 3;
      badge.paddingBottom = 3;
      badge.paddingLeft = 8;
      badge.paddingRight = 8;
      badge.fills = [{ type: 'SOLID', color: BRAND_GREEN_LIGHT }];
      badge.cornerRadius = 4;
      const badgeText = figma.createText();
      await safeSetText(api, badgeText, fam.originBadge, { family: 'Segoe UI', style: 'Semibold' });
      badgeText.fontSize = 11;
      badgeText.fills = [{ type: 'SOLID', color: BRAND_GREEN }];
      badge.appendChild(badgeText);

      const masterIdBadge = createDocsAutoLayout('Master ID Badge', 'HORIZONTAL', 0);
      masterIdBadge.paddingTop = 3;
      masterIdBadge.paddingBottom = 3;
      masterIdBadge.paddingLeft = 8;
      masterIdBadge.paddingRight = 8;
      masterIdBadge.fills = [{ type: 'SOLID', color: SLATE_50 }];
      masterIdBadge.strokes = [{ type: 'SOLID', color: SLATE_200 }];
      masterIdBadge.strokeWeight = 1;
      masterIdBadge.cornerRadius = 4;
      const masterIdText = figma.createText();
      await safeSetText(api, masterIdText, `Master ID: ${fam.masterSetId} (${fam.variantCount} variants)`, { family: 'Segoe UI', style: 'Regular' });
      masterIdText.fontSize = 11;
      masterIdText.fills = [{ type: 'SOLID', color: SLATE_700 }];
      masterIdBadge.appendChild(masterIdText);

      eyebrowRow.appendChild(eyebrow);
      eyebrowRow.appendChild(badge);
      eyebrowRow.appendChild(masterIdBadge);

      const titleText = figma.createText();
      await safeSetText(api, titleText, fam.family, { family: 'Segoe UI', style: 'Bold' });
      titleText.fontSize = 26;
      titleText.fills = [{ type: 'SOLID', color: SLATE_900 }];

      headerBlock.appendChild(eyebrowRow);
      headerBlock.appendChild(titleText);
      sectionFrame.appendChild(headerBlock);

      // --- Usage Guide Card ---
      const guideCard = createDocsAutoLayout('Usage Guide Box', 'VERTICAL', 8);
      guideCard.paddingTop = 16;
      guideCard.paddingBottom = 16;
      guideCard.paddingLeft = 20;
      guideCard.paddingRight = 20;
      guideCard.fills = [{ type: 'SOLID', color: SLATE_50 }];
      guideCard.strokes = [{ type: 'SOLID', color: SLATE_200 }];
      guideCard.strokeWeight = 1;
      guideCard.cornerRadius = 8;
      guideCard.counterAxisSizingMode = 'FIXED';
      guideCard.resize(1200, 100);

      const guideTitle = figma.createText();
      await safeSetText(api, guideTitle, '📖 Hướng dẫn sử dụng & Quy chuẩn thiết kế', { family: 'Segoe UI', style: 'Bold' });
      guideTitle.fontSize = 13;
      guideTitle.fills = [{ type: 'SOLID', color: SLATE_900 }];
      guideCard.appendChild(guideTitle);

      for (const line of fam.usageGuide) {
        const guideLine = figma.createText();
        await safeSetText(api, guideLine, `•  ${line}`, { family: 'Segoe UI', style: 'Regular' });
        guideLine.fontSize = 12;
        guideLine.fills = [{ type: 'SOLID', color: SLATE_700 }];
        guideCard.appendChild(guideLine);
      }
      sectionFrame.appendChild(guideCard);

      // --- Properties List Box ---
      const propsCard = createDocsAutoLayout('Properties Box', 'VERTICAL', 8);
      propsCard.paddingTop = 16;
      propsCard.paddingBottom = 16;
      propsCard.paddingLeft = 20;
      propsCard.paddingRight = 20;
      propsCard.fills = [{ type: 'SOLID', color: SLATE_50 }];
      propsCard.strokes = [{ type: 'SOLID', color: SLATE_200 }];
      propsCard.strokeWeight = 1;
      propsCard.cornerRadius = 8;
      propsCard.counterAxisSizingMode = 'FIXED';
      propsCard.resize(1200, 100);

      const propsTitle = figma.createText();
      await safeSetText(api, propsTitle, '⚙️ Danh mục Properties & Biến thể thực tế (Figma Master Definition)', { family: 'Segoe UI', style: 'Bold' });
      propsTitle.fontSize = 13;
      propsTitle.fills = [{ type: 'SOLID', color: SLATE_900 }];
      propsCard.appendChild(propsTitle);

      for (const p of fam.propertyNames) {
        const propText = figma.createText();
        await safeSetText(api, propText, `•  ${p}`, { family: 'Segoe UI', style: 'Regular' });
        propText.fontSize = 12;
        propText.fills = [{ type: 'SOLID', color: SLATE_700 }];
        propsCard.appendChild(propText);
      }
      sectionFrame.appendChild(propsCard);

      // --- Missing / Unsupported Notice Callout ---
      const missingCard = createDocsAutoLayout('Missing States Callout', 'VERTICAL', 8);
      missingCard.paddingTop = 16;
      missingCard.paddingBottom = 16;
      missingCard.paddingLeft = 20;
      missingCard.paddingRight = 20;
      missingCard.fills = [{ type: 'SOLID', color: AMBER_BG }];
      missingCard.strokes = [{ type: 'SOLID', color: AMBER_BORDER }];
      missingCard.strokeWeight = 1;
      missingCard.cornerRadius = 8;
      missingCard.counterAxisSizingMode = 'FIXED';
      missingCard.resize(1200, 80);

      const missingTitle = figma.createText();
      await safeSetText(api, missingTitle, '⚠️ Lưu ý các trạng thái CHƯA HỖ TRỢ trong Master Set (Ghi chú minh bạch)', { family: 'Segoe UI', style: 'Bold' });
      missingTitle.fontSize = 13;
      missingTitle.fills = [{ type: 'SOLID', color: AMBER_TEXT }];
      missingCard.appendChild(missingTitle);

      for (const m of fam.missingStatesNotice) {
        const missingLine = figma.createText();
        await safeSetText(api, missingLine, `•  ${m}`, { family: 'Segoe UI', style: 'Regular' });
        missingLine.fontSize = 12;
        missingLine.fills = [{ type: 'SOLID', color: AMBER_TEXT }];
        missingCard.appendChild(missingLine);
      }
      sectionFrame.appendChild(missingCard);

      // --- Default Specimen Showcase ---
      const specimenCard = createDocsAutoLayout('Default Specimen Showcase', 'VERTICAL', 16);
      specimenCard.paddingTop = 20;
      specimenCard.paddingBottom = 20;
      specimenCard.paddingLeft = 24;
      specimenCard.paddingRight = 24;
      specimenCard.fills = [{ type: 'SOLID', color: SLATE_50 }];
      specimenCard.strokes = [{ type: 'SOLID', color: SLATE_200 }];
      specimenCard.strokeWeight = 1;
      specimenCard.cornerRadius = 8;
      specimenCard.counterAxisSizingMode = 'FIXED';
      specimenCard.resize(1200, 140);

      const specimenHeader = figma.createText();
      await safeSetText(api, specimenHeader, '✨ Mẫu khuyến nghị sử dụng mặc định (Default Specimen — Zoom 100% Readable)', { family: 'Segoe UI', style: 'Bold' });
      specimenHeader.fontSize = 14;
      specimenHeader.fills = [{ type: 'SOLID', color: SLATE_900 }];
      specimenCard.appendChild(specimenHeader);

      let defaultComp = compChildren.find(c => {
        if (!fam.recommendedVariantProps) return false;
        return Object.entries(fam.recommendedVariantProps).every(([k, v]) => c.variantProperties?.[k]?.toLowerCase() === v.toLowerCase());
      }) || compChildren[0];

      const defaultInst = defaultComp.createInstance();
      defaultInst.name = `Specimen · ${fam.family} (Default)`;
      specimenCard.appendChild(defaultInst);
      sectionFrame.appendChild(specimenCard);

      // --- Matrix of Real Variants ---
      const matrixContainer = createDocsAutoLayout('Variants Matrix Container', 'VERTICAL', 16);
      matrixContainer.counterAxisSizingMode = 'FIXED';
      matrixContainer.resize(1200, 300);

      const matrixHeader = figma.createText();
      await safeSetText(api, matrixHeader, `📊 Ma trận các biến thể thực tế (${compChildren.length} live instances liên kết master)`, { family: 'Segoe UI', style: 'Bold' });
      matrixHeader.fontSize = 14;
      matrixHeader.fills = [{ type: 'SOLID', color: SLATE_900 }];
      matrixContainer.appendChild(matrixHeader);

      const gridRowWrap = createDocsAutoLayout('Grid Rows', 'VERTICAL', 12);
      gridRowWrap.counterAxisSizingMode = 'FIXED';
      gridRowWrap.resize(1200, 200);

      let createdInstancesInMatrix = 0;
      let verifiedInstancesInMatrix = 0;
      let currentRow = createDocsAutoLayout('Grid Row', 'HORIZONTAL', 16);
      currentRow.counterAxisAlignItems = 'CENTER';

      for (let i = 0; i < compChildren.length; i++) {
        const comp = compChildren[i];
        const inst = comp.createInstance();
        inst.name = `Variant [${i + 1}] · ${comp.name}`;

        // Kiểm tra linkage từng instance trong ma trận (Item 2)
        const instMain = await safeGetAsyncMainComp(inst);
        const instIsLinked = Boolean(instMain && instMain.parent && instMain.parent.id === fam.masterSetId);
        if (instIsLinked) {
          verifiedInstancesInMatrix++;
        }

        const cellCard = createDocsAutoLayout(`Cell ${i + 1}`, 'VERTICAL', 8);
        cellCard.paddingTop = 12;
        cellCard.paddingBottom = 12;
        cellCard.paddingLeft = 14;
        cellCard.paddingRight = 14;
        cellCard.fills = [{ type: 'SOLID', color: WHITE }];
        cellCard.strokes = [{ type: 'SOLID', color: SLATE_200 }];
        cellCard.strokeWeight = 1;
        cellCard.cornerRadius = 6;

        const cellLabel = figma.createText();
        await safeSetText(api, cellLabel, comp.name, { family: 'Segoe UI', style: 'Regular' });
        cellLabel.fontSize = 10;
        cellLabel.fills = [{ type: 'SOLID', color: SLATE_500 }];

        cellCard.appendChild(cellLabel);
        cellCard.appendChild(inst);
        currentRow.appendChild(cellCard);
        createdInstancesInMatrix++;

        if ((i + 1) % 3 === 0 || i === compChildren.length - 1) {
          gridRowWrap.appendChild(currentRow);
          if (i < compChildren.length - 1) {
            currentRow = createDocsAutoLayout('Grid Row', 'HORIZONTAL', 16);
            currentRow.counterAxisAlignItems = 'CENTER';
          }
        }
      }

      matrixContainer.appendChild(gridRowWrap);
      sectionFrame.appendChild(matrixContainer);

      // Kiểm tra linkage của mẫu mặc định và toàn bộ ma trận (Item 2)
      const defaultMain = await safeGetAsyncMainComp(defaultInst);
      defaultLinkage = Boolean(defaultMain && defaultMain.parent && defaultMain.parent.id === fam.masterSetId);
      const matrixLinkagePassed = (createdInstancesInMatrix === fam.variantCount) && (verifiedInstancesInMatrix === createdInstancesInMatrix);
      overallLinkage = defaultLinkage && matrixLinkagePassed;
    }

    // --- BƯỚC 2: XUẤT ẢNH TUẦN TỰ TỪ KHỐI NHỎ Ở SCALE 1.0 (Requirements 2, 3, 4) ---
    const sectionWidth = sectionFrame.width;
    const sectionHeight = sectionFrame.height;
    const sectionNodeCount = countSubtreeNodes(sectionFrame);

    const headerBlock = (sectionFrame.children.find(c => c.name === 'Header Block' || c.name.includes('Header')) as FrameNode) || (sectionFrame.children[0] as FrameNode);
    const specimenBlock = sectionFrame.children.find(c => c.name === 'Default Specimen Container' || c.name.includes('Specimen')) as FrameNode;
    const matrixBlock = sectionFrame.children.find(c => c.name === 'Variant Matrix Container' || c.name.includes('Matrix')) as FrameNode;

    let smallExportSuccess = false;
    let smallExportTimedOut = false;
    let smallTimeoutDetail = '';

    // Requirement 3: Thử xuất một khối nhỏ có sẵn trong section ở scale 1 trước
    if (headerBlock) {
      const t0 = Date.now();
      try {
        if (typeof (api as any).viewport?.scrollAndZoomIntoView === 'function') {
          try { (api as any).viewport.scrollAndZoomIntoView([headerBlock]); } catch (_) {}
        }
        const expP = headerBlock.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1.0 } });
        expP.catch(() => {});
        const timeoutP = new Promise<Uint8Array | null>(resolve => setTimeout(() => resolve(null), 15000));
        const smallBytes = await Promise.race([expP, timeoutP]);
        const durationMs = Date.now() - t0;
        if (smallBytes && smallBytes.length > 0) {
          smallExportSuccess = true;
          screenshots.push({
            nodeId: headerBlock.id,
            family: fam.family,
            name: `${fam.family} · Header & Description Block`,
            filename: `docsection-${fam.family.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-header.png`,
            pngBase64: api.base64Encode(smallBytes),
            width: headerBlock.width,
            height: headerBlock.height,
            nodeCount: countSubtreeNodes(headerBlock),
            exportTimeMs: durationMs,
            scale: 1.0
          });
        } else {
          smallExportTimedOut = true;
          smallTimeoutDetail = `exportAsync timeout (${durationMs}ms) trên khối nhỏ ${headerBlock.name} (Node ID: ${headerBlock.id}, Kích thước: ${headerBlock.width}x${headerBlock.height}, Nodes: ${countSubtreeNodes(headerBlock)}, Scale: 1.0). Dừng batch theo chỉ đạo.`;
        }
      } catch (err) {
        smallExportTimedOut = true;
        smallTimeoutDetail = `Lỗi exportAsync trên khối nhỏ ${headerBlock.name} (Node ID: ${headerBlock.id}, Kích thước: ${headerBlock.width}x${headerBlock.height}): ${String(err)}`;
      }
    }

    // Requirement 4: Nếu khối nhỏ vẫn timeout, dừng và báo nguyên văn lỗi, kích thước, node ID và pluginBuild thực tế.
    if (!smallExportSuccess) {
      stuckStep = smallTimeoutDetail;
      console.warn(`[Airdata Docs] ${stuckStep}`);
      break;
    }

    // Requirement 3: Nếu thành công, xuất tuần tự các khối Header/Default/Variant Matrix thay vì toàn section ở scale 1.5.
    if (specimenBlock) {
      const t0 = Date.now();
      try {
        if (typeof (api as any).viewport?.scrollAndZoomIntoView === 'function') {
          try { (api as any).viewport.scrollAndZoomIntoView([specimenBlock]); } catch (_) {}
        }
        const expP = specimenBlock.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1.0 } });
        expP.catch(() => {});
        const timeoutP = new Promise<Uint8Array | null>(resolve => setTimeout(() => resolve(null), 15000));
        const specBytes = await Promise.race([expP, timeoutP]);
        const durationMs = Date.now() - t0;
        if (specBytes && specBytes.length > 0) {
          screenshots.push({
            nodeId: specimenBlock.id,
            family: fam.family,
            name: `${fam.family} · Default Specimen`,
            filename: `docsection-${fam.family.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-specimen.png`,
            pngBase64: api.base64Encode(specBytes),
            width: specimenBlock.width,
            height: specimenBlock.height,
            nodeCount: countSubtreeNodes(specimenBlock),
            exportTimeMs: durationMs,
            scale: 1.0
          });
        }
      } catch (_) {}
    }

    if (matrixBlock) {
      const t0 = Date.now();
      try {
        if (typeof (api as any).viewport?.scrollAndZoomIntoView === 'function') {
          try { (api as any).viewport.scrollAndZoomIntoView([matrixBlock]); } catch (_) {}
        }
        const expP = matrixBlock.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1.0 } });
        expP.catch(() => {});
        const timeoutP = new Promise<Uint8Array | null>(resolve => setTimeout(() => resolve(null), 15000));
        const matBytes = await Promise.race([expP, timeoutP]);
        const durationMs = Date.now() - t0;
        if (matBytes && matBytes.length > 0) {
          screenshots.push({
            nodeId: matrixBlock.id,
            family: fam.family,
            name: `${fam.family} · Variant Matrix`,
            filename: `docsection-${fam.family.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-matrix.png`,
            pngBase64: api.base64Encode(matBytes),
            width: matrixBlock.width,
            height: matrixBlock.height,
            nodeCount: countSubtreeNodes(matrixBlock),
            exportTimeMs: durationMs,
            scale: 1.0
          });
        }
      } catch (_) {}
    }

    const famScreenshots = screenshots.filter(s => s.family === fam.family);
    const hasValidScreenshot = famScreenshots.length >= 2;
    const famStatus = (overallLinkage && hasValidScreenshot) ? 'VERIFIED' : 'PARTIAL';

    sectionsCreated.push({
      family: fam.family,
      sectionId: sectionFrame.id,
      targetPageId: fam.targetPageId,
      targetPageName: fam.targetPageName,
      masterSetId: fam.masterSetId,
      expectedVariantsCount: fam.variantCount,
      actualVariantsCount: compChildren.length,
      matrixInstancesCount: createdInstancesInMatrix,
      matrixInstancesVerified: verifiedInstancesInMatrix,
      defaultInstanceVerified: defaultLinkage,
      verifiedLinkage: overallLinkage,
      catalogCardLinked: false,
      hasValidScreenshot,
      screenshotsCount: famScreenshots.length,
      dimensions: { width: sectionWidth, height: sectionHeight },
      nodeCount: sectionNodeCount,
      screenshotFilename: famScreenshots[0]?.filename,
      wasReused,
      status: famStatus
    });

    maxY = Math.max(maxY, sectionFrame.y + sectionFrame.height + 80);
    }
  }

  // 5. Chuyển lại về Page Catalog để cập nhật liên kết hyperlink từ catalog cards tới DocSections
  if (api.currentPage?.id !== pageCatalog.id && typeof api.setCurrentPageAsync === 'function') {
    await api.setCurrentPageAsync(pageCatalog);
  }

  const catalogBoard = pageCatalog.children.find(n => n.name.includes('Component catalog v2') || n.id === '4172:9866') as FrameNode;
  if (catalogBoard) {
    for (const sec of sectionsCreated) {
      const famSpec = targetFamilies.find(f => f.family === sec.family);
      if (!famSpec) continue;
      const cardName = `Card · ${famSpec.catalogCardFamilyName || famSpec.family}`;
      const card = findNodeDescendant<FrameNode>(catalogBoard, n => n.name === cardName);
      if (card) {
        let detailLinkNode = findNodeDescendant<TextNode>(card, n => n.name === 'Link · Chi tiết states');
        if (!detailLinkNode) {
          detailLinkNode = figma.createText();
          detailLinkNode.name = 'Link · Chi tiết states';
          card.appendChild(detailLinkNode);
        }
        await safeSetText(api, detailLinkNode, '📖 Xem tài liệu States & Variants ›', { family: 'Segoe UI', style: 'Semibold' });
        detailLinkNode.fontSize = 11;
        detailLinkNode.fills = [{ type: 'SOLID', color: BRAND_GREEN }];
        detailLinkNode.setRangeHyperlink(0, detailLinkNode.characters.length, {
          type: 'NODE',
          value: sec.sectionId
        });
        sec.catalogCardLinked = true;
      }
    }

    // Chỉ xuất lại Group 01 nếu không bị stuckStep
    if (!stuckStep) {
      try {
        const g1 = findNodeDescendant<FrameNode>(catalogBoard, n => n.name.includes('Group 1') || n.name.includes('Actions & Navigation'));
        if (g1) {
          if (typeof (api as any).viewport?.scrollAndZoomIntoView === 'function') {
            try { (api as any).viewport.scrollAndZoomIntoView([g1]); } catch (_) {}
          }
          const expPromise = g1.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1.0 } });
          expPromise.catch(() => {});
          const timeoutPromise = new Promise<Uint8Array | null>(resolve => setTimeout(() => resolve(null), 15000));
          const g1Bytes = await Promise.race([expPromise, timeoutPromise]);
          if (g1Bytes && g1Bytes.length > 0) {
            screenshots.push({
              nodeId: g1.id,
              family: 'Group 01 (Updated Catalog)',
              name: 'Group 01 Actions & Navigation (Highlighted Pagination)',
              filename: 'catalog-group-01-actions-navigation.png',
              pngBase64: api.base64Encode(g1Bytes)
            });
          }
        }
      } catch (_) {}
    }
  }

  const completedFamilies = sectionsCreated.filter(s => s.status === 'VERIFIED').map(s => s.family);
  const partialFamilies = sectionsCreated.filter(s => s.status === 'PARTIAL').map(s => s.family);
  const pendingFamilies = TARGET_8_FAMILIES.map(f => f.family).filter(f => !completedFamilies.includes(f) && !partialFamilies.includes(f));

  // ITEM 3: Tính kết quả theo đủ families của batch, đủ variants, link catalog và ảnh xuất hợp lệ.
  // Thiếu ảnh phải ghi PARTIAL, không báo hoàn tất.
  const batchFamiliesCount = targetFamilies.length;
  const allFamiliesInBatchProcessed = sectionsCreated.length === batchFamiliesCount;
  const allLinkagesVerified = sectionsCreated.length > 0 && sectionsCreated.every(s => s.verifiedLinkage);
  const allCatalogCardsLinked = sectionsCreated.length > 0 && sectionsCreated.every(s => s.catalogCardLinked);
  const allScreenshotsValid = sectionsCreated.length > 0 && sectionsCreated.every(s => s.hasValidScreenshot);
  const allVariantsMatched = sectionsCreated.length > 0 && sectionsCreated.every(s => s.matrixInstancesCount === s.expectedVariantsCount);
  const noStuckStep = !stuckStep;

  const isCompleted = allFamiliesInBatchProcessed && allLinkagesVerified && allCatalogCardsLinked && allScreenshotsValid && allVariantsMatched && noStuckStep;
  const status: 'COMPLETED' | 'PARTIAL' | 'FAILED' = isCompleted ? 'COMPLETED' : (sectionsCreated.length > 0 ? 'PARTIAL' : 'FAILED');

  return {
    passed: isCompleted,
    status,
    action: 'BUILD_STATES_DOCS',
    timestamp: new Date().toISOString(),
    targetFileKey: 'MMpjP9AnveDuv43uqRxMsQ',
    docName: root.name,
    requestedBatch,
    stuckStep: stuckStep || undefined,
    completedFamiliesCount: completedFamilies.length,
    totalTargetFamilies: TARGET_8_FAMILIES.length,
    batchFamiliesCount,
    completedFamilies,
    pendingFamilies,
    partialFamilies,
    baselinePreservedScope: 'METADATA_ONLY (DocName, FileKey, Page IDs/Names). Chưa kiểm chứng sâu nội dung canvas baseline 0:1 và screens 05.',
    catalogPaginationHighlighted,
    sectionsCreated,
    screenshots
  };
}
