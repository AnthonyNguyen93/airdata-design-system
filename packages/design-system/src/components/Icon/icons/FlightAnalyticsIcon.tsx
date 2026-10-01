import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * FlightAnalyticsIcon — Airdata signature telemetry, flight performance metrics, and analytics icon.
 * Features telemetry baseline and climb envelope with controlled vector apex accent.
 */
export const FlightAnalyticsIcon = createIcon('FlightAnalyticsIcon', () => (
  <>
    <path d="M 3.5 4.5 V 19.5 H 20.5" />
    <path d="M 7.5 19.5 V 15.5 M 12 19.5 V 11.5 M 16.5 19.5 V 8" />
    <path d="M 4.5 15 C 8 13 11.5 11 15 7 L 19.5 4" />
    <path className="ds-icon__accent" d="M 15.5 4 H 19.5 V 8" />
  </>
));
