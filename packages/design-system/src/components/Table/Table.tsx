'use client';

import * as React from 'react';
import clsx from 'clsx';
import { TableProps } from './Table.types';
import { TableContext, TableContextValue } from './TableContext';

export const Table = React.forwardRef<HTMLTableElement, TableProps>(function Table(
  {
    size = 'md',
    density = 'comfortable',
    striped = false,
    hoverable = true,
    stickyHeader = false,
    className,
    children,
    ...props
  },
  ref
) {
  const contextValue = React.useMemo<TableContextValue>(
    () => ({
      size,
      density,
      striped,
      hoverable,
      stickyHeader,
    }),
    [size, density, striped, hoverable, stickyHeader]
  );

  return (
    <TableContext.Provider value={contextValue}>
      <table
        ref={ref}
        className={clsx(
          'ds-table',
          `ds-table--${size}`,
          `ds-table--${density}`,
          striped && 'ds-table--striped',
          hoverable && 'ds-table--hoverable',
          stickyHeader && 'ds-table--sticky-header',
          className
        )}
        {...props}
      >
        {children}
      </table>
    </TableContext.Provider>
  );
});

Table.displayName = 'Table';
