import * as React from 'react';
export type TableSize = 'sm' | 'md' | 'lg';
export type TableDensity = 'compact' | 'comfortable';
export type TableAlign = 'start' | 'center' | 'end';
export type TableSortDirection = 'asc' | 'desc' | 'none';
export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
    /** Size variant affecting typography and baseline spacing */
    size?: TableSize;
    /** Row density determining cell padding and minimum row height */
    density?: TableDensity;
    /** Alternating row striping */
    striped?: boolean;
    /** Highlight row on hover */
    hoverable?: boolean;
    /** Sticky header row positioning */
    stickyHeader?: boolean;
}
export interface TableHeaderProps extends React.HTMLAttributes<HTMLTableSectionElement> {
}
export interface TableBodyProps extends React.HTMLAttributes<HTMLTableSectionElement> {
}
export interface TableFooterProps extends React.HTMLAttributes<HTMLTableSectionElement> {
}
export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
    /** Indicates whether the row is currently selected */
    selected?: boolean;
    /** Indicates whether the row is disabled */
    disabled?: boolean;
}
export interface TableHeadProps extends Omit<React.ThHTMLAttributes<HTMLTableCellElement>, 'align'> {
    /** Content alignment */
    align?: TableAlign;
    /** Header cell scope (defaults to "col") */
    scope?: 'col' | 'row' | 'colgroup' | 'rowgroup';
    /** Whether the column header is sortable */
    sortable?: boolean;
    /** Current sort direction */
    sortDirection?: TableSortDirection;
    /** Callback invoked when sortable header is clicked or activated */
    onSort?: () => void;
}
export interface TableCellProps extends Omit<React.TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
    /** Content alignment */
    align?: TableAlign;
}
export interface TableCaptionProps extends React.HTMLAttributes<HTMLTableCaptionElement> {
    /** Whether the caption should be visually hidden (screen-reader only) */
    srOnly?: boolean;
}
export interface TableContainerProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Accessible label for scrollable region */
    'aria-label'?: string;
}
//# sourceMappingURL=Table.types.d.ts.map