import * as React from 'react';
import { OverlaySide, OverlayAlign } from '../_internal/usePositioning';
export interface TooltipProps {
    delay?: number;
    disabled?: boolean;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    children: React.ReactNode;
}
export interface TooltipTriggerProps extends React.HTMLAttributes<HTMLElement> {
    asChild?: boolean;
    children: React.ReactNode;
}
export interface TooltipContentProps extends React.HTMLAttributes<HTMLDivElement> {
    side?: OverlaySide;
    align?: OverlayAlign;
    offset?: number;
    children: React.ReactNode;
}
//# sourceMappingURL=Tooltip.types.d.ts.map