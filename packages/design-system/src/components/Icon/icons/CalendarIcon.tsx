import * as React from 'react';
import { createIcon } from '../createIcon';

/** Calendar date grid used for schedules and flight timelines. */
export const CalendarIcon = createIcon('CalendarIcon', () => (
  <>
    <rect x="3.5" y="5" width="17" height="15.5" rx="1.5" />
    <path d="M4 9.5h16M8 3v4m8-4v4" />
    <g fill="currentColor" stroke="none">
      <circle cx="8" cy="13.2" r="1" />
      <circle cx="12" cy="13.2" r="1" />
      <circle cx="16" cy="13.2" r="1" />
      <circle cx="8" cy="17" r="1" />
      <circle cx="12" cy="17" r="1" />
      <circle cx="16" cy="17" r="1" />
    </g>
  </>
));
