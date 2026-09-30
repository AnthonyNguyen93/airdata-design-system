'use client';

import * as React from 'react';

export function useBodyScrollLock(enabled: boolean) {
  React.useEffect(() => {
    if (!enabled || typeof document === 'undefined') return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [enabled]);
}