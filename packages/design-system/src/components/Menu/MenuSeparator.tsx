'use client';

import * as React from 'react';
import clsx from 'clsx';
import { MenuSeparatorProps } from './Menu.types';

export function MenuSeparator({ className, ...restProps }: MenuSeparatorProps) {
  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      className={clsx('ds-menu-separator', className)}
      {...restProps}
    />
  );
}