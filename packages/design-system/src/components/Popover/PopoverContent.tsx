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

const FOCUSABLE_SELECTOR =
  'a[href], area[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, object, embed, [tabindex]:not([tabindex="-1"]), [contenteditable]';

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
    const { isOpen, close, closeAndRestoreFocus, triggerRef, contentRef, contentId } = usePopoverContext();

    useOutsidePointer({
      enabled: isOpen,
      refs: [triggerRef, contentRef],
      onOutsidePointer: () => {
        close();
      },
    });

    useEscapeKey(isOpen, () => {
      closeAndRestoreFocus();
    });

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
        const focusable = contentRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
        const firstInteractive = Array.from(focusable).find(
          el => el.offsetParent !== null || el === document.activeElement
        );
        if (firstInteractive) {
          firstInteractive.focus();
        } else {
          contentRef.current.focus();
        }
      }
    }, [isOpen, autoFocus, contentRef]);

    if (process.env.NODE_ENV !== 'production') {
      if (restProps.role === 'dialog') {
        const hasName = Boolean(restProps['aria-label'] || restProps['aria-labelledby']);
        if (!hasName) {
          console.warn(
            'Airdata Popover: When role="dialog" is explicitly supplied to PopoverContent, an accessible name must be provided via aria-label or aria-labelledby.'
          );
        }
      }
    }

    if (!isOpen) return null;

    const mergedRef = mergeRefs(forwardedRef, contentRef);

    return (
      <Portal>
        <div
          ref={mergedRef}
          id={contentId}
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