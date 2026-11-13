import * as React from 'react';
export interface EmptyProps extends React.HTMLAttributes<HTMLDivElement> {
    /**
     * Thông báo chính khi không có dữ liệu (Message property in Figma)
     * @default 'Chưa có dữ liệu'
     */
    message?: React.ReactNode;
    /**
     * Mô tả phụ chi tiết bổ sung bên dưới thông báo chính
     */
    description?: React.ReactNode;
    /**
     * Hình ảnh hoặc biểu tượng placeholder tùy chỉnh
     */
    image?: React.ReactNode;
    /**
     * Style tùy chỉnh cho vùng chứa hình ảnh
     */
    imageStyle?: React.CSSProperties;
    /**
     * Thành phần bổ sung (nút bấm kêu gọi hành động, link tạo mới...)
     */
    extra?: React.ReactNode;
    /**
     * Nội dung tuỳ biến bên trong Empty
     */
    children?: React.ReactNode;
}
//# sourceMappingURL=Empty.types.d.ts.map