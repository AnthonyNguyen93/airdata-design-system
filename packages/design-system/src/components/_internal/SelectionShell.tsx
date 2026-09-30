import * as React from 'react';
import { clsx } from 'clsx';
import './SelectionShell.css';

export interface SelectionShellProps {
  /** Size tier matching control ('sm' | 'md' | 'lg') */
  size?: 'sm' | 'md' | 'lg';
  /** Visible label text or element */
  label?: React.ReactNode;
  /** Stable DOM ID of the native form control */
  controlId: string;
  /** Helper hint message displayed below label */
  helperText?: React.ReactNode;
  /** Error message displayed when invalid */
  errorMessage?: React.ReactNode;
  /** Whether the field is in an invalid/error state */
  isInvalid?: boolean;
  /** Whether the control is required */
  required?: boolean;
  /** Whether the control is disabled */
  disabled?: boolean;
  /** Optional class name for the root selection container */
  className?: string;
  /** Interactive control slot (native input + indicator) */
  children: React.ReactNode;
}

/**
 * Airdata Design System — Internal Shared Selection Shell
 *
 * Private, unexported internal support infrastructure for Checkbox, Radio, and Switch layout composition.
 * Not a public Selection component; do NOT expose or export a public Selection API.
 * Renders the visible <label>, associated required marker, control container,
 * and helper/error feedback messages with stable ID associations.
 */
export function SelectionShell({
  size = 'md',
  label,
  controlId,
  helperText,
  errorMessage,
  isInvalid = false,
  required = false,
  disabled = false,
  className,
  children,
}: SelectionShellProps) {
  const helperId = `${controlId}-helper`;
  const errorId = `${controlId}-error`;

  const hasVisibleLabel =
    label !== undefined &&
    label !== null &&
    label !== false &&
    label !== '';

  const rootClasses = clsx(
    'ds-selection',
    `ds-selection--${size}`,
    {
      'ds-selection--invalid': isInvalid,
      'ds-selection--disabled': disabled,
      'ds-selection--has-label': hasVisibleLabel,
    },
    className
  );

  const feedbackContent =
    helperText || (isInvalid && errorMessage) ? (
      <div className="ds-selection__feedback">
        {isInvalid && errorMessage && (
          <p id={errorId} className="ds-selection__error">
            {errorMessage}
          </p>
        )}
        {helperText && (
          <p id={helperId} className="ds-selection__helper">
            {helperText}
          </p>
        )}
      </div>
    ) : null;

  if (hasVisibleLabel) {
    return (
      <div className={rootClasses}>
        <label htmlFor={controlId} className="ds-selection__main">
          <span className="ds-selection__control">{children}</span>
          <span className="ds-selection__label">
            <span className="ds-selection__label-text">{label}</span>
            {required && (
              <span className="ds-selection__required-marker" aria-hidden="true">
                *
              </span>
            )}
          </span>
        </label>
        {feedbackContent}
      </div>
    );
  }

  return (
    <div className={rootClasses}>
      <div className="ds-selection__main">
        <span className="ds-selection__control">{children}</span>
      </div>
      {feedbackContent}
    </div>
  );
}
