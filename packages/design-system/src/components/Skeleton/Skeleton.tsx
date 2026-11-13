import * as React from 'react';
import clsx from 'clsx';
import {
  SkeletonProps,
  SkeletonButtonProps,
  SkeletonAvatarProps,
  SkeletonInputProps,
  SkeletonImageProps,
  SkeletonNodeProps,
  SkeletonParagraphProps,
  SkeletonTitleProps,
} from './Skeleton.types';

// Skeleton.Button
const SkeletonButton: React.FC<SkeletonButtonProps> = ({
  active = true,
  block = false,
  size = 'default',
  shape = 'default',
  className,
  style,
}) => {
  return (
    <span
      className={clsx(
        'ds-skeleton',
        { 'ds-skeleton--active': active },
        className
      )}
      style={style}
    >
      <span
        className={clsx(
          'ds-skeleton__element',
          'ds-skeleton__button',
          `ds-skeleton__button--${size}`,
          `ds-skeleton__button--${shape}`,
          { 'ds-skeleton__button--block': block }
        )}
      />
    </span>
  );
};
SkeletonButton.displayName = 'Skeleton.Button';

// Skeleton.Avatar
const SkeletonAvatar: React.FC<SkeletonAvatarProps & { active?: boolean }> = ({
  active = true,
  shape = 'circle',
  size = 'default',
  className,
  style,
}) => {
  const isCustomSize = typeof size === 'number';
  const sizeStyle: React.CSSProperties = isCustomSize
    ? { width: size, height: size, lineHeight: `${size}px` }
    : {};

  return (
    <span
      className={clsx(
        'ds-skeleton',
        { 'ds-skeleton--active': active },
        className
      )}
      style={style}
    >
      <span
        className={clsx(
          'ds-skeleton__element',
          'ds-skeleton__avatar',
          `ds-skeleton__avatar--${shape}`,
          !isCustomSize && `ds-skeleton__avatar--${size}`
        )}
        style={sizeStyle}
      />
    </span>
  );
};
SkeletonAvatar.displayName = 'Skeleton.Avatar';

// Skeleton.Input
const SkeletonInput: React.FC<SkeletonInputProps> = ({
  active = true,
  block = false,
  size = 'default',
  className,
  style,
}) => {
  return (
    <span
      className={clsx(
        'ds-skeleton',
        { 'ds-skeleton--active': active },
        className
      )}
      style={style}
    >
      <span
        className={clsx(
          'ds-skeleton__element',
          'ds-skeleton__input',
          `ds-skeleton__input--${size}`,
          { 'ds-skeleton__input--block': block }
        )}
      />
    </span>
  );
};
SkeletonInput.displayName = 'Skeleton.Input';

// Skeleton.Image
const SkeletonImage: React.FC<SkeletonImageProps> = ({
  active = true,
  className,
  style,
}) => {
  return (
    <span
      className={clsx(
        'ds-skeleton',
        { 'ds-skeleton--active': active },
        className
      )}
      style={style}
    >
      <span className="ds-skeleton__element ds-skeleton__image">
        <svg viewBox="0 0 1024 1024" aria-hidden="true">
          <path d="M960 896H64c-17.7 0-32-14.3-32-32V160c0-17.7 14.3-32 32-32h896c17.7 0 32 14.3 32 32v704c0 17.7-14.3 32-32 32zM96 200v492.2l141.2-141.2c12.5-12.5 32.8-12.5 45.3 0L576 844.5V200H96zm832 624V200H640v553.4l-117.5-117.5c-12.5-12.5-32.8-12.5-45.3 0L356.7 756.4 466.8 824H928zM304 400c44.2 0 80-35.8 80-80s-35.8-80-80-80-80 35.8-80 80 35.8 80 80 80z" />
        </svg>
      </span>
    </span>
  );
};
SkeletonImage.displayName = 'Skeleton.Image';

