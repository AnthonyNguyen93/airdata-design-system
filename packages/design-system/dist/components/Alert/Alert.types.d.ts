import * as React from 'react';
export type AlertVariant = 'info' | 'success' | 'warning' | 'error';
export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /**
     * Semantic intent of the alert message.
     * Controls visual theme and accessibility role (error -> role="alert", others -> role="status").
     * @default 'info'
     */
    variant?: AlertVariant;
    /**
     * Optional primary heading/title for the alert.
     */
    title?: React.ReactNode;
    /**
     * Primary body content/message of the alert.
     */
    children?: React.ReactNode;
    /**
     * Optional custom leading status icon.
     * If omitted, an accessible default icon corresponding to `variant` is rendered.
     * Pass `null` to explicitly suppress the icon.
     */
    icon?: React.ReactNode | null;
    /**
     * Optional action button or interactive element displayed alongside or below message.
     */
    action?: React.ReactNode;
    /**
     * Whether to render an accessible close/dismiss button.
     * @default false
     */
    dismissible?: boolean;
    /**
     * Callback invoked when the user activates the dismiss button.
     */
    onDismiss?: () => void;
    /**
     * Optional custom CSS class name.
     */
    className?: string;
}
//# sourceMappingURL=Alert.types.d.ts.map