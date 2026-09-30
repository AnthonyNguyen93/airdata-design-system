'use client';

import * as React from 'react';

export function useEscapeKey(
  enabled: boolean,
  onEscape: (event: KeyboardEvent) => void
) {
  const savedHandler = React.useRef(onEscape);
  React.useEffect(() => {
    savedHandler.current = onEscape;
  }, [onEscape]);

  React.useEffect(() => {
    if (!enabled || typeof document === 'undefined') return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        savedHandler.current(event);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled]);
}