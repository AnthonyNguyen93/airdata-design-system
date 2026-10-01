import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * SortNeutralIcon — DataTable column sort neutral/unsorted state indicator icon.
 * Future integration target replacing temporary Unicode glyphs.
 */
export const SortNeutralIcon = createIcon('SortNeutralIcon', () => (
  <path d="M 8 9.5 L 12 5.5 L 16 9.5 M 8 14.5 L 12 18.5 L 16 14.5" />
));
