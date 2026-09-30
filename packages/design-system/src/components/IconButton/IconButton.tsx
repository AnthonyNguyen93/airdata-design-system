'use client';

import * as React from 'react';
import { clsx } from 'clsx';
import { IconButtonProps } from './IconButton.types';
import '../Button/Button.css';
import './IconButton.css';

/**
 * Airdata Design System — IconButton Component
 *
 * Compact square button for actions represented by an icon.
 * Enforces an accessible name via `aria-label` or `aria-labelledby`.
 *
 * Marked 'use client' to ensure robust event interception and activation suppression
 * across Next.js 14 App Router boundaries without serialization restrictions.
 */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  props: IconButtonProps,
  ref
) {
  const {
    variant = 'ghost',
    size = 'md',
    icon,
    loading = false,
    disabled = false,
    type = 'button',
    className,
    onClick,
    ...rest
  } = props;

  // Activity guard: suppress activation when disabled or actively loading
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || loading) {
      e.preventDefault();
      return;
    }
    onClick?.(e);
  };

  const buttonClasses = clsx(
    'ds-button',
    'ds-icon-button',
    `ds-button--${variant}`,
    `ds-button--${size}`,
    {
      'ds-button--loading': loading,
    },
    className
  );

  return (
    <button
      ref={ref}
      {...rest}
      type={type}
      className={buttonClasses}
      disabled={disabled}
      aria-busy={loading ? 'true' : rest['aria-busy']}
      onClick={handleClick}
    >
      <span className="ds-button__content">
        <span className="ds-button__icon" aria-hidden="true">
          {icon}
        </span>
      </span>

      {loading && (
        <span className="ds-button__spinner-container" aria-hidden="true">
          <svg
            className="ds-button__spinner"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
            <path d="M12 2a10 10 0 0 1 10 10" />
          </svg>
        </span>
      )}
    </button>
  );
});

IconButton.displayName = 'IconButton';
