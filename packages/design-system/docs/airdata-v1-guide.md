# Airdata Design System — v1 Onboarding & Component Walkthrough Guide

- **Tài liệu bàn giao & vận hành v1:** Airdata Design System
- **Hạn mốc dự án:** v1 dùng thử: 25/11 | Nghiệm thu & bugfix: 26–27/11 | Bàn giao: 30/11
- **File Figma mục tiêu:** `Airdata DS — 06B.2C Spike Test` (File Key: `MMpjP9AnveDuv43uqRxMsQ`)
- **Nhánh Git:** `anti/v1-states-variants-docs`
- **Plugin tích hợp:** `Airdata · Integrated Master & Screen Runner` (Bundle Build: `20261118.1500-r35-page03-final-v1`)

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
- Chuyển sang cột tài liệu chuyên biệt tại $x = 8320$ trên Page 02 và $x = 5760$ trên Page 03.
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

## 2. Bảng theo dõi 8 Families trọng điểm v1 (8/8 Verified)

| STT | Family Name | Master Set ID | Target Canvas Page | Variant Count | DocSection Node ID & Link trực tiếp Figma | Trạng thái v1 | Link React Source |
|:---:|---|:---:|---|:---:|---|:---:|---|
| 1 | **Button** | `1:548` | Page 02 (`4034:84`) | 15 | [`4176:11126`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4176%3A11126) | **15/15 Verified** | [Button/index.ts](../src/components/Button/index.ts) · [Button.tsx](../src/components/Button/Button.tsx) |
| 2 | **Tabs** | `2004:100` | Page 02 (`4034:84`) | 5 | [`4183:11283`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4183%3A11283) | **5/5 Verified** | [Tabs/index.ts](../src/components/Tabs/index.ts) · [Tabs.tsx](../src/components/Tabs/Tabs.tsx) |
| 3 | **Pagination** | `2004:121` | Page 02 (`4034:84`) | 7 | [`4183:11340`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4183%3A11340) | **7/7 Verified** | [Pagination/index.ts](../src/components/Pagination/index.ts) · [Pagination.tsx](../src/components/Pagination/Pagination.tsx) |
| 4 | **Input (wired)** | `4075:2462` | Page 02 (`4034:84`) | 16 | [`4197:11529`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4197%3A11529) | **16/16 Verified** | [Input/index.ts](../src/components/Input/index.ts) · [Input.tsx](../src/components/Input/Input.tsx) |
| 5 | **Checkbox (wired)** | `4072:1973` | Page 02 (`4034:84`) | 12 | [`4198:11710`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4198%3A11710) | **12/12 Verified** | [Checkbox/index.ts](../src/components/Checkbox/index.ts) · [Checkbox.tsx](../src/components/Checkbox/Checkbox.tsx) |
| 6 | **DataTable** | `4045:2249` | Page 02 (`4034:84`) | 18 | [`4201:11917`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4201%3A11917) | **18/18 Verified** | [DataTable/index.ts](../src/components/DataTable/index.ts) · [DataTable.tsx](../src/components/DataTable/DataTable.tsx) |
| 7 | **DatePicker** | `4103:5307` | Page 03 (`4103:3162`) | 12 | [`4213:15259`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4213%3A15259) | **12/12 Verified** | [DatePicker/index.ts](../src/components/DatePicker/index.ts) · [DatePicker.tsx](../src/components/DatePicker/DatePicker.tsx) |
| 8 | **Select** | `9:103` | Page 03 (`4103:3162`) | 8 | [`4218:16504`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4218%3A16504) | **8/8 Verified** | [Select/index.ts](../src/components/Select/index.ts) · [Select.tsx](../src/components/Select/Select.tsx) |

---

## 3. Bản đồ Toạ độ và Vùng Bố cục An toàn (Safe Documentation Zones)

### A. Phân khu Page 02 · Components Core (`4034:84`) — $X = 8320$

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
| **DocSection · DataTable** | `4201:11917` | $(8320, 7957)$ | $1280 \times 7810$ | 18 variants xếp 1 cột rộng 1152px |

### B. Phân khu Page 03 · Components Data & Forms (`4103:3162`) — $X = 5760$

| Thành phần | Node ID | Tọa độ ($X, Y$) | Kích thước ($W \times H$) | Ghi chú bố cục |
|---|---|:---:|:---:|---|
| **Master & Pilot gốc** | Nhiều nodes | $X \in [0, 4800]$ | Rộng 4,800 px | DatePicker master `4103:5307` và các form baseline (bảo toàn 100%) |
| **Khoảng đệm an toàn** | — | $\Delta X = 960\text{ px}$ | — | Tách biệt hoàn toàn, không có bất kỳ va chạm nào |
| **DocSection · DatePicker** | `4213:15259` | $(5760, 120)$ | $1280 \times 4287$ | 12 variants: Rows 1–3 (single 2-col), Row 4 (range closed 3-col), Rows 5–7 (range open dual-calendar full-width 1152px) |
| **DocSection · Select** | `4218:16504` | $(5760, 4487)$ | $1280 \times 1417$ | 8 variants trong ma trận 3 cột × 3 hàng, đệm cách DatePicker đúng 80px |

