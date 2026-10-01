import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * MapIcon — Airdata signature aeronautical sectional chart and airspace navigation icon.
 * Preserves three-panel chart structure while establishing domain identity through
 * an intersecting airway track and ICAO RNAV navigational fix diamond accent.
 */
export const MapIcon = createIcon(
  'MapIcon',
  () => (
    <>
      {/* 3-panel folded aeronautical sectional chart */}
      <path d="M 3 6 L 8.5 3.5 V 18 L 3 20.5 Z" />
      <path d="M 8.5 3.5 L 15.5 6 V 20.5 L 8.5 18 Z" />
      <path d="M 15.5 6 L 21 3.5 V 18 L 15.5 20.5 Z" />
      {/* Airway corridor track crossing the sectors */}
      <path d="M 4.5 15 L 8.5 13.2 M 15.5 10.8 L 19.5 9" strokeDasharray="1.5 2" />
      {/* Aeronautical RNAV waypoint fix diamond and center beacon (Accent Layer) */}
      <path className="ds-icon__accent" d="M 12 8 L 14.5 11.5 L 12 15 L 9.5 11.5 Z" />
      <circle className="ds-icon__accent-fill" cx="12" cy="11.5" r="1" />
    </>
  ),
  { isSignature: true }
);
