import * as React from 'react';
import {
  DatePicker,
  Button,
  DateRangeValue,
  createLocalDate,
  formatDisplayDate,
} from '@airdata/design-system';

export function DatePickerShowcase() {
  // 1. Single Date
  const [singleDate, setSingleDate] = React.useState<Date | null>(() =>
    createLocalDate(2026, 10, 6)
  );

  // 2. Date Range
  const [dateRange, setDateRange] = React.useState<DateRangeValue>(() => [
    createLocalDate(2026, 10, 6),
    createLocalDate(2026, 10, 15),
  ]);

  // 3. Min/Max Bounded Date
  const minBoundary = React.useMemo(() => createLocalDate(2026, 10, 1), []);
  const maxBoundary = React.useMemo(() => createLocalDate(2026, 10, 20), []);
  const [boundedDate, setBoundedDate] = React.useState<Date | null>(() =>
    createLocalDate(2026, 10, 10)
  );

  // 4. Leap Year test date
  const [leapDate, setLeapDate] = React.useState<Date | null>(() =>
    createLocalDate(2024, 1, 29) // 29/02/2024 (Leap Year)
  );

  return (
    <div
      style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '32px',
        backgroundColor: '#FFFFFF',
        borderRadius: '8px',
        border: '1px solid var(--ds-color-border-subtle, #E2E8F0)',
      }}
    >
      <div style={{ marginBottom: '28px', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', fontWeight: 700, color: '#0F172A' }}>
          Airdata DatePicker — Component Showcase & Test Suite
        </h2>
        <p style={{ margin: 0, fontSize: '14px', color: '#64748B' }}>
          Trình diễn và kiểm thử toàn diện DatePicker: Single Date, Date Range, Ràng buộc Min/Max, Ngày nhuận, và Trạng thái tương tác.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '28px' }}>
        {/* Case 1: Single Date Mode */}
        <div style={{ padding: '20px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#F8FAFC' }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: 600 }}>
            1. Single Date Mode (Tiêu chuẩn)
          </h3>
          <DatePicker
            id="datepicker-single"
            label="Chọn ngày bay"
            value={singleDate}
            onChange={setSingleDate}
            helperText="Định dạng chuẩn: dd/mm/yyyy"
            size="md"
            clearable={true}
          />
          <div style={{ marginTop: '12px', fontSize: '13px', color: '#64748B' }}>
            <strong>Giá trị chọn:</strong> <span id="single-date-state">{formatDisplayDate(singleDate) || '(chưa chọn)'}</span>
          </div>
          <div style={{ marginTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              id="btn-set-external-date"
              onClick={() => setSingleDate(createLocalDate(2026, 10, 25))}
              style={{
                padding: '4px 8px',
                borderRadius: '4px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              Đặt 25/11/2026 từ ngoài
            </button>
            <button
              type="button"
              id="btn-clear-external-date"
              onClick={() => setSingleDate(null)}
              style={{
                padding: '4px 8px',
                borderRadius: '4px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              Xóa từ ngoài (null)
            </button>
          </div>
        </div>

        {/* Case 2: Date Range Mode */}
        <div style={{ padding: '20px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#F8FAFC' }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: 600 }}>
            2. Date Range Mode (Khoảng thời gian)
          </h3>
          <DatePicker
            id="datepicker-range"
            mode="range"
            label="Kỳ hạch toán / hóa đơn"
            value={dateRange}
            onChange={setDateRange}
            helperText="Click ngày bắt đầu, sau đó click ngày kết thúc"
            size="md"
            clearable={true}
          />
          <div style={{ marginTop: '12px', fontSize: '13px', color: '#64748B' }}>
            <strong>Khoảng chọn:</strong>{' '}
            <span id="range-date-state">
              {dateRange && dateRange[0] && dateRange[1]
                ? `${formatDisplayDate(dateRange[0])} – ${formatDisplayDate(dateRange[1])}`
                : dateRange && dateRange[0]
                ? `${formatDisplayDate(dateRange[0])} – ...`
                : '(chưa chọn)'}
            </span>
          </div>
        </div>

        {/* Case 3: Min / Max Date Boundaries */}
        <div style={{ padding: '20px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#F8FAFC' }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: 600 }}>
            3. Giới hạn Min / Max (01/11/2026 – 20/11/2026)
          </h3>
          <DatePicker
            id="datepicker-minmax"
            label="Ngày trong tháng 11"
            value={boundedDate}
            onChange={setBoundedDate}
            minDate={minBoundary}
            maxDate={maxBoundary}
            helperText="Chỉ được chọn từ 01/11/2026 đến 20/11/2026"
            size="md"
          />
          <div style={{ marginTop: '12px', fontSize: '13px', color: '#64748B' }}>
            <strong>Giá trị chọn:</strong> <span id="minmax-date-state">{formatDisplayDate(boundedDate) || '(chưa chọn)'}</span>
          </div>
        </div>

        {/* Case 4: Leap Year Validation */}
        <div style={{ padding: '20px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#F8FAFC' }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: 600 }}>
            4. Kiểm tra Ngày nhuận (29/02/2024 vs 2025)
          </h3>
          <DatePicker
            id="datepicker-leap"
            label="Ngày năm nhuận"
            value={leapDate}
            onChange={setLeapDate}
            helperText="Năm nhuận 2024 có 29 ngày trong Tháng 2"
            size="md"
          />
          <div style={{ marginTop: '12px', fontSize: '13px', color: '#64748B' }}>
            <strong>Giá trị chọn:</strong> {formatDisplayDate(leapDate) || '(chưa chọn)'}
          </div>
          <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
            <button
              type="button"
              id="btn-test-leap-2024"
              onClick={() => setLeapDate(createLocalDate(2024, 1, 29))}
              style={{
                padding: '6px 12px',
                borderRadius: '4px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              Đặt về 29/02/2024 (Nhuận)
            </button>
            <button
              type="button"
              id="btn-test-leap-2025"
              onClick={() => setLeapDate(createLocalDate(2025, 1, 28))}
              style={{
                padding: '6px 12px',
                borderRadius: '4px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              Đặt về 28/02/2025 (Thường)
            </button>
          </div>
        </div>

        {/* Case 5: Disabled State */}
        <div style={{ padding: '20px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#F8FAFC' }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: 600 }}>
            5. Trạng thái Vô hiệu hóa (Disabled)
          </h3>
          <DatePicker
            id="datepicker-disabled"
            label="Trường bị khóa"
            value={createLocalDate(2026, 10, 6)}
            disabled={true}
            helperText="Không thể tương tác khi disabled"
            size="md"
          />
        </div>

        {/* Case 6: Invalid State with Error */}
        <div style={{ padding: '20px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#F8FAFC' }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: 600 }}>
            6. Trạng thái Báo lỗi (Invalid)
          </h3>
          <DatePicker
            id="datepicker-invalid"
            label="Ngày phát hành vé"
            value={null}
            invalid={true}
            errorMessage="Ngày khởi hành không được để trống."
            size="md"
          />
        </div>
      </div>
    </div>
  );
}
