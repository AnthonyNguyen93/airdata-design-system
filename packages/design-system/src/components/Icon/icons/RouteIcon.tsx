import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * RouteIcon — Airdata signature flight route, airway corridor, and trajectory icon.
 * Features connected waypoint navigation with directional vector accent layer.
 */
export const RouteIcon = createIcon('RouteIcon', () => (
  <>
    <circle cx="5.5" cy="18.5" r="2.5" />
    <circle cx="5.5" cy="18.5" r="1" fill="currentColor" stroke="none" />
    <path d="M 8 18.5 C 13.5 18.5 10.5 5.5 16 5.5" />
    <circle cx="18.5" cy="5.5" r="2.5" />
    <path className="ds-icon__accent" d="M 14.5 3.5 L 20.5 5.5 L 18.5 11.5" />
    <circle className="ds-icon__accent-fill" cx="18.5" cy="5.5" r="1.25" />
  </>
));
