import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * AircraftIcon — Airdata signature top-view aircraft fleet & flight silhouette icon.
 * Benchmark for visual weight, occupied bounding box, and silhouette clarity.
 * Features controlled forward heading vector on the accent layer.
 */
export const AircraftIcon = createIcon(
  'AircraftIcon',
  () => (
    <>
      <path d="M 12 2.5 C 12.8 2.5 13.5 4.5 13.5 8 L 21.5 13.5 V 15 L 13.5 14 V 18 L 17 21 V 22.5 L 12 21.5 L 7 22.5 V 21 L 10.5 18 V 14 L 2.5 15 V 13.5 L 10.5 8 C 10.5 4.5 11.2 2.5 12 2.5 Z" />
      <path className="ds-icon__accent" d="M 12 5 V 9.5" />
    </>
  ),
  { isSignature: true }
);
