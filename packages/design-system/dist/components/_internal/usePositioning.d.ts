import * as React from 'react';
export type OverlaySide = 'top' | 'right' | 'bottom' | 'left';
export type OverlayAlign = 'start' | 'center' | 'end';
export interface UsePositioningOptions {
    triggerRef: React.RefObject<HTMLElement | null>;
    contentRef: React.RefObject<HTMLElement | null>;
    side?: OverlaySide;
    align?: OverlayAlign;
    offset?: number;
    viewportPadding?: number;
    enabled?: boolean;
}
export interface PositionState {
    x: number;
    y: number;
    actualSide: OverlaySide;
    actualAlign: OverlayAlign;
}
export declare function usePositioning({ triggerRef, contentRef, side, align, offset, viewportPadding, enabled, }: UsePositioningOptions): PositionState;
//# sourceMappingURL=usePositioning.d.ts.map