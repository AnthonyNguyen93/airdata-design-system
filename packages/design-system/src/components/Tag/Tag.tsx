import * as React from 'react';
import { TagProps, TagColor } from './Tag.types';

const DefaultCloseIcon: React.FC = () => (
  <svg
    viewBox="0 0 10 10"
    width="10"
    height="10"
    fill="currentColor"
    aria-hidden="true"
    style={{ display: 'block' }}
  >
    <path d="M1.41 0L0 1.41 3.59 5 0 8.59 1.41 10 5 6.41 8.59 10 10 8.59 6.41 5 10 1.41 8.59 0 5 3.59z" />
  </svg>
);

export const Tag = React.forwardRef<HTMLSpanElement, TagProps>(
  (
    {
      color = 'volcano',
      icon,
      closable = false,
      closeAriaLabel = 'Đóng thẻ',
      closeIcon,
      disabled = false,
      visible,
      onClose,
      children,
      className,
      style,
      ...restProps
    },
    ref
  ) => {
    const [internalVisible, setInternalVisible] = React.useState(true);
    const tagRef = React.useRef<HTMLSpanElement | null>(null);

    // Merge internal ref with forwarded ref
    React.useImperativeHandle(ref, () => tagRef.current as HTMLSpanElement);

    const isVisible = visible !== undefined ? visible : internalVisible;

    if (!isVisible) {
      return null;
    }

    const handleClose = (e: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>) => {
      e.stopPropagation();
      if (disabled) return;

      // Xử lý focus chuyển tiếp khi thẻ bị đóng/xóa
      const tagEl = tagRef.current;
      if (tagEl && (document.activeElement === tagEl || tagEl.contains(document.activeElement))) {
        const nextSibling = tagEl.nextElementSibling as HTMLElement | null;
        const prevSibling = tagEl.previousElementSibling as HTMLElement | null;
        const parent = tagEl.parentElement;

        // Ưu tiên: nút bấm/phần tử nhận focus bên trong thẻ liền kề
        const nextTarget =
          nextSibling?.querySelector<HTMLElement>(
            'button:not([disabled]), [tabindex="0"], a[href], input:not([disabled])'
          ) || (nextSibling && nextSibling.tabIndex >= 0 ? nextSibling : null);
        const prevTarget =
          prevSibling?.querySelector<HTMLElement>(
            'button:not([disabled]), [tabindex="0"], a[href], input:not([disabled])'
          ) || (prevSibling && prevSibling.tabIndex >= 0 ? prevSibling : null);

        const target = nextTarget || prevTarget;

        const executeFocus = () => {
          if (target && document.contains(target) && typeof target.focus === 'function') {
            target.focus();
          } else if (parent && document.contains(parent)) {
            const fallbackInParent = parent.querySelector<HTMLElement>(
              'button:not([disabled]), [tabindex="0"], a[href], input:not([disabled])'
            );
            if (fallbackInParent && typeof fallbackInParent.focus === 'function') {
              fallbackInParent.focus();
            } else if (typeof parent.focus === 'function') {
              if (parent.getAttribute('tabindex') === null) {
                parent.setAttribute('tabindex', '-1');
              }
              parent.focus();
            }
          }
        };

        if (typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(executeFocus);
        } else {
          setTimeout(executeFocus, 0);
        }
      }

      if (visible === undefined) {
        setInternalVisible(false);
      }
      onClose?.(e);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        handleClose(e);
      }
    };

    const colorClass = `ds-tag--${color}`;
    const disabledClass = disabled ? 'ds-tag--disabled' : undefined;

    return (
      <span
        ref={tagRef}
        className={[
          'ds-tag',
          colorClass,
          disabledClass,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        style={style}
        aria-disabled={disabled ? 'true' : undefined}
        {...restProps}
      >
        {icon && <span className="ds-tag__icon">{icon}</span>}
        <span className="ds-tag__content">{children}</span>
        {closable && !disabled && (
          <button
            type="button"
            className="ds-tag__close"
            aria-label={closeAriaLabel}
            onClick={handleClose}
            onKeyDown={handleKeyDown}
          >
            {closeIcon || <DefaultCloseIcon />}
          </button>
        )}
      </span>
    );
  }
);

Tag.displayName = 'Tag';

