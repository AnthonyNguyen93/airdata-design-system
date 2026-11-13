/**
 * Airdata Design System — DatePicker Utilities
 *
 * Strict local-calendar date operations avoiding UTC conversion shifts.
 * Monday-first ISO 8601 calendar weeks with Vietnamese locale labels.
 */
export declare const MONTH_NAMES_VI: string[];
export declare const WEEKDAY_NAMES_VI: string[];
/**
 * Creates a Date instance pinned strictly at midnight in local time.
 */
export declare function createLocalDate(year: number, month: number, day: number): Date;
/**
 * Strips time components and returns a local-time midnight Date.
 */
export declare function startOfDay(date: Date | null | undefined): Date | null;
/**
 * Formats a Date object into 'dd/MM/yyyy' display string.
 */
export declare function formatDisplayDate(date: Date | null | undefined): string;
/**
 * Parses a 'dd/MM/yyyy' formatted string into a verified local Date instance.
 * Returns null if the format or date is invalid (including non-leap February 29).
 */
export declare function parseDisplayDate(str: string): Date | null;
/**
 * Compares two dates ignoring time components.
 */
export declare function isSameDay(d1: Date | null | undefined, d2: Date | null | undefined): boolean;
/**
 * Checks if a target date falls strictly within the [start, end] inclusive range.
 */
export declare function isDateInRange(date: Date, start: Date | null | undefined, end: Date | null | undefined): boolean;
/**
 * Evaluates whether a date violates minDate or maxDate constraints.
 */
export declare function isDateDisabled(date: Date, minDate?: Date | null, maxDate?: Date | null): boolean;
/**
 * Returns the count of days in a given month, accounting for leap years.
 */
export declare function getDaysInMonth(year: number, month: number): number;
/**
 * Adds or subtracts months with end-of-month day clamping.
 * Prevents overflow (e.g. 31 Jan + 1 month in 2024 becomes 29 Feb, in 2025 becomes 28 Feb).
 */
export declare function addMonthsClamped(date: Date, months: number): Date;
/**
 * Adds or subtracts years with leap-year clamping.
 * Prevents overflow (e.g. 29 Feb 2024 + 1 year becomes 28 Feb 2025).
 */
export declare function addYearsClamped(date: Date, years: number): Date;
export interface CalendarDayInfo {
    date: Date;
    dayNumber: number;
    isCurrentMonth: boolean;
    isToday: boolean;
}
/**
 * Generates a 6-week (42 days) calendar grid for a given year and month.
 * Monday is the first day of the week (index 0), Sunday is index 6.
 */
export declare function getCalendarGrid(year: number, month: number): CalendarDayInfo[];
//# sourceMappingURL=dateUtils.d.ts.map