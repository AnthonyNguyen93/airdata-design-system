import * as React from 'react';
import { clsx } from 'clsx';
import './FieldShell.css';

export interface FieldShellProps {
  /** Size tier matching control ('sm' | 'md' | 'lg') */
  size?: 'sm' | 'md' | 'lg';
  /** Visible label text or element */
  label?: React.ReactNode;
  /** Stable DOM ID of the native form control */
  controlId: string;
  /** Helper hint message displayed below control */
  helperText?: React.ReactNode;
  /** Error message displayed when field is invalid */
  errorMessage?: React.ReactNode;
  /** Whether the field is in an invalid/error state */
  isInvalid?: boolean;
  /** Whether the control is required */
  required?: boolean;
  /** Whether the control is disabled */
  disabled?: boolean;
  /** Whether the control is read-only */
  readOnly?: boolean;
  /** Optional class name for the field root container */
  className?: string;
  /** Control element (native <input> or <textarea>) */
  children: React.ReactNode;
}

/**
 * Airdata Design System — Internal Shared Field Shell
 *
 * Private, unexported internal support infrastructure for field layout composition.
 * Not a public Field component; do NOT expose or export a public Field API.
 * Renders the visible <label>, associated required marker, control container,
 * and helper/error feedback messages with stable ID associations.
 */
export function FieldShell({
  size = 'md',
  label,
  controlId,
  helperText,
  errorMessage,
  isInvalid = false,
  required = false,
  disabled = false,
  readOnly = false,
  className,
  children,
}: FieldShellProps) {
  const helperId = `${controlId}-helper`;
  const errorId = `${controlId}-error`;

  const hasVisibleLabel =
    label !== undefined &&
    label !== null &&
    label !== false &&
    label !== '';

  const fieldClasses = clsx(
    'ds-field',
    `ds-field--${size}`,
    {
      'ds-field--invalid': isInvalid,
      'ds-field--disabled': disabled,
      'ds-field--readonly': readOnly,
    },
    className
  );

  return (
    <div className={fieldClasses}>
      {hasVisibleLabel && (
        <label htmlFor={controlId} className="ds-field__label">
          <span className="ds-field__label-text">{label}</span>
          {required && (
            <span className="ds-field__required-marker" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className="ds-field__control-container">{children}</div>

      {(helperText || (isInvalid && errorMessage)) && (
        <div className="ds-field__feedback">
          {isInvalid && errorMessage && (
            <p id={errorId} className="ds-field__error">
              {errorMessage}
            </p>
          )}
          {helperText && (
            <p id={helperId} className="ds-field__helper">
              {helperText}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
