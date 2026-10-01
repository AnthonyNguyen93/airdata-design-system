import * as React from 'react';
import { IconProps } from './Icon.types';
import './Icon.css';
/**
 * Higher-order factory function to create typed, accessible Airdata SVG Icon components.
 * Enforces canonical 24×24 viewBox, stroke-linecap="round", stroke-linejoin="round",
 * stroke="currentColor", fill="none", and WCAG accessibility contracts.
 */
export interface CreateIconOptions {
    /**
     * Indicates whether this icon belongs to the proprietary Airdata Signature Aviation family.
     * Only signature icons are permitted to activate the brand accent layer (`theme.brand.primary`).
     * Mono utility icons and Status feedback icons strictly ignore `accent={true}`.
     * @default false
     */
    isSignature?: boolean;
}
export declare function createIcon(displayName: string, renderPaths: (props: {
    accent?: boolean;
}) => React.ReactNode, options?: CreateIconOptions): React.ForwardRefExoticComponent<IconProps & React.RefAttributes<SVGSVGElement>>;
//# sourceMappingURL=createIcon.d.ts.map