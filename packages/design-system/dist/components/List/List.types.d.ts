import React from 'react';
export type ListSize = 'small' | 'medium' | 'large';
export interface ListItemMetaProps {
    /**
     * Biểu tượng hoặc ảnh đại diện ở đầu item
     */
    avatar?: React.ReactNode;
    /**
     * Tiêu đề chính của item
     */
    title?: React.ReactNode;
    /**
     * Nội dung miêu tả phụ bên dưới tiêu đề
     */
    description?: React.ReactNode;
    /**
     * Class tùy chỉnh
     */
    className?: string;
    /**
     * Style tùy chỉnh
     */
    style?: React.CSSProperties;
}
export interface ListItemProps extends React.HTMLAttributes<HTMLLIElement> {
    /**
     * Danh sách nút hoặc link thao tác ở cuối item (ví dụ: Sửa, Xóa, Xem)
     */
    actions?: React.ReactNode[];
    /**
     * Nội dung bổ sung hiển thị bên phải item
     */
    extra?: React.ReactNode;
    /**
     * Nội dung chính của item
     */
    children?: React.ReactNode;
}
export interface ListProps<T = any> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /**
     * Mảng nguồn dữ liệu danh sách
     */
    dataSource?: T[];
    /**
     * Hàm render từng item từ `dataSource`
     */
    renderItem?: (item: T, index: number) => React.ReactNode;
    /**
     * Header tiêu đề phía trên danh sách
     */
    header?: React.ReactNode;
    /**
     * Footer chân trang danh sách
     */
    footer?: React.ReactNode;
    /**
     * Vùng nút xem thêm / tải thêm dữ liệu (ví dụ: nút "Xem thêm")
     */
    loadMore?: React.ReactNode;
    /**
     * Hiển thị viền bọc xung quanh danh sách
     * @default false
     */
    bordered?: boolean;
    /**
     * Hiển thị đường kẻ phân cách giữa các item
     * @default true
     */
    split?: boolean;
    /**
     * Kích thước padding và mật độ của danh sách
     * @default 'large'
     */
    size?: ListSize;
    /**
     * Trạng thái đang tải danh sách
     */
    loading?: boolean;
    /**
     * Nội dung hiển thị khi danh sách trống không có dữ liệu
     */
    emptyText?: React.ReactNode;
    /**
     * Children chứa các `<List.Item />` thủ công nếu không dùng `dataSource`
     */
    children?: React.ReactNode;
}
//# sourceMappingURL=List.types.d.ts.map