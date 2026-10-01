import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * MoreHorizontalIcon — Context actions, overflow menu, and secondary controls icon.
 */
export const MoreHorizontalIcon = createIcon('MoreHorizontalIcon', () => (
  <>
    <circle cx="5.5" cy="12" r="1.25" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none" />
    <circle cx="18.5" cy="12" r="1.25" fill="currentColor" stroke="none" />
  </>
));
