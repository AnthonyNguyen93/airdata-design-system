import * as React from 'react';
export type SelectSize = 'sm' | 'md' | 'lg';
/**
 * Valid visible label node excluding obvious non-rendering values (boolean, null, undefined).
 * Rich React elements (e.g. <span>Sân bay <Badge>Bắt buộc</Badge></span>) and strings remain supported.
 */
export type ValidLabelNode = Exclude<React.ReactNode, boolean | null | undefined>;
export type SelectAccessibleNameProps = {
    /** Visible label rendered above select control, associated via htmlFor */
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
export interface SelectBaseProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'multiple' | 'readOnly' | 'aria-invalid' | 'value' | 'defaultValue'> {
    /** Design System size tier ('sm' | 'md' | 'lg'). Default: 'md' */
    size?: SelectSize;
    /**
     * Controlled single-selection value.
     * Narrowed to string | number because multiple selection is forbidden.
     */
    value?: string | number;
    /**
     * Uncontrolled initial single-selection value.
     * Narrowed to string | number because multiple selection is forbidden.
     */
    defaultValue?: string | number;
    /** Helper hint message displayed below control */
    helperText?: React.ReactNode;
    /** Error validation message displayed when invalid */
    errorMessage?: React.ReactNode;
    /** Explicit invalid flag */
    invalid?: boolean;
    /** Optional class name for the outer field root container */
    className?: string;
    /** Optional class name applied directly to the native <select> element */
    controlClassName?: string;
    /** Native <option> and <optgroup> child elements */
    children?: React.ReactNode;
    /** Explicitly rejected: multiple selection is forbidden on Select primitive */
    multiple?: never;
    /** Explicitly rejected: native <select> has no HTML readonly semantic */
    readOnly?: never;
}
export type SelectProps = SelectBaseProps & SelectAccessibleNameProps;
//# sourceMappingURL=Select.types.d.ts.map