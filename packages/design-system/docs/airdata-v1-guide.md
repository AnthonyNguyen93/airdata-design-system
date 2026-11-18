# Airdata Design System — v1 Onboarding & Component Walkthrough Guide

- **Tài liệu bàn giao & vận hành v1:** Airdata Design System
- **Hạn mốc dự án:** v1 dùng thử: 25/11 | Nghiệm thu & bugfix: 26–27/11 | Bàn giao: 30/11
- **File Figma mục tiêu:** `Airdata DS — 06B.2C Spike Test` (File Key: `MMpjP9AnveDuv43uqRxMsQ`)
- **Nhánh Git:** `anti/v1-states-variants-docs`
- **Plugin tích hợp:** `Airdata · Integrated Master & Screen Runner` (Bundle Build: `20261118.1050-r32-datatable-fix-v1`)

---

## 1. Hướng dẫn Onboarding dành cho Người dùng mới (End-to-End Walkthrough)

Luồng làm việc chuẩn của Airdata Design System được thiết kế theo hành trình khép kín 5 bước:

```
[Page 01: Catalog 42 Families]
         │ (Tra cứu component, nhóm chức năng, spec tổng quan)
         ▼
[Master ComponentSet (0:1 / 4034:84 / 4103:3162)]
         │ (Định nghĩa gốc, bộ biến thể, semantic token bindings)
         ▼
[States & Variants Documentation (DocSections)]
         │ (Tài liệu native trực quan: hướng dẫn sử dụng, mẫu khuyến nghị, ma trận thực tế)
         ▼
[Product Screens (Page 05: 4131:6706)]
         │ (Ráp màn hình nghiệp vụ thực tế 1440px & 1024px với live instances)
         ▼
[React Codebase (packages/design-system/src/components/*)]
         (Triển khai source code đồng bộ 1:1 props, styles và tokens)
```

### Bước 1: Khởi đầu từ Page 01 · Bắt đầu / Hướng dẫn & Catalog (`4085:11742`)
- Mở trang `01 · Bắt đầu / Hướng dẫn & Catalog` trong file Figma.
- Tại đây hiển thị khung **Airdata Component Catalog (42 Functional Families)** được nhóm theo 7 miền chức năng (General, Navigation, Data Entry, Data Display, Feedback, Airline Business, Layout).
- Mỗi Card thể hiện tên component, origin badge, số biến thể và có Hyperlink Figma trực tiếp dẫn về Master ComponentSet.

### Bước 2: Khám phá Master ComponentSet
- Bấm vào link trên Catalog Card để nhảy tới Master ComponentSet.
- Các master set chính:
  - Button: `1:548` (15 variants) tại Page 06 (`0:1`)
  - Input (wired): `4075:2462` (16 variants) tại Page 02 (`4034:84`)
  - Checkbox (wired): `4072:1973` (12 variants) tại Page 02 (`4034:84`)
  - DataTable: `4045:2249` (18 variants) tại Page 02 (`4034:84`)
  - Select: `9:103` (8 variants) tại Page 06 (`0:1`)
  - DatePicker: `4103:5307` (12 variants) tại Page 03 (`4103:3162`)
  - Tabs: `2004:100` (5 variants) tại Page 06 (`0:1`) — *Lưu ý: `2004:95` là ID của một variant cụ thể (`Size=md, Orientation=horizontal, ItemState=default`), master ComponentSet là `2004:100`.*
  - Pagination: `2004:121` (7 variants) tại Page 06 (`0:1`)

### Bước 3: Tra cứu tài liệu States & Variants (DocSections)
- Chuyển sang cột tài liệu chuyên biệt tại $x = 8320$ trên Page 02 (hoặc Page 03).
- Mỗi `DocSection` bao gồm đầy đủ 6 khối chuẩn hóa:
  1. **Header Block:** Tiêu đề, Master ID badge, Origin badge.
  2. **Usage Guide Box:** Hướng dẫn nghiệp vụ hàng không (đặt vé, danh sách bay, công nợ).
  3. **Properties Box:** Danh mục thuộc tính và các giá trị thực tế.
  4. **Missing States Callout:** Ghi chú minh bạch các trạng thái chưa hỗ trợ (Hover, Focus prototype interactions).
  5. **Default Specimen Showcase:** Mẫu khuyến nghị sử dụng mặc định, zoom 100% rõ ràng.
  6. **Variants Matrix Container:** Ma trận toàn bộ các live instances liên kết master, card nền trắng, nhãn xuống dòng, không clipping.

