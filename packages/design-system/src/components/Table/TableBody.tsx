import * as React from 'react';
import clsx from 'clsx';
import { TableBodyProps } from './Table.types';

export const TableBody = React.forwardRef<HTMLTableSectionElement, TableBodyProps>(
  function TableBody({ className, children, ...props }, ref) {
    return (
      <tbody ref={ref} className={clsx('ds-table-body', className)} {...props}>
        {children}
      </tbody>
    );
  }
);

TableBody.displayName = 'TableBody';
