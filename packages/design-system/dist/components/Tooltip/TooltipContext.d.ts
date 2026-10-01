import * as React from 'react';
export interface TooltipContextValue {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    triggerRef: React.RefObject<HTMLElement | null>;
    contentRef: React.RefObject<HTMLDivElement | null>;
    contentId: string;
    delay: number;
    disabled: boolean;
    openWithDelay: () => void;
    closeImmediately: () => void;
}
export declare const TooltipContext: React.Context<TooltipContextValue | null>;
export declare function useTooltipContext(): TooltipContextValue;
//# sourceMappingURL=TooltipContext.d.ts.map