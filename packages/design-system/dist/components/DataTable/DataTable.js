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
function DataTable({ data, columns, getRowId, sorting: controlledSorting, defaultSorting = null, onSortingChange, sortMode = 'client', selectable = false, isRowSelectable, selectedRowIds: controlledSelectedRowIds, defaultSelectedRowIds = [], onSelectedRowIdsChange, emptyState, loading = false, loadingRows = 5, size = 'md', density = 'comfortable', striped = false, hoverable = true, stickyHeader = false, page, pageSize, totalItems, onPageChange, caption, captionSrOnly = false, 'aria-label': ariaLabel, scrollableRegion = false, className, containerClassName, }) {
    // Track warned columns in development mode to avoid console spam
    const warnedColumnsRef = React.useRef(new Set());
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
        if (!col)
            return data;
        // Helper to extract a sortable value from a row
        const extractSortValue = (row) => {
            // 1. sortValue prop (key or function)
            if (col.sortValue !== undefined) {
                if (typeof col.sortValue === 'function') {
                    return { value: col.sortValue(row), isValid: true };
                }
                return { value: row[col.sortValue], isValid: true };
            }
            // 2. Fallback to accessor ONLY if it is a property key of T (not a function returning ReactNode)
            if (col.accessor !== undefined && typeof col.accessor !== 'function') {
                const raw = row[col.accessor];
                if (raw === null ||
                    raw === undefined ||
                    typeof raw === 'string' ||
                    typeof raw === 'number' ||
                    typeof raw === 'boolean' ||
                    raw instanceof Date) {
                    return { value: raw, isValid: true };
                }
            }
            // Accessor is a function returning ReactNode and no sortValue was provided
            return { value: undefined, isValid: false };
        };
        // If no custom compare and extraction produces invalid sortable data, fail safely
        if (!col.compare && data.length > 0) {
            const sample = extractSortValue(data[0]);
            if (!sample.isValid) {
                if (process.env.NODE_ENV !== 'production' && !warnedColumnsRef.current.has(col.id)) {
                    warnedColumnsRef.current.add(col.id);
                    console.warn(`[Airdata DataTable] Column "${col.id}" is marked sortable but lacks a valid sortValue, compare function, or primitive accessor. Client sorting skipped for this column.`);
                }
                return data;
            }
        }
        // Stable sort using indexed entries to preserve original tie-breaking order
        const indexed = data.map((item, index) => ({ item, index }));
        indexed.sort((aEntry, bEntry) => {
            const a = aEntry.item;
            const b = bEntry.item;
            // 1. Custom compare has highest priority
            if (col.compare) {
                const result = col.compare(a, b);
                if (result !== 0) {
                    return direction === 'asc' ? result : -result;
                }
                return aEntry.index - bEntry.index;
            }
            // 2. Sort value extraction
            const resA = extractSortValue(a);
            const resB = extractSortValue(b);
            if (!resA.isValid || !resB.isValid) {
                return aEntry.index - bEntry.index;
            }
            const valA = resA.value;
            const valB = resB.value;
            // Nullish values: deterministically placed at the end in both directions
            if (valA == null && valB == null)
                return aEntry.index - bEntry.index;
            if (valA == null)
                return 1;
            if (valB == null)
                return -1;
            let cmp = 0;
            if (valA instanceof Date && valB instanceof Date) {
                cmp = valA.getTime() - valB.getTime();
            }
            else if (typeof valA === 'number' && typeof valB === 'number') {
                cmp = valA - valB;
            }
            else if (typeof valA === 'boolean' && typeof valB === 'boolean') {
                cmp = Number(valA) - Number(valB);
            }
            else {
                const strA = String(valA);
                const strB = String(valB);
                cmp = strA.localeCompare(strB, undefined, { numeric: true, sensitivity: 'base' });
            }
            if (cmp !== 0) {
                return direction === 'asc' ? cmp : -cmp;
            }
            return aEntry.index - bEntry.index;
        });
        return indexed.map((e) => e.item);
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
    const derivedTotalPages = hasPagination
        ? totalItems > 0 && pageSize > 0
            ? Math.ceil(totalItems / pageSize)
            : 1
        : 0;
    const clampedPage = hasPagination
        ? Math.max(1, Math.min(page, derivedTotalPages))
        : 1;
    return ((0, jsx_runtime_1.jsx)("div", { className: "ds-data-table-root", children: (0, jsx_runtime_1.jsxs)(Table_1.TableContainer, { className: containerClassName, scrollableRegion: scrollableRegion, "aria-label": ariaLabel || (typeof caption === 'string' ? caption : undefined), children: [(0, jsx_runtime_1.jsxs)(Table_1.Table, { size: size, density: density, striped: striped, hoverable: hoverable, stickyHeader: stickyHeader, className: className, "aria-busy": loading ? 'true' : undefined, children: [caption && ((0, jsx_runtime_1.jsx)(Table_1.TableCaption, { srOnly: captionSrOnly, children: caption })), (0, jsx_runtime_1.jsx)(Table_1.TableHeader, { children: (0, jsx_runtime_1.jsxs)(Table_1.TableRow, { children: [selectable && ((0, jsx_runtime_1.jsx)(Table_1.TableHead, { scope: "col", className: "ds-table-head--selection", style: { width: 48 }, children: (0, jsx_runtime_1.jsx)(Checkbox_1.Checkbox, { size: "sm", "aria-label": "Select all rows", checked: isAllSelected, indeterminate: isIndeterminate, disabled: selectableRows.length === 0, onChange: handleSelectAll }) })), columns.map((col) => {
                                        const isSorted = activeSorting?.columnId === col.id;
                                        const sortDirection = isSorted ? activeSorting.direction : 'none';
                                        const sortButtonLabel = typeof col.sortButtonLabel === 'function'
                                            ? col.sortButtonLabel(sortDirection)
                                            : col.sortButtonLabel;
                                        return ((0, jsx_runtime_1.jsx)(Table_1.TableHead, { scope: "col", align: col.align, sortable: col.sortable, sortDirection: sortDirection, onSort: col.sortable ? () => handleSortToggle(col.id) : undefined, sortButtonLabel: sortButtonLabel, className: col.headerClassName, style: col.width ? { width: col.width } : undefined, children: col.header }, col.id));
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
                            })) })] }), hasPagination && ((0, jsx_runtime_1.jsx)("div", { className: "ds-data-table-pagination-wrapper", children: (0, jsx_runtime_1.jsx)(Pagination_1.Pagination, { page: clampedPage, totalPages: derivedTotalPages, onPageChange: onPageChange }) }))] }) }));
}
DataTable.displayName = 'DataTable';
//# sourceMappingURL=DataTable.js.map