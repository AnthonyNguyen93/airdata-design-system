'use client';

import * as React from 'react';
import clsx from 'clsx';
import { MenuLabelProps } from './Menu.types';

export function MenuLabel({ children, className, ...restProps }: MenuLabelProps) {
  return (
    <div
      role="none"
      className={clsx('ds-menu-label', className)}
      {...restProps}
    >
      {children}
    </div>
  );
}