import * as React from 'react';
import { ResultProps, ResultStatus } from './Result.types';

function SuccessCircleIcon() {
  return (
    <svg viewBox="0 0 72 72" fill="none" aria-hidden="true">
      <circle cx="36" cy="36" r="34" stroke="currentColor" strokeWidth="4" />
      <path
        d="M23 36.5L32 45.5L49 28.5"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ErrorCircleIcon() {
  return (
    <svg viewBox="0 0 72 72" fill="none" aria-hidden="true">
      <circle cx="36" cy="36" r="34" stroke="currentColor" strokeWidth="4" />
      <path
        d="M26 26L46 46M46 26L26 46"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WarningCircleIcon() {
  return (
    <svg viewBox="0 0 72 72" fill="none" aria-hidden="true">
      <circle cx="36" cy="36" r="34" stroke="currentColor" strokeWidth="4" />
      <path
        d="M36 22V38"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="36" cy="49" r="2.75" fill="currentColor" />
    </svg>
  );
}

function InfoCircleIcon() {
  return (
    <svg viewBox="0 0 72 72" fill="none" aria-hidden="true">
      <circle cx="36" cy="36" r="34" stroke="currentColor" strokeWidth="4" />
      <circle cx="36" cy="23" r="2.75" fill="currentColor" />
      <path
        d="M36 32V49"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function renderDefaultIcon(status: ResultStatus): React.ReactNode {
  switch (status) {
    case 'success':
      return <SuccessCircleIcon />;
    case 'error':
      return <ErrorCircleIcon />;
    case 'warning':
      return <WarningCircleIcon />;
    case 'info':
      return <InfoCircleIcon />;
    case '404':
      return <span className="ds-result__icon--code">404</span>;
    case '403':
      return <span className="ds-result__icon--code">403</span>;
    case '500':
      return <span className="ds-result__icon--code">500</span>;
    default:
      return <InfoCircleIcon />;
  }
}

export const Result = React.forwardRef<HTMLDivElement, ResultProps>(
  (
    {
      status = 'info',
      title,
      subTitle,
      icon,
      extra,
      children,
      className,
      style,
      role,
      ...restProps
    },
    ref
  ) => {
    const resultClasses = [
      'ds-result',
      `ds-result--${status}`,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const iconNode = icon !== undefined ? icon : renderDefaultIcon(status);

    return (
      <div
        ref={ref}
        className={resultClasses}
        style={style}
        role={role}
        {...restProps}
      >
        {iconNode && <div className="ds-result__icon" aria-hidden="true">{iconNode}</div>}
        {title && <h2 className="ds-result__title">{title}</h2>}
        {subTitle && <div className="ds-result__subtitle">{subTitle}</div>}
        {extra && <div className="ds-result__extra">{extra}</div>}
        {children && <div className="ds-result__content">{children}</div>}
      </div>
    );
  }
);

Result.displayName = 'Result';

