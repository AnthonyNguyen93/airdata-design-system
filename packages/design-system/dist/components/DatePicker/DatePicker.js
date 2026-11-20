"use strict";
'use client';
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatePicker = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = require("clsx");
const dateUtils_1 = require("./dateUtils");
const FieldShell_1 = require("../_internal/FieldShell");
const useOutsidePointer_1 = require("../_internal/useOutsidePointer");
const useEscapeKey_1 = require("../_internal/useEscapeKey");
const CalendarIcon_1 = require("../Icon/icons/CalendarIcon");
const CloseIcon_1 = require("../Icon/icons/CloseIcon");
require("./DatePicker.css");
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
exports.DatePicker = React.forwardRef(function DatePicker(props, forwardedRef) {
    const { size = 'md', placeholder, minDate, maxDate, clearable = true, disabled = false, readOnly = false, invalid = false, errorMessage, helperText, required = false, closeOnSelect = true, className, controlClassName, popupClassName, id, } = props;
    const isRangeMode = props.mode === 'range';
    // Unique IDs for accessibility
    const generatedId = React.useId();
    const controlId = id || `ds-datepicker-${generatedId.replace(/:/g, '')}`;
    const popupId = `${controlId}-popup`;
    const titleId = `${popupId}-title`;
    // Single mode controlled / uncontrolled
    const isControlledSingle = !isRangeMode && 'value' in props && props.value !== undefined;
    const [uncontrolledSingle, setUncontrolledSingle] = React.useState(() => {
        if (!isRangeMode) {
            return props.defaultValue || null;
        }
        return null;
    });
    const selectedSingleDate = !isRangeMode
        ? isControlledSingle
            ? props.value ?? null
            : uncontrolledSingle
        : null;
    // Range mode controlled / uncontrolled
    const isControlledRange = isRangeMode && 'value' in props && props.value !== undefined;
    const [uncontrolledRange, setUncontrolledRange] = React.useState(() => {
        if (isRangeMode) {
            return props.defaultValue || null;
        }
        return null;
    });
    const selectedRange = isRangeMode
        ? isControlledRange
            ? props.value ?? null
            : uncontrolledRange
        : null;
    // Date Range internal state
    const [rangeStart, setRangeStart] = React.useState(() => selectedRange?.[0] || null);
    const [rangeEnd, setRangeEnd] = React.useState(() => selectedRange?.[1] || null);
    const [hoveredDate, setHoveredDate] = React.useState(null);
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
    const [focusedDate, setFocusedDate] = React.useState(() => (0, dateUtils_1.startOfDay)(initialCalendarDate) || new Date());
    // Synchronize calendar view when controlled value changes externally
    React.useEffect(() => {
        const target = isRangeMode ? selectedRange?.[0] : selectedSingleDate;
        if (target) {
            setViewYear(target.getFullYear());
            setViewMonth(target.getMonth());
            const s = (0, dateUtils_1.startOfDay)(target);
            if (s)
                setFocusedDate(s);
        }
        if (isRangeMode && isControlledRange && selectedRange) {
            setRangeStart(selectedRange[0]);
            setRangeEnd(selectedRange[1]);
        }
    }, [isRangeMode, isControlledRange, selectedSingleDate, selectedRange]);
    // Refs
    const rootRef = React.useRef(null);
    const triggerRef = React.useRef(null);
    const popupRef = React.useRef(null);
    const activeCellRef = React.useRef(null);
    const shouldFocusCellRef = React.useRef(false);
    // Forward ref
    React.useImperativeHandle(forwardedRef, () => triggerRef.current);
    // Close calendar on outside pointer click
    (0, useOutsidePointer_1.useOutsidePointer)({
        enabled: isOpen,
        refs: [triggerRef, popupRef],
        onOutsidePointer: () => {
            setIsOpen(false);
        },
    });
    // Close calendar on Escape and restore focus to trigger
    (0, useEscapeKey_1.useEscapeKey)(isOpen, () => {
        setIsOpen(false);
        triggerRef.current?.focus();
    });
    // Find initial valid non-disabled date for keyboard opening
    const getInitialValidDate = React.useCallback(() => {
        const candidate = isRangeMode ? rangeStart || selectedRange?.[0] : selectedSingleDate;
        if (candidate && !(0, dateUtils_1.isDateDisabled)(candidate, minDate, maxDate)) {
            return (0, dateUtils_1.startOfDay)(candidate);
        }
        const today = (0, dateUtils_1.startOfDay)(new Date());
        if (!(0, dateUtils_1.isDateDisabled)(today, minDate, maxDate)) {
            return today;
        }
        // Scan current view month for first non-disabled day
        const days = (0, dateUtils_1.getDaysInMonth)(viewYear, viewMonth);
        for (let d = 1; d <= days; d++) {
            const date = (0, dateUtils_1.createLocalDate)(viewYear, viewMonth, d);
            if (!(0, dateUtils_1.isDateDisabled)(date, minDate, maxDate)) {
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
            if (!(0, dateUtils_1.isDateDisabled)(today, minDate, maxDate)) {
                if (!isControlledSingle) {
                    setUncontrolledSingle(today);
                }
                props.onChange?.(today);
                if (closeOnSelect) {
                    setIsOpen(false);
                    triggerRef.current?.focus();
                }
            }
        }
    }, [isRangeMode, minDate, maxDate, isControlledSingle, props, closeOnSelect]);
    // Handle day click
    const handleDayClick = React.useCallback((date) => {
        if (disabled || readOnly || (0, dateUtils_1.isDateDisabled)(date, minDate, maxDate))
            return;
        if (!isRangeMode) {
            // Single Date Mode
            if (!isControlledSingle) {
                setUncontrolledSingle(date);
            }
            props.onChange?.(date);
            if (closeOnSelect) {
                setIsOpen(false);
                triggerRef.current?.focus();
            }
        }
        else {
            // Date Range Mode
            if (!rangeStart || (rangeStart && rangeEnd)) {
                // First click: reset and pick start
                setRangeStart(date);
                setRangeEnd(null);
                setHoveredDate(null);
            }
            else {
                // Second click: finish range
                let finalStart = rangeStart;
                let finalEnd = date;
                if (date.getTime() < rangeStart.getTime()) {
                    finalStart = date;
                    finalEnd = rangeStart;
                }
                const newRange = [finalStart, finalEnd];
                setRangeStart(finalStart);
                setRangeEnd(finalEnd);
                setHoveredDate(null);
                if (!isControlledRange) {
                    setUncontrolledRange(newRange);
                }
                props.onChange?.(newRange);
                if (closeOnSelect) {
                    setIsOpen(false);
                    triggerRef.current?.focus();
                }
            }
        }
    }, [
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
    ]);
    // Clear handler
    const handleClear = React.useCallback((e) => {
        e?.stopPropagation();
        if (disabled || readOnly)
            return;
        if (!isRangeMode) {
            if (!isControlledSingle) {
                setUncontrolledSingle(null);
            }
            props.onChange?.(null);
        }
        else {
            setRangeStart(null);
            setRangeEnd(null);
            setHoveredDate(null);
            if (!isControlledRange) {
                setUncontrolledRange(null);
            }
            props.onChange?.(null);
        }
    }, [disabled, readOnly, isRangeMode, isControlledSingle, isControlledRange, props]);
    // Keyboard navigation strictly scoped within the calendar grid
    const handleGridKeyDown = React.useCallback((e) => {
        // Only handle keyboard navigation if event originated from a day cell
        const target = e.target;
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
                    nextDate = (0, dateUtils_1.addYearsClamped)(focusedDate, -1);
                }
                else {
                    nextDate = (0, dateUtils_1.addMonthsClamped)(focusedDate, -1);
                }
                break;
            case 'PageDown':
                e.preventDefault();
                if (e.shiftKey) {
                    nextDate = (0, dateUtils_1.addYearsClamped)(focusedDate, 1);
                }
                else {
                    nextDate = (0, dateUtils_1.addMonthsClamped)(focusedDate, 1);
                }
                break;
            case 'Home':
                e.preventDefault();
                nextDate = (0, dateUtils_1.createLocalDate)(focusedDate.getFullYear(), focusedDate.getMonth(), 1);
                break;
            case 'End':
                e.preventDefault();
                nextDate = (0, dateUtils_1.createLocalDate)(focusedDate.getFullYear(), focusedDate.getMonth(), (0, dateUtils_1.getDaysInMonth)(focusedDate.getFullYear(), focusedDate.getMonth()));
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
            const min = (0, dateUtils_1.startOfDay)(minDate);
            if (nextDate.getTime() < min.getTime()) {
                nextDate = min;
            }
        }
        if (maxDate) {
            const max = (0, dateUtils_1.startOfDay)(maxDate);
            if (nextDate.getTime() > max.getTime()) {
                nextDate = max;
            }
        }
        shouldFocusCellRef.current = true;
        setFocusedDate(nextDate);
        setViewYear(nextDate.getFullYear());
        setViewMonth(nextDate.getMonth());
    }, [focusedDate, handleDayClick, minDate, maxDate]);
    // Trigger keyboard handler: Enter, Space, ArrowDown opens popover and shifts focus to valid day
    const handleTriggerKeyDown = React.useCallback((e) => {
        if (disabled || readOnly)
            return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
            e.preventDefault();
            const target = getInitialValidDate();
            setFocusedDate(target);
            setViewYear(target.getFullYear());
            setViewMonth(target.getMonth());
            shouldFocusCellRef.current = true;
            setIsOpen(true);
        }
    }, [disabled, readOnly, getInitialValidDate]);
    const handleTriggerClick = React.useCallback(() => {
        if (disabled || readOnly)
            return;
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
            return (0, dateUtils_1.formatDisplayDate)(selectedSingleDate);
        }
        if (rangeStart && !rangeEnd) {
            return `${(0, dateUtils_1.formatDisplayDate)(rangeStart)} – ...`;
        }
        const effectiveStart = rangeStart || selectedRange?.[0] || null;
        const effectiveEnd = rangeEnd || selectedRange?.[1] || null;
        const startStr = (0, dateUtils_1.formatDisplayDate)(effectiveStart);
        const endStr = (0, dateUtils_1.formatDisplayDate)(effectiveEnd);
        if (startStr && endStr) {
            return `${startStr} – ${endStr}`;
        }
        if (startStr) {
            return `${startStr} – ...`;
        }
        return '';
    }, [isRangeMode, selectedSingleDate, rangeStart, rangeEnd, selectedRange]);
    const hasValue = Boolean(!isRangeMode
        ? selectedSingleDate
        : (rangeStart || selectedRange?.[0]) || (rangeEnd || selectedRange?.[1]));
    // Effective invalid state
    const isMeaningfulError = typeof errorMessage === 'string' ? errorMessage.trim().length > 0 : Boolean(errorMessage);
    const effectiveInvalid = Boolean(invalid || isMeaningfulError);
    // Generate 42-day calendar matrix for viewMonth/viewYear
    const calendarDays = React.useMemo(() => (0, dateUtils_1.getCalendarGrid)(viewYear, viewMonth), [viewYear, viewMonth]);
    // Split 42 days into 6 weeks of 7 days for ARIA row structure
    const calendarWeeks = React.useMemo(() => {
        const weeks = [];
        for (let i = 0; i < calendarDays.length; i += 7) {
            weeks.push(calendarDays.slice(i, i + 7));
        }
        return weeks;
    }, [calendarDays]);
    const defaultPlaceholder = isRangeMode ? 'Chọn khoảng ngày (dd/mm/yyyy – dd/mm/yyyy)' : 'Chọn ngày (dd/mm/yyyy)';
    // Accessible name and descriptions
    const labelProp = props.label;
    const hasVisibleLabel = Boolean(labelProp);
    const accessibleName = props['aria-label'] ||
        (hasVisibleLabel && typeof labelProp === 'string' ? labelProp : undefined) ||
        'Chọn ngày';
    const customDescribedBy = props['aria-describedby'];
    const describedBy = effectiveInvalid && errorMessage
        ? `${controlId}-error`
        : helperText
            ? `${controlId}-helper`
            : (customDescribedBy || undefined);
    return ((0, jsx_runtime_1.jsx)(FieldShell_1.FieldShell, { size: size, label: labelProp, controlId: controlId, helperText: helperText, errorMessage: errorMessage, isInvalid: effectiveInvalid, required: required, disabled: disabled, readOnly: readOnly, className: (0, clsx_1.clsx)('ds-datepicker-field', className), children: (0, jsx_runtime_1.jsxs)("div", { ref: rootRef, className: "ds-datepicker-root", children: [(0, jsx_runtime_1.jsxs)("div", { ref: triggerRef, id: controlId, role: "combobox", "aria-expanded": isOpen, "aria-haspopup": "dialog", "aria-controls": isOpen ? popupId : undefined, "aria-label": accessibleName, "aria-describedby": describedBy, "aria-invalid": effectiveInvalid ? 'true' : undefined, "aria-disabled": disabled ? 'true' : undefined, tabIndex: disabled ? -1 : 0, onClick: handleTriggerClick, onKeyDown: handleTriggerKeyDown, className: (0, clsx_1.clsx)('ds-datepicker__trigger', `ds-datepicker__trigger--${size}`, {
                        'ds-datepicker__trigger--open': isOpen,
                        'ds-datepicker__trigger--invalid': effectiveInvalid,
                        'ds-datepicker__trigger--disabled': disabled,
                        'ds-datepicker__trigger--readonly': readOnly,
                        'ds-datepicker__trigger--has-value': hasValue,
                    }, controlClassName), children: [(0, jsx_runtime_1.jsx)("span", { className: "ds-datepicker__value-text", children: displayValue || ((0, jsx_runtime_1.jsx)("span", { className: "ds-datepicker__placeholder", children: placeholder || defaultPlaceholder })) }), (0, jsx_runtime_1.jsxs)("div", { className: "ds-datepicker__trigger-actions", children: [clearable && hasValue && !disabled && !readOnly && ((0, jsx_runtime_1.jsx)("button", { type: "button", "aria-label": "X\u00F3a ng\u00E0y \u0111\u00E3 ch\u1ECDn", onClick: handleClear, className: "ds-datepicker__clear-button", children: (0, jsx_runtime_1.jsx)(CloseIcon_1.CloseIcon, { size: "xs", "aria-hidden": "true" }) })), (0, jsx_runtime_1.jsx)("span", { className: "ds-datepicker__calendar-icon", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)(CalendarIcon_1.CalendarIcon, { size: "sm" }) })] })] }), isOpen && ((0, jsx_runtime_1.jsxs)("div", { ref: popupRef, id: popupId, role: "dialog", "aria-modal": "false", "aria-label": "L\u1ECBch ch\u1ECDn ng\u00E0y", className: (0, clsx_1.clsx)('ds-datepicker__popup', popupClassName), children: [(0, jsx_runtime_1.jsxs)("div", { className: "ds-datepicker__header", children: [(0, jsx_runtime_1.jsxs)("div", { className: "ds-datepicker__nav-group", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", "aria-label": "N\u0103m tr\u01B0\u1EDBc", onClick: goToPrevYear, onKeyDown: (e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    goToPrevYear();
                                                }
                                            }, className: "ds-datepicker__nav-btn", children: "\u00AB" }), (0, jsx_runtime_1.jsx)("button", { type: "button", "aria-label": "Th\u00E1ng tr\u01B0\u1EDBc", onClick: goToPrevMonth, onKeyDown: (e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    goToPrevMonth();
                                                }
                                            }, className: "ds-datepicker__nav-btn", children: "\u2039" })] }), (0, jsx_runtime_1.jsxs)("div", { id: titleId, className: "ds-datepicker__title", children: [(0, jsx_runtime_1.jsx)("span", { className: "ds-datepicker__month-title", children: dateUtils_1.MONTH_NAMES_VI[viewMonth] }), (0, jsx_runtime_1.jsx)("span", { className: "ds-datepicker__year-title", children: viewYear })] }), (0, jsx_runtime_1.jsxs)("div", { className: "ds-datepicker__nav-group", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", "aria-label": "Th\u00E1ng sau", onClick: goToNextMonth, onKeyDown: (e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    goToNextMonth();
                                                }
                                            }, className: "ds-datepicker__nav-btn", children: "\u203A" }), (0, jsx_runtime_1.jsx)("button", { type: "button", "aria-label": "N\u0103m sau", onClick: goToNextYear, onKeyDown: (e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    goToNextYear();
                                                }
                                            }, className: "ds-datepicker__nav-btn", children: "\u00BB" })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "ds-datepicker__weekdays", role: "row", children: dateUtils_1.WEEKDAY_NAMES_VI.map((name, i) => ((0, jsx_runtime_1.jsx)("span", { className: "ds-datepicker__weekday", role: "columnheader", "aria-label": WEEKDAY_FULL_NAMES_VI[i], children: name }, name))) }), (0, jsx_runtime_1.jsx)("div", { className: "ds-datepicker__grid", role: "grid", "aria-labelledby": titleId, tabIndex: -1, onKeyDown: handleGridKeyDown, children: calendarWeeks.map((week, wIdx) => ((0, jsx_runtime_1.jsx)("div", { role: "row", className: "ds-datepicker__row", children: week.map((day, dIdx) => {
                                    const dayDisabled = (0, dateUtils_1.isDateDisabled)(day.date, minDate, maxDate);
                                    const isSelected = !isRangeMode
                                        ? (0, dateUtils_1.isSameDay)(day.date, selectedSingleDate)
                                        : (0, dateUtils_1.isSameDay)(day.date, rangeStart) || (0, dateUtils_1.isSameDay)(day.date, rangeEnd);
                                    const effectiveRangeEnd = rangeEnd || (hoveredDate && rangeStart ? hoveredDate : null);
                                    const inRange = isRangeMode &&
                                        rangeStart &&
                                        effectiveRangeEnd &&
                                        (0, dateUtils_1.isDateInRange)(day.date, rangeStart, effectiveRangeEnd);
                                    const isRangeStartDay = isRangeMode && (0, dateUtils_1.isSameDay)(day.date, rangeStart);
                                    const isRangeEndDay = isRangeMode && (0, dateUtils_1.isSameDay)(day.date, rangeEnd);
                                    const isFocused = (0, dateUtils_1.isSameDay)(day.date, focusedDate);
                                    return ((0, jsx_runtime_1.jsx)("button", { ref: isFocused ? activeCellRef : undefined, type: "button", role: "gridcell", tabIndex: isFocused ? 0 : -1, disabled: dayDisabled, "aria-disabled": dayDisabled ? 'true' : undefined, "aria-selected": isSelected ? 'true' : 'false', "aria-label": `${day.dayNumber} ${dateUtils_1.MONTH_NAMES_VI[day.date.getMonth()]} năm ${day.date.getFullYear()}`, onClick: () => handleDayClick(day.date), onMouseEnter: () => {
                                            if (isRangeMode && rangeStart && !rangeEnd) {
                                                setHoveredDate(day.date);
                                            }
                                        }, className: (0, clsx_1.clsx)('ds-datepicker__day', {
                                            'ds-datepicker__day--outside': !day.isCurrentMonth,
                                            'ds-datepicker__day--today': day.isToday,
                                            'ds-datepicker__day--selected': isSelected,
                                            'ds-datepicker__day--in-range': inRange && !isSelected,
                                            'ds-datepicker__day--range-start': isRangeStartDay,
                                            'ds-datepicker__day--range-end': isRangeEndDay,
                                            'ds-datepicker__day--disabled': dayDisabled,
                                            'ds-datepicker__day--focused': isFocused,
                                        }), children: day.dayNumber }, dIdx));
                                }) }, wIdx))) }), (0, jsx_runtime_1.jsxs)("div", { className: "ds-datepicker__footer", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: goToToday, onKeyDown: (e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            goToToday();
                                        }
                                    }, className: "ds-datepicker__today-btn", children: "H\u00F4m nay" }), clearable && hasValue && ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleClear, onKeyDown: (e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            handleClear();
                                        }
                                    }, className: "ds-datepicker__clear-link", children: "X\u00F3a l\u1EF1a ch\u1ECDn" }))] })] }))] }) }));
});
exports.DatePicker.displayName = 'DatePicker';
//# sourceMappingURL=DatePicker.js.map