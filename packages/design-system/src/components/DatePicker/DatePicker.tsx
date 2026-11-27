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
  getDaysInMonth,
  addMonthsClamped,
  addYearsClamped,
  startOfDay,
  CalendarDayInfo,
} from './dateUtils';
import { FieldShell } from '../_internal/FieldShell';
import { useOutsidePointer } from '../_internal/useOutsidePointer';
import { useEscapeKey } from '../_internal/useEscapeKey';
import { CalendarIcon } from '../Icon/icons/CalendarIcon';
import { CloseIcon } from '../Icon/icons/CloseIcon';
import './DatePicker.css';

const WEEKDAY_FULL_NAMES_VI = [
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
  'Chủ Nhật',
];

/**
 * Airdata Design System — DatePicker Component
 *
 * Single date and date range picker component adhering to the Airdata Design System
 * tokens, Airdata UI typography, and Phase 02A accessibility specifications.
 * Pinned to local calendar time (zero UTC timezone shift).
 */
export const DatePicker = React.forwardRef<HTMLDivElement, DatePickerProps>(
  function DatePicker(props: DatePickerProps, forwardedRef) {
    const {
      size = 'md',
      placeholder,
      minDate,
      maxDate,
      clearable = true,
      disabled = false,
      readOnly = false,
      invalid = false,
      errorMessage,
      helperText,
      required = false,
      closeOnSelect = true,
      className,
      controlClassName,
      popupClassName,
      id,
    } = props;

    const isRangeMode = props.mode === 'range';

    // Unique IDs for accessibility
    const generatedId = React.useId();
    const controlId = id || `ds-datepicker-${generatedId.replace(/:/g, '')}`;
    const popupId = `${controlId}-popup`;
    const titleId = `${popupId}-title`;

    // Single mode controlled / uncontrolled
    const isControlledSingle = !isRangeMode && 'value' in props && props.value !== undefined;
    const [uncontrolledSingle, setUncontrolledSingle] = React.useState<Date | null>(() => {
      if (!isRangeMode) {
        return (props as DatePickerSingleProps).defaultValue || null;
      }
      return null;
    });

    const selectedSingleDate = !isRangeMode
      ? isControlledSingle
        ? (props as DatePickerSingleProps).value ?? null
        : uncontrolledSingle
      : null;

    // Range mode controlled / uncontrolled
    const isControlledRange = isRangeMode && 'value' in props && props.value !== undefined;
    const [uncontrolledRange, setUncontrolledRange] = React.useState<DateRangeValue>(() => {
      if (isRangeMode) {
        return (props as DatePickerRangeProps).defaultValue || null;
      }
      return null;
    });

    const selectedRange = isRangeMode
      ? isControlledRange
        ? (props as DatePickerRangeProps).value ?? null
        : uncontrolledRange
      : null;

    // Date Range internal state
    const [rangeStart, setRangeStart] = React.useState<Date | null>(() => selectedRange?.[0] || null);
    const [rangeEnd, setRangeEnd] = React.useState<Date | null>(() => selectedRange?.[1] || null);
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
    const activeCellRef = React.useRef<HTMLButtonElement | null>(null);
    const shouldFocusCellRef = React.useRef<boolean>(false);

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

    // Find initial valid non-disabled date for keyboard opening
    const getInitialValidDate = React.useCallback((): Date => {
      const candidate = isRangeMode ? rangeStart || selectedRange?.[0] : selectedSingleDate;
      if (candidate && !isDateDisabled(candidate, minDate, maxDate)) {
        return startOfDay(candidate)!;
      }
      const today = startOfDay(new Date())!;
      if (!isDateDisabled(today, minDate, maxDate)) {
        return today;
      }
      // Scan current view month for first non-disabled day
      const days = getDaysInMonth(viewYear, viewMonth);
      for (let d = 1; d <= days; d++) {
        const date = createLocalDate(viewYear, viewMonth, d);
        if (!isDateDisabled(date, minDate, maxDate)) {
          return date;
        }
      }
      return today;
    }, [isRangeMode, rangeStart, selectedRange, selectedSingleDate, minDate, maxDate, viewYear, viewMonth]);

    // DOM focus management when navigating or opening
    React.useEffect(() => {
      if (isOpen && shouldFocusCellRef.current && activeCellRef.current) {
        activeCellRef.current.focus();
        shouldFocusCellRef.current = false;
      }
    }, [isOpen, focusedDate, viewMonth, viewYear]);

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
      (e?: React.SyntheticEvent) => {
        e?.stopPropagation();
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

    // Keyboard navigation strictly scoped within the calendar grid
    const handleGridKeyDown = React.useCallback(
      (e: React.KeyboardEvent) => {
        // Only handle keyboard navigation if event originated from a day cell
        const target = e.target as HTMLElement;
        const isDayCell = target && target.classList && target.classList.contains('ds-datepicker__day');
        if (!isDayCell) {
          // Do not intercept Enter/Space or arrows on navigation or action buttons
          return;
        }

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
              nextDate = addYearsClamped(focusedDate, -1);
            } else {
              nextDate = addMonthsClamped(focusedDate, -1);
            }
            break;
          case 'PageDown':
            e.preventDefault();
            if (e.shiftKey) {
              nextDate = addYearsClamped(focusedDate, 1);
            } else {
              nextDate = addMonthsClamped(focusedDate, 1);
            }
            break;
          case 'Home':
            e.preventDefault();
            nextDate = createLocalDate(focusedDate.getFullYear(), focusedDate.getMonth(), 1);
            break;
          case 'End':
            e.preventDefault();
            nextDate = createLocalDate(
              focusedDate.getFullYear(),
              focusedDate.getMonth(),
              getDaysInMonth(focusedDate.getFullYear(), focusedDate.getMonth())
            );
            break;
          case 'Enter':
          case ' ':
            e.preventDefault();
            handleDayClick(focusedDate);
            return;
          default:
            return;
        }

        // Clamp to minDate / maxDate bounds
        if (minDate) {
          const min = startOfDay(minDate)!;
          if (nextDate.getTime() < min.getTime()) {
            nextDate = min;
          }
        }
        if (maxDate) {
          const max = startOfDay(maxDate)!;
          if (nextDate.getTime() > max.getTime()) {
            nextDate = max;
          }
        }

        shouldFocusCellRef.current = true;
        setFocusedDate(nextDate);
        setViewYear(nextDate.getFullYear());
        setViewMonth(nextDate.getMonth());
      },
      [focusedDate, handleDayClick, minDate, maxDate]
    );

    // Trigger keyboard handler: Enter, Space, ArrowDown opens popover and shifts focus to valid day
    const handleTriggerKeyDown = React.useCallback(
      (e: React.KeyboardEvent) => {
        if (disabled || readOnly) return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
          e.preventDefault();
          const target = getInitialValidDate();
          setFocusedDate(target);
          setViewYear(target.getFullYear());
          setViewMonth(target.getMonth());
          shouldFocusCellRef.current = true;
          setIsOpen(true);
        }
      },
      [disabled, readOnly, getInitialValidDate]
    );

    const handleTriggerClick = React.useCallback(() => {
      if (disabled || readOnly) return;
      setIsOpen((prev) => {
        if (!prev) {
          const target = getInitialValidDate();
          setFocusedDate(target);
          setViewYear(target.getFullYear());
          setViewMonth(target.getMonth());
        }
        return !prev;
      });
    }, [disabled, readOnly, getInitialValidDate]);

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

    // Split 42 days into 6 weeks of 7 days for ARIA row structure
    const calendarWeeks = React.useMemo(() => {
      const weeks: CalendarDayInfo[][] = [];
      for (let i = 0; i < calendarDays.length; i += 7) {
        weeks.push(calendarDays.slice(i, i + 7));
      }
      return weeks;
    }, [calendarDays]);

    const defaultPlaceholder = isRangeMode ? 'Chọn khoảng ngày (dd/mm/yyyy – dd/mm/yyyy)' : 'Chọn ngày (dd/mm/yyyy)';

    // Accessible name and descriptions
    const labelProp = (props as { label?: React.ReactNode }).label;
    const hasVisibleLabel = Boolean(labelProp);
    const accessibleName =
      (props as { 'aria-label'?: string })['aria-label'] ||
      (hasVisibleLabel && typeof labelProp === 'string' ? labelProp : undefined) ||
      'Chọn ngày';

    const customDescribedBy = (props as { 'aria-describedby'?: string })['aria-describedby'];
    const describedBy = effectiveInvalid && errorMessage
      ? `${controlId}-error`
      : helperText
      ? `${controlId}-helper`
      : (customDescribedBy || undefined);

    return (
      <FieldShell
        size={size}
        label={labelProp}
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
            aria-controls={isOpen ? popupId : undefined}
            aria-label={accessibleName}
            aria-describedby={describedBy}
            aria-invalid={effectiveInvalid ? 'true' : undefined}
            aria-disabled={disabled ? 'true' : undefined}
            tabIndex={disabled ? -1 : 0}
            onClick={handleTriggerClick}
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
              id={popupId}
              role="dialog"
              aria-modal="false"
              aria-label="Lịch chọn ngày"
              className={clsx('ds-datepicker__popup', popupClassName)}
            >
              {/* Header: Month / Year Navigation */}
              <div className="ds-datepicker__header">
                <div className="ds-datepicker__nav-group">
                  <button
                    type="button"
                    aria-label="Năm trước"
                    onClick={goToPrevYear}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        goToPrevYear();
                      }
                    }}
                    className="ds-datepicker__nav-btn"
                  >
                    «
                  </button>
                  <button
                    type="button"
                    aria-label="Tháng trước"
                    onClick={goToPrevMonth}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        goToPrevMonth();
                      }
                    }}
                    className="ds-datepicker__nav-btn"
                  >
                    ‹
                  </button>
                </div>

                <div id={titleId} className="ds-datepicker__title">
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
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        goToNextMonth();
                      }
                    }}
                    className="ds-datepicker__nav-btn"
                  >
                    ›
                  </button>
                  <button
                    type="button"
                    aria-label="Năm sau"
                    onClick={goToNextYear}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        goToNextYear();
                      }
                    }}
                    className="ds-datepicker__nav-btn"
                  >
                    »
                  </button>
                </div>
              </div>

              {/* Weekday Row */}
              <div className="ds-datepicker__weekdays" role="row">
                {WEEKDAY_NAMES_VI.map((name, i) => (
                  <span
                    key={name}
                    className="ds-datepicker__weekday"
                    role="columnheader"
                    aria-label={WEEKDAY_FULL_NAMES_VI[i]}
                  >
                    {name}
                  </span>
                ))}
              </div>

              {/* Days Grid: 6 rows of 7 days */}
              <div
                className="ds-datepicker__grid"
                role="grid"
                aria-labelledby={titleId}
                tabIndex={-1}
                onKeyDown={handleGridKeyDown}
              >
                {calendarWeeks.map((week, wIdx) => (
                  <div key={wIdx} role="row" className="ds-datepicker__row">
                    {week.map((day, dIdx) => {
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
                          key={dIdx}
                          ref={isFocused ? activeCellRef : undefined}
                          type="button"
                          role="gridcell"
                          tabIndex={isFocused ? 0 : -1}
                          disabled={dayDisabled}
                          aria-disabled={dayDisabled ? 'true' : undefined}
                          aria-selected={isSelected ? 'true' : 'false'}
                          aria-label={`${day.dayNumber} ${MONTH_NAMES_VI[day.date.getMonth()]} năm ${day.date.getFullYear()}`}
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
                ))}
              </div>

              {/* Footer: Quick Jump & Clear */}
              <div className="ds-datepicker__footer">
                <button
                  type="button"
                  onClick={goToToday}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      goToToday();
                    }
                  }}
                  className="ds-datepicker__today-btn"
                >
                  Hôm nay
                </button>

                {clearable && hasValue && (
                  <button
                    type="button"
                    onClick={handleClear}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        handleClear();
                      }
                    }}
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
