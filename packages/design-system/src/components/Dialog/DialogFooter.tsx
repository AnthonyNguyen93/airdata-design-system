'use client';

import * as React from 'react';
import clsx from 'clsx';
import { DialogFooterProps } from './Dialog.types';

export function DialogFooter({ children, className, ...restProps }: DialogFooterProps) {
  return (
    <div className={clsx('ds-dialog-footer', className)} {...restProps}>
      {children}
    </div>
  );
}