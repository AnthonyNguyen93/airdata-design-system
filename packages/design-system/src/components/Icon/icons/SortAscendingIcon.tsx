import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * SortAscendingIcon — DataTable column sort ascending (A-Z, 0-9) indicator icon.
 * Future integration target replacing temporary Unicode glyphs.
 */
export const SortAscendingIcon = createIcon('SortAscendingIcon', () => (
  <>
    <path d="M 7 13.5 L 12 7.5 L 17 13.5" />
    <path d="M 6.5 17.5 H 17.5" />
  </>
));
