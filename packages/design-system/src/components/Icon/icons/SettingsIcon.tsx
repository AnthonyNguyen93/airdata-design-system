import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * SettingsIcon — System preferences and configuration icon.
 */
export const SettingsIcon = createIcon('SettingsIcon', () => (
  <>
    <circle cx="12" cy="12" r="3" />
    <path d="M 10.2 2.5 H 13.8 L 14.3 5.3 C 15.2 5.7 16 6.2 16.7 6.9 L 19.4 6 L 21.2 9.1 L 19 11 C 19.1 11.5 19.1 12 19 12.5 L 21.2 14.4 L 19.4 17.5 L 16.7 16.6 C 16 17.3 15.2 17.8 14.3 18.2 L 13.8 21.5 H 10.2 L 9.7 18.2 C 8.8 17.8 8 17.3 7.3 16.6 L 4.6 17.5 L 2.8 14.4 L 5 12.5 C 4.9 12 4.9 11.5 5 11 L 2.8 9.1 L 4.6 6 L 7.3 6.9 C 8 6.2 8.8 5.7 9.7 5.3 Z" />
  </>
));
