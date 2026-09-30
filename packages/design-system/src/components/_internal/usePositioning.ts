'use client';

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

export function usePositioning({
  triggerRef,
  contentRef,
  side = 'top',
  align = 'center',
  offset = 8,
  viewportPadding = 8,
  enabled = true,
}: UsePositioningOptions): PositionState {
  const [position, setPosition] = React.useState<PositionState>({
    x: 0,
    y: 0,
    actualSide: side,
    actualAlign: align,
  });

  const updatePosition = React.useCallback(() => {
    if (!enabled || !triggerRef.current || !contentRef.current || typeof window === 'undefined') {
      return;
    }

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const contentRect = contentRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let computedSide = side;
    let computedAlign = align;

    // Flip side if colliding with viewport edge
    if (side === 'top' && triggerRect.top - offset - contentRect.height < viewportPadding) {
      if (triggerRect.bottom + offset + contentRect.height <= vh - viewportPadding) {
        computedSide = 'bottom';
      }
    } else if (side === 'bottom' && triggerRect.bottom + offset + contentRect.height > vh - viewportPadding) {
      if (triggerRect.top - offset - contentRect.height >= viewportPadding) {
        computedSide = 'top';
      }
    } else if (side === 'left' && triggerRect.left - offset - contentRect.width < viewportPadding) {
      if (triggerRect.right + offset + contentRect.width <= vw - viewportPadding) {
        computedSide = 'right';
      }
    } else if (side === 'right' && triggerRect.right + offset + contentRect.width > vw - viewportPadding) {
      if (triggerRect.left - offset - contentRect.width >= viewportPadding) {
        computedSide = 'left';
      }
    }

    let x = 0;
    let y = 0;

    if (computedSide === 'top' || computedSide === 'bottom') {
      y = computedSide === 'top'
        ? triggerRect.top - contentRect.height - offset
        : triggerRect.bottom + offset;

      if (computedAlign === 'start') {
        x = triggerRect.left;
      } else if (computedAlign === 'end') {
        x = triggerRect.right - contentRect.width;
      } else {
        x = triggerRect.left + (triggerRect.width - contentRect.width) / 2;
      }

      // Clamp x inside viewport padding
      x = Math.max(viewportPadding, Math.min(x, vw - contentRect.width - viewportPadding));
    } else {
      x = computedSide === 'left'
        ? triggerRect.left - contentRect.width - offset
        : triggerRect.right + offset;

      if (computedAlign === 'start') {
        y = triggerRect.top;
      } else if (computedAlign === 'end') {
        y = triggerRect.bottom - contentRect.height;
      } else {
        y = triggerRect.top + (triggerRect.height - contentRect.height) / 2;
      }

      // Clamp y inside viewport padding
      y = Math.max(viewportPadding, Math.min(y, vh - contentRect.height - viewportPadding));
    }

    setPosition({
      x: Math.round(x),
      y: Math.round(y),
      actualSide: computedSide,
      actualAlign: computedAlign,
    });
  }, [triggerRef, contentRef, side, align, offset, viewportPadding, enabled]);

  const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;
  useIsomorphicLayoutEffect(() => {
    if (!enabled) return;
    updatePosition();

    // Secondary frame update to capture exact mounted layout dimensions
    const frame = requestAnimationFrame(updatePosition);

    window.addEventListener('resize', updatePosition, { passive: true });
    window.addEventListener('scroll', updatePosition, { passive: true, capture: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [enabled, updatePosition]);

  return position;
}