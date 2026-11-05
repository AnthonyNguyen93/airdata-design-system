# Airdata Design System — Phase 06B.2C Data Components
## Source-Contract Inventory & Implementation Contract (Bản Chuẩn Hóa Kỹ Thuật Đã Tiếp Thu Review)

> **Document Status:** PROPOSAL & IMPLEMENTATION CONTRACT (CHỜ REVIEW TRƯỚC KHI CODE)  
> **Repository:** `C:\Users\ADMIN\Desktop\Design System`  
> **Baseline Commit:** `c036cc8bc8c98aa05d0ca733fba8fe418fcbe16b` (Merge Phase 06B.2B on `main`)  
> **Phase Branch:** `phase/06b2c-figma-data-components`  
> **Target Scope:** Component sets `Table`, `DataTable`, và `Icon`  
> **Ranh giới thực thi:** Tuyệt đối **CHƯA sửa `build-figma-plugin.js`**, **CHƯA sửa 27 seed masters / 04A / 04B / React source**, **CHƯA merge / publish**, **Khối Icon vẫn OPEN, toàn Phase 06B.2C CHƯA FINAL LOCK**.

---

## 1. Trạng Thái Môi Trường & Git Baseline

| Tiêu chí | Trạng thái thực tế | Bằng chứng kiểm tra |
|---|---|---|
| **Branch hiện tại** | `phase/06b2c-figma-data-components` | `git status`: `On branch phase/06b2c-figma-data-components` |
| **Accepted Baseline** | `c036cc8bc8c98aa05d0ca733fba8fe418fcbe16b` | `git log -1`: Khớp 100% với commit merge Phase 06B.2B |
| **Kiểm tra Remote** | Đã chạy `git fetch --dry-run` an toàn | Xác nhận kết nối remote bình thường; **không suy diễn đồng bộ branch hoặc không conflict chỉ từ lệnh dry-run** |
| **Working Tree** | Hoàn toàn sạch trên mã nguồn production | Chỉ có file proposal và change proposal untracked; zero diff trên tracked files |
| **Bảo vệ an toàn** | Giữ nguyên 27 seed masters, manifests 04A/04B | Giữ nguyên vẹn 2 thẻ manual swap bench trên canvas Figma Desktop làm bằng chứng |

---

## 2. Chuẩn Hóa Source Contract Cho Table & DataTable (Căn Cứ Kỹ Thuật Tuyệt Đối)

