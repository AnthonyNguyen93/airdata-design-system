import * as React from 'react';
import clsx from 'clsx';
import { SpinnerProps } from './Spinner.types';

export const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  {
    size = 'md',
    label,
    className,
    role,
    'aria-hidden': ariaHiddenProp,
    ...rest
  },
  ref
) {
  const hasLabel = Boolean(label && label.trim().length > 0);

  // If label is provided, expose status live region; otherwise mark decorative
  const resolvedRole = role ?? (hasLabel ? 'status' : undefined);
  const resolvedAriaHidden = ariaHiddenProp ?? (hasLabel ? undefined : true);

  return (
    <span
      ref={ref}
      role={resolvedRole}
      aria-live={hasLabel ? 'polite' : undefined}
      aria-hidden={resolvedAriaHidden}
      className={clsx('ds-spinner', `ds-spinner--${size}`, className)}
      {...rest}
    >
      <span className="ds-spinner__ring" aria-hidden="true" />
      {hasLabel && (
        <span className="ds-spinner__sr-only">
          {label}
        </span>
      )}
    </span>
  );
});

Spinner.displayName = 'Spinner';
