import * as React from 'react';
export type RadioSize = 'sm' | 'md' | 'lg';
/**
 * Valid visible label node excluding obvious non-rendering values (boolean, null, undefined).
 * Rich React elements and strings remain supported.
 */
export type ValidLabelNode = Exclude<React.ReactNode, boolean | null | undefined>;
export type RadioAccessibleNameProps = {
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
export interface RadioBaseProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'children' | 'readOnly' | 'aria-invalid' | 'name' | 'value'> {
    /**
     * Radio group name. REQUIRED to ensure mutually exclusive native grouping
     * and native keyboard arrow navigation. Nameless radios are prohibited.
     */
    name: string;
    /**
     * Radio option value. REQUIRED to ensure unambiguous form serialization.
     */
    value: string | number;
    /** Design System size tier ('sm' | 'md' | 'lg'). Default: 'md' */
    size?: RadioSize;
    /** Helper hint message displayed below label */
    helperText?: React.ReactNode;
    /** Optional class name for the root selection container */
    className?: string;
    /** Optional class name applied directly to the native <input> element */
    controlClassName?: string;
}
export type RadioProps = RadioBaseProps & RadioAccessibleNameProps;
//# sourceMappingURL=Radio.types.d.ts.map