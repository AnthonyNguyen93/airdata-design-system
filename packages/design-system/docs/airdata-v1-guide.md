# Airdata Design System · Hướng dẫn sử dụng

Mở [01 · Bắt đầu & Catalog](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4085-11742) để tra một thành phần theo nghiệp vụ. Ví dụ, khi đặc tả nút hoàn vé, designer có thể gửi cùng một lượt đường dẫn tới mẫu Button, tên biểu tượng `TicketRefund` và nhãn “Hoàn vé”.

| Cần tra cứu | Vị trí trong Figma |
| --- | --- |
| Màu, khoảng cách, quy tắc trình bày | [Foundations · Nền tảng giao diện](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4224-705) |
| Bộ chữ Airdata UI, 17 text style và cách áp dụng | [01.1 · Airdata UI](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4321-695) |
| Biểu tượng và tên tiếng Anh để tìm trong Assets | [Kiểu hiển thị biểu tượng](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4268-1449) · [Bảng điểm nhấn](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4268-1498) |
| Logo 10 nền tảng với kiểu mặc định, rút gọn và Airdata | [02.2 · Logo mạng xã hội](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4313-776) |
| Nút, ô nhập, bảng dữ liệu | [02 · Thành phần cốt lõi](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4034-84) |
| Chọn giá trị, ngày hoặc khoảng ngày | [03 · Ngày tháng & bộ chọn](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4103-3162) |
| Ví dụ theo nhóm | [Thao tác & điều hướng](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4240-695) · [Nhập liệu & lựa chọn](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4240-696) · [Dữ liệu & nội dung](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4240-697) · [Phản hồi & lớp phủ](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4240-698) |
| Ví dụ ghép thành màn hình | [05 · Màn hình minh họa](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4131-6706) |

## Bàn giao một màn hình đang vận hành

**Designer** chọn instance, xác định kiểu và trạng thái, rồi gửi đường dẫn tới đúng màn hình trong dự án. Với icon, chọn `Style=Outline` cho thao tác thường dùng, `Filled` cho mục đang chọn hoặc `Accent` để nhấn chi tiết nghiệp vụ. Giữ nhãn đi kèm các thao tác tiền và vé.

**Dev** tra [export React](../src/components/Icon/index.ts) và kiểu props trước khi dùng. Ví dụ, *Lịch* có `CalendarIcon`, còn *Hoàn vé* dùng SVG xuất từ biến thể `TicketRefund` đã chốt. Figma có 200 biểu tượng với 3 kiểu. Gói React 0.1.0 cung cấp 27 icon đặt tên, trong đó 6 icon hàng không hỗ trợ prop `accent`. [Hướng dẫn cài gói](../../../handoff/developer-onboarding.md)

**Sản phẩm, vận hành và QA** chọn một việc thường làm trên sản phẩm thật, đối chiếu nhãn, biểu tượng và kết quả mong đợi. Ví dụ, phân biệt *Đổi vé* với *Hoàn vé* ngay cả khi hai nút cùng màu. Trang 05 minh họa cách ghép component để thảo luận thiết kế.

## Tám nhóm thành phần đã có tài liệu

Số biến thể dưới đây lấy từ kiểm kê Figma tại mốc v1. Mở cột cuối để tra API thực tế của từng component trong React.

| STT | Family Name | Master Set ID | Target Canvas Page | Variant Count | DocSection Node ID & Link trực tiếp Figma | Coverage Figma v1 | Link React Source |
|:---:|---|:---:|---|:---:|---|:---:|---|
| 1 | **Button** | `1:548` | Page 02 (`4034:84`) | 15 | [`4176:11126`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4176%3A11126) | **15/15 Verified** | [Button/index.ts](../src/components/Button/index.ts) · [Button.tsx](../src/components/Button/Button.tsx) |
| 2 | **Tabs** | `2004:100` | Page 02 (`4034:84`) | 5 | [`4183:11283`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4183%3A11283) | **5/5 Verified** | [Tabs/index.ts](../src/components/Tabs/index.ts) · [Tabs.tsx](../src/components/Tabs/Tabs.tsx) |
| 3 | **Pagination** | `2004:121` | Page 02 (`4034:84`) | 7 | [`4183:11340`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4183%3A11340) | **7/7 Verified** | [Pagination/index.ts](../src/components/Pagination/index.ts) · [Pagination.tsx](../src/components/Pagination/Pagination.tsx) |
| 4 | **Input (wired)** | `4075:2462` | Page 02 (`4034:84`) | 16 | [`4197:11529`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4197%3A11529) | **16/16 Verified** | [Input/index.ts](../src/components/Input/index.ts) · [Input.tsx](../src/components/Input/Input.tsx) |
| 5 | **Checkbox (wired)** | `4072:1973` | Page 02 (`4034:84`) | 12 | [`4198:11710`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4198%3A11710) | **12/12 Verified** | [Checkbox/index.ts](../src/components/Checkbox/index.ts) · [Checkbox.tsx](../src/components/Checkbox/Checkbox.tsx) |
| 6 | **DataTable** | `4045:2249` | Page 02 (`4034:84`) | 18 | [`4201:11917`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4201%3A11917) | **18/18 Verified** | [DataTable/index.ts](../src/components/DataTable/index.ts) · [DataTable.tsx](../src/components/DataTable/DataTable.tsx) |
| 7 | **DatePicker** | `4103:5307` | Page 03 (`4103:3162`) | 12 | [`4213:15259`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4213%3A15259) | **12/12 Verified** | [DatePicker/index.ts](../src/components/DatePicker/index.ts) · [DatePicker.tsx](../src/components/DatePicker/DatePicker.tsx) |
| 8 | **Select** | `9:103` | Page 03 (`4103:3162`) | 8 | [`4218:16504`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4218%3A16504) | **8/8 Verified** | [Select/index.ts](../src/components/Select/index.ts) · [Select.tsx](../src/components/Select/Select.tsx) |

## Kiểu chữ

Airdata UI là font dùng cho giao diện và dữ liệu kỹ thuật. Chọn `Body` cho nội dung, `Label` cho nhãn và nút, `Heading` cho tiêu đề và `Code` cho mã kỹ thuật. Dev import `@airdata/design-system/styles.css` một lần để nạp hai tệp WOFF2 đã đóng gói. [Token chữ](../src/tokens/primitives/typography.json) · [Thang chữ Airdata UI](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4321-695)

[Bàn giao theo vai trò](../../../handoff/README.md) · [Hồ sơ bố cục và kiểm kê tại mốc v1](https://github.com/AnthonyNguyen93/airdata-design-system/blob/6760fb180470cf58a23504fce298d42a4a9e91df/packages/design-system/docs/airdata-v1-guide.md)
