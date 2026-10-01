import * as React from 'react';
import clsx from 'clsx';
import { TableRowProps } from './Table.types';

export const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(
  function TableRow({ selected, disabled, className, children, ...props }, ref) {
    return (
      <tr
        ref={ref}
        className={clsx(
          'ds-table-row',
          selected && 'ds-table-row--selected',
          disabled && 'ds-table-row--disabled',
          className
        )}
        aria-selected={selected !== undefined ? selected : undefined}
        {...props}
      >
        {children}
      </tr>
    );
  }
);

TableRow.displayName = 'TableRow';
