import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * HomeIcon — General interface home/navigation icon.
 */
export const HomeIcon = createIcon('HomeIcon', () => (
  <>
    <path d="M 3 10.5 L 12 3.5 L 21 10.5" />
    <path d="M 5 9.5 V 20.5 H 19 V 9.5" />
    <path d="M 9.5 20.5 V 14.5 H 14.5 V 20.5" />
  </>
));
