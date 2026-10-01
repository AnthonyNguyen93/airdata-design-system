import * as React from 'react';
import { GenericIconProps } from './Icon.types';
import './Icon.css';

/**
 * Airdata Design System — Generic Icon Component
 *
 * Renders an Airdata icon component with centralized size, tone, accent,
 * and accessibility attribute propagation.
 *
 * @example
 * ```tsx
 * <Icon icon={AircraftIcon} size="md" tone="brand" accent />
 * <Icon icon={SearchIcon} size="sm" decorative={false} title="Search flights" />
 * ```
 */
export const Icon = React.forwardRef<SVGSVGElement, GenericIconProps>(function Icon(
  props: GenericIconProps,
  ref
) {
  const { icon: IconComponent, ...rest } = props;
  return <IconComponent ref={ref as any} {...rest} />;
});

Icon.displayName = 'Icon';
