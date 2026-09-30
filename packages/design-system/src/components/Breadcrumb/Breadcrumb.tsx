import * as React from 'react';
import clsx from 'clsx';
import { BreadcrumbProps } from './Breadcrumb.types';

const DefaultChevron = (
  <svg
    width="14"
    height="14"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="ds-breadcrumb__separator-icon"
  >
    <path d="M6 12l4-4-4-4" />
  </svg>
);

export const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(
  function Breadcrumb(
    {
      children,
      separator = DefaultChevron,
      'aria-label': ariaLabel = 'Breadcrumb',
      className,
      ...rest
    },
    ref
  ) {
    const validChildren = React.Children.toArray(children).filter(React.isValidElement);

    return (
      <nav
        ref={ref}
        aria-label={ariaLabel}
        className={clsx('ds-breadcrumb', className)}
        {...rest}
      >
        <ol className="ds-breadcrumb__list">
          {validChildren.map((child, index) => {
            const isLast = index === validChildren.length - 1;
            return (
              <li key={child.key ?? index} className="ds-breadcrumb__item">
                {child}
                {!isLast && (
                  <span className="ds-breadcrumb__separator" aria-hidden="true">
                    {separator}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }
);

Breadcrumb.displayName = 'Breadcrumb';
