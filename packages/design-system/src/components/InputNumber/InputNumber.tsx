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

export function addStep(val: number, stepVal: number, precision?: number): number {
  const prec = precision !== undefined ? precision : Math.max(getPrecision(val), getPrecision(stepVal));
  const factor = Math.pow(10, prec);
  return Number((Math.round((val + stepVal) * factor) / factor).toFixed(prec));
}

/**
 * Làm tròn giá trị theo precision và đảm bảo không bao giờ vượt biên [min, max].
 *
 * Chính sách ưu tiên (Precedence & Safety Policy):
 * 1. Bất biến khoảng [min, max] là ưu tiên an toàn cao nhất (Safety / Range Invariant):
 *    Kết quả cuối cùng luôn tuân thủ min <= finalValue <= max (khi min <= max).
 * 2. Trường hợp chuẩn (kMin <= kMax):
 *    Khoảng [min, max] có thể biểu diễn ít nhất một bội số của 10^(-precision).
 *    - Giá trị được làm tròn tới bội số lưới precision gần nhất.
 *    - Nếu phép làm tròn vượt quá max, kết quả được kẹp về giá trị lưới lớn nhất <= max.
 *    - Nếu phép làm tròn nhỏ hơn min, kết quả được kẹp về giá trị lưới nhỏ nhất >= min.
 * 3. Trường hợp xung đột cấu hình (Configuration Conflict - kMin > kMax):
 *    Khoảng [min, max] quá hẹp, không chứa bất kỳ số nào có đúng `precision` chữ số thập phân
 *    (ví dụ: min = 1.02, max = 1.08 với precision = 1: không có số nào dạng x.x trong khoảng này).
 *    - Chính sách: Bất biến [min, max] được bảo toàn tuyệt đối. Giá trị được kẹp trong [min, max]
 *      (giữ nguyên giá trị biên thực tế min hoặc max).
 *    - Tuyệt đối không làm tròn ra 1.0 hoặc 1.1 vì sẽ vi phạm an toàn khoảng giá trị.
 */
