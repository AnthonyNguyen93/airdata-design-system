import * as React from 'react';
export type CollapseActiveKey = string | number | (string | number)[];
export interface CollapseItemType {
    key: string | number;
    label: React.ReactNode;
    children?: React.ReactNode;
    disabled?: boolean;
    extra?: React.ReactNode;
    showArrow?: boolean;
    className?: string;
    style?: React.CSSProperties;
}
export interface CollapseProps {
    /** Danh sách các panel collapse theo định dạng cấu hình items */
    items?: CollapseItemType[];
    /** React children khi sử dụng Collapse.Panel cú pháp lồng nhau */
    children?: React.ReactNode;
    /** Key của các panel đang mở (chế độ controlled) */
    activeKey?: CollapseActiveKey;
    /** Key của các panel mở mặc định ban đầu (chế độ uncontrolled) */
    defaultActiveKey?: CollapseActiveKey;
    /** Callback kích hoạt khi thay đổi trạng thái mở/đóng panel */
    onChange?: (activeKeys: CollapseActiveKey) => void;
    /** Chế độ Accordion: chỉ cho phép mở tối đa 1 panel tại một thời điểm */
    accordion?: boolean;
    /** Chế độ không viền viền ngoài và ngăn cách */
    borderless?: boolean;
    /** Vị trí biểu tượng mũi tên mở rộng ('start' hoặc 'end', mặc định 'start') */
    expandIconPosition?: 'start' | 'end';
    /** Tùy biến icon mở rộng */
    expandIcon?: (props: {
        isOpen: boolean;
        disabled?: boolean;
    }) => React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
}
export interface CollapsePanelProps {
    key?: string | number;
    header: React.ReactNode;
    children?: React.ReactNode;
    disabled?: boolean;
    extra?: React.ReactNode;
    showArrow?: boolean;
    className?: string;
    style?: React.CSSProperties;
}
//# sourceMappingURL=Collapse.types.d.ts.map