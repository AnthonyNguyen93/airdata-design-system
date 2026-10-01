import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * CalendarIcon — Date, schedule, and flight timeline icon.
 */
export const CalendarIcon = createIcon('CalendarIcon', () => (
  <>
    <rect x="3.5" y="4.5" width="17" height="16" rx="2" />
    <path d="M 3.5 9.5 H 20.5" />
    <path d="M 8 2.5 V 5.5 M 16 2.5 V 5.5" />
    <path d="M 8 13.5 H 8.01 M 12 13.5 H 12.01 M 16 13.5 H 16.01 M 8 17 H 8.01 M 12 17 H 12.01" />
  </>
));
