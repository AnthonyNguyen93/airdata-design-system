'use client';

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

export const TooltipContext = React.createContext<TooltipContextValue | null>(null);

export function useTooltipContext(): TooltipContextValue {
  const context = React.useContext(TooltipContext);
  if (!context) {
    throw new Error('Tooltip compound components must be used within a <Tooltip> parent.');
  }
  return context;
}