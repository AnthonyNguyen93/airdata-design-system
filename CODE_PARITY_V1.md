# Airdata Design System — Code Parity Audit & Implementation Gap Analysis v1

- **Document Version:** `1.2.0`
- **Date:** 2026-11-13
- **Git Branch:** `anti/v1-react-screen-demo` (based on `anti/v1-code-parity` at `bddf54b`)
- **Target Figma File:** `MMpjP9AnveDuv43uqRxMsQ` (`Airdata DS — 06B.2C Spike Test`)
- **Package Audited:** `@airdata/design-system` v0.1.0 (`packages/design-system/src/components/`)

---

## 1. Mục đích & Tiêu chí Đối chiếu 3 Tầng Bằng chứng

Tài liệu này đối chiếu thực tế giữa **42 Functional Component Families** đã kiểm tra trên Figma canvas (gồm Baseline, Pilot và Expansion v1) với mã nguồn React hiện tại trong `@airdata/design-system` v0.1.0.

Để đảm bảo tính trung thực kỹ thuật và tránh kết luận vội vàng ("Full 1:1" hay "production-ready") khi chưa có đầy đủ kiểm chứng, trạng thái đối chiếu của từng component được đánh giá minh bạch qua **3 tầng bằng chứng**:

```
+-----------------------------------------------------------------------------------+
| BA TẦNG BẰNG CHỨNG ĐỐI CHIẾU KỸ THUẬT                                             |
+-----------------------------------------------------------------------------------+
| [Tầng 1] Đã có Source & Public Export                                             |
|          Component có thư mục mã nguồn riêng trong src/components/ và được export  |
|          công khai qua packages/design-system/src/index.ts (dist/index.js).        |
+-----------------------------------------------------------------------------------+
| [Tầng 2] Đã đối chiếu API Contract & Token Bindings                               |
|          Đã đối chiếu TypeScript interfaces (.types.ts), props, variants, sizing   |
|          tiers và token roles với spec Figma qua bộ audit tự động nội bộ.          |
+-----------------------------------------------------------------------------------+
| [Tầng 3] Đã xác minh Visual / Behavior                                            |
|          Đã kiểm chứng hiển thị thực tế trên canvas 4 frame màn hình hoặc qua     |
|          kiểm thử runtime tương tác. (Chưa khẳng định hoàn chỉnh nếu chưa có suite  |
|          visual regression tự động cho toàn bộ variant).                          |
+-----------------------------------------------------------------------------------+
```

---

## 2. Phân định Phạm vi Kiến trúc Codebase

Tránh nhầm lẫn giữa mã nguồn thư viện giao diện phục vụ ứng dụng sản phẩm với công cụ tạo canvas hay kiểm thử nội bộ:

```
+-----------------------------------------------------------------------------------+
| PHÂN LOẠI MÃ NGUỒN TRONG REPOSITORY                                               |
+-----------------------------------------------------------------------------------+
| [A] Production Component Code (packages/design-system/src/components/)            |
|     - Export công khai qua src/index.ts và dist/index.js                         |
|     - 23 thư mục component + 27 Seed SVG Icons                                    |
|     - Được định kiểu TypeScript (.types.ts) và CSS Modules/BEM (.css)             |
+-----------------------------------------------------------------------------------+
| [B] Design Tokens Pipeline (packages/design-system/src/tokens/)                   |
|     - 165 Primitives, 12 Theme Roles, 160 Semantic Tokens (2 modes)               |
|     - Biên dịch thành dist/css/tokens.css, dist/ts/tokens.ts, figma-variables.json|
+-----------------------------------------------------------------------------------+
| [C] Canvas Generator & Bridge Tooling (packages/design-system/figma/)             |
|     - figma/expansion/, figma/screens/, figma/integrated-runner/                  |
|     - Script sinh node tự động, daemon bridge server và audit harness             |
|     - KHÔNG export hoặc đóng gói vào runtime của ứng dụng sản phẩm                |
+-----------------------------------------------------------------------------------+
| [D] Verification Scripts & Fixtures (scripts/, qa/, test-examples.tsx)           |
|     - 26 script kiểm thử nội bộ (token parity, package hygiene, handoff links)    |
|     - Fixture render tĩnh phục vụ kiểm tra biên dịch TypeScript                   |
+-----------------------------------------------------------------------------------+
```

---

## 3. Thống kê & Phân loại Parity Tổng thể

Thống kê chính xác được tổng hợp trực tiếp từ từng hàng trong **42 Functional Families**:

| Phân loại Parity | Số lượng | Tỷ lệ | Định nghĩa & Tiêu chuẩn Bằng chứng |
|---|:---:|:---:|---|
| **Tương ứng** | **22** | **52.4%** | Component đã có mã nguồn trong `src/components/`, export công khai, và đã đối chiếu API contract / tokens với spec Figma. *(Mức độ xác minh visual/behavior phụ thuộc vào từng component; đã kiểm chứng hiển thị thực tế trên 4 frame màn hình đối với các core controls và kiểm chứng tương tác trong trình duyệt thực đối với DatePicker).* |
| **Một phần** | **5** | **11.9%** | Chưa có component độc lập chuyên trách; chức năng hiện được hỗ trợ gián tiếp qua prop, type fallback hoặc component tương tự (`Empty`, `InputNumber`, `Notification`, `Segmented`, `Tag`). |
| **Chưa có** | **15** | **35.7%** | Tồn tại trên Figma canvas (Expansion v1), nhưng **hoàn toàn chưa có** mã nguồn trong `packages/design-system/src/components/`. |
| **Chưa đủ bằng chứng** | **0** | **0.0%** | Toàn bộ 42 families đều đã được đối chiếu node ID Figma và rà soát source React. |
| **Tổng cộng** | **42** | **100.0%** | Toàn bộ danh mục functional families đã loại bỏ trùng lặp. |

