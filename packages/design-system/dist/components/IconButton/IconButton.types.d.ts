import * as React from 'react';
import { ButtonVariant, ButtonSize } from '../Button/Button.types';
export type IconButtonVariant = ButtonVariant;
export type IconButtonSize = ButtonSize;
export interface IconButtonBaseProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
    /**
     * Visual hierarchy variant.
     * Default for icon-only action controls is typically 'ghost' for toolbar/utility contexts,
     * but all approved Button variants ('primary', 'secondary', 'subtle', 'ghost', 'danger') are supported.
     * @default 'ghost'
     */
    variant?: IconButtonVariant;
    /**
     * Component sizing tier:
     * - `sm`: 32×32px square
     * - `md`: 40×40px square (default)
     * - `lg`: 48×48px square
     * @default 'md'
     */
    size?: IconButtonSize;
    /**
     * The icon content to render inside the button.
     */
    icon: React.ReactNode;
    /**
     * Whether the button is in an asynchronous loading state.
     * @default false
     */
    loading?: boolean;
}
/**
 * Accessible name contract:
 * Every IconButton MUST expose an accessible name.
 * The consumer must supply either:
 * 1. `aria-label`: Explicit string name
 * 2. `aria-labelledby`: ID reference to an existing text element
 *
 * The icon remains decorative via aria-hidden wrapper.
 */
export type IconButtonProps = (IconButtonBaseProps & {
    'aria-label': string;
    'aria-labelledby'?: string;
}) | (IconButtonBaseProps & {
    'aria-labelledby': string;
    'aria-label'?: string;
});
//# sourceMappingURL=IconButton.types.d.ts.map