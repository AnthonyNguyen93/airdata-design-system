import * as React from 'react';
export interface UseFocusTrapOptions {
    enabled: boolean;
    containerRef: React.RefObject<HTMLElement | null>;
    initialFocusRef?: React.RefObject<HTMLElement | null>;
    returnFocusRef?: React.RefObject<HTMLElement | null>;
}
export declare function useFocusTrap({ enabled, containerRef, initialFocusRef, returnFocusRef, }: UseFocusTrapOptions): void;
//# sourceMappingURL=useFocusTrap.d.ts.map