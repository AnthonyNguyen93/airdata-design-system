import * as React from 'react';
import clsx from 'clsx';
import { ProgressProps } from './Progress.types';

export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  {
    value,
    max = 100,
    label,
    showValue = false,
    size = 'md',
    variant = 'brand',
    className,
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    ...rest
  },
  ref
) {
  // Validate and clamp max
  let safeMax = 100;
  if (typeof max === 'number' && max > 0) {
    safeMax = max;
  } else if (process.env.NODE_ENV !== 'production') {
    console.warn(
      `[Airdata Design System] Progress: \`max\` must be a positive number greater than 0. Received: ${max}. Falling back to 100.`
    );
  }

  // Clamp current value safely
  const clampedValue = Math.min(Math.max(0, value), safeMax);
  const percentage = Math.round((clampedValue / safeMax) * 100);

  // Generate unique accessible label ID if label is supplied
  const reactId = React.useId();
  const labelId = `ds-progress-label-${reactId}`;
  const effectiveLabelledBy = ariaLabelledByProp ?? (label ? labelId : undefined);

  return (
    <div
      ref={ref}
      className={clsx(
        'ds-progress',
        `ds-progress--${size}`,
        `ds-progress--${variant}`,
        className
      )}
      {...rest}
    >
      {(label || showValue) && (
        <div className="ds-progress__header">
          {label && (
            <span id={labelId} className="ds-progress__label">
              {label}
            </span>
          )}
          {showValue && <span className="ds-progress__value">{percentage}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuetext={`${percentage}%`}
        aria-label={ariaLabelProp}
        aria-labelledby={effectiveLabelledBy}
        className="ds-progress__track"
      >
        <div
          className="ds-progress__fill"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
});

Progress.displayName = 'Progress';
