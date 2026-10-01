import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * AirportIcon — Airdata signature aerodrome, runway, and terminal operations icon.
 * Strengthened silhouette and optical weight matching the Aircraft family benchmark.
 * Features grounded runway pavement, centerline markings, and controlled approach beacon accent.
 */
export const AirportIcon = createIcon(
  'AirportIcon',
  () => (
    <>
      {/* Grounded runway pavement trapezoid */}
      <path d="M 5 21 L 8.5 6.5 H 15.5 L 19 21 H 5 Z" />
      {/* Runway centerline markings */}
      <path d="M 12 17.5 V 15 M 12 12 V 9.5" />
      {/* Threshold identification bars */}
      <path d="M 8.5 21 V 18.5 M 15.5 21 V 18.5" />
      {/* Approach glideslope beacon and alignment bar (Accent Layer) */}
      <circle className="ds-icon__accent-fill" cx="12" cy="2" r="1.5" />
      <path className="ds-icon__accent" d="M 12 2 V 5 M 9 3.5 H 15" />
    </>
  ),
  { isSignature: true }
);
