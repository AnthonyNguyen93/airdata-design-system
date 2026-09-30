'use client';

import * as React from 'react';
import clsx from 'clsx';
import { TooltipTriggerProps } from './Tooltip.types';
import { useTooltipContext } from './TooltipContext';
import { mergeRefs, composeEventHandlers } from '../_internal/Slot';

export const TooltipTrigger = React.forwardRef<HTMLElement, TooltipTriggerProps>(
  function TooltipTrigger({ asChild = false, children, className, ...restProps }, forwardedRef) {
    const {
      isOpen,
      triggerRef,
      contentId,
      disabled,
      openWithDelay,
      closeImmediately,
      setIsOpen,
    } = useTooltipContext();

    const mergedRef = mergeRefs(forwardedRef, triggerRef);

    const handlePointerEnter = composeEventHandlers(
      (restProps as Record<string, unknown>).onPointerEnter as ((event: React.PointerEvent) => void) | undefined,
      () => {
        if (!disabled) openWithDelay();
      }
    );

    const handlePointerLeave = composeEventHandlers(
      (restProps as Record<string, unknown>).onPointerLeave as ((event: React.PointerEvent) => void) | undefined,
      () => {
        closeImmediately();
      }
    );

    const handleFocus = composeEventHandlers(
      (restProps as Record<string, unknown>).onFocus as ((event: React.FocusEvent) => void) | undefined,
      () => {
        if (!disabled) setIsOpen(true);
      }
    );

    const handleBlur = composeEventHandlers(
      (restProps as Record<string, unknown>).onBlur as ((event: React.FocusEvent) => void) | undefined,
      () => {
        closeImmediately();
      }
    );

    const handleKeyDown = composeEventHandlers(
      (restProps as Record<string, unknown>).onKeyDown as ((event: React.KeyboardEvent) => void) | undefined,
      (event: React.KeyboardEvent) => {
        if (event.key === 'Escape') {
          closeImmediately();
        }
      }
    );

    const triggerProps = {
      ...restProps,
      ref: mergedRef,
      'aria-describedby': isOpen ? contentId : undefined,
      onPointerEnter: handlePointerEnter,
      onPointerLeave: handlePointerLeave,
      onFocus: handleFocus,
      onBlur: handleBlur,
      onKeyDown: handleKeyDown,
    };

    if (asChild && React.isValidElement(children)) {
      const childProps = children.props as Record<string, unknown>;
      return React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        ...triggerProps,
        ref: mergeRefs(mergedRef, (children as unknown as { ref?: React.Ref<HTMLElement> }).ref),
        className: clsx(childProps.className as string | undefined, className),
        'aria-describedby': isOpen ? clsx(childProps['aria-describedby'] as string | undefined, contentId) : (childProps['aria-describedby'] as string | undefined),
        onPointerEnter: composeEventHandlers(childProps.onPointerEnter as ((event: React.PointerEvent) => void) | undefined, handlePointerEnter),
        onPointerLeave: composeEventHandlers(childProps.onPointerLeave as ((event: React.PointerEvent) => void) | undefined, handlePointerLeave),
        onFocus: composeEventHandlers(childProps.onFocus as ((event: React.FocusEvent) => void) | undefined, handleFocus),
        onBlur: composeEventHandlers(childProps.onBlur as ((event: React.FocusEvent) => void) | undefined, handleBlur),
        onKeyDown: composeEventHandlers(childProps.onKeyDown as ((event: React.KeyboardEvent) => void) | undefined, handleKeyDown),
      });
    }

    return (
      <button
        type="button"
        className={clsx('ds-tooltip-trigger', className)}
        {...triggerProps}
      >
        {children}
      </button>
    );
  }
);