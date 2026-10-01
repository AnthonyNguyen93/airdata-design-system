import * as React from 'react';
import { createIcon } from '../createIcon';

/**
 * FlightAnalyticsIcon — Airdata signature telemetry, flight performance metrics, and analytics icon.
 * Features telemetry baseline and climb envelope with controlled vector apex accent.
 */
export const FlightAnalyticsIcon = createIcon(
  'FlightAnalyticsIcon',
  () => (
    <>
      <path d="M 3.5 4.5 V 19.5 H 20.5" />
      <path d="M 3.5 9.5 H 6 M 3.5 14.5 H 6" />
      <path d="M 11.5 19.5 V 17 M 17 19.5 V 17" />
      <path d="M 5.5 16.5 C 9 16.5, 11.5 12.5, 14.5 9" />
      <path className="ds-icon__accent" d="M 14.5 9 L 20.5 4.5 M 15.5 4.5 H 20.5 V 9.5" />
    </>
  ),
  { isSignature: true }
);
