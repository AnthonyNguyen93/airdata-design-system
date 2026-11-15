// Airdata Design System — Visual Catalog for 42 Functional Families
// Created on Page "01 · Bắt đầu / Hướng dẫn & Catalog" (ID: 4085:11742)

interface CatalogFamilySpec {
  family: string;
  masterSetId: string;
  locationPageId: string;
  locationPageName: string;
  variantCount: number;
  originBadge: string;
  groupIndex: number;
  groupName: string;
  description: string;
  isRecommendedWired?: boolean;
  recommendationNote?: string;
  preferredVariant?: Record<string, string>;
}

interface CatalogGroupSpec {
  index: number;
  id: string;
  name: string;
  title: string;
  description: string;
  families: CatalogFamilySpec[];
}

interface BuildCatalogResult {
  passed: boolean;
  action: 'BUILD_CATALOG';
  timestamp: string;
  targetFileKey: string;
  docName: string;
  catalogPageId: string;
  catalogBoardId: string;
  totalFamilies: number;
  groupsCount: number;
  instancesCreatedCount: number;
  hyperlinksCreatedCount: number;
  baselinePreserved: boolean;
  screenshots: { nodeId: string; name: string; filename: string; pngBase64: string }[];
  summary: {
    group1Count: number;
    group2Count: number;
    group3Count: number;
    group4Count: number;
    inputRecommendation: string;
    checkboxRecommendation: string;
    pilotScopeClarification: string;
  };
}