### Bước 4: Kiểm tra màn hình nghiệp vụ thực tế (Page 05 · Product Screens `4131:6706`)
- Mở trang `05 · Product Screens`.
- Xem 4 frames màn hình tiêu chuẩn được ghép hoàn toàn từ các live component instances:
  - Frame `4131:6707`: **Flight Search & Filter** (Desktop 1440px)
  - Frame `4131:7021`: **Booking Detail & Passenger Form** (Desktop 1440px)
  - Frame `4131:7335`: **Flight Search & Filter** (Responsive 1024px)
  - Frame `4131:7675`: **Booking Detail & Passenger Form** (Responsive 1024px)

### Bước 5: Tham chiếu source code React tương ứng
- Mở thư mục `packages/design-system/src/components/*` trong repo để sử dụng trực tiếp trong dự án code.

---

## 2. Bảng theo dõi 8 Families trọng điểm v1

| STT | Family Name | Master Set ID | Target Canvas Page | Variant Count | Trạng thái v1 | Link React Source | Bằng chứng tham chiếu Screen Frame (Page 05: `4131:6706`) |
|:---:|---|:---:|---|:---:|:---:|---|---|
| 1 | **Button** | `1:548` | Page 02 (`4034:84`) | 15 | **Verified** | [Button/index.ts](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Button/index.ts) · [Button.tsx](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Button/Button.tsx) | Có mặt tại cả 4 frames: `4131:6707`, `4131:7021`, `4131:7335`, `4131:7675` (container `Actions / linked Button` nút Primary & Secondary) |
| 2 | **Tabs** | `2004:100` | Page 02 (`4034:84`) | 5 | **Verified** | [Tabs/index.ts](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Tabs/index.ts) · [Tabs.tsx](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Tabs/Tabs.tsx) | *Chưa nhúng trong 4 screens mẫu hiện tại* (màn hình dựng theo layout phẳng không chia tab; master set độc lập) |
| 3 | **Pagination** | `2004:121` | Page 02 (`4034:84`) | 7 | **Verified** | [Pagination/index.ts](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Pagination/index.ts) · [Pagination.tsx](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Pagination/Pagination.tsx) | Có mặt tại cả 4 frames: `4131:6707`, `4131:7021`, `4131:7335`, `4131:7675` (khung `Pagination` tại bottom band của Table) |
| 4 | **Input (wired)** | `4075:2462` | Page 02 (`4034:84`) | 16 | **Verified** | [Input/index.ts](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Input/index.ts) · [Input.tsx](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Input/Input.tsx) | Có mặt tại cả 4 frames: `4131:6707`, `4131:7021`, `4131:7335`, `4131:7675` (khung `Search / wired Input` tìm kiếm vé & thông tin hành khách) |
| 5 | **Checkbox (wired)** | `4072:1973` | Page 02 (`4034:84`) | 12 | **Verified** | [Checkbox/index.ts](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Checkbox/index.ts) · [Checkbox.tsx](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Checkbox/Checkbox.tsx) | *Chưa nhúng trực tiếp trong 4 screens mẫu hiện tại* (các bộ lọc transit/airline trong prototype dùng text compact; master set độc lập) |
| 6 | **DataTable** | `4045:2249` | Page 02 (`4034:84`) | 18 | **Phase 1 Verified** (r32) | [DataTable/index.ts](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/DataTable/index.ts) · [DataTable.tsx](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/DataTable/DataTable.tsx) | Có mặt tại cả 4 frames: `4131:6707`, `4131:7021`, `4131:7335`, `4131:7675` (khung `Results / populated`, `Results / loading`, `Results / empty`) |
| 7 | **Select** | `9:103` | Page 03 (`4103:3162`) | 8 | **Pending Batch 3** | [Select/index.ts](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Select/index.ts) · [Select.tsx](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Select/Select.tsx) | *Chưa nhúng trong 4 screens mẫu hiện tại* (chờ hoàn thiện Batch 3 trên Page 03) |
| 8 | **DatePicker** | `4103:5307` | Page 03 (`4103:3162`) | 12 | **Pending Batch 3** | [DatePicker/index.ts](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/DatePicker/index.ts) · [DatePicker.tsx](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/DatePicker/DatePicker.tsx) | Có mặt tại cả 4 frames: `4131:6707`, `4131:7021`, `4131:7335`, `4131:7675` (khung `Date / v5 DatePicker` chọn ngày bay `06/11/2026`) |

