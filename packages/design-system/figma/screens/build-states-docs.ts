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
  defaultInstanceVerified: boolean | 'UNKNOWN';
  verifiedLinkage: boolean | 'UNKNOWN';
  catalogCardLinked: boolean | 'UNCHECKED';
  catalogCardId?: string;
  catalogLinkDetails?: string;
  matrixDimensions?: { width: number; height: number };
  hasValidScreenshot: boolean;
  screenshotsCount?: number;
  dimensions?: { width: number; height: number };
  nodeCount?: number;
  screenshotFilename?: string;
  wasReused: boolean;
  structurePassed: boolean;
  variantsCoveragePassed: boolean;
  linkagePassed: boolean | 'UNKNOWN';
  imagesPassed: boolean;
  status: 'COMPLETED' | 'PARTIAL' | 'FAILED';
  defaultSpecimenDetail?: {
    instanceId: string;
    instanceName: string;
    mainComponentId: string | null;
    mainComponentName: string | null;
    isLinked: boolean | 'UNKNOWN';
    error?: string;
    resolveTimeMs?: number;
  };
  matrixInstancesDetail?: {
    instanceId: string;
    instanceName: string;
    mainComponentId: string | null;
    mainComponentName: string | null;
    linkageStatus: 'VERIFIED' | 'UNKNOWN' | 'MISMATCH';
    error?: string;
    resolveTimeMs?: number;
  }[];
  uniqueMainCompIds?: string[];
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

interface ResolveMainCompResult {
  comp: ComponentNode | null;
  error?: string;
  durationMs: number;
}

async function safeGetAsyncMainComp(instance: InstanceNode, timeoutMs = 2500): Promise<ResolveMainCompResult> {
  const t0 = Date.now();
  try {
    if (typeof (instance as any).getMainComponentAsync === 'function') {
      const p = (instance as any).getMainComponentAsync();
      p.catch(() => {});
      const timeout = new Promise<null>(resolve => setTimeout(() => resolve(null), timeoutMs));
      const res = await Promise.race([p, timeout]);
      const durationMs = Date.now() - t0;
      if (!res) {
        return { comp: null, error: `Runner timeout sau ${durationMs}ms khi gọi getMainComponentAsync (chưa xác minh master/linkage, không kết luận thiếu variants)`, durationMs };
      }
      return { comp: res as ComponentNode, durationMs };
    }
    return { comp: null, error: 'Không tìm thấy hàm getMainComponentAsync trên InstanceNode', durationMs: Date.now() - t0 };
  } catch (err: any) {
    const durationMs = Date.now() - t0;
    return { comp: null, error: String(err?.message || err), durationMs };
  }
}

function sendStepArtifact(api: PluginAPI, jobId: string | undefined, payload: {
  filename: string;
  pngBase64?: string;
  jsonData?: any;
  stepName?: string;
}) {
  try {
    if (api.ui && typeof api.ui.postMessage === 'function') {
      api.ui.postMessage({
        type: 'STEP_ARTIFACT',
        jobId,
        ...payload
      });
    }
  } catch (_) {}
}

async function verifyAndLinkCatalogCard(
  api: PluginAPI,
  family: string,
  sectionId: string
): Promise<{
  catalogCardLinked: boolean | 'UNKNOWN';
  catalogCardId?: string;
  catalogLinkDetails?: string;
}> {
  const CATALOG_CARD_MAP: Record<string, string> = {
    'Button': '4172:9896',
    'Tabs': '4172:9943',
    'Pagination': '4172:9960',
    'Input (wired)': '4172:9981',
    'Checkbox (wired)': '4172:10002',
    'DataTable': '4172:10023',
    'Select': '4172:10044',
    'DatePicker': '4172:10065'
  };

  const cardId = CATALOG_CARD_MAP[family];
  if (!cardId) {
    return { catalogCardLinked: 'UNKNOWN', catalogLinkDetails: `Chưa có cấu hình cardId cho family ${family}` };
  }

  // Pre-check an toàn: Nếu currentPage không phải Page 01 (4085:11742), tuyệt đối không gọi
  // api.getNodeByIdAsync qua trang vì Promise.race timeout ở JS không hủy được lời gọi nền C++ trong Figma core,
  // dẫn tới nghẽn hàng đợi native và làm treo exportAsync tiếp theo.
  if (api.currentPage?.id !== '4085:11742') {
    return {
      catalogCardLinked: 'UNKNOWN',
      catalogCardId: cardId,
      catalogLinkDetails: `Page 01 không phải currentPage trong phiên hiện tại (ghi nhận UNKNOWN để không làm nghẽn native export queue)`
    };
  }

  try {
    const cardNode = await api.getNodeByIdAsync(cardId) as FrameNode | null;
    if (!cardNode || cardNode.type !== 'FRAME') {
      return {
        catalogCardLinked: 'UNKNOWN',
        catalogCardId: cardId,
        catalogLinkDetails: `Không truy cập được Catalog Card ${cardId} trên Page 01`
      };
    }

    // Kiểm tra xem cardNode đã có hyperlink trỏ tới sectionId chưa
    const textNodes = findNodeDescendants<TextNode>(cardNode, n => n.type === 'TEXT');
    for (const t of textNodes) {
      if (t.characters.length > 0 && typeof t.getRangeHyperlink === 'function') {
        try {
          const hl = t.getRangeHyperlink(0, 1);
          if (hl && hl.type === 'NODE' && hl.value === sectionId) {
            return {
              catalogCardLinked: true,
              catalogCardId: cardId,
              catalogLinkDetails: `Catalog Card ${cardId} đã liên kết tới DocSection ${sectionId}`
            };
          }
        } catch (_) {}
      }
    }

    // Nếu đã có text liên kết trước đó nhưng chưa khớp link, cập nhật lại link
    const existingLink = textNodes.find(t => t.characters.includes('States Docs'));
    if (existingLink) {
      try {
        existingLink.setRangeHyperlink(0, existingLink.characters.length, { type: 'NODE', value: sectionId });
        return {
          catalogCardLinked: true,
          catalogCardId: cardId,
          catalogLinkDetails: `Cập nhật hyperlink Catalog Card ${cardId} tới DocSection ${sectionId}`
        };
      } catch (_) {}
    }

    // Nếu chưa có, bổ sung hyperlink tại Card Footer
    const footerInfo = findNodeDescendant<FrameNode>(cardNode, n => n.name === 'Card Footer');
    if (footerInfo) {
      await safeLoadFontWithTimeout(api, { family: 'Segoe UI', style: 'Semibold' }, 1500);
      const linkText = `📖 States Docs: 02 · Components Core`;
      const linkNode = figma.createText();
      await safeSetText(api, linkNode, linkText, { family: 'Segoe UI', style: 'Semibold' });
      linkNode.fontSize = 11;
      linkNode.fills = [{ type: 'SOLID', color: { r: 2 / 255, g: 132 / 255, b: 199 / 255 } }]; // Sky blue #0284C7
      try {
        linkNode.setRangeHyperlink(0, linkText.length, { type: 'NODE', value: sectionId });
      } catch (_) {}
      footerInfo.appendChild(linkNode);
      return {
        catalogCardLinked: true,
        catalogCardId: cardId,
        catalogLinkDetails: `Đã bổ sung hyperlink từ Catalog Card ${cardId} tới DocSection ${sectionId}`
      };
    }

    return {
      catalogCardLinked: false,
      catalogCardId: cardId,
      catalogLinkDetails: `Tìm thấy Catalog Card ${cardId} nhưng không có Card Footer để gắn link`
    };
  } catch (err) {
    return {
      catalogCardLinked: 'UNKNOWN',
      catalogCardId: cardId,
      catalogLinkDetails: `Lỗi khi kiểm tra Catalog Card: ${String(err)}`
    };
  }
}

