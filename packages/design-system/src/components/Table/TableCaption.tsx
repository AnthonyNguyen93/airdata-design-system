import * as React from 'react';
import clsx from 'clsx';
import { TableCaptionProps } from './Table.types';

export const TableCaption = React.forwardRef<HTMLTableCaptionElement, TableCaptionProps>(
  function TableCaption({ srOnly = false, className, children, ...props }, ref) {
    return (
      <caption
        ref={ref}
        className={clsx('ds-table-caption', srOnly && 'sr-only', className)}
        {...props}
      >
        {children}
      </caption>
    );
  }
);

TableCaption.displayName = 'TableCaption';
