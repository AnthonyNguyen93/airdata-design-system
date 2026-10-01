import * as React from 'react';
export interface PopoverContextValue {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    toggleOpen: () => void;
    close: () => void;
    closeAndRestoreFocus: () => void;
    triggerRef: React.RefObject<HTMLElement | null>;
    contentRef: React.RefObject<HTMLDivElement | null>;
    contentId: string;
}
export declare const PopoverContext: React.Context<PopoverContextValue | null>;
export declare function usePopoverContext(): PopoverContextValue;
//# sourceMappingURL=PopoverContext.d.ts.map