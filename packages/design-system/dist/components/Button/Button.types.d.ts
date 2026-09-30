import * as React from 'react';
export type ButtonVariant = 'primary' | 'secondary' | 'subtle' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /**
     * Visual hierarchy variant.
     * - `primary`: High-emphasis brand action (1 per key view)
     * - `secondary`: Standard neutral bordered action (default)
     * - `subtle`: Low-emphasis tinted action with transparent resting border
     * - `ghost`: Flat transparent action for toolbars and inline table rows
     * - `danger`: High-risk / irreversible destructive action
     * @default 'secondary'
     */
    variant?: ButtonVariant;
    /**
     * Component sizing tier.
     * - `sm`: 32px height, dense enterprise interfaces
     * - `md`: 40px height, standard desktop baseline (default)
     * - `lg`: 48px height, prominent touch-friendly target
     * @default 'md'
     */
    size?: ButtonSize;
    /**
     * Leading icon slot rendered before the label.
     */
    leadingIcon?: React.ReactNode;
    /**
     * Trailing icon slot rendered after the label.
     */
    trailingIcon?: React.ReactNode;
    /**
     * Whether the button is in an asynchronous loading state.
     * When true, interaction is suppressed, dimensions are preserved,
     * an inline spinner is presented, and `aria-busy="true"` is set.
     * @default false
     */
    loading?: boolean;
    /**
     * Whether the button should stretch to 100% of its container width.
     * @default false
     */
    fullWidth?: boolean;
}
//# sourceMappingURL=Button.types.d.ts.map