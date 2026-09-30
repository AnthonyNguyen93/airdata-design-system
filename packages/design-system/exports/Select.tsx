'use client';

import * as React from 'react';
import { clsx } from 'clsx';
import { SelectProps } from './Select.types';
import { FieldShell } from '../_internal/FieldShell';
import './Select.css';

/**
 * Airdata Design System — Select Component
 *
 * Production-ready native single-select primitive adhering to Phase 02A accessibility contract.
 * Semantic root is a real HTML <select> element with native <option> and <optgroup> children.
 * Min-height geometry matches locked Input and Button tiers (32px, 40px, 48px).
 * Features stable React useId association, merged aria-describedby feedback, and token-driven visual styling.
 */
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  props: SelectProps,
  ref
) {
  const {
    id,
    size = 'md',
    label,
    helperText,
    errorMessage,
    invalid = false,
    required = false,
    disabled = false,
    className,
    controlClassName,
    children,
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
        '[Airdata Design System] Select: Provided `label` is empty or non-rendering. An accessible name must provide meaningful text for assistive technologies.'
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

  const selectWrapperClasses = clsx(
    'ds-select',
    `ds-select--${size}`,
    {
      'ds-select--invalid': effectiveInvalid,
      'ds-select--disabled': disabled,
    }
  );

  const controlClasses = clsx(
    'ds-select__control',
    `ds-select__control--${size}`,
    {
      'ds-select__control--invalid': effectiveInvalid,
      'ds-select__control--disabled': disabled,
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
      className={className}
    >
      <div className={selectWrapperClasses}>
        <select
          ref={ref}
          {...rest}
          id={controlId}
          disabled={disabled}
          required={required}
          aria-invalid={effectiveInvalid ? 'true' : undefined}
          aria-describedby={ariaDescribedBy}
          className={controlClasses}
        >
          {children}
        </select>
        <svg
          className="ds-select__chevron"
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3.5 6L8 10.5L12.5 6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </FieldShell>
  );
});

Select.displayName = 'Select';
