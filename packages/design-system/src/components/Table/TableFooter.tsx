import * as React from 'react';
import clsx from 'clsx';
import { TableFooterProps } from './Table.types';

export const TableFooter = React.forwardRef<HTMLTableSectionElement, TableFooterProps>(
  function TableFooter({ className, children, ...props }, ref) {
    return (
      <tfoot ref={ref} className={clsx('ds-table-footer', className)} {...props}>
        {children}
      </tfoot>
    );
  }
);

TableFooter.displayName = 'TableFooter';
