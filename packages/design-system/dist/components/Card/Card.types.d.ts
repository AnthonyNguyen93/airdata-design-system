import * as React from 'react';
export type CardSize = 'small' | 'medium' | 'sm' | 'md';
export interface CardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /**
     * Kích thước card: 'small'/'sm' (padding 16px) hoặc 'medium'/'md' (padding 24px)
     * @default 'medium'
     */
    size?: CardSize;
    /**
     * Có viền bao quanh card hay không
     * @default true
     */
    bordered?: boolean;
    /**
     * Hiệu ứng đổ bóng nhẹ khi di chuột qua
     * @default false
     */
    hoverable?: boolean;
    /**
     * Tiêu đề chính của Card
     */
    title?: React.ReactNode;
    /**
     * Tiêu đề phụ của Card
     */
    subtitle?: React.ReactNode;
    /**
     * Khu vực hành động / liên kết ở góc trên bên phải header (Action label / link)
     */
    extra?: React.ReactNode;
    /**
     * Phần hình ảnh / media bìa ở trên cùng Card
     */
    cover?: React.ReactNode;
    /**
     * Thanh hành động ở chân Card (danh sách các nút / icon)
     */
    actions?: React.ReactNode[];
    /**
     * Style tùy chỉnh cho vùng header
     */
    headStyle?: React.CSSProperties;
    /**
     * Style tùy chỉnh cho vùng body
     */
    bodyStyle?: React.CSSProperties;
    /**
     * Nội dung bên trong Card
     */
    children?: React.ReactNode;
}
export interface CardMetaProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    avatar?: React.ReactNode;
    title?: React.ReactNode;
    description?: React.ReactNode;
}
//# sourceMappingURL=Card.types.d.ts.map