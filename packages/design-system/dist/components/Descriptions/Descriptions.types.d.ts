import React from 'react';
export type DescriptionsLayout = 'horizontal' | 'vertical';
export type DescriptionsSize = 'small' | 'medium';
export interface DescriptionsItemProps {
    /**
     * Nhãn miêu tả của thuộc tính
     */
    label?: React.ReactNode;
    /**
     * Số cột mà item chiếm dụng (mặc định 1)
     */
    span?: number;
    /**
     * Nội dung giá trị
     */
    children?: React.ReactNode;
    /**
     * Class tùy chỉnh
     */
    className?: string;
    /**
     * Inline style tùy chỉnh
     */
    style?: React.CSSProperties;
}
export interface DescriptionsItemType {
    key?: string | number;
    label?: React.ReactNode;
    span?: number;
    children?: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
}
export interface DescriptionsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /**
     * Tiêu đề của bảng mô tả
     */
    title?: React.ReactNode;
    /**
     * Nội dung bổ sung ở góc phải (nút bấm, link...)
     */
    extra?: React.ReactNode;
    /**
     * Bố cục nhãn và giá trị: ngang (horizontal) hoặc dọc (vertical)
     * @default 'horizontal'
     */
    layout?: DescriptionsLayout;
    /**
     * Kích thước padding và font chữ
     * @default 'medium'
     */
    size?: DescriptionsSize;
    /**
     * Hiển thị viền dạng bảng
     * @default false
     */
    bordered?: boolean;
    /**
     * Số lượng cột hiển thị trong một hàng (mặc định 3)
     * @default 3
     */
    column?: number;
    /**
     * Hiển thị dấu hai chấm sau nhãn trong layout horizontal
     * @default true
     */
    colon?: boolean;
    /**
     * Danh sách items dưới dạng mảng dữ liệu (thay vì children Descriptions.Item)
     */
    items?: DescriptionsItemType[];
    /**
     * Children có thể là các `<Descriptions.Item />`
     */
    children?: React.ReactNode;
}
//# sourceMappingURL=Descriptions.types.d.ts.map