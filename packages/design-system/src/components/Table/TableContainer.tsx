import * as React from 'react';
import clsx from 'clsx';
import { TableContainerProps } from './Table.types';

export const TableContainer = React.forwardRef<HTMLDivElement, TableContainerProps>(
  function TableContainer(
    {
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      role: roleProp,
      scrollableRegion = false,
      className,
      children,
      tabIndex: tabIndexProp,
      ...props
    },
    ref
  ) {
    const hasAccessibleName = Boolean(ariaLabel || ariaLabelledby);

    // role="region" is allowed only when an accessible name is present.
    // If no accessible name is provided, avoid creating an unnamed landmark.
    let computedRole = roleProp;
    if (!computedRole && scrollableRegion && hasAccessibleName) {
      computedRole = 'region';
    } else if (computedRole === 'region' && !hasAccessibleName) {
      computedRole = undefined;
    }

    // tabIndex: assign 0 only when scrollableRegion is true (or explicitly specified)
    const computedTabIndex =
      tabIndexProp !== undefined ? tabIndexProp : scrollableRegion ? 0 : undefined;

    return (
      <div
        ref={ref}
        role={computedRole}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        tabIndex={computedTabIndex}
        className={clsx('ds-table-container', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

TableContainer.displayName = 'TableContainer';
