import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * SuccessIcon — Positive outcome, operational confirmation, and valid status icon.
 */
export const SuccessIcon = createIcon('SuccessIcon', () => (
  <>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M 8 12.5 L 11 15.5 L 16.5 9" />
  </>
));
