'use client';

import * as React from 'react';
import { clsx } from 'clsx';
import { CheckboxProps } from './Checkbox.types';
import { SelectionShell } from '../_internal/SelectionShell';
import './Checkbox.css';

/**
 * Safe isomorphic layout effect that avoids SSR warnings in Next.js App Router
 */
const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;

/**
 * Utility to compose multiple refs (supporting callback refs and object refs)
 */
function useComposedRefs<T>(...refs: Array<React.Ref<T> | undefined>): React.RefCallback<T> {
  return React.useCallback(
    (node: T | null) => {
      refs.forEach((r) => {
        if (!r) return;
        if (typeof r === 'function') {
          r(node);
        } else {
          (r as React.MutableRefObject<T | null>).current = node;
        }
      });
    },
    refs // eslint-disable-line react-hooks/exhaustive-deps
  );
}

/**
 * Airdata Design System — Checkbox Component
 *
 * Production-ready binary and indeterminate selection control adhering to Phase 02A contract.
 * Uses a native `<input type="checkbox">` with DOM property synchronization for `.indeterminate`,
 * wrapped in an internal SelectionShell for accessible labeling and description association.
 */
export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  props: CheckboxProps,
  ref
) {
  const {
    id,
    size = 'md',
    label,
    helperText,
    errorMessage,
    invalid = false,
    indeterminate = false,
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
        '[Airdata Design System] Checkbox: Provided `label` is empty or non-rendering. An accessible name must provide meaningful text for assistive technologies.'
      );
    }
  }

  // Stable React 18 ID generation
  const reactId = React.useId();
  const controlId = id || reactId;

  // Ref composition and indeterminate DOM property synchronization
  const internalRef = React.useRef<HTMLInputElement | null>(null);
  const composedRef = useComposedRefs(ref, internalRef);

  useIsomorphicLayoutEffect(() => {
    if (internalRef.current) {
      internalRef.current.indeterminate = Boolean(indeterminate);
    }
  });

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

  const checkboxClasses = clsx(
    'ds-checkbox',
    `ds-checkbox--${size}`,
    {
      'ds-checkbox--invalid': effectiveInvalid,
      'ds-checkbox--disabled': disabled,
      'ds-checkbox--indeterminate': indeterminate,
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
      <span className={checkboxClasses}>
        <input
          ref={composedRef}
          {...rest}
          id={controlId}
          type="checkbox"
          disabled={disabled}
          required={required}
          aria-invalid={effectiveInvalid ? 'true' : undefined}
          aria-describedby={ariaDescribedBy}
          className={clsx('ds-checkbox__input', controlClassName)}
        />
        <span className="ds-checkbox__indicator" aria-hidden="true">
          {/* Checkmark icon for checked state */}
          <svg
            className="ds-checkbox__mark ds-checkbox__mark--check"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3.5 8.5L6.5 11.5L12.5 4.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {/* Dash icon for indeterminate/mixed state */}
          <svg
            className="ds-checkbox__mark ds-checkbox__mark--dash"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <line
              x1="3.5"
              y1="8"
              x2="12.5"
              y2="8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </span>
      </span>
    </SelectionShell>
  );
});

Checkbox.displayName = 'Checkbox';
