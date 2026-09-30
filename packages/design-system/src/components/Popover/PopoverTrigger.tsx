'use client';

import * as React from 'react';
import clsx from 'clsx';
import { PopoverTriggerProps } from './Popover.types';
import { usePopoverContext } from './PopoverContext';
import { mergeRefs, composeEventHandlers } from '../_internal/Slot';

export const PopoverTrigger = React.forwardRef<HTMLElement, PopoverTriggerProps>(
  function PopoverTrigger({ asChild = false, children, className, ...restProps }, forwardedRef) {
    const { isOpen, toggleOpen, triggerRef, contentId } = usePopoverContext();

    const mergedRef = mergeRefs(forwardedRef, triggerRef);

    const handleClick = composeEventHandlers(
      (restProps as Record<string, unknown>).onClick as ((event: React.MouseEvent) => void) | undefined,
      () => {
        toggleOpen();
      }
    );

    const triggerProps = {
      ...restProps,
      ref: mergedRef,
      'aria-haspopup': 'dialog' as const,
      'aria-expanded': isOpen,
      'aria-controls': isOpen ? contentId : undefined,
      onClick: handleClick,
    };

    if (asChild && React.isValidElement(children)) {
      const childProps = children.props as Record<string, unknown>;
      return React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        ...triggerProps,
        ref: mergeRefs(mergedRef, (children as unknown as { ref?: React.Ref<HTMLElement> }).ref),
        className: clsx(childProps.className as string | undefined, className),
        'aria-haspopup': 'dialog',
        'aria-expanded': isOpen,
        'aria-controls': isOpen ? contentId : undefined,
        onClick: composeEventHandlers(childProps.onClick as ((event: React.MouseEvent) => void) | undefined, handleClick),
      });
    }

    return (
      <button
        type="button"
        className={clsx('ds-popover-trigger', className)}
        {...triggerProps}
      >
        {children}
      </button>
    );
  }
);