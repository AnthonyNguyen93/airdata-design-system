import * as React from 'react';
import clsx from 'clsx';
import { DividerProps } from './Divider.types';

export const Divider = React.forwardRef<HTMLDivElement, DividerProps>(function Divider(
  {
    type = 'horizontal',
    dashed = false,
    orientation = 'center',
    orientationMargin,
    plain = false,
    className,
    style,
    children,
    role = 'separator',
    ...rest
  },
  ref
) {
  const hasChildren = children !== undefined && children !== null && children !== '';
  const isHorizontal = type === 'horizontal';
  const showText = isHorizontal && hasChildren;

  const orientationClass = showText ? `ds-divider--with-text-${orientation}` : undefined;

  const customStyle: React.CSSProperties & Record<string, any> = { ...style };
  if (showText && orientationMargin !== undefined) {
    if (orientation === 'left') {
      customStyle['--ds-divider-margin-left'] = typeof orientationMargin === 'number' ? `${orientationMargin}px` : orientationMargin;
    } else if (orientation === 'right') {
      customStyle['--ds-divider-margin-right'] = typeof orientationMargin === 'number' ? `${orientationMargin}px` : orientationMargin;
    }
  }

  return (
    <div
      ref={ref}
      role={role}
      aria-orientation={type}
      className={clsx(
        'ds-divider',
        `ds-divider--${type}`,
        {
          'ds-divider--dashed': dashed,
          'ds-divider--with-text': showText,
          'ds-divider--plain': plain,
        },
        orientationClass,
        className
      )}
      style={customStyle}
      {...rest}
    >
      {showText && <span className="ds-divider__text">{children}</span>}
    </div>
  );
});

Divider.displayName = 'Divider';
