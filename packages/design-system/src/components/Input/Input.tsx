'use client';

import * as React from 'react';
import { clsx } from 'clsx';
import { InputProps } from './Input.types';
import { FieldShell } from '../_internal/FieldShell';
import './Input.css';

/**
 * Airdata Design System — Input Component
 *
 * Production-ready single-line text entry field adhering to Phase 02A accessibility contract.
 * Renders a native `<input>` element with min-height geometry matching Button tiers,
 * stable React useId association, and merged aria-describedby feedback.
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  props: InputProps,
  ref
) {
  const {
    id,
    size = 'md',
    type = 'text',
    label,
    helperText,
    errorMessage,
    invalid = false,
    required = false,
    disabled = false,
    readOnly = false,
    className,
    controlClassName,
    ...rest
  } = props;

  // Development-only guard: Warn when a visible-label strategy is supplied but resolves to an empty/non-rendering value
  if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
    const labelVal = (props as { label?: unknown }).label;
    if (
      'label' in props &&
      (labelVal === null ||
        labelVal === undefined ||
        labelVal === false ||
        (typeof labelVal === 'string' && labelVal.trim() === ''))
    ) {
      console.warn(
        '[Airdata Design System] Input: Provided `label` is empty or non-rendering. An accessible name must provide meaningful text for assistive technologies.'
      );
    }
  }

  // Stable React 18 ID generation for SSR hydration consistency
  const reactId = React.useId();
  const controlId = id || reactId;

  // Effective invalid rule: explicit invalid=true OR meaningful errorMessage exists
  const effectiveInvalid = Boolean(
    invalid || (typeof errorMessage === 'string' ? errorMessage.trim().length > 0 : Boolean(errorMessage))
  );

  const helperId = `${controlId}-helper`;
  const errorId = `${controlId}-error`;

  // Merge consumer-provided aria-describedby with helper and error IDs without overriding
  const describedByParts = [
    rest['aria-describedby'],
    helperText ? helperId : undefined,
    effectiveInvalid && errorMessage ? errorId : undefined,
  ]
    .filter(Boolean)
    .join(' ');

  const ariaDescribedBy = describedByParts
    ? Array.from(new Set(describedByParts.split(/\s+/))).join(' ')
    : undefined;

  const inputClasses = clsx(
    'ds-input',
    `ds-input--${size}`,
    {
      'ds-input--invalid': effectiveInvalid,
      'ds-input--disabled': disabled,
      'ds-input--readonly': readOnly,
    },
    controlClassName
  );

  return (
    <FieldShell
      size={size}
      label={label}
      controlId={controlId}
      helperText={helperText}
      errorMessage={errorMessage}
      isInvalid={effectiveInvalid}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      className={className}
    >
      <input
        ref={ref}
        {...rest}
        id={controlId}
        type={type}
        disabled={disabled}
        required={required}
        readOnly={readOnly}
        aria-invalid={effectiveInvalid ? 'true' : undefined}
        aria-describedby={ariaDescribedBy}
        className={inputClasses}
      />
    </FieldShell>
  );
});

Input.displayName = 'Input';
