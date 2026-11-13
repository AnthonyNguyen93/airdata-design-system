import * as React from 'react';
export type StepStatus = 'wait' | 'process' | 'finish' | 'error';
export type StepsDirection = 'horizontal' | 'vertical';
export type StepsSize = 'small' | 'medium' | 'sm' | 'md';
export interface StepItem {
    title: React.ReactNode;
    subTitle?: React.ReactNode;
    description?: React.ReactNode;
    status?: StepStatus;
    icon?: React.ReactNode;
    disabled?: boolean;
}
export interface StepsProps {
    /** Chỉ số bước hiện tại (0-based index) */
    current?: number;
    /** Danh sách các bước cấu hình */
    items?: StepItem[];
    /** Hướng hiển thị ('horizontal' hoặc 'vertical', mặc định 'horizontal') */
    direction?: StepsDirection;
    /** Kích thước icon các bước ('small' | 'medium', mặc định 'medium') */
    size?: StepsSize;
    /** Trạng thái áp dụng cho bước hiện tại ('process' | 'error', mặc định 'process') */
    status?: StepStatus;
    /** Callback khi người dùng chuyển bước (nếu có cho phép tương tác) */
    onChange?: (current: number) => void;
    className?: string;
    style?: React.CSSProperties;
}
//# sourceMappingURL=Steps.types.d.ts.map