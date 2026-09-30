'use client';

import * as React from 'react';

export interface UseOutsidePointerOptions {
  enabled: boolean;
  refs: Array<React.RefObject<HTMLElement | null> | HTMLElement | null>;
  onOutsidePointer: (event: MouseEvent | TouchEvent) => void;
}

export function useOutsidePointer({
  enabled,
  refs,
  onOutsidePointer,
}: UseOutsidePointerOptions) {
  const savedHandler = React.useRef(onOutsidePointer);
  React.useEffect(() => {
    savedHandler.current = onOutsidePointer;
  }, [onOutsidePointer]);

  React.useEffect(() => {
    if (!enabled || typeof document === 'undefined') return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target as Node | null;
      if (!target) return;

      const isInside = refs.some(ref => {
        if (!ref) return false;
        const el = 'current' in ref ? ref.current : ref;
        return el ? el.contains(target) : false;
      });

      if (!isInside) {
        savedHandler.current(event);
      }
    }

    document.addEventListener('mousedown', handlePointerDown, true);
    document.addEventListener('touchstart', handlePointerDown, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown, true);
      document.removeEventListener('touchstart', handlePointerDown, true);
    };
  }, [enabled, refs]);
}