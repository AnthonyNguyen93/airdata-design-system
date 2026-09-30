import * as React from 'react';
import { OverlaySide, OverlayAlign } from '../_internal/usePositioning';
export interface MenuProps {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    children: React.ReactNode;
}
export interface MenuTriggerProps extends React.HTMLAttributes<HTMLElement> {
    asChild?: boolean;
    children: React.ReactNode;
}
export interface MenuContentProps extends React.HTMLAttributes<HTMLDivElement> {
    side?: OverlaySide;
    align?: OverlayAlign;
    offset?: number;
    children: React.ReactNode;
}
export interface MenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    disabled?: boolean;
    destructive?: boolean;
    icon?: React.ReactNode;
    shortcut?: React.ReactNode;
    onSelect?: () => void;
    children?: React.ReactNode;
}
export interface MenuSeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
}
export interface MenuLabelProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
}
//# sourceMappingURL=Menu.types.d.ts.map