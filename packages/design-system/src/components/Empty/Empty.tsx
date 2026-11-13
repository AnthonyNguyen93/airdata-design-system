import * as React from 'react';
import clsx from 'clsx';
import { EmptyProps } from './Empty.types';

const DefaultEmptyImage: React.FC = () => (
  <svg
    viewBox="0 0 120 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="ds-empty__default-svg"
  >
    {/* Base shadow oval */}
    <ellipse cx="60" cy="88" rx="48" ry="7" fill="#F1F5F9" />
    <ellipse cx="60" cy="88" rx="34" ry="4.5" fill="#E2E8F0" />

    {/* Folder back body */}
    <path
      d="M26 40C26 36.6863 28.6863 34 32 34H50.5C52.1287 34 53.6859 34.6622 54.8115 35.8354L58.5 39.6806C59.6256 40.8538 61.1828 41.516 62.8115 41.516H88C91.3137 41.516 94 44.2023 94 47.516V76C94 79.3137 91.3137 82 88 82H32C28.6863 82 26 79.3137 26 76V40Z"
      fill="#CBD5E1"
    />

    {/* Document sheet sticking out */}
    <rect
      x="36"
      y="24"
      width="48"
      height="46"
      rx="4"
      fill="#FFFFFF"
      stroke="#E2E8F0"
      strokeWidth="1.5"
    />
    <line x1="44" y1="34" x2="64" y2="34" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="44" y1="42" x2="76" y2="42" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
    <line x1="44" y1="49" x2="70" y2="49" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />

    {/* Folder front flap */}
    <path
      d="M24 48C24 45.7909 25.7909 44 28 44H92C94.2091 44 96 45.7909 96 48L92.5 78.5C92.2 81 90.2 83 87.7 83H32.3C29.8 83 27.8 81 27.5 78.5L24 48Z"
      fill="#E2E8F0"
    />
    <path
      d="M27.5 78.5L24 48C24 45.7909 25.7909 44 28 44H92C94.2091 44 96 45.7909 96 48L92.5 78.5C92.2 81 90.2 83 87.7 83H32.3C29.8 83 27.8 81 27.5 78.5Z"
      stroke="#CBD5E1"
      strokeWidth="1.5"
    />

    {/* Airdata green accent badge on flap */}
    <circle cx="60" cy="62" r="7" fill="#FFFFFF" stroke="#16610E" strokeWidth="1.5" />
    <circle cx="60" cy="62" r="3.5" fill="#16610E" />
  </svg>
);

export const Empty = React.forwardRef<HTMLDivElement, EmptyProps>(function Empty(
  {
    message = 'Chưa có dữ liệu',
    description,
    image,
    imageStyle,
    extra,
    className,
    children,
    ...rest
  },
  ref
) {
  const renderedImage = image !== undefined ? image : <DefaultEmptyImage />;

  return (
    <div ref={ref} className={clsx('ds-empty', className)} {...rest}>
      {renderedImage && (
        <div className="ds-empty__image" style={imageStyle}>
          {renderedImage}
        </div>
      )}

      {message && <p className="ds-empty__message">{message}</p>}

      {description && <p className="ds-empty__description">{description}</p>}

      {extra && <div className="ds-empty__extra">{extra}</div>}

      {children && <div className="ds-empty__content">{children}</div>}
    </div>
  );
});

Empty.displayName = 'Empty';
