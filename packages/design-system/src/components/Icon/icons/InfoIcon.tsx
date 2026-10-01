import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * InfoIcon — Information, flight detail notes, and guidance status icon.
 */
export const InfoIcon = createIcon('InfoIcon', () => (
  <>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M 12 11 V 16.5 M 12 7.5 H 12.01" />
  </>
));
