import * as React from 'react';
export type AvatarSize = 'small' | 'medium' | 'large' | 'custom' | number;
export type AvatarShape = 'circle' | 'square';
export type AvatarType = 'text' | 'icon' | 'image';
export type AvatarBadge = 'none' | 'dot' | 'numeric';
export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
    /**
     * Kích thước của Avatar.
     * - 'small' (24px)
     * - 'medium' (32px, mặc định)
     * - 'large' (40px)
     * - 'custom' hoặc số nguyên pixels (vd: 64)
     */
    size?: AvatarSize;
    /**
     * Hình dạng Avatar: 'circle' (tròn) hoặc 'square' (bo góc nhẹ 2px).
     * Mặc định: 'circle'
     */
    shape?: AvatarShape;
    /**
     * Đường dẫn ảnh đại diện.
     */
    src?: string;
    /**
     * Danh sách srcset cho ảnh responsive.
     */
    srcSet?: string;
    /**
     * Văn bản thay thế cho ảnh (accessible name).
     * Nếu để trống hoặc alt="", avatar được đánh dấu là ảnh trang trí (aria-hidden="true").
     */
    alt?: string;
    /**
     * Icon tùy biến khi type="icon" hoặc fallback khi ảnh lỗi.
     */
    icon?: React.ReactNode;
    /**
     * Chữ viết tắt (initials) hiển thị khi không có ảnh (vd: "AN", "ĐA").
     * Tự động trích xuất nếu truyền chuỗi họ tên qua children.
     */
    initials?: string;
    /**
     * Huy hiệu trạng thái: 'none', 'dot' (chấm đỏ), 'numeric' (số lượng).
     * Mặc định: 'none'
     */
    badge?: AvatarBadge;
    /**
     * Số lượng hiển thị khi badge="numeric".
     * Tự động hiển thị "99+" nếu count > 99.
     */
    count?: number | string;
    /**
     * Callback khi ảnh tải lỗi. Cho phép tự xử lý fallback.
     */
    onError?: (e: React.SyntheticEvent<HTMLImageElement, Event>) => boolean | void;
    /**
     * Nội dung con (chữ initials hoặc icon).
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
//# sourceMappingURL=Avatar.types.d.ts.map