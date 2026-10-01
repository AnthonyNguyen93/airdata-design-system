import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * WarningIcon — Caution, operational alert, and advisory status icon.
 */
export const WarningIcon = createIcon('WarningIcon', () => (
  <>
    <path d="M 12 3.5 L 21 19.5 C 21.3 20 21 20.5 20.3 20.5 H 3.7 C 3 20.5 2.7 20 3 19.5 L 12 3.5 Z" />
    <path d="M 12 9 V 14 M 12 17.5 H 12.01" />
  </>
));
