import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * RadarIcon — Airdata signature airspace monitoring, ATC radar, and surveillance icon.
 * Features calibrated range rings and radial sweep with controlled target return blip accent.
 */
export const RadarIcon = createIcon('RadarIcon', () => (
  <>
    <circle cx="12" cy="12" r="9.5" />
    <circle cx="12" cy="12" r="5" />
    <path d="M 12 2.5 V 4.5 M 12 19.5 V 21.5 M 2.5 12 H 4.5 M 19.5 12 H 21.5" />
    <path d="M 12 12 L 19 6" />
    <circle className="ds-icon__accent-fill" cx="16" cy="8" r="1.5" />
    <path className="ds-icon__accent" d="M 16 8 L 18 6.5" />
  </>
));
