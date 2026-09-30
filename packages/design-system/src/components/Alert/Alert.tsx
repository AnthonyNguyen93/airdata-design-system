'use client';

import * as React from 'react';
import clsx from 'clsx';
import { AlertProps, AlertVariant } from './Alert.types';

function renderDefaultIcon(variant: AlertVariant) {
  switch (variant) {
    case 'success':
      return (
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
            clipRule="evenodd"
          />
        </svg>
      );
    case 'warning':
      return (
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
            clipRule="evenodd"
          />
        </svg>
      );
    case 'error':
      return (
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
            clipRule="evenodd"
          />
        </svg>
      );
    case 'info':
    default:
      return (
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.247.25v3.5a.25.25 0 01-.247.25H9a.75.75 0 000 1.5h2a.75.75 0 000-1.5h-.253a.25.25 0 01-.247-.25v-4.25A.75.75 0 009.75 9H9z"
            clipRule="evenodd"
          />
        </svg>
      );
  }
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    variant = 'info',
    title,
    children,
    icon,
    action,
    dismissible = false,
    onDismiss,
    className,
    role,
    ...rest
  },
  ref
) {
  if (process.env.NODE_ENV !== 'production' && dismissible && !onDismiss) {
    console.warn(
      '[Airdata Design System] Alert: `dismissible={true}` was provided without an `onDismiss` handler.'
    );
  }

  // Ordinary semantic container by default to prevent over-announcing static content.
  // Consumers can explicitly provide role="status" (polite) or role="alert" (assertive) when dynamically announcing.

  // Determine effective icon
  const resolvedIcon = icon === null ? null : (icon ?? renderDefaultIcon(variant));

  return (
    <div
      ref={ref}
      role={role}
      className={clsx('ds-alert', `ds-alert--${variant}`, className)}
      {...rest}
    >
      {resolvedIcon && (
        <span className="ds-alert__icon" aria-hidden="true">
          {resolvedIcon}
        </span>
      )}
      <div className="ds-alert__content">
        {title && <div className="ds-alert__title">{title}</div>}
        {children && <div className="ds-alert__body">{children}</div>}
        {action && <div className="ds-alert__action">{action}</div>}
      </div>
      {dismissible && (
        <button
          type="button"
          className="ds-alert__dismiss"
          aria-label="Dismiss alert"
          onClick={onDismiss}
        >
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </div>
  );
});

Alert.displayName = 'Alert';