export function formatValueWithPrecisionAndBounds(
  val: number,
  precision?: number,
  min?: number,
  max?: number
): number {
  if (min !== undefined && max !== undefined && min > max) {
    return val;
  }

  if (precision === undefined) {
    let res = val;
    if (min !== undefined && res < min) res = min;
    if (max !== undefined && res > max) res = max;
    return res;
  }

  const factor = Math.pow(10, precision);

  const kMin = min !== undefined ? Math.ceil(Number((min * factor).toFixed(6))) : -Infinity;
  const kMax = max !== undefined ? Math.floor(Number((max * factor).toFixed(6))) : Infinity;

  if (kMin <= kMax) {
    let kVal = Math.round(Number((val * factor).toFixed(6)));
    if (kVal < kMin) kVal = kMin;
    if (kVal > kMax) kVal = kMax;
    return Number((kVal / factor).toFixed(precision));
  }

  // Xung đột cấu hình: ưu tiên bất biến [min, max]
  let clamped = val;
  if (min !== undefined && clamped < min) clamped = min;
  if (max !== undefined && clamped > max) clamped = max;
  return clamped;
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

    const prevValueRef = React.useRef(value);

    // Đồng bộ giá trị bên ngoài vào khi ở chế độ controlled
    React.useEffect(() => {
      if (!isControlled) return;

      const isExternalChange = prevValueRef.current !== value;
      prevValueRef.current = value;

      if (value === null || value === undefined) {
        if (!isFocused || isExternalChange) {
          setInputValue('');
          if (inputRef.current) inputRef.current.value = '';
        }
        return;
      }

      // Khi không còn focus: luôn đồng bộ và hiển thị giá trị số chuẩn hóa từ value
      if (!isFocused) {
        setInputValue(String(value));
        if (inputRef.current) inputRef.current.value = String(value);
        return;
      }

      // Khi đang focus: chỉ đồng bộ nếu value bị thay đổi thực sự từ nguồn bên ngoài
      if (isExternalChange) {
        const parsed = parseFloat(inputValue.replace(',', '.'));
        if (isNaN(parsed) || parsed !== value) {
          setInputValue(String(value));
          if (inputRef.current) inputRef.current.value = String(value);
        }
      }
    }, [value, isControlled, isFocused]);

    const effectiveMax = React.useMemo(() => {
      if (max === undefined) return undefined;
      if (precision === undefined) return max;
      const factor = Math.pow(10, precision);
      const kMax = Math.floor(Number((max * factor).toFixed(6)));
      const kMin = min !== undefined ? Math.ceil(Number((min * factor).toFixed(6))) : -Infinity;
      return kMin <= kMax ? Number((kMax / factor).toFixed(precision)) : max;
    }, [max, min, precision]);

    const effectiveMin = React.useMemo(() => {
      if (min === undefined) return undefined;
      if (precision === undefined) return min;
      const factor = Math.pow(10, precision);
      const kMin = Math.ceil(Number((min * factor).toFixed(6)));
      const kMax = max !== undefined ? Math.floor(Number((max * factor).toFixed(6))) : Infinity;
      return kMin <= kMax ? Number((kMin / factor).toFixed(precision)) : min;
    }, [min, max, precision]);

    // Xử lý commit và clamp khi blur hoặc nhấn Enter
    const commitValue = () => {
      if (disabled || readOnly) {
        const resetStr = currentValue !== null && currentValue !== undefined ? String(currentValue) : '';
        setInputValue(resetStr);
        if (inputRef.current) {
          inputRef.current.value = resetStr;
        }
        return;
      }

      const currentStr = inputRef.current ? inputRef.current.value : inputValue;
      const trimmed = currentStr.trim();

      if (trimmed === '' || trimmed === '-' || trimmed === '+' || trimmed === '.' || trimmed === ',' || trimmed === '-.' || trimmed === '+.') {
        setInputValue('');
        if (inputRef.current) {
          inputRef.current.value = '';
        }
        if (currentValue !== null) {
          if (!isControlled) setInternalValue(null);
          onChange?.(null);
        }
        return;
      }

      let parsed = Number(trimmed.replace(',', '.'));
      if (isNaN(parsed)) {
        const fallbackStr = currentValue !== null && currentValue !== undefined ? String(currentValue) : '';
        setInputValue(fallbackStr);
        if (inputRef.current) {
          inputRef.current.value = fallbackStr;
        }
        return;
      }

      parsed = formatValueWithPrecisionAndBounds(parsed, precision, min, max);

      setInputValue(String(parsed));
      if (inputRef.current) {
        inputRef.current.value = String(parsed);
      }
      if (parsed !== currentValue) {
        if (!isControlled) setInternalValue(parsed);
        onChange?.(parsed);
      }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (disabled || readOnly) return;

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
          ? effectiveMin ?? 0
          : effectiveMax ?? 0;

      const rawNext = addStep(current, direction * step, precision);
      const next = formatValueWithPrecisionAndBounds(rawNext, precision, min, max);

      setInputValue(String(next));
      if (inputRef.current) {
        inputRef.current.value = String(next);
      }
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
      if (!disabled && !readOnly) {
        commitValue();
      } else {
        const resetStr = currentValue !== null && currentValue !== undefined ? String(currentValue) : '';
        setInputValue(resetStr);
        if (inputRef.current) {
          inputRef.current.value = resetStr;
        }
      }
      onBlur?.(e);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (disabled || readOnly) {
        onKeyDown?.(e);
        return;
      }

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
      (effectiveMax !== undefined && currentValue !== null && currentValue !== undefined && currentValue >= effectiveMax);

    const isDownDisabled =
      disabled ||
      readOnly ||
      (effectiveMin !== undefined && currentValue !== null && currentValue !== undefined && currentValue <= effectiveMin);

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
