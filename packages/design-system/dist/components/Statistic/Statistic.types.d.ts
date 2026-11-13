import React from 'react';
export type StatisticTrend = 'up' | 'down';
export interface StatisticProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'prefix'> {
    /**
     * Tiêu đề của chỉ số thống kê
     */
    title?: React.ReactNode;
    /**
     * Giá trị thống kê (hỗ trợ số, số 0, số âm hoặc chuỗi định dạng)
     */
    value?: number | string;
    /**
     * Độ chính xác số thập phân (nếu value là number)
     */
    precision?: number;
    /**
     * Ký tự phân cách phần thập phân (mặc định ',')
     */
    decimalSeparator?: string;
    /**
     * Ký tự phân cách hàng nghìn (mặc định '.')
     */
    groupSeparator?: string;
    /**
     * Hàm tùy biến định dạng giá trị hiển thị
     */
    formatter?: (value: number | string) => React.ReactNode;
    /**
     * Ký tự hoặc biểu tượng tiền tố (ví dụ: '₫', '$', icon)
     */
    prefix?: React.ReactNode;
    /**
     * Ký tự hoặc biểu tượng hậu tố (ví dụ: '.00', '%', 'vé', 'khách')
     */
    suffix?: React.ReactNode;
    /**
     * Chiều hướng tăng giảm của chỉ số
     */
    trend?: StatisticTrend;
    /**
     * Giá trị phần trăm / chỉ số biến động xu hướng (ví dụ: '+12.5%', '70.5%')
     */
    trendValue?: React.ReactNode;
    /**
     * Nhãn miêu tả xu hướng (ví dụ: 'so với tuần trước', 'Account Balance (CNY)')
     */
    trendLabel?: React.ReactNode;
    /**
     * Nút thao tác bổ sung hoặc liên kết phụ
     */
    extra?: React.ReactNode;
    /**
     * Trạng thái đang tải chỉ số
     */
    loading?: boolean;
    /**
     * Tùy chỉnh style cho phần hiển thị giá trị
     */
    valueStyle?: React.CSSProperties;
}
//# sourceMappingURL=Statistic.types.d.ts.map