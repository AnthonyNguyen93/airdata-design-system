import * as React from 'react';
import { createIcon } from '../createIcon';

/** A radar sweep and a separate tracked contact. */
export const RadarIcon = createIcon(
  'RadarIcon',
  () => (
    <>
      <circle cx="12" cy="12" r="9.25" />
      <path className="ds-icon__accent" d="M12 12.7l4.4-5.1" />
      <circle className="ds-icon__accent-fill" fill="currentColor" stroke="none" cx="8.2" cy="9.2" r="1.2" />
    </>
  ),
  { isSignature: true }
);