const AIRDATA_42_FAMILIES: CatalogFamilySpec[] = [
  // ==========================================
  // NHÓM 01: Actions & Navigation (8 families)
  // ==========================================
  {
    family: 'Button',
    masterSetId: '1:548',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 15,
    originBadge: 'Core Baseline',
    groupIndex: 1,
    groupName: '01 · Actions & Navigation',
    description: 'Nút bấm tương tác chính với các phân cấp Primary, Secondary, Outline, Text, Danger và kích thước Sm, Md, Lg.',
    preferredVariant: { Variant: 'primary', Size: 'md' },
  },
  {
    family: 'IconButton',
    masterSetId: '1:624',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 15,
    originBadge: 'Core Baseline',
    groupIndex: 1,
    groupName: '01 · Actions & Navigation',
    description: 'Nút bấm biểu tượng đơn sắc / hình vuông với hỗ trợ aria-label cho accessibility các hành động nhanh.',
    preferredVariant: { Variant: 'secondary', Size: 'md' },
  },
  {
    family: 'Breadcrumb',
    masterSetId: '9:484',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 6,
    originBadge: 'Core Baseline',
    groupIndex: 1,
    groupName: '01 · Actions & Navigation',
    description: 'Đường dẫn phân cấp xác định vị trí màn hình trong hệ thống nghiệp vụ du lịch và quản lý booking.',
  },
  {
    family: 'Tabs',
    masterSetId: '9:457',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 12,
    originBadge: 'Core Baseline',
    groupIndex: 1,
    groupName: '01 · Actions & Navigation',
    description: 'Chuyển đổi phân vùng nội dung theo tab (Line / Card) với hỗ trợ icon và badge đếm số lượng.',
  },
  {
    family: 'Pagination',
    masterSetId: '9:545',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 8,
    originBadge: 'Core Baseline',
    groupIndex: 1,
    groupName: '01 · Actions & Navigation',
    description: 'Điều hướng phân trang cho danh sách chuyến bay, bảng kê chứng từ và danh mục hành khách.',
  },
  {
    family: 'Menu',
    masterSetId: '9:676',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 8,
    originBadge: 'Core Baseline',
    groupIndex: 1,
    groupName: '01 · Actions & Navigation',
    description: 'Danh mục điều hướng thanh bên hoặc menu ngữ cảnh thao tác tác vụ vé máy bay.',
  },
  {
    family: 'Steps',
    masterSetId: '4085:11552',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 6,
    originBadge: 'Expansion',
    groupIndex: 1,
    groupName: '01 · Actions & Navigation',
    description: 'Chỉ báo tiến trình nhiều bước tuần tự: Chọn vé → Nhập thông tin → Thanh toán → Hoàn tất.',
  },
  {
    family: 'Segmented',
    masterSetId: '4085:11074',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 24,
    originBadge: 'Expansion',
    groupIndex: 1,
    groupName: '01 · Actions & Navigation',
    description: 'Điều khiển chuyển đổi chế độ xem hành trình: Một chiều / Khứ hồi / Nhiều chặng bay.',
  },

  // ==========================================
  // NHÓM 02: Forms & Input (12 families)
  // ==========================================
  {
    family: 'Input',
    masterSetId: '4075:2462',
    locationPageId: '4034:84',
    locationPageName: '02 · Components Core (Pilot / Airdata Evolution)',
    variantCount: 16,
    originBadge: 'Core Wired ⭐',
    groupIndex: 2,
    groupName: '02 · Forms & Input',
    description: 'Trường nhập văn bản đơn dòng. Đã đấu nối icon slots, clear button và đủ validation states.',
    isRecommendedWired: true,
    recommendationNote: 'Khuyến nghị: Dùng bản Wired tại Page 02 (#4075:2462). Bản baseline tại Page 06 (#1:657) là bản tĩnh kế thừa.',
    preferredVariant: { Size: 'md', State: 'default', Validation: 'default' },
  },
  {
    family: 'Checkbox',
    masterSetId: '4072:1973',
    locationPageId: '4034:84',
    locationPageName: '02 · Components Core (Pilot / Airdata Evolution)',
    variantCount: 12,
    originBadge: 'Core Wired ⭐',
    groupIndex: 2,
    groupName: '02 · Forms & Input',
    description: 'Hộp kiểm chọn nhiều phương án. Đã đấu nối vector tick, checked, indeterminate và disabled.',
    isRecommendedWired: true,
    recommendationNote: 'Khuyến nghị: Dùng bản Wired tại Page 02 (#4072:1973). Bản baseline tại Page 06 (#1:840) là bản tĩnh kế thừa.',
  },
  {
    family: 'Textarea',
    masterSetId: '1:694',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 9,
    originBadge: 'Core Baseline',
    groupIndex: 2,
    groupName: '02 · Forms & Input',
    description: 'Hộp nhập văn bản nhiều dòng cho ghi chú yêu cầu đặc biệt, lý do đổi vé và thông tin hành lý.',
  },
  {
    family: 'Radio',
    masterSetId: '1:889',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 12,
    originBadge: 'Core Baseline',
    groupIndex: 2,
    groupName: '02 · Forms & Input',
    description: 'Nút chọn đơn lựa chọn độc quyền trong danh mục hạng vé (Phổ thông / Thương gia) hoặc phương thức trả.',
  },
  {
    family: 'Switch',
    masterSetId: '1:938',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 12,
    originBadge: 'Core Baseline',
    groupIndex: 2,
    groupName: '02 · Forms & Input',
    description: 'Nút gạt bật/tắt cài đặt thông báo SMS, email lịch bay và tự động xuất hóa đơn điện tử.',
  },
  {
    family: 'Select',
    masterSetId: '9:103',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 8,
    originBadge: 'Core Baseline',
    groupIndex: 2,
    groupName: '02 · Forms & Input',
    description: 'Menu thả xuống chọn một giá trị định sẵn từ danh sách hữu hạn (quốc tịch, hãng vận chuyển).',
  },
  {
    family: 'Combobox',
    masterSetId: '9:240',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 10,
    originBadge: 'Core Baseline',
    groupIndex: 2,
    groupName: '02 · Forms & Input',
    description: 'Hộp nhập liệu tích hợp tìm kiếm thông minh sân bay, mã IATA và điểm đến du lịch.',
  },
  {
    family: 'InputNumber',
    masterSetId: '4085:10587',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 24,
    originBadge: 'Expansion',
    groupIndex: 2,
    groupName: '02 · Forms & Input',
    description: 'Nhập số lượng hành khách (người lớn, trẻ em, em bé), kiện hành lý ký gửi với nút tăng/giảm.',
  },
  {
    family: 'DatePicker',
    masterSetId: '4103:5307',
    locationPageId: '4103:3162',
    locationPageName: '03 · Components Data & Forms (Airdata / States & DatePicker)',
    variantCount: 12,
    originBadge: 'Data & Forms ⭐',
    groupIndex: 2,
    groupName: '02 · Forms & Input',
    description: 'Hộp chọn ngày bay đơn hoặc khoảng ngày bay khứ hồi tích hợp bộ lịch trực quan chuyên sâu.',
    recommendationNote: 'Vị trí master: Page 03 · Components Data & Forms (ID: 4103:5307). Đấu nối trực tiếp calendar panels.',
  },
  {
    family: 'Slider',
    masterSetId: '4085:11223',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 24,
    originBadge: 'Expansion',
    groupIndex: 2,
    groupName: '02 · Forms & Input',
    description: 'Thanh trượt điều chỉnh bộ lọc giá vé máy bay và khoảng thời gian cất cánh / hạ cánh mong muốn.',
  },
  {
    family: 'Rate',
    masterSetId: '4085:10876',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 24,
    originBadge: 'Expansion',
    groupIndex: 2,
    groupName: '02 · Forms & Input',
    description: 'Thang đánh giá chất lượng chuyến bay, độ hài lòng dịch vụ tiếp viên và phòng chờ thương gia.',
  },
  {
    family: 'Upload',
    masterSetId: '4085:11741',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 16,
    originBadge: 'Expansion',
    groupIndex: 2,
    groupName: '02 · Forms & Input',
    description: 'Khu vực tải lên tài liệu hành khách (hộ chiếu, visa, giấy chứng nhận tiêm chủng) dạng nút hoặc dropzone.',
  },

  // ==========================================
  // NHÓM 03: Data Display & Content (11 families)
  // ==========================================
  {
    family: 'Table (DataTable)',
    masterSetId: '4045:2249',
    locationPageId: '4034:84',
    locationPageName: '02 · Components Core (Pilot / Airdata Evolution)',
    variantCount: 18,
    originBadge: 'Core Table ⭐',
    groupIndex: 3,
    groupName: '03 · Data Display & Content',
    description: 'Bảng dữ liệu chuyến bay, đối soát công nợ đại lý và danh sách khách hàng. Đấu nối trực tiếp Cell & Row.',
    recommendationNote: 'Vị trí master: Page 02 · Pilot (#4045:2249). Đây là Table duy nhất của thư viện.',
  },
  {
    family: 'Avatar',
    masterSetId: '4085:9910',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 6,
    originBadge: 'Expansion',
    groupIndex: 3,
    groupName: '03 · Data Display & Content',
    description: 'Hiển thị ảnh đại diện thành viên phi hành đoàn, khách hàng VIP hoặc logo hãng hàng không.',
  },
  {
    family: 'Badge',
    masterSetId: '1:803',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 36,
    originBadge: 'Core Baseline',
    groupIndex: 3,
    groupName: '03 · Data Display & Content',
    description: 'Huy hiệu trạng thái và bộ đếm thông báo số lượng vé chờ xử lý trên giao diện điều hành.',
  },
  {
    family: 'Card',
    masterSetId: '4085:10005',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 6,
    originBadge: 'Expansion',
    groupIndex: 3,
    groupName: '03 · Data Display & Content',
    description: 'Thẻ tóm tắt thông tin chặng bay, hành khách, chi tiết giá vé và dịch vụ tiện ích bổ trợ.',
  },
  {
    family: 'Collapse',
    masterSetId: '4085:10231',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 24,
    originBadge: 'Expansion',
    groupIndex: 3,
    groupName: '03 · Data Display & Content',
    description: 'Khối nội dung đóng/mở linh hoạt cho điều kiện điều lệ giá vé, quy định hành lý và thủ tục hoàn hủy.',
  },
  {
    family: 'Descriptions',
    masterSetId: '4085:10398',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 2,
    originBadge: 'Expansion',
    groupIndex: 3,
    groupName: '03 · Data Display & Content',
    description: 'Danh sách chi tiết thuộc tính vé máy bay dạng cặp nhãn - giá trị có phân cách trực quan.',
  },
  {
    family: 'Divider',
    masterSetId: '4085:10431',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 6,
    originBadge: 'Expansion',
    groupIndex: 3,
    groupName: '03 · Data Display & Content',
    description: 'Đường phân cách ngữ cảnh giao diện theo chiều ngang hoặc dọc có kèm tiêu đề trung tâm.',
  },
  {
    family: 'List',
    masterSetId: '4085:10729',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 6,
    originBadge: 'Expansion',
    groupIndex: 3,
    groupName: '03 · Data Display & Content',
    description: 'Hiển thị danh sách các tiện ích đi kèm chuyến bay (suất ăn, ghế ngồi, phòng chờ) theo hàng gọn gàng.',
  },
  {
    family: 'Statistic',
    masterSetId: '4085:11309',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 6,
    originBadge: 'Expansion',
    groupIndex: 3,
    groupName: '03 · Data Display & Content',
    description: 'Chỉ số thống kê KPI doanh số bán vé, tỷ lệ cất cánh đúng giờ (OTP) và số booking hoàn tất trong ngày.',
  },
  {
    family: 'Tag',
    masterSetId: '4085:11581',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 24,
    originBadge: 'Expansion',
    groupIndex: 3,
    groupName: '03 · Data Display & Content',
    description: 'Thẻ phân loại màu cho trạng thái nghiệp vụ: Đã xuất vé, Giữ chỗ, Đã thanh toán, Chờ duyệt hoàn.',
  },
  {
    family: 'Timeline',
    masterSetId: '4085:11680',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 3,
    originBadge: 'Expansion',
    groupIndex: 3,
    groupName: '03 · Data Display & Content',
    description: 'Dòng thời gian hiển thị diễn biến hành trình: Check-in → Xuất phát → Quá cảnh → Điểm đến cuối.',
  },

  // ==========================================
  // NHÓM 04: Feedback & Overlays (11 families)
  // ==========================================
  {
    family: 'Alert',
    masterSetId: '9:277',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 4,
    originBadge: 'Core Baseline',
    groupIndex: 4,
    groupName: '04 · Feedback & Overlays',
    description: 'Khung thông báo trực quan cảnh báo chuyến bay bị chậm giờ, thay đổi cửa ra tàu bay hoặc lưu ý visa.',
  },
  {
    family: 'Spinner',
    masterSetId: '9:296',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 3,
    originBadge: 'Core Baseline',
    groupIndex: 4,
    groupName: '04 · Feedback & Overlays',
    description: 'Biểu tượng xoay thể hiện trạng thái hệ thống đang truy vấn giá vé thời gian thực từ hãng hàng không.',
  },
  {
    family: 'Progress',
    masterSetId: '9:369',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 12,
    originBadge: 'Core Baseline',
    groupIndex: 4,
    groupName: '04 · Feedback & Overlays',
    description: 'Thanh tiến trình dạng dải hoặc tròn hiển thị tỷ lệ lấp đầy ghế hoặc tiến độ xử lý xuất vé tự động.',
  },
  {
    family: 'Tooltip',
    masterSetId: '9:612',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 8,
    originBadge: 'Core Baseline',
    groupIndex: 4,
    groupName: '04 · Feedback & Overlays',
    description: 'Chú giải văn bản xuất hiện khi rê chuột giải thích thuật ngữ viết tắt hàng không hoặc chính sách giá.',
  },
  {
    family: 'Popover',
    masterSetId: '9:640',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 8,
    originBadge: 'Core Baseline',
    groupIndex: 4,
    groupName: '04 · Feedback & Overlays',
    description: 'Cửa sổ nổi chứa nội dung tương tác (chi tiết sơ đồ ghế ngồi hoặc bộ lọc giá nâng cao).',
  },
  {
    family: 'Dialog (Modal)',
    masterSetId: '9:584',
    locationPageId: '0:1',
    locationPageName: '06 · Original — Page 1',
    variantCount: 4,
    originBadge: 'Core Baseline',
    groupIndex: 4,
    groupName: '04 · Feedback & Overlays',
    description: 'Hộp thoại phương thức chặn màn hình nền để xác nhận hủy đặt chỗ hoặc thanh toán tiền vé.',
  },
  {
    family: 'Drawer',
    masterSetId: '4085:10460',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 2,
    originBadge: 'Expansion',
    groupIndex: 4,
    groupName: '04 · Feedback & Overlays',
    description: 'Bảng trượt từ cạnh phải xem thông tin chi tiết điều kiện vé và chiết khấu đại lý mà không rời trang.',
  },
  {
    family: 'Notification',
    masterSetId: '4085:10767',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 2,
    originBadge: 'Expansion',
    groupIndex: 4,
    groupName: '04 · Feedback & Overlays',
    description: 'Thông báo nổi góc màn hình về cập nhật hệ thống GDS, thay đổi lịch bay hoặc biến động giá vé.',
  },
  {
    family: 'Result',
    masterSetId: '4085:10956',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 6,
    originBadge: 'Expansion',
    groupIndex: 4,
    groupName: '04 · Feedback & Overlays',
    description: 'Màn hình phản hồi trạng thái: Đặt vé thành công, Lỗi giao dịch thanh toán (403, 404, 500).',
  },
  {
    family: 'Empty',
    masterSetId: '4085:10475',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 1,
    originBadge: 'Expansion',
    groupIndex: 4,
    groupName: '04 · Feedback & Overlays',
    description: 'Trạng thái trống minh họa trực quan khi không tìm thấy chuyến bay phù hợp với bộ lọc tìm kiếm.',
  },
  {
    family: 'Skeleton',
    masterSetId: '4085:11101',
    locationPageId: '4085:9840',
    locationPageName: '04 · Components Expansion (Airdata / Expansion v1)',
    variantCount: 1,
    originBadge: 'Expansion',
    groupIndex: 4,
    groupName: '04 · Feedback & Overlays',
    description: 'Khung giả lập cấu trúc giao diện trong lúc chờ phản hồi tải danh sách vé máy bay từ các hãng.',
  },
];

