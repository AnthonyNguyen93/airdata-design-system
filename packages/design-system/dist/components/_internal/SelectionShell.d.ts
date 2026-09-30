import * as React from 'react';
import './SelectionShell.css';
export interface SelectionShellProps {
    /** Size tier matching control ('sm' | 'md' | 'lg') */
    size?: 'sm' | 'md' | 'lg';
    /** Visible label text or element */
    label?: React.ReactNode;
    /** Stable DOM ID of the native form control */
    controlId: string;
    /** Helper hint message displayed below label */
    helperText?: React.ReactNode;
    /** Error message displayed when invalid */
    errorMessage?: React.ReactNode;
    /** Whether the field is in an invalid/error state */
    isInvalid?: boolean;
    /** Whether the control is required */
    required?: boolean;
    /** Whether the control is disabled */
    disabled?: boolean;
    /** Optional class name for the root selection container */
    className?: string;
    /** Interactive control slot (native input + indicator) */
    children: React.ReactNode;
}
/**
 * Airdata Design System — Internal Shared Selection Shell
 *
 * Private, unexported internal support infrastructure for Checkbox, Radio, and Switch layout composition.
 * Not a public Selection component; do NOT expose or export a public Selection API.
 * Renders the visible <label>, associated required marker, control container,
 * and helper/error feedback messages with stable ID associations.
 */
export declare function SelectionShell({ size, label, controlId, helperText, errorMessage, isInvalid, required, disabled, className, children, }: SelectionShellProps): React.JSX.Element;
//# sourceMappingURL=SelectionShell.d.ts.map