import * as React from 'react';
export type TextareaSize = 'sm' | 'md' | 'lg';
export type TextareaResize = 'none' | 'vertical' | 'both' | 'horizontal';
/**
 * Valid visible label node excluding obvious non-rendering values (boolean, null, undefined).
 * Rich React elements (e.g. <span>Ghi chú <Badge>Bắt buộc</Badge></span>) and strings remain supported.
 */
export type ValidLabelNode = Exclude<React.ReactNode, boolean | null | undefined>;
export type TextareaAccessibleNameProps = {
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
export interface TextareaBaseProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'children' | 'aria-invalid'> {
    /** Design System size tier ('sm' | 'md' | 'lg'). Default: 'md' */
    size?: TextareaSize;
    /** Resize behavior ('vertical' | 'none' | 'both' | 'horizontal'). Default: 'vertical' */
    resize?: TextareaResize;
    /** Helper hint message displayed below control */
    helperText?: React.ReactNode;
    /** Error validation message displayed when invalid */
    errorMessage?: React.ReactNode;
    /** Explicit invalid flag */
    invalid?: boolean;
    /** Optional class name for the outer field root container */
    className?: string;
    /** Optional class name applied directly to the native <textarea> element */
    controlClassName?: string;
}
export type TextareaProps = TextareaBaseProps & TextareaAccessibleNameProps;
//# sourceMappingURL=Textarea.types.d.ts.map