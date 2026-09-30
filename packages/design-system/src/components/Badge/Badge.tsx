import * as React from 'react';
import clsx from 'clsx';
import { BadgeProps } from './Badge.types';

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  {
    children,
    variant = 'neutral',
    size = 'md',
    appearance = 'subtle',
    icon,
    className,
    ...rest
  },
  ref
) {
  return (
    <span
      ref={ref}
      className={clsx(
        'ds-badge',
        `ds-badge--${variant}`,
        `ds-badge--${appearance}`,
        `ds-badge--${size}`,
        className
      )}
      {...rest}
    >
      {icon && (
        <span className="ds-badge__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="ds-badge__label">{children}</span>
    </span>
  );
});

Badge.displayName = 'Badge';
