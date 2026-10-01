import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * DownloadIcon — Export, download data/reports action icon.
 */
export const DownloadIcon = createIcon('DownloadIcon', () => (
  <>
    <path d="M 12 3.5 V 15.5 M 7.5 11 L 12 15.5 L 16.5 11" />
    <path d="M 4.5 16 V 20.5 H 19.5 V 16" />
  </>
));
