import * as React from 'react';
export type DividerType = 'horizontal' | 'vertical';
export type DividerOrientation = 'left' | 'center' | 'right';
export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
    /**
     * Hướng phân cách: 'horizontal' (ngang) hoặc 'vertical' (dọc)
     * @default 'horizontal'
     */
    type?: DividerType;
    /**
     * Kiểu đường phân cách nét đứt (dashed)
     * @default false
     */
    dashed?: boolean;
    /**
     * Vị trí của nhãn/tiêu đề trên đường phân cách ngang
     * @default 'center'
     */
    orientation?: DividerOrientation;
    /**
     * Khoảng cách lề từ mép tới text (khi orientation là left hoặc right)
     */
    orientationMargin?: string | number;
    /**
     * Sử dụng kiểu chữ bình thường (không in đậm)
     * @default false
     */
    plain?: boolean;
    /**
     * Tiêu đề / nhãn nằm giữa đường phân cách
     */
    children?: React.ReactNode;
}
//# sourceMappingURL=Divider.types.d.ts.map