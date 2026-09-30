import * as React from 'react';
import './FieldShell.css';
export interface FieldShellProps {
    /** Size tier matching control ('sm' | 'md' | 'lg') */
    size?: 'sm' | 'md' | 'lg';
    /** Visible label text or element */
    label?: React.ReactNode;
    /** Stable DOM ID of the native form control */
    controlId: string;
    /** Helper hint message displayed below control */
    helperText?: React.ReactNode;
    /** Error message displayed when field is invalid */
    errorMessage?: React.ReactNode;
    /** Whether the field is in an invalid/error state */
    isInvalid?: boolean;
    /** Whether the control is required */
    required?: boolean;
    /** Whether the control is disabled */
    disabled?: boolean;
    /** Whether the control is read-only */
    readOnly?: boolean;
    /** Optional class name for the field root container */
    className?: string;
    /** Control element (native <input> or <textarea>) */
    children: React.ReactNode;
}
/**
 * Airdata Design System — Internal Shared Field Shell
 *
 * Private, unexported internal support infrastructure for field layout composition.
 * Not a public Field component; do NOT expose or export a public Field API.
 * Renders the visible <label>, associated required marker, control container,
 * and helper/error feedback messages with stable ID associations.
 */
export declare function FieldShell({ size, label, controlId, helperText, errorMessage, isInvalid, required, disabled, readOnly, className, children, }: FieldShellProps): React.JSX.Element;
//# sourceMappingURL=FieldShell.d.ts.map