import * as React from 'react';
import { InputNumberProps, InputNumberSize } from './InputNumber.types';

const UpIcon: React.FC = () => (
  <svg viewBox="0 0 10 10" width="8" height="8" fill="currentColor" aria-hidden="true">
    <path d="M5 2L1 7h8z" />
  </svg>
);

const DownIcon: React.FC = () => (
  <svg viewBox="0 0 10 10" width="8" height="8" fill="currentColor" aria-hidden="true">
    <path d="M5 8L1 3h8z" />
  </svg>
);

function getPrecision(val: number | string): number {
  const str = String(val);
  const dot = str.indexOf('.');
  return dot === -1 ? 0 : str.length - dot - 1;
}

function addStep(val: number, stepVal: number, precision?: number): number {
  const prec = precision !== undefined ? precision : Math.max(getPrecision(val), getPrecision(stepVal));
  const factor = Math.pow(10, prec);
  return Math.round((val + stepVal) * factor) / factor;
}

function clamp(val: number, min?: number, max?: number): number {
  let res = val;
  if (min !== undefined && res < min) res = min;
  if (max !== undefined && res > max) res = max;
  return res;
}

function normalizeSize(size: InputNumberSize): 'small' | 'medium' | 'large' {
  if (size === 'sm' || size === 'small') return 'small';
  if (size === 'lg' || size === 'large') return 'large';
  return 'medium';
}

