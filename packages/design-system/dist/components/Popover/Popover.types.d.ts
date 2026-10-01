import * as React from 'react';
import { OverlaySide, OverlayAlign } from '../_internal/usePositioning';
export interface PopoverProps {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    children: React.ReactNode;
}
/**
 * PopoverTrigger properties.
 * Exposes aria-expanded and aria-controls without automatically imposing dialog semantics.
 */
export interface PopoverTriggerProps extends React.HTMLAttributes<HTMLElement> {
    asChild?: boolean;
    children: React.ReactNode;
}
/**
 * PopoverContent properties.
 * Renders as a generic floating container by default.
 * When role="dialog" is supplied by the consumer, aria-label or aria-labelledby is required.
 */
export interface PopoverContentProps extends React.HTMLAttributes<HTMLDivElement> {
    side?: OverlaySide;
    align?: OverlayAlign;
    offset?: number;
    children: React.ReactNode;
    autoFocus?: boolean;
}
//# sourceMappingURL=Popover.types.d.ts.map