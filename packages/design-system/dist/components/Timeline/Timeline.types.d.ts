import React from 'react';
export type TimelineMode = 'left' | 'right' | 'alternate';
export type TimelineItemStatus = 'completed' | 'in-progress' | 'pending' | 'failed' | 'warning';
export interface TimelineItemProps {
    /**
     * Màu sắc chủ đạo của điểm mốc (primary | success | warning | error | gray hoặc mã màu CSS)
     * @default 'primary'
     */
    color?: 'primary' | 'success' | 'warning' | 'error' | 'gray' | string;
    /**
     * Điểm mốc tùy chỉnh (icon, ký tự hoặc phần tử React)
     */
    dot?: React.ReactNode;
    /**
     * Trạng thái tiến trình giúp truyền đạt ngữ nghĩa không chỉ qua màu sắc (Accessibility)
     */
    status?: TimelineItemStatus;
    /**
     * Nhãn văn bản trạng thái hiển thị rõ ràng hoặc cho bộ đọc màn hình
     */
    statusText?: string;
    /**
     * Nhãn thời gian hoặc thông tin phụ hiển thị ở phía đối diện
     */
    label?: React.ReactNode;
    /**
     * Vị trí item trong chế độ alternate ('left' | 'right')
     */
    position?: 'left' | 'right';
    /**
     * Nội dung chi tiết sự kiện
     */
    children?: React.ReactNode;
    /**
     * Class tùy chỉnh
     */
    className?: string;
    /**
     * Style tùy chỉnh
     */
    style?: React.CSSProperties;
}
export interface TimelineItemType extends TimelineItemProps {
    key?: string | number;
}
export interface TimelineProps extends React.HTMLAttributes<HTMLUListElement> {
    /**
     * Chế độ bố cục vị trí điểm mốc và nội dung
     * @default 'left'
     */
    mode?: TimelineMode;
    /**
     * Trạng thái hiển thị mục đang chờ tiếp theo ở cuối tiến trình
     */
    pending?: boolean | React.ReactNode;
    /**
     * Điểm mốc cho mục pending
     */
    pendingDot?: React.ReactNode;
    /**
     * Đảo ngược thứ tự hiển thị của các mốc thời gian
     * @default false
     */
    reverse?: boolean;
    /**
     * Mảng danh sách mốc thời gian dạng dữ liệu
     */
    items?: TimelineItemType[];
    /**
     * Các phần tử `<Timeline.Item />` thủ công
     */
    children?: React.ReactNode;
}
//# sourceMappingURL=Timeline.types.d.ts.map