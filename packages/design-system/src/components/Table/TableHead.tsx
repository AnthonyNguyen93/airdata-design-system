'use client';

import * as React from 'react';
import clsx from 'clsx';
import { TableHeadProps, TableSortDirection } from './Table.types';

/**
 * Temporary sort indicator icon component
 * Marked as temporary pending Phase 03A Iconography
 */
function TemporarySortIndicator({ direction }: { direction?: TableSortDirection }) {
  if (direction === 'asc') {
    return (
      <svg
        className="ds-table-sort-icon ds-table-sort-icon--asc"
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M8 4l4 5H4l4-5z" />
      </svg>
    );
  }

  if (direction === 'desc') {
    return (
      <svg
        className="ds-table-sort-icon ds-table-sort-icon--desc"
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M8 12L4 7h8l-4 5z" />
      </svg>
    );
  }

  // Unsorted / none state: dual neutral arrows
  return (
    <svg
      className="ds-table-sort-icon ds-table-sort-icon--none"
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M8 2.5l3 3.5H5l3-3.5zm0 11l-3-3.5h6l-3 3.5z" />
    </svg>
  );
}

export const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
  function TableHead(
    {
      scope = 'col',
      align = 'start',
      sortable = false,
      sortDirection = 'none',
      onSort,
      sortButtonLabel,
      className,
      children,
      ...props
    },
    ref
  ) {
    const ariaSortValue = sortable
      ? sortDirection === 'asc'
        ? 'ascending'
        : sortDirection === 'desc'
        ? 'descending'
        : 'none'
      : undefined;

    const accessibleSortLabel = React.useMemo(() => {
      if (!sortable) return undefined;
      if (sortButtonLabel) return sortButtonLabel;
      if (typeof children === 'string') {
        const nextAction =
          sortDirection === 'asc'
            ? 'sắp xếp giảm dần'
            : sortDirection === 'desc'
            ? 'hủy sắp xếp'
            : 'sắp xếp tăng dần';
        return `${children} (${nextAction})`;
      }
      return undefined;
    }, [sortable, sortButtonLabel, children, sortDirection]);

    return (
      <th
        ref={ref}
        scope={scope}
        aria-sort={ariaSortValue}
        className={clsx(
          'ds-table-head',
          align && `ds-table-cell--align-${align}`,
          sortable && 'ds-table-head--sortable',
          sortable && sortDirection !== 'none' && 'ds-table-head--sorted',
          className
        )}
        {...props}
      >
        {sortable ? (
          <button
            type="button"
            className="ds-table-head-sort-button"
            onClick={onSort}
            aria-label={accessibleSortLabel}
          >
            <span className="ds-table-head-label">{children}</span>
            <span className="ds-table-head-sort-indicator" aria-hidden="true">
              <TemporarySortIndicator direction={sortDirection} />
            </span>
          </button>
        ) : (
          children
        )}
      </th>
    );
  }
);

TableHead.displayName = 'TableHead';
