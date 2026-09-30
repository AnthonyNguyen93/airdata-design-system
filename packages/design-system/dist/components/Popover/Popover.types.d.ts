import * as React from 'react';
import { OverlaySide, OverlayAlign } from '../_internal/usePositioning';
export interface PopoverProps {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    children: React.ReactNode;
}
export interface PopoverTriggerProps extends React.HTMLAttributes<HTMLElement> {
    asChild?: boolean;
    children: React.ReactNode;
}
export interface PopoverContentProps extends React.HTMLAttributes<HTMLDivElement> {
    side?: OverlaySide;
    align?: OverlayAlign;
    offset?: number;
    children: React.ReactNode;
    autoFocus?: boolean;
}
//# sourceMappingURL=Popover.types.d.ts.map