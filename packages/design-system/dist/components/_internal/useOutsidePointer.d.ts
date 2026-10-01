import * as React from 'react';
export interface UseOutsidePointerOptions {
    enabled: boolean;
    refs: Array<React.RefObject<HTMLElement | null> | HTMLElement | null>;
    onOutsidePointer: (event: MouseEvent | TouchEvent) => void;
}
export declare function useOutsidePointer({ enabled, refs, onOutsidePointer, }: UseOutsidePointerOptions): void;
//# sourceMappingURL=useOutsidePointer.d.ts.map