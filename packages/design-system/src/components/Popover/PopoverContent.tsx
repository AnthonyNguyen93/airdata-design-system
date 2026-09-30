'use client';

import * as React from 'react';
import clsx from 'clsx';
import { PopoverContentProps } from './Popover.types';
import { usePopoverContext } from './PopoverContext';
import { Portal } from '../_internal/Portal';
import { usePositioning } from '../_internal/usePositioning';
import { useOutsidePointer } from '../_internal/useOutsidePointer';
import { useEscapeKey } from '../_internal/useEscapeKey';
import { mergeRefs } from '../_internal/Slot';

export const PopoverContent = React.forwardRef<HTMLDivElement, PopoverContentProps>(
  function PopoverContent(
    {
      side = 'bottom',
      align = 'center',
      offset = 8,
      children,
      className,
      style,
      autoFocus = false,
      tabIndex = -1,
      ...restProps
    },
    forwardedRef
  ) {
    const { isOpen, setIsOpen, triggerRef, contentRef, contentId } = usePopoverContext();

    const handleClose = React.useCallback(() => {
      setIsOpen(false);
      triggerRef.current?.focus();
    }, [setIsOpen, triggerRef]);

    useOutsidePointer({
      enabled: isOpen,
      refs: [triggerRef, contentRef],
      onOutsidePointer: handleClose,
    });

    useEscapeKey(isOpen, handleClose);

    const position = usePositioning({
      triggerRef,
      contentRef,
      side,
      align,
      offset,
      enabled: isOpen,
    });

    React.useEffect(() => {
      if (isOpen && autoFocus && contentRef.current) {
        const firstFocusable = contentRef.current.querySelector<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (firstFocusable) {
          firstFocusable.focus();
        } else {
          contentRef.current.focus();
        }
      }
    }, [isOpen, autoFocus, contentRef]);

    if (!isOpen) return null;

    const mergedRef = mergeRefs(forwardedRef, contentRef);

    return (
      <Portal>
        <div
          ref={mergedRef}
          id={contentId}
          role="dialog"
          aria-modal="false"
          tabIndex={tabIndex}
          className={clsx(
            'ds-popover-content',
            `ds-popover-content--${position.actualSide}`,
            `ds-popover-content--align-${position.actualAlign}`,
            className
          )}
          style={{
            position: 'fixed',
            top: `${position.y}px`,
            left: `${position.x}px`,
            ...style,
          }}
          {...restProps}
        >
          {children}
        </div>
      </Portal>
    );
  }
);