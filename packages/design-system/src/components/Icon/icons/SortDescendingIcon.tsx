import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * SortDescendingIcon — DataTable column sort descending (Z-A, 9-0) indicator icon.
 * Future integration target replacing temporary Unicode glyphs.
 */
export const SortDescendingIcon = createIcon('SortDescendingIcon', () => (
  <>
    <path d="M 7 10.5 L 12 16.5 L 17 10.5" />
    <path d="M 6.5 6.5 H 17.5" />
  </>
));
