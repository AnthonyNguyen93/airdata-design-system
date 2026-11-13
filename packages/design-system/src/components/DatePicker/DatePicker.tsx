'use client';

import * as React from 'react';
import { clsx } from 'clsx';
import {
  DatePickerProps,
  DatePickerSingleProps,
  DatePickerRangeProps,
  DateRangeValue,
} from './DatePicker.types';
import {
  MONTH_NAMES_VI,
  WEEKDAY_NAMES_VI,
  createLocalDate,
  formatDisplayDate,
  isSameDay,
  isDateInRange,
  isDateDisabled,
  getCalendarGrid,
  startOfDay,
} from './dateUtils';
import { FieldShell } from '../_internal/FieldShell';
import { useOutsidePointer } from '../_internal/useOutsidePointer';
import { useEscapeKey } from '../_internal/useEscapeKey';
import { CalendarIcon } from '../Icon/icons/CalendarIcon';
import { CloseIcon } from '../Icon/icons/CloseIcon';
import './DatePicker.css';

/**
 * Airdata Design System — DatePicker Component
 *
 * Single date and date range picker component adhering to the Airdata Design System
 * tokens, Segoe UI typography, and Phase 02A accessibility specifications.
 * Pinned to local calendar time (zero UTC timezone shift).
 */
