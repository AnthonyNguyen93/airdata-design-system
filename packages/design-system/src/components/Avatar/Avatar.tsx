import * as React from 'react';
import { AvatarProps, AvatarSize, AvatarShape } from './Avatar.types';

const DefaultUserIcon: React.FC = () => (
  <svg
    viewBox="0 0 24 24"
    width="60%"
    height="60%"
    fill="currentColor"
    aria-hidden="true"
    style={{ display: 'block' }}
  >
    <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
  </svg>
);

/**
 * Trích xuất initials tiếng Việt và đa ngữ:
 * - Chuỗi ngắn <= 3 ký tự: giữ nguyên chữ in hoa (vd: "AN", "ĐA").
 * - Họ và tên đầy đủ: lấy chữ cái đầu của từ đầu tiên và từ cuối cùng (vd: "Nguyễn Văn A" -> "NA").
 */
function extractInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 3) return trimmed.toUpperCase();
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  const first = words[0][0];
  const last = words[words.length - 1][0];
  return (first + last).toUpperCase();
}

export const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(
  (
    {
      size = 'medium',
      shape = 'circle',
      src,
      srcSet,
      alt,
      icon,
      initials,
      badge = 'none',
      count = 0,
      onError,
      children,
      className,
      style,
      'aria-label': ariaLabel,
      ...restProps
    },
    ref
  ) => {
    const [hasImageError, setHasImageError] = React.useState(false);

    // Reset error state khi src thay đổi
    React.useEffect(() => {
      setHasImageError(false);
    }, [src]);

    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
      const suppressFallback = onError?.(e);
      if (suppressFallback !== false) {
        setHasImageError(true);
      }
    };

    // Xác định kích thước và custom style
    const isCustomSize = typeof size === 'number' || size === 'custom';
    const customPixelSize = typeof size === 'number' ? size : 64;

    const sizeClass = !isCustomSize
      ? `ds-avatar--${size}`
      : undefined;

    const shapeClass = `ds-avatar--${shape}`;

    const customStyles: React.CSSProperties = isCustomSize
      ? {
          width: customPixelSize,
          height: customPixelSize,
          fontSize: Math.max(12, Math.floor(customPixelSize * 0.4)),
          ...style,
        }
      : { ...style };

    // Phân loại nội dung hiển thị: Ảnh > Initials/Text > Icon > Default SVG
    const canRenderImage = Boolean(src) && !hasImageError;
    const computedInitials = initials || (typeof children === 'string' ? extractInitials(children) : undefined);
    const isTextAvatar = !canRenderImage && Boolean(computedInitials);

    // Accessible name: phân biệt ảnh trang trí với ảnh có nghĩa
    const effectiveAccessibleName = alt || ariaLabel;
    const isDecorative = !effectiveAccessibleName;

    // Badge formatting
    const displayCount = typeof count === 'number' && count > 99 ? '99+' : count;

    const avatarNode = (
      <span
        ref={ref}
        className={[
          'ds-avatar',
          sizeClass,
          shapeClass,
          isTextAvatar ? 'ds-avatar--text' : undefined,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        style={customStyles}
        role={isDecorative ? undefined : 'img'}
        aria-label={isDecorative ? undefined : effectiveAccessibleName}
        aria-hidden={isDecorative ? 'true' : undefined}
        {...restProps}
      >
        {canRenderImage ? (
          <img
            src={src}
            srcSet={srcSet}
            alt={effectiveAccessibleName || ''}
            onError={handleImageError}
            className="ds-avatar__image"
          />
        ) : computedInitials ? (
          <span className="ds-avatar__text">{computedInitials}</span>
        ) : icon ? (
          <span className="ds-avatar__icon">{icon}</span>
        ) : children ? (
          <span className="ds-avatar__icon">{children}</span>
        ) : (
          <span className="ds-avatar__icon">
            <DefaultUserIcon />
          </span>
        )}
      </span>
    );

    // Nếu không có badge, trả về avatarNode trực tiếp
    if (badge === 'none') {
      return avatarNode;
    }

    // Nếu có badge (dot hoặc numeric), bọc trong wrapper có anchor
    return (
      <span className="ds-avatar-wrapper">
        {avatarNode}
        {badge === 'dot' && (
          <span className="ds-avatar__badge" aria-hidden="true">
            <span className="ds-avatar__badge-dot" />
          </span>
        )}
        {badge === 'numeric' && (
          <span className="ds-avatar__badge" aria-label={`${count} thông báo`}>
            <span className="ds-avatar__badge-numeric">{displayCount}</span>
          </span>
        )}
      </span>
    );
  }
);

Avatar.displayName = 'Avatar';

