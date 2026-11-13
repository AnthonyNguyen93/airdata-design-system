import * as React from 'react';
export type SegmentedSize = 'small' | 'medium' | 'large';
export type SegmentedValue = string | number;
export interface SegmentedOptionObject {
    /**
     * Giá trị định danh của lựa chọn.
     */
    value: SegmentedValue;
    /**
     * Nhãn hiển thị của lựa chọn.
     */
    label: React.ReactNode;
    /**
     * Icon hiển thị trước nhãn.
     */
    icon?: React.ReactNode;
    /**
     * Trạng thái vô hiệu hóa của riêng lựa chọn này.
     */
    disabled?: boolean;
    /**
     * Custom CSS class cho lựa chọn này.
     */
    className?: string;
    /**
     * Custom title tooltip khi rê chuột.
     */
    title?: string;
}
export type SegmentedOption = SegmentedValue | SegmentedOptionObject;
export interface SegmentedProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    /**
     * Danh sách các lựa chọn (mảng chuỗi/số hoặc mảng object).
     */
    options: SegmentedOption[];
    /**
     * Giá trị đang được chọn (chế độ controlled).
     */
    value?: SegmentedValue;
    /**
     * Giá trị mặc định khi khởi tạo (chế độ uncontrolled).
     */
    defaultValue?: SegmentedValue;
    /**
     * Kích thước của thanh Segmented: 'small' (26px), 'medium' (32px, mặc định), 'large' (40px).
     */
    size?: SegmentedSize;
    /**
     * Vô hiệu hóa toàn bộ nhóm Segmented.
     */
    disabled?: boolean;
    /**
     * Trải rộng 100% chiều ngang của container cha (các mục chia đều chiều rộng).
     */
    block?: boolean;
    /**
     * Callback khi giá trị lựa chọn thay đổi.
     * CHỈ phát callback khi giá trị thực sự khác giá trị hiện tại.
     */
    onChange?: (value: SegmentedValue) => void;
    /**
     * Accessible name cho nhóm lựa chọn (role="radiogroup").
     */
    'aria-label'?: string;
    /**
     * Custom CSS class name.
     */
    className?: string;
    /**
     * Custom inline styles.
     */
    style?: React.CSSProperties;
}
//# sourceMappingURL=Segmented.types.d.ts.map