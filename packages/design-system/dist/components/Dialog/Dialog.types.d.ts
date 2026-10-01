import * as React from 'react';
export interface DialogProps {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    children: React.ReactNode;
}
export interface DialogTriggerProps extends React.HTMLAttributes<HTMLElement> {
    asChild?: boolean;
    children: React.ReactNode;
}
/**
 * DialogContent properties.
 * Requires an accessible name via <DialogTitle>, aria-label, or aria-labelledby.
 * Automatically links aria-labelledby when <DialogTitle> is present and aria-describedby when <DialogDescription> is present,
 * preventing dangling ARIA references when omitted.
 */
export interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
    closeOnOutsideClick?: boolean;
    closeOnEscape?: boolean;
    initialFocusRef?: React.RefObject<HTMLElement | null>;
    children: React.ReactNode;
}
export interface DialogHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
}
export interface DialogTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
    children: React.ReactNode;
}
export interface DialogDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
    children: React.ReactNode;
}
export interface DialogFooterProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
}
export interface DialogCloseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    asChild?: boolean;
    children?: React.ReactNode;
}
//# sourceMappingURL=Dialog.types.d.ts.map