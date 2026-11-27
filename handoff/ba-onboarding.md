# Tài liệu bàn giao BA · Airdata Design System

Tài liệu dành cho BA và Product khi đặc tả màn hình dùng Airdata Design System. Design System cung cấp mẫu giao diện và trạng thái để team tham chiếu. Quy tắc nghiệp vụ, quyền thao tác và dữ liệu lấy từ đặc tả của từng sản phẩm.

## Đầu vào của một đặc tả

| Nội dung | Thông tin cần ghi |
| --- | --- |
| Luồng và vai trò | Người thực hiện, điểm bắt đầu, điều kiện thực hiện và kết quả mong đợi. |
| Dữ liệu | Trường bắt buộc, định dạng ngày, số tiền, giá trị mặc định và thông báo lỗi. |
| Trạng thái | Trạng thái ban đầu, đang tải, có kết quả, rỗng, lỗi và giới hạn quyền nếu áp dụng. |
| Mẫu giao diện | Link frame đã duyệt, tên component, variant hoặc trạng thái và nội dung nhãn. |
| Tiêu chí chấp nhận | Điều kiện, thao tác và kết quả quan sát được để QA kiểm tra trên ứng dụng. |

## Ví dụ đặc tả bộ lọc ngày

| Tình huống | Kết quả mong đợi |
| --- | --- |
| Người dùng áp dụng khoảng ngày hợp lệ | Bảng tải lại theo khoảng ngày. Bộ lọc vẫn hiển thị giá trị đã chọn. |
| Không có bản ghi phù hợp | Bảng hiển thị trạng thái rỗng và cho phép người dùng sửa bộ lọc. |
| Tải dữ liệu thất bại | Giao diện hiển thị lỗi và giữ bộ lọc để người dùng có thể thử lại. |

Mẫu này minh họa cách ghi tiêu chí chấp nhận. Với màn thực tế, BA xác định trường ngày dùng để lọc, cách tính hai đầu khoảng ngày và mốc thời gian theo quy tắc của sản phẩm. [Màn hình minh họa](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4131-6706)

## Bàn giao đặc tả

1. Gắn link frame, trạng thái và tiêu chí chấp nhận vào ticket của luồng.
2. Chốt với Designer các nhãn và mẫu cần dùng. Chốt với DEV các hành vi, dữ liệu và trường hợp cần bổ sung.
3. Cùng QA xác nhận kết quả trên bản chạy và cập nhật ticket nếu thay đổi tiêu chí hoặc còn vấn đề cần xử lý.

[Tài liệu chung](README.md) · [Tài liệu DEV](developer-onboarding.md) · [Tài liệu Designer](designer-onboarding.md)
