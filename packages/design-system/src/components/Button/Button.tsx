'use client';

import * as React from 'react';
import { clsx } from 'clsx';
import { ButtonProps } from './Button.types';
import './Button.css';

/**
 * Airdata Design System — Button Component
 *
 * Production-ready action component adhering to the Phase 02A accessibility contract.
 * Renders a native `<button>` element with safe default `type="button"`, token-driven
 * variants, and distinct loading and disabled state semantics.
 *
 * Designed as a clean library primitive compatible with both Server and Client Components.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    leadingIcon,
    trailingIcon,
    loading = false,
    fullWidth = false,
    disabled = false,
    type = 'button',
    className,
    children,
    onClick,
    ...rest
  },
  ref
) {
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
    `ds-button--${variant}`,
    `ds-button--${size}`,
    {
      'ds-button--loading': loading,
      'ds-button--full-width': fullWidth,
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
        {leadingIcon && (
          <span className="ds-button__icon ds-button__icon--leading" aria-hidden="true">
            {leadingIcon}
          </span>
        )}
        {children && <span className="ds-button__label">{children}</span>}
        {trailingIcon && (
          <span className="ds-button__icon ds-button__icon--trailing" aria-hidden="true">
            {trailingIcon}
          </span>
        )}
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

Button.displayName = 'Button';
