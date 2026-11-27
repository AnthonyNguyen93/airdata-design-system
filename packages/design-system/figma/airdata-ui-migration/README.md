# Airdata UI trong Figma

1. Cài các tệp TTF trong thư mục `desktop/` của bộ Airdata UI trên máy đang chạy Figma. Nếu font vừa cài chưa xuất hiện trong bộ chọn font, khởi động lại Figma Desktop.
2. Mở file Airdata Design System. Vào **Plugins → Development → Import plugin from manifest**, chọn `manifest.json` trong thư mục này, rồi chạy **Airdata · Đổi font toàn file**.
3. Đợi thông báo số text styles, lớp chữ và lỗi. Đối chiếu tử số với mẫu số. Khi có lỗi, mở console của plugin để xem ID lớp chữ và chạy lại sau khi xử lý.
4. Kiểm tra tiêu đề tiếng Việt, số tiền trong DataTable và nhãn dài trên Button trước khi publish thư viện.

Plugin đổi font theo từng độ đậm, kể cả lớp chữ có nhiều kiểu định dạng, trên tất cả các trang của file. Các bản xuất PNG cũ thể hiện thiết kế tại thời điểm xuất.
