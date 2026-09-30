import * as React from 'react';
export type BadgeVariant = 'neutral' | 'brand' | 'success' | 'warning' | 'error' | 'info';
export type BadgeSize = 'sm' | 'md';
export type BadgeAppearance = 'subtle' | 'solid' | 'outline';
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    /**
     * Content displayed inside the badge.
     */
    children: React.ReactNode;
    /**
     * Semantic intent or color family of the badge.
     * @default 'neutral'
     */
    variant?: BadgeVariant;
    /**
     * Visual density and font size.
     * @default 'md'
     */
    size?: BadgeSize;
    /**
     * Visual treatment: subtle tinted, high-contrast solid, or bordered outline.
     * @default 'subtle'
     */
    appearance?: BadgeAppearance;
    /**
     * Optional decorative leading icon.
     */
    icon?: React.ReactNode;
    /**
     * Optional custom CSS class name.
     */
    className?: string;
}
//# sourceMappingURL=Badge.types.d.ts.map