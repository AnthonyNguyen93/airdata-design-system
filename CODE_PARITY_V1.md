# Airdata Design System — Code Parity Audit & Implementation Gap Analysis v1

- **Document Version:** `1.6.0`
- **Date:** 2026-11-14
- **Git Branch:** `anti/v1-flow-feedback-expansion` (based on `anti/v1-input-controls-expansion` at `8f68e45`)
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
| **Tương ứng** | **38** | **90.5%** | Component đã có mã nguồn trong `src/components/`, export công khai, và đã đối chiếu API contract / tokens với spec Figma. *(Đã kiểm chứng hiển thị thực tế trên 4 frame màn hình đối với các core controls, kiểm chứng tương tác trong trình duyệt thực đối với DatePicker, và kiểm chứng hiển thị đa dạng biến thể, responsive container và tương tác trong Library Showcase đối với 16 components: Card, Divider, Empty, Skeleton, Descriptions, Statistic, List, Timeline, Avatar, Tag, Segmented, InputNumber, Collapse, Drawer, Steps, Result).* |
| **Một phần** | **1** | **2.4%** | Chưa có component độc lập chuyên trách; chức năng hiện được hỗ trợ gián tiếp qua prop, type fallback hoặc component tương tự (`Notification`). |
| **Chưa có** | **3** | **7.1%** | Tồn tại trên Figma canvas (Expansion v1), nhưng **hoàn toàn chưa có** mã nguồn trong `packages/design-system/src/components/` (`Rate`, `Slider`, `Upload`). |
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
| 23 | **Avatar** | `Avatar`<br>([`4085:9910`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-9910), 6v) | `src/components/Avatar/`<br>`export { Avatar }` | `size` (`small` 24px, `medium` 32px, `large` 40px, `custom` number/string px), `shape` (`circle`, `square`), `type` (`text`, `icon`, `image`), `src`, `alt`, `initials`, `badge` (`dot`, `numeric`, `none`), `badgeCount`, `overflowCount` (default: 99), `onError` callback | **Source:** Có (`src/components/Avatar/`).<br>**API/Tokens:** Đã đối chiếu 6 variants Figma (`4085:9910`), token nền peach/orange `#FED8BF` và chữ `#FA541C` cho variant text theo native token, bán kính bo góc 50% circle / 2px square, huy hiệu badge dot `#FF4D4F` 6px và numeric badge bo tròn, cơ chế trích xuất chữ cái đầu tiếng Việt (VD: "Nguyễn Văn An" -> "NA"), tự phục hồi fallback khi tải ảnh lỗi và phân biệt ảnh trang trí với trợ năng qua alt/aria-label.<br>**Visual/Behavior:** Đã kiểm chứng trong trình duyệt qua CDP tại Library Showcase (1440px và 1024px), kiểm thử các kích thước, hình dáng, initials tiếng Việt, huy hiệu badge và container hẹp 340px. | **Tương ứng** |
| 24 | **Card** | `Card`<br>([`4085:10005`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10005), 6v) | `src/components/Card/`<br>`export { Card }` | `size` (`small`/`sm`, `medium`/`md`), `bordered`, `hoverable`, `title`, `subtitle`, `extra`, `cover`, `actions`, `headStyle`, `bodyStyle`, `Card.Meta` (`avatar`, `title`, `description`) | **Source:** Có (`src/components/Card/`).<br>**API/Tokens:** Đã đối chiếu 6 variants Figma (Size sm/md, bordered, head, cover, actions), token layout, Segoe UI, token padding (16px/24px) và radius md (8px).<br>**Visual/Behavior:** Đã kiểm chứng tương tác trong trình duyệt thực Google Chrome qua CDP trong Library Showcase (1440px và 1024px), kiểm tra co giãn hẹp 340px, action bar, card with cover và Card.Meta. | **Tương ứng** |
| 25 | **Collapse** | `Collapse`<br>([`4085:10231`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10231), 24v) | `src/components/Collapse/`<br>`export { Collapse, CollapsePanel }` | `items`, `activeKey`, `defaultActiveKey`, `onChange`, `accordion`, `bordered`, `expandIconPosition` (`start`, `end`), `destroyInactivePanel`, compound `Collapse.Panel` (`key`, `label`, `extra`, `disabled`, `children`) | **Source:** Có (`src/components/Collapse/`).<br>**API/Tokens:** Đã đối chiếu 24 variants Figma (`4085:10231`), Item Count 2–7, Borderless false/true. Header dùng semantic HTML `<button>` với `aria-expanded` và `aria-controls` liên kết với panel ID; panel đóng có thuộc tính `hidden` (không nhận focus); hỗ trợ controlled/uncontrolled mode, accordion mode (chỉ mở 1 panel duy nhất), extra actions nằm ngoài toggle button để tránh lồng button trong button; phím Enter/Space mở/đóng panel; disabled state.<br>**Visual/Behavior:** Đã kiểm chứng trong trình duyệt qua CDP tại Library Showcase (1440px và 1024px), kiểm thử toggle click, Enter toggle, external controlled sync, accordion mutual exclusivity, borderless style và container hẹp 340px không tràn. | **Tương ứng** |
| 26 | **Descriptions** | `Descriptions`<br>([`4085:10398`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10398), 2v) | `src/components/Descriptions/`<br>`export { Descriptions, DescriptionsItem }` | `layout` (`horizontal`, `vertical`), `size` (`small`, `medium`), `bordered`, `column`, `colon`, `items`, compound `Descriptions.Item` (`label`, `span`, `children`), `title`, `extra` | **Source:** Có (`src/components/Descriptions/`).<br>**API/Tokens:** Đã đối chiếu 2 variants Figma (`4085:10398`), cấu trúc ngữ nghĩa `<dl>`, `<dt>`, `<dd>`, token viền/nền và bọc chữ an toàn cho tiếng Việt dài.<br>**Visual/Behavior:** Đã kiểm chứng trong trình duyệt qua CDP tại Library Showcase (1440px và 1024px), kiểm chứng hiển thị dạng bảng có viền, dạng dọc không viền, gộp cột span, và container hẹp 340px không tràn. | **Tương ứng** |
| 27 | **Divider** | `Divider`<br>([`4085:10431`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10431), 6v) | `src/components/Divider/`<br>`export { Divider }` | `type` (`horizontal`, `vertical`), `dashed`, `orientation` (`left`, `center`, `right`), `orientationMargin`, `plain`, `children` | **Source:** Có (`src/components/Divider/`).<br>**API/Tokens:** Đã đối chiếu 6 variants Figma (horizontal/vertical, dashed, title orientations left/center/right). Sử dụng semantic `role="separator"` và `aria-orientation`.<br>**Visual/Behavior:** Đã kiểm chứng hiển thị trong trình duyệt qua CDP tại Library Showcase (1440px và 1024px), kiểm chứng nét liền, nét đứt, nhãn tiêu đề 3 hướng và dải breadcrumb phân cách dọc. | **Tương ứng** |
| 28 | **Drawer** | `Drawer`<br>([`4085:10460`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10460), 2v) | `src/components/Drawer/`<br>`export { Drawer }` | `open`, `defaultOpen`, `onClose`, `title`, `placement` (`right`, `left`, `top`, `bottom`), `width`, `height`, `closable`, `mask`, `maskClosable`, `keyboard`, `footer`, `extra`, `onConfirm`, `onCancel`, `confirmText`, `cancelText`, `confirmLoading`, `initialFocusRef`, `triggerRef`, `destroyOnClose` | **Source:** Có (`src/components/Drawer/`).<br>**API/Tokens:** Đã đối chiếu 2 variants cấu trúc Figma (`4085:10460`, `Placement=Right/Left` và `Placement=Top//Bottom`). Việc phân tách 4 hướng trượt cụ thể (`right`, `left`, `top`, `bottom`) là mở rộng tiện ích cấp API React (API convenience), không phải 4 variants độc lập trên Figma canvas. Tái sử dụng cơ chế an toàn `Portal`, `useFocusTrap`, `useEscapeKey`, `useBodyScrollLock` từ `../_internal` (không làm thay đổi API Dialog); tiêu đề ngữ nghĩa `aria-labelledby`, bẫy tiêu điểm (focus trap) khép kín và tự động hoàn trả tiêu điểm về nút kích hoạt ban đầu (`triggerRef` hoặc `document.activeElement` khi không truyền `triggerRef`); phím Escape đóng; đóng khi click mask backdrop; nút đóng có `aria-label="Đóng"`; thanh cuộn nội bộ cho nội dung dài (`max-height`/`overflow-y`); hỗ trợ `prefers-reduced-motion` tự động tắt hiệu ứng trượt; chân trang footer mặc định hoặc tùy biến; dọn dẹp portal/scroll lock khi unmount kể cả lúc đang mở; chặn tương tác nền vật lý qua mask backdrop (`elementFromPoint`), focus trap và scroll lock (không chỉ dựa vào `aria-modal="true"`); hỗ trợ `destroyOnClose={false}` giữ DOM ẩn (`hidden`, `display: none`) bảo toàn state hoặc `destroyOnClose={true}` unmount triệt để reset state.<br>**Visual/Behavior:** Đã kiểm chứng trong trình duyệt qua CDP tại Library Showcase (1440px và 1024px) và chụp ảnh `drawer-open.png` (231.4 KB); kiểm chứng render vào Portal, mask backdrop chặn tương tác nền, Tab/Shift+Tab focus cycling khép kín, click backdrop đóng, placement class, role="dialog", aria-modal="true", scroll lock body overflow="hidden", Escape đóng và khôi phục overflow="", focus restore về nút kích hoạt không cần triggerRef, unmount lúc đang mở giải phóng scroll lock, bảo toàn state khi `destroyOnClose={false}`, unmount/reset khi `destroyOnClose={true}`, placement="left", nút xác nhận chân trang phát callback `onConfirm` và trigger trong container hẹp 340px. | **Tương ứng** |
| 29 | **Empty** | `Empty`<br>([`4085:10475`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10475), 1v) | `src/components/Empty/`<br>`export { Empty }` | `message` (default: `"Chưa có dữ liệu"`), `description`, `image`, `imageStyle`, `extra`, `children` | **Source:** Có component độc lập `src/components/Empty/`.<br>**API/Tokens:** Đã đối chiếu 1 variant Figma (default), chuỗi mặc định `"Chưa có dữ liệu"` theo `Typography / Body / Sm`, vector illustration SVG đồng bộ bảng màu Airdata.<br>**Visual/Behavior:** Đã kiểm chứng trong trình duyệt qua CDP tại Library Showcase (1440px và 1024px) cho cả trạng thái mặc định, tùy biến mô tả/nút hành động và khi lồng ghép bên trong Card. | **Tương ứng** |
| 30 | **InputNumber** | `InputNumber`<br>([`4085:10587`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10587), 24v) | `src/components/InputNumber/`<br>`export { InputNumber }` | `size` (`sm` 24px, `md` 32px, `lg` 40px), `value`, `defaultValue`, `onChange`, `min`, `max`, `step`, `precision`, `prefix`, `suffix`, `addonBefore`, `addonAfter`, `controls`, `disabled`, `readOnly`, `invalid`, `errorMessage`, `helperText` | **Source:** Có (`src/components/InputNumber/`).<br>**API/Tokens:** Đã đối chiếu 24 variants Figma (`4085:10587`), 3 kích thước 24/32/40px, stepper control tăng/giảm (+/-) với hover visibility, thuật toán cộng trừ số thập phân tránh sai số nhị phân (`addStep`), hỗ trợ số 0, số âm, rỗng/null, chuỗi nhập tạm thời ("-", ".", "1."), tự động commit và kẹp min/max khi blur/Enter, định dạng addonBefore/After.<br>**Visual/Behavior:** Đã kiểm chứng trong trình duyệt qua CDP tại Library Showcase (1440px và 1024px), kiểm thử stepper buttons, bàn phím mũi tên Lên/Xuống, nhập số thập phân chính xác, giá trị 0, số âm, blur commit và container hẹp 340px không tràn. | **Tương ứng** |
| 31 | **List** | `List`<br>([`4085:10729`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10729), 6v) | `src/components/List/`<br>`export { List, ListItem, ListItemMeta }` | `size` (`small`, `medium`, `large`), `header`, `footer`, `loadMore`, `bordered`, `split`, `dataSource`, `renderItem`, `emptyText`, compound `List.Item` (`actions`, `extra`), `List.Item.Meta` (`avatar`, `title`, `description`) | **Source:** Có (`src/components/List/`).<br>**API/Tokens:** Đã đối chiếu 6 variants Figma (`4085:10729`), 3 sizes, divider split, semantic `<ul>`/`<li>`, lồng ghép Empty khi không có dữ liệu.<br>**Visual/Behavior:** Đã kiểm chứng trong trình duyệt qua CDP tại Library Showcase (1440px và 1024px), kiểm chứng danh sách 5 chuyến bay có Meta/avatar/actions, nút "Xem thêm" (Load More), trạng thái rỗng và container hẹp 340px. | **Tương ứng** |
| 32 | **Notification** | `Notification`<br>([`4085:10767`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10767), 2v) | `src/components/Alert/`<br>(Proxy qua banner tĩnh) | Render banner ngữ cảnh qua `<Alert />` | **Source:** Chưa có hệ thống toast nổi hay hook `useNotification`.<br>**API/Tokens:** Alert chỉ đáp ứng banner tĩnh gắn trong DOM.<br>**Visual:** Thiếu floating toast stack/animation. | **Một phần** |
| 33 | **Rate** | `Rate`<br>([`4085:10876`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10876), 24v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có.<br>**Visual:** Figma có 24 variants (đánh giá 1–5 sao, half-star, custom icon). | **Chưa có** |
| 34 | **Result** | `Result`<br>([`4085:10956`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10956), 6v) | `src/components/Result/`<br>`export { Result }` | `status` (`success`, `error`, `warning`, `info`, `404`, `403`, `500`), `title`, `subTitle`, `icon`, `extra`, `role`, `children` | **Source:** Có (`src/components/Result/`).<br>**API/Tokens:** Đã đối chiếu 6 variants Figma (`4085:10956`, `Status=error`, `warning`, `success`, `info`). Các mã số HTTP `404`, `403`, `500` là tiện ích mở rộng cấp API React (API convenience), không phải native Figma variants trên canvas. Tiêu đề chính semantic `<h2>` (`ds-result__title`), phụ đề `ds-result__subtitle`, khối nút thao tác hành động (`extra`), khối nội dung chi tiết (`children`); icon kích thước lớn 72px với mã màu token ngữ nghĩa (#16610E cho success, #E11D48 cho error, #D97706 cho warning, #2563EB cho info) hoặc đồ họa số kiểu lớn cho lỗi mã (404/403/500); tuân thủ WAI-ARIA (không tự ý gán `role="alert"` mặc định cho toàn trang Result tĩnh, cho phép truyền `role` khi dùng làm thông báo động).<br>**Visual/Behavior:** Đã kiểm chứng trong trình duyệt qua CDP tại Library Showcase (1440px và 1024px), kiểm thử trạng thái khởi tạo `success`, tiêu đề/phụ đề, khối extra, khối chi tiết, chuyển đổi động sang `error`, sang `warning`, tương tác nút hành động cập nhật state callback, biến thể mã lỗi 404 và co giãn trong container hẹp 340px không tràn. | **Tương ứng** |
| 35 | **Segmented** | `Segmented`<br>([`4085:11074`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11074), 24v) | `src/components/Segmented/`<br>`export { Segmented }` | `options` (`SegmentedOption[]`), `value`, `defaultValue`, `onChange`, `size` (`sm` 26px, `md` 32px, `lg` 40px), `disabled`, `block`, `name`, `aria-label` | **Source:** Có (`src/components/Segmented/`). Component độc lập (không tái sử dụng hay phụ thuộc Tabs).<br>**API/Tokens:** Đã đối chiếu 24 variants Figma (`4085:11074`), 3 kích thước 26/32/40px, semantic `role="radiogroup"` với `role="radio"` và `aria-checked`, điều hướng phím mũi tên chuẩn APG (ArrowLeft/Right/Up/Down, Home, End), controlled/uncontrolled mode, disabled toàn cụm hoặc từng tùy chọn, chỉ kích hoạt callback `onChange` khi giá trị thực sự thay đổi.<br>**Visual/Behavior:** Đã kiểm chứng trong trình duyệt qua CDP tại Library Showcase (1440px và 1024px), kiểm thử kiểu dáng pill bo góc, chế độ block 100%, đồng bộ giá trị, điều hướng bàn phím và container hẹp 340px. | **Tương ứng** |
| 36 | **Skeleton** | `Skeleton`<br>([`4085:11101`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11101), 1v) | `src/components/Skeleton/`<br>`export { Skeleton }` | `loading`, `active`, `avatar`, `title`, `paragraph`, `children`, compound primitives `Skeleton.Button`, `Skeleton.Avatar`, `Skeleton.Input`, `Skeleton.Image`, `Skeleton.Node` | **Source:** Có (`src/components/Skeleton/`).<br>**API/Tokens:** Đã đối chiếu 1 variant Figma (multiline placeholder), token surface subtle `#E2E8F0`, animation pulse 1.6s, hỗ trợ `prefers-reduced-motion` tự động tắt hiệu ứng theo WCAG 2.1 SC 2.3.3, `role="status"` và `aria-busy="true"`.<br>**Visual/Behavior:** Đã kiểm chứng trong trình duyệt qua CDP tại Library Showcase (1440px và 1024px), kiểm chứng avatar tròn, đoạn văn 3 dòng, các khối riêng lẻ và kiểm thử tương tác chuyển đổi trạng thái loading/thực tế khi lồng ghép trong Card. | **Tương ứng** |
| 37 | **Slider** | `Slider`<br>([`4085:11223`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11223), 24v) | **CHƯA CÓ** | Chưa có trong package React. | **Source:** Chưa có.<br>**API/Tokens:** Chưa có.<br>**Visual:** Figma có 24 variants (Range, Marks, Icon, 4 interaction states). | **Chưa có** |
| 38 | **Statistic** | `Statistic`<br>([`4085:11309`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11309), 6v) | `src/components/Statistic/`<br>`export { Statistic }` | `title`, `value` (`number` hoặc `string`), `precision`, `decimalSeparator`, `groupSeparator`, `prefix`, `suffix`, `trend` (`up`, `down`), `trendValue`, `trendLabel`, `extra`, `loading`, `formatter`, `valueStyle` | **Source:** Có (`src/components/Statistic/`).<br>**API/Tokens:** Đã đối chiếu 6 variants Figma (`4085:11309`), Segoe UI 24px (`Typography / Expansion / 24 / Regular`), chỉ số xu hướng (`trend="up"` hoặc `"down"`), token màu xanh thương hiệu `#16610E` / đỏ `#E11D48`, hỗ trợ tiền tố ₫/¥/$, hậu tố VNĐ/%/vé, xử lý chính xác giá trị 0 và số âm.<br>**Visual/Behavior:** Đã kiểm chứng trong trình duyệt qua CDP tại Library Showcase (1440px và 1024px), kiểm thử định dạng tiền tệ, số 0 không bị ẩn, số âm, nút hành động Recharge, skeleton loading và container 340px. | **Tương ứng** |
| 39 | **Steps** | `Steps`<br>([`4085:11552`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11552), 6v) | `src/components/Steps/`<br>`export { Steps, Step }` | `items`, `current`, `status` (`wait`, `process`, `finish`, `error`), `direction` (`horizontal`, `vertical`), `size` (`small`/`sm`, `medium`/`md`), `onChange`, compound `Steps.Step` (`title`, `subTitle`, `description`, `status`, `icon`, `disabled`) | **Source:** Có (`src/components/Steps/`).<br>**API/Tokens:** Đã đối chiếu 6 variants Figma (`4085:11552`), số bước (3–6), hướng hiển thị `horizontal` và `vertical`, kích thước `small` và `medium`, có/không có mô tả `description`. Cấu trúc danh sách có thứ tự ngữ nghĩa `<ol>` và `<li>`; chỉ báo bước hiện tại qua `aria-current="step"`; thông báo trạng thái trợ năng không phụ thuộc màu sắc (WCAG non-color status indication) qua thẻ ẩn cho trình đọc màn hình `(Đã hoàn tất)`, `(Đang xử lý)`, `(Chờ xử lý)`, `(Lỗi)`; trạng thái `error` với icon cảnh báo; đường nối liên kết tiến trình (tail line); chế độ thuần chỉ báo tiến trình (mặc định không có nút giả non-functional) và hỗ trợ tương tác chọn bước khi truyền `onChange`.<br>**Visual/Behavior:** Đã kiểm chứng trong trình duyệt qua CDP tại Library Showcase (1440px và 1024px), kiểm chứng thẻ `<ol>`, class trạng thái finish/process/wait/error, text trạng thái trợ năng, tiến bước qua nút điều khiển, aria-current="step", hướng dọc (`vertical`), kích thước nhỏ (`small`) và hiển thị an toàn trong container hẹp 340px. | **Tương ứng** |
| 40 | **Tag** | `Tag`<br>([`4085:11581`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11581), 24v) | `src/components/Tag/`<br>`export { Tag }` | `color` (`magenta`, `volcano`, `red`, `orange`, `gold`, `lime`), `closable`, `onClose`, `visible`, `icon`, `disabled`, `closeIcon`, `children` | **Source:** Có (`src/components/Tag/`). Component độc lập (giữ nguyên contract của Badge).<br>**API/Tokens:** Đã đối chiếu 24 variants Figma (`4085:11581`), chuẩn xác 6 dải màu native Figma (`magenta`, `volcano`, `red`, `orange`, `gold`, `lime`) với màu nền, viền và chữ chuẩn xác (0 neutral); nút đóng tag với `aria-label="Đóng thẻ"`, phím Enter/Space đóng thẻ, cơ chế chuyển giao focus an toàn khi unmount tránh mất focus ra document.body; trạng thái disabled.<br>**Visual/Behavior:** Đã kiểm chứng trong trình duyệt qua CDP tại Library Showcase (1440px và 1024px), kiểm thử đủ 6 dải màu, tag có icon, tag đóng được bằng click/bàn phím và container hẹp 340px không tràn. | **Tương ứng** |
| 41 | **Timeline** | `Timeline`<br>([`4085:11680`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11680), 3v) | `src/components/Timeline/`<br>`export { Timeline, TimelineItem }` | `mode` (`left`, `right`, `alternate`), `pending`, `pendingDot`, `reverse`, `items`, compound `Timeline.Item` (`color`, `dot`, `status`, `statusText`, `label`, `children`, `position`) | **Source:** Có (`src/components/Timeline/`).<br>**API/Tokens:** Đã đối chiếu 3 variants Figma (`4085:11680`), đường dẫn stem line liên tục tự động ngắt ở node cuối, marker node tròn/icon, 3 chế độ (left, alternate, right), hỗ trợ WCAG non-color status indication qua nhãn văn bản và biểu tượng trạng thái.<br>**Visual/Behavior:** Đã kiểm chứng trong trình duyệt qua CDP tại Library Showcase (1440px và 1024px), kiểm chứng chu trình 4 sự kiện đặt vé theo Figma text properties + pending item, chế độ xen kẽ alternate, chế độ right với nhãn cảnh báo/thất bại và container 340px. | **Tương ứng** |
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
     - 35 tests interactive trong Google Chrome qua CDP.

---

### Mức P0.5 — Đã Hoàn Thành (Foundation Expansion v1: 4 Components)
Bổ sung hoàn chỉnh 4 components đa dụng nền tảng theo thư viện Figma hiện có trên nhánh `anti/v1-foundation-expansion`:

2. **`Card` Component (`Card`, `4085:10005`, 6 variants)**:
   - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/Card/`, export công khai tại `@airdata/design-system`.
   - **Khả năng:** Kích thước `small`/`medium` (padding 16px/24px), viền bao quanh (`bordered`), hiệu ứng hover (`hoverable`), tiêu đề chính/phụ, nút thao tác góc trên (`extra`), ảnh bìa (`cover`), thanh hành động chân card (`actions`), và compound `Card.Meta`.
   - **Kiểm chứng:** Kiểm thử trình duyệt và responsive container 340px tại Library Showcase.

3. **`Divider` Component (`Divider`, `4085:10431`, 6 variants)**:
   - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/Divider/`, export công khai tại `@airdata/design-system`.
   - **Khả năng:** Phân cách ngang (`horizontal`) và dọc (`vertical`), nét liền và nét đứt (`dashed`), nhãn tiêu đề với 3 hướng căn chỉnh (`left`, `center`, `right`), kiểu chữ mỏng (`plain`), tuân thủ semantic `role="separator"` và `aria-orientation`.
   - **Kiểm chứng:** Kiểm thử trình duyệt và chụp ảnh tại Library Showcase.

4. **`Empty` Component (`Empty`, `4085:10475`, 1 variant)**:
   - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/Empty/`, export công khai tại `@airdata/design-system`.
   - **Khả năng:** Minh họa trạng thái trống dữ liệu với chuỗi mặc định Figma `"Chưa có dữ liệu"`, hỗ trợ mô tả chi tiết (`description`), hình ảnh/icon tùy biến (`image`), nút kêu gọi hành động (`extra`), và lồng ghép ngữ cảnh Card.
   - **Kiểm chứng:** Kiểm thử trình duyệt tại Library Showcase cho trạng thái độc lập và lồng ghép trong Card.

5. **`Skeleton` Component (`Skeleton`, `4085:11101`, 1 variant)**:
   - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/Skeleton/`, export công khai tại `@airdata/design-system`.
   - **Khả năng:** Khung xương placeholder với hiệu ứng chuyển động nhấp nháy (`active`), hỗ trợ avatar tròn/vuông, tiêu đề, số dòng đoạn văn tùy biến, compound primitives (`Skeleton.Button`, `Skeleton.Avatar`, `Skeleton.Input`, `Skeleton.Image`, `Skeleton.Node`), tự động tắt chuyển động khi bật `prefers-reduced-motion` và accessibility (`role="status"`, `aria-busy="true"`).
   - **Kiểm chứng:** Kiểm thử trình duyệt tại Library Showcase với nút toggle mô phỏng chuyển đổi giữa Skeleton và dữ liệu thực tế trong Card.

---

### Mức P0.75 — Đã Hoàn Thành (Data Display Expansion v1: 4 Components)
Bổ sung hoàn chỉnh 4 components trình diễn dữ liệu theo thư viện Figma hiện có trên nhánh `anti/v1-data-display-expansion`:

6. **`Descriptions` Component (`Descriptions`, `4085:10398`, 2 variants)**:
   - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/Descriptions/`, export công khai tại `@airdata/design-system`.
   - **Khả năng:** Cấu trúc ngữ nghĩa key/value qua thẻ HTML5 chuẩn (`dl`, `dt`, `dd`), bố cục ngang (`horizontal`) và dọc (`vertical`), kích thước `small` và `medium`, viền bao dạng bảng (`bordered`), căn chia cột linh hoạt (`column={1..4}`), gộp ô (`span`), hiển thị dấu hai chấm (`colon`), nút thao tác góc trên (`extra`), và xử lý văn bản tiếng Việt dài an toàn (word-break/overflow-wrap).
   - **Kiểm chứng:** Kiểm thử trình duyệt tại Library Showcase (1440px và 1024px), kiểm chứng hiển thị dạng bảng có viền, dạng dọc không viền, gộp cột span, và container hẹp 340px không tràn.

7. **`Statistic` Component (`Statistic`, `4085:11309`, 6 variants)**:
   - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/Statistic/`, export công khai tại `@airdata/design-system`.
   - **Khả năng:** Trình diễn chỉ số KPI tài chính với kích thước giá trị 24px Segoe UI (`Typography / Expansion / 24 / Regular`), chỉ số xu hướng (`trend="up" | "down"`), token màu xanh thương hiệu `#16610E` / đỏ `#E11D48`, hỗ trợ tiền tố tiền tệ ₫/¥/$, hậu tố VNĐ/%/vé, xử lý chính xác giá trị 0 và số âm (không bị ẩn hay rỗng), nút hành động (`extra`), và khung skeleton loading.
   - **Kiểm chứng:** Kiểm thử trình duyệt tại Library Showcase (1440px và 1024px), kiểm thử định dạng tiền tệ, số 0 hiển thị rõ ràng, số âm, nút hành động Recharge, skeleton loading và container 340px.

8. **`List` Component (`List`, `4085:10729`, 6 variants)**:
   - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/List/`, export công khai tại `@airdata/design-system`.
   - **Khả năng:** 3 kích thước (`small`, `medium`, `large`), tiêu đề (`header`), chân danh sách (`footer`), nút xem thêm (`loadMore`), đường kẻ ngăn cách giữa các mục (`split`), viền bao (`bordered`), compound `List.Item` với mảng nút thao tác (`actions`) và `extra`, thẻ `List.Item.Meta` (avatar, title, description), cùng trạng thái rỗng tự động lồng ghép `<Empty />`.
   - **Kiểm chứng:** Kiểm thử trình duyệt tại Library Showcase (1440px và 1024px), kiểm chứng danh sách 5 chuyến bay có Meta/avatar/actions, nút "Xem thêm" (Load More), trạng thái rỗng và container hẹp 340px.

9. **`Timeline` Component (`Timeline`, `4085:11680`, 3 variants)**:
   - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/Timeline/`, export công khai tại `@airdata/design-system`.
   - **Khả năng:** Đường trục thời gian liên tục (stem line tail) tự động ngắt ở node cuối cùng, điểm mốc tròn chuẩn hoặc icon tùy biến (`dot`), 3 chế độ bố cục (`left`, `right`, `alternate`), mục chờ tiếp theo (`pending`), đảo ngược thứ tự (`reverse`), và hỗ trợ accessibility truyền tải trạng thái bằng nhãn văn bản + biểu tượng thay vì chỉ dựa vào màu sắc (WCAG non-color status indication).
   - **Kiểm chứng:** Kiểm thử trình duyệt tại Library Showcase (1440px và 1024px), kiểm chứng chu trình 4 sự kiện đặt vé theo Figma text properties + pending item, chế độ xen kẽ alternate, chế độ right với nhãn cảnh báo/thất bại và container 340px.

---

### Mức P0.85 — Đã Hoàn Thành (Input & Controls Expansion v1: 4 Components)
Bổ sung hoàn chỉnh 4 components nhập liệu & điều khiển theo thư viện Figma hiện có trên nhánh `anti/v1-input-controls-expansion`:

10. **`Avatar` Component (`Avatar`, `4085:9910`, 6 variants)**:
    - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/Avatar/`, export công khai tại `@airdata/design-system`.
    - **Khả năng:** Kích thước `small` (24px), `medium` (32px), `large` (40px) và tùy biến `custom` (number/string px); hình dáng tròn (`circle`, 50% radius) và vuông (`square`, 2px radius); kiểu `text` (nền `#FED8BF`, chữ `#FA541C`), `icon`, và `image`; cơ chế trích xuất chữ cái đầu tiếng Việt an toàn (ví dụ: "Nguyễn Văn An" -> "NA"); cơ chế tự phục hồi fallback khi tải ảnh lỗi và hỗ trợ phân biệt ảnh trang trí (`aria-hidden="true"`) với ảnh cần accessible name qua `alt` hoặc `aria-label`; huy hiệu đính kèm dạng chấm (`dot`, 6px `#FF4D4F`) và số (`numeric`, bo tròn tràn góc với giới hạn `overflowCount`).
    - **Kiểm chứng:** Kiểm thử trình duyệt và responsive container 340px tại Library Showcase.

11. **`Tag` Component (`Tag`, `4085:11581`, 24 variants)**:
    - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/Tag/`, export công khai tại `@airdata/design-system`.
    - **Khả năng:** Chuẩn xác 6 dải màu native Figma (`magenta`, `volcano`, `red`, `orange`, `gold`, `lime`) với màu nền, viền và chữ theo token chuẩn (0 neutral); nút đóng tag với `aria-label="Đóng thẻ"`, phím Enter/Space đóng thẻ; cơ chế chuyển giao focus an toàn khi unmount tránh mất focus ra `document.body`; trạng thái `disabled`. Giữ nguyên độc lập không thay đổi hay phụ thuộc Badge.
    - **Kiểm chứng:** Kiểm thử trình duyệt và responsive container 340px tại Library Showcase.

12. **`Segmented` Control (`Segmented`, `4085:11074`, 24 variants)**:
    - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/Segmented/`, export công khai tại `@airdata/design-system`.
    - **Khả năng:** Component độc lập hoàn toàn (không phụ thuộc Tabs); 3 kích thước `sm` (26px), `md` (32px), `lg` (40px); ngữ nghĩa WAI-ARIA chuẩn với `role="radiogroup"` và `role="radio"`, `aria-checked`; điều hướng phím mũi tên APG (ArrowLeft/Right/Up/Down, Home, End); controlled/uncontrolled; vô hiệu hóa toàn bộ cụm hoặc từng tùy chọn; chế độ trải rộng `block`; chỉ kích hoạt callback `onChange` khi giá trị thực sự thay đổi.
    - **Kiểm chứng:** Kiểm thử trình duyệt và responsive container 340px tại Library Showcase.

13. **`InputNumber` Component (`InputNumber`, `4085:10587`, 24 variants)**:
    - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/InputNumber/`, export công khai tại `@airdata/design-system`.
    - **Khả năng:** 3 kích thước `sm` (24px), `md` (32px), `lg` (40px); cụm nút tăng/giảm (+/-) trên stepper control với hiệu ứng hover; thuật toán cộng trừ số thập phân tránh sai số nhị phân IEEE 754 (`addStep`); hỗ trợ đầy đủ số 0, số âm, rỗng/null; cho phép gõ trạng thái tạm thời ("-", ".", "1.", "-.") mà không bị NaN hay ép giá trị sớm; tự động commit và kẹp trong khoảng `[min, max]` khi mất tiêu điểm (blur) hoặc bấm phím Enter; tiền tố/hậu tố (`prefix`, `suffix`) và khối mở rộng (`addonBefore`, `addonAfter`); trạng thái `disabled` và `readOnly` đảm bảo không bao giờ commit hoặc phát callback `onChange` qua blur, Enter, stepper hay phím mũi tên.
    - **Chính sách Precision & Bounds Precedence (Độ ưu tiên an toàn khoảng giá trị):** Bất biến khoảng an toàn `[min, max]` luôn có độ ưu tiên cao nhất (`min <= finalValue <= max`). Khi $k_{min} \le k_{max}$, làm tròn theo bước lưới thập phân $10^{-\text{precision}}$ và kẹp biên an toàn. Khi xảy ra xung đột cấu hình ($k_{min} > k_{max}$, ví dụ $[1.02, 1.08]$ với `precision=1` không thể biểu diễn số nào có 1 chữ số thập phân), bảo toàn biên thực tế ($1.02$ hoặc $1.08$), tuyệt đối không làm tròn ra ngoài khoảng thành $1.0$ hoặc $1.1$.
    - **Kiểm chứng:** Kiểm thử trình duyệt toàn diện với 177 checks CDP và co giãn responsive container 340px tại Library Showcase.

---

### Mức P0.95 — Đã Hoàn Thành (Flow & Feedback Expansion v1: 4 Components)
Bổ sung hoàn chỉnh 4 components luồng tác vụ & phản hồi giao diện theo thư viện Figma hiện có trên nhánh `anti/v1-flow-feedback-expansion`:

14. **`Collapse` Component (`Collapse`, `4085:10231`, 24 variants)**:
    - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/Collapse/`, export công khai tại `@airdata/design-system`.
    - **Khả năng:** Tiêu đề panel sử dụng semantic HTML `<button>` với `aria-expanded` và `aria-controls` liên kết trực tiếp với panel ID; panel đóng có thuộc tính `hidden` (không thể focus nội dung ẩn); hỗ trợ cả controlled và uncontrolled mode, chế độ mở nhiều panel hoặc accordion (chỉ mở duy nhất 1 panel); khu vực hành động phụ (`extra`) được tách ra ngoài nút toggle để tuyệt đối không lồng `<button>` bên trong `<button>`; kích hoạt qua click hoặc phím Enter/Space; trạng thái vô hiệu hóa (`disabled`) từng panel; chế độ không viền (`borderless`).
    - **Kiểm chứng:** Kiểm thử trình duyệt và responsive container 340px tại Library Showcase.

15. **`Drawer` Component (`Drawer`, `4085:10460`, 2 variants)**:
    - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/Drawer/`, export công khai tại `@airdata/design-system`.
    - **Phạm vi Variant Figma vs Tiện ích API React:** Native Figma evidence (`4085:10460`, `ant-Drawer.json`) xác minh 2 variants cấu trúc: `Placement=Right/Left` (side panel 378x900) và `Placement=Top//Bottom` (top/bottom panel 1280x378). Việc cung cấp 4 giá trị trượt cụ thể (`right`, `left`, `top`, `bottom`) là tiện ích mở rộng cấp API React (API convenience), không phải 4 variants độc lập trên Figma canvas.
    - **Khả năng:** Tái sử dụng an toàn `Portal`, `useFocusTrap`, `useEscapeKey`, `useBodyScrollLock` từ `../_internal` (không làm thay đổi API Dialog); tiêu đề trợ năng `aria-labelledby`, bẫy tiêu điểm (focus trap) khép kín và tự động hoàn trả tiêu điểm về nút kích hoạt ban đầu (`triggerRef` hoặc `document.activeElement` khi không truyền `triggerRef`) khi đóng; phím Escape đóng; đóng khi click lớp mặt nạ nền (`mask`); nút đóng có `aria-label="Đóng"`; thanh cuộn dọc nội bộ cho nội dung dài (`max-height` / `overflow-y`); hỗ trợ `prefers-reduced-motion` tự động tắt hiệu ứng trượt; chân trang footer mặc định (Hủy / Xác nhận) hoặc tùy biến; tự động giải phóng portal và scroll lock khi unmount kể cả lúc đang mở.
    - **Chặn Tương tác Nền & Quản lý State (`destroyOnClose`):** Thuộc tính `aria-modal="true"` thuần túy là chỉ báo trợ năng cho screen readers; tương tác nền được vật lý chặn hoàn toàn thông qua lớp mặt nạ `.ds-drawer-mask` toàn màn hình (`z-index: 1000`) đánh chặn mọi click chuột (xác minh qua hit-testing `document.elementFromPoint`), `useFocusTrap` giam tiêu điểm bàn phím Tab/Shift+Tab, và `useBodyScrollLock` khóa cuộn body (`overflow="hidden"`). Chế độ `destroyOnClose={false}` giữ DOM mounted khi đóng nhưng ẩn hoàn toàn (`hidden`, `style display: none`, `aria-hidden="true"`, mask unmount/ẩn), không thể nhận focus hay click chuột, và bảo toàn nguyên vẹn state khi mở lại. Chế độ `destroyOnClose={true}` unmount hoàn toàn khỏi DOM và reset state con khi đóng.
    - **Kiểm chứng:** Kiểm thử trình duyệt tại Library Showcase với 264 checks CDP và chụp ảnh thực tế `drawer-open.png` (231.4 KB).

16. **`Steps` Component (`Steps`, `4085:11552`, 6 variants)**:
    - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/Steps/`, export công khai tại `@airdata/design-system`.
    - **Khả năng:** Cấu trúc danh sách có thứ tự ngữ nghĩa chuẩn HTML5 (`<ol>` và `<li>`) thể hiện đúng bản chất quy trình đa bước; chỉ báo bước đang xử lý với `aria-current="step"`; truyền tải trạng thái trợ năng không chỉ phụ thuộc màu sắc (WCAG non-color status indication) qua thẻ ẩn cho trình đọc màn hình `(Đã hoàn tất)`, `(Đang xử lý)`, `(Chờ xử lý)`, `(Lỗi)`; hỗ trợ trạng thái `error` với icon cảnh báo; đường nối liên kết tiến trình (tail line); hướng hiển thị ngang (`horizontal`) và dọc (`vertical`); kích thước nhỏ (`small`) và vừa (`medium`); mặc định là bộ chỉ báo tiến trình trực quan (không tạo nút bấm giả non-functional), hỗ trợ tương tác chọn bước khi truyền callback `onChange`.
    - **Kiểm chứng:** Kiểm thử trình duyệt và responsive container 340px tại Library Showcase.

17. **`Result` Component (`Result`, `4085:10956`, 6 variants)**:
    - **Hiện trạng:** Đã hoàn thành trong `packages/design-system/src/components/Result/`, export công khai tại `@airdata/design-system`.
    - **Phạm vi Variant Figma vs Tiện ích API React:** Native Figma evidence (`4085:10956`, `ant-Result.json`) chỉ chứa đúng 6 variants: `Status=error`, `warning`, `success`, `info` kết hợp Subtitle (true/false) và Extra (true/false). Các mã trạng thái HTTP như `404`, `403`, `500` là tiện ích mở rộng cấp API React (API convenience), hoàn toàn không phải native Figma variants trên canvas (không tuyên bố là có bằng chứng native Figma cho 403, 404, 500).
    - **Khả năng:** Tiêu đề ngữ nghĩa cấp 2 `<h2>` (`ds-result__title`), phụ đề diễn giải (`ds-result__subtitle`), khu vực hành động mở rộng (`extra`), và khối nội dung chi tiết con (`children`); biểu tượng trạng thái trực quan 72px với màu sắc token đặc trưng (#16610E cho success, #E11D48 cho error, #D97706 cho warning, #2563EB cho info) hoặc khối typography lớn cho mã lỗi; tuân thủ quy tắc WAI-ARIA (không tự ý ép `role="alert"` mặc định cho toàn bộ trang thông báo tĩnh, cho phép truyền `role` khi dùng trong ngữ cảnh cập nhật động).
    - **Kiểm chứng:** Kiểm thử trình duyệt và responsive container 340px tại Library Showcase.

---

### Mức P2 — General Library Expansion (3 Components)
Hoàn thiện độ phủ cho 3 components còn lại trong hệ thống:

18. `Rate` (`4085:10876`)
19. `Slider` (`4085:11223`)
20. `Upload` (`4085:11741`)

*(Ghi chú: `Notification` `4085:10767` hiện vẫn được xếp nhóm "Một phần" do tạm dùng qua proxy tĩnh `<Alert />`).*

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
| **Component Foundation Audits** | `npm run test` (trong `packages/design-system`) | **PASSED** | **171/171 audits passed (100%)**. Đã thẩm định toàn diện 42 components và canonical stylesheet 42 styles + 4 token tiers (gồm 4 components mới Collapse, Drawer, Steps, Result). |
| **Browser Screen Demo & Interactive Suite** | `node scripts/verify-demo-browser.js` | **PASSED** | **264/264 tests passed (100%)** trong Google Chrome qua CDP (allowlist security, search, date filter, numeric sorting, selection, loading/empty states, multipage pagination reset/clamp, DatePicker keyboard focus transfer, arrow keys, leap year PageUp/Down clamping, min/max clamping, scoped nav buttons, ARIA grid, Escape focus restore, date range selection, clear functionality, disabled state, maxDate selection blocking, controlled value external sync; **+31 tests Foundation Expansion v1**: Card, Divider, Empty, Skeleton; **+21 tests Data Display Expansion v1**: Descriptions, Statistic, List, Timeline; **+44 tests Input & Controls Expansion v1**: Avatar, Tag, Segmented, InputNumber; **+87 tests Flow & Feedback Expansion v1**: Collapse (semantic header button, aria-expanded, aria-controls, hidden panel, Enter toggle, external sync, accordion mode, borderless), Drawer (starts unmounted, scroll lock on body, portal render, mask, right placement, role dialog, aria-modal, title, close button aria, modal background interaction blocking qua hit-testing elementFromPoint, Tab và Shift+Tab focus trap cycling, screenshot capture `drawer-open.png`, backdrop mask click close, Escape key close, onClose callback, focus restore to trigger button không cần triggerRef, scroll lock restoration khi unmount lúc đang mở, `destroyOnClose={false}` giữ DOM ẩn và bảo toàn input state, `destroyOnClose={true}` unmount và reset state, left placement, confirm footer button callback onConfirm), Steps (semantic `<ol>`, finish/process/wait/error classes, non-color accessible status text `(Đã hoàn tất)`, `(Đang xử lý)`, `(Chờ xử lý)`, `(Lỗi)`, active `aria-current="step"`, step advance button, vertical direction, small size), Result (semantic `<h2>` title, subtitle, extra actions, details block, dynamic status switch to error, error title update, switch to warning, action button callback, 404 code variant with numerical graphic), và Narrow Container (340px) bounding box overflow check xác nhận 100% không tràn ngang (`scrollWidth <= clientWidth + 1` cho toàn bộ 12 expansion components)). Lưu các ảnh chụp màn hình độ phân giải thực tại `demo/screenshots/` gồm 2 màn hình doanh nghiệp (1440px & 1024px), DatePicker open, Drawer open (`drawer-open.png` 231.4 KB) và 2 ảnh Library Showcase (`library-showcase-1440.png` 911.0 KB, `library-showcase-1024.png` 1128.7 KB). |
| **Handoff Documentation Suite** | `npm run audit:handoff` | **PASSED** | 171/171 tests passed. Tất cả liên kết markdown nội bộ đều phân giải chính xác. |

### Giới hạn Kỹ thuật & Tình trạng Bàn giao Được Ghi nhận:
1. **Trạng thái Duyệt Giao diện Doanh nghiệp:** 4 ảnh so sánh side-by-side giữa kết xuất native Figma và màn hình React thực tế được tạo từ checkpoint `dd88956` (`booking-1440-comparison.png`, `booking-1024-comparison.png`, `accounting-1440-comparison.png`, `accounting-1024-comparison.png`) hiện vẫn đang chờ designer review và nghiệm thu cuối cùng.
2. **Hệ thống Test Nội bộ thay cho Jest/Vitest:** Repository sử dụng các script Node.js kiểm tra tự động chuyên biệt thay vì runner Jest/Vitest. Việc bổ sung unit test runner tiêu chuẩn được ghi nhận vào kế hoạch cải tiến.
3. **Phân phối CommonJS:** Gói phát hành xuất ra CommonJS (`dist/index.js`), chưa cấu hình riêng ES Module (`esm`).
4. **Phân kỳ Phiên bản Figma vs. React:** Figma canvas đã hoàn thành Expansion v1 (42 families) để designer chủ động thiết kế giao diện, trong khi package React đang tiến hành nâng cấp theo từng milestone (P0 -> P0.5 -> P0.75 -> P0.85 -> P0.95 -> P2), hiện đã đạt 38/42 functional families (90.5% Tương ứng).
