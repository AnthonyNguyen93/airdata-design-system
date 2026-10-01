'use client';

import * as React from 'react';
import clsx from 'clsx';
import { MenuTriggerProps } from './Menu.types';
import { useMenuContext } from './MenuContext';
import { mergeRefs, composeEventHandlers } from '../_internal/Slot';

export const MenuTrigger = React.forwardRef<HTMLElement, MenuTriggerProps>(
  function MenuTrigger({ asChild = false, children, className, ...restProps }, forwardedRef) {
    const { isOpen, toggleOpen, setIsOpen, triggerRef, contentId, items, setFocusedIndex } = useMenuContext();

    const mergedRef = mergeRefs(forwardedRef, triggerRef);

    const handleClick = composeEventHandlers(
      (restProps as Record<string, unknown>).onClick as ((event: React.MouseEvent) => void) | undefined,
      () => {
        toggleOpen();
      }
    );

    const handleKeyDown = composeEventHandlers(
      (restProps as Record<string, unknown>).onKeyDown as ((event: React.KeyboardEvent) => void) | undefined,
      (event: React.KeyboardEvent) => {
        if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          setIsOpen(true);
          const firstEnabled = items.findIndex(i => !i.disabled);
          if (firstEnabled >= 0) {
            setFocusedIndex(firstEnabled);
          }
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          setIsOpen(true);
          const lastEnabled = [...items].reverse().find(i => !i.disabled);
          if (lastEnabled) {
            const idx = items.findIndex(i => i.id === lastEnabled.id);
            setFocusedIndex(idx);
          }
        }
      }
    );

    const triggerProps = {
      ...restProps,
      ref: mergedRef,
      'aria-haspopup': 'menu' as const,
      'aria-expanded': isOpen,
      'aria-controls': isOpen ? contentId : undefined,
      onClick: handleClick,
      onKeyDown: handleKeyDown,
    };

    if (asChild && React.isValidElement(children)) {
      const childProps = children.props as Record<string, unknown>;
      return React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        ...triggerProps,
        ref: mergeRefs(mergedRef, (children as unknown as { ref?: React.Ref<HTMLElement> }).ref),
        className: clsx(childProps.className as string | undefined, className),
        'aria-haspopup': 'menu',
        'aria-expanded': isOpen,
        'aria-controls': isOpen ? contentId : undefined,
        onClick: composeEventHandlers(childProps.onClick as ((event: React.MouseEvent) => void) | undefined, handleClick),
        onKeyDown: composeEventHandlers(childProps.onKeyDown as ((event: React.KeyboardEvent) => void) | undefined, handleKeyDown),
      });
    }

    return (
      <button
        type="button"
        className={clsx('ds-menu-trigger', className)}
        {...triggerProps}
      >
        {children}
      </button>
    );
  }
);