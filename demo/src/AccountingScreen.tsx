import * as React from 'react';
import {
  Input,
  DatePicker,
  Button,
  DataTable,
  DataTableColumn,
  DataTableSorting,
  Badge,
  formatDisplayDate,
  parseDisplayDate,
} from '@airdata/design-system';
import { ACCOUNTING_SCENARIO, AccountingRow } from './scenariosData';

export interface AccountingScreenProps {
  dataState?: 'populated' | 'loading' | 'empty' | 'all';
  targetWidth?: number;
  isCanvasMode?: boolean;
}

export function AccountingScreen({
  dataState = 'populated',
  targetWidth = 1440,
  isCanvasMode = false,
}: AccountingScreenProps) {
  // Search state
  const [searchQuery, setSearchQuery] = React.useState('');
  // Accounting date state (default: 06/11/2026 as per scenario)
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(() =>
    parseDisplayDate(ACCOUNTING_SCENARIO.defaultDateValue)
  );

  // Row selection
  const [selectedRowIds, setSelectedRowIds] = React.useState<string[]>(['row-1']);

  // Sorting state (neutral in canvas mode to match Figma scenario order)
  const [sorting, setSorting] = React.useState<DataTableSorting | null>(() =>
    isCanvasMode ? null : { columnId: 'invoiceNumber', direction: 'asc' }
  );

  // Pagination state
  const [currentPage, setCurrentPage] = React.useState(1);
  const isMultiPageFixture =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('fixture') === 'multipage';
  const pageSize = isMultiPageFixture ? 2 : 10;

  // Filtered rows for interactive mode
  const filteredRows = React.useMemo(() => {
    if (dataState === 'empty' || dataState === 'loading') return [];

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

  // Reset page to 1 when filters change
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

  // Status badge mapping matching Figma:
  // - "Đã thanh toán": subtle green
  // - "Quá hạn": subtle red/error
  // - "Chưa thanh toán": subtle yellow/amber
  const renderStatusBadge = (status: AccountingRow['status']) => {
    switch (status) {
      case 'Đã thanh toán':
        return (
          <Badge variant="success" appearance="subtle" size="sm">
            {status}
          </Badge>
        );
      case 'Quá hạn':
        return (
          <Badge variant="error" appearance="subtle" size="sm">
            {status}
          </Badge>
        );
      case 'Chưa thanh toán':
        return (
          <Badge variant="warning" appearance="subtle" size="sm">
            {status}
          </Badge>
        );
      default:
        return (
          <Badge variant="neutral" size="sm">
            {status}
          </Badge>
        );
    }
  };

  // Table columns definition matching Figma exactly (no monospace fonts)
  const columns: DataTableColumn<AccountingRow>[] = [
    {
      id: 'invoiceNumber',
      header: 'Số hóa đơn',
      accessor: (row) => (
        <span
          style={{
            fontFamily: 'var(--ds-theme-typography-family-sans, "Airdata UI", sans-serif)',
            fontWeight: 400,
            color: 'var(--ds-color-text-primary, #0F172A)',
          }}
        >
          {row.invoiceNumber}
        </span>
      ),
      sortable: true,
      sortValue: (row) => row.invoiceNumber,
      width: '120px',
    },
    {
      id: 'customerDescription',
      header: 'Khách hàng / diễn giải',
      accessor: (row) => (
        <span
          style={{
            fontWeight: 400,
            color: 'var(--ds-color-text-primary, #0F172A)',
            lineHeight: '1.4',
            display: 'block',
          }}
        >
          {row.customerDescription}
        </span>
      ),
      sortable: true,
      sortValue: (row) => row.customerDescription,
    },
    {
      id: 'dueDate',
      header: 'Hạn thanh toán',
      accessor: (row) => (
        <span
          style={{
            color: 'var(--ds-color-text-primary, #0F172A)',
          }}
        >
          {row.dueDate}
        </span>
      ),
      sortable: true,
      sortValue: (row) => row.dueDate,
      width: '144px',
    },
    {
      id: 'status',
      header: 'Trạng thái',
      accessor: (row) => renderStatusBadge(row.status),
      sortable: true,
      sortValue: (row) => row.status,
      width: '136px',
    },
    {
      id: 'balanceDue',
      header: 'Còn phải thu',
      accessor: (row) => (
        <span
          style={{
            fontFamily: 'var(--ds-theme-typography-family-sans, "Airdata UI", sans-serif)',
            fontWeight: 400,
            color: 'var(--ds-color-text-primary, #0F172A)',
          }}
        >
          {row.balanceDue}
        </span>
      ),
      sortable: true,
      sortValue: (row) => {
        const numeric = parseInt(row.balanceDue.replace(/[^0-9]/g, ''), 10);
        return isNaN(numeric) ? 0 : numeric;
      },
      align: 'end',
      width: '120px',
    },
  ];

  // Dynamic summary text for interactive demo
  const summaryText = React.useMemo(() => {
    if (dataState === 'loading') return 'Đang tổng hợp công nợ...';
    if (filteredRows.length === 0) return '0 kết quả tìm thấy.';
    return ACCOUNTING_SCENARIO.summary;
  }, [filteredRows, dataState]);

  const showAllSections = dataState === 'all' || isCanvasMode;

  return (
    <div
      className="airdata-screen-canvas"
      data-theme="airdata"
      style={{
        maxWidth: targetWidth,
        width: '100%',
        margin: '0 auto',
        padding: '32px',
        boxSizing: 'border-box',
        backgroundColor: 'var(--ds-color-surface-subtle, #F8FAFC)',
        borderRadius: isCanvasMode ? '0px' : '8px',
        boxShadow: isCanvasMode ? 'none' : '0 1px 3px rgba(0,0,0,0.06)',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        fontFamily: 'var(--ds-theme-typography-family-sans, "Airdata UI", -apple-system, sans-serif)',
      }}
    >
      {/* 1. Header: Title & Subtitle */}
      <div>
        <h1
          style={{
            margin: '0 0 6px 0',
            fontFamily: 'var(--ds-theme-typography-family-sans, "Airdata UI", sans-serif)',
            fontSize: targetWidth <= 1024 ? '24px' : '28px',
            fontWeight: 700,
            lineHeight: '32px',
            color: 'var(--ds-color-text-primary, #0F172A)',
          }}
        >
          {ACCOUNTING_SCENARIO.title}
        </h1>
        <p
          style={{
            margin: 0,
            fontFamily: 'var(--ds-theme-typography-family-sans, "Airdata UI", sans-serif)',
            fontSize: '14px',
            lineHeight: '20px',
            color: 'var(--ds-color-text-secondary, #64748B)',
          }}
        >
          {ACCOUNTING_SCENARIO.subtitle}
        </p>
      </div>

      {/* 2. Filters Row: Search Input + DatePicker only (NO extra buttons) */}
      <div
        className="airdata-screen-filters"
        style={{
          display: 'flex',
          gap: '16px',
          alignItems: 'flex-start',
          width: '100%',
        }}
      >
        <div style={{ flex: '1 1 auto', minWidth: 0 }}>
          <Input
            label={ACCOUNTING_SCENARIO.searchLabel}
            value={isCanvasMode ? ACCOUNTING_SCENARIO.defaultSearchValue : searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Nhập số hóa đơn hoặc tên khách hàng..."
            size="md"
            fullWidth={true}
          />
        </div>

        <div style={{ width: '328px', flexShrink: 0 }}>
          <DatePicker
            label={ACCOUNTING_SCENARIO.dateLabel}
            value={selectedDate}
            onChange={(d) => setSelectedDate(d)}
            size="md"
            clearable={true}
          />
        </div>
      </div>

      {/* 3. Action Row: Single primary button (NO extra buttons or selection counters) */}
      <div
        className="airdata-screen-actions"
        style={{
          display: 'flex',
          alignItems: 'center',
          width: '100%',
        }}
      >
        <Button
          variant="primary"
          size="md"
          onClick={() => alert('Thao tác mẫu: Lập hóa đơn mới.')}
        >
          {ACCOUNTING_SCENARIO.primaryAction}
        </Button>
      </div>

      {/* 4. Summary Text: Regular weight, no border */}
      <div
        className="airdata-screen-summary"
        style={{
          fontSize: '14px',
          lineHeight: '20px',
          fontWeight: 400,
          color: 'var(--ds-color-text-secondary, #64748B)',
        }}
      >
        {isCanvasMode ? ACCOUNTING_SCENARIO.summary : summaryText}
      </div>

      {/* 5. Table Sections */}
      {showAllSections ? (
        <>
          {/* Section 1: Populated Data */}
          <div>
            <div
              style={{
                fontSize: '14px',
                lineHeight: '20px',
                color: 'var(--ds-color-text-secondary, #64748B)',
                marginBottom: '8px',
              }}
            >
              Dữ liệu / nội dung dài
            </div>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '8px',
                border: '1px solid var(--ds-color-border-subtle, #E2E8F0)',
                overflow: 'hidden',
              }}
            >
              <DataTable<AccountingRow>
                data={ACCOUNTING_SCENARIO.rows}
                columns={columns}
                getRowId={(row) => row.id}
                density="comfortable"
                selectable={true}
                isRowSelectable={(row) => !row.disabled}
                selectedRowIds={[]}
                sorting={sorting}
                sortMode="client"
                page={1}
                pageSize={10}
                totalItems={ACCOUNTING_SCENARIO.rows.length}
              />
            </div>
          </div>

          {/* Section 2: Loading State */}
          <div>
            <div
              style={{
                fontSize: '14px',
                lineHeight: '20px',
                color: 'var(--ds-color-text-secondary, #64748B)',
                marginBottom: '8px',
              }}
            >
              Trạng thái tải (thiết kế)
            </div>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '8px',
                border: '1px solid var(--ds-color-border-subtle, #E2E8F0)',
                overflow: 'hidden',
              }}
            >
              <DataTable<AccountingRow>
                data={[]}
                columns={columns}
                getRowId={(row) => row.id}
                density="comfortable"
                selectable={true}
                loading={true}
                loadingRows={4}
                page={1}
                pageSize={10}
                totalItems={4}
              />
            </div>
          </div>

          {/* Section 3: Empty State */}
          <div>
            <div
              style={{
                fontSize: '14px',
                lineHeight: '20px',
                color: 'var(--ds-color-text-secondary, #64748B)',
                marginBottom: '8px',
              }}
            >
              Không có kết quả (thiết kế)
            </div>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '8px',
                border: '1px solid var(--ds-color-border-subtle, #E2E8F0)',
                overflow: 'hidden',
              }}
            >
              <DataTable<AccountingRow>
                data={[]}
                columns={columns}
                getRowId={(row) => row.id}
                density="comfortable"
                selectable={true}
                page={1}
                pageSize={10}
                totalItems={0}
                emptyState="No data available."
              />
            </div>
          </div>
        </>
      ) : (
        /* Single Interactive DataTable for Testing & Demo */
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '8px',
            border: '1px solid var(--ds-color-border-subtle, #E2E8F0)',
            overflow: 'hidden',
          }}
        >
          <DataTable<AccountingRow>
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
      )}

      {/* 6. Limitations Note */}
      <div
        style={{
          fontSize: '14px',
          lineHeight: '20px',
          color: 'var(--ds-color-text-secondary, #64748B)',
        }}
      >
        {ACCOUNTING_SCENARIO.limitations}
      </div>
    </div>
  );
}
