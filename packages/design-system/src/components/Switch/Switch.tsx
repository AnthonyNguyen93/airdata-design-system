'use client';

import * as React from 'react';
import { clsx } from 'clsx';
import { SwitchProps } from './Switch.types';
import { SelectionShell } from '../_internal/SelectionShell';
import './Switch.css';

/**
 * Airdata Design System — Switch Component
 *
 * Production-ready instant setting toggle adhering to Phase 02A contract.
 * Uses a native `<input type="checkbox" role="switch">` to preserve native form
 * participation, standard Space-key toggle, and assistive technology switch semantics.
 */
export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  props: SwitchProps,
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
        '[Airdata Design System] Switch: Provided `label` is empty or non-rendering. An accessible name must provide meaningful text for assistive technologies.'
      );
    }
  }

  // Stable React 18 ID generation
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

  const switchClasses = clsx(
    'ds-switch',
    `ds-switch--${size}`,
    {
      'ds-switch--invalid': effectiveInvalid,
      'ds-switch--disabled': disabled,
    }
  );

  return (
    <SelectionShell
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
      <span className={switchClasses}>
        <input
          ref={ref}
          {...rest}
          id={controlId}
          type="checkbox"
          role="switch"
          disabled={disabled}
          required={required}
          aria-invalid={effectiveInvalid ? 'true' : undefined}
          aria-describedby={ariaDescribedBy}
          className={clsx('ds-switch__input', controlClassName)}
        />
        <span className="ds-switch__track" aria-hidden="true">
          <span className="ds-switch__thumb" />
        </span>
      </span>
    </SelectionShell>
  );
});

Switch.displayName = 'Switch';
