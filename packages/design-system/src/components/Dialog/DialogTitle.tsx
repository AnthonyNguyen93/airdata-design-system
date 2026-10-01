'use client';

import * as React from 'react';
import clsx from 'clsx';
import { DialogTitleProps } from './Dialog.types';
import { useDialogContext } from './DialogContext';

export function DialogTitle({ children, className, id, ...restProps }: DialogTitleProps) {
  const { titleId, setHasTitle } = useDialogContext();

  React.useEffect(() => {
    setHasTitle(true);
    return () => setHasTitle(false);
  }, [setHasTitle]);

  return (
    <h2
      id={id || titleId}
      className={clsx('ds-dialog-title', className)}
      {...restProps}
    >
      {children}
    </h2>
  );
}

DialogTitle.displayName = 'DialogTitle';