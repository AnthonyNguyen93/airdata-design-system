import * as React from 'react';
export interface DialogContextValue {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    toggleOpen: () => void;
    triggerRef: React.RefObject<HTMLElement | null>;
    contentRef: React.RefObject<HTMLDivElement | null>;
    titleId: string;
    descriptionId: string;
    hasTitle: boolean;
    setHasTitle: (has: boolean) => void;
    hasDescription: boolean;
    setHasDescription: (has: boolean) => void;
}
export declare const DialogContext: React.Context<DialogContextValue | null>;
export declare function useDialogContext(): DialogContextValue;
//# sourceMappingURL=DialogContext.d.ts.map