*(Ghi chú: Trong package React, `Table` và `DataTable` là các export riêng biệt nhưng cùng đại diện cho family `DataTable` trong danh mục 42; `Icon` là primitive nền tảng xuất 27 icons).*

---

## 4. Ma trận Đối chiếu Chi tiết 42 Functional Families

Dưới đây là chi tiết đối chiếu từng family dựa trên mã nguồn thực tế của `packages/design-system/src/components/`:

| # | Family Name | Figma Master & Node ID | React Source File & Public Export | React Props & Capabilities (Source-Audited) | Đối chiếu Evidence (3 Tầng: Source / API-Tokens / Visual) | Phân loại |
|---|---|---|---|---|---|:---:|
| 1 | **Button** | `Button`<br>([`1:548`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-548), 15v) | `src/components/Button/`<br>`export { Button }` | `variant` (`primary`, `secondary`, `subtle`, `ghost`, `danger`), `size` (`sm`, `md`, `lg`), `leadingIcon`, `trailingIcon`, `loading`, `disabled`, `fullWidth` | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu 5 variants, 3 sizes, token bindings.<br>**Visual:** Đã xác minh visual trên 4 frame màn hình (`4131:6706`). | **Tương ứng** |
| 2 | **IconButton** | `IconButton`<br>([`1:624`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-624), 15v) | `src/components/IconButton/`<br>`export { IconButton }` | `variant`, `size`, `icon` (bắt buộc), `loading`, `disabled`, bắt buộc `aria-label` hoặc `aria-labelledby` | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu kích thước nút vuông và ràng buộc accessibility.<br>**Visual:** Chưa chạy suite visual regression riêng. | **Tương ứng** |
| 3 | **Input** | `Pilot / Input (wired)`<br>([`4075:2462`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4075-2462), 16v) | `src/components/Input/`<br>`export { Input }` | `size` (`sm`, `md`, `lg`), `type` (`text`, `email`, `password`, `search`, `tel`, `url`, `number`), `label`, `helperText`, `errorMessage`, `invalid`, `disabled` | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu 3 sizes, trạng thái lỗi. Figma tách `Content=value/placeholder` thành variants, React dùng DOM attrs.<br>**Visual:** Đã xác minh visual trên 4 frame màn hình. | **Tương ứng** |
| 4 | **Textarea** | `Textarea`<br>([`1:694`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-694), 9v) | `src/components/Textarea/`<br>`export { Textarea }` | `size` (`sm`, `md`, `lg`), `resize` (`none`, `vertical`, `both`, `horizontal`), `label`, `helperText`, `errorMessage`, `invalid`, `disabled` | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu 3 sizes, 4 chế độ resize, contract field shell.<br>**Visual:** Chưa chạy suite visual regression riêng. | **Tương ứng** |
| 5 | **Badge** | `Badge`<br>([`1:803`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-803), 36v) | `src/components/Badge/`<br>`export { Badge }` | `variant` (`neutral`, `brand`, `success`, `warning`, `error`, `info`), `appearance` (`subtle`, `solid`, `outline`), `size` (`sm`, `md`), `icon`, `children` | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu đầy đủ $6 \times 3 \times 2 = 36$ tổ hợp props theo `Badge.types.ts`.<br>**Visual:** Đã xác minh visual trên 4 frame màn hình (trong cột DataTable). | **Tương ứng** |
| 6 | **Checkbox** | `Pilot / Checkbox (wired)`<br>([`4072:1973`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4072-1973), 12v) | `src/components/Checkbox/`<br>`export { Checkbox }` | `size` (`sm`, `md`, `lg`), `checked`, `indeterminate`, `disabled`, `invalid`, `label`, `helperText`, `errorMessage` | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu 3 sizes, trạng thái indeterminate. Figma dùng vector marks, React dùng conditional SVG.<br>**Visual:** Đã xác minh visual trên 4 frame màn hình. | **Tương ứng** |
| 7 | **Radio** | `Radio`<br>([`1:889`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-889), 12v) | `src/components/Radio/`<br>`export { Radio }` | `size` (`sm`, `md`, `lg`), `name` (bắt buộc), `value` (bắt buộc), `checked`, `disabled`, `label`, `helperText` | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu 3 sizes, yêu cầu bắt buộc `name`/`value` cho mutually exclusive grouping.<br>**Visual:** Chưa chạy suite visual regression riêng. | **Tương ứng** |
| 8 | **Switch** | `Switch`<br>([`1:938`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-938), 12v) | `src/components/Switch/`<br>`export { Switch }` | `size` (`sm`, `md`, `lg`), `checked`, `disabled`, `invalid`, `label`, `helperText`, `errorMessage` | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu 3 sizes, token màu track và thumb.<br>**Visual:** Chưa chạy suite visual regression riêng. | **Tương ứng** |
| 9 | **Select** | `Select`<br>([`9:103`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=9-103), 8v) | `src/components/Select/`<br>`export { Select }` | `size` (`sm`, `md`, `lg`), `value`, `defaultValue`, `label`, `helperText`, `errorMessage`, `invalid`, `disabled`, children `<option>` / `<optgroup>`. Loại bỏ `multiple` và `readOnly` | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu native HTML select wrapper pattern.<br>**Visual:** Chưa chạy suite visual regression riêng. | **Tương ứng** |
| 10 | **Combobox** | `Combobox`<br>([`9:240`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=9-240), 10v) | `src/components/Combobox/`<br>`export { Combobox }` | `size` (`sm`, `md`, `lg`), `options` (`ComboboxOption[]`), `value`, `defaultValue`, `onValueChange` (loại bỏ `onChange`), `placeholder`, `emptyText`, `disabled`, `invalid` | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu popover autocomplete dropdown, lọc danh sách và phím APG.<br>**Visual:** Chưa chạy suite visual regression riêng. | **Tương ứng** |
| 11 | **Alert** | `Alert`<br>([`9:277`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=9-277), 4v) | `src/components/Alert/`<br>`export { Alert }` | `variant` (`info`, `success`, `warning`, `error`), `title`, `children`, `icon`, `action`, `dismissible`, `onDismiss` | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu 4 status banners. Code dùng `variant="error"` (không phải `danger`), có callback `onDismiss`.<br>**Visual:** Chưa chạy suite visual regression riêng. | **Tương ứng** |
| 12 | **Spinner** | `Spinner`<br>([`9:296`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=9-296), 3v) | `src/components/Spinner/`<br>`export { Spinner }` | `size` (`sm`, `md`, `lg`), `label`, `className` | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu 3 đường kính (16/24/32px) và token animation. Không có prop `labelPlacement`.<br>**Visual:** Chưa chạy suite visual regression riêng. | **Tương ứng** |
| 13 | **Progress** | `Progress`<br>([`9:369`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=9-369), 12v) | `src/components/Progress/`<br>`export { Progress }` | `value`, `max`, `size` (`sm`, `md`, `lg`), `variant` (`brand`, `success`, `warning`, `error`), `label`, `showValue` | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu $4 \times 3 = 12$ tổ hợp variant/size và token track/fill.<br>**Visual:** Chưa chạy suite visual regression riêng. | **Tương ứng** |
| 14 | **Breadcrumb** | `Breadcrumb`<br>([`2004:87`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-87), 6v) | `src/components/Breadcrumb/`<br>`export { Breadcrumb, BreadcrumbItem }` | Compound component: `Breadcrumb` (`separator`, `aria-label`), `BreadcrumbItem` (`href`, `current`, `icon`) | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu semantic HTML `<nav aria-label="Breadcrumb">`.<br>**Visual:** Chưa chạy suite visual regression riêng. | **Tương ứng** |
| 15 | **Tabs** | `Tabs`<br>([`2004:100`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-100), 5v) | `src/components/Tabs/`<br>`export { Tabs, TabsList, TabsTrigger, TabsPanel }` | Compound component: `value`, `defaultValue`, `onValueChange`, `orientation` (`horizontal`, `vertical`), `activationMode`, `size` (`sm`, `md`, `lg`) | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu pattern WAI-ARIA tabs và phím mũi tên.<br>**Visual:** Chưa chạy suite visual regression riêng. | **Tương ứng** |
| 16 | **Pagination** | `Pagination`<br>([`2004:121`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-121), 7v) | `src/components/Pagination/`<br>`export { Pagination, getPaginationItems }` | `page`, `totalPages`, `onPageChange`, `siblingCount`, `boundaryCount`, `disabled`, `aria-label` | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu thuật toán tính toán dải trang `getPaginationItems`.<br>**Visual:** Chưa chạy suite visual regression riêng. | **Tương ứng** |
| 17 | **Tooltip** | `Tooltip`<br>([`2004:138`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-138), 4v) | `src/components/Tooltip/`<br>`export { Tooltip, TooltipTrigger, TooltipContent }` | `Tooltip` (`delay`, `disabled`, `open`, `defaultOpen`, `onOpenChange`), `TooltipContent` (`side`, `align`, `offset`) | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu non-modal floating container và liên kết aria-describedby.<br>**Visual:** Chưa chạy suite visual regression riêng. | **Tương ứng** |
| 18 | **Popover** | `Popover`<br>([`2004:151`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-151), 4v) | `src/components/Popover/`<br>`export { Popover, PopoverTrigger, PopoverContent }` | `Popover` (`open`, `defaultOpen`, `onOpenChange`), `PopoverContent` (`side`, `align`, `offset`, `autoFocus`, outside click dismiss) | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu floating container tương tác phong phú và quản lý focus.<br>**Visual:** Chưa chạy suite visual regression riêng. | **Tương ứng** |
| 19 | **Menu** | `Menu`<br>([`2004:196`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-196), 8v) | `src/components/Menu/`<br>`export { Menu, MenuTrigger, MenuContent, MenuItem, MenuSeparator, MenuLabel }` | `MenuItem` (`disabled`, `destructive`, `icon`, `shortcut`, `onSelect`), `MenuContent` (`side`, `align`, `offset`) | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu dropdown action menu và điều hướng phím.<br>**Visual:** Chưa chạy suite visual regression riêng. | **Tương ứng** |
| 20 | **Dialog** | `Dialog`<br>([`2004:261`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-261), 8v) | `src/components/Dialog/`<br>`export { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose }` | Compound component: `closeOnOutsideClick`, `closeOnEscape`, `initialFocusRef`, bắt buộc accessible title | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu focus trapping, portal container, backdrop dismiss.<br>**Visual:** Chưa chạy suite visual regression riêng. | **Tương ứng** |
| 21 | **DataTable** | `Pilot / DataTable`<br>([`4045:2249`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4045-2249), 18v) | `src/components/DataTable/`<br>`export { DataTable }` và `Table` | `columns`, `data`, `getRowId`, `sorting`, `sortMode`, `selectable`, `loading`, `emptyState`, `size`, `density` (`compact`, `comfortable`), `striped`, `hoverable`, `stickyHeader`, `page`, `pageSize`, `totalItems` | **Source:** Có.<br>**API/Tokens:** Đã đối chiếu cấu trúc module hóa (Cell, Row), density compact/comfortable (0 normal/relaxed).<br>**Visual:** Đã xác minh visual trên 4 frame màn hình (`4131:6706`). | **Tương ứng** |
| 22 | **DatePicker** | `Airdata / DatePicker`<br>([`4103:5307`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4103-5307), 12v) | `src/components/DatePicker/`<br>`export { DatePicker, formatDisplayDate, parseDisplayDate, createLocalDate, isSameDay, isDateInRange }` | `mode` (`single`, `range`), `value`, `onChange`, `minDate`, `maxDate`, `clearable`, `size` (`sm`, `md`, `lg`), `invalid`, `errorMessage`, `helperText`, `disabled`, `readOnly` | **Source:** Có (`src/components/DatePicker/`).<br>**API/Tokens:** Đã đối chiếu spec 12 variants Figma (Single/Range, sizes, error/disabled/focused), local calendar math (tránh UTC day-shift), Segoe UI & design tokens.<br>**Visual/Behavior:** Đã kiểm chứng tương tác trong trình duyệt thực Google Chrome qua CDP (35/35 tests đạt 100%), chụp 4 viewport screenshots thực tế (1440px và 1024px) và popup mở. | **Tương ứng** |
| 23 | **Avatar** | `Avatar`<br>([`4085:9910`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-9910), 6v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có.<br>**Visual:** Figma có 6 variants (Size: small/medium/large/custom, Shape: square/circle, Badge: dot/numeric/none). | **Chưa có** |
| 24 | **Card** | `Card`<br>([`4085:10005`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10005), 6v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có.<br>**Visual:** Figma có 6 variants (Size: small/medium, Bordered, Head, Cover, Actions). | **Chưa có** |
| 25 | **Collapse** | `Collapse`<br>([`4085:10231`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10231), 24v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có.<br>**Visual:** Figma có 24 variants (Item Count: 2–7, Borderless, 4 states). | **Chưa có** |
| 26 | **Descriptions** | `Descriptions`<br>([`4085:10398`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10398), 2v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có.<br>**Visual:** Figma có 2 variants (Layout: horizontal/vertical, Size: small/medium). Thuộc backlog mở rộng luồng chi tiết. | **Chưa có** |
| 27 | **Divider** | `Divider`<br>([`4085:10431`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10431), 6v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có.<br>**Visual:** Figma có 6 variants (Type: horizontal/vertical, Dashed, Title orientation). | **Chưa có** |
| 28 | **Drawer** | `Drawer`<br>([`4085:10460`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10460), 2v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có.<br>**Visual:** Figma có 2 variants (Placement: Right/Left, Top/Bottom). React hiện chỉ có Dialog (center modal). | **Chưa có** |
| 29 | **Empty** | `Empty`<br>([`4085:10475`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10475), 1v) | `src/components/DataTable/`<br>(qua prop `emptyState`) | `emptyState?: React.ReactNode` trong DataTable | **Source:** Chưa có component độc lập `src/components/Empty`.<br>**API/Tokens:** Hỗ trợ gián tiếp qua DataTable.<br>**Visual:** Chưa có visual placeholder component riêng biệt. | **Một phần** |
| 30 | **InputNumber** | `InputNumber`<br>([`4085:10587`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10587), 24v) | `src/components/Input/`<br>(qua `type="number"`) | Hỗ trợ nhập số qua `<Input type="number" />` | **Source:** Chưa có component độc lập `src/components/InputNumber`.<br>**API/Tokens:** Hỗ trợ native HTML type number.<br>**Visual:** Thiếu nút tăng/giảm (+/-), tiền tệ VND và min/max clamp UI. | **Một phần** |
| 31 | **List** | `List`<br>([`4085:10729`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10729), 6v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có.<br>**Visual:** Figma có 6 variants (Size: small/medium/large, Header, Footer, Load More). | **Chưa có** |
| 32 | **Notification** | `Notification`<br>([`4085:10767`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10767), 2v) | `src/components/Alert/`<br>(Proxy qua banner tĩnh) | Render banner ngữ cảnh qua `<Alert />` | **Source:** Chưa có hệ thống toast nổi hay hook `useNotification`.<br>**API/Tokens:** Alert chỉ đáp ứng banner tĩnh gắn trong DOM.<br>**Visual:** Thiếu floating toast stack/animation. | **Một phần** |
| 33 | **Rate** | `Rate`<br>([`4085:10876`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10876), 24v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có.<br>**Visual:** Figma có 24 variants (đánh giá 1–5 sao, half-star, custom icon). | **Chưa có** |
| 34 | **Result** | `Result`<br>([`4085:10956`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10956), 6v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có.<br>**Visual:** Figma có 6 variants (Status: success, error, warning, info, 404, 500). Thuộc backlog mở rộng thông báo kết quả. | **Chưa có** |
| 35 | **Segmented** | `Segmented`<br>([`4085:11074`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11074), 24v) | `src/components/Tabs/`<br>(Tạm dùng Tabs chuyển view) | `<Tabs />` có thể dùng để chuyển chế độ xem | **Source:** Chưa có component độc lập `src/components/Segmented`.<br>**API/Tokens:** Khác biệt lớn về semantics và layout.<br>**Visual:** Thiếu kiểu dáng pill bo tròn nhỏ gọn và animation chỉ báo trượt. | **Một phần** |
| 36 | **Skeleton** | `Skeleton`<br>([`4085:11101`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11101), 1v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có. React chỉ có `Spinner` và placeholder loading của DataTable.<br>**Visual:** Figma có 1 variant card-list skeleton. | **Chưa có** |
| 37 | **Slider** | `Slider`<br>([`4085:11223`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11223), 24v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có.<br>**Visual:** Figma có 24 variants (Range, Marks, Icon, 4 interaction states). | **Chưa có** |
| 38 | **Statistic** | `Statistic`<br>([`4085:11309`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11309), 6v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có.<br>**Visual:** Figma có 6 variants (Trend up/down, Prefix, Suffix, Title, Value). Thuộc backlog mở rộng chỉ số KPI. | **Chưa có** |
| 39 | **Steps** | `Steps`<br>([`4085:11552`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11552), 6v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có.<br>**Visual:** Figma có 6 variants (3–5 items, horizontal/vertical, sm/md). Thuộc backlog mở rộng wizard đặt vé. | **Chưa có** |
| 40 | **Tag** | `Tag`<br>([`4085:11581`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11581), 24v) | `src/components/Badge/`<br>(Tạm dùng Badge hiển thị) | Dùng `<Badge />` hiển thị nhãn trạng thái | **Source:** Chưa có component độc lập `src/components/Tag`.<br>**API/Tokens:** Khác biệt màu sắc (Figma Tag có 6 ramps Ant: `magenta`, `volcano`, `red`, `orange`, `gold`, `lime`, 0 neutral).<br>**Visual:** Thiếu hành vi dismiss/close tag tương tác. | **Một phần** |
| 41 | **Timeline** | `Timeline`<br>([`4085:11680`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11680), 3v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có.<br>**Visual:** Figma có 3 variants (Mode: left, alternate, right). | **Chưa có** |
| 42 | **Upload** | `Upload`<br>([`4085:11741`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11741), 16v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có.<br>**Visual:** Figma có 16 variants (Type: file/picture, Uploaded: false/true, 4 states). | **Chưa có** |

---

## 5. Đối chiếu Thực tế với 4 Frame Màn hình Doanh nghiệp

Bốn frame màn hình thực tế được khởi tạo bằng `compose-screens.ts` trên Page `4131:6706` (gồm 300 instances) tập trung vào giao diện tìm kiếm, lọc theo ngày và bảng dữ liệu chuyên sâu:

### 5.1 Màn hình 1: Quản lý đặt chỗ & vé máy bay (Frames `4131:6707` @ 1440px và `4131:7021` @ 1024px)
Thực tế các components được khởi tạo và liên kết trong frame gồm:

| Thành phần Thực tế trên Frame | Component Master liên kết | Trạng thái Code React | Đánh giá & Tác động |
|---|---|:---:|---|
| **Ô tìm kiếm & mã chuyến bay** | `Pilot / Input (wired)` (`4075:2462`) | **TƯƠNG ỨNG** | Đã có `<Input />` với đầy đủ kích thước, nhãn và helper text. |
| **Bộ lọc ngày khởi hành** | `Airdata / DatePicker` (`4103:5307`) | **TƯƠNG ỨNG** | **ĐÃ GIẢI QUYẾT**: Triển khai `<DatePicker />` trong package React, hỗ trợ chọn ngày qua lịch popup, phím điều hướng và kiểm chứng 35 browser tests. |
| **Nút hành động lọc & xuất vé** | `Button` (`1:548`) | **TƯƠNG ỨNG** | Đã có `<Button variant="primary" />` và `<Button variant="secondary" />`. |
| **Bảng dữ liệu đặt chỗ** | `Pilot / DataTable` (`4045:2249`) | **TƯƠNG ỨNG** | Đã có `<DataTable />` với density comfortable, sắp xếp cột và phân trang. |
| **Hộp chọn dòng dữ liệu** | `Pilot / Checkbox (wired)` (`4072:1973`) | **TƯƠNG ỨNG** | Đã có `<Checkbox />` tích hợp trong selection column. |
| **Huy hiệu trạng thái vé** | `Badge` (`1:803`) | **TƯƠNG ỨNG** | Đã có `<Badge variant="success" />` ("Đã xuất vé"), `<Badge variant="warning" />` ("Chờ xuất vé"). |

*(Lưu ý: Các thành phần như `Descriptions` hiển thị chi tiết vé, `Steps` tiến trình đặt vé hay `Result` màn hình phản hồi không nằm trong cấu trúc của frame hiện tại; các thành phần này thuộc backlog mở rộng luồng).*

### 5.2 Màn hình 2: Quản lý hóa đơn & kế toán (Frames `4131:7335` @ 1440px và `4131:7675` @ 1024px)
Thực tế các components được khởi tạo và liên kết trong frame gồm:

| Thành phần Thực tế trên Frame | Component Master liên kết | Trạng thái Code React | Đánh giá & Tác động |
|---|---|:---:|---|
| **Ô tìm kiếm mã hóa đơn** | `Pilot / Input (wired)` (`4075:2462`) | **TƯƠNG ỨNG** | Đã có `<Input />`. |
| **Bộ lọc kỳ hóa đơn / dải ngày** | `Airdata / DatePicker` (`4103:5307`) | **TƯƠNG ỨNG** | **ĐÃ GIẢI QUYẾT**: Triển khai `<DatePicker />` với đầy đủ chế độ single và date range (`mode="range"`), tích hợp và hoạt động thực tế trên giao diện kế toán. |
| **Nút xác nhận thanh toán & xuất file** | `Button` (`1:548`) | **TƯƠNG ỨNG** | Đã có `<Button variant="primary" />` và `<Button variant="subtle" />`. |
| **Bảng sổ cái hóa đơn** | `Pilot / DataTable` (`4045:2249`) | **TƯƠNG ỨNG** | Đã có `<DataTable />` với density compact, zebra striping và phân trang. |
| **Hộp chọn hóa đơn đối soát** | `Pilot / Checkbox (wired)` (`4072:1973`) | **TƯƠNG ỨNG** | Đã có `<Checkbox />`. |
| **Trạng thái thanh toán** | `Badge` (`1:803`) | **TƯƠNG ỨNG** | Đã có `<Badge variant="success" />` ("Đã thanh toán"), `<Badge variant="error" />` ("Quá hạn"). |

*(Kết luận: 6/6 thành phần cốt lõi trên 2 màn hình doanh nghiệp (`Input`, `DatePicker`, `Button`, `DataTable`, `Checkbox`, `Badge`) đã có mã nguồn React tương ứng và hoạt động trên trình duyệt thực tế, không còn blocker chức năng trực tiếp. Mức độ tương đồng trực quan (visual & layout) đạt tương đương chức năng (functional equivalence), tuy nhiên vẫn tồn tại các khác biệt bố cục và typography tự nhiên giữa môi trường trình duyệt web và Figma canvas được phân tích chi tiết tại Mục 5.3).*

### 5.3 Đối chiếu Trực quan (Visual Comparison) giữa Trình duyệt Web và Figma Canvas

Quá trình kiểm tra đối chiếu trực tiếp giữa các ảnh chụp màn hình trình duyệt thực tế (`demo/screenshots/`) với bản render native Figma (`packages/design-system/figma/screens/native-validation/`) ghi nhận các điểm tương đồng và khác biệt kỹ thuật như sau:

1. **Khung chứa & Thanh điều hướng (Shell & Navigation):**
   - **Figma Canvas:** 4 frame màn hình (`4131:6707`, `4131:7021`, `4131:7335`, `4131:7675`) là các khung tĩnh không có shell điều hướng bên ngoài, nền canvas là `#EEF2F6`.
   - **Trình duyệt Web:** Để phục vụ demo kiểm thử tương tác, giao diện web được bao bọc bởi thanh điều hướng Demo Bar trên cùng (`#1E293B`, chiều cao 48px) hỗ trợ chuyển tab màn hình và chọn kích thước viewport (1440px / 1024px / Fluid) cùng bộ chọn trạng thái dữ liệu (Populated / Loading / Empty). Khung hiển thị chính bên dưới mô phỏng chính xác kích thước và màu nền của frame Figma.

2. **Typography & Font Rendering:**
   - Cả hai môi trường đều áp dụng chuỗi phông chữ hệ thống chuẩn `Segoe UI, -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif`.
   - **Khác biệt Rendering:** Figma sử dụng engine kết xuất vector nội bộ (Skia/HarfBuzz) trên canvas, trong khi Google Chrome trên Windows sử dụng DirectWrite với cơ chế antialiasing subpixel ClearType. Do đó, độ đậm quang học (optical weight) của các ký tự tiếng Việt có dấu (ví dụ: "Quản lý đặt chỗ & vé máy bay", "Đã thanh toán") trên trình duyệt web có độ nét antialiasing tự nhiên của hệ điều hành, trong khi trên Figma canvas các ký tự có độ mịn vector đặc trưng. Kích thước dòng (`line-height`) và kích thước phông (`14px`, `15px`, `24px`) hoàn toàn khớp với token typography.

3. **Bảng Dữ liệu & Căn chỉnh Cột (DataTable Alignment):**
   - **Booking Screen:** Hàng bảng hiển thị độ cao `comfortable` (44px) với padding `10px 16px`. Cột checkbox được căn giữa dọc; cột "Tổng tiền" được định dạng phông monospace và căn lề phải (`align="end"`) khớp chính xác với thiết kế Figma. Badge trạng thái vé có độ bo góc `4px` và màu sắc token tương đồng (`#16610E` cho Đã xuất vé, `#D97706` cho Chờ xuất vé, `#DC2626` cho Đã hủy).
   - **Accounting Screen:** Áp dụng mật độ `density="compact"` (36px row height) đúng đặc thù kế toán. Dữ liệu số tiền âm / còn phải thu được tô màu cảnh báo đỏ `#E11D48` khớp với Figma canvas.
   - **Sắp xếp Số học (Numeric Sorting):** Trên web, các cột tiền tệ (`Tổng tiền`, `Còn phải thu`) được trang bị hàm trích xuất số trị (`sortValue`) giúp sắp xếp chính xác theo giá trị số (ví dụ: `1.280.000 ₫` đứng trước `2.450.000 ₫`), thay vì sắp xếp chuỗi alphabet đơn thuần.

4. **Trạng thái Tương tác của DatePicker:**
   - Trên Figma, DatePicker thể hiện ở trạng thái tĩnh (input trigger hiển thị chuỗi ngày mẫu).
   - Trên trình duyệt web, DatePicker là một combobox tương tác đầy đủ, mở popover lịch 42 cell, hỗ trợ phím mũi tên di chuyển ô ngày, PageUp/PageDown chuyển tháng có xử lý kẹp cuối tháng/năm nhuận (31/01/2024 -> 29/02/2024; 31/01/2025 -> 28/02/2025), phím Escape đóng popup và hoàn trả focus chuẩn WAI-ARIA.

5. **Đáp ứng trên Màn hình 1024px:**
   - Tại viewport 1024px, container co giãn theo flex layout; bộ lọc ngày tự động co chiều rộng từ `260px` xuống `220px` để đảm bảo vừa vặn không tràn ngang, các nút thao tác giữ nguyên độ cao chuẩn `36px` (size `md`).

---

## 6. Kế hoạch Triển khai & Backlog Ưu tiên

### Mức P0 — Đã Hoàn Thành (Screen Blocker Đã Được Giải Quyết)
Thành phần cốt lõi duy nhất từng bị thiếu trên cả 4 frame canvas đã được triển khai hoàn chỉnh và kiểm chứng trên nhánh `anti/v1-react-screen-demo`:

1. **`DatePicker` Component (`Airdata / DatePicker`, `4103:5307`)**:
   - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/DatePicker/`, export công khai tại `@airdata/design-system`.
   - **Khả năng:**
     - Hỗ trợ cả 2 chế độ Single Date và Date Range (`startDate` – `endDate`).
     - Tích hợp lịch chọn ngày 42 cell, điều hướng tháng/năm, jump "Hôm nay", ràng buộc min/max date, và nút xóa ngày (clearable).
     - Định dạng chuẩn dd/MM/yyyy, tính toán lịch thuần local (tránh lệch ngày do chuyển UTC), kiểm chứng chính xác năm nhuận (29 ngày năm 2024 vs 28 ngày năm 2025).
     - Tuân thủ Segoe UI, token màu Airdata (`--ds-theme-brand-primary` `#16610E`), phím điều hướng APG (Enter mở, Escape đóng và trả focus về trigger; Arrow/PageUp/PageDown di chuyển focus ô ngày; Enter/Space trên các nút điều hướng ngoài grid được cô lập chuẩn xác).
   - **Kiểm chứng thực tế:**
     - 5/5 unit & boundary test suites trong `packages/design-system/scripts/verify-datepicker.js`.
     - 81/81 interactive browser tests trong Google Chrome qua CDP (`scripts/verify-demo-browser.js`).
     - 4 ảnh chụp màn hình độ phân giải thực tại 1440px và 1024px: `demo/screenshots/booking-1440.png`, `demo/screenshots/booking-1024.png`, `demo/screenshots/accounting-1440.png`, `demo/screenshots/accounting-1024.png` cùng ảnh popup `demo/screenshots/datepicker-open.png`.
     - Lệnh chạy demo: `npm run demo` (mở tại `http://localhost:3847/demo/`, loopback 127.0.0.1 với containment bảo mật).

---

### Mức P1 — Backlog Mở rộng Luồng Nghiệp vụ (Future Flow Extensions)
Các components thuộc danh mục Expansion v1 nhằm phục vụ các luồng tính năng mở rộng trong các sprint tiếp theo:

2. **`Statistic` Component (`Statistic`, `4085:11309`)**:
   - Phục vụ widget/card tóm tắt chỉ số KPI tài chính (Tổng doanh thu, Số dư, Tỷ lệ tăng trưởng).
   - Tích hợp chỉ số biến động (`trend="up" | "down"`), tiền tệ VND và style `Typography / Expansion / 24 / Regular`.
3. **`Descriptions` Component (`Descriptions`, `4085:10398`)**:
   - Phục vụ ngăn kéo (drawer) hoặc modal hiển thị chi tiết cặp dữ liệu key-value cho thông số chuyến bay, hạng vé và hành khách.
4. **`Steps` Indicator (`Steps`, `4085:11552`)**:
   - Phục vụ wizard tiến trình đặt chỗ đa bước (Tìm kiếm -> Chọn chuyến -> Điền thông tin -> Thanh toán -> Xuất vé).
5. **`Result` Template (`Result`, `4085:10956`)**:
   - Phục vụ trang phản hồi kết quả sau khi thực hiện giao dịch (Xác nhận xuất vé thành công, Lỗi cổng thanh toán).
6. **`Segmented` Control (`Segmented`, `4085:11074`)**:
   - Phục vụ nút gạt pill nhỏ gọn chuyển đổi nhanh phạm vi thời gian (Ngày / Tuần / Tháng / Quý / Năm) thay cho `<Tabs />`.
7. **`InputNumber` Component (`InputNumber`, `4085:10587`)**:
   - Phục vụ nhập giá vé, thuế, chiết khấu và số lượng hành khách với nút tăng/giảm (+/-) và giới hạn min/max.

---

### Mức P2 — General Library Expansion (14 Components)
Hoàn thiện độ phủ cho toàn bộ 14 components đa dụng còn lại trong hệ thống:

8. `Card` (`4085:10005`)
9. `Drawer` (`4085:10460`)
10. `Avatar` (`4085:9910`)
11. `Tag` (`4085:11581`)
12. `Upload` (`4085:11741`)
13. `Divider` (`4085:10431`)
14. `Collapse` (`4085:10231`)
15. `Empty` (`4085:10475`)
16. `Notification` (`4085:10767`)
17. `Skeleton` (`4085:11101`)
18. `Slider` (`4085:11223`)
19. `Timeline` (`4085:11680`)
20. `Rate` (`4085:10876`)
21. `List` (`4085:10729`)

---

## 7. Kết quả Kiểm thử & Giới hạn Kỹ thuật

Tất cả các bộ kiểm thử nội bộ tự động có sẵn trong repo đều đã được thực thi và đạt kết quả kiểm tra nghiêm ngặt:

| Mục tiêu Kiểm thử | Lệnh Thực thi | Kết quả | Chi tiết Bằng chứng |
|---|---|:---:|---|
| **Biên dịch Design Tokens** | `npm run build:tokens` | **PASSED** | 0 tham chiếu vòng. 165 primitives, 160 semantic, 687 component tokens. |
| **Package Hygiene & Contract** | `npm run audit:package` | **PASSED** | Hợp đồng CommonJS-only (`dist/index.js`). Một entrypoint CSS `styles.css`. Không lộ component nội bộ. |
| **Iconography Integrity** | `npm run audit:iconography` | **PASSED** | Đủ 27 seed SVG icons. Lớp accent hàng không chuẩn xác. 0 tên icon tự chế. |
| **Figma Foundations Spec** | `npm run audit:figma` | **PASSED** | 112/112 tests passed. 3 collections (Primitives, Theme, Semantic), 13 foundation text styles, 4 elevations. |
| **Figma Component Mappings** | `npm run audit:figma-components` | **PASSED** | 175/175 tests passed. 23 component mappings cốt lõi, trần variant <= 165. |
| **DatePicker Foundation & Boundary** | `node packages/design-system/scripts/verify-datepicker.js` | **PASSED** | 5/5 test suites. Export công khai, local date purity (0 timezone shift), leap year 2024 vs 2025, range & canonical CSS. |
| **Browser Screen Demo & Interactive Suite** | `node scripts/verify-demo-browser.js` | **PASSED** | 81/81 tests passed trong Google Chrome qua CDP (allowlist security, search, date filter, numeric sorting, selection, loading/empty states, multipage pagination reset/clamp, DatePicker keyboard focus transfer, arrow keys, leap year PageUp/Down clamping, min/max clamping, scoped nav buttons, ARIA grid, Escape focus restore, date range selection, clear functionality, disabled state, maxDate selection blocking, controlled value external sync). Lưu log kiểm chứng tại `qa/browser-verification.txt`. 4 ảnh chụp 1440px và 1024px cho 2 màn hình + datepicker open. |
| **Handoff Documentation Suite** | `npm run audit:handoff` | **PASSED** | 171/171 tests passed. Tất cả liên kết markdown nội bộ đều phân giải chính xác. |

### Giới hạn Kỹ thuật Được Ghi nhận:
1. **Hệ thống Test Nội bộ thay cho Jest/Vitest:** Repository sử dụng các script Node.js kiểm tra tự động chuyên biệt thay vì runner Jest/Vitest. Việc bổ sung unit test runner tiêu chuẩn được ghi nhận vào kế hoạch cải tiến.
2. **Phân phối CommonJS:** Gói phát hành xuất ra CommonJS (`dist/index.js`), chưa cấu hình riêng ES Module (`esm`).
3. **Phân kỳ Phiên bản Figma vs. React:** Figma canvas đã hoàn thành Expansion v1 (42 families) để designer chủ động thiết kế giao diện, trong khi package React duy trì Core Baseline v0.1.0 (23 families) ổn định; quá trình bổ sung code React được thực hiện theo lộ trình ưu tiên (P0 -> P1 -> P2).
