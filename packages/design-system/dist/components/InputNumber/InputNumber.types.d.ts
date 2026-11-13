import * as React from 'react';
export type InputNumberSize = 'small' | 'medium' | 'large' | 'sm' | 'md' | 'lg';
export interface InputNumberProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'value' | 'defaultValue' | 'onChange' | 'prefix'> {
    /**
     * Giá trị số hiện tại (chế độ controlled).
     * Hỗ trợ số dương, số âm, số 0 và rỗng (null).
     */
    value?: number | null;
    /**
     * Giá trị số mặc định (chế độ uncontrolled).
     */
    defaultValue?: number | null;
    /**
     * Kích thước ô nhập số:
     * - 'small' | 'sm' (24px)
     * - 'medium' | 'md' (32px, mặc định)
     * - 'large' | 'lg' (40px)
     */
    size?: InputNumberSize;
    /**
     * Giá trị tối thiểu.
     */
    min?: number;
    /**
     * Giá trị tối đa.
     */
    max?: number;
    /**
     * Bước nhảy khi tăng/giảm (mặc định: 1).
     * Hỗ trợ số thập phân (vd: 0.1, 0.01).
     */
    step?: number;
    /**
     * Số chữ số thập phân làm tròn (precision).
     */
    precision?: number;
    /**
     * Tiền tố hiển thị bên trong ô nhập (vd: "$", "+", "₫").
     */
    prefix?: React.ReactNode;
    /**
     * Hậu tố hiển thị bên trong ô nhập.
     */
    suffix?: React.ReactNode;
    /**
     * Khối addon hiển thị trước khung nhập (bên ngoài).
     */
    addonBefore?: React.ReactNode;
    /**
     * Khối addon hiển thị sau khung nhập (bên ngoài).
     */
    addonAfter?: React.ReactNode;
    /**
     * Ẩn các nút tăng/giảm (+/- hoặc up/down).
     * Mặc định: false
     */
    controls?: boolean;
    /**
     * Trạng thái vô hiệu hóa toàn bộ điều khiển.
     */
    disabled?: boolean;
    /**
     * Trạng thái chỉ đọc (không cho chỉnh sửa hay tăng giảm).
     */
    readOnly?: boolean;
    /**
     * Callback khi giá trị số thay đổi hợp lệ hoặc bị xóa rỗng (null).
     */
    onChange?: (value: number | null) => void;
    /**
     * Callback khi người dùng nhấn Enter hoặc blur để xác nhận giá trị.
     */
    onPressEnter?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    /**
     * Accessible name cho input khi không có label bên ngoài.
     */
    'aria-label'?: string;
    /**
     * Custom CSS class name cho container.
     */
    className?: string;
    /**
     * Custom CSS class name cho thẻ <input>.
     */
    inputClassName?: string;
    /**
     * Custom inline styles.
     */
    style?: React.CSSProperties;
}
//# sourceMappingURL=InputNumber.types.d.ts.map