import * as React from 'react';
export type DrawerPlacement = 'right' | 'left' | 'top' | 'bottom';
export interface DrawerProps {
    /** Trạng thái hiển thị ngăn kéo Drawer (chế độ controlled) */
    open?: boolean;
    /** Trạng thái hiển thị mặc định ban đầu (chế độ uncontrolled) */
    defaultOpen?: boolean;
    /** Callback kích hoạt khi Drawer yêu cầu đóng (bấm nút đóng, click backdrop, nhấn phím Escape) */
    onClose?: () => void;
    /** Tiêu đề của Drawer */
    title?: React.ReactNode;
    /** Vị trí trượt ra của Drawer ('right' | 'left' | 'top' | 'bottom', mặc định 'right') */
    placement?: DrawerPlacement;
    /** Chiều rộng Drawer (khi placement='right' hoặc 'left', mặc định 380px) */
    width?: number | string;
    /** Chiều cao Drawer (khi placement='top' hoặc 'bottom', mặc định 380px) */
    height?: number | string;
    /** Hiển thị nút đóng x ở góc trên bên phải (mặc định true) */
    closable?: boolean;
    /** Custom icon cho nút đóng */
    closeIcon?: React.ReactNode;
    /** Hiển thị lớp phủ mờ backdrop (mặc định true) */
    mask?: boolean;
    /** Cho phép đóng Drawer khi click vào lớp phủ backdrop (mặc định true) */
    maskClosable?: boolean;
    /** Cho phép nhấn phím Escape để đóng Drawer (mặc định true) */
    keyboard?: boolean;
    /** Nội dung chân trang footer tùy biến */
    footer?: React.ReactNode;
    /** Khối nội dung phụ bổ sung cạnh tiêu đề trong header */
    extra?: React.ReactNode;
    /** Callback khi người dùng nhấn nút xác nhận mặc định */
    onConfirm?: () => void;
    /** Callback khi người dùng nhấn nút hủy mặc định */
    onCancel?: () => void;
    /** Nhãn nút xác nhận mặc định (mặc định 'Xác nhận' theo Figma 4085:10460) */
    confirmText?: React.ReactNode;
    /** Nhãn nút hủy mặc định (mặc định 'Hủy' theo Figma 4085:10460) */
    cancelText?: React.ReactNode;
    /** Hiển thị trạng thái đang xử lý loading trên nút xác nhận */
    confirmLoading?: boolean;
    /** Ref phần tử nhận focus ban đầu khi mở */
    initialFocusRef?: React.RefObject<HTMLElement>;
    /** Ref phần tử kích hoạt nhận lại focus sau khi đóng */
    triggerRef?: React.RefObject<HTMLElement>;
    /** Tự động unmount DOM nội dung khi Drawer đóng (mặc định true) */
    destroyOnClose?: boolean;
    children?: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
    'aria-label'?: string;
    'aria-labelledby'?: string;
    'aria-describedby'?: string;
}
//# sourceMappingURL=Drawer.types.d.ts.map