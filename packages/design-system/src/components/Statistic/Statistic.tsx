import React from 'react';
import { StatisticProps } from './Statistic.types';

function formatNumber(
  val: number,
  precision?: number,
  decimalSeparator = ',',
  groupSeparator = '.'
): { intPart: string; decimalPart: string; isNegative: boolean } {
  const isNegative = val < 0;
  const absVal = Math.abs(val);

  let formattedString: string;
  if (precision !== undefined && precision >= 0) {
    formattedString = absVal.toFixed(precision);
  } else {
    formattedString = absVal.toString();
  }

  const parts = formattedString.split('.');
  const intDigits = parts[0] ?? '0';
  const decimalDigits = parts[1];

  // Group thousands
  const withGrouping = intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, groupSeparator);

  return {
    intPart: withGrouping,
    decimalPart: decimalDigits ? `${decimalSeparator}${decimalDigits}` : '',
    isNegative,
  };
}

export const Statistic = React.forwardRef<HTMLDivElement, StatisticProps>(
  (
    {
      title,
      value,
      precision,
      decimalSeparator = ',',
      groupSeparator = '.',
      formatter,
      prefix,
      suffix,
      trend,
      trendValue,
      trendLabel,
      extra,
      loading = false,
      valueStyle,
      className,
      style,
      ...rest
    },
    ref
  ) => {
    let renderedValue: React.ReactNode = null;

    if (loading) {
      renderedValue = <span className="ds-statistic__skeleton" aria-hidden="true" />;
    } else if (formatter && value !== undefined && value !== null) {
      renderedValue = (
        <span className="ds-statistic__value" style={valueStyle}>
          {formatter(value)}
        </span>
      );
    } else if (typeof value === 'number') {
      const { intPart, decimalPart, isNegative } = formatNumber(
        value,
        precision,
        decimalSeparator,
        groupSeparator
      );
      renderedValue = (
        <span className="ds-statistic__value" style={valueStyle}>
          {isNegative && '-'}
          <span className="ds-statistic__value-int">{intPart}</span>
          {decimalPart && (
            <span className="ds-statistic__value-decimal">{decimalPart}</span>
          )}
        </span>
      );
    } else if (typeof value === 'string' && value.length > 0) {
      renderedValue = (
        <span className="ds-statistic__value" style={valueStyle}>
          {value}
        </span>
      );
    }

    const rootClasses = ['ds-statistic', className].filter(Boolean).join(' ');

    return (
      <div ref={ref} className={rootClasses} style={style} {...rest}>
        {title && <div className="ds-statistic__title">{title}</div>}
        <div className="ds-statistic__content">
          {prefix && <span className="ds-statistic__prefix">{prefix}</span>}
          {renderedValue}
          {suffix && <span className="ds-statistic__suffix">{suffix}</span>}
        </div>
        {(trend || trendValue || trendLabel) && (
          <div
            className={`ds-statistic__trend ${
              trend ? `ds-statistic__trend--${trend}` : ''
            }`}
          >
            {trend && (
              <span className="ds-statistic__trend-indicator">
                {trend === 'up' ? (
                  <svg
                    className="ds-statistic__trend-icon"
                    viewBox="0 0 16 16"
                    aria-label="Tăng"
                    role="img"
                  >
                    <path
                      d="M8 12V4M8 4L4 8M8 4L12 8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg
                    className="ds-statistic__trend-icon"
                    viewBox="0 0 16 16"
                    aria-label="Giảm"
                    role="img"
                  >
                    <path
                      d="M8 4V12M8 12L4 8M8 12L12 8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>
            )}
            {trendValue && (
              <strong className="ds-statistic__trend-value">{trendValue}</strong>
            )}
            {trendLabel && (
              <span className="ds-statistic__trend-label">{trendLabel}</span>
            )}
          </div>
        )}
        {extra && <div className="ds-statistic__extra">{extra}</div>}
      </div>
    );
  }
);

Statistic.displayName = 'Statistic';
