import * as React from 'react';
import { DataTableProps } from './DataTable.types';
export declare function DataTable<T>({ data, columns, getRowId, sorting: controlledSorting, defaultSorting, onSortingChange, sortMode, selectable, isRowSelectable, selectedRowIds: controlledSelectedRowIds, defaultSelectedRowIds, onSelectedRowIdsChange, emptyState, loading, loadingRows, size, density, striped, hoverable, stickyHeader, page, pageSize, totalItems, onPageChange, caption, captionSrOnly, 'aria-label': ariaLabel, scrollableRegion, className, containerClassName, }: DataTableProps<T>): React.JSX.Element;
export declare namespace DataTable {
    var displayName: string;
}
//# sourceMappingURL=DataTable.d.ts.map