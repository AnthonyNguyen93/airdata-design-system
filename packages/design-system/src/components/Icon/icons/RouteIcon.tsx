import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * RouteIcon — Airdata signature flight route, airway corridor, and trajectory icon.
 * Features unambiguous departure waypoint -> ascending flight path -> arrival heading vector.
 * Completely eliminates musical-note ambiguity with directional vector and controlled leg accent.
 */
export const RouteIcon = createIcon(
  'RouteIcon',
  () => (
    <>
      {/* Departure origin waypoint fix */}
      <circle cx="4" cy="18" r="2" />
      {/* Ascending airway corridor */}
      <path d="M 6 18 C 10.5 18, 11 12, 13.5 9.5" />
      {/* Active destination flight leg & directional heading arrow (Accent Layer) */}
      <path className="ds-icon__accent" d="M 13.5 9.5 C 15.5 7.5, 17 6.5, 20 6.5" />
      <path className="ds-icon__accent" d="M 15.5 3.5 L 20.5 6.5 L 15.5 9.5" />
    </>
  ),
  { isSignature: true }
);
