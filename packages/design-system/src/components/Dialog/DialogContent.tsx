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

function findComponentInTree(children: React.ReactNode, targetNames: string[]): boolean {
  let found = false;
  React.Children.forEach(children, child => {
    if (found || !React.isValidElement(child)) return;
    const type = child.type;
    const name = typeof type === 'function' ? ((type as any).displayName || (type as any).name) : (typeof type === 'string' ? type : '');
    if (targetNames.includes(name)) {
      found = true;
      return;
    }
    if ((child.props as { children?: React.ReactNode })?.children) {
      if (findComponentInTree((child.props as { children?: React.ReactNode }).children, targetNames)) {
        found = true;
      }
    }
  });
  return found;
}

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
      hasTitle,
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

    const hasTitleInTree = React.useMemo(() => {
      return findComponentInTree(children, ['DialogTitle']);
    }, [children]);

    const hasDescInTree = React.useMemo(() => {
      return findComponentInTree(children, ['DialogDescription']);
    }, [children]);

    const isTitlePresent = hasTitle || hasTitleInTree;
    const isDescPresent = hasDescription || hasDescInTree;

    const resolvedAriaLabelledby = (restProps as Record<string, unknown>)['aria-labelledby'] as string | undefined
      ?? (isTitlePresent ? titleId : undefined);

    const resolvedAriaDescribedby = (restProps as Record<string, unknown>)['aria-describedby'] as string | undefined
      ?? (isDescPresent ? descriptionId : undefined);

    if (process.env.NODE_ENV !== 'production') {
      const hasAccessibleName = Boolean(
        resolvedAriaLabelledby || (restProps as Record<string, unknown>)['aria-label']
      );
      if (!hasAccessibleName) {
        console.warn(
          'Airdata Dialog: <DialogContent> requires an accessible name via <DialogTitle>, aria-label, or aria-labelledby.'
        );
      }
    }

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
            aria-labelledby={resolvedAriaLabelledby}
            aria-describedby={resolvedAriaDescribedby}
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