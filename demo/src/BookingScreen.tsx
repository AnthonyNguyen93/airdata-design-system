import * as React from 'react';
import {
  Input,
  DatePicker,
  Button,
  DataTable,
  DataTableColumn,
  DataTableSorting,
  Badge,
  SearchIcon,
  formatDisplayDate,
  parseDisplayDate,
} from '@airdata/design-system';
import { BOOKING_SCENARIO, BookingRow } from './scenariosData';

export interface BookingScreenProps {
  dataState?: 'populated' | 'loading' | 'empty';
  targetWidth?: number;
}

export function BookingScreen({ dataState = 'populated', targetWidth = 1440 }: BookingScreenProps) {
  // Search query state
  const [searchQuery, setSearchQuery] = React.useState('');
  // Departure date state (initialized to 06/11/2026 as per scenario)
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(() =>
    parseDisplayDate(BOOKING_SCENARIO.defaultDateValue)
  );

  // Row selection
  const [selectedRowIds, setSelectedRowIds] = React.useState<string[]>(['row-1']);

  // Sorting state
  const [sorting, setSorting] = React.useState<DataTableSorting | null>({
    columnId: 'code',
    direction: 'asc',
  });

  // Pagination state
  const [currentPage, setCurrentPage] = React.useState(1);
  const isMultiPageFixture =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('fixture') === 'multipage';
  const pageSize = isMultiPageFixture ? 2 : 10;

  // Filtered rows
  const filteredRows = React.useMemo(() => {
    if (dataState === 'empty') return [];
    if (dataState === 'loading') return [];

    let list = [...BOOKING_SCENARIO.rows];

    // Filter by search text
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (r) =>
          r.code.toLowerCase().includes(q) ||
          r.passengerItinerary.toLowerCase().includes(q)
      );
    }

    // Filter by departure date if selected
    if (selectedDate) {
      const dateStr = formatDisplayDate(selectedDate);
      list = list.filter((r) => r.departureDate === dateStr);
    }

    return list;
  }, [dataState, searchQuery, selectedDate]);

  // Reset page to 1 when filters or dataState change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDate, dataState]);

  // Clamp current page when filtered items reduce
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  React.useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Status badge color mapping
  const renderStatusBadge = (status: BookingRow['status']) => {
    switch (status) {
      case 'Đã xuất vé':
        return <Badge variant="success" appearance="solid" size="sm">{status}</Badge>;
      case 'Chờ xuất vé':
        return <Badge variant="warning" appearance="subtle" size="sm">{status}</Badge>;
      case 'Đã hủy':
        return <Badge variant="error" appearance="subtle" size="sm">{status}</Badge>;
      default:
        return <Badge variant="neutral" size="sm">{status}</Badge>;
    }
  };

  // Table columns definition matching approved scenario with proper sort extractors
  const columns: DataTableColumn<BookingRow>[] = [
    {
      id: 'code',
      header: 'Mã đặt chỗ',
      accessor: 'code',
      sortable: true,
      sortValue: (row) => row.code,
      width: '130px',
    },
    {
      id: 'passengerItinerary',
      header: 'Hành khách / hành trình',
      accessor: (row) => (
        <span style={{ fontWeight: 500, color: 'var(--ds-color-text-primary, #0F172A)' }}>
          {row.passengerItinerary}
        </span>
      ),
      sortable: true,
      sortValue: (row) => row.passengerItinerary,
    },
    {
      id: 'departure',
      header: 'Khởi hành',
      accessor: 'departure',
      sortable: true,
      sortValue: (row) => row.departure,
      width: '150px',
    },
    {
      id: 'status',
      header: 'Trạng thái',
      accessor: (row) => renderStatusBadge(row.status),
      sortable: true,
      sortValue: (row) => row.status,
      width: '150px',
    },
    {
      id: 'amount',
      header: 'Tổng tiền',
      accessor: (row) => (
        <span style={{ fontFamily: 'var(--ds-theme-typography-family-mono, monospace)', fontWeight: 600 }}>
          {row.amount}
        </span>
      ),
      sortable: true,
      sortValue: (row) => {
        // Parse numerical amount for proper numerical sort (e.g. "2.450.000 ₫" -> 2450000)
        const numeric = parseInt(row.amount.replace(/[^0-9]/g, ''), 10);
        return isNaN(numeric) ? 0 : numeric;
      },
      align: 'end',
      width: '140px',
    },
  ];

  // Dynamic summary calculation
  const summaryText = React.useMemo(() => {
    if (dataState === 'loading') return 'Đang đồng bộ dữ liệu đặt chỗ...';
    if (filteredRows.length === 0) return '0 kết quả tìm thấy.';
    const issuedCount = filteredRows.filter((r) => r.status === 'Đã xuất vé').length;
    const pendingCount = filteredRows.filter((r) => r.status === 'Chờ xuất vé').length;
    const cancelledCount = filteredRows.filter((r) => r.status === 'Đã hủy').length;
    return `${filteredRows.length} đặt chỗ · ${issuedCount} đã xuất vé · ${pendingCount} chờ xuất vé · ${cancelledCount} đã hủy`;
  }, [filteredRows, dataState]);

  return (
    <div
      className="airdata-screen-canvas"
      style={{
        maxWidth: targetWidth,
        width: '100%',
        margin: '0 auto',
        padding: '32px',
        boxSizing: 'border-box',
        backgroundColor: 'var(--ds-color-surface-subtle, #F8FAFC)',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      }}
    >
      {/* 1. Header: Title & Subtitle */}
      <div style={{ marginBottom: '24px' }}>
        <h1
          style={{
            margin: '0 0 6px 0',
            fontFamily: 'var(--ds-theme-typography-family-sans, "Segoe UI", sans-serif)',
            fontSize: targetWidth <= 1024 ? '24px' : '32px',
            fontWeight: 700,
            color: 'var(--ds-color-text-primary, #0F172A)',
          }}
        >
          {BOOKING_SCENARIO.title}
        </h1>
        <p
          style={{
            margin: 0,
            fontFamily: 'var(--ds-theme-typography-family-sans, "Segoe UI", sans-serif)',
            fontSize: '15px',
            color: 'var(--ds-color-text-secondary, #64748B)',
          }}
        >
          {BOOKING_SCENARIO.subtitle}
        </p>
      </div>

      {/* 2. Filters Row */}
      <div
        className="airdata-screen-filters"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          alignItems: 'flex-end',
          marginBottom: '20px',
        }}
      >
        <div style={{ flex: '1 1 320px', minWidth: '240px' }}>
          <Input
            label={BOOKING_SCENARIO.searchLabel}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Nhập mã vé hoặc tên hành khách..."
            size="md"
          />
        </div>

        <div style={{ width: targetWidth <= 1024 ? '220px' : '260px', flex: '0 0 auto' }}>
          <DatePicker
            label={BOOKING_SCENARIO.dateLabel}
            value={selectedDate}
            onChange={(d) => setSelectedDate(d)}
            size="md"
            clearable={true}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '1px' }}>
          <Button
            variant="secondary"
            size="md"
            leadingIcon={<SearchIcon size="sm" />}
            onClick={() => {
              // Trigger search filter
            }}
          >
            Lọc
          </Button>

          {(searchQuery || selectedDate) && (
            <Button
              variant="ghost"
              size="md"
              onClick={() => {
                setSearchQuery('');
                setSelectedDate(null);
              }}
            >
              Đặt lại
            </Button>
          )}
        </div>
      </div>

      {/* 3. Action Row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
        }}
      >
        <Button
          variant="primary"
          size="md"
          onClick={() => alert('Thao tác mẫu: Tạo đặt chỗ vé máy bay mới.')}
        >
          {BOOKING_SCENARIO.primaryAction}
        </Button>

        {selectedRowIds.length > 0 && (
          <span style={{ fontSize: '13px', color: 'var(--ds-color-text-secondary, #64748B)' }}>
            Đã chọn {selectedRowIds.length} dòng
          </span>
        )}
      </div>

      {/* 4. Summary Line */}
      <div
        className="airdata-screen-summary"
        style={{
          fontSize: '14px',
          fontWeight: 600,
          color: 'var(--ds-color-text-primary, #0F172A)',
          marginBottom: '12px',
          paddingBottom: '8px',
          borderBottom: '1px solid var(--ds-color-border-subtle, #E2E8F0)',
        }}
      >
        {summaryText}
      </div>

      {/* 5. Production DataTable */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '8px',
          border: '1px solid var(--ds-color-border-subtle, #E2E8F0)',
          overflow: 'hidden',
          marginBottom: '20px',
        }}
      >
        <DataTable<BookingRow>
          data={filteredRows}
          columns={columns}
          getRowId={(row) => row.id}
          density="comfortable"
          selectable={true}
          isRowSelectable={(row) => !row.disabled}
          selectedRowIds={selectedRowIds}
          onSelectedRowIdsChange={setSelectedRowIds}
          sorting={sorting}
          onSortingChange={setSorting}
          sortMode="client"
          loading={dataState === 'loading'}
          loadingRows={4}
          striped={true}
          hoverable={true}
          page={currentPage}
          pageSize={pageSize}
          totalItems={filteredRows.length}
          onPageChange={setCurrentPage}
          emptyState={
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
              <p style={{ fontSize: '16px', fontWeight: 600, margin: '0 0 6px 0' }}>
                Không tìm thấy đặt chỗ nào
              </p>
              <p style={{ fontSize: '14px', margin: 0 }}>
                Thử thay đổi bộ lọc tìm kiếm hoặc ngày khởi hành.
              </p>
            </div>
          }
        />
      </div>

      {/* 6. Limitations Note */}
      <div
        style={{
          fontSize: '13px',
          fontStyle: 'italic',
          color: 'var(--ds-color-text-secondary, #64748B)',
          lineHeight: '1.5',
        }}
      >
        {BOOKING_SCENARIO.limitations}
      </div>
    </div>
  );
}
