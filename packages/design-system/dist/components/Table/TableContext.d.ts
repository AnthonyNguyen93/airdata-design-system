import * as React from 'react';
import { TableSize, TableDensity } from './Table.types';
export interface TableContextValue {
    size: TableSize;
    density: TableDensity;
    striped: boolean;
    hoverable: boolean;
    stickyHeader: boolean;
}
export declare const TableContext: React.Context<TableContextValue>;
export declare function useTableContext(): TableContextValue;
//# sourceMappingURL=TableContext.d.ts.map