export const DatePicker = React.forwardRef<HTMLDivElement, DatePickerProps>(
  function DatePicker(props: DatePickerProps, forwardedRef) {
    const {
      size = 'md',
      placeholder,
      disabled = false,
      readOnly = false,
      required = false,
      invalid = false,
      errorMessage,
      helperText,
      minDate,
      maxDate,
      clearable = true,
      closeOnSelect = true,
      id,
      className,
      controlClassName,
      popupClassName,
    } = props;

    // Development guard: Warn if label is non-rendering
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
          '[Airdata Design System] DatePicker: Provided `label` is empty or non-rendering. An accessible name must provide meaningful text for assistive technologies.'
        );
      }
    }

    const reactId = React.useId();
    const controlId = id || reactId;
    const isRangeMode = props.mode === 'range';

    // Single mode controlled / uncontrolled
    const isControlledSingle = !isRangeMode && 'value' in props;
    const [uncontrolledSingle, setUncontrolledSingle] = React.useState<Date | null>(
      (!isRangeMode ? (props as DatePickerSingleProps).defaultValue : null) ?? null
    );
    const selectedSingleDate = isControlledSingle
      ? (props as DatePickerSingleProps).value ?? null
      : uncontrolledSingle;

    // Range mode controlled / uncontrolled
    const isControlledRange = isRangeMode && 'value' in props;
    const [uncontrolledRange, setUncontrolledRange] = React.useState<DateRangeValue>(
      (isRangeMode ? (props as DatePickerRangeProps).defaultValue : null) ?? null
    );
    const selectedRange = isControlledRange
      ? (props as DatePickerRangeProps).value ?? null
      : uncontrolledRange;

    // Internal range selection in progress
    const [rangeStart, setRangeStart] = React.useState<Date | null>(() => selectedRange?.[0] ?? null);
    const [rangeEnd, setRangeEnd] = React.useState<Date | null>(() => selectedRange?.[1] ?? null);
    const [hoveredDate, setHoveredDate] = React.useState<Date | null>(null);

    // Sync range state when controlled range changes
    React.useEffect(() => {
      if (isRangeMode) {
        setRangeStart(selectedRange?.[0] ?? null);
        setRangeEnd(selectedRange?.[1] ?? null);
      }
    }, [isRangeMode, selectedRange]);

    // Popup visibility
    const [isOpen, setIsOpen] = React.useState(false);

    // Current viewed calendar month & year
    const initialCalendarDate = isRangeMode
      ? selectedRange?.[0] || new Date()
      : selectedSingleDate || new Date();

    const [viewYear, setViewYear] = React.useState(() => initialCalendarDate.getFullYear());
    const [viewMonth, setViewMonth] = React.useState(() => initialCalendarDate.getMonth());

    // Focused date for keyboard grid navigation
    const [focusedDate, setFocusedDate] = React.useState<Date>(() =>
      startOfDay(initialCalendarDate) || new Date()
    );

    // Synchronize calendar view when controlled value changes externally
    React.useEffect(() => {
      const target = isRangeMode ? selectedRange?.[0] : selectedSingleDate;
      if (target) {
        setViewYear(target.getFullYear());
        setViewMonth(target.getMonth());
        const s = startOfDay(target);
        if (s) setFocusedDate(s);
      }
      if (isRangeMode && isControlledRange && selectedRange) {
        setRangeStart(selectedRange[0]);
        setRangeEnd(selectedRange[1]);
      }
    }, [isRangeMode, isControlledRange, selectedSingleDate, selectedRange]);

    // Refs
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const triggerRef = React.useRef<HTMLDivElement | null>(null);
    const popupRef = React.useRef<HTMLDivElement | null>(null);

    // Forward ref
    React.useImperativeHandle(forwardedRef, () => triggerRef.current as HTMLDivElement);

    // Close calendar on outside pointer click
    useOutsidePointer({
      enabled: isOpen,
      refs: [triggerRef, popupRef],
      onOutsidePointer: () => {
        setIsOpen(false);
      },
    });

    // Close calendar on Escape and restore focus to trigger
    useEscapeKey(isOpen, () => {
      setIsOpen(false);
      triggerRef.current?.focus();
    });

    // Handle month / year navigation
    const goToPrevMonth = React.useCallback(() => {
      setViewMonth((prev) => {
        if (prev === 0) {
          setViewYear((y) => y - 1);
          return 11;
        }
        return prev - 1;
      });
    }, []);

    const goToNextMonth = React.useCallback(() => {
      setViewMonth((prev) => {
        if (prev === 11) {
          setViewYear((y) => y + 1);
          return 0;
        }
        return prev + 1;
      });
    }, []);

    const goToPrevYear = React.useCallback(() => {
      setViewYear((y) => y - 1);
    }, []);

    const goToNextYear = React.useCallback(() => {
      setViewYear((y) => y + 1);
    }, []);

    const goToToday = React.useCallback(() => {
      const today = new Date();
      setViewYear(today.getFullYear());
      setViewMonth(today.getMonth());
      setFocusedDate(today);

      if (!isRangeMode) {
        if (!isDateDisabled(today, minDate, maxDate)) {
          if (!isControlledSingle) {
            setUncontrolledSingle(today);
          }
          (props as DatePickerSingleProps).onChange?.(today);
          if (closeOnSelect) {
            setIsOpen(false);
            triggerRef.current?.focus();
          }
        }
      }
    }, [isRangeMode, minDate, maxDate, isControlledSingle, props, closeOnSelect]);

    // Handle day click
    const handleDayClick = React.useCallback(
      (date: Date) => {
        if (disabled || readOnly || isDateDisabled(date, minDate, maxDate)) return;

        if (!isRangeMode) {
          // Single Date Mode
          if (!isControlledSingle) {
            setUncontrolledSingle(date);
          }
          (props as DatePickerSingleProps).onChange?.(date);
          if (closeOnSelect) {
            setIsOpen(false);
            triggerRef.current?.focus();
          }
        } else {
          // Date Range Mode
          if (!rangeStart || (rangeStart && rangeEnd)) {
            // First click: reset and pick start
            setRangeStart(date);
            setRangeEnd(null);
            setHoveredDate(null);
          } else {
            // Second click: finish range
            let finalStart = rangeStart;
            let finalEnd = date;
            if (date.getTime() < rangeStart.getTime()) {
              finalStart = date;
              finalEnd = rangeStart;
            }
            const newRange: DateRangeValue = [finalStart, finalEnd];
            setRangeStart(finalStart);
            setRangeEnd(finalEnd);
            setHoveredDate(null);

            if (!isControlledRange) {
              setUncontrolledRange(newRange);
            }
            (props as DatePickerRangeProps).onChange?.(newRange);
            if (closeOnSelect) {
              setIsOpen(false);
              triggerRef.current?.focus();
            }
          }
        }
      },
      [
        disabled,
        readOnly,
        minDate,
        maxDate,
        isRangeMode,
        isControlledSingle,
        isControlledRange,
        rangeStart,
        rangeEnd,
        props,
        closeOnSelect,
      ]
    );

    // Clear handler
    const handleClear = React.useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        if (disabled || readOnly) return;

        if (!isRangeMode) {
          if (!isControlledSingle) {
            setUncontrolledSingle(null);
          }
          (props as DatePickerSingleProps).onChange?.(null);
        } else {
          setRangeStart(null);
          setRangeEnd(null);
          setHoveredDate(null);
          if (!isControlledRange) {
            setUncontrolledRange(null);
          }
          (props as DatePickerRangeProps).onChange?.(null);
        }
      },
      [disabled, readOnly, isRangeMode, isControlledSingle, isControlledRange, props]
    );

    // Keyboard navigation within the calendar grid
    const handleGridKeyDown = React.useCallback(
      (e: React.KeyboardEvent) => {
        let nextDate = new Date(focusedDate);

        switch (e.key) {
          case 'ArrowLeft':
            e.preventDefault();
            nextDate.setDate(nextDate.getDate() - 1);
            break;
          case 'ArrowRight':
            e.preventDefault();
            nextDate.setDate(nextDate.getDate() + 1);
            break;
          case 'ArrowUp':
            e.preventDefault();
            nextDate.setDate(nextDate.getDate() - 7);
            break;
          case 'ArrowDown':
            e.preventDefault();
            nextDate.setDate(nextDate.getDate() + 7);
            break;
          case 'PageUp':
            e.preventDefault();
            if (e.shiftKey) {
              nextDate.setFullYear(nextDate.getFullYear() - 1);
            } else {
              nextDate.setMonth(nextDate.getMonth() - 1);
            }
            break;
          case 'PageDown':
            e.preventDefault();
            if (e.shiftKey) {
              nextDate.setFullYear(nextDate.getFullYear() + 1);
            } else {
              nextDate.setMonth(nextDate.getMonth() + 1);
            }
            break;
          case 'Enter':
          case ' ':
            e.preventDefault();
            handleDayClick(focusedDate);
            return;
          default:
            return;
        }

        setFocusedDate(nextDate);
        setViewYear(nextDate.getFullYear());
        setViewMonth(nextDate.getMonth());
      },
      [focusedDate, handleDayClick]
    );

    // Trigger keyboard handler
    const handleTriggerKeyDown = React.useCallback(
      (e: React.KeyboardEvent) => {
        if (disabled || readOnly) return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
          e.preventDefault();
          setIsOpen(true);
        }
      },
      [disabled, readOnly]
    );

    // Formatted display value in trigger
    const displayValue = React.useMemo(() => {
      if (!isRangeMode) {
        return formatDisplayDate(selectedSingleDate);
      }
      if (rangeStart && !rangeEnd) {
        return `${formatDisplayDate(rangeStart)} – ...`;
      }
      const effectiveStart = rangeStart || selectedRange?.[0] || null;
      const effectiveEnd = rangeEnd || selectedRange?.[1] || null;
      const startStr = formatDisplayDate(effectiveStart);
      const endStr = formatDisplayDate(effectiveEnd);
      if (startStr && endStr) {
        return `${startStr} – ${endStr}`;
      }
      if (startStr) {
        return `${startStr} – ...`;
      }
      return '';
    }, [isRangeMode, selectedSingleDate, rangeStart, rangeEnd, selectedRange]);

    const hasValue = Boolean(
      !isRangeMode
        ? selectedSingleDate
        : (rangeStart || selectedRange?.[0]) || (rangeEnd || selectedRange?.[1])
    );

    // Effective invalid state
    const isMeaningfulError =
      typeof errorMessage === 'string' ? errorMessage.trim().length > 0 : Boolean(errorMessage);
    const effectiveInvalid = Boolean(invalid || isMeaningfulError);

    // Generate 42-day calendar matrix for viewMonth/viewYear
    const calendarDays = React.useMemo(
      () => getCalendarGrid(viewYear, viewMonth),
      [viewYear, viewMonth]
    );

    // Weekday abbreviations
    const defaultPlaceholder = isRangeMode ? 'Chọn khoảng ngày (dd/mm/yyyy – dd/mm/yyyy)' : 'Chọn ngày (dd/mm/yyyy)';

    return (
      <FieldShell
        size={size}
        label={(props as { label?: React.ReactNode }).label}
        controlId={controlId}
        helperText={helperText}
        errorMessage={errorMessage}
        isInvalid={effectiveInvalid}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        className={clsx('ds-datepicker-field', className)}
      >
        <div ref={rootRef} className="ds-datepicker-root">
          {/* Interactive Trigger */}
          <div
            ref={triggerRef}
            id={controlId}
            role="combobox"
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            aria-invalid={effectiveInvalid ? 'true' : undefined}
            tabIndex={disabled ? -1 : 0}
            onClick={() => {
              if (!disabled && !readOnly) {
                setIsOpen((prev) => !prev);
              }
            }}
            onKeyDown={handleTriggerKeyDown}
            className={clsx(
              'ds-datepicker__trigger',
              `ds-datepicker__trigger--${size}`,
              {
                'ds-datepicker__trigger--open': isOpen,
                'ds-datepicker__trigger--invalid': effectiveInvalid,
                'ds-datepicker__trigger--disabled': disabled,
                'ds-datepicker__trigger--readonly': readOnly,
                'ds-datepicker__trigger--has-value': hasValue,
              },
              controlClassName
            )}
          >
            <span className="ds-datepicker__value-text">
              {displayValue || (
                <span className="ds-datepicker__placeholder">
                  {placeholder || defaultPlaceholder}
                </span>
              )}
            </span>

            <div className="ds-datepicker__trigger-actions">
              {clearable && hasValue && !disabled && !readOnly && (
                <button
                  type="button"
                  aria-label="Xóa ngày đã chọn"
                  onClick={handleClear}
                  className="ds-datepicker__clear-button"
                >
                  <CloseIcon size="xs" aria-hidden="true" />
                </button>
              )}

              <span className="ds-datepicker__calendar-icon" aria-hidden="true">
                <CalendarIcon size="sm" />
              </span>
            </div>
          </div>

          {/* Calendar Popover Panel */}
          {isOpen && (
            <div
              ref={popupRef}
              role="dialog"
              aria-label="Lịch chọn ngày"
              className={clsx('ds-datepicker__popup', popupClassName)}
              onKeyDown={handleGridKeyDown}
            >
              {/* Header: Month / Year Navigation */}
              <div className="ds-datepicker__header">
                <div className="ds-datepicker__nav-group">
                  <button
                    type="button"
                    aria-label="Năm trước"
                    onClick={goToPrevYear}
                    className="ds-datepicker__nav-btn"
                  >
                    «
                  </button>
                  <button
                    type="button"
                    aria-label="Tháng trước"
                    onClick={goToPrevMonth}
                    className="ds-datepicker__nav-btn"
                  >
                    ‹
                  </button>
                </div>

                <div className="ds-datepicker__title">
                  <span className="ds-datepicker__month-title">
                    {MONTH_NAMES_VI[viewMonth]}
                  </span>
                  <span className="ds-datepicker__year-title">{viewYear}</span>
                </div>

                <div className="ds-datepicker__nav-group">
                  <button
                    type="button"
                    aria-label="Tháng sau"
                    onClick={goToNextMonth}
                    className="ds-datepicker__nav-btn"
                  >
                    ›
                  </button>
                  <button
                    type="button"
                    aria-label="Năm sau"
                    onClick={goToNextYear}
                    className="ds-datepicker__nav-btn"
                  >
                    »
                  </button>
                </div>
              </div>

              {/* Weekday Row */}
              <div className="ds-datepicker__weekdays" role="row">
                {WEEKDAY_NAMES_VI.map((name) => (
                  <span key={name} className="ds-datepicker__weekday" role="columnheader">
                    {name}
                  </span>
                ))}
              </div>

              {/* Days Grid */}
              <div className="ds-datepicker__grid" role="grid" aria-label="Bảng ngày trong tháng">
                {calendarDays.map((day, idx) => {
                  const dayDisabled = isDateDisabled(day.date, minDate, maxDate);
                  const isSelected = !isRangeMode
                    ? isSameDay(day.date, selectedSingleDate)
                    : isSameDay(day.date, rangeStart) || isSameDay(day.date, rangeEnd);

                  const effectiveRangeEnd = rangeEnd || (hoveredDate && rangeStart ? hoveredDate : null);
                  const inRange =
                    isRangeMode &&
                    rangeStart &&
                    effectiveRangeEnd &&
                    isDateInRange(day.date, rangeStart, effectiveRangeEnd);

                  const isRangeStartDay = isRangeMode && isSameDay(day.date, rangeStart);
                  const isRangeEndDay = isRangeMode && isSameDay(day.date, rangeEnd);
                  const isFocused = isSameDay(day.date, focusedDate);

                  return (
                    <button
                      key={idx}
                      type="button"
                      role="gridcell"
                      tabIndex={isFocused ? 0 : -1}
                      disabled={dayDisabled}
                      aria-disabled={dayDisabled ? 'true' : undefined}
                      aria-selected={isSelected ? 'true' : 'false'}
                      aria-label={`${day.dayNumber} ${MONTH_NAMES_VI[day.date.getMonth()]} ${day.date.getFullYear()}`}
                      onClick={() => handleDayClick(day.date)}
                      onMouseEnter={() => {
                        if (isRangeMode && rangeStart && !rangeEnd) {
                          setHoveredDate(day.date);
                        }
                      }}
                      className={clsx('ds-datepicker__day', {
                        'ds-datepicker__day--outside': !day.isCurrentMonth,
                        'ds-datepicker__day--today': day.isToday,
                        'ds-datepicker__day--selected': isSelected,
                        'ds-datepicker__day--in-range': inRange && !isSelected,
                        'ds-datepicker__day--range-start': isRangeStartDay,
                        'ds-datepicker__day--range-end': isRangeEndDay,
                        'ds-datepicker__day--disabled': dayDisabled,
                        'ds-datepicker__day--focused': isFocused,
                      })}
                    >
                      {day.dayNumber}
                    </button>
                  );
                })}
              </div>

              {/* Footer: Quick Jump & Clear */}
              <div className="ds-datepicker__footer">
                <button
                  type="button"
                  onClick={goToToday}
                  className="ds-datepicker__today-btn"
                >
                  Hôm nay
                </button>

                {clearable && hasValue && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="ds-datepicker__clear-link"
                  >
                    Xóa lựa chọn
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </FieldShell>
    );
  }
);

DatePicker.displayName = 'DatePicker';
