'use client';

import * as React from 'react';
import clsx from 'clsx';
import { DialogCloseProps } from './Dialog.types';
import { useDialogContext } from './DialogContext';
import { composeEventHandlers } from '../_internal/Slot';

export const DialogClose = React.forwardRef<HTMLButtonElement, DialogCloseProps>(
  function DialogClose({ asChild = false, children, className, ...restProps }, forwardedRef) {
    const { setIsOpen } = useDialogContext();

    const handleClick = composeEventHandlers(
      restProps.onClick,
      () => {
        setIsOpen(false);
      }
    );

    if (asChild && React.isValidElement(children)) {
      const childProps = children.props as Record<string, unknown>;
      return React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        ...restProps,
        ref: forwardedRef,
        className: clsx(childProps.className as string | undefined, className),
        onClick: composeEventHandlers(childProps.onClick as ((event: React.MouseEvent) => void) | undefined, handleClick),
      });
    }

    return (
      <button
        ref={forwardedRef}
        type="button"
        className={clsx('ds-dialog-close', className)}
        {...restProps}
        onClick={handleClick}
      >
        {children || 'Close'}
      </button>
    );
  }
);