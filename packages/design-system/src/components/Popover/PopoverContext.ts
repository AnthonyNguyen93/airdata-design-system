'use client';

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

export const PopoverContext = React.createContext<PopoverContextValue | null>(null);

export function usePopoverContext(): PopoverContextValue {
  const context = React.useContext(PopoverContext);
  if (!context) {
    throw new Error('Popover compound components must be used within a <Popover> parent.');
  }
  return context;
}