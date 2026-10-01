import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * ErrorIcon — Critical failure, system halt, and invalid status icon.
 */
export const ErrorIcon = createIcon('ErrorIcon', () => (
  <>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M 8.5 8.5 L 15.5 15.5 M 15.5 8.5 L 8.5 15.5" />
  </>
));
