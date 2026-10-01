'use client';

import * as React from 'react';
import clsx from 'clsx';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
  TableContainer,
} from '../Table';
import { Checkbox } from '../Checkbox';
import { Pagination } from '../Pagination';
import {
  DataTableProps,
  DataTableSorting,
  DataTableSortMode,
} from './DataTable.types';

export function DataTable<T>({
  data,
  columns,
  getRowId,
  sorting: controlledSorting,
  defaultSorting = null,
  onSortingChange,
  sortMode = 'client',
  selectable = false,
  isRowSelectable,
  selectedRowIds: controlledSelectedRowIds,
  defaultSelectedRowIds = [],
  onSelectedRowIdsChange,
  emptyState,
  loading = false,
  loadingRows = 5,
  size = 'md',
  density = 'comfortable',
  striped = false,
  hoverable = true,
  stickyHeader = false,
  page,
  pageSize,
  totalItems,
  onPageChange,
  caption,
  captionSrOnly = false,
  'aria-label': ariaLabel,
  className,
  containerClassName,
}: DataTableProps<T>) {
  // ---------------------------------------------------------------------------
  // Sorting State (Controlled or Uncontrolled)
  // ---------------------------------------------------------------------------
  const [internalSorting, setInternalSorting] = React.useState<DataTableSorting | null>(
    defaultSorting
  );
  const activeSorting = controlledSorting !== undefined ? controlledSorting : internalSorting;

  const handleSortToggle = React.useCallback(
    (columnId: string) => {
      let nextSorting: DataTableSorting | null = null;

      if (!activeSorting || activeSorting.columnId !== columnId) {
        nextSorting = { columnId, direction: 'asc' };
      } else if (activeSorting.direction === 'asc') {
        nextSorting = { columnId, direction: 'desc' };
      } else {
        nextSorting = null; // asc -> desc -> none
      }

      if (controlledSorting === undefined) {
        setInternalSorting(nextSorting);
      }
      onSortingChange?.(nextSorting);
    },
    [activeSorting, controlledSorting, onSortingChange]
  );

  // Derive sorted data without mutating original array
  const processedData = React.useMemo(() => {
    if (sortMode !== 'client' || !activeSorting) {
      return data;
    }

    const { columnId, direction } = activeSorting;
    const col = columns.find((c) => c.id === columnId);
    if (!col || !col.accessor) return data;

    // Shallow copy to prevent mutating caller's data
    return [...data].sort((a, b) => {
      const valA =
        typeof col.accessor === 'function'
          ? col.accessor(a)
          : (a as Record<string, unknown>)[col.accessor as string];
      const valB =
        typeof col.accessor === 'function'
          ? col.accessor(b)
          : (b as Record<string, unknown>)[col.accessor as string];

      if (valA === valB) return 0;
      if (valA === null || valA === undefined) return direction === 'asc' ? 1 : -1;
      if (valB === null || valB === undefined) return direction === 'asc' ? -1 : 1;

      if (typeof valA === 'number' && typeof valB === 'number') {
        return direction === 'asc' ? valA - valB : valB - valA;
      }

      const strA = String(valA);
      const strB = String(valB);
      const cmp = strA.localeCompare(strB, undefined, { numeric: true, sensitivity: 'base' });
      return direction === 'asc' ? cmp : -cmp;
    });
  }, [data, columns, activeSorting, sortMode]);

  // ---------------------------------------------------------------------------
  // Selection State (Controlled or Uncontrolled)
  // ---------------------------------------------------------------------------
  const [internalSelectedIds, setInternalSelectedIds] = React.useState<string[]>(
    defaultSelectedRowIds
  );
  const activeSelectedIds =
    controlledSelectedRowIds !== undefined ? controlledSelectedRowIds : internalSelectedIds;

  const selectedSet = React.useMemo(() => new Set(activeSelectedIds), [activeSelectedIds]);

  const selectableRows = React.useMemo(() => {
    if (!selectable) return [];
    return processedData.filter((row) => (isRowSelectable ? isRowSelectable(row) : true));
  }, [selectable, processedData, isRowSelectable]);

  const isAllSelected = React.useMemo(() => {
    if (selectableRows.length === 0) return false;
    return selectableRows.every((row) => selectedSet.has(getRowId(row)));
  }, [selectableRows, selectedSet, getRowId]);

  const isIndeterminate = React.useMemo(() => {
    if (selectableRows.length === 0) return false;
    const someSelected = selectableRows.some((row) => selectedSet.has(getRowId(row)));
    return someSelected && !isAllSelected;
  }, [selectableRows, selectedSet, isAllSelected, getRowId]);

  const handleSelectAll = React.useCallback(() => {
    let nextIds: string[];
    const selectableRowIds = selectableRows.map(getRowId);

    if (isAllSelected) {
      // Unselect all selectable visible rows
      const toRemove = new Set(selectableRowIds);
      nextIds = activeSelectedIds.filter((id) => !toRemove.has(id));
    } else {
      // Select all selectable visible rows (union with existing)
      const combined = new Set([...activeSelectedIds, ...selectableRowIds]);
      nextIds = Array.from(combined);
    }

    if (controlledSelectedRowIds === undefined) {
      setInternalSelectedIds(nextIds);
    }
    onSelectedRowIdsChange?.(nextIds);
  }, [
    isAllSelected,
    selectableRows,
    getRowId,
    activeSelectedIds,
    controlledSelectedRowIds,
    onSelectedRowIdsChange,
  ]);

  const handleRowSelect = React.useCallback(
    (rowId: string) => {
      let nextIds: string[];
      if (selectedSet.has(rowId)) {
        nextIds = activeSelectedIds.filter((id) => id !== rowId);
      } else {
        nextIds = [...activeSelectedIds, rowId];
      }

      if (controlledSelectedRowIds === undefined) {
        setInternalSelectedIds(nextIds);
      }
      onSelectedRowIdsChange?.(nextIds);
    },
    [selectedSet, activeSelectedIds, controlledSelectedRowIds, onSelectedRowIdsChange]
  );

  // Total visible columns count for colSpan
  const totalColumnCount = columns.length + (selectable ? 1 : 0);

  // ---------------------------------------------------------------------------
  // Pagination Calculation
  // ---------------------------------------------------------------------------
  const hasPagination =
    page !== undefined && pageSize !== undefined && totalItems !== undefined && onPageChange !== undefined;
  const totalPages = hasPagination ? Math.max(1, Math.ceil(totalItems / pageSize)) : 0;

  return (
    <div className="ds-data-table-root">
      <TableContainer
        className={containerClassName}
        aria-label={ariaLabel || (typeof caption === 'string' ? caption : undefined)}
      >
        <Table
          size={size}
          density={density}
          striped={striped}
          hoverable={hoverable}
          stickyHeader={stickyHeader}
          className={className}
          aria-busy={loading ? 'true' : undefined}
        >
          {caption && (
            <TableCaption srOnly={captionSrOnly}>{caption}</TableCaption>
          )}

          <TableHeader>
            <TableRow>
              {selectable && (
                <TableHead
                  scope="col"
                  className="ds-table-head--selection"
                  style={{ width: 48 }}
                >
                  <Checkbox
                    size="sm"
                    aria-label="Select all rows"
                    checked={isAllSelected}
                    indeterminate={isIndeterminate}
                    disabled={selectableRows.length === 0}
                    onChange={handleSelectAll}
                  />
                </TableHead>
              )}

              {columns.map((col) => {
                const isSorted = activeSorting?.columnId === col.id;
                const sortDirection = isSorted ? activeSorting.direction : 'none';

                return (
                  <TableHead
                    key={col.id}
                    scope="col"
                    align={col.align}
                    sortable={col.sortable}
                    sortDirection={sortDirection}
                    onSort={col.sortable ? () => handleSortToggle(col.id) : undefined}
                    className={col.headerClassName}
                    style={col.width ? { width: col.width } : undefined}
                  >
                    {col.header}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              // Loading Skeleton Rows
              Array.from({ length: loadingRows }).map((_, rowIndex) => (
                <TableRow key={`skeleton-row-${rowIndex}`}>
                  {selectable && (
                    <TableCell className="ds-table-cell--selection">
                      <div className="ds-data-table-skeleton ds-data-table-skeleton--checkbox" />
                    </TableCell>
                  )}
                  {columns.map((col, colIndex) => (
                    <TableCell key={`skeleton-cell-${rowIndex}-${col.id}`} align={col.align}>
                      <div
                        className={clsx(
                          'ds-data-table-skeleton',
                          colIndex === 0 && 'ds-data-table-skeleton--full',
                          colIndex === columns.length - 1 && 'ds-data-table-skeleton--short'
                        )}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : processedData.length === 0 ? (
              // Empty State
              <TableRow>
                <TableCell colSpan={totalColumnCount} className="ds-data-table-empty-cell">
                  <div className="ds-data-table-empty-content">
                    {emptyState || 'No data available.'}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              // Data Rows
              processedData.map((row) => {
                const rowId = getRowId(row);
                const isSelectable = isRowSelectable ? isRowSelectable(row) : true;
                const isSelected = selectedSet.has(rowId);

                return (
                  <TableRow
                    key={rowId}
                    selected={isSelected}
                    disabled={!isSelectable}
                  >
                    {selectable && (
                      <TableCell className="ds-table-cell--selection">
                        <Checkbox
                          size="sm"
                          aria-label={`Select row ${rowId}`}
                          checked={isSelected}
                          disabled={!isSelectable}
                          onChange={() => handleRowSelect(rowId)}
                        />
                      </TableCell>
                    )}

                    {columns.map((col) => {
                      const cellContent =
                        typeof col.accessor === 'function'
                          ? col.accessor(row)
                          : col.accessor
                          ? (row as Record<string, unknown>)[col.accessor as string]
                          : null;

                      return (
                        <TableCell
                          key={`${rowId}-${col.id}`}
                          align={col.align}
                          className={col.cellClassName}
                        >
                          {cellContent as React.ReactNode}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        {hasPagination && (
          <div className="ds-data-table-pagination-wrapper">
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={onPageChange}
            />
          </div>
        )}
      </TableContainer>
    </div>
  );
}

DataTable.displayName = 'DataTable';
