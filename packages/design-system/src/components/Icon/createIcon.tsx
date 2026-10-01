import * as React from 'react';
import { clsx } from 'clsx';
import { IconProps } from './Icon.types';
import './Icon.css';

/**
 * Higher-order factory function to create typed, accessible Airdata SVG Icon components.
 * Enforces canonical 24×24 viewBox, stroke-linecap="round", stroke-linejoin="round",
 * stroke="currentColor", fill="none", and WCAG accessibility contracts.
 */
export interface CreateIconOptions {
  /**
   * Indicates whether this icon belongs to the proprietary Airdata Signature Aviation family.
   * Only signature icons are permitted to activate the brand accent layer (`theme.brand.primary`).
   * Mono utility icons and Status feedback icons strictly ignore `accent={true}`.
   * @default false
   */
  isSignature?: boolean;
}

export function createIcon(
  displayName: string,
  renderPaths: (props: { accent?: boolean }) => React.ReactNode,
  options?: CreateIconOptions
) {
  const isSignature = options?.isSignature ?? false;

  const IconComponent = React.forwardRef<SVGSVGElement, IconProps>(function (props, ref) {
    const {
      size = 'md',
      tone = 'default',
      accent = false,
      decorative = true,
      title,
      'aria-label': ariaLabel,
      className,
      style,
      ...rest
    } = props;

    // Strict Design System Enforcement: Accent layer is strictly reserved for Signature aviation icons.
    // Mono utility and Status icons safely ignore `accent={true}`.
    const effectiveAccent = isSignature && accent;

    const generatedId = React.useId();
    const titleId = `ds-icon-title-${generatedId.replace(/:/g, '')}`;
    const isDecorative = decorative && !title && !ariaLabel;

    if (process.env.NODE_ENV !== 'production') {
      if (!isDecorative && !title && !ariaLabel) {
        console.warn(
          `[Airdata Design System] <${displayName}>: Non-decorative icon (decorative={false}) requires an accessible name via "title" or "aria-label".`
        );
      }
    }

    const classes = clsx(
      'ds-icon',
      `ds-icon--size-${size}`,
      `ds-icon--tone-${tone}`,
      {
        'ds-icon--accent': effectiveAccent,
      },
      className
    );

    return (
      <svg
        ref={ref}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={classes}
        style={style}
        focusable="false"
        aria-hidden={isDecorative ? true : undefined}
        role={isDecorative ? undefined : 'img'}
        aria-label={!isDecorative && ariaLabel ? ariaLabel : undefined}
        aria-labelledby={!isDecorative && title ? titleId : undefined}
        {...rest}
      >
        {!isDecorative && title ? <title id={titleId}>{title}</title> : null}
        {renderPaths({ accent: effectiveAccent })}
      </svg>
    );
  });

  IconComponent.displayName = displayName;
  return IconComponent;
}