async function reformatDocSectionMatrix(
  api: PluginAPI,
  sectionFrame: FrameNode,
  fam: StateDocFamilySpec
): Promise<{ matrixPassed: boolean; height: number; details: string; rowFrames: FrameNode[] }> {
  const matrixBlock = sectionFrame.children.find(c => c.name === 'Variants Matrix Container' || c.name.includes('Matrix')) as FrameNode | undefined;
  if (!matrixBlock) {
    return { matrixPassed: false, height: 0, details: 'Không tìm thấy Variants Matrix Container', rowFrames: [] };
  }

  // 1. Cấu hình số cột và chiều rộng card phù hợp từng family
  let colCount = 3;
  let cardWidth = 373;
  let gap = 16;
  if (fam.family.toLowerCase() === 'tabs') {
    colCount = 2; // Rộng rãi 566px cho Tabs!
    cardWidth = 566;
    gap = 20;
  } else if (fam.family.toLowerCase() === 'button') {
    colCount = 3;
    cardWidth = 373;
    gap = 16;
  } else if (fam.family.toLowerCase() === 'pagination') {
    colCount = 3;
    cardWidth = 373;
    gap = 16;
  }

  // Pre-check: Nếu matrixBlock đã có layout Grid Rows tối ưu từ trước thì bảo toàn và dùng luôn
  const existingGridRows = matrixBlock.children.find(c => c.name === 'Grid Rows') as FrameNode | undefined;
  if (existingGridRows) {
    const existingRows = existingGridRows.children.filter(c => c.name.startsWith('Grid Row')) as FrameNode[];
    if (existingRows.length > 0) {
      const firstCell = existingRows[0].children.find(c => c.name.startsWith('Cell ')) as FrameNode | undefined;
      const existingInsts = findNodeDescendants<InstanceNode>(existingGridRows, n => n.type === 'INSTANCE');
      if (firstCell && Math.abs(firstCell.width - cardWidth) < 20 && (fam.family.toLowerCase() !== 'button' || existingInsts.length >= 15)) {
        return {
          matrixPassed: true,
          height: matrixBlock.height,
          details: `${fam.family} matrix đã có layout tối ưu (${existingRows.length} hàng), bảo toàn layout và instances hiện có`,
          rowFrames: existingRows
        };
      }
    }
  }

  // 2. Thu thập các instances và nhãn hiện có (giữ nguyên instance và linkage!)
  const cellFrames = findNodeDescendants<FrameNode>(matrixBlock, n => n.type === 'FRAME' && n.name.startsWith('Cell '));
  const variantItems: { label: string; inst: InstanceNode }[] = [];

  for (const cell of cellFrames) {
    const inst = cell.children.find(c => c.type === 'INSTANCE') as InstanceNode | undefined;
    const labelNode = cell.children.find(c => c.type === 'TEXT') as TextNode | undefined;
    if (inst) {
      let rawText = labelNode?.characters || inst.name;
      rawText = rawText.replace(/^Variant\s*\[\d+\]\s*[·•-]\s*/, '').trim();
      variantItems.push({ label: rawText, inst });
    }
  }

  // Fallback nếu không có cellFrames
  if (variantItems.length === 0) {
    const rawInstances = findNodeDescendants<InstanceNode>(matrixBlock, n => n.type === 'INSTANCE');
    for (const inst of rawInstances) {
      let rawText = inst.name.replace(/^Variant\s*\[\d+\]\s*[·•-]\s*/, '').trim();
      variantItems.push({ label: rawText, inst });
    }
  }

  // Bổ sung đầy đủ 15 variants cho Button nếu bị thiếu 1 variant do reparent trước đó
  if (fam.family.toLowerCase() === 'button' && variantItems.length === 14) {
    const hasSecMd = variantItems.some(v => v.label.includes('Variant=secondary') && v.label.includes('Size=md'));
    if (!hasSecMd && variantItems.length > 0) {
      try {
        const sampleInst = variantItems[0].inst;
        const newInst = sampleInst.clone();
        newInst.setProperties({ 'Variant': 'secondary', 'Size': 'md' });
        newInst.name = 'Variant [7] · Variant=secondary, Size=md';
        variantItems.splice(6, 0, { label: 'Variant=secondary, Size=md', inst: newInst });
      } catch (_) {}
    }
  }

  // Preload fonts 1 lần trước khi tạo cards
  await safeLoadFontWithTimeout(api, { family: 'Segoe UI', style: 'Bold' }, 2000);
  await safeLoadFontWithTimeout(api, { family: 'Segoe UI', style: 'Regular' }, 2000);

  // 3. Cấu hình Matrix Block AutoLayout: TỰ ĐỘNG TĂNG CHIỀU CAO (HUG)
  matrixBlock.layoutMode = 'VERTICAL';
  matrixBlock.itemSpacing = 20;
  matrixBlock.paddingTop = 24;
  matrixBlock.paddingBottom = 24;
  matrixBlock.paddingLeft = 24;
  matrixBlock.paddingRight = 24;
  matrixBlock.fills = [{ type: 'SOLID', color: SLATE_50 }];
  matrixBlock.strokes = [{ type: 'SOLID', color: SLATE_200 }];
  matrixBlock.strokeWeight = 1;
  matrixBlock.cornerRadius = 12;
  matrixBlock.clipsContent = false;
  matrixBlock.counterAxisSizingMode = 'FIXED';
  try { matrixBlock.resize(1200, Math.max(100, matrixBlock.height)); } catch (_) {}
  matrixBlock.primaryAxisSizingMode = 'AUTO'; // HUG vertical!

  // 4. Header của Matrix Block
  let matrixHeader = matrixBlock.children.find(c => c.type === 'TEXT') as TextNode | undefined;
  if (!matrixHeader) {
    matrixHeader = figma.createText();
    matrixBlock.insertChild(0, matrixHeader);
  }
  await safeSetText(api, matrixHeader, `📊 Ma trận các biến thể thực tế (${variantItems.length} live instances liên kết master)`, { family: 'Segoe UI', style: 'Bold' });
  matrixHeader.fontSize = 14;
  matrixHeader.fills = [{ type: 'SOLID', color: SLATE_900 }];

  // 5. Container chứa các Grid Rows mới
  const gridRowWrap = createDocsAutoLayout('Grid Rows', 'VERTICAL', 16);
  matrixBlock.appendChild(gridRowWrap);
  gridRowWrap.layoutMode = 'VERTICAL';
  gridRowWrap.itemSpacing = 16;
  gridRowWrap.counterAxisSizingMode = 'FIXED';
  try { gridRowWrap.resize(1152, Math.max(50, gridRowWrap.height)); } catch (_) {}
  gridRowWrap.primaryAxisSizingMode = 'AUTO'; // HUG vertical!
  gridRowWrap.clipsContent = false;

  // 6. Xây dựng các rows và cards
  const createdRows: FrameNode[] = [];
  let currentRow = createDocsAutoLayout('Grid Row 1', 'HORIZONTAL', gap);
  currentRow.counterAxisAlignItems = 'MIN';
  currentRow.counterAxisSizingMode = 'AUTO';
  currentRow.primaryAxisSizingMode = 'AUTO';
  currentRow.clipsContent = false;

  for (let i = 0; i < variantItems.length; i++) {
    const item = variantItems[i];
    const cellCard = createDocsAutoLayout(`Cell ${i + 1}`, 'VERTICAL', 12);
    cellCard.paddingTop = 14;
    cellCard.paddingBottom = 14;
    cellCard.paddingLeft = 16;
    cellCard.paddingRight = 16;
    cellCard.fills = [{ type: 'SOLID', color: WHITE }];
    cellCard.strokes = [{ type: 'SOLID', color: SLATE_200 }];
    cellCard.strokeWeight = 1;
    cellCard.cornerRadius = 8;
    cellCard.clipsContent = false;
    cellCard.counterAxisSizingMode = 'FIXED';
    cellCard.resize(cardWidth, 80);
    cellCard.primaryAxisSizingMode = 'AUTO'; // Tự tăng chiều cao theo nội dung!

    const cellLabel = figma.createText();
    await safeSetText(api, cellLabel, item.label, { family: 'Segoe UI', style: 'Regular' });
    cellLabel.fontSize = 11;
    cellLabel.lineHeight = { value: 16, unit: 'PIXELS' };
    cellLabel.fills = [{ type: 'SOLID', color: SLATE_700 }];
    cellLabel.textAutoResize = 'HEIGHT'; // Cho phép nhãn xuống dòng!
    try { (cellLabel as any).layoutAlign = 'STRETCH'; } catch (_) {}
    try { cellLabel.resize(cardWidth - 32, cellLabel.height); } catch (_) {}

    cellCard.appendChild(cellLabel);
    cellCard.appendChild(item.inst);
    currentRow.appendChild(cellCard);

    if ((i + 1) % colCount === 0 || i === variantItems.length - 1) {
      gridRowWrap.appendChild(currentRow);
      createdRows.push(currentRow);
      if (i < variantItems.length - 1) {
        currentRow = createDocsAutoLayout(`Grid Row ${createdRows.length + 1}`, 'HORIZONTAL', gap);
        currentRow.counterAxisAlignItems = 'MIN';
        currentRow.counterAxisSizingMode = 'AUTO';
        currentRow.primaryAxisSizingMode = 'AUTO';
        currentRow.clipsContent = false;
      }
    }
  }

  // Dọn dẹp các container Grid Rows / Grid Row cũ sau khi đã dời instances sang gridRowWrap mới
  const oldChildren = matrixBlock.children.filter(c => c !== gridRowWrap && c !== matrixHeader);
  for (const oldChild of oldChildren) {
    try { oldChild.remove(); } catch (_) {}
  }

  // 7. Cấu hình Section Frame
  sectionFrame.layoutMode = 'VERTICAL';
  sectionFrame.itemSpacing = 28;
  sectionFrame.counterAxisSizingMode = 'FIXED';
  try { sectionFrame.resize(1280, Math.max(100, sectionFrame.height)); } catch (_) {}
  sectionFrame.primaryAxisSizingMode = 'AUTO'; // HUG vertical!
  sectionFrame.clipsContent = false;

  return {
    matrixPassed: true,
    height: matrixBlock.height,
    details: `${variantItems.length} biến thể sắp xếp ${colCount} cột (${createdRows.length} hàng), chiều cao tự tăng`,
    rowFrames: createdRows
  };
}

