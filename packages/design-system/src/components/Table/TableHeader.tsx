import * as React from 'react';
import clsx from 'clsx';
import { TableHeaderProps } from './Table.types';

export const TableHeader = React.forwardRef<HTMLTableSectionElement, TableHeaderProps>(
  function TableHeader({ className, children, ...props }, ref) {
    return (
      <thead ref={ref} className={clsx('ds-table-header', className)} {...props}>
        {children}
      </thead>
    );
  }
);

TableHeader.displayName = 'TableHeader';
