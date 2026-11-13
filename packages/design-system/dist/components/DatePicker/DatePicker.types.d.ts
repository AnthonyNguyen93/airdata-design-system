import * as React from 'react';
export type DatePickerMode = 'single' | 'range';
export type DatePickerSize = 'sm' | 'md' | 'lg';
export type DateRangeValue = [Date | null, Date | null] | null;
/**
 * Valid visible label node excluding obvious non-rendering values (boolean, null, undefined).
 */
export type ValidLabelNode = Exclude<React.ReactNode, boolean | null | undefined>;
export type DatePickerAccessibleNameProps = {
    /** Visible label rendered above control, associated via htmlFor */
    label: ValidLabelNode;
    'aria-label'?: never;
    'aria-labelledby'?: never;
} | {
    label?: never;
    /** Screen-reader accessible name when no visible label exists */
    'aria-label': string;
    'aria-labelledby'?: never;
} | {
    label?: never;
    'aria-label'?: never;
    /** DOM ID reference to an external labeling element */
    'aria-labelledby': string;
};
export interface DatePickerBaseProps {
    /** Component sizing tier ('sm' | 'md' | 'lg'). Default: 'md' */
    size?: DatePickerSize;
    /** Placeholder text displayed when no date is selected */
    placeholder?: string;
    /** Whether the control is disabled */
    disabled?: boolean;
    /** Whether the control is read-only */
    readOnly?: boolean;
    /** Whether the control is required in form validation */
    required?: boolean;
    /** Explicit invalid flag */
    invalid?: boolean;
    /** Error validation message displayed when invalid */
    errorMessage?: React.ReactNode;
    /** Helper hint message displayed below control */
    helperText?: React.ReactNode;
    /** Minimum selectable date (earlier dates are disabled) */
    minDate?: Date | null;
    /** Maximum selectable date (later dates are disabled) */
    maxDate?: Date | null;
    /** Whether to show a clear button when a date is selected. Default: true */
    clearable?: boolean;
    /** Whether to automatically close the calendar panel upon selecting a date. Default: true */
    closeOnSelect?: boolean;
    /** Optional HTML DOM ID */
    id?: string;
    /** Optional class name for the outer field root container */
    className?: string;
    /** Optional class name applied directly to the trigger container */
    controlClassName?: string;
    /** Optional class name applied to the calendar popover container */
    popupClassName?: string;
    /** Optional DOM ID reference describing this control */
    'aria-describedby'?: string;
}
export interface DatePickerSingleProps extends DatePickerBaseProps {
    /** Mode: 'single' selects a single date */
    mode?: 'single';
    /** Controlled date value */
    value?: Date | null;
    /** Uncontrolled initial date value */
    defaultValue?: Date | null;
    /** Callback fired when the selected date changes */
    onChange?: (date: Date | null) => void;
}
export interface DatePickerRangeProps extends DatePickerBaseProps {
    /** Mode: 'range' selects a date range [startDate, endDate] */
    mode: 'range';
    /** Controlled date range value */
    value?: DateRangeValue;
    /** Uncontrolled initial date range value */
    defaultValue?: DateRangeValue;
    /** Callback fired when the selected date range changes */
    onChange?: (range: DateRangeValue) => void;
}
export type DatePickerProps = (DatePickerSingleProps | DatePickerRangeProps) & DatePickerAccessibleNameProps;
//# sourceMappingURL=DatePicker.types.d.ts.map