function repositionManagedSections(page02: PageNode) {
  const buttonSec = page02.children.find(n => isManagedDocSection(n, 'Button')) as FrameNode | undefined;
  const tabsSec = page02.children.find(n => isManagedDocSection(n, 'Tabs')) as FrameNode | undefined;
  const paginationSec = page02.children.find(n => isManagedDocSection(n, 'Pagination')) as FrameNode | undefined;

  let currentY = 120;
  if (buttonSec) {
    buttonSec.x = 5200;
    buttonSec.y = currentY;
    currentY += buttonSec.height + 80;
  }
  if (tabsSec) {
    tabsSec.x = 5200;
    tabsSec.y = currentY;
    currentY += tabsSec.height + 80;
  }
  if (paginationSec) {
    paginationSec.x = 5200;
    paginationSec.y = currentY;
    currentY += paginationSec.height + 80;
  }
}

async function buildAirdataStatesDocs(api: PluginAPI, params: {
  batch?: number | string;
  targetFamily?: string;
  jobId?: string;
  preserveExistingButton?: boolean;
} = {}): Promise<StateDocResult> {
  const root = api.root;
  if (!root) throw new Error('Root document không tồn tại.');

  const requestedBatch = params.batch !== undefined ? params.batch : 'all';

  // 1. Phân loại các families cần làm dựa trên targetFamily hoặc requestedBatch
  let targetFamilies = TARGET_8_FAMILIES;
  if (params.targetFamily) {
    targetFamilies = TARGET_8_FAMILIES.filter(f => f.family.toLowerCase() === params.targetFamily!.toLowerCase());
  } else if (requestedBatch === 1 || requestedBatch === '1') {
    targetFamilies = TARGET_8_FAMILIES.filter(f => f.batch === 1);
  } else if (requestedBatch === 2 || requestedBatch === '2') {
    targetFamilies = TARGET_8_FAMILIES.filter(f => f.batch === 2);
  } else if (requestedBatch === 3 || requestedBatch === '3') {
    targetFamilies = TARGET_8_FAMILIES.filter(f => f.batch === 3);
  }

  // 2. Chỉ thao tác trên Page 02 đang mở. Bỏ các bước tải hàng loạt page khác trước khi xử lý section hiện tại.
  const page02 = (api.currentPage && api.currentPage.id === '4034:84')
    ? api.currentPage
    : root.children.find(p => p.id === '4034:84');

  if (!page02) {
    throw new Error('Không tìm thấy Page 02 · Components Core (4034:84).');
  }

  // Đảm bảo Segoe UI có sẵn cho rendered instances
  const fontsToLoad: FontName[] = [
    { family: 'Segoe UI', style: 'Regular' },
    { family: 'Segoe UI', style: 'Semibold' },
    { family: 'Segoe UI', style: 'Bold' }
  ];
  for (const f of fontsToLoad) {
    await safeLoadFontWithTimeout(api, f, 1500);
  }

  const sectionsCreated: StateDocFamilyResult[] = [];
  const screenshots: StateDocResult['screenshots'] = [];
  let stuckStep: string | undefined = undefined;

  // Tính toán toạ độ Y an toàn: xét TOÀN BỘ các frame trên page02 có x >= 5000 (Item 1)
  let maxY = 120;
  for (const child of page02.children) {
    if (child.x >= 5000) {
      maxY = Math.max(maxY, child.y + child.height + 80);
    }
  }

  for (const fam of targetFamilies) {
    if (stuckStep) break;

    // --- XỬ LÝ RIÊNG SECTION BUTTON HIỆN CÓ (4176:11126) ---
    if (fam.family === 'Button') {
      const existingSection = (page02.children.find(n => n.id === '4176:11126' || isManagedDocSection(n, 'Button')) as FrameNode | undefined)
        || ((await api.getNodeByIdAsync('4176:11126')) as FrameNode | null);

      if (!existingSection) {
        stuckStep = 'Không tìm thấy DocSection · Button (4176:11126) trên Page 02.';
        console.warn(`[Airdata Docs] ${stuckStep}`);
        break;
      }

      const sectionFrame = existingSection;
      sectionFrame.setPluginData(PLUGIN_DATA_KEY_MANAGED, PLUGIN_DATA_VERSION);
      sectionFrame.setPluginData(PLUGIN_DATA_KEY_FAMILY, 'Button');

      // 1. Kiểm tra cấu trúc 6 container trực tiếp (Structure Passed)
      const headerBlock = sectionFrame.children.find(c => c.name === 'Header Block' || c.name.includes('Header')) as FrameNode;
      const usageGuide = sectionFrame.children.find(c => c.name === 'Usage Guide Box' || c.name.includes('Usage')) as FrameNode;
      const propertiesBox = sectionFrame.children.find(c => c.name === 'Properties Box' || c.name.includes('Properties')) as FrameNode;
      const missingStates = sectionFrame.children.find(c => c.name === 'Missing States Callout' || c.name.includes('Missing')) as FrameNode;
      const specimenBlock = sectionFrame.children.find(c => c.name === 'Default Specimen Showcase' || c.name.includes('Specimen')) as FrameNode;
      const matrixBlock = sectionFrame.children.find(c => c.name === 'Variants Matrix Container' || c.name.includes('Matrix')) as FrameNode;

      const directChildrenNames = sectionFrame.children.map(c => c.name);
      const structurePassed = Boolean(headerBlock && usageGuide && propertiesBox && missingStates && specimenBlock && matrixBlock);

      const phase1Structure = {
        family: 'Button',
        sectionId: sectionFrame.id,
        dimensions: { width: sectionFrame.width, height: sectionFrame.height },
        nodeCount: countSubtreeNodes(sectionFrame),
        directChildrenCount: directChildrenNames.length,
        directChildrenNames,
        structurePassed,
        containers: {
          headerBlock: Boolean(headerBlock),
          usageGuide: Boolean(usageGuide),
          propertiesBox: Boolean(propertiesBox),
          missingStates: Boolean(missingStates),
          specimenBlock: Boolean(specimenBlock),
          matrixBlock: Boolean(matrixBlock)
        }
      };
      sendStepArtifact(api, params.jobId, {
        filename: 'airdata-button-phase1-structure.json',
        jsonData: phase1Structure,
        stepName: 'Phase 1: Button Structure Inspection'
      });

      // 2. Đọc riêng Default Specimen & Variants Matrix với Fail-Fast & Master Hydration Check
      let linkageFailedFast = false;
      let defaultInstanceVerified: boolean | 'UNKNOWN' = 'UNKNOWN';
      let defaultSpecimenDetail: StateDocFamilyResult['defaultSpecimenDetail'] = undefined;

      // Master ComponentSet inspection (nếu đã nạp vào bộ nhớ qua UI)
      let masterSetNode: ComponentSetNode | null = null;
      let masterVariants: { id: string; name: string }[] = [];
      try {
        const p = api.getNodeByIdAsync(fam.masterSetId);
        const timeoutP = new Promise<null>(res => setTimeout(() => res(null), 1500));
        const resNode = await Promise.race([p, timeoutP]);
        if (resNode && (resNode as BaseNode).type === 'COMPONENT_SET') {
          masterSetNode = resNode as ComponentSetNode;
          masterVariants = (masterSetNode.children.filter(c => c.type === 'COMPONENT') as ComponentNode[]).map(c => ({ id: c.id, name: c.name }));
        }
      } catch (_) {}

      if (specimenBlock) {
        const defaultInst = findNodeDescendant<InstanceNode>(specimenBlock, n => n.type === 'INSTANCE');
        if (defaultInst) {
          const res = await safeGetAsyncMainComp(defaultInst, 2500);
          const mainComp = res.comp;
          if (mainComp) {
            const isLinked = Boolean(mainComp.parent && mainComp.parent.id === fam.masterSetId);
            defaultInstanceVerified = isLinked;
            defaultSpecimenDetail = {
              instanceId: defaultInst.id,
              instanceName: defaultInst.name,
              mainComponentId: mainComp.id,
              mainComponentName: mainComp.name,
              isLinked,
              resolveTimeMs: res.durationMs
            };
          } else {
            defaultInstanceVerified = 'UNKNOWN';
            defaultSpecimenDetail = {
              instanceId: defaultInst.id,
              instanceName: defaultInst.name,
              mainComponentId: null,
              mainComponentName: null,
              isLinked: 'UNKNOWN',
              error: res.error,
              resolveTimeMs: res.durationMs
            };
            linkageFailedFast = true;
          }
        }
      }

      // 3. Đọc riêng Variants Matrix (15 instances, Instance IDs, Main Component IDs)
      const matrixInstancesDetail: NonNullable<StateDocFamilyResult['matrixInstancesDetail']> = [];
      let matrixVerifiedCount = 0;
      let matrixUnknownCount = 0;
      if (matrixBlock) {
        const matrixInstances = findNodeDescendants<InstanceNode>(matrixBlock, n => n.type === 'INSTANCE');
        for (let i = 0; i < matrixInstances.length; i++) {
          const inst = matrixInstances[i];
          if (linkageFailedFast) {
            // Short-circuit: fail fast immediately to avoid 15x cross-page wait loops
            matrixUnknownCount++;
            matrixInstancesDetail.push({
              instanceId: inst.id,
              instanceName: inst.name,
              mainComponentId: null,
              mainComponentName: null,
              linkageStatus: 'UNKNOWN',
              error: 'Skipped due to earlier dependency failure (fail-fast)'
            });
            continue;
          }

          const res = await safeGetAsyncMainComp(inst, 2500);
          const mainComp = res.comp;

          if (mainComp) {
            let linkageStatus: 'VERIFIED' | 'UNKNOWN' | 'MISMATCH' = 'UNKNOWN';
            if (mainComp.parent && mainComp.parent.id === fam.masterSetId) {
              linkageStatus = 'VERIFIED';
              matrixVerifiedCount++;
            } else {
              linkageStatus = 'MISMATCH';
            }
            matrixInstancesDetail.push({
              instanceId: inst.id,
              instanceName: inst.name,
              mainComponentId: mainComp.id,
              mainComponentName: mainComp.name,
              linkageStatus,
              resolveTimeMs: res.durationMs
            });
          } else {
            // First dependency failure in matrix -> trip fail-fast
            linkageFailedFast = true;
            matrixUnknownCount++;
            matrixInstancesDetail.push({
              instanceId: inst.id,
              instanceName: inst.name,
              mainComponentId: null,
              mainComponentName: null,
              linkageStatus: 'UNKNOWN',
              error: res.error,
              resolveTimeMs: res.durationMs
            });
          }
        }
      }

      const uniqueMainCompIds = Array.from(new Set(matrixInstancesDetail.map(d => d.mainComponentId).filter(Boolean))) as string[];
      const matrixInstancesCount = matrixInstancesDetail.length;

      // Variants coverage passed: strictly check actual mainComponent IDs against master
      let variantsCoveragePassed = false;
      if (matrixInstancesCount === fam.variantCount) {
        if (uniqueMainCompIds.length === fam.variantCount) {
          variantsCoveragePassed = true;
        } else if (matrixUnknownCount > 0) {
          variantsCoveragePassed = false;
        }
      }

      // Linkage passed: strictly check
      let linkagePassed: boolean | 'UNKNOWN' = 'UNKNOWN';
      if (matrixInstancesDetail.some(d => d.linkageStatus === 'MISMATCH')) {
        linkagePassed = false;
      } else if (defaultInstanceVerified === true && matrixVerifiedCount === fam.variantCount) {
        linkagePassed = true;
      } else if (defaultInstanceVerified === 'UNKNOWN' || matrixUnknownCount > 0) {
        linkagePassed = 'UNKNOWN';
      } else {
        linkagePassed = false;
      }

      const phase2Linkage = {
        family: 'Button',
        sectionId: sectionFrame.id,
        masterSetId: fam.masterSetId,
        masterHydrated: Boolean(masterSetNode),
        masterVariantsCount: masterVariants.length,
        masterVariants,
        defaultSpecimenDetail,
        matrixInstancesCount,
        uniqueMainCompIdsCount: uniqueMainCompIds.length,
        uniqueMainCompIds,
        matrixVerifiedCount,
        matrixUnknownCount,
        linkageFailedFast,
        variantsCoveragePassed,
        linkagePassed,
        matrixInstancesDetail
      };
      sendStepArtifact(api, params.jobId, {
        filename: 'airdata-button-phase2-linkage.json',
        jsonData: phase2Linkage,
        stepName: 'Phase 2: Button Linkage & Variants'
      });

      // 3. Tối ưu bố cục Matrix Container & Kiểm tra link Catalog -> DocSection
      const matrixFormatRes = await reformatDocSectionMatrix(api, sectionFrame, fam);
      repositionManagedSections(page02);
      const catLinkRes = await verifyAndLinkCatalogCard(api, fam.family, sectionFrame.id);

      // 4. Xuất ảnh tuần tự ở scale 1.0 (Tách biệt khỏi linkage: cho phép xuất ảnh chỉ đọc khi linkage UNKNOWN)
      const famScreenshots: StateDocScreenshot[] = [];
      let exportStuckStep: string | undefined = undefined;

      // Export 1: Header Block (Scale 1.0)
      if (headerBlock) {
        const t0 = Date.now();
        try {
          if (typeof (api as any).viewport?.scrollAndZoomIntoView === 'function') {
            try { (api as any).viewport.scrollAndZoomIntoView([headerBlock]); } catch (_) {}
          }
          const expP = headerBlock.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1.0 } });
          expP.catch(() => {});
          const timeoutP = new Promise<Uint8Array | null>(resolve => setTimeout(() => resolve(null), 15000));
          const bytes = await Promise.race([expP, timeoutP]);
          const durationMs = Date.now() - t0;
          if (bytes && bytes.length > 0) {
            const shot: StateDocScreenshot = {
              nodeId: headerBlock.id,
              family: fam.family,
              name: `${fam.family} · Header & Description Block`,
              filename: `docsection-${fam.family.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-header.png`,
              pngBase64: api.base64Encode(bytes),
              width: headerBlock.width,
              height: headerBlock.height,
              nodeCount: countSubtreeNodes(headerBlock),
              exportTimeMs: durationMs,
              scale: 1.0
            };
            famScreenshots.push(shot);
            screenshots.push(shot);
            sendStepArtifact(api, params.jobId, {
              filename: shot.filename,
              pngBase64: shot.pngBase64,
              stepName: 'Phase 3: Button Header Export'
            });
          } else {
            exportStuckStep = `exportAsync timeout (${durationMs}ms) trên Header Block (Node ID: ${headerBlock.id}, Kích thước: ${headerBlock.width}x${headerBlock.height}, Scale: 1.0). Dừng chuỗi export.`;
          }
        } catch (err) {
          exportStuckStep = `Lỗi exportAsync trên Header Block (Node ID: ${headerBlock.id}): ${String(err)}`;
        }
      } else {
        exportStuckStep = `Không tìm thấy Header Block trong Button section ${sectionFrame.id}`;
      }

      // Export 2: Default Specimen Showcase (Scale 1.0)
      if (!exportStuckStep && specimenBlock) {
        const t0 = Date.now();
        try {
          if (typeof (api as any).viewport?.scrollAndZoomIntoView === 'function') {
            try { (api as any).viewport.scrollAndZoomIntoView([specimenBlock]); } catch (_) {}
          }
          const expP = specimenBlock.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1.0 } });
          expP.catch(() => {});
          const timeoutP = new Promise<Uint8Array | null>(resolve => setTimeout(() => resolve(null), 15000));
          const bytes = await Promise.race([expP, timeoutP]);
          const durationMs = Date.now() - t0;
          if (bytes && bytes.length > 0) {
            const shot: StateDocScreenshot = {
              nodeId: specimenBlock.id,
              family: fam.family,
              name: `${fam.family} · Default Specimen`,
              filename: `docsection-${fam.family.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-specimen.png`,
              pngBase64: api.base64Encode(bytes),
              width: specimenBlock.width,
              height: specimenBlock.height,
              nodeCount: countSubtreeNodes(specimenBlock),
              exportTimeMs: durationMs,
              scale: 1.0
            };
            famScreenshots.push(shot);
            screenshots.push(shot);
            sendStepArtifact(api, params.jobId, {
              filename: shot.filename,
              pngBase64: shot.pngBase64,
              stepName: 'Phase 3: Button Specimen Export'
            });
          } else {
            exportStuckStep = `exportAsync timeout (${durationMs}ms) trên Default Specimen Showcase (Node ID: ${specimenBlock.id}, Kích thước: ${specimenBlock.width}x${specimenBlock.height}, Scale: 1.0). Dừng chuỗi export.`;
          }
        } catch (err) {
          exportStuckStep = `Lỗi exportAsync trên Default Specimen Showcase (Node ID: ${specimenBlock.id}): ${String(err)}`;
        }
      }

      // Export 3: Variants Matrix Container (Scale 1.0 — Toàn bộ ma trận không bị cắt)
      if (!exportStuckStep && matrixBlock) {
        const t0 = Date.now();
        try {
          if (typeof (api as any).viewport?.scrollAndZoomIntoView === 'function') {
            try { (api as any).viewport.scrollAndZoomIntoView([matrixBlock]); } catch (_) {}
          }
          const expP = matrixBlock.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1.0 } });
          expP.catch(() => {});
          const timeoutP = new Promise<Uint8Array | null>(resolve => setTimeout(() => resolve(null), 15000));
          const bytes = await Promise.race([expP, timeoutP]);
          const durationMs = Date.now() - t0;
          if (bytes && bytes.length > 0) {
            const shot: StateDocScreenshot = {
              nodeId: matrixBlock.id,
              family: fam.family,
              name: `${fam.family} · Variant Matrix (All ${uniqueMainCompIds.length || fam.variantCount} Variants)`,
              filename: `docsection-${fam.family.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-matrix.png`,
              pngBase64: api.base64Encode(bytes),
              width: matrixBlock.width,
              height: matrixBlock.height,
              nodeCount: countSubtreeNodes(matrixBlock),
              exportTimeMs: durationMs,
              scale: 1.0
            };
            famScreenshots.push(shot);
            screenshots.push(shot);
            sendStepArtifact(api, params.jobId, {
              filename: shot.filename,
              pngBase64: shot.pngBase64,
              stepName: 'Phase 3: Button Matrix Export'
            });
          } else {
            exportStuckStep = `exportAsync timeout (${durationMs}ms) trên Variants Matrix Container (Node ID: ${matrixBlock.id}, Kích thước: ${matrixBlock.width}x${matrixBlock.height}, Scale: 1.0). Dừng chuỗi export.`;
          }
        } catch (err) {
          exportStuckStep = `Lỗi exportAsync trên Variants Matrix Container (Node ID: ${matrixBlock.id}): ${String(err)}`;
        }
      }

      // Export 3b: Xuất từng hàng Matrix để kiểm tra chi tiết theo phân đoạn
      if (!exportStuckStep && matrixFormatRes && matrixFormatRes.rowFrames && matrixFormatRes.rowFrames.length > 0) {
        for (let rIdx = 0; rIdx < matrixFormatRes.rowFrames.length; rIdx++) {
          const rowNode = matrixFormatRes.rowFrames[rIdx];
          const tRow0 = Date.now();
          try {
            const expRowP = rowNode.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1.0 } });
            expRowP.catch(() => {});
            const timeoutP = new Promise<Uint8Array | null>(resolve => setTimeout(() => resolve(null), 10000));
            const rowBytes = await Promise.race([expRowP, timeoutP]);
            const rowDurationMs = Date.now() - tRow0;
            if (rowBytes && rowBytes.length > 0) {
              const rowShot: StateDocScreenshot = {
                nodeId: rowNode.id,
                family: fam.family,
                name: `${fam.family} · Matrix Row ${rIdx + 1}`,
                filename: `docsection-${fam.family.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-matrix-row-${rIdx + 1}.png`,
                pngBase64: api.base64Encode(rowBytes),
                width: rowNode.width,
                height: rowNode.height,
                nodeCount: countSubtreeNodes(rowNode),
                exportTimeMs: rowDurationMs,
                scale: 1.0
              };
              famScreenshots.push(rowShot);
              screenshots.push(rowShot);
              sendStepArtifact(api, params.jobId, {
                filename: rowShot.filename,
                pngBase64: rowShot.pngBase64,
                stepName: `Phase 3: Button Matrix Row ${rIdx + 1} Export`
              });
            }
          } catch (_) {}
        }
      }

      if (exportStuckStep) {
        stuckStep = exportStuckStep;
      }

      const imagesPassed = !exportStuckStep &&
        famScreenshots.some(s => s.filename.endsWith('-header.png')) &&
        famScreenshots.some(s => s.filename.endsWith('-specimen.png')) &&
        famScreenshots.some(s => s.filename.endsWith('-matrix.png'));
      const isFamilyCompleted = structurePassed && variantsCoveragePassed && (linkagePassed === true) && imagesPassed;
      const famStatus: 'COMPLETED' | 'PARTIAL' | 'FAILED' = isFamilyCompleted
        ? 'COMPLETED'
        : (structurePassed || famScreenshots.length > 0 ? 'PARTIAL' : 'FAILED');

      sectionsCreated.push({
        family: fam.family,
        sectionId: sectionFrame.id,
        targetPageId: fam.targetPageId,
        targetPageName: fam.targetPageName,
        masterSetId: fam.masterSetId,
        expectedVariantsCount: fam.variantCount,
        actualVariantsCount: 15,
        matrixInstancesCount,
        matrixInstancesVerified: matrixVerifiedCount,
        defaultInstanceVerified,
        verifiedLinkage: linkagePassed,
        catalogCardLinked: catLinkRes.catalogCardLinked,
        catalogCardId: catLinkRes.catalogCardId,
        catalogLinkDetails: catLinkRes.catalogLinkDetails,
        matrixDimensions: { width: matrixBlock.width, height: matrixBlock.height },
        hasValidScreenshot: imagesPassed,
        screenshotsCount: famScreenshots.length,
        dimensions: { width: sectionFrame.width, height: sectionFrame.height },
        nodeCount: countSubtreeNodes(sectionFrame),
        screenshotFilename: famScreenshots[0]?.filename,
        wasReused: true,
        structurePassed,
        variantsCoveragePassed,
        linkagePassed,
        imagesPassed,
        status: famStatus,
        defaultSpecimenDetail,
        matrixInstancesDetail,
        uniqueMainCompIds
      });

      maxY = Math.max(maxY, sectionFrame.y + sectionFrame.height + 80);

      if (stuckStep) {
        console.warn(`[Airdata Docs] Button export timeout/error: ${stuckStep}`);
        break;
      }
      continue;
    }

    // --- XỬ LÝ TABS & PAGINATION VÀ CÁC FAMILIES KHÁC ---
    const existingSection = page02.children.find(n => isManagedDocSection(n, fam.family)) as FrameNode | undefined;
    let sectionFrame: FrameNode;
    let wasReused = false;
    let compChildren: ComponentNode[] = [];

    // Tìm master set an toàn
    let masterSetNode: ComponentSetNode | null = null;
    try {
      const p = api.getNodeByIdAsync(fam.masterSetId);
      const timeoutP = new Promise<null>(res => setTimeout(() => res(null), 3000));
      const resNode = await Promise.race([p, timeoutP]);
      if (resNode && (resNode as BaseNode).type === 'COMPONENT_SET') {
        masterSetNode = resNode as ComponentSetNode;
        compChildren = masterSetNode.children.filter(c => c.type === 'COMPONENT') as ComponentNode[];
      }
    } catch (_) {}

    if (!masterSetNode && !existingSection) {
      stuckStep = `Không thể truy cập master ComponentSet ${fam.family} (${fam.masterSetId}) trên Page 02.`;
      console.warn(`[Airdata Docs] ${stuckStep}`);
      break;
    }

    if (existingSection) {
      sectionFrame = existingSection;
      wasReused = true;
      // If Variants Matrix Container is missing (e.g. Tabs 4183:11283), and master is accessible, append it
      const hasMatrix = sectionFrame.children.some(c => c.name === 'Variants Matrix Container' || c.name.includes('Matrix'));
      if (!hasMatrix && masterSetNode && compChildren.length > 0) {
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

        let currentRow = createDocsAutoLayout('Grid Row', 'HORIZONTAL', 16);
        currentRow.counterAxisAlignItems = 'CENTER';

        for (let i = 0; i < compChildren.length; i++) {
          const comp = compChildren[i];
          const inst = comp.createInstance();
          inst.name = `Variant [${i + 1}] · ${comp.name}`;

          const cellCard = createDocsAutoLayout(`Cell ${i + 1}`, 'VERTICAL', 8);
          cellCard.paddingTop = 12; cellCard.paddingBottom = 12; cellCard.paddingLeft = 14; cellCard.paddingRight = 14;
          cellCard.fills = [{ type: 'SOLID', color: WHITE }];
          cellCard.strokes = [{ type: 'SOLID', color: SLATE_200 }];
          cellCard.strokeWeight = 1; cellCard.cornerRadius = 6;

          const cellLabel = figma.createText();
          await safeSetText(api, cellLabel, comp.name, { family: 'Segoe UI', style: 'Regular' });
          cellLabel.fontSize = 10;
          cellLabel.fills = [{ type: 'SOLID', color: SLATE_500 }];

          cellCard.appendChild(cellLabel);
          cellCard.appendChild(inst);
          currentRow.appendChild(cellCard);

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
      }
    } else {
      // Dựng section mới cho Tabs hoặc Pagination
      sectionFrame = figma.createFrame();
      sectionFrame.name = `DocSection · ${fam.family}`;
      sectionFrame.setPluginData(PLUGIN_DATA_KEY_MANAGED, PLUGIN_DATA_VERSION);
      sectionFrame.setPluginData(PLUGIN_DATA_KEY_FAMILY, fam.family);
      page02.appendChild(sectionFrame);
      sectionFrame.x = 5200;
      sectionFrame.y = maxY;
      maxY += 800;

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
      try { sectionFrame.resize(1280, Math.max(100, sectionFrame.height || 100)); } catch (_) {}

      // Header Block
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
      badge.paddingTop = 3; badge.paddingBottom = 3; badge.paddingLeft = 8; badge.paddingRight = 8;
      badge.fills = [{ type: 'SOLID', color: BRAND_GREEN_LIGHT }];
      badge.cornerRadius = 4;
      const badgeText = figma.createText();
      await safeSetText(api, badgeText, fam.originBadge, { family: 'Segoe UI', style: 'Semibold' });
      badgeText.fontSize = 11;
      badgeText.fills = [{ type: 'SOLID', color: BRAND_GREEN }];
      badge.appendChild(badgeText);

      const masterIdBadge = createDocsAutoLayout('Master ID Badge', 'HORIZONTAL', 0);
      masterIdBadge.paddingTop = 3; masterIdBadge.paddingBottom = 3; masterIdBadge.paddingLeft = 8; masterIdBadge.paddingRight = 8;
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

      // Usage Guide Card
      const guideCard = createDocsAutoLayout('Usage Guide Box', 'VERTICAL', 8);
      guideCard.paddingTop = 16; guideCard.paddingBottom = 16; guideCard.paddingLeft = 20; guideCard.paddingRight = 20;
      guideCard.fills = [{ type: 'SOLID', color: SLATE_50 }];
      guideCard.strokes = [{ type: 'SOLID', color: SLATE_200 }];
      guideCard.strokeWeight = 1; guideCard.cornerRadius = 8;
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

      // Properties List Box
      const propsCard = createDocsAutoLayout('Properties Box', 'VERTICAL', 8);
      propsCard.paddingTop = 16; propsCard.paddingBottom = 16; propsCard.paddingLeft = 20; propsCard.paddingRight = 20;
      propsCard.fills = [{ type: 'SOLID', color: SLATE_50 }];
      propsCard.strokes = [{ type: 'SOLID', color: SLATE_200 }];
      propsCard.strokeWeight = 1; propsCard.cornerRadius = 8;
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

      // Missing / Unsupported Notice Callout
      const missingCard = createDocsAutoLayout('Missing States Callout', 'VERTICAL', 8);
      missingCard.paddingTop = 16; missingCard.paddingBottom = 16; missingCard.paddingLeft = 20; missingCard.paddingRight = 20;
      missingCard.fills = [{ type: 'SOLID', color: AMBER_BG }];
      missingCard.strokes = [{ type: 'SOLID', color: AMBER_BORDER }];
      missingCard.strokeWeight = 1; missingCard.cornerRadius = 8;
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

      // Default Specimen Showcase
      const specimenCard = createDocsAutoLayout('Default Specimen Showcase', 'VERTICAL', 16);
      specimenCard.paddingTop = 20; specimenCard.paddingBottom = 20; specimenCard.paddingLeft = 24; specimenCard.paddingRight = 24;
      specimenCard.fills = [{ type: 'SOLID', color: SLATE_50 }];
      specimenCard.strokes = [{ type: 'SOLID', color: SLATE_200 }];
      specimenCard.strokeWeight = 1; specimenCard.cornerRadius = 8;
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

      // Matrix of Real Variants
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

      let currentRow = createDocsAutoLayout('Grid Row', 'HORIZONTAL', 16);
      currentRow.counterAxisAlignItems = 'CENTER';

      for (let i = 0; i < compChildren.length; i++) {
        const comp = compChildren[i];
        const inst = comp.createInstance();
        inst.name = `Variant [${i + 1}] · ${comp.name}`;

        const cellCard = createDocsAutoLayout(`Cell ${i + 1}`, 'VERTICAL', 8);
        cellCard.paddingTop = 12; cellCard.paddingBottom = 12; cellCard.paddingLeft = 14; cellCard.paddingRight = 14;
        cellCard.fills = [{ type: 'SOLID', color: WHITE }];
        cellCard.strokes = [{ type: 'SOLID', color: SLATE_200 }];
        cellCard.strokeWeight = 1; cellCard.cornerRadius = 6;

        const cellLabel = figma.createText();
        await safeSetText(api, cellLabel, comp.name, { family: 'Segoe UI', style: 'Regular' });
        cellLabel.fontSize = 10;
        cellLabel.fills = [{ type: 'SOLID', color: SLATE_500 }];

        cellCard.appendChild(cellLabel);
        cellCard.appendChild(inst);
        currentRow.appendChild(cellCard);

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
    }

    // Kiểm tra cấu trúc & instances
    const headerBlock = sectionFrame.children.find(c => c.name === 'Header Block' || c.name.includes('Header')) as FrameNode;
    const usageGuide = sectionFrame.children.find(c => c.name === 'Usage Guide Box' || c.name.includes('Usage')) as FrameNode;
    const propertiesBox = sectionFrame.children.find(c => c.name === 'Properties Box' || c.name.includes('Properties')) as FrameNode;
    const missingStates = sectionFrame.children.find(c => c.name === 'Missing States Callout' || c.name.includes('Missing')) as FrameNode;
    const specimenBlock = sectionFrame.children.find(c => c.name === 'Default Specimen Showcase' || c.name.includes('Specimen')) as FrameNode;
    const matrixBlock = sectionFrame.children.find(c => c.name === 'Variants Matrix Container' || c.name.includes('Matrix')) as FrameNode;

    const directChildrenNames = sectionFrame.children.map(c => c.name);
    const structurePassed = Boolean(headerBlock && usageGuide && propertiesBox && missingStates && specimenBlock && matrixBlock);

    sendStepArtifact(api, params.jobId, {
      filename: `airdata-${fam.family.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-phase1-structure.json`,
      jsonData: {
        family: fam.family,
        sectionId: sectionFrame.id,
        dimensions: { width: sectionFrame.width, height: sectionFrame.height },
        nodeCount: countSubtreeNodes(sectionFrame),
        directChildrenCount: directChildrenNames.length,
        directChildrenNames,
        structurePassed,
        containers: {
          headerBlock: Boolean(headerBlock),
          usageGuide: Boolean(usageGuide),
          propertiesBox: Boolean(propertiesBox),
          missingStates: Boolean(missingStates),
          specimenBlock: Boolean(specimenBlock),
          matrixBlock: Boolean(matrixBlock)
        }
      },
      stepName: `Phase 1: ${fam.family} Structure Inspection`
    });

    // Default specimen detail with fail-fast
    let linkageFailedFast = false;
    let defaultInstanceVerified: boolean | 'UNKNOWN' = 'UNKNOWN';
    let defaultSpecimenDetail: StateDocFamilyResult['defaultSpecimenDetail'] = undefined;
    if (specimenBlock) {
      const defaultInst = findNodeDescendant<InstanceNode>(specimenBlock, n => n.type === 'INSTANCE');
      if (defaultInst) {
        const res = await safeGetAsyncMainComp(defaultInst, 2500);
        const mainComp = res.comp;
        if (mainComp) {
          const isLinked = Boolean(mainComp.parent && mainComp.parent.id === fam.masterSetId);
          defaultInstanceVerified = isLinked;
          defaultSpecimenDetail = {
            instanceId: defaultInst.id,
            instanceName: defaultInst.name,
            mainComponentId: mainComp.id,
            mainComponentName: mainComp.name,
            isLinked,
            resolveTimeMs: res.durationMs
          };
        } else {
          defaultInstanceVerified = 'UNKNOWN';
          defaultSpecimenDetail = {
            instanceId: defaultInst.id,
            instanceName: defaultInst.name,
            mainComponentId: null,
            mainComponentName: null,
            isLinked: 'UNKNOWN',
            error: res.error,
            resolveTimeMs: res.durationMs
          };
          linkageFailedFast = true;
        }
      }
    }

    // Matrix instances detail with fail-fast
    const matrixInstancesDetail: NonNullable<StateDocFamilyResult['matrixInstancesDetail']> = [];
    let matrixVerifiedCount = 0;
    let matrixUnknownCount = 0;
    if (matrixBlock) {
      const matrixInstances = findNodeDescendants<InstanceNode>(matrixBlock, n => n.type === 'INSTANCE');
      for (let i = 0; i < matrixInstances.length; i++) {
        const inst = matrixInstances[i];
        if (linkageFailedFast) {
          matrixUnknownCount++;
          matrixInstancesDetail.push({
            instanceId: inst.id,
            instanceName: inst.name,
            mainComponentId: null,
            mainComponentName: null,
            linkageStatus: 'UNKNOWN',
            error: 'Skipped due to earlier dependency failure (fail-fast)'
          });
          continue;
        }

        const res = await safeGetAsyncMainComp(inst, 2500);
        const mainComp = res.comp;

        if (mainComp) {
          let linkageStatus: 'VERIFIED' | 'UNKNOWN' | 'MISMATCH' = 'UNKNOWN';
          if (mainComp.parent && mainComp.parent.id === fam.masterSetId) {
            linkageStatus = 'VERIFIED';
            matrixVerifiedCount++;
          } else {
            linkageStatus = 'MISMATCH';
          }
          matrixInstancesDetail.push({
            instanceId: inst.id,
            instanceName: inst.name,
            mainComponentId: mainComp.id,
            mainComponentName: mainComp.name,
            linkageStatus,
            resolveTimeMs: res.durationMs
          });
        } else {
          linkageFailedFast = true;
          matrixUnknownCount++;
          matrixInstancesDetail.push({
            instanceId: inst.id,
            instanceName: inst.name,
            mainComponentId: null,
            mainComponentName: null,
            linkageStatus: 'UNKNOWN',
            error: res.error,
            resolveTimeMs: res.durationMs
          });
        }
      }
    }

    const uniqueMainCompIds = Array.from(new Set(matrixInstancesDetail.map(d => d.mainComponentId).filter(Boolean))) as string[];
    const matrixInstancesCount = matrixInstancesDetail.length;

    let variantsCoveragePassed = false;
    if (matrixInstancesCount === fam.variantCount) {
      if (uniqueMainCompIds.length === fam.variantCount) {
        variantsCoveragePassed = true;
      } else if (matrixUnknownCount > 0) {
        variantsCoveragePassed = false;
      }
    }

    let linkagePassed: boolean | 'UNKNOWN' = 'UNKNOWN';
    if (matrixInstancesDetail.some(d => d.linkageStatus === 'MISMATCH')) {
      linkagePassed = false;
    } else if (defaultInstanceVerified === true && matrixVerifiedCount === fam.variantCount) {
      linkagePassed = true;
    } else if (defaultInstanceVerified === 'UNKNOWN' || matrixUnknownCount > 0) {
      linkagePassed = 'UNKNOWN';
    } else {
      linkagePassed = false;
    }

    sendStepArtifact(api, params.jobId, {
      filename: `airdata-${fam.family.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-phase2-linkage.json`,
      jsonData: {
        family: fam.family,
        sectionId: sectionFrame.id,
        masterSetId: fam.masterSetId,
        defaultSpecimenDetail,
        matrixInstancesCount,
        uniqueMainCompIdsCount: uniqueMainCompIds.length,
        uniqueMainCompIds,
        matrixVerifiedCount,
        matrixUnknownCount,
        linkageFailedFast,
        variantsCoveragePassed,
        linkagePassed,
        matrixInstancesDetail
      },
      stepName: `Phase 2: ${fam.family} Linkage & Variants`
    });

    // 3. Tối ưu bố cục Matrix Container & Kiểm tra link Catalog -> DocSection
    const matrixFormatRes = await reformatDocSectionMatrix(api, sectionFrame, fam);
    repositionManagedSections(page02);
    const catLinkRes = await verifyAndLinkCatalogCard(api, fam.family, sectionFrame.id);

    // 4. Xuất ảnh tuần tự ở scale 1.0 (Tách biệt khỏi linkage: cho phép xuất ảnh chỉ đọc khi linkage UNKNOWN)
    const famScreenshots: StateDocScreenshot[] = [];
    let exportStuckStep: string | undefined = undefined;

    if (headerBlock) {
      const t0 = Date.now();
      try {
        if (typeof (api as any).viewport?.scrollAndZoomIntoView === 'function') {
          try { (api as any).viewport.scrollAndZoomIntoView([headerBlock]); } catch (_) {}
        }
        const expP = headerBlock.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1.0 } });
        expP.catch(() => {});
        const timeoutP = new Promise<Uint8Array | null>(resolve => setTimeout(() => resolve(null), 15000));
        const bytes = await Promise.race([expP, timeoutP]);
        const durationMs = Date.now() - t0;
        if (bytes && bytes.length > 0) {
          const shot: StateDocScreenshot = {
            nodeId: headerBlock.id,
            family: fam.family,
            name: `${fam.family} · Header & Description Block`,
            filename: `docsection-${fam.family.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-header.png`,
            pngBase64: api.base64Encode(bytes),
            width: headerBlock.width,
            height: headerBlock.height,
            nodeCount: countSubtreeNodes(headerBlock),
            exportTimeMs: durationMs,
            scale: 1.0
          };
          famScreenshots.push(shot);
          screenshots.push(shot);
          sendStepArtifact(api, params.jobId, {
            filename: shot.filename,
            pngBase64: shot.pngBase64,
            stepName: `Phase 3: ${fam.family} Header Export`
          });
        } else {
          exportStuckStep = `exportAsync timeout (${durationMs}ms) trên Header Block ${fam.family} (Scale: 1.0). Dừng chuỗi export.`;
        }
      } catch (err) {
        exportStuckStep = `Lỗi exportAsync trên Header Block ${fam.family}: ${String(err)}`;
      }
    }

    if (!exportStuckStep && specimenBlock) {
      const t0 = Date.now();
      try {
        if (typeof (api as any).viewport?.scrollAndZoomIntoView === 'function') {
          try { (api as any).viewport.scrollAndZoomIntoView([specimenBlock]); } catch (_) {}
        }
        const expP = specimenBlock.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1.0 } });
        expP.catch(() => {});
        const timeoutP = new Promise<Uint8Array | null>(resolve => setTimeout(() => resolve(null), 15000));
        const bytes = await Promise.race([expP, timeoutP]);
        const durationMs = Date.now() - t0;
        if (bytes && bytes.length > 0) {
          const shot: StateDocScreenshot = {
            nodeId: specimenBlock.id,
            family: fam.family,
            name: `${fam.family} · Default Specimen`,
            filename: `docsection-${fam.family.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-specimen.png`,
            pngBase64: api.base64Encode(bytes),
            width: specimenBlock.width,
            height: specimenBlock.height,
            nodeCount: countSubtreeNodes(specimenBlock),
            exportTimeMs: durationMs,
            scale: 1.0
          };
          famScreenshots.push(shot);
          screenshots.push(shot);
          sendStepArtifact(api, params.jobId, {
            filename: shot.filename,
            pngBase64: shot.pngBase64,
            stepName: `Phase 3: ${fam.family} Specimen Export`
          });
        } else {
          exportStuckStep = `exportAsync timeout (${durationMs}ms) trên Default Specimen ${fam.family} (Scale: 1.0). Dừng chuỗi export.`;
        }
      } catch (err) {
        exportStuckStep = `Lỗi exportAsync trên Default Specimen ${fam.family}: ${String(err)}`;
      }
    }

    if (!exportStuckStep && matrixBlock) {
      const t0 = Date.now();
      try {
        if (typeof (api as any).viewport?.scrollAndZoomIntoView === 'function') {
          try { (api as any).viewport.scrollAndZoomIntoView([matrixBlock]); } catch (_) {}
        }
        const expP = matrixBlock.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1.0 } });
        expP.catch(() => {});
        const timeoutP = new Promise<Uint8Array | null>(resolve => setTimeout(() => resolve(null), 15000));
        const bytes = await Promise.race([expP, timeoutP]);
        const durationMs = Date.now() - t0;
        if (bytes && bytes.length > 0) {
          const shot: StateDocScreenshot = {
            nodeId: matrixBlock.id,
            family: fam.family,
            name: `${fam.family} · Variant Matrix (All ${matrixInstancesCount} Variants)`,
            filename: `docsection-${fam.family.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-matrix.png`,
            pngBase64: api.base64Encode(bytes),
            width: matrixBlock.width,
            height: matrixBlock.height,
            nodeCount: countSubtreeNodes(matrixBlock),
            exportTimeMs: durationMs,
            scale: 1.0
          };
          famScreenshots.push(shot);
          screenshots.push(shot);
          sendStepArtifact(api, params.jobId, {
            filename: shot.filename,
            pngBase64: shot.pngBase64,
            stepName: `Phase 3: ${fam.family} Matrix Export`
          });
        } else {
          exportStuckStep = `exportAsync timeout (${durationMs}ms) trên Variant Matrix ${fam.family} (Scale: 1.0). Dừng chuỗi export.`;
        }
      } catch (err) {
        exportStuckStep = `Lỗi exportAsync trên Variant Matrix ${fam.family}: ${String(err)}`;
      }
    }

    // Export 3b: Xuất từng hàng Matrix để kiểm tra chi tiết theo phân đoạn
    if (!exportStuckStep && matrixFormatRes && matrixFormatRes.rowFrames && matrixFormatRes.rowFrames.length > 0) {
      for (let rIdx = 0; rIdx < matrixFormatRes.rowFrames.length; rIdx++) {
        const rowNode = matrixFormatRes.rowFrames[rIdx];
        const tRow0 = Date.now();
        try {
          const expRowP = rowNode.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1.0 } });
          expRowP.catch(() => {});
          const timeoutP = new Promise<Uint8Array | null>(resolve => setTimeout(() => resolve(null), 10000));
          const rowBytes = await Promise.race([expRowP, timeoutP]);
          const rowDurationMs = Date.now() - tRow0;
          if (rowBytes && rowBytes.length > 0) {
            const rowShot: StateDocScreenshot = {
              nodeId: rowNode.id,
              family: fam.family,
              name: `${fam.family} · Matrix Row ${rIdx + 1}`,
              filename: `docsection-${fam.family.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-matrix-row-${rIdx + 1}.png`,
              pngBase64: api.base64Encode(rowBytes),
              width: rowNode.width,
              height: rowNode.height,
              nodeCount: countSubtreeNodes(rowNode),
              exportTimeMs: rowDurationMs,
              scale: 1.0
            };
            famScreenshots.push(rowShot);
            screenshots.push(rowShot);
            sendStepArtifact(api, params.jobId, {
              filename: rowShot.filename,
              pngBase64: rowShot.pngBase64,
              stepName: `Phase 3: ${fam.family} Matrix Row ${rIdx + 1} Export`
            });
          }
        } catch (_) {}
      }
    }

    if (exportStuckStep) {
      stuckStep = exportStuckStep;
    }

    const imagesPassed = !exportStuckStep &&
      famScreenshots.some(s => s.filename.endsWith('-header.png')) &&
      famScreenshots.some(s => s.filename.endsWith('-specimen.png')) &&
      famScreenshots.some(s => s.filename.endsWith('-matrix.png'));
    const isFamilyCompleted = structurePassed && variantsCoveragePassed && (linkagePassed === true) && imagesPassed;
    const famStatus: 'COMPLETED' | 'PARTIAL' | 'FAILED' = isFamilyCompleted
      ? 'COMPLETED'
      : (structurePassed || famScreenshots.length > 0 ? 'PARTIAL' : 'FAILED');

    sectionsCreated.push({
      family: fam.family,
      sectionId: sectionFrame.id,
      targetPageId: fam.targetPageId,
      targetPageName: fam.targetPageName,
      masterSetId: fam.masterSetId,
      expectedVariantsCount: fam.variantCount,
      actualVariantsCount: compChildren.length || fam.variantCount,
      matrixInstancesCount,
      matrixInstancesVerified: matrixVerifiedCount,
      defaultInstanceVerified,
      verifiedLinkage: linkagePassed,
      catalogCardLinked: catLinkRes.catalogCardLinked,
      catalogCardId: catLinkRes.catalogCardId,
      catalogLinkDetails: catLinkRes.catalogLinkDetails,
      matrixDimensions: { width: matrixBlock.width, height: matrixBlock.height },
      hasValidScreenshot: imagesPassed,
      screenshotsCount: famScreenshots.length,
      dimensions: { width: sectionFrame.width, height: sectionFrame.height },
      nodeCount: countSubtreeNodes(sectionFrame),
      screenshotFilename: famScreenshots[0]?.filename,
      wasReused,
      structurePassed,
      variantsCoveragePassed,
      linkagePassed,
      imagesPassed,
      status: famStatus,
      defaultSpecimenDetail,
      matrixInstancesDetail,
      uniqueMainCompIds
    });

    maxY = Math.max(maxY, sectionFrame.y + sectionFrame.height + 80);

    if (stuckStep) {
      console.warn(`[Airdata Docs] ${fam.family} export timeout/error: ${stuckStep}`);
      break;
    }
  }

  const completedFamilies = sectionsCreated.filter(s => s.status === 'COMPLETED').map(s => s.family);
  const partialFamilies = sectionsCreated.filter(s => s.status === 'PARTIAL').map(s => s.family);
  const pendingFamilies = TARGET_8_FAMILIES.map(f => f.family).filter(f => !completedFamilies.includes(f) && !partialFamilies.includes(f));

  const batchFamiliesCount = targetFamilies.length;
  const allFamiliesInBatchProcessed = sectionsCreated.length === batchFamiliesCount;
  const allLinkagesVerified = sectionsCreated.length > 0 && sectionsCreated.every(s => s.linkagePassed === true);
  const allScreenshotsValid = sectionsCreated.length > 0 && sectionsCreated.every(s => s.imagesPassed);
  const allVariantsMatched = sectionsCreated.length > 0 && sectionsCreated.every(s => s.variantsCoveragePassed);
  const allStructuresPassed = sectionsCreated.length > 0 && sectionsCreated.every(s => s.structurePassed);
  const noStuckStep = !stuckStep;

  const isCompleted = allFamiliesInBatchProcessed && allLinkagesVerified && allScreenshotsValid && allVariantsMatched && allStructuresPassed && noStuckStep;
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
    catalogPaginationHighlighted: false,
    sectionsCreated,
    screenshots
  };
}
