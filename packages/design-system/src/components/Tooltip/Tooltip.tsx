'use client';

import * as React from 'react';
import { TooltipProps } from './Tooltip.types';
import { TooltipContext } from './TooltipContext';

export function Tooltip({
  delay = 300,
  disabled = false,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: TooltipProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const isOpen = disabled ? false : (isControlled ? controlledOpen : uncontrolledOpen);

  const triggerRef = React.useRef<HTMLElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const contentId = React.useId();
  const delayTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const setIsOpen = React.useCallback(
    (nextOpen: boolean) => {
      if (disabled && nextOpen) return;
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [disabled, isControlled, onOpenChange]
  );

  const openWithDelay = React.useCallback(() => {
    if (disabled) return;
    if (delayTimerRef.current) clearTimeout(delayTimerRef.current);
    if (delay <= 0) {
      setIsOpen(true);
    } else {
      delayTimerRef.current = setTimeout(() => {
        setIsOpen(true);
      }, delay);
    }
  }, [disabled, delay, setIsOpen]);

  const closeImmediately = React.useCallback(() => {
    if (delayTimerRef.current) {
      clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    setIsOpen(false);
  }, [setIsOpen]);

  React.useEffect(() => {
    return () => {
      if (delayTimerRef.current) {
        clearTimeout(delayTimerRef.current);
      }
    };
  }, []);

  const contextValue = React.useMemo(
    () => ({
      isOpen,
      setIsOpen,
      triggerRef,
      contentRef,
      contentId,
      delay,
      disabled,
      openWithDelay,
      closeImmediately,
    }),
    [isOpen, setIsOpen, contentId, delay, disabled, openWithDelay, closeImmediately]
  );

  return (
    <TooltipContext.Provider value={contextValue}>
      {children}
    </TooltipContext.Provider>
  );
}