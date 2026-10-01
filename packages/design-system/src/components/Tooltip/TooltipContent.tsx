'use client';

import * as React from 'react';
import clsx from 'clsx';
import { TooltipContentProps } from './Tooltip.types';
import { useTooltipContext } from './TooltipContext';
import { Portal } from '../_internal/Portal';
import { usePositioning } from '../_internal/usePositioning';
import { useEscapeKey } from '../_internal/useEscapeKey';
import { mergeRefs } from '../_internal/Slot';

export const TooltipContent = React.forwardRef<HTMLDivElement, TooltipContentProps>(
  function TooltipContent(
    {
      side = 'top',
      align = 'center',
      offset = 6,
      children,
      className,
      style,
      ...restProps
    },
    forwardedRef
  ) {
    const { isOpen, contentRef, triggerRef, contentId, closeImmediately } = useTooltipContext();

    useEscapeKey(isOpen, () => {
      closeImmediately();
    });

    const position = usePositioning({
      triggerRef,
      contentRef,
      side,
      align,
      offset,
      enabled: isOpen,
    });

    if (!isOpen) return null;

    const mergedRef = mergeRefs(forwardedRef, contentRef);

    return (
      <Portal>
        <div
          ref={mergedRef}
          id={contentId}
          role="tooltip"
          className={clsx(
            'ds-tooltip-content',
            `ds-tooltip-content--${position.actualSide}`,
            `ds-tooltip-content--align-${position.actualAlign}`,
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