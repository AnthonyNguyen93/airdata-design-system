import * as React from 'react';
export type ComboboxSize = 'sm' | 'md' | 'lg';
export interface ComboboxOption {
    /** Unique string identifier committed on selection */
    value: string;
    /** User-visible label string displayed in option list and input */
    label: string;
    /** Optional disabled state preventing selection and navigation */
    disabled?: boolean;
}
/**
 * Valid visible label node excluding obvious non-rendering values (boolean, null, undefined).
 * Rich React elements (e.g. <span>Sân bay <Badge>Bắt buộc</Badge></span>) and strings remain supported.
 */
export type ValidLabelNode = Exclude<React.ReactNode, boolean | null | undefined>;
export type ComboboxAccessibleNameProps = {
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
export interface ComboboxBaseProps {
    /** Static or dynamic list of selectable options */
    options: readonly ComboboxOption[];
    /** Controlled single-selection value (string identifier) */
    value?: string;
    /** Uncontrolled initial single-selection value */
    defaultValue?: string;
    /** Callback fired when committed selection changes */
    onValueChange?: (value: string | undefined) => void;
    /** Design System size tier ('sm' | 'md' | 'lg'). Default: 'md' */
    size?: ComboboxSize;
    /** Placeholder text for editable input when query/selection is empty */
    placeholder?: string;
    /** Form submission control name for serialized hidden input */
    name?: string;
    /** Whether the combobox is disabled */
    disabled?: boolean;
    /** Whether a valid selection is required */
    required?: boolean;
    /**
     * Localized message used for HTML Constraint Validation when required and uncommitted.
     * Default: 'Please select an option.'
     */
    requiredMessage?: string;
    /** Explicit invalid flag */
    invalid?: boolean;
    /** Helper hint message displayed below control */
    helperText?: React.ReactNode;
    /** Error validation message displayed below control */
    errorMessage?: React.ReactNode;
    /** Custom text to display when filtering returns no matching options. Default: 'Không tìm thấy kết quả' */
    emptyText?: React.ReactNode;
    /** Consumer-provided aria-describedby for merging with helper/error IDs */
    'aria-describedby'?: string;
    /** Optional class name for the outer field root container */
    className?: string;
    /** Optional class name applied directly to the editable <input> control */
    controlClassName?: string;
    /** Optional class name applied to the popup listbox container */
    popupClassName?: string;
    /** Stable DOM ID override for the input */
    id?: string;
    /** Explicitly rejected: Comboboxes are editable filters */
    readOnly?: never;
    /** Explicitly rejected: Phase 02F is single-select only */
    multiple?: never;
    /** Explicitly rejected: native onChange is not selection API */
    onChange?: never;
}
export type ComboboxProps = ComboboxBaseProps & ComboboxAccessibleNameProps;
//# sourceMappingURL=Combobox.types.d.ts.map