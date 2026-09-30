'use client';

import * as React from 'react';
import clsx from 'clsx';
import { MenuItemProps } from './Menu.types';
import { useMenuContext } from './MenuContext';
import { mergeRefs } from '../_internal/Slot';

export const MenuItem = React.forwardRef<HTMLButtonElement, MenuItemProps>(
  function MenuItem(
    {
      disabled = false,
      destructive = false,
      icon,
      shortcut,
      onSelect,
      children,
      className,
      onClick,
      onKeyDown,
      onMouseEnter,
      ...restProps
    },
    forwardedRef
  ) {
    const {
      registerItem,
      unregisterItem,
      items,
      focusedIndex,
      setFocusedIndex,
      closeAndRestoreFocus,
    } = useMenuContext();

    const id = React.useId();
    const itemRef = React.useRef<HTMLButtonElement | null>(null);

    React.useEffect(() => {
      registerItem({ id, ref: itemRef, disabled });
      return () => unregisterItem(id);
    }, [id, disabled, registerItem, unregisterItem]);

    const itemIndex = items.findIndex(i => i.id === id);
    const isFocused = focusedIndex === itemIndex;

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled) return;
      onClick?.(event);
      onSelect?.();
      closeAndRestoreFocus();
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (disabled) return;
      onKeyDown?.(event);
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onSelect?.();
        closeAndRestoreFocus();
      }
    };

    const handleMouseEnter = (event: React.MouseEvent<HTMLButtonElement>) => {
      onMouseEnter?.(event);
      if (!disabled && itemIndex >= 0) {
        setFocusedIndex(itemIndex);
      }
    };

    const mergedRef = mergeRefs(forwardedRef, itemRef);

    return (
      <button
        ref={mergedRef}
        type="button"
        role="menuitem"
        disabled={disabled}
        aria-disabled={disabled}
        tabIndex={isFocused ? 0 : -1}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onMouseEnter={handleMouseEnter}
        className={clsx(
          'ds-menu-item',
          destructive && 'ds-menu-item--destructive',
          isFocused && 'ds-menu-item--focused',
          className
        )}
        {...restProps}
      >
        {icon && <span className="ds-menu-item__icon" aria-hidden="true">{icon}</span>}
        <span className="ds-menu-item__label">{children}</span>
        {shortcut && <span className="ds-menu-item__shortcut" aria-hidden="true">{shortcut}</span>}
      </button>
    );
  }
);