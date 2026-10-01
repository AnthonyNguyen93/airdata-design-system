'use client';

import * as React from 'react';

export interface MenuItemRegistration {
  id: string;
  ref: React.RefObject<HTMLButtonElement | null>;
  disabled: boolean;
}

export interface MenuContextValue {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  toggleOpen: () => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  contentId: string;
  focusedIndex: number;
  setFocusedIndex: React.Dispatch<React.SetStateAction<number>>;
  items: MenuItemRegistration[];
  registerItem: (item: MenuItemRegistration) => void;
  unregisterItem: (id: string) => void;
  close: () => void;
  closeAndRestoreFocus: () => void;
}

export const MenuContext = React.createContext<MenuContextValue | null>(null);

export function useMenuContext(): MenuContextValue {
  const context = React.useContext(MenuContext);
  if (!context) {
    throw new Error('Menu compound components must be used within a <Menu> parent.');
  }
  return context;
}