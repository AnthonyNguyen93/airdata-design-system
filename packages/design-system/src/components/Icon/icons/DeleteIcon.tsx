import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * DeleteIcon — Remove, delete record, and trash action icon.
 */
export const DeleteIcon = createIcon('DeleteIcon', () => (
  <>
    <path d="M 9.5 3.5 H 14.5" />
    <path d="M 4 6.5 H 20" />
    <path d="M 5.5 6.5 L 6.5 20.5 H 17.5 L 18.5 6.5" />
    <path d="M 10 10.5 V 16.5 M 14 10.5 V 16.5" />
  </>
));
