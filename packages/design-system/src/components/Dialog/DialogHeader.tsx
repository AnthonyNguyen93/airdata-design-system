'use client';

import * as React from 'react';
import clsx from 'clsx';
import { DialogHeaderProps } from './Dialog.types';

export function DialogHeader({ children, className, ...restProps }: DialogHeaderProps) {
  return (
    <div className={clsx('ds-dialog-header', className)} {...restProps}>
      {children}
    </div>
  );
}