# BÁO CÁO NGẮN – AIRDATA DESIGN SYSTEM

> Báo cáo mốc nền tảng và nhóm form ban đầu. Xem [tài liệu bàn giao hiện hành](handoff/README.md) để tra phạm vi gói và quy trình áp dụng.

## 1. Mục tiêu công việc

Xây dựng **Airdata Design System (hệ thống thiết kế dùng chung cho các sản phẩm Airdata)** nhằm chuẩn hóa giao diện, cách sử dụng thành phần UI và quy tắc thiết kế giữa **Design (thiết kế)** và **Development/DEV (phát triển phần mềm)**.

Mục tiêu cuối cùng là để các sản phẩm có thể sử dụng chung một bộ quy chuẩn và **component (thành phần giao diện)**, thay vì mỗi dự án tự thiết kế và lập trình lại từ đầu.

## 2. Phần đã hoàn thành

### Foundation (nền tảng thiết kế)

Đã xây dựng và khóa các quy chuẩn nền tảng gồm:

- **Color system (hệ thống màu sắc)**: màu thương hiệu Airdata, màu trung tính, màu trạng thái.
- **Typography (hệ thống chữ)**: bản bàn giao hiện hành dùng Airdata UI, quy định cỡ chữ, độ đậm và các cấp độ tiêu đề/nội dung.
- **Spacing (khoảng cách)**: quy chuẩn khoảng cách giữa các thành phần.
- **Radius (độ bo góc)**: quy định các mức bo góc.
- **Elevation / Shadow (độ nổi / bóng đổ)**: quy định độ nổi của card, dropdown và các bề mặt.
- **Responsive foundation (nền tảng hiển thị thích ứng)**: quy định breakpoint (điểm chuyển kích thước màn hình), grid (lưới bố cục), gutter (khoảng lề) và container (khung nội dung).
- **Motion (chuyển động)**: quy định thời gian và cách chuyển trạng thái.

Hệ thống được xây theo kiến trúc:

**Primitive Token (giá trị gốc) → Theme/Brand Role (vai trò theo thương hiệu) → Semantic Token (token theo ý nghĩa sử dụng) → Component Token (token dành cho từng thành phần giao diện).**

Cách làm này giúp hệ thống có thể mở rộng cho nhiều sản phẩm hoặc theme (chủ đề giao diện) khác nhau trong tương lai.

## 3. Component (thành phần giao diện) đã hoàn thành

Đã xây dựng và kiểm tra các **core components (thành phần giao diện cốt lõi)**:

- **Button / IconButton (nút bấm / nút biểu tượng)**
- **Input / Textarea (ô nhập một dòng / ô nhập nhiều dòng)**
- **Checkbox / Radio / Switch (ô chọn / lựa chọn đơn / công tắc bật tắt)**
- **Select (danh sách lựa chọn)**
- **Combobox / Autocomplete (ô tìm kiếm kết hợp danh sách gợi ý)**

Các component sử dụng chung quy chuẩn về kích thước, màu sắc, **border (đường viền)**, **focus (trạng thái được chọn bằng bàn phím)**, **validation (kiểm tra dữ liệu)** và **typography (hệ thống chữ)**.

## 4. Accessibility và QA

Đã thực hiện **Accessibility (khả năng tiếp cận)** và **QA – Quality Assurance (kiểm tra chất lượng)** cho các component chính.

Một số nội dung đã kiểm tra:

- **Keyboard navigation (điều hướng bằng bàn phím)**.
- **Focus state (trạng thái focus)**.
- **Disabled / Invalid state (trạng thái vô hiệu hóa / dữ liệu không hợp lệ)**.
- **Contrast (độ tương phản màu)**.
- **Browser zoom 200% (phóng to trình duyệt 200%)**.
- **Next.js integration test (kiểm tra tích hợp thực tế với Next.js)**.
- **Production build (bản build dùng cho môi trường thực tế)** đã chạy thành công.

## 5. Review Showcase

Đã xây dựng **Review Showcase (trang trình bày để review)** tại môi trường local để trình bày với quản lý.

Trang này bao gồm:

- **Foundation (nền tảng thiết kế)**.
- **Token architecture (kiến trúc token)**.
- **Core components (các thành phần giao diện cốt lõi)**.
- **Integrated form example (ví dụ form hoàn chỉnh)**.
- **Component states (các trạng thái của component)**.
- **Accessibility principles (nguyên tắc accessibility)**.
- **Current status / Roadmap (trạng thái hiện tại / lộ trình tiếp theo)**.

## 6. Hướng sử dụng cho đội DEV

Khi Design System hoàn thiện, mục tiêu không phải gửi một thư mục code để DEV tự tìm hiểu, mà sẽ chuẩn hóa thành:

- **Package (gói thư viện)** để DEV cài đặt vào dự án.
- **Documentation (tài liệu hướng dẫn)** để xem cách sử dụng, **API (cách gọi và cấu hình component)**, trạng thái và ví dụ.
- **Figma Library (thư viện Figma)** để Designer và DEV sử dụng cùng tên gọi, **variant (biến thể)** và **state (trạng thái)**.
- **Versioning (quản lý phiên bản)** và **Changelog (lịch sử thay đổi)** để kiểm soát việc cập nhật.

Với bản bàn giao nội bộ hiện hành, lưu tệp `.tgz` vào thư mục `vendor/` rồi cài gói:

```bash
npm install ./vendor/airdata-design-system-0.1.0.tgz
```

Sau đó DEV có thể **import (nhập)** component trực tiếp vào dự án thay vì tự viết lại giao diện.

## 7. Trạng thái hiện tại

Hiện tại đã hoàn thành và khóa:

- **Foundation 01A–01H (nền tảng thiết kế)**
- **Component Architecture 02A (kiến trúc component)**
- **Button / IconButton 02B**
- **Input / Textarea 02C**
- **Checkbox / Radio / Switch 02D**
- **Control Contrast Amendment A1 (điều chỉnh độ tương phản của control)**
- **Select 02E**
- **Combobox / Autocomplete 02F**

## 8. Bước tiếp theo

1. **Review (đánh giá)** hướng thiết kế hiện tại với quản lý.
2. Tiếp tục mở rộng các component theo từng nhóm.
3. Xây dựng **Developer Experience/DX (trải nghiệm sử dụng dành cho DEV)** gồm package, tài liệu hướng dẫn và cách cài đặt.
4. Đồng bộ hệ thống sang **Figma Library (thư viện Figma)**.
5. Hoàn thiện tài liệu sử dụng, **versioning (quản lý phiên bản)** và quy trình cập nhật Design System.

---

**Tóm tắt:** Hiện tại Airdata Design System đã có nền tảng thiết kế và nhóm component form cốt lõi, đã được kiểm tra về giao diện, accessibility và khả năng tích hợp với môi trường phát triển thực tế. Giai đoạn tiếp theo là review hướng hệ thống, mở rộng component và chuẩn hóa cách bàn giao để Designer và DEV có thể sử dụng trực tiếp.
