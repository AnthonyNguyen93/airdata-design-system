import * as React from 'react';
import clsx from 'clsx';
import { BreadcrumbItemProps } from './Breadcrumb.types';

export const BreadcrumbItem = React.forwardRef<HTMLElement, BreadcrumbItemProps>(
  function BreadcrumbItem(
    {
      children,
      href,
      current = false,
      icon,
      className,
      ...rest
    },
    ref
  ) {
    const content = (
      <>
        {icon && (
          <span className="ds-breadcrumb__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="ds-breadcrumb__label">{children}</span>
      </>
    );

    if (current) {
      return (
        <span
          ref={ref as React.Ref<HTMLSpanElement>}
          className={clsx('ds-breadcrumb__link', 'ds-breadcrumb__link--current', className)}
          aria-current="page"
          {...rest}
        >
          {content}
        </span>
      );
    }

    if (href) {
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={href}
          className={clsx('ds-breadcrumb__link', className)}
          {...rest}
        >
          {content}
        </a>
      );
    }

    return (
      <span
        ref={ref as React.Ref<HTMLSpanElement>}
        className={clsx('ds-breadcrumb__text', className)}
        {...rest}
      >
        {content}
      </span>
    );
  }
);

BreadcrumbItem.displayName = 'BreadcrumbItem';
