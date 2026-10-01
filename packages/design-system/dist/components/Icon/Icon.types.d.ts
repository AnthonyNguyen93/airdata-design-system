import * as React from 'react';
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type IconTone = 'default' | 'muted' | 'brand' | 'success' | 'warning' | 'error' | 'info';
export interface IconProps extends React.SVGAttributes<SVGSVGElement> {
    /**
     * Controlled display size of the icon.
     * - xs: 12px (space.12)
     * - sm: 16px (space.16)
     * - md: 20px (space.20, default)
     * - lg: 24px (space.24)
     * - xl: 32px (space.32)
     * @default 'md'
     */
    size?: IconSize;
    /**
     * Semantic tone color mapped through theme and status tokens.
     * @default 'default'
     */
    tone?: IconTone;
    /**
     * Enables the controlled Airdata brand accent layer for signature aviation icons.
     * Has no visual effect on mono utility icons.
     * @default false
     */
    accent?: boolean;
    /**
     * Indicates whether the icon is purely decorative.
     * When true, applies `aria-hidden="true"` and `focusable="false"`.
     * When false, an accessible name must be provided via `title` or `aria-label`.
     * @default true
     */
    decorative?: boolean;
    /**
     * Accessible tooltip / title for standalone non-decorative icons.
     * Automatically wires `<title>` and `aria-labelledby`.
     */
    title?: string;
    /**
     * Accessible text alternative for standalone non-decorative icons.
     */
    'aria-label'?: string;
    /**
     * Additional custom CSS classes.
     */
    className?: string;
}
export interface GenericIconProps extends IconProps {
    /**
     * The icon component to render.
     */
    icon: React.ComponentType<IconProps> | React.ForwardRefExoticComponent<IconProps & React.RefAttributes<SVGSVGElement>>;
}
//# sourceMappingURL=Icon.types.d.ts.map