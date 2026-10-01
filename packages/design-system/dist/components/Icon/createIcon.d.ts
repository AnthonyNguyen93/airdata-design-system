import * as React from 'react';
import { IconProps } from './Icon.types';
import './Icon.css';
/**
 * Higher-order factory function to create typed, accessible Airdata SVG Icon components.
 * Enforces canonical 24×24 viewBox, stroke-linecap="round", stroke-linejoin="round",
 * stroke="currentColor", fill="none", and WCAG accessibility contracts.
 */
export declare function createIcon(displayName: string, renderPaths: (props: {
    accent?: boolean;
}) => React.ReactNode): React.ForwardRefExoticComponent<IconProps & React.RefAttributes<SVGSVGElement>>;
//# sourceMappingURL=createIcon.d.ts.map