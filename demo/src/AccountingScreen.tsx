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
  DownloadIcon,
  formatDisplayDate,
  parseDisplayDate,
} from '@airdata/design-system';
import { ACCOUNTING_SCENARIO, AccountingRow } from './scenariosData';

export interface AccountingScreenProps {
  dataState?: 'populated' | 'loading' | 'empty';
  targetWidth?: number;
}

export function AccountingScreen({
  dataState = 'populated',
  targetWidth = 1440,
}: AccountingScreenProps) {
  // Search state
  const [searchQuery, setSearchQuery] = React.useState('');
  // Accounting date state (default: 06/11/2026 as per scenario)
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(() =>
    parseDisplayDate(ACCOUNTING_SCENARIO.defaultDateValue)
  );

  // Row selection
  const [selectedRowIds, setSelectedRowIds] = React.useState<string[]>(['row-1']);

  // Sorting state
  const [sorting, setSorting] = React.useState<DataTableSorting | null>({
    columnId: 'invoiceNumber',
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

    let list = [...ACCOUNTING_SCENARIO.rows];

    // Filter by search text
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (r) =>
          r.invoiceNumber.toLowerCase().includes(q) ||
          r.customerDescription.toLowerCase().includes(q)
      );
    }

    // Filter by accounting date if selected
    if (selectedDate) {
      const dateStr = formatDisplayDate(selectedDate);
      list = list.filter((r) => r.accountingDate === dateStr);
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
  const renderStatusBadge = (status: AccountingRow['status']) => {
    switch (status) {
      case 'Đã thanh toán':
        return <Badge variant="success" appearance="solid" size="sm">{status}</Badge>;
      case 'Quá hạn':
        return <Badge variant="error" appearance="solid" size="sm">{status}</Badge>;
      case 'Chưa thanh toán':
        return <Badge variant="warning" appearance="subtle" size="sm">{status}</Badge>;
      default:
        return <Badge variant="neutral" size="sm">{status}</Badge>;
    }
  };

  // Table columns definition (compact density) with proper sort extractors
  const columns: DataTableColumn<AccountingRow>[] = [
    {
      id: 'invoiceNumber',
      header: 'Số hóa đơn',
      accessor: (row) => (
        <span style={{ fontFamily: 'var(--ds-theme-typography-family-mono, monospace)', fontWeight: 600 }}>
          {row.invoiceNumber}
        </span>
      ),
      sortable: true,
      sortValue: (row) => row.invoiceNumber,
      width: '130px',
    },
    {
      id: 'customerDescription',
      header: 'Khách hàng / diễn giải',
      accessor: (row) => (
        <span style={{ fontWeight: 500, color: 'var(--ds-color-text-primary, #0F172A)' }}>
          {row.customerDescription}
        </span>
      ),
      sortable: true,
      sortValue: (row) => row.customerDescription,
    },
    {
      id: 'dueDate',
      header: 'Hạn thanh toán',
      accessor: 'dueDate',
      sortable: true,
      sortValue: (row) => row.dueDate,
      width: '140px',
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
      id: 'balanceDue',
      header: 'Còn phải thu',
      accessor: (row) => (
        <span
          style={{
            fontFamily: 'var(--ds-theme-typography-family-mono, monospace)',
            fontWeight: 600,
            color: row.balanceDue === '0 ₫' ? 'var(--ds-color-text-secondary, #64748B)' : '#E11D48',
          }}
        >
          {row.balanceDue}
        </span>
      ),
      sortable: true,
      sortValue: (row) => {
        // Parse numerical amount for proper numerical sort (e.g. "1.950.000 ₫" -> 1950000)
        const numeric = parseInt(row.balanceDue.replace(/[^0-9]/g, ''), 10);
        return isNaN(numeric) ? 0 : numeric;
      },
      align: 'end',
      width: '140px',
    },
  ];

  // Dynamic summary calculation
  const summaryText = React.useMemo(() => {
    if (dataState === 'loading') return 'Đang tổng hợp công nợ...';
    if (filteredRows.length === 0) return '0 kết quả tìm thấy.';
    const paidCount = filteredRows.filter((r) => r.status === 'Đã thanh toán').length;
    return `${filteredRows.length} hóa đơn · ${paidCount} đã thanh toán · ${ACCOUNTING_SCENARIO.summary.split('·')[1] || ''}`;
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
          {ACCOUNTING_SCENARIO.title}
        </h1>
        <p
          style={{
            margin: 0,
            fontFamily: 'var(--ds-theme-typography-family-sans, "Segoe UI", sans-serif)',
            fontSize: '15px',
            color: 'var(--ds-color-text-secondary, #64748B)',
          }}
        >
          {ACCOUNTING_SCENARIO.subtitle}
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
            label={ACCOUNTING_SCENARIO.searchLabel}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Nhập số hóa đơn hoặc tên khách hàng..."
            size="md"
          />
        </div>

        <div style={{ width: targetWidth <= 1024 ? '220px' : '260px', flex: '0 0 auto' }}>
          <DatePicker
            label={ACCOUNTING_SCENARIO.dateLabel}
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
            onClick={() => {}}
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
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button
            variant="primary"
            size="md"
            onClick={() => alert('Thao tác mẫu: Lập hóa đơn mới.')}
          >
            {ACCOUNTING_SCENARIO.primaryAction}
          </Button>

          <Button
            variant="subtle"
            size="md"
            leadingIcon={<DownloadIcon size="sm" />}
            onClick={() => alert('Thao tác mẫu: Xuất danh sách sổ cái hóa đơn ra file Excel.')}
          >
            {ACCOUNTING_SCENARIO.secondaryAction}
          </Button>
        </div>

        {selectedRowIds.length > 0 && (
          <span style={{ fontSize: '13px', color: 'var(--ds-color-text-secondary, #64748B)' }}>
            Đã chọn {selectedRowIds.length} hóa đơn đối soát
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

      {/* 5. Production DataTable (Density = compact) */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '8px',
          border: '1px solid var(--ds-color-border-subtle, #E2E8F0)',
          overflow: 'hidden',
          marginBottom: '20px',
        }}
      >
        <DataTable<AccountingRow>
          data={filteredRows}
          columns={columns}
          getRowId={(row) => row.id}
          density="compact"
          selectable={true}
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
                Không tìm thấy hóa đơn nào
              </p>
              <p style={{ fontSize: '14px', margin: 0 }}>
                Thử thay đổi bộ lọc tìm kiếm hoặc ngày hạch toán.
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
        {ACCOUNTING_SCENARIO.limitations}
      </div>
    </div>
  );
}
