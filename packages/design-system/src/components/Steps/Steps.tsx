import * as React from 'react';
import { StepsProps, StepStatus, StepsSize } from './Steps.types';

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11.667 3.5L5.25 9.917 2.333 7" />
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.5 3.5L3.5 10.5M3.5 3.5l7 7" />
    </svg>
  );
}

function normalizeSize(size?: StepsSize): 'sm' | 'md' {
  if (size === 'sm' || size === 'small') return 'sm';
  return 'md';
}

function getStatusSrText(status: StepStatus): string {
  switch (status) {
    case 'finish':
      return ' (Đã hoàn tất)';
    case 'process':
      return ' (Đang xử lý)';
    case 'error':
      return ' (Lỗi)';
    case 'wait':
    default:
      return ' (Chờ xử lý)';
  }
}

export const Steps = React.forwardRef<HTMLOListElement, StepsProps>(
  (
    {
      current = 0,
      items = [],
      direction = 'horizontal',
      size = 'medium',
      status: currentStatus = 'process',
      onChange,
      className,
      style,
      ...restProps
    },
    ref
  ) => {
    const normSize = normalizeSize(size);

    const stepsClasses = [
      'ds-steps',
      `ds-steps--${direction}`,
      `ds-steps--${normSize}`,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const isInteractive = typeof onChange === 'function';

    return (
      <ol ref={ref} className={stepsClasses} style={style} {...restProps}>
        {items.map((item, index) => {
          let stepStatus: StepStatus = 'wait';
          if (item.status) {
            stepStatus = item.status;
          } else if (index < current) {
            stepStatus = 'finish';
          } else if (index === current) {
            stepStatus = currentStatus;
          } else {
            stepStatus = 'wait';
          }

          const isCurrent = index === current;
          const isClickable = isInteractive && !item.disabled;

          const itemClasses = [
            'ds-steps__item',
            `ds-steps__item--${stepStatus}`,
            isClickable ? 'ds-steps__item--clickable' : '',
            item.disabled ? 'ds-steps__item--disabled' : '',
          ]
            .filter(Boolean)
            .join(' ');

          const srText = getStatusSrText(stepStatus);

          let iconContent: React.ReactNode;
          if (item.icon) {
            iconContent = item.icon;
          } else if (stepStatus === 'finish') {
            iconContent = <CheckIcon />;
          } else if (stepStatus === 'error') {
            iconContent = <ErrorIcon />;
          } else {
            iconContent = index + 1;
          }

          const isLastItem = index === items.length - 1;

          return (
            <li
              key={index}
              className={itemClasses}
              aria-current={isCurrent ? 'step' : undefined}
              onClick={isClickable ? () => onChange?.(index) : undefined}
            >
              {!isLastItem && <div className="ds-steps__tail" aria-hidden="true" />}
              <div className="ds-steps__icon" aria-hidden="true">
                {iconContent}
              </div>
              <div className="ds-steps__content">
                <div className="ds-steps__title">
                  {item.title}
                  {item.subTitle && (
                    <span className="ds-steps__subtitle">{item.subTitle}</span>
                  )}
                  <span className="ds-steps__sr-status">{srText}</span>
                </div>
                {item.description && (
                  <div className="ds-steps__description">{item.description}</div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    );
  }
);

Steps.displayName = 'Steps';

