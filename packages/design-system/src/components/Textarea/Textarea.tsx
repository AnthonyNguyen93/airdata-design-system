'use client';

import * as React from 'react';
import { clsx } from 'clsx';
import { TextareaProps } from './Textarea.types';
import { FieldShell } from '../_internal/FieldShell';
import './Textarea.css';

const DEFAULT_ROWS = {
  sm: 2,
  md: 3,
  lg: 4,
} as const;

/**
 * Airdata Design System — Textarea Component
 *
 * Multi-line text entry field adhering to Phase 02A accessibility contract.
 * Renders a native `<textarea>` element with vertical resize by default,
 * token-derived min-heights from locked spacing primitives, and stable React useId association.
 */
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  props: TextareaProps,
  ref
) {
  const {
    id,
    size = 'md',
    resize = 'vertical',
    rows,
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
        '[Airdata Design System] Textarea: Provided `label` is empty or non-rendering. An accessible name must provide meaningful text for assistive technologies.'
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

  const effectiveRows = rows ?? DEFAULT_ROWS[size];

  const textareaClasses = clsx(
    'ds-textarea',
    `ds-textarea--${size}`,
    `ds-textarea--resize-${resize}`,
    {
      'ds-textarea--invalid': effectiveInvalid,
      'ds-textarea--disabled': disabled,
      'ds-textarea--readonly': readOnly,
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
      <textarea
        ref={ref}
        {...rest}
        id={controlId}
        rows={effectiveRows}
        disabled={disabled}
        required={required}
        readOnly={readOnly}
        aria-invalid={effectiveInvalid ? 'true' : undefined}
        aria-describedby={ariaDescribedBy}
        className={textareaClasses}
      />
    </FieldShell>
  );
});

Textarea.displayName = 'Textarea';
