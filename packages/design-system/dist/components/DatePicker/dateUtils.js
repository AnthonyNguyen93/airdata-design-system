"use strict";
/**
 * Airdata Design System — DatePicker Utilities
 *
 * Strict local-calendar date operations avoiding UTC conversion shifts.
 * Monday-first ISO 8601 calendar weeks with Vietnamese locale labels.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.WEEKDAY_NAMES_VI = exports.MONTH_NAMES_VI = void 0;
exports.createLocalDate = createLocalDate;
exports.startOfDay = startOfDay;
exports.formatDisplayDate = formatDisplayDate;
exports.parseDisplayDate = parseDisplayDate;
exports.isSameDay = isSameDay;
exports.isDateInRange = isDateInRange;
exports.isDateDisabled = isDateDisabled;
exports.getDaysInMonth = getDaysInMonth;
exports.addMonthsClamped = addMonthsClamped;
exports.addYearsClamped = addYearsClamped;
exports.getCalendarGrid = getCalendarGrid;
exports.MONTH_NAMES_VI = [
    'Tháng 1',
    'Tháng 2',
    'Tháng 3',
    'Tháng 4',
    'Tháng 5',
    'Tháng 6',
    'Tháng 7',
    'Tháng 8',
    'Tháng 9',
    'Tháng 10',
    'Tháng 11',
    'Tháng 12',
];
exports.WEEKDAY_NAMES_VI = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
/**
 * Creates a Date instance pinned strictly at midnight in local time.
 */
function createLocalDate(year, month, day) {
    return new Date(year, month, day, 0, 0, 0, 0);
}
/**
 * Strips time components and returns a local-time midnight Date.
 */
function startOfDay(date) {
    if (!date || isNaN(date.getTime()))
        return null;
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}
/**
 * Formats a Date object into 'dd/MM/yyyy' display string.
 */
function formatDisplayDate(date) {
    if (!date || isNaN(date.getTime()))
        return '';
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}
/**
 * Parses a 'dd/MM/yyyy' formatted string into a verified local Date instance.
 * Returns null if the format or date is invalid (including non-leap February 29).
 */
function parseDisplayDate(str) {
    if (!str || typeof str !== 'string')
        return null;
    const trimmed = str.trim();
    const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
    if (!match)
        return null;
    const day = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1; // 0-indexed
    const year = parseInt(match[3], 10);
    if (month < 0 || month > 11 || day < 1 || day > 31 || year < 1000 || year > 9999) {
        return null;
    }
    const date = createLocalDate(year, month, day);
    // Verify date did not rollover (e.g. 29 Feb on common year or 31 Apr)
    if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
        return null;
    }
    return date;
}
/**
 * Compares two dates ignoring time components.
 */
function isSameDay(d1, d2) {
    if (!d1 || !d2)
        return false;
    return (d1.getFullYear() === d2.getFullYear() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getDate() === d2.getDate());
}
/**
 * Checks if a target date falls strictly within the [start, end] inclusive range.
 */
function isDateInRange(date, start, end) {
    if (!start || !end)
        return false;
    const s = startOfDay(start).getTime();
    const e = startOfDay(end).getTime();
    const t = startOfDay(date).getTime();
    const min = Math.min(s, e);
    const max = Math.max(s, e);
    return t >= min && t <= max;
}
/**
 * Evaluates whether a date violates minDate or maxDate constraints.
 */
function isDateDisabled(date, minDate, maxDate) {
    const t = startOfDay(date).getTime();
    if (minDate) {
        const min = startOfDay(minDate);
        if (min && t < min.getTime())
            return true;
    }
    if (maxDate) {
        const max = startOfDay(maxDate);
        if (max && t > max.getTime())
            return true;
    }
    return false;
}
/**
 * Returns the count of days in a given month, accounting for leap years.
 */
function getDaysInMonth(year, month) {
    return createLocalDate(year, month + 1, 0).getDate();
}
/**
 * Adds or subtracts months with end-of-month day clamping.
 * Prevents overflow (e.g. 31 Jan + 1 month in 2024 becomes 29 Feb, in 2025 becomes 28 Feb).
 */
function addMonthsClamped(date, months) {
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    const targetDate = new Date(year, month + months, 1);
    const targetYear = targetDate.getFullYear();
    const targetMonth = targetDate.getMonth();
    const maxDays = getDaysInMonth(targetYear, targetMonth);
    const clampedDay = Math.min(day, maxDays);
    return createLocalDate(targetYear, targetMonth, clampedDay);
}
/**
 * Adds or subtracts years with leap-year clamping.
 * Prevents overflow (e.g. 29 Feb 2024 + 1 year becomes 28 Feb 2025).
 */
function addYearsClamped(date, years) {
    const targetYear = date.getFullYear() + years;
    const targetMonth = date.getMonth();
    const day = date.getDate();
    const maxDays = getDaysInMonth(targetYear, targetMonth);
    const clampedDay = Math.min(day, maxDays);
    return createLocalDate(targetYear, targetMonth, clampedDay);
}
/**
 * Generates a 6-week (42 days) calendar grid for a given year and month.
 * Monday is the first day of the week (index 0), Sunday is index 6.
 */
function getCalendarGrid(year, month) {
    const today = new Date();
    const daysInCurrentMonth = getDaysInMonth(year, month);
    const firstDayOfMonth = createLocalDate(year, month, 1);
    // Convert JS Sunday-first day (0=Sun, 1=Mon, ..., 6=Sat) to Monday-first (0=Mon, ..., 6=Sun)
    let firstDayWeekday = firstDayOfMonth.getDay() - 1;
    if (firstDayWeekday < 0)
        firstDayWeekday = 6;
    const days = [];
    // 1. Days from previous month
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);
    for (let i = firstDayWeekday - 1; i >= 0; i--) {
        const dayNumber = daysInPrevMonth - i;
        const date = createLocalDate(prevYear, prevMonth, dayNumber);
        days.push({
            date,
            dayNumber,
            isCurrentMonth: false,
            isToday: isSameDay(date, today),
        });
    }
    // 2. Days from current month
    for (let dayNumber = 1; dayNumber <= daysInCurrentMonth; dayNumber++) {
        const date = createLocalDate(year, month, dayNumber);
        days.push({
            date,
            dayNumber,
            isCurrentMonth: true,
            isToday: isSameDay(date, today),
        });
    }
    // 3. Days from next month to fill 42 cells (6 rows of 7 days)
    const remainingCells = 42 - days.length;
    const nextMonth = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;
    for (let dayNumber = 1; dayNumber <= remainingCells; dayNumber++) {
        const date = createLocalDate(nextYear, nextMonth, dayNumber);
        days.push({
            date,
            dayNumber,
            isCurrentMonth: false,
            isToday: isSameDay(date, today),
        });
    }
    return days;
}
//# sourceMappingURL=dateUtils.js.map