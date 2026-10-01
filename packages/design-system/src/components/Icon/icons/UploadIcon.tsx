import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * UploadIcon — Import, upload files/manifests action icon.
 */
export const UploadIcon = createIcon('UploadIcon', () => (
  <>
    <path d="M 12 15.5 V 3.5 M 7.5 8 L 12 3.5 L 16.5 8" />
    <path d="M 4.5 16 V 20.5 H 19.5 V 16" />
  </>
));
