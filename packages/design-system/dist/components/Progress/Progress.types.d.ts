import * as React from 'react';
export type ProgressSize = 'sm' | 'md' | 'lg';
export type ProgressVariant = 'brand' | 'success' | 'warning' | 'error';
export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
    /**
     * Current completed numerical value.
     */
    value: number;
    /**
     * Maximum numerical value representing 100% completion.
     * @default 100
     */
    max?: number;
    /**
     * Optional descriptive label describing the progress context.
     */
    label?: React.ReactNode;
    /**
     * Whether to visibly display the calculated percentage value next to the label.
     * @default false
     */
    showValue?: boolean;
    /**
     * Vertical thickness of the progress bar track.
     * @default 'md'
     */
    size?: ProgressSize;
    /**
     * Semantic intent of the progress indicator.
     * @default 'brand'
     */
    variant?: ProgressVariant;
    /**
     * Optional custom CSS class name.
     */
    className?: string;
}
//# sourceMappingURL=Progress.types.d.ts.map