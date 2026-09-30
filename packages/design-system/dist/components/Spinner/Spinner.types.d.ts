import * as React from 'react';
export type SpinnerSize = 'sm' | 'md' | 'lg';
export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
    /**
     * Diameter and stroke weight of the spinner indicator.
     * @default 'md'
     */
    size?: SpinnerSize;
    /**
     * Accessible loading label text.
     * When provided, the spinner exposes an accessible live region (role="status").
     * When omitted, the spinner is marked decorative (aria-hidden="true") to prevent duplicate screen reader announcements.
     */
    label?: string;
    /**
     * Optional custom CSS class name.
     */
    className?: string;
}
//# sourceMappingURL=Spinner.types.d.ts.map