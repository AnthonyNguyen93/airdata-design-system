import * as React from 'react';
import clsx from 'clsx';
import { CardProps, CardMetaProps } from './Card.types';

const CardMeta: React.FC<CardMetaProps> = ({
  avatar,
  title,
  description,
  className,
  ...rest
}) => {
  return (
    <div className={clsx('ds-card__meta', className)} {...rest}>
      {avatar && <div className="ds-card__meta-avatar">{avatar}</div>}
      {(title || description) && (
        <div className="ds-card__meta-detail">
          {title && <div className="ds-card__meta-title">{title}</div>}
          {description && <div className="ds-card__meta-description">{description}</div>}
        </div>
      )}
    </div>
  );
};
CardMeta.displayName = 'Card.Meta';

export interface CardComponent
  extends React.ForwardRefExoticComponent<CardProps & React.RefAttributes<HTMLDivElement>> {
  Meta: typeof CardMeta;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card(
  {
    size = 'medium',
    bordered = true,
    hoverable = false,
    title,
    subtitle,
    extra,
    cover,
    actions,
    headStyle,
    bodyStyle,
    className,
    children,
    ...rest
  },
  ref
) {
  const isSmall = size === 'small' || size === 'sm';
  const sizeClass = isSmall ? 'ds-card--sm' : 'ds-card--md';
  const hasHead = Boolean(title || subtitle || extra);

  return (
    <div
      ref={ref}
      className={clsx(
        'ds-card',
        sizeClass,
        {
          'ds-card--bordered': bordered,
          'ds-card--hoverable': hoverable,
        },
        className
      )}
      {...rest}
    >
      {cover && <div className="ds-card__cover">{cover}</div>}

      {hasHead && (
        <div className="ds-card__head" style={headStyle}>
          <div className="ds-card__title-group">
            {title && <div className="ds-card__title">{title}</div>}
            {subtitle && <div className="ds-card__subtitle">{subtitle}</div>}
          </div>
          {extra && <div className="ds-card__extra">{extra}</div>}
        </div>
      )}

      {children && (
        <div className="ds-card__body" style={bodyStyle}>
          {children}
        </div>
      )}

      {actions && actions.length > 0 && (
        <ul className="ds-card__actions" role="list">
          {actions.map((action, idx) => (
            <li key={idx} className="ds-card__action-item">
              <span>{action}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}) as CardComponent;

Card.displayName = 'Card';
Card.Meta = CardMeta;
