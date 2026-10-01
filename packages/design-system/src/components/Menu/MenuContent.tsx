'use client';

import * as React from 'react';
import clsx from 'clsx';
import { MenuContentProps } from './Menu.types';
import { useMenuContext } from './MenuContext';
import { Portal } from '../_internal/Portal';
import { usePositioning } from '../_internal/usePositioning';
import { useOutsidePointer } from '../_internal/useOutsidePointer';
import { useEscapeKey } from '../_internal/useEscapeKey';
import { mergeRefs } from '../_internal/Slot';

export const MenuContent = React.forwardRef<HTMLDivElement, MenuContentProps>(
  function MenuContent(
    {
      side = 'bottom',
      align = 'start',
      offset = 4,
      children,
      className,
      style,
      ...restProps
    },
    forwardedRef
  ) {
    const {
      isOpen,
      triggerRef,
      contentRef,
      contentId,
      items,
      focusedIndex,
      setFocusedIndex,
      close,
      closeAndRestoreFocus,
    } = useMenuContext();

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

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (!isOpen || items.length === 0) return;

      const enabledIndices = items
        .map((item, idx) => (!item.disabled ? idx : -1))
        .filter(idx => idx !== -1);

      if (enabledIndices.length === 0) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        const currentPos = enabledIndices.indexOf(focusedIndex);
        const nextPos = (currentPos + 1) % enabledIndices.length;
        setFocusedIndex(enabledIndices[nextPos]);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        const currentPos = enabledIndices.indexOf(focusedIndex);
        const prevPos = (currentPos - 1 + enabledIndices.length) % enabledIndices.length;
        setFocusedIndex(enabledIndices[prevPos]);
      } else if (event.key === 'Home') {
        event.preventDefault();
        setFocusedIndex(enabledIndices[0]);
      } else if (event.key === 'End') {
        event.preventDefault();
        setFocusedIndex(enabledIndices[enabledIndices.length - 1]);
      } else if (event.key === 'Tab') {
        closeAndRestoreFocus();
      }
    };

    if (!isOpen) return null;

    const mergedRef = mergeRefs(forwardedRef, contentRef);

    return (
      <Portal>
        <div
          ref={mergedRef}
          id={contentId}
          role="menu"
          tabIndex={-1}
          onKeyDown={handleKeyDown}
          className={clsx(
            'ds-menu-content',
            `ds-menu-content--${position.actualSide}`,
            `ds-menu-content--align-${position.actualAlign}`,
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