'use client';

import * as React from 'react';
import clsx from 'clsx';
import { DialogContentProps } from './Dialog.types';
import { useDialogContext } from './DialogContext';
import { Portal } from '../_internal/Portal';
import { useFocusTrap } from '../_internal/useFocusTrap';
import { useEscapeKey } from '../_internal/useEscapeKey';
import { useBodyScrollLock } from '../_internal/useBodyScrollLock';
import { mergeRefs } from '../_internal/Slot';

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  function DialogContent(
    {
      closeOnOutsideClick = true,
      closeOnEscape = true,
      initialFocusRef,
      children,
      className,
      ...restProps
    },
    forwardedRef
  ) {
    const {
      isOpen,
      setIsOpen,
      triggerRef,
      contentRef,
      titleId,
      descriptionId,
      hasDescription,
    } = useDialogContext();

    useBodyScrollLock(isOpen);

    useFocusTrap({
      enabled: isOpen,
      containerRef: contentRef,
      initialFocusRef,
      returnFocusRef: triggerRef,
    });

    useEscapeKey(isOpen && closeOnEscape, () => {
      setIsOpen(false);
    });

    const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
      if (closeOnOutsideClick && event.target === event.currentTarget) {
        setIsOpen(false);
      }
    };

    if (!isOpen) return null;

    const mergedRef = mergeRefs(forwardedRef, contentRef);

    return (
      <Portal>
        <div
          className="ds-dialog-backdrop"
          onClick={handleBackdropClick}
        >
          <div
            ref={mergedRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={hasDescription ? descriptionId : undefined}
            tabIndex={-1}
            className={clsx('ds-dialog-content', className)}
            onClick={e => e.stopPropagation()}
            {...restProps}
          >
            {children}
          </div>
        </div>
      </Portal>
    );
  }
);