### 2.1. Chuẩn Hóa Typography Của Table: Header Cố Định & Body Động Theo Size
* **Căn cứ source code:**
  * [`table.json:L25-L29`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/tokens/components/table.json#L25-L29): `component.table.line-height = {font.lineHeight.normal}` $\rightarrow$ multiplier **`1.5`**.
  * [`Table.css:L70-L80`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Table/Table.css#L70-L80): Header (`.ds-table-head`) có `font-size: var(--ds-component-table-header-font-size)` (**12px**) và `font-weight: var(--ds-component-table-header-font-weight)` (**600 Semibold**). Header **không bị ảnh hưởng bởi class `.ds-table--{size}`**, mà luôn giữ cố định ở mọi Table Size.
  * Line-height của header resolve từ token chung: $12\text{px} \times 1.5 = \mathbf{18\text{px}}$.
  * [`Table.css:L142-L154`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Table/Table.css#L142-L154): Chỉ các ô dữ liệu trong body (`.ds-table-cell`) mới thay đổi font size và line-height theo Table Size:
    * **Table Size `sm`:** Data cell mang font 12px (`var(--ds-primitive-font-size-xs)`) $\rightarrow$ Line-height $12\text{px} \times 1.5 = \mathbf{18\text{px}}$.
    * **Table Size `md`:** Data cell mang font 14px (`var(--ds-primitive-font-size-sm)`) $\rightarrow$ Line-height $14\text{px} \times 1.5 = \mathbf{21\text{px}}$.
    * **Table Size `lg`:** Data cell mang font 16px (`var(--ds-primitive-font-size-md)`) $\rightarrow$ Line-height $16\text{px} \times 1.5 = \mathbf{24\text{px}}$.
* **Quy tắc gán trong Figma:**
  * **Header (mọi kích cỡ):** Nạp `Segoe UI Semibold`, gán `fontSize = 12` (`Font / Size / Xs`), `lineHeight = 18px`, `fontName = { family: "Segoe UI", style: "Semibold" }`.
  * **Data Cell:** Nhận font Regular (400), cỡ chữ 12/14/16px tương ứng với line-height 18/21/24px.

---

### 2.2. Chuẩn Hóa Kích Thước Ô, Min-Height & Căn Lề Sort Indicator
* **Căn cứ source CSS:**
  * [`Table.css:L128-L132`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Table/Table.css#L128-L132): `.ds-table-cell--comfortable`:
    * Horizontal padding: `var(--ds-component-table-cell-padding-comfortable-x)` = `16px`.
    * Vertical padding: `var(--ds-component-table-cell-padding-comfortable-y)` = `12px`.
    * **CSS `min-height`:** **`44px`** (không phải 48px).
  * [`Table.css:L136-L140`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Table/Table.css#L136-L140): `.ds-table-cell--compact`:
    * Horizontal padding: `var(--ds-component-table-cell-padding-compact-x)` = `12px`.
    * Vertical padding: `var(--ds-component-table-cell-padding-compact-y)` = `8px`.
    * **CSS `min-height`:** **`34px`** (không phải 36px).
  * **Chiều cao render thực tế:** Chiều cao ô hiển thị trong trình duyệt là kết quả tổng hòa giữa `min-height`, padding trên/dưới và `line-height` của nội dung chữ (ví dụ: comfortable header $12 + 12 + 18 = 42\text{px} \rightarrow$ nhận `min-height: 44px`; body md $12 + 12 + 21 = 45\text{px} \rightarrow$ vượt `min-height: 44px`). Khi dựng Figma, kích thước cần đối chiếu trực quan với render thực tế trên trình duyệt.
* **Căn lề và khoảng cách Sort Button:**
  * [`Table.css:L94-L98`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Table/Table.css#L94-L98):
    ```css
    .ds-table-head-sort-button {
      display: inline-flex;
      align-items: center;
      gap: var(--ds-primitive-space-6, 6px);
      text-align: inherit;
    }
    ```
    Khoảng cách (gap) giữa chữ và biểu tượng sắp xếp là **`6px`** (`space-6`), không phải 4px.
  * [`TableHead.tsx:L98-L107`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Table/TableHead.tsx#L98-L107): Cấu trúc DOM bên trong nút sắp xếp luôn tuân thủ thứ tự:
    $$\text{<span class="ds-table-head-label">\{children\}</span>} \quad + \quad \text{<span class="ds-table-head-sort-indicator">...</span>}$$
  * **Quy tắc căn lề `align=right` (`ds-table-cell--align-end`):** Text alignment trên thẻ `<th>` chuyển sang `right`. Nút bấm `inline-flex` trôi sang mép phải của ô, nhưng **thứ tự bên trong nút giữ nguyên vẹn: Text label đứng trước, Sort indicator đứng sau**. **Tuyệt đối KHÔNG tự đảo vị trí biểu tượng sang bên trái chữ**.

---

### 2.3. Phân Tách Lớp Nền Row & Lớp Disabled
CSS ([`Table.css:L169-L204`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Table/Table.css#L169-L204)) thiết kế lớp nền (Background fill) và lớp Disabled hoàn toàn độc lập:
* **Lớp Nền Row (Fill độc quyền):**
  * `Default`: Fill `#FFFFFF` (`Semantic / Color / Surface / Default`)
  * `Striped`: Fill `#F8FAFC` (`Semantic / Color / Surface / Subtle`)
  * `Hover`: Fill `#F1F5F9` (`Semantic / Color / Action / Ghost / Hover`)
  * `Selected`: Fill `#E8F5E5` (`Semantic / Color / Surface / Brand Subtle`)
* **Lớp Disabled Styling (Áp dụng đồng thời, không thay thế nền):**
  * Container opacity: `0.5` (`Primitive / Opacity / 50`).
  * Cell text color: `#94A3B8` (`Semantic / Color / Text / Disabled`).
  * Con trỏ: `cursor: not-allowed`.
* **Công thức tạo các tổ hợp thực tế:**
  * **`selected + disabled` row:** Container row fill `#E8F5E5` + Opacity `0.5` + Cell text `#94A3B8` + Checkbox Checked & Disabled.
  * **`striped + disabled` row:** Container row fill `#F8FAFC` + Opacity `0.5` + Cell text `#94A3B8` + Checkbox Unchecked & Disabled.
* **Quy tắc nền Cell:** Mọi ô con `Table / Cell` lồng bên trong hàng bắt buộc phải có **`fills = []` (transparent)** để màu nền của Row hiển thị trọn vẹn, không bị che khuất.

---

### 2.4. Hợp Đồng Dependencies Bằng ID Thực Tế
* **Checkbox Master:** Trong mã nguồn builder Phase 06B.1 ([`build-figma-plugin.js:L3484-L3492`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/scripts/build-figma-plugin.js#L3484-L3492)), master mang `sourceId === 'Checkbox'`.
* **Pagination Atomic Masters:** Trong Phase 06B.2B ([`build-figma-plugin.js:L6809`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/scripts/build-figma-plugin.js#L6809)), set mang `sourceId === 'airdata-pagination-set'`, các variants con mang `airdata-pagination-0` đến `6`.
* **Thanh Phân Trang:** Lấy mẫu chính xác từ thuật toán [`getPaginationItems(1, 10, 1, 1)`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Pagination/Pagination.tsx#L53):
  `prev (disabled)` $\rightarrow$ `1 (current)` $\rightarrow$ `2` $\rightarrow$ `3` $\rightarrow$ `4` $\rightarrow$ `5` $\rightarrow$ `… (ellipsis)` $\rightarrow$ `10` $\rightarrow$ `next (default)`.

---

## 3. Feasibility Spike & Bằng Chứng Thực Nghiệm Figma Desktop

### 3.1. Ranh Giới & Hiện Trạng Thử Nghiệm Spike
* Mọi thử nghiệm được cách ly hoàn toàn trong Section `Airdata Design System / Spike 06B.2C` thuộc thư mục `scratch/figma-spike/`.
* **Lưu ý quan trọng về Spike Table:** Mẫu Table sinh ra trong spike hiện tại là **composite layout frames**, **CHƯA PHẢI là real component set variants**. Do đó, việc sinh mẫu bảng trong spike chỉ chứng minh khả năng tính toán layout Auto Layout, **tuyệt đối KHÔNG được dùng làm bằng chứng kết luận 42 Cell variants hay 10 Row variants đã hoàn thành hoặc đạt nghiệm thu**.
* **Bảo tồn manual benches:** Cả hai thẻ kiểm thử `[MANUAL SWAP BENCH]` (thử nghiệm direct instance) và `[WRAPPER MANUAL SWAP BENCH]` (thử nghiệm wrapper) được bảo lưu nguyên vẹn 100% trên canvas Figma làm bằng chứng visual regression.

---

### 3.2. Bằng Chứng Thực Tế Về Khối Icon & Thất Bại Của 35 Variants Wrapper
* **Thực trạng Variable Bindings trên 27 Seed Masters (06B.1):**
  * Rà soát [`build-figma-plugin.js:L2630-L2680`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/scripts/build-figma-plugin.js#L2630-L2680) cho thấy các seed masters **đã có Variable Bindings** (`Semantic / Color / Text / Primary`, `Brand / Primary`, `Semantic / Color / Feedback / ...`).
  * Tuy nhiên, các vector layers có cấu trúc không đồng nhất (1 layer trên `Home`, 5 layers trên `Airport`, 3 fill circles trên `MoreHorizontal`).
* **Bằng chứng Native Swap thất bại trên Figma Desktop:**
  1. *Direct Swap:* `Home` $\rightarrow$ `Aircraft` (giữ màu) $\rightarrow$ `Airport` (mất màu layers 2–5, vạch/vòng tối) $\rightarrow$ `MoreHorizontal` (stroke áp lên fill layer tạo viền ngoài lõi tối) $\rightarrow$ `Home` (phục hồi).
  2. *Accent Discrepancy:* Trên `Airport`, khi `Accent=false`, layer accent cross-path bị **ẩn hoàn toàn** do liên kết với thuộc tính `visible`, vi phạm hợp đồng React [`createIcon.tsx:L86`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Icon/createIcon.tsx#L86) (vốn yêu cầu giữ geometry và đổi màu về `currentColor`).
  3. *Minimal Wrapper Swap:* Thao tác trên component bọc nested instance với `Tone=error`, `Size=lg (24×24px)`:
     $$\text{Home (error)} \longrightarrow \text{Aircraft} \longrightarrow \text{Airport} \longrightarrow \text{MoreHorizontal} \longrightarrow \text{Home}$$
     Khi swap quay lại `Home`, **cánh cửa bị dính màu đen tối (`#0F172A`)**, không phục hồi được màu đồng nhất ban đầu.
* **Quy kết kỹ thuật:**
  * **HỦY BỎ phương án sinh 35 wrapper variants.**
  * Làm rõ: **35 wrapper variants là một phương án thử nghiệm spike đã thất bại**, **hoàn toàn KHÔNG PHẢI là số lượng biến thể đã khóa trong baseline 04B** (04B quy định các properties `Size`, `Tone`, `Accent`, `Decorative`, `AccessibleTitle`, `Glyph` mà không chốt cứng ma trận 35 wrapper).
  * Khối Icon được tách riêng xử lý theo **Change Proposal độc lập** ([`CHANGE-PROPOSAL-ICON.md`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/figma/CHANGE-PROPOSAL-ICON.md)).
  * **CHƯA duyệt Option C, CHƯA giảm scope Icon**. Bỏ các nhận định chủ quan như “cùng topology giữ màu 100%”, “0 nợ kỹ thuật” hay tuyên bố Selection Colors giải quyết đầy đủ Icon.

---

## 4. Implementation Contract Cuối Cho Table & DataTable (Phần A)

Căn cứ yêu cầu rà soát source contract, dưới đây là hợp đồng triển khai kỹ thuật chi tiết duy nhất cho `Table` và `DataTable`. Việc sửa code builder `build-figma-plugin.js` sẽ **CHỈ được thực hiện sau khi hợp đồng này được review và thông qua**.

```mermaid
flowchart TD
    subgraph Helpers ["Helper Component Sets (Proposed)"]
        CellSet["Table / Cell (42 Variants)\n- 24 Head Cells (Sortable & Direction)\n- 18 Data Cells (3 Sizes x 2 Densities x 3 Aligns)"]
        RowSet["Table / Row (16 Orthogonal Variants)\n- 4 Backgrounds x 2 Disabled x 2 Densities\n(Hỗ trợ độc lập Selected+Disabled & Striped+Disabled)"]
    end

    subgraph Primitives ["Composite Component Sets & Specimen Families"]
        TableSet["Table (Structural Composition — 12 Variants)\n- Size x Density x Striped"]
        DataTableSet["DataTable (Structural Composition — 6 Specimen Families)\n- Family 1: Default Populated Data Table\n- Family 2: Selectable Matrix (Unchecked/Mixed/Checked/Non-selectable)\n- Family 3: Loading Skeleton (5 Rows, 16px Height, Neutral 200)\n- Family 4: Empty State (Text-only, 32px padding-block)\n- Family 5: Compact Density Specimen\n- Family 6: Full Table with Pagination Footer (Fill Width)"]
    end

    CellSet --> TableSet
    RowSet --> TableSet
    TableSet --> DataTableSet
```

---

### 4.1. Bảng Tổng Hợp Triển Khai Toàn Diện (Master Implementation Table)

| Component Set / Specimen Family | Strategy | Số Lượng Variants / Families | Dimensions & Consistent Property Keys | Defaults | Phân Loại Thuộc Tính (Functional vs Specimen vs Docs) | Cơ Chế Property Wiring & Layer Binding Thực Tế |
|---|---|:---:|---|---|---|---|
| **`Table / Cell`** | Variant Component Set | **42 variants** (24 head + 18 data) | `Type`: `head` \| `data`<br>`Size`: `none` \| `sm` \| `md` \| `lg`<br>`Density`: `comfortable` \| `compact`<br>`Align`: `left` \| `center` \| `right`<br>`Sortable`: `false` \| `true` \| `none`<br>`SortDirection`: `none` \| `asc` \| `desc` | `Type=data`<br>`Size=md`<br>`Density=comfortable`<br>`Align=left`<br>`Sortable=none`<br>`SortDirection=none` | **Functional Variant Properties (6 keys)** trên mọi variant tuple.<br>**Functional Component Property:** `LabelText: TEXT` (binds characters). | **Head:** Segoe UI Semibold (12/18), color `#475569`. Nút sort Auto Layout `gap = 6px` (`space-6`), text trước, icon 14×14 sau; khi `Align=right`, nút căn phải nhưng **không đảo thứ tự con**.<br>**Data:** Segoe UI Regular (sm 12/18, md 14/21, lg 16/24), color `#0F172A`.<br>**Tất cả 42 variants có `fills = []` (transparent)**. |
| **`Table / Row`** | Variant Component Set | **16 variants** (Mô hình trực giao khuyến nghị) | `Background`: `default` \| `striped` \| `hover` \| `selected`<br>`Disabled`: `false` \| `true`<br>`Density`: `comfortable` \| `compact` | `Background=default`<br>`Disabled=false`<br>`Density=comfortable` | **Functional Variant Properties (3 keys)**.<br>*Ghi chú:* Figma `BOOLEAN` property không thể đổi màu fill hoặc opacity; do đó `Disabled` bắt buộc phải là Variant Dimension để điều khiển `opacity = 0.5`. | **Background Fills:** default (`#FFFFFF`), striped (`#F8FAFC`), hover (`#F1F5F9`), selected (`#E8F5E5`).<br>**Disabled Wiring:** Các variants có `Disabled=true` mang trực tiếp thuộc tính `opacity = 0.5` trên frame.<br>**Border Divider:** Stroke bottom 1px `#E2E8F0`.<br>**Padding/Min-Height:** comf (44px), comp (34px). |
| **`Table`** | Structural Composition | **12 variants** | `Size`: `sm` \| `md` \| `lg`<br>`Density`: `comfortable` \| `compact`<br>`Striped`: `false` \| `true` | `Size=md`<br>`Density=comfortable`<br>`Striped=false` | **Functional Variant Properties (3 keys)**.<br>**Functional Component Property:** `StickyHeader: BOOLEAN` (layer visible).<br>**Documentation-Only:** `Hoverable`, `TableAnatomy`. | Khung container Auto Layout dọc, chứa Header row và 4 body rows lồng instances của `Table / Row` và `Table / Cell`.<br>Khi `Striped=true`, các body rows chẵn nhận instance `Background=striped`. |
| **`DataTable`** | Structural Composition | **6 Specimen Families** | Mô hình hóa dưới dạng 6 Feature Specimen Families chuẩn mực (không tạo Cartesian matrix bùng nổ) | Family 1 (Default Populated) | **Functional Component Properties:**<br>`HasPagination: BOOLEAN` (visible)<br>`Selectable: BOOLEAN` (visible)<br>`Loading: BOOLEAN` (switch rows)<br>`Empty: BOOLEAN` (switch rows)<br>**Documentation-Only:** `SortMode`, `PaginationProps`, `isRowSelectable`. | Container Auto Layout dọc `width: 100%`, chứa Table container + Header + Body (dữ liệu thật / skeleton / empty) + Pagination wrapper (`layoutAlign: STRETCH`).<br>Cột chọn lựa 48px lồng master `Checkbox` (sm). |

---

### 4.2. Danh Sách Chi Tiết Variant Tuples Cho Từng Component Set

#### A. Helper Set `Table / Cell` (42 Tuples Khớp 100% 6 Keys)
Xử lý nhất quán các chiều không áp dụng bằng giá trị `none`:
* Đối với `Type=head`: `Size` luôn là `none` (Header cố định 12/600/18); khi `Sortable=false`, `SortDirection` luôn là `none`.
* Đối với `Type=data`: `Sortable` và `SortDirection` luôn là `none`.

```
--- 24 Head Cell Tuples ---
1.  Type=head, Size=none, Density=comfortable, Align=left,   Sortable=false, SortDirection=none
2.  Type=head, Size=none, Density=comfortable, Align=center, Sortable=false, SortDirection=none
3.  Type=head, Size=none, Density=comfortable, Align=right,  Sortable=false, SortDirection=none
4.  Type=head, Size=none, Density=compact,     Align=left,   Sortable=false, SortDirection=none
5.  Type=head, Size=none, Density=compact,     Align=center, Sortable=false, SortDirection=none
6.  Type=head, Size=none, Density=compact,     Align=right,  Sortable=false, SortDirection=none
7.  Type=head, Size=none, Density=comfortable, Align=left,   Sortable=true,  SortDirection=none
8.  Type=head, Size=none, Density=comfortable, Align=left,   Sortable=true,  SortDirection=asc
9.  Type=head, Size=none, Density=comfortable, Align=left,   Sortable=true,  SortDirection=desc
10. Type=head, Size=none, Density=comfortable, Align=center, Sortable=true,  SortDirection=none
11. Type=head, Size=none, Density=comfortable, Align=center, Sortable=true,  SortDirection=asc
12. Type=head, Size=none, Density=comfortable, Align=center, Sortable=true,  SortDirection=desc
13. Type=head, Size=none, Density=comfortable, Align=right,  Sortable=true,  SortDirection=none
14. Type=head, Size=none, Density=comfortable, Align=right,  Sortable=true,  SortDirection=asc
15. Type=head, Size=none, Density=comfortable, Align=right,  Sortable=true,  SortDirection=desc
16. Type=head, Size=none, Density=compact,     Align=left,   Sortable=true,  SortDirection=none
17. Type=head, Size=none, Density=compact,     Align=left,   Sortable=true,  SortDirection=asc
18. Type=head, Size=none, Density=compact,     Align=left,   Sortable=true,  SortDirection=desc
19. Type=head, Size=none, Density=compact,     Align=center, Sortable=true,  SortDirection=none
20. Type=head, Size=none, Density=compact,     Align=center, Sortable=true,  SortDirection=asc
21. Type=head, Size=none, Density=compact,     Align=center, Sortable=true,  SortDirection=desc
22. Type=head, Size=none, Density=compact,     Align=right,  Sortable=true,  SortDirection=none
23. Type=head, Size=none, Density=compact,     Align=right,  Sortable=true,  SortDirection=asc
24. Type=head, Size=none, Density=compact,     Align=right,  Sortable=true,  SortDirection=desc

--- 18 Data Cell Tuples ---
25. Type=data, Size=sm,   Density=comfortable, Align=left,   Sortable=none,  SortDirection=none
26. Type=data, Size=sm,   Density=comfortable, Align=center, Sortable=none,  SortDirection=none
27. Type=data, Size=sm,   Density=comfortable, Align=right,  Sortable=none,  SortDirection=none
28. Type=data, Size=sm,   Density=compact,     Align=left,   Sortable=none,  SortDirection=none
29. Type=data, Size=sm,   Density=compact,     Align=center, Sortable=none,  SortDirection=none
30. Type=data, Size=sm,   Density=compact,     Align=right,  Sortable=none,  SortDirection=none
31. Type=data, Size=md,   Density=comfortable, Align=left,   Sortable=none,  SortDirection=none
32. Type=data, Size=md,   Density=comfortable, Align=center, Sortable=none,  SortDirection=none
33. Type=data, Size=md,   Density=comfortable, Align=right,  Sortable=none,  SortDirection=none
34. Type=data, Size=md,   Density=compact,     Align=left,   Sortable=none,  SortDirection=none
35. Type=data, Size=md,   Density=compact,     Align=center, Sortable=none,  SortDirection=none
36. Type=data, Size=md,   Density=compact,     Align=right,  Sortable=none,  SortDirection=none
37. Type=data, Size=lg,   Density=comfortable, Align=left,   Sortable=none,  SortDirection=none
38. Type=data, Size=lg,   Density=comfortable, Align=center, Sortable=none,  SortDirection=none
39. Type=data, Size=lg,   Density=comfortable, Align=right,  Sortable=none,  SortDirection=none
40. Type=data, Size=lg,   Density=compact,     Align=left,   Sortable=none,  SortDirection=none
41. Type=data, Size=lg,   Density=compact,     Align=center, Sortable=none,  SortDirection=none
42. Type=data, Size=lg,   Density=compact,     Align=right,  Sortable=none,  SortDirection=none
```

---

#### B. Helper Set `Table / Row`: Cơ Chế Hoạt Động Của Selected+Disabled & Striped+Disabled
* **Ràng buộc kiến trúc Figma:** Trong Figma, Component Property kiểu `BOOLEAN` **chỉ có thể gán cho thuộc tính `visible` của layer**. Nó **hoàn toàn không thể thay đổi màu nền (fills) hay độ mờ (opacity) của frame**. Nếu định nghĩa `Disabled` là một boolean component property thông thường, Figma không có cơ chế nào để tự động đổi opacity thành 0.5 khi bật thuộc tính này.
* **Giải pháp trực giao chuẩn xác (16 Variants):** Định nghĩa `Background` và `Disabled` là hai **Variant Dimensions độc lập**. Khi designer chọn `Background=selected` và `Disabled=true`, Figma chuyển thẳng sang variant frame có sẵn nền `#E8F5E5` và `opacity = 0.5`.
* **Danh sách 16 Variant Tuples của `Table / Row`:**
  1. `Background=default,  Disabled=false, Density=comfortable` (Fill `#FFFFFF`, opacity 1.0)
  2. `Background=default,  Disabled=true,  Density=comfortable` (Fill `#FFFFFF`, opacity 0.5)
  3. `Background=striped,  Disabled=false, Density=comfortable` (Fill `#F8FAFC`, opacity 1.0)
  4. `Background=striped,  Disabled=true,  Density=comfortable` (Fill `#F8FAFC`, opacity 0.5) $\rightarrow$ **Hàng Striped + Disabled**
  5. `Background=hover,    Disabled=false, Density=comfortable` (Fill `#F1F5F9`, opacity 1.0)
  6. `Background=hover,    Disabled=true,  Density=comfortable` (Fill `#FFFFFF`, opacity 0.5 — CSS không kích hoạt hover khi disabled)
  7. `Background=selected, Disabled=false, Density=comfortable` (Fill `#E8F5E5`, opacity 1.0)
  8. `Background=selected, Disabled=true,  Density=comfortable` (Fill `#E8F5E5`, opacity 0.5) $\rightarrow$ **Hàng Selected + Disabled**
  9. `Background=default,  Disabled=false, Density=compact`     (Fill `#FFFFFF`, opacity 1.0)
  10. `Background=default,  Disabled=true,  Density=compact`     (Fill `#FFFFFF`, opacity 0.5)
  11. `Background=striped,  Disabled=false, Density=compact`     (Fill `#F8FAFC`, opacity 1.0)
  12. `Background=striped,  Disabled=true,  Density=compact`     (Fill `#F8FAFC`, opacity 0.5) $\rightarrow$ **Hàng Striped + Disabled (Compact)**
  13. `Background=hover,    Disabled=false, Density=compact`     (Fill `#F1F5F9`, opacity 1.0)
  14. `Background=hover,    Disabled=true,  Density=compact`     (Fill `#FFFFFF`, opacity 0.5)
  15. `Background=selected, Disabled=false, Density=compact`     (Fill `#E8F5E5`, opacity 1.0)
  16. `Background=selected, Disabled=true,  Density=compact`     (Fill `#E8F5E5`, opacity 0.5) $\rightarrow$ **Hàng Selected + Disabled (Compact)**
* *(Phương án thay thế 10 variants: `State (default, striped, hover, selected, disabled)` $\times$ `Density (comfortable, compact)`. Ở phương án 10 variants, `selected+disabled` và `striped+disabled` không thể chọn qua 1 click variant switch mà phải lắp ghép thủ công hoặc biểu diễn qua composite specimens. Chúng em khuyến nghị mô hình 16 variants trực giao ở trên để đạt độ chuẩn xác 100%).*

---

#### C. Component Set `Table` (12 Canonical Variants)
Gồm 12 composite variants đại diện cho ma trận Size $\times$ Density $\times$ Striped:
1. `Size=sm, Density=comfortable, Striped=false`
2. `Size=sm, Density=comfortable, Striped=true`
3. `Size=sm, Density=compact,     Striped=false`
4. `Size=sm, Density=compact,     Striped=true`
5. `Size=md, Density=comfortable, Striped=false`
6. `Size=md, Density=comfortable, Striped=true`
7. `Size=md, Density=compact,     Striped=false`
8. `Size=md, Density=compact,     Striped=true`
9. `Size=lg, Density=comfortable, Striped=false`
10. `Size=lg, Density=comfortable, Striped=true`
11. `Size=lg, Density=compact,     Striped=false`
12. `Size=lg, Density=compact,     Striped=true`

---

### 4.3. Đặc Tả Chi Tiết 6 Specimen Families Của `DataTable`

`DataTable` không tạo Cartesian variant matrix mà mô hình hóa thành **6 Feature Specimen Families** chuẩn mực theo đúng CSS và React source:

#### 1. Specimen Family 1: Default Data Table (Populated State)
* Container bảng kích thước Size `md`, Density `comfortable`.
* Header gồm 3 cột dữ liệu căn trái với tiêu đề, hỗ trợ sort buttons (`gap = 6px`).
* Body gồm 4 dòng dữ liệu mẫu hiển thị đầy đủ, transparent cells, viền đáy 1px `#E2E8F0`.

#### 2. Specimen Family 2: Selectable Data Table (Row Selection Matrix)
* Cột chọn lựa có chiều rộng cố định **`48px`** (`min-width: 48px; max-width: 48px; text-align: center;`), lồng master `Checkbox` (sm).
* **Header Checkbox thể hiện trạng thái Indeterminate / Mixed** (chọn một phần số dòng).
* **Ma trận 4 dòng minh họa quy tắc độc lập giữa Selected và Disabled:**
  * Dòng 1 (Selected có thể chọn): Nền `#E8F5E5`, Checkbox `Checked=true, Disabled=false`.
  * Dòng 2 (Unselected có thể chọn): Nền `#FFFFFF`, Checkbox `Checked=false, Disabled=false`.
  * Dòng 3 (Selected nhưng Non-selectable — `isRowSelectable === false`): Nền `#E8F5E5`, `opacity = 0.5`, chữ xám `#94A3B8`, Checkbox **`Checked=true, Disabled=true`** (tuân thủ nguyên tắc: *Checked vẫn theo `selectedRowIds`, không ép về false khi disabled*).
  * Dòng 4 (Unselected và Non-selectable): Nền `#FFFFFF`, `opacity = 0.5`, chữ xám `#94A3B8`, Checkbox `Checked=false, Disabled=true`.

#### 3. Specimen Family 3: Loading Skeleton State (`loading={true}`)
* Renders đúng **5 hàng skeleton** (`loadingRows = 5`, mặc định theo source nhưng configurable).
* **Đặc tả hình học & màu sắc skeleton:**
  * Chiều cao thanh skeleton: **`16px`** (`height: 16px;`).
  * Màu nền skeleton: Token `component.data-table.loading.skeleton-bg` $\rightarrow$ **Neutral 200 (`#E2E8F0`)**.
  * Bo góc thanh skeleton: Token `component.data-table.loading.skeleton-radius` $\rightarrow$ `theme.radius.sm` (**`4px`**).
  * Chiều rộng thanh skeleton theo cột ([`DataTable.css:L50-L60`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/DataTable/DataTable.css#L50-L60)):
    * Cột dữ liệu đầu tiên (`--full`): **`90%`**.
    * Các cột dữ liệu thông thường: **`75%`**.
    * Cột dữ liệu cuối cùng (`--short`): **`45%`**.
  * Checkbox skeleton trong cột chọn lựa: Hình vuông **`16 × 16px`**, bo góc `theme.radius.xs` (**`2px`**), căn giữa.

#### 4. Specimen Family 4: Empty State Specimen (`empty={true}`)
* Một hàng đơn duy nhất mở rộng toàn bộ chiều rộng bảng (`colSpan = totalColumnCount`).
* **Nội dung mặc định: Chỉ có văn bản thuần túy (Text-only):** `"No data available."` (Không có icon bắt buộc, loại bỏ hoàn toàn con số tối thiểu 160px do suy diễn).
* **Đặc tả hình học & typography:**
  * Padding: `padding-block: var(--ds-component-data-table-empty-padding-y, 32px)` (trên 32px, dưới 32px).
  * Typography: `Typography / Body / Sm` (14px, line-height 21px), màu `Semantic / Color / Text / Secondary` (`#475569`).
  * Chiều cao khối hiển thị tự nhiên từ source: $32\text{px} + 32\text{px} + 21\text{px} = \mathbf{85\text{px}}$.
  * *(Custom `emptyState` là ReactNode do consumer tự cung cấp khi tích hợp mã nguồn)*.

#### 5. Specimen Family 5: Compact Density Specimen
* Thể hiện bảng với mật độ nén: padding ngang 12px, padding dọc 8px, `min-height = 34px`.

#### 6. Specimen Family 6: Full Data Table with Pagination Footer
* Container bảng có thanh phân trang nằm ở chân bảng.
* **Quy tắc chiều rộng Pagination Wrapper:** Thanh footer **chiếm trọn chiều rộng của bảng** (`width: 100%`, auto layout `layoutAlign: STRETCH`). **1212px không phải là hợp đồng source** (chỉ là bề rộng layout của mẫu spike trước đó).
* Padding: `padding-block: 12px; padding-inline: 16px; border-top: 1px solid #E2E8F0; border-radius: 0 0 8px 8px; justify-content: flex-end;`.
* Chứa đủ **9 nút atomic** kết nối với master `airdata-pagination-set` theo đúng giải thuật `getPaginationItems(1, 10, 1, 1)`:
  $$\text{prev (disabled)} \rightarrow \text{1 (current)} \rightarrow \text{2} \rightarrow \text{3} \rightarrow \text{4} \rightarrow \text{5} \rightarrow \text{…} \rightarrow \text{10} \rightarrow \text{next (default)}$$

---

### 4.4. Phân Định Rõ Ràng Các Loại Thuộc Tính Trong Figma

Để tránh việc gán nhầm hành vi mã nguồn vào các thuộc tính không hỗ trợ trong Figma:
1. **Functional Component Properties (Figma Native):**
   * *Variant Properties:* Các chiều thay đổi hình thái trực quan, màu sắc, font chữ và padding (`Type`, `Size`, `Density`, `Align`, `Sortable`, `SortDirection`, `Background`, `Disabled`, `Striped`).
   * *Boolean Properties:* Chỉ gán cho thuộc tính `visible` của layer (`HasPagination`, `Selectable`, `StickyHeader`, `Loading`, `Empty`).
   * *Text Properties:* Chỉ gán cho nội dung chuỗi `characters` của text layer (`LabelText`).
2. **Static Specimen Families:**
   * Các khối giao diện hoàn chỉnh được dàn trang sẵn (Default, Selectable Matrix, Loading Skeleton, Empty State, Compact, Pagination Footer) nhằm phục vụ designer kéo thả sử dụng ngay mà không đòi hỏi chạy script tương tác phức tạp.
3. **Documentation-Only Properties:**
   * Các thuộc tính chỉ mang tính tài liệu tham chiếu hợp đồng code React, được gắn thẻ `documentationState = true` hoặc mô tả trong component description:
     * `SortMode: DOCUMENTATION_ONLY` (`client` | `server`).
     * `PaginationProps: DOCUMENTATION_ONLY` (`page, pageSize, totalItems, onPageChange`).
     * `isRowSelectable: DOCUMENTATION_ONLY` (Predicate function).
     * `EmptyState: DOCUMENTATION_ONLY` (Custom consumer slot).
     * `Hoverable: DOCUMENTATION_ONLY` (CSS `:hover` pseudo-class).

---

### 4.5. Phân Tách Trạng Thái Xác Minh 4 Cấp Độ (Traceability Matrix)

| Hạng mục | Proposed (Proposal) | Implemented (Code) | Local-Tested (VM) | Figma-Tested (Desktop) | Ghi chú kỹ thuật |
|---|:---:|:---:|:---:|:---:|---|
| **Helper Set `Table / Cell` (42)** | **XÁC LẬP** | Chưa dựng | Chưa chạy | Chưa nạp | Đã chuẩn hóa 24 head + 18 data |
| **Helper Set `Table / Row` (16)** | **XÁC LẬP** | Chưa dựng | Chưa chạy | Chưa nạp | Mô hình trực giao (4 bg $\times$ 2 dis $\times$ 2 den) |
| **Component Set `Table` (12)** | **XÁC LẬP** | Chưa dựng | Chưa chạy | Chưa nạp | Structural Composition (Size $\times$ Density $\times$ Striped) |
| **DataTable: Selection (Unchecked/Mixed/All)** | **XÁC LẬP** | Chưa dựng | Chưa chạy | Chưa nạp | Cột 48px, Checkbox sm |
| **DataTable: Non-selectable Rows (Checked theo ID)** | **XÁC LẬP** | Chưa dựng | Chưa chạy | Chưa nạp | Hàng disabled, Checkbox giữ Checked theo ID |
| **DataTable: Loading Skeleton (16px, Neutral 200)** | **XÁC LẬP** | Chưa dựng | Chưa chạy | Chưa nạp | Cao 16px, nền `#E2E8F0`, widths 90/75/45% |
| **DataTable: Empty State Specimen (Text-only)** | **XÁC LẬP** | Chưa dựng | Chưa chạy | Chưa nạp | Text-only "No data available.", padding-block 32px |
| **DataTable: Pagination Footer (Fill width)** | **XÁC LẬP** | Khung mẫu spike | Đạt mẫu spike | Đang theo dõi | Chiếm trọn width bảng (STRETCH), 9 nút atomic |
| **Sort Indicator (Gap 6px, Non-reverse)** | **XÁC LẬP** | Khung mẫu spike | Đạt mẫu spike | Đang theo dõi | Gap 6px, text trước icon sau |

---

### 4.6. Phạm Vi File Dự Kiến Sửa Đổi & Acceptance Criteria
* **Phạm vi file dự kiến sửa đổi:**
  1. [`packages/design-system/scripts/build-figma-plugin.js`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/scripts/build-figma-plugin.js): Thêm builder function `buildTableFamily(targetPage, varMap)` dựng các component sets và specimen families theo đúng hợp đồng trên.
  2. [`packages/design-system/figma/components/06b2c-components.manifest.json`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/figma/components): **Tạo file manifest metadata mới riêng biệt cho Phase 06B.2C**. **TUYỆT ĐỐI KHÔNG sửa `components.manifest.json` vì đây là artifact đã bị khóa của Phase 04B**.
  3. [`packages/design-system/figma/PHASE-06B.2C-PROPOSAL.md`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/figma/PHASE-06B.2C-PROPOSAL.md): Cập nhật trạng thái thực tế sau khi triển khai.
* **Acceptance Criteria (Tiêu chí nghiệm thu):**
  1. Đủ 42 variants `Table / Cell` với đúng 6 dimension keys, typography chuẩn (Head 12/600/18; Data 12/14/16), gap sort 6px, fills transparent.
  2. Đủ 16 variants `Table / Row` trực giao, thể hiện chính xác `selected+disabled` (nền `#E8F5E5` + opacity 0.5) và `striped+disabled` (nền `#F8FAFC` + opacity 0.5).
  3. DataTable thể hiện trọn vẹn 6 specimen families: Selection cột 48px với Checkbox non-selectable giữ checked theo ID; Loading skeleton cao 16px nền `#E2E8F0` với widths 90/75/45%; Empty state text-only padding-block 32px; Pagination footer fill width với 9 nút atomic.
  4. Tính lũy thoái (Idempotency): Chạy lại plugin cập nhật in-place, không nhân bản Section, không làm mất 2 manual benches.
  5. Bộ kiểm thử tự động Node VM đạt `100% PASS`.

---

## 5. Trạng Thái Khối Icon (Phần B — Giữ Nguyên Trạng OPEN)

* Khối Icon tiếp tục được duy trì ở trạng thái **MỞ (OPEN)** theo Change Proposal độc lập: [`packages/design-system/figma/CHANGE-PROPOSAL-ICON.md`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/figma/CHANGE-PROPOSAL-ICON.md).
* **Kỷ luật nghiêm ngặt:**
  * **Tuyệt đối KHÔNG chạy thêm spike Icon nào.**
  * **Tuyệt đối KHÔNG sửa đổi 27 seed masters.**
  * **Không ngộ nhận việc bảo toàn `master.id` là bằng chứng bảo đảm descendant overrides sẽ sống sót qua migration** (cơ chế override persistence của Figma khi master bị thay đổi hình học nội tại là cực kỳ phức tạp và chưa được chứng minh).
  * Giữ nguyên vẹn 2 thẻ manual swap bench trên canvas Figma làm bằng chứng visual regression.

---

## 6. Bảng Decision Log Cập Nhật

| Hạng mục | Cơ sở kỹ thuật | Đối chiếu Manifest 04B | Phân Loại Trạng Thái |
|---|---|---|---|
| **Header Cố Định 12px/600/18px** | [`table.json:L56-L60`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/tokens/components/table.json#L56-L60), [`Table.css:L73-L74`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Table/Table.css#L73-L74) | Khác 04B (04B map sang `Label/Md` 14px) | **Xác minh từ source** |
| **Body Size sm/md/lg (18/21/24px)** | [`Table.css:L142-L154`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Table/Table.css#L142-L154), line-height = 1.5 | Khớp bảng mã nguồn | **Xác minh từ source** |
| **Sort Gap 6px & Không Đảo Vị Trí** | [`Table.css:L97`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Table/Table.css#L97), [`TableHead.tsx:L98-L107`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Table/TableHead.tsx#L98-L107) | Giữ nguyên thứ tự label trước, icon sau | **Xác minh từ source** |
| **Cell Min-Height 44px / 34px** | [`Table.css:L131, L139`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Table/Table.css#L131), đối chiếu browser | Khớp quy định CSS | **Xác minh từ source** |
| **Dependency Checkbox ('Checkbox')** | [`build-figma-plugin.js:L3484`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/scripts/build-figma-plugin.js#L3484) | Trùng logic builder Phase 06B.1 | **Xác minh từ source** |
| **Dependency Pagination Set** | [`build-figma-plugin.js:L6809`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/scripts/build-figma-plugin.js#L6809) | Khớp logic builder Phase 06B.2B | **Xác minh từ source** |
| **Thanh Phân Trang getPaginationItems** | [`Pagination.tsx:L53`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Pagination/Pagination.tsx#L53) | 9 nút atomic: prev (disabled), 1..5, ellipsis, 10, next | **Xác minh từ source** |
| **Phân Tách Nền & Disabled** | [`Table.css:L169-L204`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Table/Table.css#L169-L204) | Disabled áp dụng opacity 0.5 đồng thời với nền | **Xác minh từ source** |
| **Cấu Trúc Helper Table/Cell 42 variants** | 24 head variants + 18 data variants | Đảm bảo truyền kích thước tường minh | **PROPOSED (Chờ duyệt contract)** |
| **Cấu Trúc Helper Table/Row 16 variants** | 4 backgrounds $\times$ 2 disabled $\times$ 2 densities | Hỗ trợ độc lập selected+disabled và striped+disabled | **PROPOSED (Chờ duyệt contract)** |
| **DataTable Skeleton Specs** | Cao 16px, nền `#E2E8F0` (Neutral 200), radius 4px, widths 90/75/45% | Khớp token DataTable.css | **Xác minh từ source** |
| **DataTable Empty State Specs** | Text-only "No data available.", padding-block 32px (cao 85px) | Loại bỏ 160px và icon bắt buộc | **Xác minh từ source** |
| **DataTable Non-Selectable Checkbox** | `disabled=true`, `checked` theo `selectedRowIds` | Không ép Checked=false | **Xác minh từ source** |
| **DataTable Pagination Width** | `width: 100%` (fill container STRETCH) | Loại bỏ 1212px source contract claim | **Xác minh từ source** |
| **Bảo Vệ Manifest Khóa 04B** | Xuất metadata sang file `06b2c-components.manifest.json` | Không sửa `components.manifest.json` | **Bảo toàn locked artifact** |
| **Khối Icon & Change Proposal** | Giữ OPEN theo [`CHANGE-PROPOSAL-ICON.md`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/figma/CHANGE-PROPOSAL-ICON.md) | Không chạy spike, không sửa masters | **OPEN (Chưa chốt, không ngộ nhận ID)** |
| **Spike Manual Swap Benches (2 thẻ)** | Thẻ direct instance và wrapper bench | Giữ nguyên trạng làm bằng chứng | **Manual Evidence Preserved** |
| **Trạng Thái Toàn Phase 06B.2C** | Chưa sửa builder, chưa sửa production | Không sửa baseline đã nghiệm thu | **CHƯA FINAL LOCK** |

---

## 7. Kết Luận & Câu Hỏi Mở Còn Lại

1. **Kỷ luật kỹ thuật & Trạng thái hiện tại:**
   * Khối Table/DataTable đã hoàn thiện **Implementation Contract duy nhất** ở mức đặc tả chi tiết.
   * Chưa có bất kỳ dòng mã nào được sửa đổi trong `build-figma-plugin.js` hay production runtime.
   * Khối Icon giữ nguyên trạng OPEN theo Change Proposal, không có thêm spike nào được chạy, không sửa masters.
2. **Các câu hỏi mở còn lại cần người dùng xác nhận:**
   * **Xác nhận mô hình `Table / Row`:** Đề xuất 16 variants (mô hình trực giao `Background` 4 $\times$ `Disabled` 2 $\times$ `Density` 2) để Figma có thể chuyển đổi 1-click sang `selected+disabled` và `striped+disabled` mà không cần mẹo gán sai chức năng cho BOOLEAN property. Anh có đồng thuận chốt 16 variants này không hay muốn giữ 10 variants (chỉ có 1 state disabled thuần túy)?
   * **Xác nhận phê duyệt Contract:** Sau khi anh thông qua toàn bộ bảng Master Implementation Table và danh mục Variant Tuples trên, chúng em sẽ tiến hành viết mã triển khai trong `build-figma-plugin.js` cho Table/DataTable.

