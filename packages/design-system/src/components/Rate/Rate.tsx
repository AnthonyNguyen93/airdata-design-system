'use client';

import * as React from 'react';
import { RateProps } from './Rate.types';

const DefaultStarIcon: React.FC<{ filled?: boolean }> = ({ filled }) => (
  <svg
    viewBox="0 0 20 20"
    width="20"
    height="20"
    fill={filled ? '#FADB14' : '#E2E8F0'}
    aria-hidden="true"
    className="ds-rate__star-svg"
  >
    <path d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1 1 5.79L10 14.77l-5.21 2.74 1-5.79-4.21-4.1 5.82-.85L10 1.5z" />
  </svg>
);

export const Rate = React.forwardRef<HTMLDivElement, RateProps>(
  (
    {
      count = 5,
      value: controlledValue,
      defaultValue = 0,
      onChange,
      onHoverChange,
      allowHalf = false,
      allowClear = true,
      disabled = false,
      readOnly = false,
      character,
      tooltips,
      className,
      style,
      id,
      name,
      'aria-label': ariaLabel = 'Đánh giá',
      'aria-labelledby': ariaLabelledby,
      'aria-describedby': ariaDescribedby,
      ...restProps
    },
    ref
  ) => {
    const isControlled = controlledValue !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = React.useState<number>(defaultValue);
    const resolvedValue = isControlled ? controlledValue : uncontrolledValue;

    const [hoverValue, setHoverValue] = React.useState<number | null>(null);
    const displayValue = hoverValue !== null ? hoverValue : resolvedValue;

    const isInteractive = !disabled && !readOnly;

    const getItemValue = React.useCallback(
      (index: number, e: React.MouseEvent<HTMLElement>) => {
        if (!allowHalf) {
          return index + 1;
        }
        const rect = e.currentTarget.getBoundingClientRect();
        const isLeftHalf = e.clientX - rect.left < rect.width / 2;
        return isLeftHalf ? index + 0.5 : index + 1;
      },
      [allowHalf]
    );

    const handleMouseMove = React.useCallback(
      (index: number, e: React.MouseEvent<HTMLElement>) => {
        if (!isInteractive) return;
        const newHover = getItemValue(index, e);
        if (newHover !== hoverValue) {
          setHoverValue(newHover);
          onHoverChange?.(newHover);
        }
      },
      [isInteractive, getItemValue, hoverValue, onHoverChange]
    );

    const handleMouseLeave = React.useCallback(() => {
      if (!isInteractive) return;
      if (hoverValue !== null) {
        setHoverValue(null);
        onHoverChange?.(0);
      }
    }, [isInteractive, hoverValue, onHoverChange]);

    const handleClick = React.useCallback(
      (index: number, e: React.MouseEvent<HTMLElement>) => {
        if (!isInteractive) return;
        const targetValue = getItemValue(index, e);
        let commitValue = targetValue;
        if (allowClear && resolvedValue === targetValue) {
          commitValue = 0;
        }
        if (!isControlled) {
          setUncontrolledValue(commitValue);
        }
        setHoverValue(null);
        onChange?.(commitValue);
      },
      [isInteractive, getItemValue, allowClear, resolvedValue, isControlled, onChange]
    );

    const handleKeyDown = React.useCallback(
      (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (!isInteractive) return;
        const step = allowHalf ? 0.5 : 1;
        let nextValue = resolvedValue;

        switch (e.key) {
          case 'ArrowRight':
          case 'ArrowUp':
            e.preventDefault();
            nextValue = Math.min(count, Number((resolvedValue + step).toFixed(1)));
            break;
          case 'ArrowLeft':
          case 'ArrowDown':
            e.preventDefault();
            nextValue = Math.max(0, Number((resolvedValue - step).toFixed(1)));
            break;
          case 'Home':
            e.preventDefault();
            nextValue = 0;
            break;
          case 'End':
            e.preventDefault();
            nextValue = count;
            break;
          case 'Enter':
          case ' ':
            e.preventDefault();
            if (allowClear && resolvedValue > 0) {
              nextValue = 0;
            }
            break;
          default:
            return;
        }

        if (nextValue !== resolvedValue) {
          if (!isControlled) {
            setUncontrolledValue(nextValue);
          }
          onChange?.(nextValue);
        }
      },
      [isInteractive, allowHalf, resolvedValue, count, allowClear, isControlled, onChange]
    );

    const renderCharacter = (index: number, filled: boolean) => {
      if (typeof character === 'function') {
        return character({ index, value: displayValue });
      }
      if (character) {
        return character;
      }
      return <DefaultStarIcon filled={filled} />;
    };

    const items = Array.from({ length: count }, (_, i) => {
      const isFull = displayValue >= i + 1;
      const isHalf = allowHalf && displayValue >= i + 0.5 && displayValue < i + 1;
      const tooltip = tooltips?.[i];

      return (
        <div
          key={i}
          className={[
            'ds-rate__item',
            isFull && 'ds-rate__item--full',
            isHalf && 'ds-rate__item--half',
          ]
            .filter(Boolean)
            .join(' ')}
          title={tooltip}
          onMouseMove={(e) => handleMouseMove(i, e)}
          onClick={(e) => handleClick(i, e)}
          data-rate-index={i}
        >
          {/* Half star active overlay when allowHalf is active */}
          {allowHalf && (
            <div
              className="ds-rate__star-half"
              style={{ display: isHalf ? 'block' : 'none' }}
              aria-hidden="true"
            >
              {renderCharacter(i, true)}
            </div>
          )}

          {/* Base full star (active or inactive) */}
          <div
            className={[
              'ds-rate__star',
              isFull && 'ds-rate__star--full',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {renderCharacter(i, isFull)}
          </div>
        </div>
      );
    });

    return (
      <div
        ref={ref}
        id={id}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-valuemin={0}
        aria-valuemax={count}
        aria-valuenow={resolvedValue}
        aria-valuetext={`${resolvedValue} / ${count} sao`}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        aria-disabled={disabled ? 'true' : undefined}
        aria-readonly={readOnly ? 'true' : undefined}
        className={[
          'ds-rate',
          disabled && 'ds-rate--disabled',
          readOnly && 'ds-rate--readonly',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        style={style}
        onMouseLeave={handleMouseLeave}
        onKeyDown={handleKeyDown}
        {...restProps}
      >
        {items}
        {tooltips && tooltips[Math.ceil(displayValue) - 1] && (
          <span className="ds-rate__text">
            {tooltips[Math.ceil(displayValue) - 1]}
          </span>
        )}
      </div>
    );
  }
);

Rate.displayName = 'Rate';

