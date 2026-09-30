'use client';

import * as React from 'react';
import clsx from 'clsx';
import { PaginationProps } from './Pagination.types';
import { getPaginationItems } from './pagination-utils';

const ChevronLeft = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="ds-pagination__icon"
  >
    <path d="M10 12l-4-4 4-4" />
  </svg>
);

const ChevronRight = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="ds-pagination__icon"
  >
    <path d="M6 12l4-4-4-4" />
  </svg>
);

export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  function Pagination(
    {
      page,
      totalPages,
      onPageChange,
      siblingCount = 1,
      boundaryCount = 1,
      disabled = false,
      'aria-label': ariaLabel = 'Pagination',
      className,
      ...rest
    },
    ref
  ) {
    const safeTotalPages = Math.max(1, Math.floor(totalPages || 1));
    const safeCurrentPage = Math.min(Math.max(1, Math.floor(page || 1)), safeTotalPages);

    const items = getPaginationItems(safeCurrentPage, safeTotalPages, siblingCount, boundaryCount);

    const isPrevDisabled = disabled || safeCurrentPage <= 1;
    const isNextDisabled = disabled || safeCurrentPage >= safeTotalPages;

    const handlePageClick = (targetPage: number) => {
      if (disabled || targetPage === safeCurrentPage) return;
      onPageChange?.(targetPage);
    };

    const handlePrevClick = () => {
      if (isPrevDisabled) return;
      onPageChange?.(safeCurrentPage - 1);
    };

    const handleNextClick = () => {
      if (isNextDisabled) return;
      onPageChange?.(safeCurrentPage + 1);
    };

    return (
      <nav
        ref={ref}
        role="navigation"
        aria-label={ariaLabel}
        className={clsx('ds-pagination', className)}
        {...rest}
      >
        <ul className="ds-pagination__list">
          {/* Previous Page Button */}
          <li className="ds-pagination__item">
            <button
              type="button"
              className={clsx('ds-pagination__btn', 'ds-pagination__btn--nav', 'ds-pagination__btn--prev')}
              aria-label="Previous page"
              aria-disabled={isPrevDisabled || undefined}
              disabled={isPrevDisabled}
              onClick={handlePrevClick}
            >
              {ChevronLeft}
            </button>
          </li>

          {/* Numbered and Ellipsis Items */}
          {items.map((item, index) => {
            if (item.type === 'ellipsis') {
              return (
                <li key={`ellipsis-${item.key}-${index}`} className="ds-pagination__item">
                  <span className="ds-pagination__ellipsis" aria-hidden="true">
                    &#8230;
                  </span>
                </li>
              );
            }

            const isCurrent = item.value === safeCurrentPage;
            return (
              <li key={`page-${item.value}`} className="ds-pagination__item">
                <button
                  type="button"
                  className={clsx(
                    'ds-pagination__btn',
                    'ds-pagination__btn--page',
                    isCurrent && 'ds-pagination__btn--active'
                  )}
                  aria-label={`Page ${item.value}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  disabled={disabled}
                  onClick={() => handlePageClick(item.value)}
                >
                  {item.value}
                </button>
              </li>
            );
          })}

          {/* Next Page Button */}
          <li className="ds-pagination__item">
            <button
              type="button"
              className={clsx('ds-pagination__btn', 'ds-pagination__btn--nav', 'ds-pagination__btn--next')}
              aria-label="Next page"
              aria-disabled={isNextDisabled || undefined}
              disabled={isNextDisabled}
              onClick={handleNextClick}
            >
              {ChevronRight}
            </button>
          </li>
        </ul>
      </nav>
    );
  }
);

Pagination.displayName = 'Pagination';
