import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * AirportIcon — Airdata signature aerodrome, runway, and terminal operations icon.
 * Features runway centerline perspective with controlled approach beacon accent layer.
 */
export const AirportIcon = createIcon('AirportIcon', () => (
  <>
    <path d="M 5 21.5 L 9 7.5" />
    <path d="M 19 21.5 L 15 7.5" />
    <path d="M 8 7.5 H 16" />
    <path d="M 12 10.5 V 12.5 M 12 15 V 17 M 12 19.5 V 21.5" />
    <circle className="ds-icon__accent-fill" cx="12" cy="3.5" r="1.5" />
    <path className="ds-icon__accent" d="M 8.5 3.5 H 7 M 15.5 3.5 H 17" />
  </>
));
