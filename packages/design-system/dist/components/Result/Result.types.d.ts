import * as React from 'react';
export type ResultStatus = 'success' | 'error' | 'warning' | 'info' | '404' | '403' | '500';
export interface ResultProps {
    /** Trạng thái kết quả hiển thị ('success' | 'error' | 'warning' | 'info' | '404' | '403' | '500', mặc định 'info') */
    status?: ResultStatus;
    /** Tiêu đề chính của kết quả */
    title?: React.ReactNode;
    /** Mô tả phụ hoặc hướng dẫn tiếp theo */
    subTitle?: React.ReactNode;
    /** Biểu tượng tùy biến thay thế cho biểu tượng trạng thái mặc định */
    icon?: React.ReactNode;
    /** Các nút thao tác bổ sung (ví dụ: Tiếp tục, Thử lại, Về trang chủ) */
    extra?: React.ReactNode;
    /** Nội dung bổ sung dưới phần extra (ví dụ: tóm tắt chi tiết hóa đơn, thông tin đặt chỗ) */
    children?: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
    /** WAI-ARIA role (tùy chọn, KHÔNG mặc định role="alert" cho Result tĩnh) */
    role?: string;
}
//# sourceMappingURL=Result.types.d.ts.map