import * as React from 'react';
import clsx from 'clsx';
import { TableCellProps } from './Table.types';

export const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  function TableCell({ align, className, children, ...props }, ref) {
    return (
      <td
        ref={ref}
        className={clsx(
          'ds-table-cell',
          align && `ds-table-cell--align-${align}`,
          className
        )}
        {...props}
      >
        {children}
      </td>
    );
  }
);

TableCell.displayName = 'TableCell';
