# Airdata Design System — Change Proposal: Icon Native Swap Fidelity & Architecture
## Đề Xuất Kỹ Thuật Độc Lập Cho Khối Icon Trong Phase 06B.2C

> **Document Status:** PROPOSAL / OPEN — CHỜ REVIEW & PHÊ DUYỆT  
> **Repository:** `C:\Users\ADMIN\Desktop\Design System`  
> **Target Scope:** Component `Icon` & 27 Seed Masters trong Section `Airdata Design System / Icons`  
> **Ranh giới thực thi:** Tuyệt đối **CHƯA thực hiện migration**, **CHƯA sửa 27 seed masters**, **CHƯA sửa React source**, **CHƯA FINAL LOCK Phase 06B.2C**.

---

## 1. Mục Tiêu & Vấn Đề Cần Giải Quyết

### 1.1. Mục Tiêu Kỹ Thuật
Đạt được **Tính Trung Thực Màu Sắc (Color Fidelity)** và **Hiển Thị Hình Học / Accent Đúng Hợp Đồng React** khi designer thực hiện thao tác **Native Instance Swap** trên Figma Desktop giữa bất kỳ icon nào trong catalog 27 Seed Masters:
1. **Bảo toàn Tone:** Khi một icon instance đã được gán Tone (ví dụ: `Brand`, `Error`, `Muted`), việc hoán đổi sang bất kỳ icon nào khác (`Home` $\rightarrow$ `Airport`, `MoreHorizontal`, v.v.) phải giữ đúng màu sắc trên toàn bộ nét vẽ/nét tô, không bị loang màu hoặc dính màu mặc định.
2. **Khôi phục nguyên vẹn:** Khi hoán đổi vòng lặp quay lại icon ban đầu (`Home`), toàn bộ các chi tiết hình học (khung, mái, cánh cửa) phải phục hồi đồng nhất 100% màu ban đầu.
3. **Hiển thị Accent đúng React Contract:** Khi `Accent=false`, đường viền cross-path của Signature Icon (như `Airport`) phải **giữ nguyên hình học và chuyển sang cùng màu Tone với icon**, thay vì bị ẩn hoàn toàn như hiện tại (đối chiếu [`createIcon.tsx:L86`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Icon/createIcon.tsx#L86)).

### 1.2. Phân Tích Thực Trạng Builder & Bằng Chứng Thất Bại Trên Figma Desktop
Căn cứ mã nguồn builder Phase 06B.1 ([`build-figma-plugin.js:L2630-L2680`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/scripts/build-figma-plugin.js#L2630-L2680)):
* **Hiện trạng Variable Bindings trên 27 Seed Masters:**
  * Các Status icons (`Success`, `Warning`, `Error`, `Info`): Được gán biến ngữ thái qua `bindStrokeColor(child, v)` với `v` thuộc nhóm `Semantic / Color / Feedback / {Status} / Icon`.
  * Các Signature icons (`Aircraft`, `Airport`, `Route`, `Map`, `Radar`, `FlightAnalytics`):
    * Lớp cơ sở (base layers) được gán `bindStrokeColor(child, textVar)` với `textVar = Semantic / Color / Text / Primary`.
    * Lớp accent (layer cuối cùng) được gán `bindStrokeColor(child, brandVar)` với `brandVar = Brand / Primary`, đồng thời bị hard-wire thuộc tính: `child.componentPropertyReferences = { visible: accentPropKey }`.
  * Icon `MoreHorizontal`: Được gán `bindFillColor(child, textVar)` (`Semantic / Color / Text / Primary`).
  * Toàn bộ Mono icons còn lại: Được gán `bindStrokeColor(child, textVar)` (`Semantic / Color / Text / Primary`).
  * $\rightarrow$ **Kết luận hiện trạng:** Seed masters **đã có Variable Bindings**, không phải màu tĩnh. Tuy nhiên, các bindings này được gán tĩnh tại thời điểm khởi tạo master và mang cấu trúc layer không đồng nhất.

* **Bằng chứng thất bại quan sát thực tế trên Figma Desktop:**
  1. *Direct Instance Swap (Thử nghiệm 1):*
     * `Home` $\rightarrow$ `Aircraft`: Giữ màu xanh `Brand / Primary`.
     * $\rightarrow$ `Airport`: Thân máy bay và vạch tim đường băng nhận màu xanh; các vạch ngưỡng (threshold bars) và vòng tròn hải đăng (beacon circle) nhận màu tối mặc định (`#0F172A`).
     * `Airport` khi `Accent=false`: Lớp accent cross-path bị **ẩn hoàn toàn** do bị gán vào thuộc tính `visible`, vi phạm hợp đồng React source.
     * $\rightarrow$ `MoreHorizontal`: Hai chấm đầu tiên bị gán viền stroke xanh ngoài và fill tối bên trong; chấm cuối cùng bị biến thành màu đen đặc.
  2. *Minimal Wrapper Swap (Thử nghiệm 2 — Wrapper component bọc nested instance expose `Glyph: INSTANCE_SWAP`):*
     * Chuỗi swap: `Home (error)` $\rightarrow$ `Aircraft` $\rightarrow$ `Airport` $\rightarrow$ `MoreHorizontal` $\rightarrow$ `Home`.
     * Kết quả: Khi quay lại `Home`, **cánh cửa bị dính màu đen tối (`#0F172A`)**, không thể phục hồi màu đồng nhất ban đầu.
     * Phương án bọc 35 variants wrapper chính thức thất bại và đã bị hủy bỏ.

---

## 2. Phân Tích Các Lựa Chọn Kỹ Thuật (Theo Thứ Tự Ưu Tiên)

Nhằm tìm giải pháp can thiệp tối thiểu và bảo vệ tối đa tính nguyên bản của vector geometry, các phương án kỹ thuật được đánh giá tuần tự từ cấu hình thuộc tính/biến số đến tái cấu trúc hình học:

```mermaid
flowchart TD
    Start["Phân Tích Giải Pháp Kỹ Thuật"] --> Opt1["Ưu Tiên 1: Hiệu Chỉnh Variable Bindings & Collection Modes\n(Giữ nguyên Geometry & Hierarchy)"]
    Opt1 --> Eval1{"Variable Modes Có Giải Quyết\nĐược Swap Đa Layer Không?"}
    Eval1 -- "Cần Kiểm Chứng Thực Nghiệm" --> SpikeModes["Tạo Micro-Spike Variable Modes trên Figma Desktop"]
    Eval1 -- "Nếu Thất Bại" --> Opt2["Ưu Tiên 2: Tách Rời Thuộc Tính Accent Khỏi Visibility\n(Chuyển sang Dual-Tone Color Binding)"]
    Opt2 --> Opt3["Ưu Tiên 3: Chuẩn Hóa Layer Hierarchy & Vector Formats\n(Chỉ thực hiện khi Ưu tiên 1 & 2 không đủ)"]
```

### 2.1. Ưu Tiên 1: Hiệu Chỉnh Variable Bindings & Collection Modes (Chưa Kiểm Chứng Desktop)
* **Cơ chế đề xuất:**
  * Thay vì phụ thuộc vào override màu thủ công của Figma native swap, nghiên cứu áp dụng **Figma Variable Modes** lên Collection `DS / Semantic` hoặc một Collection riêng cho Iconography (ví dụ các modes: `Default`, `Muted`, `Brand`, `Success`, `Warning`, `Error`, `Info`).
  * Khi lồng instance icon vào một frame hoặc component cha, cha chỉ cần chuyển Mode của collection đó; toàn bộ các biến gán trên vector con (`Semantic / Color / Text / Primary` hoặc biến icon tương ứng) sẽ tự động đổi màu theo Mode.
* **Đánh giá rủi ro & Trạng thái xác minh:**
  * **Trạng thái:** **CHƯA ĐƯỢC KIỂM CHỨNG THỰC NGHIỆM TRÊN FIGMA DESKTOP**.
  * Cần trả lời câu hỏi: Khi designer thực hiện native instance swap từ `Home` sang `Airport`, liệu các layer con mới xuất hiện (layers 2–5) có tự động thừa hưởng mode màu của frame cha hay vẫn nhận mode mặc định của master?
  * Cần tiến hành một micro-spike riêng về Variable Modes trên Figma Desktop trước khi quyết định.

### 2.2. Ưu Tiên 2: Tách Rời Thuộc Tính Accent Khỏi Visibility
* **Vấn đề cốt lõi:**
  * Hiện tại trong `build-figma-plugin.js:L2660`: `child.componentPropertyReferences = { visible: accentPropKey }`.
  * Hợp đồng React ([`createIcon.tsx:L86`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Icon/createIcon.tsx#L86)):
    ```tsx
    fill: isSignature && accent ? 'var(--ds-component-icon-accent, var(--ds-theme-brand-primary))' : 'currentColor'
    ```
    Tức là: Khi `accent=false`, đường nét vẫn phải hiển thị đầy đủ, chỉ có màu sắc chuyển từ `Brand / Primary` sang màu cùng với nét chính (`currentColor`).
* **Giải pháp đề xuất:**
  * **Gỡ bỏ hoàn toàn binding `visible`** trên layer accent của 6 Signature icons.
  * Layer accent luôn luôn hiển thị (`visible = true`).
  * Thuộc tính `Accent (BOOLEAN)` sẽ điều khiển binding màu sắc hoặc biến thể:
    * Khi `Accent=true`: Stroke/Fill bind tới `Brand / Primary`.
    * Khi `Accent=false`: Stroke/Fill bind tới cùng biến màu với base layer (`Semantic / Color / Text / Primary` hoặc màu tone hiện hành).

### 2.3. Ưu Tiên 3: Chuẩn Hóa Layer Hierarchy & Vector Formats (Chỉ Thực Hiện Khi Cần Thiết)
Nếu cả Variable Modes lẫn Instance Swap đều không thể bảo toàn màu giữa các vector không đồng nhất, giải pháp tái cấu trúc seed masters sẽ được cân nhắc:
1. **Chuẩn hóa Layer Hierarchy (2 Layers Schema):**
   * Mọi master trong 27 seed masters đều có đúng 2 layers:
     * Layer 1 (`name: "base"`): Chứa toàn bộ hình học cơ sở.
     * Layer 2 (`name: "accent"`): Chứa chi tiết accent (cho Signature icons) hoặc một empty vector path (cho 21 Mono icons) để giữ nguyên cấu trúc và thứ tự layer index trên toàn bộ catalog.
2. **Đồng nhất hóa hình thức Vector (Fills vs Strokes):**
   * Đối với `MoreHorizontal`: Chuyển 3 hình tròn từ fill sang stroke có đường kính tương đương, hoặc outline stroke toàn bộ 27 icons sang solid fills đồng nhất. Điều này triệt tiêu hoàn toàn hiện tượng stroke override gán đè lên fill layer.

---

## 3. Khảo Sát Masters & Instances Thực Sự Bị Ảnh Hưởng

Để đảm bảo không suy diễn quan hệ phụ thuộc Figma từ React import, danh sách các đối tượng thực sự bị ảnh hưởng được rà soát trực tiếp từ mã nguồn builder [`build-figma-plugin.js`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/scripts/build-figma-plugin.js):

### 3.1. Danh Sách 27 Seed Masters Bị Ảnh Hưởng Trực Tiếp
Nằm trong Section `Airdata Design System / Icons` (Phase 06B.1):
1. **Mono Icons (21 masters):** `Home`, `Search`, `User`, `Settings`, `Calendar`, `Bell`, `Download`, `Upload`, `Edit`, `Delete`, `Check`, `Close`, `ChevronDown`, `MoreHorizontal`, `Warning`, `Info`, `Success`, `Error`, `SortNeutral`, `SortAscending`, `SortDescending`.
2. **Signature Icons (6 masters):** `Aircraft`, `Airport`, `Route`, `Map`, `Radar`, `FlightAnalytics`.

### 3.2. Danh Sách Components Thực Sự Nhúng Instance Của Seed Masters (Qua `attachIcon`)
Chỉ các components sau đây trong builder mới gọi `attachIcon` và tạo `master.createInstance()`:
1. **[`Select`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Select/Select.tsx) (Phase 06B.2A — Line 4644):** Nhúng instance của `ChevronDownIcon` ($16 \times 16\text{px}$).
2. **[`Combobox`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Combobox/Combobox.tsx) (Phase 06B.2A — Lines 4817, 4846, 4848):** Nhúng instances của `SearchIcon` ($16 \times 16\text{px}$), `CloseIcon` ($14 \times 14\text{px}$), `ChevronDownIcon` ($14 \times 14\text{px}$).
3. **[`Alert`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Alert/Alert.tsx) (Phase 06B.2A — Lines 5024, 5063):** Nhúng instances của `SuccessIcon`, `WarningIcon`, `ErrorIcon`, `InfoIcon` ($20 \times 20\text{px}$) và `CloseIcon` ($16 \times 16\text{px}$).
4. **[`Breadcrumb`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Breadcrumb/Breadcrumb.tsx) (Phase 06B.2B — Line 6343):** Nhúng `HomeIcon`, `AircraftIcon`, `AirportIcon` ($16 \times 16\text{px}$) trong các composite specimen items.
5. **[`Menu`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Menu/Menu.tsx) (Phase 06B.2B — Line 7125):** Nhúng instance icon ($16 \times 16\text{px}$) trong demo items.
6. **[`Dialog`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Dialog/Dialog.tsx) (Phase 06B.2B — Lines 7298, 7464, 7515):** Nhúng instance của `CloseIcon` ($16 \times 16\text{px}$).

### 3.3. Các Components KHÔNG Nhúng Instance Seed Masters (Chỉ Tạo Frame Slots Hoặc Expose Property)
* **[`Button`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/Button/Button.tsx) (Phase 06B.1 — Lines 2772–2845):** Chỉ tạo các frame rỗng `LeadingIcon` và `TrailingIcon` với `visible = false` gắn với boolean properties; **không nhúng instance master nào**.
* **[`IconButton`](file:///C:/Users/ADMIN/Desktop/Design%20System/packages/design-system/src/components/IconButton/IconButton.tsx) (Phase 06B.1 — Lines 2925–2971):** Tạo vector hình học trực tiếp từ SVG của `SettingsIcon` lồng trong `IconSlot` và gán thuộc tính `INSTANCE_SWAP`; **không tạo instance liên kết với seed master**.

---

## 4. Kế Hoạch Di Chuyển An Toàn (Migration & Rollback Plan)

### 4.1. Nguyên Tắc Bảo Toàn Node IDs Của 27 Seed Masters
* **Không xóa và không tạo mới ComponentNode:** Script di chuyển phải tìm 27 ComponentNode hiện có thông qua ownership metadata (`setAirdataOwnership`) và cập nhật vector paths/bindings in-place bên trong ComponentNode đó.
* **Bảo vệ toàn vẹn Instance Links:** Do `ComponentNode.id` được giữ nguyên, toàn bộ các instance đang nhúng trong `Select`, `Combobox`, `Alert`, `Breadcrumb`, `Menu`, và `Dialog` sẽ **không bị detach, không bị mồ côi (orphaned), và không bị mất liên kết**.

### 4.2. Kế Hoạch Rollback Dự Phòng (Disaster Recovery)
1. Trước khi thực hiện bất kỳ lệnh cập nhật nào, script di chuyển sẽ đọc và xuất toàn bộ snapshot metadata hình học, bindings và properties của 27 seed masters ra file JSON dự phòng `scratch/backup-06b1-seed-icons.json`.
2. Nếu phát hiện bất kỳ gãy vỡ liên kết hoặc lỗi visual nào sau khi cập nhật, script rollback chuyên dụng sẽ đọc snapshot và phục hồi nguyên trạng từng node vector bên trong 27 ComponentNode.

### 4.3. Quy Trình Kiểm Thử Hồi Quy (Regression & Visual QA)
1. **Kiểm thử tự động:** Chạy lại toàn bộ bộ kiểm thử tự động của 6 giai đoạn (Phase 06A $\rightarrow$ Phase 06B.2B) với hơn **1,177 test cases**, đảm bảo tỷ lệ vượt qua là `100% PASS`.
2. **Kiểm thử trực quan (Visual Inspection) trên Figma Desktop:**
   * Soát lỗi hiển thị tại 6 component sets có nhúng instances (`Select`, `Combobox`, `Alert`, `Breadcrumb`, `Menu`, `Dialog`).
   * Thực hiện lại chuỗi Manual Swap Bench trên 2 thẻ thử nghiệm `[MANUAL SWAP BENCH]` và `[WRAPPER MANUAL SWAP BENCH]`.

---

## 5. Danh Mục Các Yêu Cầu Chưa Giải Quyết & Cần Người Dùng Duyệt

### 5.1. Các Yêu Cầu Kỹ Thuật Chưa Giải Quyết (Open Questions)
1. **Hiệu quả của Variable Modes:** Cần tạo một micro-spike để xác định chắc chắn liệu Variable Modes trên Figma Desktop có thể giải quyết bài toán swap icon đa layer mà không cần sửa đổi geometry hay không.
2. **Đồng nhất hóa hình học vs. Nét vẽ gốc:** Việc outline toàn bộ nét vẽ thành fill có thể làm thay đổi tính chất co giãn nét (stroke scaling) khi designer dùng phím tắt scale; cần sự đồng thuận của design lead.

### 5.2. Các Quyết Định Cần Người Dùng Phê Duyệt Trước Khi Triển Khai
* [ ] **1. Phê duyệt định hướng xử lý:** Xác nhận cho phép tiến hành khảo sát và thử nghiệm Lựa chọn 1 (Variable Modes) và Lựa chọn 2 (Tách rời Accent khỏi visibility).
* [ ] **2. Phê duyệt phạm vi can thiệp Seed Masters:** Xác nhận nguyên tắc cập nhật in-place bảo toàn `master.id` cho 27 seed masters khi có kết quả thực nghiệm đạt yêu cầu.
* [ ] **3. Phê duyệt ranh giới Phase:** Xác nhận khối Icon là một hạng mục **đang mở (OPEN)** trong Phase 06B.2C, được xử lý đồng hành và không trì hoãn sau phase.

