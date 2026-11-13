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
/**
 * Airdata Design System — DatePicker Component
 *
 * Single date and date range picker component adhering to the Airdata Design System
 * tokens, Segoe UI typography, and Phase 02A accessibility specifications.
 * Pinned to local calendar time (zero UTC timezone shift).
 */
exports.DatePicker = React.forwardRef(function DatePicker(props, forwardedRef) {
    const { size = 'md', placeholder, disabled = false, readOnly = false, required = false, invalid = false, errorMessage, helperText, minDate, maxDate, clearable = true, closeOnSelect = true, id, className, controlClassName, popupClassName, } = props;
    // Development guard: Warn if label is non-rendering
    if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
        const labelVal = props.label;
        if ('label' in props &&
            (labelVal === null ||
                labelVal === undefined ||
                labelVal === false ||
                (typeof labelVal === 'string' && labelVal.trim() === ''))) {
            console.warn('[Airdata Design System] DatePicker: Provided `label` is empty or non-rendering. An accessible name must provide meaningful text for assistive technologies.');
        }
    }
    const reactId = React.useId();
    const controlId = id || reactId;
    const isRangeMode = props.mode === 'range';
    // Single mode controlled / uncontrolled
    const isControlledSingle = !isRangeMode && 'value' in props;
    const [uncontrolledSingle, setUncontrolledSingle] = React.useState((!isRangeMode ? props.defaultValue : null) ?? null);
    const selectedSingleDate = isControlledSingle
        ? props.value ?? null
        : uncontrolledSingle;
    // Range mode controlled / uncontrolled
    const isControlledRange = isRangeMode && 'value' in props;
    const [uncontrolledRange, setUncontrolledRange] = React.useState((isRangeMode ? props.defaultValue : null) ?? null);
    const selectedRange = isControlledRange
        ? props.value ?? null
        : uncontrolledRange;
    // Internal range selection in progress
    const [rangeStart, setRangeStart] = React.useState(() => selectedRange?.[0] ?? null);
    const [rangeEnd, setRangeEnd] = React.useState(() => selectedRange?.[1] ?? null);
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
        e.stopPropagation();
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
    // Keyboard navigation within the calendar grid
    const handleGridKeyDown = React.useCallback((e) => {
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
                }
                else {
                    nextDate.setMonth(nextDate.getMonth() - 1);
                }
                break;
            case 'PageDown':
                e.preventDefault();
                if (e.shiftKey) {
                    nextDate.setFullYear(nextDate.getFullYear() + 1);
                }
                else {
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
    }, [focusedDate, handleDayClick]);
    // Trigger keyboard handler
    const handleTriggerKeyDown = React.useCallback((e) => {
        if (disabled || readOnly)
            return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
            e.preventDefault();
            setIsOpen(true);
        }
    }, [disabled, readOnly]);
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
    // Weekday abbreviations
    const defaultPlaceholder = isRangeMode ? 'Chọn khoảng ngày (dd/mm/yyyy – dd/mm/yyyy)' : 'Chọn ngày (dd/mm/yyyy)';
    return ((0, jsx_runtime_1.jsx)(FieldShell_1.FieldShell, { size: size, label: props.label, controlId: controlId, helperText: helperText, errorMessage: errorMessage, isInvalid: effectiveInvalid, required: required, disabled: disabled, readOnly: readOnly, className: (0, clsx_1.clsx)('ds-datepicker-field', className), children: (0, jsx_runtime_1.jsxs)("div", { ref: rootRef, className: "ds-datepicker-root", children: [(0, jsx_runtime_1.jsxs)("div", { ref: triggerRef, id: controlId, role: "combobox", "aria-expanded": isOpen, "aria-haspopup": "dialog", "aria-invalid": effectiveInvalid ? 'true' : undefined, tabIndex: disabled ? -1 : 0, onClick: () => {
                        if (!disabled && !readOnly) {
                            setIsOpen((prev) => !prev);
                        }
                    }, onKeyDown: handleTriggerKeyDown, className: (0, clsx_1.clsx)('ds-datepicker__trigger', `ds-datepicker__trigger--${size}`, {
                        'ds-datepicker__trigger--open': isOpen,
                        'ds-datepicker__trigger--invalid': effectiveInvalid,
                        'ds-datepicker__trigger--disabled': disabled,
                        'ds-datepicker__trigger--readonly': readOnly,
                        'ds-datepicker__trigger--has-value': hasValue,
                    }, controlClassName), children: [(0, jsx_runtime_1.jsx)("span", { className: "ds-datepicker__value-text", children: displayValue || ((0, jsx_runtime_1.jsx)("span", { className: "ds-datepicker__placeholder", children: placeholder || defaultPlaceholder })) }), (0, jsx_runtime_1.jsxs)("div", { className: "ds-datepicker__trigger-actions", children: [clearable && hasValue && !disabled && !readOnly && ((0, jsx_runtime_1.jsx)("button", { type: "button", "aria-label": "X\u00F3a ng\u00E0y \u0111\u00E3 ch\u1ECDn", onClick: handleClear, className: "ds-datepicker__clear-button", children: (0, jsx_runtime_1.jsx)(CloseIcon_1.CloseIcon, { size: "xs", "aria-hidden": "true" }) })), (0, jsx_runtime_1.jsx)("span", { className: "ds-datepicker__calendar-icon", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)(CalendarIcon_1.CalendarIcon, { size: "sm" }) })] })] }), isOpen && ((0, jsx_runtime_1.jsxs)("div", { ref: popupRef, role: "dialog", "aria-label": "L\u1ECBch ch\u1ECDn ng\u00E0y", className: (0, clsx_1.clsx)('ds-datepicker__popup', popupClassName), onKeyDown: handleGridKeyDown, children: [(0, jsx_runtime_1.jsxs)("div", { className: "ds-datepicker__header", children: [(0, jsx_runtime_1.jsxs)("div", { className: "ds-datepicker__nav-group", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", "aria-label": "N\u0103m tr\u01B0\u1EDBc", onClick: goToPrevYear, className: "ds-datepicker__nav-btn", children: "\u00AB" }), (0, jsx_runtime_1.jsx)("button", { type: "button", "aria-label": "Th\u00E1ng tr\u01B0\u1EDBc", onClick: goToPrevMonth, className: "ds-datepicker__nav-btn", children: "\u2039" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "ds-datepicker__title", children: [(0, jsx_runtime_1.jsx)("span", { className: "ds-datepicker__month-title", children: dateUtils_1.MONTH_NAMES_VI[viewMonth] }), (0, jsx_runtime_1.jsx)("span", { className: "ds-datepicker__year-title", children: viewYear })] }), (0, jsx_runtime_1.jsxs)("div", { className: "ds-datepicker__nav-group", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", "aria-label": "Th\u00E1ng sau", onClick: goToNextMonth, className: "ds-datepicker__nav-btn", children: "\u203A" }), (0, jsx_runtime_1.jsx)("button", { type: "button", "aria-label": "N\u0103m sau", onClick: goToNextYear, className: "ds-datepicker__nav-btn", children: "\u00BB" })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "ds-datepicker__weekdays", role: "row", children: dateUtils_1.WEEKDAY_NAMES_VI.map((name) => ((0, jsx_runtime_1.jsx)("span", { className: "ds-datepicker__weekday", role: "columnheader", children: name }, name))) }), (0, jsx_runtime_1.jsx)("div", { className: "ds-datepicker__grid", role: "grid", "aria-label": "B\u1EA3ng ng\u00E0y trong th\u00E1ng", children: calendarDays.map((day, idx) => {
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
                                return ((0, jsx_runtime_1.jsx)("button", { type: "button", role: "gridcell", tabIndex: isFocused ? 0 : -1, disabled: dayDisabled, "aria-disabled": dayDisabled ? 'true' : undefined, "aria-selected": isSelected ? 'true' : 'false', "aria-label": `${day.dayNumber} ${dateUtils_1.MONTH_NAMES_VI[day.date.getMonth()]} ${day.date.getFullYear()}`, onClick: () => handleDayClick(day.date), onMouseEnter: () => {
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
                                    }), children: day.dayNumber }, idx));
                            }) }), (0, jsx_runtime_1.jsxs)("div", { className: "ds-datepicker__footer", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: goToToday, className: "ds-datepicker__today-btn", children: "H\u00F4m nay" }), clearable && hasValue && ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleClear, className: "ds-datepicker__clear-link", children: "X\u00F3a l\u1EF1a ch\u1ECDn" }))] })] }))] }) }));
});
exports.DatePicker.displayName = 'DatePicker';
//# sourceMappingURL=DatePicker.js.map