---

## 3. Bản đồ Toạ độ và Vùng Bố cục An toàn Page 02 (Safe Documentation Zone)

| Thành phần | Node ID | Tọa độ ($X, Y$) | Kích thước ($W \times H$) | Ghi chú bố cục |
|---|---|:---:|:---:|---|
| **Thư viện Pilot gốc (Envelope)** | Nhiều nodes | $X \in [0, 7929]$ | Rộng 7,929 px | Khu vực designer/master gốc (bảo toàn 100%) |
| **Khoảng đệm an toàn** | — | $\Delta X = 391\text{ px}$ | — | Tách biệt tuyệt đối giữa thư viện cũ và tài liệu mới |
| **Airdata Docs Header** | `4206:13549` | $(8320, 120)$ | $1280 \times 94$ | Brand green header card |
| **DocSection · Button** | `4176:11126` | $(8320, 294)$ | $1280 \times 1603$ | 15 variants trong ma trận 3 cột × 5 hàng |
| **DocSection · Tabs** | `4183:11283` | $(8320, 1977)$ | $1280 \times 1239$ | 5 variants trong ma trận 2 cột |
| **DocSection · Pagination** | `4183:11340` | $(8320, 3296)$ | $1280 \times 1211$ | 7 variants trong ma trận 3 cột |
| **DocSection · Input (wired)** | `4197:11529` | $(8320, 4587)$ | $1280 \times 1833$ | 16 variants trong ma trận 3 cột |
| **DocSection · Checkbox (wired)** | `4198:11710` | $(8320, 6500)$ | $1280 \times 1377$ | 12 variants trong ma trận 3 cột |
| **DocSection · DataTable** | `4201:11917` | $(8320, 7957)$ | $1280 \times \text{Auto}$ | 18 variants xếp 1 cột rộng 1152px |

---

## 4. Bằng chứng Hình ảnh Thực tế Đã Kiểm tra Trực tiếp

Tất cả các hình ảnh sau đã được tải, đọc trực tiếp bằng công cụ nội bộ và thẩm định chất lượng hình ảnh:

1. [airdata-page02-full-layout-overview-after.png](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/figma/screens/native-validation/airdata-page02-full-layout-overview-after.png): Toàn cảnh Page 02 cho thấy rõ hai phân khu độc lập: bên trái là thư viện pilot gốc, bên phải ($x \ge 8320$) là cột tài liệu liên tục 6 sections, 0 va chạm.
2. [airdata-page02-pilot-checkbox-cleared.png](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/figma/screens/native-validation/airdata-page02-pilot-checkbox-cleared.png): Cụm `Pilot / Checkbox (wired)` gốc không còn bị bất kỳ card tài liệu nào đè lên, nhãn checkbox hiển thị sắc nét.
3. [docsection-layout-zone-header.png](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/figma/screens/native-validation/docsection-layout-zone-header.png): Khung tiêu đề tài liệu nhận diện thương hiệu Airdata (#16610E) tại đầu cột tài liệu.
4. [docsection-button-repositioned.png](file:///c:/Users/ADMIN/Desktop/Design%20System/packages/design-system/figma/screens/native-validation/docsection-button-repositioned.png): Toàn bộ 15 mẫu Button hiển thị trong 3 cột, nhãn Card 7 hiển thị chính xác `Variant=secondary, Size=md`, không clipping.

