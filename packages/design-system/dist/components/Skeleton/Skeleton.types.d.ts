import * as React from 'react';
export interface SkeletonAvatarProps {
    shape?: 'circle' | 'square';
    size?: 'small' | 'default' | 'large' | number;
    className?: string;
    style?: React.CSSProperties;
}
export interface SkeletonTitleProps {
    width?: string | number;
    className?: string;
    style?: React.CSSProperties;
}
export interface SkeletonParagraphProps {
    rows?: number;
    width?: string | number | (string | number)[];
    className?: string;
    style?: React.CSSProperties;
}
export interface SkeletonButtonProps {
    active?: boolean;
    block?: boolean;
    size?: 'small' | 'default' | 'large';
    shape?: 'default' | 'round' | 'circle';
    className?: string;
    style?: React.CSSProperties;
}
export interface SkeletonInputProps {
    active?: boolean;
    block?: boolean;
    size?: 'small' | 'default' | 'large';
    className?: string;
    style?: React.CSSProperties;
}
export interface SkeletonImageProps {
    active?: boolean;
    className?: string;
    style?: React.CSSProperties;
}
export interface SkeletonNodeProps {
    active?: boolean;
    className?: string;
    style?: React.CSSProperties;
    children?: React.ReactNode;
}
export interface SkeletonProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /**
     * Bật hiệu ứng chuyển động nhấp nháy/pulse
     * @default true
     */
    active?: boolean;
    /**
     * Trạng thái đang tải. Nếu false, component sẽ hiển thị children thực tế
     * @default true
     */
    loading?: boolean;
    /**
     * Hiển thị placeholder hình đại diện (Avatar)
     * @default false
     */
    avatar?: boolean | SkeletonAvatarProps;
    /**
     * Hiển thị placeholder thanh tiêu đề (Title)
     * @default true
     */
    title?: boolean | SkeletonTitleProps;
    /**
     * Hiển thị placeholder các dòng đoạn văn (Paragraph)
     * @default true
     */
    paragraph?: boolean | SkeletonParagraphProps;
    /**
     * Nội dung thực tế được hiển thị khi loading={false}
     */
    children?: React.ReactNode;
}
//# sourceMappingURL=Skeleton.types.d.ts.map