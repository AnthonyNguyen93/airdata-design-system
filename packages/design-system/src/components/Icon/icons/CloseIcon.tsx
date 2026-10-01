import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * CloseIcon — Dismiss, cancel, and clear action icon.
 */
export const CloseIcon = createIcon('CloseIcon', () => (
  <path d="M 5.5 5.5 L 18.5 18.5 M 18.5 5.5 L 5.5 18.5" />
));
