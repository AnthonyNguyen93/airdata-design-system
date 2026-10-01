import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * SearchIcon — General search and query action icon.
 */
export const SearchIcon = createIcon('SearchIcon', () => (
  <>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M 15.5 15.5 L 20.5 20.5" />
  </>
));
