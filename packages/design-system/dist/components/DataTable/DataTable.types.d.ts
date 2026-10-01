import * as React from 'react';
import { TableSize, TableDensity, TableAlign } from '../Table';
export interface DataTableColumn<T> {
    /** Unique identifier for the column */
    id: string;
    /** Header label or custom node */
    header: React.ReactNode;
    /** Key of row data or accessor function returning cell content */
    accessor?: keyof T | ((row: T) => React.ReactNode);
    /** Whether the column can be sorted */
    sortable?: boolean;
    /**
     * Explicit value extractor for client-side sorting.
     * Resolves to a sortable primitive (string, number, Date, boolean, null, undefined).
     * Used when accessor returns React.ReactNode or complex structure.
     */
    sortValue?: keyof T | ((row: T) => string | number | Date | boolean | null | undefined);
    /**
     * Custom comparator for client-side sorting.
     * Highest priority over sortValue and accessor.
     * Return negative if a < b, positive if a > b, 0 if equal.
     */
    compare?: (a: T, b: T) => number;
    /** Custom accessible label for sort button */
    sortButtonLabel?: string | ((direction: 'asc' | 'desc' | 'none') => string);
    /** Alignment of header and cell content */
    align?: TableAlign;
    /** Optional column width (e.g. "120px" or 120) */
    width?: string | number;
    /** Custom class name for header cell */
    headerClassName?: string;
    /** Custom class name for body cells in this column */
    cellClassName?: string;
}
export interface DataTableSorting {
    columnId: string;
    direction: 'asc' | 'desc';
}
export type DataTableSortMode = 'client' | 'server';
export interface DataTableProps<T> {
    /** Array of row data records */
    data: T[];
    /** Column definitions */
    columns: DataTableColumn<T>[];
    /** Required function providing a unique, stable string ID for each row */
    getRowId: (row: T) => string;
    /** Controlled sort state */
    sorting?: DataTableSorting | null;
    /** Initial sort state for uncontrolled sorting */
    defaultSorting?: DataTableSorting | null;
    /** Callback fired when sort column or direction changes */
    onSortingChange?: (sorting: DataTableSorting | null) => void;
    /** Sorting mode: "client" performs in-memory sort without mutating data; "server" delegates to consumer */
    sortMode?: DataTableSortMode;
    /** Whether row selection is enabled */
    selectable?: boolean;
    /** Predicate determining if an individual row can be selected */
    isRowSelectable?: (row: T) => boolean;
    /** Controlled array of selected row IDs */
    selectedRowIds?: string[];
    /** Initial selected row IDs for uncontrolled selection */
    defaultSelectedRowIds?: string[];
    /** Callback fired when selection changes */
    onSelectedRowIdsChange?: (selectedRowIds: string[]) => void;
    /** Custom empty state node when data is empty and not loading */
    emptyState?: React.ReactNode;
    /** Whether data is currently loading */
    loading?: boolean;
    /** Number of skeleton rows to render during loading */
    loadingRows?: number;
    /** Table size variant */
    size?: TableSize;
    /** Row density */
    density?: TableDensity;
    /** Alternating row striping */
    striped?: boolean;
    /** Highlight row on hover */
    hoverable?: boolean;
    /** Sticky header row */
    stickyHeader?: boolean;
    /** Active 1-indexed page number for pagination */
    page?: number;
    /** Number of items per page */
    pageSize?: number;
    /** Total count of items across all pages */
    totalItems?: number;
    /** Callback fired when page is changed */
    onPageChange?: (page: number) => void;
    /** Accessible caption text */
    caption?: React.ReactNode;
    /** Whether caption should be screen-reader only */
    captionSrOnly?: boolean;
    /** Accessible label for scrollable container */
    'aria-label'?: string;
    /**
     * When true, designates the table container as a keyboard-accessible scroll region
     * (sets tabIndex={0} and role="region" if an accessible name is present).
     * Defaults to false to prevent unnecessary tab stops and unnamed landmarks.
     */
    scrollableRegion?: boolean;
    /** Custom class name for table */
    className?: string;
    /** Custom class name for outer table container */
    containerClassName?: string;
}
//# sourceMappingURL=DataTable.types.d.ts.map