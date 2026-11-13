import * as React from 'react';
export type TagColor = 'magenta' | 'volcano' | 'red' | 'orange' | 'gold' | 'lime';
export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
    /**
     * 6 màu chuẩn theo đặc tả Figma 4085:11581:
     * 'magenta' | 'volcano' | 'red' | 'orange' | 'gold' | 'lime'
     * Mặc định: 'volcano'
     */
    color?: TagColor;
    /**
     * Icon tùy chọn hiển thị phía trước nhãn thẻ.
     */
    icon?: React.ReactNode;
    /**
     * Cho phép đóng / xóa thẻ (hiển thị nút đóng x).
     * Mặc định: false
     */
    closable?: boolean;
    /**
     * Accessible name cho nút đóng (mặc định: 'Đóng thẻ').
     */
    closeAriaLabel?: string;
    /**
     * Custom icon thay thế cho icon đóng mặc định.
     */
    closeIcon?: React.ReactNode;
    /**
     * Trạng thái vô hiệu hóa.
     */
    disabled?: boolean;
    /**
     * Trạng thái hiển thị (dùng khi controlled).
     */
    visible?: boolean;
    /**
     * Callback khi người dùng nhấn nút đóng bằng chuột hoặc phím (Enter/Space).
     */
    onClose?: (e: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>) => void;
    /**
     * Nội dung nhãn của thẻ.
     */
    children?: React.ReactNode;
    /**
     * Custom CSS class name.
     */
    className?: string;
    /**
     * Custom inline styles.
     */
    style?: React.CSSProperties;
}
//# sourceMappingURL=Tag.types.d.ts.map