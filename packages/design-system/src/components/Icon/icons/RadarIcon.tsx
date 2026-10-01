import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * RadarIcon — Airdata signature airspace surveillance, ATC radar, and tracking icon.
 * Eliminates bullseye/target confusion by removing full crosshairs and inner rings.
 * Emphasizes active sweep beam and tracked aircraft return blip with heading vector.
 */
export const RadarIcon = createIcon(
  'RadarIcon',
  () => (
    <>
      {/* Outer radar scope perimeter */}
      <circle cx="12" cy="12" r="9.5" />
      {/* Cardinal azimuth calibration ticks */}
      <path d="M 12 2.5 V 5 M 12 19 V 21.5 M 2.5 12 H 5 M 19 12 H 21.5" />
      {/* Radar origin hub */}
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      {/* Sweep radial beam and sector boundary */}
      <path d="M 12 12 L 19 6" />
      <path d="M 12 12 L 15.5 3" strokeDasharray="1.5 2" />
      {/* Tracked aircraft target return blip and velocity vector (Accent Layer) */}
      <circle className="ds-icon__accent-fill" cx="16" cy="8" r="1.75" />
      <path className="ds-icon__accent" d="M 16 8 L 19 6" />
      <circle className="ds-icon__accent-fill" cx="13.5" cy="10" r="1" />
    </>
  ),
  { isSignature: true }
);
