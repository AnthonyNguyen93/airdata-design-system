'use client';

import * as React from 'react';
import clsx from 'clsx';
import { DialogDescriptionProps } from './Dialog.types';
import { useDialogContext } from './DialogContext';

export function DialogDescription({ children, className, id, ...restProps }: DialogDescriptionProps) {
  const { descriptionId, setHasDescription } = useDialogContext();

  React.useEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);

  return (
    <p
      id={id || descriptionId}
      className={clsx('ds-dialog-description', className)}
      {...restProps}
    >
      {children}
    </p>
  );
}

DialogDescription.displayName = 'DialogDescription';