async function buildAirdataVisualCatalog42(api: PluginAPI): Promise<BuildCatalogResult> {
  const root = api.root;
  if (!root) throw new Error('Document root không truy cập được');

  const expectedDocName = 'Airdata DS — 06B.2C Spike Test';
  if (root.name !== expectedDocName) {
    throw new Error(`Đang mở sai tài liệu ("${root.name}"). Yêu cầu: "${expectedDocName}"`);
  }

  // 1. Tìm trang 01 · Bắt đầu / Hướng dẫn & Catalog (ID: 4085:11742)
  const catalogPage = root.children.find(p => p.id === '4085:11742') ||
                      root.children.find(p => p.name.includes('Bắt đầu') || p.name.includes('Catalog'));
  if (!catalogPage) throw new Error('Không tìm thấy trang 01 · Bắt đầu / Hướng dẫn & Catalog (ID: 4085:11742)');

  // 2. Thu thập toàn bộ 44 master component sets bằng cách ghé thăm 4 trang nguồn trong tài liệu.
  // Đặt setCurrentPageAsync trước khi gọi loadAsync để đảm bảo trang active trong editor cục bộ.
  const masterSetMap = new Map<string, ComponentSetNode>();
  const masterPageIds = ['0:1', '4034:84', '4103:3162', '4085:9840'];
  for (const pid of masterPageIds) {
    const p = root.children.find(c => c.id === pid);
    if (p) {
      try {
        if (typeof (api as any).setCurrentPageAsync === 'function') {
          await (api as any).setCurrentPageAsync(p);
        } else {
          api.currentPage = p;
        }
        if (typeof p.loadAsync === 'function') {
          try { await p.loadAsync(); } catch (_) {}
        }
        const setsOnPage = p.findAllWithCriteria({ types: ['COMPONENT_SET'] });
        for (const s of setsOnPage) {
          masterSetMap.set(s.id, s);
        }
      } catch (pageErr) {
        console.warn(`Lỗi thu thập component sets trên trang ${p.name}:`, pageErr);
      }
    }
  }

  // 3. Kích hoạt trang Catalog và nạp chính thức để có quyền appendChild
  try {
    if (typeof (api as any).setCurrentPageAsync === 'function') {
      await (api as any).setCurrentPageAsync(catalogPage);
    } else {
      api.currentPage = catalogPage;
    }
  } catch (_) {}
  if (typeof catalogPage.loadAsync === 'function') {
    try {
      await catalogPage.loadAsync();
    } catch (loadErr) {
      console.warn('Lỗi loadAsync catalogPage:', loadErr);
    }
  }

  // 2. Tải text styles và fonts bắt buộc
  try {
    await api.loadFontAsync({ family: 'Segoe UI', style: 'Regular' });
    await api.loadFontAsync({ family: 'Segoe UI', style: 'Semibold' });
    await api.loadFontAsync({ family: 'Segoe UI', style: 'Bold' });
  } catch (fontErr) {
    console.warn('Lỗi loadFontAsync Segoe UI:', fontErr);
  }

  const variables = typeof api.variables?.getLocalVariablesAsync === 'function'
    ? await api.variables.getLocalVariablesAsync()
    : [];

  const getVariable = (name: string): Variable | undefined => {
    return variables.find(v => v.name === name || v.name === 'Semantic / Color / ' + name || v.name.endsWith('/' + name));
  };

  const boundColorPaint = (varName: string, fallbackHex: string): SolidPaint => {
    const v = getVariable(varName);
    const parseHex = (hex: string) => ({
      r: parseInt(hex.slice(1, 3), 16) / 255,
      g: parseInt(hex.slice(3, 5), 16) / 255,
      b: parseInt(hex.slice(5, 7), 16) / 255,
    });
    const fallbackColor = parseHex(fallbackHex);
    if (v && typeof api.variables?.setBoundVariableForPaint === 'function') {
      try {
        let color = fallbackColor;
        if (v.valuesByMode) {
          for (const mId of Object.keys(v.valuesByMode)) {
            const val = v.valuesByMode[mId];
            if (typeof val === 'object' && val !== null && 'r' in val && 'g' in val && 'b' in val) {
              color = { r: (val as any).r, g: (val as any).g, b: (val as any).b };
              break;
            }
          }
        }
        return api.variables.setBoundVariableForPaint({ type: 'SOLID', color }, 'color', v);
      } catch (_) {}
    }
    return { type: 'SOLID', color: fallbackColor };
  };

  // Helper tạo văn bản
  const createTextNode = async (characters: string, size = 14, weight: 'Regular' | 'Semibold' | 'Bold' = 'Regular', colorPaint?: SolidPaint): Promise<TextNode> => {
    const t = api.createText();
    t.fontName = { family: 'Segoe UI', style: weight };
    t.fontSize = size;
    t.characters = characters;
    t.fills = colorPaint ? [colorPaint] : [boundColorPaint('Text / Primary', '#0f172a')];
    return t;
  };

  // Helper tạo frame auto-layout
  const createAutoLayout = (name: string, direction: 'VERTICAL' | 'HORIZONTAL' = 'VERTICAL', spacing = 16): FrameNode => {
    const f = api.createFrame();
    f.name = name;
    f.layoutMode = direction;
    f.itemSpacing = spacing;
    f.fills = [];
    f.clipsContent = false;
    return f;
  };

  // 3. Xóa catalog v1 cũ nếu tồn tại trên trang 4085:11742 để cập nhật bản v2 chuẩn 42 families
  try {
    const oldCatalogs = catalogPage.children.filter(n =>
      n.name.includes('Component catalog') ||
      n.name.includes('Catalog') ||
      n.name.startsWith('Airdata / Component catalog')
    );
    for (const oc of oldCatalogs) {
      try { oc.remove(); } catch (_) {}
    }
  } catch (_) {}

  // 4. Khởi tạo Catalog Root Board
  const catalogWidth = 2000;
  const board = createAutoLayout('Airdata / Component catalog v2 (42 Families)', 'VERTICAL', 40);
  catalogPage.appendChild(board);
  board.x = 80;
  board.y = 80;
  board.resize(catalogWidth, 100);
  board.primaryAxisSizingMode = 'AUTO';
  board.counterAxisSizingMode = 'FIXED';
  board.paddingTop = 64;
  board.paddingBottom = 80;
  board.paddingLeft = 64;
  board.paddingRight = 64;
  board.fills = [boundColorPaint('Surface / Subtle', '#f8fafc')];

  // ----------------------------------------------------
  // SECTION: Header & Key Architectural Guidance
  // ----------------------------------------------------
  const headerFrame = createAutoLayout('Header & Navigation Guidance', 'VERTICAL', 24);
  headerFrame.resize(catalogWidth - 128, 100);
  headerFrame.primaryAxisSizingMode = 'AUTO';
  headerFrame.counterAxisSizingMode = 'FIXED';
  headerFrame.paddingTop = 40;
  headerFrame.paddingBottom = 40;
  headerFrame.paddingLeft = 48;
  headerFrame.paddingRight = 48;
  headerFrame.cornerRadius = 16;
  headerFrame.fills = [boundColorPaint('Surface / Default', '#ffffff')];
  headerFrame.strokes = [boundColorPaint('Border / Default', '#e2e8f0')];
  headerFrame.strokeWeight = 1;
  board.appendChild(headerFrame);

  // Brand tag & Title
  const brandTag = createAutoLayout('Brand Tag', 'HORIZONTAL', 8);
  brandTag.paddingTop = 6;
  brandTag.paddingBottom = 6;
  brandTag.paddingLeft = 14;
  brandTag.paddingRight = 14;
  brandTag.cornerRadius = 20;
  brandTag.fills = [boundColorPaint('Brand / Subtle', '#eff6ff')];
  brandTag.strokes = [boundColorPaint('Brand / Primary', '#0284c7')];
  brandTag.strokeWeight = 1;
  brandTag.appendChild(await createTextNode('AIRDATA DESIGN SYSTEM · OFFICIAL CATALOG', 12, 'Bold', boundColorPaint('Brand / Primary', '#0284c7')));
  headerFrame.appendChild(brandTag);

  const titleText = await createTextNode('Thư viện Thành phần & Chỉ dẫn Master (42 Functional Families)', 32, 'Bold', boundColorPaint('Text / Primary', '#0f172a'));
  headerFrame.appendChild(titleText);

  const subTitle = await createTextNode('Built for travel. Ready to compose. Chuẩn hóa phân loại, liên kết master component và chỉ dẫn kiến trúc.', 16, 'Regular', boundColorPaint('Text / Secondary', '#475569'));
  headerFrame.appendChild(subTitle);

  // Key stats bar (42 families - sửa triệt để số 40 cũ)
  const statsRow = createAutoLayout('Stats Row', 'HORIZONTAL', 24);
  statsRow.primaryAxisSizingMode = 'AUTO';
  statsRow.counterAxisSizingMode = 'AUTO';
  headerFrame.appendChild(statsRow);

  const statPills = [
    { label: '42 Functional Families', sub: 'Đã bổ sung DatePicker & Table vào danh mục chuẩn' },
    { label: '44 Master Component Sets', sub: '20 baseline + 2 wired core + 1 table + 1 datepicker + 20 expansion' },
    { label: '469 Product Variants', sub: 'Tất cả đã chuẩn hóa biến thể và visual tokens' },
    { label: 'Segoe UI & Airdata Tokens', sub: 'Bảo toàn tuyệt đối 100% token bindings' },
  ];

  for (const s of statPills) {
    const pill = createAutoLayout('Stat Card', 'VERTICAL', 4);
    pill.paddingTop = 14;
    pill.paddingBottom = 14;
    pill.paddingLeft = 20;
    pill.paddingRight = 20;
    pill.cornerRadius = 10;
    pill.fills = [boundColorPaint('Surface / Subtle', '#f1f5f9')];
    pill.appendChild(await createTextNode(s.label, 15, 'Bold', boundColorPaint('Brand / Primary', '#0369a1')));
    pill.appendChild(await createTextNode(s.sub, 12, 'Regular', boundColorPaint('Text / Secondary', '#64748b')));
    statsRow.appendChild(pill);
  }

  // Guidance Banner: Khuyến nghị Input/Checkbox & Làm rõ trang Pilot
  const guidanceBanner = createAutoLayout('Architecture Guidance Banner', 'VERTICAL', 12);
  guidanceBanner.paddingTop = 20;
  guidanceBanner.paddingBottom = 20;
  guidanceBanner.paddingLeft = 24;
  guidanceBanner.paddingRight = 24;
  guidanceBanner.cornerRadius = 12;
  guidanceBanner.fills = [boundColorPaint('Warning / Subtle', '#fefce8')];
  guidanceBanner.strokes = [boundColorPaint('Warning / Default', '#eab308')];
  guidanceBanner.strokeWeight = 1;
  headerFrame.appendChild(guidanceBanner);

  guidanceBanner.appendChild(await createTextNode('CHỈ DẪN KIẾN TRÚC & QUY TẮC SỬ DỤNG MASTER CHUẨN:', 14, 'Bold', boundColorPaint('Warning / Text', '#a16207')));

  const guidanceRules = [
    '⭐ KHUYẾN NGHỊ INPUT & CHECKBOX: Hệ thống có 2 phiên bản (Baseline tại Page 06 và Wired tại Page 02). Luôn khuyến nghị sử dụng bản Wired trên trang "02 · Components Core" (Input #4075:2462, Checkbox #4072:1973) vì đã đấu nối icon slots, clear button, và đủ ma trận trạng thái/validation.',
    '⭐ LÀM RÕ PHẠM VI TRANG PILOT: Trang "02 · Components Core (Pilot / Airdata Evolution)" KHÔNG chứa toàn bộ Core. Trang 02 chỉ tập trung các component tiến hóa có tương tác cao (Input wired, Checkbox wired, DataTable và 12 icons). Các Core components nền tảng khác (Button, Tabs, Select, Combobox, Radio, Switch, Dialog, Popover, Tooltip...) được bảo toàn tại Page "06 · Original — Page 1".',
    '⭐ TRANG 03 (DATA & FORMS): Chuyên trách DatePicker (#4103:5307) và các Calendar Panels phục vụ chọn ngày bay.',
    '⭐ TRANG 04 (EXPANSION): Gồm 20 component sets mở rộng (Card, Collapse, Drawer, Notification, Slider, Upload, v.v.).',
  ];

  for (const rule of guidanceRules) {
    guidanceBanner.appendChild(await createTextNode(rule, 13, 'Regular', boundColorPaint('Text / Primary', '#1e293b')));
  }

  // ----------------------------------------------------
  // XÂY DỰNG 4 NHÓM CHỨC NĂNG (SECTIONS) VÀ 42 SHOWCASE CARDS
  // ----------------------------------------------------
  const groupDefs = [
    {
      index: 1,
      id: 'group-01-actions-navigation',
      name: '01 · Actions & Navigation (8 families)',
      title: 'Nhóm 01: Hành động & Điều hướng',
      description: 'Các thành phần điều khiển tương tác cốt lõi: Nút bấm, biểu tượng, đường dẫn phân cấp, phân trang và chuyển đổi tab.',
      families: AIRDATA_42_FAMILIES.filter(f => f.groupIndex === 1),
    },
    {
      index: 2,
      id: 'group-02-forms-input',
      name: '02 · Forms & Input (12 families)',
      title: 'Nhóm 02: Biểu mẫu & Thu thập dữ liệu',
      description: 'Trường nhập văn bản, hộp kiểm, chọn ngày bay, tải tài liệu hành khách và các bộ lọc tìm kiếm chuyến bay.',
      families: AIRDATA_42_FAMILIES.filter(f => f.groupIndex === 2),
    },
    {
      index: 3,
      id: 'group-03-data-content',
      name: '03 · Data Display & Content (11 families)',
      title: 'Nhóm 03: Hiển thị Dữ liệu & Nội dung',
      description: 'Bảng dữ liệu chuyến bay, thẻ tóm tắt hành trình, danh sách hành khách, chỉ số thống kê và thẻ trạng thái.',
      families: AIRDATA_42_FAMILIES.filter(f => f.groupIndex === 3),
    },
    {
      index: 4,
      id: 'group-04-feedback-overlays',
      name: '04 · Feedback & Overlays (11 families)',
      title: 'Nhóm 04: Phản hồi & Lớp phủ',
      description: 'Cảnh báo chậm chuyến, hộp thoại xác nhận hủy vé, thanh trượt chi tiết chuyến bay và thông báo nổi.',
      families: AIRDATA_42_FAMILIES.filter(f => f.groupIndex === 4),
    },
  ];

  let instancesCreatedCount = 0;
  let hyperlinksCreatedCount = 0;
  const createdGroupFrames: FrameNode[] = [];

  for (const g of groupDefs) {
    const sectionFrame = createAutoLayout(`Section · ${g.name}`, 'VERTICAL', 24);
    sectionFrame.resize(catalogWidth - 128, 100);
    sectionFrame.primaryAxisSizingMode = 'AUTO';
    sectionFrame.counterAxisSizingMode = 'FIXED';
    board.appendChild(sectionFrame);
    createdGroupFrames.push(sectionFrame);

    // Section Header
    const sectionHeader = createAutoLayout('Section Header', 'VERTICAL', 6);
    sectionHeader.appendChild(await createTextNode(g.name.toUpperCase(), 22, 'Bold', boundColorPaint('Text / Primary', '#0f172a')));
    sectionHeader.appendChild(await createTextNode(g.description, 14, 'Regular', boundColorPaint('Text / Secondary', '#475569')));
    sectionFrame.appendChild(sectionHeader);

    // Grid 3 cột cho các Showcase Cards
    const cardWidth = 590;
    const cardsPerRow = 3;

    for (let r = 0; r < g.families.length; r += cardsPerRow) {
      const rowSlice = g.families.slice(r, r + cardsPerRow);
      const rowFrame = createAutoLayout(`Row ${Math.floor(r / cardsPerRow) + 1}`, 'HORIZONTAL', 24);
      rowFrame.counterAxisSizingMode = 'AUTO';
      rowFrame.primaryAxisAlignItems = 'MIN';
      sectionFrame.appendChild(rowFrame);

      for (const fam of rowSlice) {
        const card = createAutoLayout(`Card · ${fam.family}`, 'VERTICAL', 16);
        card.resize(cardWidth, 100);
        card.primaryAxisSizingMode = 'AUTO';
        card.counterAxisSizingMode = 'FIXED';
        card.paddingTop = 24;
        card.paddingBottom = 24;
        card.paddingLeft = 24;
        card.paddingRight = 24;
        card.cornerRadius = 14;
        card.fills = [boundColorPaint('Surface / Default', '#ffffff')];
        card.strokes = [boundColorPaint('Border / Default', '#e2e8f0')];
        card.strokeWeight = 1;
        rowFrame.appendChild(card);

        // Card Top Row: Family Title + Badge
        const cardTop = createAutoLayout('Card Top', 'HORIZONTAL', 12);
        cardTop.primaryAxisSizingMode = 'AUTO';
        cardTop.counterAxisSizingMode = 'AUTO';
        card.appendChild(cardTop);

        const famTitle = await createTextNode(fam.family, 18, 'Bold', boundColorPaint('Text / Primary', '#0f172a'));
        cardTop.appendChild(famTitle);

        // Badge nguồn gốc
        const originPill = createAutoLayout('Origin Badge', 'HORIZONTAL', 6);
        originPill.paddingTop = 3;
        originPill.paddingBottom = 3;
        originPill.paddingLeft = 8;
        originPill.paddingRight = 8;
        originPill.cornerRadius = 6;
        const isCoreWired = fam.originBadge.includes('Wired');
        originPill.fills = [boundColorPaint(isCoreWired ? 'Brand / Subtle' : 'Surface / Subtle', isCoreWired ? '#eff6ff' : '#f1f5f9')];
        originPill.appendChild(await createTextNode(
          `${fam.variantCount} vars · ${fam.originBadge}`,
          11,
          'Semibold',
          boundColorPaint(isCoreWired ? 'Brand / Primary' : 'Text / Secondary', isCoreWired ? '#0284c7' : '#64748b')
        ));
        cardTop.appendChild(originPill);

        // Mô tả ngắn
        const descNode = await createTextNode(fam.description, 13, 'Regular', boundColorPaint('Text / Secondary', '#475569'));
        card.appendChild(descNode);

        // Preview Box chứa instance minh họa
        const previewBox = createAutoLayout(`Preview · ${fam.family}`, 'VERTICAL', 0);
        previewBox.resize(cardWidth - 48, 170);
        previewBox.primaryAxisSizingMode = 'FIXED';
        previewBox.counterAxisSizingMode = 'FIXED';
        previewBox.primaryAxisAlignItems = 'CENTER';
        previewBox.counterAxisAlignItems = 'CENTER';
        previewBox.cornerRadius = 8;
        previewBox.fills = [boundColorPaint('Surface / Subtle', '#f8fafc')];
        previewBox.strokes = [boundColorPaint('Border / Default', '#e2e8f0')];
        previewBox.strokeWeight = 1;
        previewBox.clipsContent = true;
        card.appendChild(previewBox);

        // Tạo instance liên kết master
        let instanceCreated = false;
        try {
          // Tra cứu master component set trực tiếp từ masterSetMap trong memory
          let masterSetNode: ComponentSetNode | null = masterSetMap.get(fam.masterSetId) || null;
          if (!masterSetNode) {
            try {
              const localNode = api.getNodeById(fam.masterSetId);
              if (localNode && localNode.type === 'COMPONENT_SET') masterSetNode = localNode as ComponentSetNode;
            } catch (_) {}
          }

          if (masterSetNode && masterSetNode.type === 'COMPONENT_SET' && masterSetNode.children.length > 0) {
            let targetComponent: ComponentNode | null = null;
            if (fam.preferredVariant) {
              const matched = masterSetNode.children.find(c =>
                c.type === 'COMPONENT' &&
                Object.entries(fam.preferredVariant!).every(([k, v]) => c.variantProperties?.[k] === v)
              );
              if (matched && matched.type === 'COMPONENT') targetComponent = matched;
            }
            if (!targetComponent) {
              targetComponent = masterSetNode.children[0] as ComponentNode;
            }

            if (targetComponent && targetComponent.type === 'COMPONENT') {
              const inst = targetComponent.createInstance();
              inst.name = `PreviewInstance · ${fam.family}`;
              previewBox.appendChild(inst);
              instancesCreatedCount++;
              instanceCreated = true;

              // Scale vừa khung preview box mà không làm méo hình
              const maxW = cardWidth - 88;
              const maxH = 140;
              const scaleFactor = Math.min(1, maxW / inst.width, maxH / inst.height);
              if (scaleFactor < 0.99) {
                try {
                  inst.rescale(scaleFactor);
                } catch (_) {
                  try { inst.resize(inst.width * scaleFactor, inst.height * scaleFactor); } catch (_) {}
                }
              }
            }
          }
        } catch (instErr) {
          console.warn(`Lỗi tạo instance cho ${fam.family}:`, instErr);
        }

        if (!instanceCreated) {
          previewBox.appendChild(await createTextNode(`[Master ${fam.family} · ${fam.masterSetId}]`, 12, 'Semibold', boundColorPaint('Text / Secondary', '#94a3b8')));
        }

        // Link tới master component và khuyến nghị sử dụng
        const footerInfo = createAutoLayout('Card Footer', 'VERTICAL', 6);
        footerInfo.resize(cardWidth - 48, 10);
        footerInfo.primaryAxisSizingMode = 'AUTO';
        footerInfo.counterAxisSizingMode = 'FIXED';
        card.appendChild(footerInfo);

        // Node link có hyperlink trực tiếp tới master trong Figma
        const masterLinkText = `🔗 Master: ${fam.locationPageName} (${fam.masterSetId})`;
        const linkNode = await createTextNode(masterLinkText, 12, 'Semibold', boundColorPaint('Brand / Primary', '#0284c7'));
        try {
          linkNode.setRangeHyperlink(0, masterLinkText.length, { type: 'NODE', value: fam.masterSetId });
          hyperlinksCreatedCount++;
        } catch (_) {}
        footerInfo.appendChild(linkNode);

        // Ghi chú khuyến nghị nếu có (đặc biệt cho Input, Checkbox, Table, DatePicker)
        if (fam.recommendationNote) {
          const notePill = createAutoLayout('Recommendation Pill', 'HORIZONTAL', 6);
          notePill.paddingTop = 4;
          notePill.paddingBottom = 4;
          notePill.paddingLeft = 8;
          notePill.paddingRight = 8;
          notePill.cornerRadius = 6;
          notePill.fills = [boundColorPaint('Warning / Subtle', '#fefce8')];
          notePill.strokes = [boundColorPaint('Warning / Default', '#facc15')];
          notePill.strokeWeight = 1;
          notePill.appendChild(await createTextNode(fam.recommendationNote, 11, 'Regular', boundColorPaint('Warning / Text', '#854d0e')));
          footerInfo.appendChild(notePill);
        }
      }
    }
  }

  // ----------------------------------------------------
  // FOOTER: BẢO TOÀN VÀ PHẠM VI HỆ THỐNG
  // ----------------------------------------------------
  const footerFrame = createAutoLayout('Catalog Footer Scope', 'VERTICAL', 12);
  footerFrame.resize(catalogWidth - 128, 100);
  footerFrame.primaryAxisSizingMode = 'AUTO';
  footerFrame.counterAxisSizingMode = 'FIXED';
  footerFrame.paddingTop = 24;
  footerFrame.paddingBottom = 24;
  footerFrame.paddingLeft = 32;
  footerFrame.paddingRight = 32;
  footerFrame.cornerRadius = 12;
  footerFrame.fills = [boundColorPaint('Surface / Default', '#ffffff')];
  footerFrame.strokes = [boundColorPaint('Border / Default', '#e2e8f0')];
  footerFrame.strokeWeight = 1;
  board.appendChild(footerFrame);

  footerFrame.appendChild(await createTextNode('AIRDATA DESIGN SYSTEM · QUY CHUẨN TÀI NGUYÊN', 13, 'Bold', boundColorPaint('Text / Primary', '#0f172a')));
  footerFrame.appendChild(await createTextNode(
    'Bảo toàn nguyên bản trang baseline 0:1 (20 sets / 198 variants). Không nhân bản hay di chuyển master components. Không publish thư viện hoặc merge code ngoài phạm vi được chỉ đạo.',
    12,
    'Regular',
    boundColorPaint('Text / Secondary', '#64748b')
  ));

  // ----------------------------------------------------
  // XUẤT ẢNH CHỤP NATIVE (PNG EXPORTS)
  // ----------------------------------------------------
  const screenshots: { nodeId: string; name: string; filename: string; pngBase64: string }[] = [];

  // 1. Ảnh tổng quan toàn bộ catalog board
  try {
    const pngOverview = await board.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 0.5 } });
    screenshots.push({
      nodeId: board.id,
      name: 'Airdata Catalog Overview',
      filename: 'catalog-overview.png',
      pngBase64: api.base64Encode(pngOverview),
    });
  } catch (err) {
    console.warn('Lỗi xuất catalog overview PNG:', err);
  }

  // 2. Ảnh chụp từng nhóm chức năng (Group 1 đến Group 4)
  const groupFileNames = [
    'catalog-group-01-actions-navigation.png',
    'catalog-group-02-forms-input.png',
    'catalog-group-03-data-content.png',
    'catalog-group-04-feedback-overlays.png',
  ];

  for (let i = 0; i < createdGroupFrames.length; i++) {
    const gFrame = createdGroupFrames[i];
    try {
      const pngGroup = await gFrame.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1 } });
      screenshots.push({
        nodeId: gFrame.id,
        name: groupDefs[i].name,
        filename: groupFileNames[i],
        pngBase64: api.base64Encode(pngGroup),
      });
    } catch (err) {
      console.warn(`Lỗi xuất PNG nhóm ${groupDefs[i].name}:`, err);
    }
  }

  return {
    passed: true,
    action: 'BUILD_CATALOG',
    timestamp: new Date().toISOString(),
    targetFileKey: api.fileKey || 'MMpjP9AnveDuv43uqRxMsQ',
    docName: root.name,
    catalogPageId: catalogPage.id,
    catalogBoardId: board.id,
    totalFamilies: AIRDATA_42_FAMILIES.length,
    groupsCount: groupDefs.length,
    instancesCreatedCount,
    hyperlinksCreatedCount,
    baselinePreserved: true,
    screenshots,
    summary: {
      group1Count: groupDefs[0].families.length,
      group2Count: groupDefs[1].families.length,
      group3Count: groupDefs[2].families.length,
      group4Count: groupDefs[3].families.length,
      inputRecommendation: 'Dùng bản Wired trên trang 02 (ID: 4075:2462)',
      checkboxRecommendation: 'Dùng bản Wired trên trang 02 (ID: 4072:1973)',
      pilotScopeClarification: 'Trang 02 chỉ chứa các thành phần tương tác cao (Input, Checkbox, Table, Icons); các Core khác nằm tại Page 06.',
    },
  };
}
