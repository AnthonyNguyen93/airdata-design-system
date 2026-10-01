import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * MapIcon — Airdata signature aeronautical chart and geographic navigation icon.
 * Features folded section chart with controlled navigation fix waypoint accent layer.
 */
export const MapIcon = createIcon('MapIcon', () => (
  <>
    <path d="M 3.5 6 L 8.5 3.5 V 18 L 3.5 20.5 Z" />
    <path d="M 8.5 3.5 L 15.5 6 V 20.5 L 8.5 18 Z" />
    <path d="M 15.5 6 L 20.5 3.5 V 18 L 15.5 20.5 Z" />
    <path className="ds-icon__accent" d="M 12 7.5 C 10.9 7.5 10 8.4 10 9.5 C 10 11.5 12 14 12 14 C 12 14 14 11.5 14 9.5 C 14 8.4 13.1 7.5 12 7.5 Z" />
    <circle className="ds-icon__accent-fill" cx="12" cy="9.5" r="0.75" />
  </>
));