// Skeleton.Node
const SkeletonNode: React.FC<SkeletonNodeProps> = ({
  active = true,
  children,
  className,
  style,
}) => {
  return (
    <span
      className={clsx(
        'ds-skeleton',
        { 'ds-skeleton--active': active },
        className
      )}
      style={style}
    >
      <span className="ds-skeleton__element ds-skeleton__node">{children}</span>
    </span>
  );
};
SkeletonNode.displayName = 'Skeleton.Node';

export interface SkeletonComponent
  extends React.ForwardRefExoticComponent<
    SkeletonProps & React.RefAttributes<HTMLDivElement>
  > {
  Button: typeof SkeletonButton;
  Avatar: typeof SkeletonAvatar;
  Input: typeof SkeletonInput;
  Image: typeof SkeletonImage;
  Node: typeof SkeletonNode;
}

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  function Skeleton(
    {
      active = true,
      loading = true,
      avatar = false,
      title = true,
      paragraph = true,
      children,
      className,
      ...rest
    },
    ref
  ) {
    if (!loading) {
      return <>{children}</>;
    }

    const hasAvatar = Boolean(avatar);
    const hasTitle = Boolean(title);
    const hasParagraph = Boolean(paragraph);

    // Resolve avatar props
    const avatarProps: SkeletonAvatarProps =
      typeof avatar === 'object' ? avatar : {};
    const avatarShape = avatarProps.shape ?? 'circle';
    const avatarSize = avatarProps.size ?? 'default';

    // Resolve title props
    const titleProps: SkeletonTitleProps =
      typeof title === 'object' ? title : {};
    const titleWidth = titleProps.width;

    // Resolve paragraph props
    const paragraphProps: SkeletonParagraphProps =
      typeof paragraph === 'object' ? paragraph : {};
    const rowCount = paragraphProps.rows ?? 3;
    const paragraphWidths = paragraphProps.width;

    const rows: React.ReactNode[] = [];
    for (let i = 0; i < rowCount; i++) {
      let width: string | number | undefined;
      if (Array.isArray(paragraphWidths)) {
        width = paragraphWidths[i];
      } else if (i === rowCount - 1 && paragraphWidths === undefined) {
        // default last row has 62% width
        width = undefined;
      } else {
        width = paragraphWidths;
      }

      rows.push(
        <li
          key={i}
          style={width !== undefined ? { width: typeof width === 'number' ? `${width}px` : width } : undefined}
        />
      );
    }

    return (
      <div
        ref={ref}
        role="status"
        aria-busy="true"
        aria-live="polite"
        className={clsx(
          'ds-skeleton',
          {
            'ds-skeleton--active': active,
            'ds-skeleton--with-avatar': hasAvatar,
          },
          className
        )}
        {...rest}
      >
        {hasAvatar && (
          <div className="ds-skeleton__header">
            <span
              className={clsx(
                'ds-skeleton__avatar',
                `ds-skeleton__avatar--${avatarShape}`,
                typeof avatarSize === 'string' && `ds-skeleton__avatar--${avatarSize}`,
                avatarProps.className
              )}
              style={
                typeof avatarSize === 'number'
                  ? { width: avatarSize, height: avatarSize, lineHeight: `${avatarSize}px`, ...avatarProps.style }
                  : avatarProps.style
              }
            />
          </div>
        )}

        {(hasTitle || hasParagraph) && (
          <div className="ds-skeleton__content">
            {hasTitle && (
              <h3
                className={clsx('ds-skeleton__title', titleProps.className)}
                style={
                  titleWidth !== undefined
                    ? { width: typeof titleWidth === 'number' ? `${titleWidth}px` : titleWidth, ...titleProps.style }
                    : titleProps.style
                }
              />
            )}
            {hasParagraph && (
              <ul className={clsx('ds-skeleton__paragraph', paragraphProps.className)} style={paragraphProps.style}>
                {rows}
              </ul>
            )}
          </div>
        )}
      </div>
    );
  }
) as SkeletonComponent;

Skeleton.displayName = 'Skeleton';
Skeleton.Button = SkeletonButton;
Skeleton.Avatar = SkeletonAvatar;
Skeleton.Input = SkeletonInput;
Skeleton.Image = SkeletonImage;
Skeleton.Node = SkeletonNode;
