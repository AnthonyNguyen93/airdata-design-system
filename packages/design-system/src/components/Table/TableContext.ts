'use client';

import * as React from 'react';
import { TableSize, TableDensity } from './Table.types';

export interface TableContextValue {
  size: TableSize;
  density: TableDensity;
  striped: boolean;
  hoverable: boolean;
  stickyHeader: boolean;
}

export const TableContext = React.createContext<TableContextValue>({
  size: 'md',
  density: 'comfortable',
  striped: false,
  hoverable: true,
  stickyHeader: false,
});

export function useTableContext(): TableContextValue {
  return React.useContext(TableContext);
}
