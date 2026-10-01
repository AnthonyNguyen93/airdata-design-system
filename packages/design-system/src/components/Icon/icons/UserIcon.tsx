import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * UserIcon — Account, profile, and user representation icon.
 */
export const UserIcon = createIcon('UserIcon', () => (
  <>
    <circle cx="12" cy="7.5" r="4" />
    <path d="M 4.5 20.5 C 4.5 16.5 8 14.5 12 14.5 C 16 14.5 19.5 16.5 19.5 20.5" />
  </>
));