export const InputNumber = React.forwardRef<HTMLInputElement, InputNumberProps>(
  (
    {
      value,
      defaultValue,
      size = 'medium',
      min,
      max,
      step = 1,
      precision,
      prefix,
      suffix,
      addonBefore,
      addonAfter,
      controls = true,
      disabled = false,
      readOnly = false,
      onChange,
      onPressEnter,
      'aria-label': ariaLabel = 'Ô nhập số',
      className,
      inputClassName,
      style,
      onFocus,
      onBlur,
      onKeyDown,
      ...restProps
    },
    ref
  ) => {
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = React.useState<number | null>(() => {
      if (defaultValue !== undefined) return defaultValue;
      return null;
    });

    const currentValue = isControlled ? value : internalValue;

    // Chuỗi hiển thị bên trong ô input (hỗ trợ trạng thái gõ tạm: "-", ".", "1.", "-0.")
    const [inputValue, setInputValue] = React.useState<string>(() => {
      if (currentValue !== null && currentValue !== undefined) {
        return String(currentValue);
      }
      return '';
    });

    const [isFocused, setIsFocused] = React.useState(false);
    const inputRef = React.useRef<HTMLInputElement | null>(null);

    React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

    // Đồng bộ giá trị bên ngoài vào khi ở chế độ controlled
    React.useEffect(() => {
      if (isControlled) {
        if (value === null || value === undefined) {
          setInputValue('');
        } else {
          const parsed = parseFloat(inputValue);
          if (isNaN(parsed) || parsed !== value) {
            setInputValue(String(value));
          }
        }
      }
    }, [value, isControlled]);

    // Xử lý commit và clamp khi blur hoặc nhấn Enter
    const commitValue = () => {
      const currentStr = inputRef.current ? inputRef.current.value : inputValue;
      const trimmed = currentStr.trim();

      if (trimmed === '' || trimmed === '-' || trimmed === '+' || trimmed === '.' || trimmed === ',') {
        setInputValue('');
        if (currentValue !== null) {
          if (!isControlled) setInternalValue(null);
          onChange?.(null);
        }
        return;
      }

      let parsed = Number(trimmed.replace(',', '.'));
      if (isNaN(parsed)) {
        setInputValue(currentValue !== null && currentValue !== undefined ? String(currentValue) : '');
        return;
      }

      parsed = clamp(parsed, min, max);

      if (precision !== undefined) {
        parsed = Number(parsed.toFixed(precision));
      }

      setInputValue(String(parsed));
      if (parsed !== currentValue) {
        if (!isControlled) setInternalValue(parsed);
        onChange?.(parsed);
      }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;

      // 1. Rỗng
      if (raw === '') {
        setInputValue('');
        if (!isControlled) setInternalValue(null);
        onChange?.(null);
        return;
      }

      // 2. Cho phép trạng thái gõ tạm: "-", "+", ".", ",", "-.", "+."
      if (raw === '-' || raw === '+' || raw === '.' || raw === ',' || raw === '-.' || raw === '+.') {
        setInputValue(raw);
        return;
      }

      // 3. Số kết thúc bằng dấu chấm thập phân (vd: "12." hoặc "-3.")
      if (raw.endsWith('.') || raw.endsWith(',')) {
        const base = raw.slice(0, -1);
        if (!isNaN(Number(base))) {
          setInputValue(raw);
          return;
        }
      }

      // 4. Số hoàn chỉnh
      const parsed = Number(raw.replace(',', '.'));
      if (!isNaN(parsed)) {
        setInputValue(raw);
        if (!isControlled) setInternalValue(parsed);
        onChange?.(parsed);
      }
    };

    const handleStep = (direction: 1 | -1) => {
      if (disabled || readOnly) return;

      const current =
        typeof currentValue === 'number'
          ? currentValue
          : direction > 0
          ? min ?? 0
          : max ?? 0;

      let next = addStep(current, direction * step, precision);
      next = clamp(next, min, max);

      if (precision !== undefined) {
        next = Number(next.toFixed(precision));
      }

      setInputValue(String(next));
      if (next !== currentValue) {
        if (!isControlled) setInternalValue(next);
        onChange?.(next);
      }
    };

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      commitValue();
      onBlur?.(e);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleStep(1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleStep(-1);
      } else if (e.key === 'Enter') {
        commitValue();
        onPressEnter?.(e);
      }
      onKeyDown?.(e);
    };

    const isUpDisabled =
      disabled ||
      readOnly ||
      (max !== undefined && currentValue !== null && currentValue !== undefined && currentValue >= max);

    const isDownDisabled =
      disabled ||
      readOnly ||
      (min !== undefined && currentValue !== null && currentValue !== undefined && currentValue <= min);

    const resolvedSize = normalizeSize(size);
    const sizeClass = `ds-input-number--${resolvedSize}`;
    const focusedClass = isFocused ? 'ds-input-number--focused' : undefined;
    const disabledClass = disabled ? 'ds-input-number--disabled' : undefined;
    const hasAddonBeforeClass = addonBefore ? 'ds-input-number--has-addon-before' : undefined;
    const hasAddonAfterClass = addonAfter ? 'ds-input-number--has-addon-after' : undefined;

    const inputNumberCore = (
      <span
        className={[
          'ds-input-number',
          sizeClass,
          focusedClass,
          disabledClass,
          hasAddonBeforeClass,
          hasAddonAfterClass,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        style={!addonBefore && !addonAfter ? style : undefined}
      >
        {prefix && <span className="ds-input-number__prefix">{prefix}</span>}
        <input
          ref={inputRef}
          type="text"
          inputMode="decimal"
          role="spinbutton"
          aria-label={ariaLabel}
          aria-valuenow={typeof currentValue === 'number' ? currentValue : undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-disabled={disabled ? 'true' : undefined}
          aria-readonly={readOnly ? 'true' : undefined}
          disabled={disabled}
          readOnly={readOnly}
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className={['ds-input-number__input', inputClassName].filter(Boolean).join(' ')}
          {...restProps}
        />
        {suffix && <span className="ds-input-number__suffix">{suffix}</span>}
        {controls && (
          <span className="ds-input-number__handler-wrap" aria-hidden="true">
            <button
              type="button"
              tabIndex={-1}
              aria-label="Tăng giá trị"
              disabled={isUpDisabled}
              onClick={() => handleStep(1)}
              className="ds-input-number__handler ds-input-number__handler-up"
            >
              <UpIcon />
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Giảm giá trị"
              disabled={isDownDisabled}
              onClick={() => handleStep(-1)}
              className="ds-input-number__handler ds-input-number__handler-down"
            >
              <DownIcon />
            </button>
          </span>
        )}
      </span>
    );

    // Nếu không có addon ngoài, trả về inputNumberCore trực tiếp
    if (!addonBefore && !addonAfter) {
      return inputNumberCore;
    }

    return (
      <span
        className={['ds-input-number-wrapper', sizeClass].join(' ')}
        style={style}
      >
        {addonBefore && (
          <span className="ds-input-number__addon ds-input-number__addon--before">
            {addonBefore}
          </span>
        )}
        {inputNumberCore}
        {addonAfter && (
          <span className="ds-input-number__addon ds-input-number__addon--after">
            {addonAfter}
          </span>
        )}
      </span>
    );
  }
);

InputNumber.displayName = 'InputNumber';
