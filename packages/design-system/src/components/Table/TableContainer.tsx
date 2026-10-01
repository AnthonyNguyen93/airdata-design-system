import * as React from 'react';
import clsx from 'clsx';
import { TableContainerProps } from './Table.types';

export const TableContainer = React.forwardRef<HTMLDivElement, TableContainerProps>(
  function TableContainer(
    { 'aria-label': ariaLabel, className, children, tabIndex = 0, ...props },
    ref
  ) {
    return (
      <div
        ref={ref}
        role="region"
        aria-label={ariaLabel || 'Scrollable data table'}
        tabIndex={tabIndex}
        className={clsx('ds-table-container', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

TableContainer.displayName = 'TableContainer';
