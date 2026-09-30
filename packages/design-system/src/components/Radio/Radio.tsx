'use client';

import * as React from 'react';
import { clsx } from 'clsx';
import { RadioProps } from './Radio.types';
import { SelectionShell } from '../_internal/SelectionShell';
import './Radio.css';

/**
 * Airdata Design System — Radio Component
 *
 * Production-ready mutually exclusive selection control adhering to Phase 02A contract.
 * Uses a native `<input type="radio">` requiring both `name` and `value` props to ensure
 * accessible grouping and unambiguous form submission.
 */
export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(function Radio(
  props: RadioProps,
  ref
) {
  const {
    id,
    name,
    value,
    size = 'md',
    label,
    helperText,
    required = false,
    disabled = false,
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
        '[Airdata Design System] Radio: Provided `label` is empty or non-rendering. An accessible name must provide meaningful text for assistive technologies.'
      );
    }
  }

  // Stable React 18 ID generation
  const reactId = React.useId();
  const controlId = id || reactId;
  const helperId = `${controlId}-helper`;

  // Merge consumer-provided aria-describedby with helper ID
  const describedByParts = [rest['aria-describedby'], helperText ? helperId : undefined]
    .filter(Boolean)
    .join(' ');

  const ariaDescribedBy = describedByParts
    ? Array.from(new Set(describedByParts.split(/\s+/))).join(' ')
    : undefined;

  const radioClasses = clsx(
    'ds-radio',
    `ds-radio--${size}`,
    {
      'ds-radio--disabled': disabled,
    }
  );

  return (
    <SelectionShell
      size={size}
      label={label}
      controlId={controlId}
      helperText={helperText}
      isInvalid={false}
      required={false}
      disabled={disabled}
      className={className}
    >
      <span className={radioClasses}>
        <input
          ref={ref}
          {...rest}
          id={controlId}
          type="radio"
          name={name}
          value={value}
          disabled={disabled}
          required={required}
          aria-describedby={ariaDescribedBy}
          className={clsx('ds-radio__input', controlClassName)}
        />
        <span className="ds-radio__indicator" aria-hidden="true">
          <span className="ds-radio__dot" />
        </span>
      </span>
    </SelectionShell>
  );
});

Radio.displayName = 'Radio';
