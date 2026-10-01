"use strict";
'use client';
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DataTable = DataTable;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const Table_1 = require("../Table");
const Checkbox_1 = require("../Checkbox");
const Pagination_1 = require("../Pagination");
function DataTable({ data, columns, getRowId, sorting: controlledSorting, defaultSorting = null, onSortingChange, sortMode = 'client', selectable = false, isRowSelectable, selectedRowIds: controlledSelectedRowIds, defaultSelectedRowIds = [], onSelectedRowIdsChange, emptyState, loading = false, loadingRows = 5, size = 'md', density = 'comfortable', striped = false, hoverable = true, stickyHeader = false, page, pageSize, totalItems, onPageChange, caption, captionSrOnly = false, 'aria-label': ariaLabel, className, containerClassName, }) {
    // ---------------------------------------------------------------------------
    // Sorting State (Controlled or Uncontrolled)
    // ---------------------------------------------------------------------------
    const [internalSorting, setInternalSorting] = React.useState(defaultSorting);
    const activeSorting = controlledSorting !== undefined ? controlledSorting : internalSorting;
    const handleSortToggle = React.useCallback((columnId) => {
        let nextSorting = null;
        if (!activeSorting || activeSorting.columnId !== columnId) {
            nextSorting = { columnId, direction: 'asc' };
        }
        else if (activeSorting.direction === 'asc') {
            nextSorting = { columnId, direction: 'desc' };
        }
        else {
            nextSorting = null; // asc -> desc -> none
        }
        if (controlledSorting === undefined) {
            setInternalSorting(nextSorting);
        }
        onSortingChange?.(nextSorting);
    }, [activeSorting, controlledSorting, onSortingChange]);
    // Derive sorted data without mutating original array
    const processedData = React.useMemo(() => {
        if (sortMode !== 'client' || !activeSorting) {
            return data;
        }
        const { columnId, direction } = activeSorting;
        const col = columns.find((c) => c.id === columnId);
        if (!col || !col.accessor)
            return data;
        // Shallow copy to prevent mutating caller's data
        return [...data].sort((a, b) => {
            const valA = typeof col.accessor === 'function'
                ? col.accessor(a)
                : a[col.accessor];
            const valB = typeof col.accessor === 'function'
                ? col.accessor(b)
                : b[col.accessor];
            if (valA === valB)
                return 0;
            if (valA === null || valA === undefined)
                return direction === 'asc' ? 1 : -1;
            if (valB === null || valB === undefined)
                return direction === 'asc' ? -1 : 1;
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
    const [internalSelectedIds, setInternalSelectedIds] = React.useState(defaultSelectedRowIds);
    const activeSelectedIds = controlledSelectedRowIds !== undefined ? controlledSelectedRowIds : internalSelectedIds;
    const selectedSet = React.useMemo(() => new Set(activeSelectedIds), [activeSelectedIds]);
    const selectableRows = React.useMemo(() => {
        if (!selectable)
            return [];
        return processedData.filter((row) => (isRowSelectable ? isRowSelectable(row) : true));
    }, [selectable, processedData, isRowSelectable]);
    const isAllSelected = React.useMemo(() => {
        if (selectableRows.length === 0)
            return false;
        return selectableRows.every((row) => selectedSet.has(getRowId(row)));
    }, [selectableRows, selectedSet, getRowId]);
    const isIndeterminate = React.useMemo(() => {
        if (selectableRows.length === 0)
            return false;
        const someSelected = selectableRows.some((row) => selectedSet.has(getRowId(row)));
        return someSelected && !isAllSelected;
    }, [selectableRows, selectedSet, isAllSelected, getRowId]);
    const handleSelectAll = React.useCallback(() => {
        let nextIds;
        const selectableRowIds = selectableRows.map(getRowId);
        if (isAllSelected) {
            // Unselect all selectable visible rows
            const toRemove = new Set(selectableRowIds);
            nextIds = activeSelectedIds.filter((id) => !toRemove.has(id));
        }
        else {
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
    const handleRowSelect = React.useCallback((rowId) => {
        let nextIds;
        if (selectedSet.has(rowId)) {
            nextIds = activeSelectedIds.filter((id) => id !== rowId);
        }
        else {
            nextIds = [...activeSelectedIds, rowId];
        }
        if (controlledSelectedRowIds === undefined) {
            setInternalSelectedIds(nextIds);
        }
        onSelectedRowIdsChange?.(nextIds);
    }, [selectedSet, activeSelectedIds, controlledSelectedRowIds, onSelectedRowIdsChange]);
    // Total visible columns count for colSpan
    const totalColumnCount = columns.length + (selectable ? 1 : 0);
    // ---------------------------------------------------------------------------
    // Pagination Calculation
    // ---------------------------------------------------------------------------
    const hasPagination = page !== undefined && pageSize !== undefined && totalItems !== undefined && onPageChange !== undefined;
    const totalPages = hasPagination ? Math.max(1, Math.ceil(totalItems / pageSize)) : 0;
    return ((0, jsx_runtime_1.jsx)("div", { className: "ds-data-table-root", children: (0, jsx_runtime_1.jsxs)(Table_1.TableContainer, { className: containerClassName, "aria-label": ariaLabel || (typeof caption === 'string' ? caption : undefined), children: [(0, jsx_runtime_1.jsxs)(Table_1.Table, { size: size, density: density, striped: striped, hoverable: hoverable, stickyHeader: stickyHeader, className: className, "aria-busy": loading ? 'true' : undefined, children: [caption && ((0, jsx_runtime_1.jsx)(Table_1.TableCaption, { srOnly: captionSrOnly, children: caption })), (0, jsx_runtime_1.jsx)(Table_1.TableHeader, { children: (0, jsx_runtime_1.jsxs)(Table_1.TableRow, { children: [selectable && ((0, jsx_runtime_1.jsx)(Table_1.TableHead, { scope: "col", className: "ds-table-head--selection", style: { width: 48 }, children: (0, jsx_runtime_1.jsx)(Checkbox_1.Checkbox, { size: "sm", "aria-label": "Select all rows", checked: isAllSelected, indeterminate: isIndeterminate, disabled: selectableRows.length === 0, onChange: handleSelectAll }) })), columns.map((col) => {
                                        const isSorted = activeSorting?.columnId === col.id;
                                        const sortDirection = isSorted ? activeSorting.direction : 'none';
                                        return ((0, jsx_runtime_1.jsx)(Table_1.TableHead, { scope: "col", align: col.align, sortable: col.sortable, sortDirection: sortDirection, onSort: col.sortable ? () => handleSortToggle(col.id) : undefined, className: col.headerClassName, style: col.width ? { width: col.width } : undefined, children: col.header }, col.id));
                                    })] }) }), (0, jsx_runtime_1.jsx)(Table_1.TableBody, { children: loading ? (
                            // Loading Skeleton Rows
                            Array.from({ length: loadingRows }).map((_, rowIndex) => ((0, jsx_runtime_1.jsxs)(Table_1.TableRow, { children: [selectable && ((0, jsx_runtime_1.jsx)(Table_1.TableCell, { className: "ds-table-cell--selection", children: (0, jsx_runtime_1.jsx)("div", { className: "ds-data-table-skeleton ds-data-table-skeleton--checkbox" }) })), columns.map((col, colIndex) => ((0, jsx_runtime_1.jsx)(Table_1.TableCell, { align: col.align, children: (0, jsx_runtime_1.jsx)("div", { className: (0, clsx_1.default)('ds-data-table-skeleton', colIndex === 0 && 'ds-data-table-skeleton--full', colIndex === columns.length - 1 && 'ds-data-table-skeleton--short') }) }, `skeleton-cell-${rowIndex}-${col.id}`)))] }, `skeleton-row-${rowIndex}`)))) : processedData.length === 0 ? (
                            // Empty State
                            (0, jsx_runtime_1.jsx)(Table_1.TableRow, { children: (0, jsx_runtime_1.jsx)(Table_1.TableCell, { colSpan: totalColumnCount, className: "ds-data-table-empty-cell", children: (0, jsx_runtime_1.jsx)("div", { className: "ds-data-table-empty-content", children: emptyState || 'No data available.' }) }) })) : (
                            // Data Rows
                            processedData.map((row) => {
                                const rowId = getRowId(row);
                                const isSelectable = isRowSelectable ? isRowSelectable(row) : true;
                                const isSelected = selectedSet.has(rowId);
                                return ((0, jsx_runtime_1.jsxs)(Table_1.TableRow, { selected: isSelected, disabled: !isSelectable, children: [selectable && ((0, jsx_runtime_1.jsx)(Table_1.TableCell, { className: "ds-table-cell--selection", children: (0, jsx_runtime_1.jsx)(Checkbox_1.Checkbox, { size: "sm", "aria-label": `Select row ${rowId}`, checked: isSelected, disabled: !isSelectable, onChange: () => handleRowSelect(rowId) }) })), columns.map((col) => {
                                            const cellContent = typeof col.accessor === 'function'
                                                ? col.accessor(row)
                                                : col.accessor
                                                    ? row[col.accessor]
                                                    : null;
                                            return ((0, jsx_runtime_1.jsx)(Table_1.TableCell, { align: col.align, className: col.cellClassName, children: cellContent }, `${rowId}-${col.id}`));
                                        })] }, rowId));
                            })) })] }), hasPagination && ((0, jsx_runtime_1.jsx)("div", { className: "ds-data-table-pagination-wrapper", children: (0, jsx_runtime_1.jsx)(Pagination_1.Pagination, { page: page, totalPages: totalPages, onPageChange: onPageChange }) }))] }) }));
}
DataTable.displayName = 'DataTable';
//# sourceMappingURL=DataTable.js.map