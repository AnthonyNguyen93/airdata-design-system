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
     * Giá trị tối thiểu (min bound).
     *
     * Chính sách an toàn & ưu tiên (Safety & Invariant Policy):
     * Bất biến khoảng [min, max] được ưu tiên tuyệt đối. Giá trị sau khi làm tròn
     * hoặc xử lý qua bất kỳ thao tác nào (stepper, blur, Enter) không bao giờ được
     * nhỏ hơn min. Nếu cấu hình precision xung đột (khoảng [min, max] quá hẹp, không
     * chứa bất kỳ bội số nào của 10^-precision), giá trị sẽ được kẹp chặt chẽ về min/max
     * và giữ nguyên độ chính xác thực tế của biên, tuyệt đối không làm tròn vượt ra ngoài.
     */
    min?: number;
    /**
     * Giá trị tối đa (max bound).
     *
     * Chính sách an toàn & ưu tiên (Safety & Invariant Policy):
     * Bất biến khoảng [min, max] được ưu tiên tuyệt đối. Giá trị sau khi làm tròn
     * hoặc xử lý qua bất kỳ thao tác nào không bao giờ được vượt quá max.
     */
    max?: number;
    /**
     * Bước nhảy khi tăng/giảm (mặc định: 1).
     * Hỗ trợ số thập phân (vd: 0.1, 0.01) với thuật toán cộng trừ chính xác tránh sai số nhị phân IEEE 754.
     */
    step?: number;
    /**
     * Số chữ số thập phân làm tròn (precision).
     *
     * Chính sách làm tròn & xử lý biên (Rounding & Boundary Policy):
     * 1. Khi tồn tại điểm lưới precision trong [min, max], giá trị được làm tròn tới điểm lưới gần nhất
     *    mà không được vượt quá max hoặc nhỏ hơn min.
     * 2. Nếu làm tròn thông thường vượt max, giá trị sẽ kẹp về điểm lưới lớn nhất <= max.
     * 3. Nếu làm tròn thông thường nhỏ hơn min, giá trị sẽ kẹp về điểm lưới nhỏ nhất >= min.
     * 4. Khi cấu hình khoảng [min, max] quá hẹp không biểu diễn được số nào với precision đã chọn
     *    (vd: [1.02, 1.08] với precision=1), bất biến an toàn [min, max] được bảo toàn tuyệt đối,
     *    kẹp về biên min hoặc max thay vì làm tròn ra ngoài (1.0 hay 1.1).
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
     * Khi disabled=true, component tuyệt đối không commit giá trị hoặc phát callback onChange
     * qua bất kỳ tương tác nào: blur, phím Enter, cụm nút stepper hay phím điều hướng mũi tên.
     */
    disabled?: boolean;
    /**
     * Trạng thái chỉ đọc (không cho chỉnh sửa hay tăng giảm).
     * Khi readOnly=true, component cho phép focus xem nhưng tuyệt đối không commit giá trị hoặc
     * phát callback onChange qua bất kỳ tương tác nào: blur, phím Enter, cụm nút stepper hay
     * phím điều hướng mũi tên.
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