---

## 4. Audit Liên kết Catalog (Page 01: `4085:11742` ➔ Master & DocSections)

| STT | Family | Thẻ Catalog Card ID | Nút 1: "Mở master" (Target ID) | Trạng thái Nút 1 | Nút 2: "Xem tài liệu" (Target ID) | Trạng thái Nút 2 |
|:---:|---|:---:|:---:|:---:|:---:|:---:|
| 1 | **Button** | `4172:9896` | Master `1:548` (Page 06 `0:1`) | **Đúng đích** (VERIFIED) | DocSection `4176:11126` (Page 02) | Chưa gắn trên card gốc |
| 2 | **Tabs** | `4172:9943` | Master `2004:100` (Page 06 `0:1`) | **Đúng đích** (VERIFIED) | DocSection `4183:11283` (Page 02) | Chưa gắn trên card gốc |
| 3 | **Pagination** | `4172:9960` | Master `2004:121` (Page 06 `0:1`) | **Đúng đích** (VERIFIED) | DocSection `4183:11340` (Page 02) | Chưa gắn trên card gốc |
| 4 | **Input (wired)** | `4172:10069` | Master `4075:2462` (Page 02) | **Đúng đích** (VERIFIED) | DocSection `4197:11529` (Page 02) | Chưa gắn trên card gốc |
| 5 | **Checkbox (wired)** | `4172:10084` | Master `4072:1973` (Page 02) | **Đúng đích** (VERIFIED) | DocSection `4198:11710` (Page 02) | Chưa gắn trên card gốc |
| 6 | **DataTable** | `4172:10303` | Master `4045:2249` (Page 02) | **Đúng đích** (VERIFIED) | DocSection `4201:11917` (Page 02) | Chưa gắn trên card gốc |
| 7 | **Select** | `4172:10144` | Master `9:103` (Page 06 `0:1`) | **Đúng đích** (VERIFIED) | DocSection `4218:16504` (Page 03) | Chưa gắn trên card gốc |
| 8 | **DatePicker** | `4172:10210` | Master `4103:5307` (Page 03) | **Đúng đích** (VERIFIED) | DocSection `4213:15259` (Page 03) | Chưa gắn trên card gốc |

> [!NOTE]
> **Đề xuất giải pháp bổ sung Nút "Xem tài liệu" trên Thẻ Catalog:**
> Thẻ Catalog Card hiện tại mang một hyperlink "Mở master" dẫn trực tiếp về master set. Để gắn thêm nút "Xem tài liệu", giải pháp an toàn nhất là:
> 1. Khi người dùng chủ động mở Page 01 trong Figma Desktop (`currentPage.id === "4085:11742"`).
> 2. Kích hoạt action runner nội bộ `LINK_CATALOG_DOCSECTIONS`. Runner sẽ dùng API `setRangeHyperlink(0, len, { type: 'NODE', value: docSectionId })` để gắn link trực tiếp trên từng card tương ứng mà không phải thực hiện các truy vấn cross-page vốn gây khóa luồng nền trong core Figma C++.

---

## 5. Bằng chứng Hình ảnh Thực tế Đã Kiểm tra Trực tiếp

Tất cả các hình ảnh sau đã được trích xuất bằng native runner scale 1.0 và kiểm định trực tiếp bằng công cụ nội bộ:

1. [airdata-page02-full-layout-overview-after.png](../figma/screens/native-validation/airdata-page02-full-layout-overview-after.png): Toàn cảnh Page 02 cho thấy rõ hai phân khu độc lập: bên trái là thư viện pilot gốc, bên phải ($x \ge 8320$) là cột tài liệu liên tục 6 sections, 0 va chạm.
2. [airdata-page03-full-layout-overview.png](../figma/screens/native-validation/airdata-page03-full-layout-overview.png): Toàn cảnh Page 03 với DatePicker và Select xếp dọc ngay ngắn tại $x=5760$, cách biệt hoàn toàn với vùng component gốc bên trái.
3. [docsection-datepicker-matrix-row-5.png](../figma/screens/native-validation/docsection-datepicker-matrix-row-5.png): Mẫu lịch đôi `Mode=range, State=default, Open=true` sau khi chuyển sang bố cục trọn hàng 1152px: hiển thị trọn vẹn 2 tháng ("Tháng 11 / 2026", "Tháng 12 / 2026") và hai nút Hủy, Áp dụng, 0% tràn viền.
4. [docsection-select-matrix.png](../figma/screens/native-validation/docsection-select-matrix.png): Toàn bộ 8 biến thể Select hiển thị trong ma trận 3 cột, nền trắng bo góc, nhãn rõ ràng, trạng thái Default, Hover, Focus, Disabled, Error chuẩn xác.
5. [docsection-button-repositioned.png](../figma/screens/native-validation/docsection-button-repositioned.png): Toàn bộ 15 mẫu Button hiển thị trong 3 cột, nhãn Card 7 hiển thị chính xác `Variant=secondary, Size=md`, không clipping.

