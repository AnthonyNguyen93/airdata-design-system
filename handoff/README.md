# Tài liệu bàn giao chung · Airdata Design System

Airdata Design System cung cấp design tokens, thành phần giao diện và biểu tượng dùng chung cho các sản phẩm Airdata. Bản `@airdata/design-system@0.1.0` là bản dùng thử nội bộ, tương ứng với ứng viên phát hành `v0.1.0-rc.1`.

## Tài liệu theo vai trò

| Vai trò | Nội dung |
| --- | --- |
| DEV | Cài gói React, nạp CSS và webfont, tra component và kiểm tra tích hợp. [Tài liệu DEV](developer-onboarding.md) |
| BA | Đặc tả luồng nghiệp vụ, trạng thái, nhãn và tiêu chí chấp nhận. [Tài liệu BA](ba-onboarding.md) |
| Designer | Dùng component, biến thể, token và text style để thiết kế màn hình. [Tài liệu Designer](designer-onboarding.md) |

## Hạng mục bàn giao

| Hạng mục | Phạm vi và tài liệu |
| --- | --- |
| Thư viện Figma | Thành phần, biến thể, biểu tượng và màn hình minh họa. [Catalog](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4085-11742) · [Màn hình minh họa](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4131-6706) |
| Airdata UI | 17 text style trong file Figma. Gói font gồm 14 tệp TTF cho thiết kế và hai tệp WOFF2 cho web. [Trang Airdata UI](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4321-695) |
| Gói React | Gói `airdata-design-system-0.1.0.tgz` dành cho React 18.3.x, có stylesheet và 27 icon đặt tên. Bản xuất TypeScript là nguồn tra tên component và props. [Danh sách export](../packages/design-system/src/components/index.ts) · [Release manifest và SHA-256](../packages/design-system/release/release-manifest.json) |
| Biểu tượng và logo | Danh mục Figma có 200 biểu tượng nghiệp vụ. Trang logo có 10 nền tảng với ba biến thể mỗi nền tảng. Designer cung cấp SVG của biến thể đã chốt khi ứng dụng cần asset ngoài danh sách export React. [Biểu tượng](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4268-1449) · [Logo mạng xã hội](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4313-776) |

## Phân phối và áp dụng

- Engineering cung cấp gói `.tgz` nội bộ, commit nguồn và mã SHA-256. Mỗi dự án lưu cùng một tệp `.tgz` cho DEV và CI. Dùng SHA-256 để phân biệt các gói nội bộ cùng mang số phiên bản `0.1.0`.
- DEV web nạp Airdata UI qua `@airdata/design-system/styles.css`. Bộ TTF dành cho Designer dùng trong Figma.
- Chủ thư viện Figma xác nhận quyền truy cập, font và phiên bản publish bằng tài khoản người nhận trước khi dùng Assets trong file dự án.
- Chế độ sáng là chuẩn áp dụng hiện tại. Chế độ tối đang ở giai đoạn thử nghiệm. Phạm vi kiểm tra trình duyệt và trợ năng được ghi trong [ma trận tương thích](../packages/design-system/release/compatibility.json).
- Việc áp dụng trên mỗi sản phẩm được xác nhận bằng frame thiết kế, bản chạy và kết quả kiểm thử luồng thực tế. [Checklist kiểm tra](../docs/verification-checklist.md)

## Tham chiếu kỹ thuật

[Kiến trúc](../docs/architecture.md) · [Catalog component](../docs/component-catalog.md) · [Đối chiếu Figma và React](../CODE_PARITY_V1.md) · [Quy trình thay đổi](../docs/governance.md) · [Xử lý sự cố](../docs/troubleshooting.md) · [Thuật ngữ](../docs/glossary.md)
