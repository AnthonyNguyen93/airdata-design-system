'use client';

import * as React from 'react';
import { MenuProps } from './Menu.types';
import { MenuContext, MenuItemRegistration } from './MenuContext';

export function Menu({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: MenuProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const triggerRef = React.useRef<HTMLElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const contentId = React.useId();

  const [items, setItems] = React.useState<MenuItemRegistration[]>([]);
  const [focusedIndex, setFocusedIndex] = React.useState<number>(-1);

  const setIsOpen = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
      if (!nextOpen) {
        setFocusedIndex(-1);
      }
    },
    [isControlled, onOpenChange]
  );

  const toggleOpen = React.useCallback(() => {
    setIsOpen(!isOpen);
  }, [isOpen, setIsOpen]);

  const close = React.useCallback(() => {
    setIsOpen(false);
  }, [setIsOpen]);

  const closeAndRestoreFocus = React.useCallback(() => {
    setIsOpen(false);
    triggerRef.current?.focus();
  }, [setIsOpen]);

  const registerItem = React.useCallback((item: MenuItemRegistration) => {
    setItems(prev => {
      const idx = prev.findIndex(i => i.id === item.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = item;
        return copy;
      }
      return [...prev, item];
    });
  }, []);

  const unregisterItem = React.useCallback((id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  }, []);

  // When menu opens, automatically focus the first enabled item
  React.useEffect(() => {
    if (isOpen && items.length > 0 && focusedIndex === -1) {
      const firstEnabled = items.findIndex(i => !i.disabled);
      if (firstEnabled >= 0) {
        setFocusedIndex(firstEnabled);
      }
    }
  }, [isOpen, items, focusedIndex]);

  // Sync actual DOM focus to focused item
  React.useEffect(() => {
    if (isOpen && focusedIndex >= 0 && items[focusedIndex]?.ref.current) {
      items[focusedIndex].ref.current?.focus();
    }
  }, [isOpen, focusedIndex, items]);

  const contextValue = React.useMemo(
    () => ({
      isOpen,
      setIsOpen,
      toggleOpen,
      triggerRef,
      contentRef,
      contentId,
      focusedIndex,
      setFocusedIndex,
      items,
      registerItem,
      unregisterItem,
      close,
      closeAndRestoreFocus,
    }),
    [
      isOpen,
      setIsOpen,
      toggleOpen,
      contentId,
      focusedIndex,
      items,
      registerItem,
      unregisterItem,
      close,
      closeAndRestoreFocus,
    ]
  );

  return (
    <MenuContext.Provider value={contextValue}>
      {children}
    </MenuContext.Provider>
  );
}