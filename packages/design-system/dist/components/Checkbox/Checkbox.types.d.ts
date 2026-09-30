import * as React from 'react';
export type CheckboxSize = 'sm' | 'md' | 'lg';
/**
 * Valid visible label node excluding obvious non-rendering values (boolean, null, undefined).
 * Rich React elements and strings remain supported.
 */
export type ValidLabelNode = Exclude<React.ReactNode, boolean | null | undefined>;
export type CheckboxAccessibleNameProps = {
    /** Visible label rendered next to control */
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
export interface CheckboxBaseProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'children' | 'readOnly' | 'aria-invalid'> {
    /** Design System size tier ('sm' | 'md' | 'lg'). Default: 'md' */
    size?: CheckboxSize;
    /** Whether the checkbox is in an indeterminate/mixed state */
    indeterminate?: boolean;
    /** Helper hint message displayed below label */
    helperText?: React.ReactNode;
    /** Error validation message displayed when invalid */
    errorMessage?: React.ReactNode;
    /** Explicit invalid flag */
    invalid?: boolean;
    /** Optional class name for the root selection container */
    className?: string;
    /** Optional class name applied directly to the native <input> element */
    controlClassName?: string;
}
export type CheckboxProps = CheckboxBaseProps & CheckboxAccessibleNameProps;
//# sourceMappingURL=Checkbox.types.d.ts.map