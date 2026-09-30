'use client';

import * as React from 'react';
import clsx from 'clsx';
import { TabsListProps } from './Tabs.types';
import { useTabsContext } from './TabsContext';

export const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(function TabsList(
  { children, 'aria-label': ariaLabel, className, onKeyDown, ...rest },
  forwardedRef
) {
  const { orientation, activationMode, setValue, setFocusedValue, size } = useTabsContext();
  const internalRef = React.useRef<HTMLDivElement | null>(null);

  const handleRef = (node: HTMLDivElement | null) => {
    internalRef.current = node;
    if (typeof forwardedRef === 'function') {
      forwardedRef(node);
    } else if (forwardedRef) {
      (forwardedRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const list = internalRef.current;
    if (!list) return;

    const tabs = Array.from(
      list.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])')
    );
    if (tabs.length === 0) return;

    const activeElement = document.activeElement as HTMLButtonElement | null;
    const currentIndex = tabs.findIndex((tab) => tab === activeElement);

    let nextIndex = -1;

    if (orientation === 'horizontal') {
      if (event.key === 'ArrowRight') {
        nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = currentIndex === -1 ? tabs.length - 1 : (currentIndex - 1 + tabs.length) % tabs.length;
      }
    } else {
      if (event.key === 'ArrowDown') {
        nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % tabs.length;
      } else if (event.key === 'ArrowUp') {
        nextIndex = currentIndex === -1 ? tabs.length - 1 : (currentIndex - 1 + tabs.length) % tabs.length;
      }
    }

    if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex >= 0) {
      event.preventDefault();
      const targetTab = tabs[nextIndex];
      const targetValue = targetTab.getAttribute('data-value');
      if (!targetValue) return;

      targetTab.focus();
      setFocusedValue(targetValue);

      if (activationMode === 'automatic') {
        setValue(targetValue);
      }
    }
  };

  return (
    <div
      ref={handleRef}
      role="tablist"
      aria-label={ariaLabel}
      aria-orientation={orientation}
      className={clsx(
        'ds-tabs__list',
        `ds-tabs__list--${orientation}`,
        `ds-tabs__list--${size}`,
        className
      )}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {children}
    </div>
  );
});

TabsList.displayName = 'TabsList';
