import * as React from 'react';
import { DrawerProps, DrawerPlacement } from './Drawer.types';
import { Portal } from '../_internal/Portal';
import { useBodyScrollLock } from '../_internal/useBodyScrollLock';
import { useFocusTrap } from '../_internal/useFocusTrap';
import { useEscapeKey } from '../_internal/useEscapeKey';
import { Button } from '../Button';

function CloseIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 3L3 11M3 3l8 8" />
    </svg>
  );
}

function normalizeDimension(val?: number | string, fallback: number | string = 380): string {
  if (val === undefined || val === null) return typeof fallback === 'number' ? `${fallback}px` : fallback;
  return typeof val === 'number' ? `${val}px` : val;
}

export const Drawer = React.forwardRef<HTMLDivElement, DrawerProps>(
  (
    {
      open: controlledOpen,
      defaultOpen = false,
      onClose,
      title,
      placement = 'right',
      width,
      height,
      closable = true,
      closeIcon,
      mask = true,
      maskClosable = true,
      keyboard = true,
      footer,
      extra,
      onConfirm,
      onCancel,
      confirmText = 'Xác nhận',
      cancelText = 'Hủy',
      confirmLoading = false,
      initialFocusRef,
      triggerRef,
      destroyOnClose = true,
      children,
      className,
      style,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      'aria-describedby': ariaDescribedby,
      ...restProps
    },
    ref
  ) => {
    const isControlled = controlledOpen !== undefined;
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
    const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

    const drawerRef = React.useRef<HTMLDivElement | null>(null);
    const lastActiveElementRef = React.useRef<HTMLElement | null>(null);
    const titleId = React.useId();

    // Lưu lại phần tử đang được focus trước khi mở Drawer để trả lại focus khi đóng
    React.useEffect(() => {
      if (isOpen) {
        lastActiveElementRef.current = document.activeElement as HTMLElement | null;
      }
    }, [isOpen]);

    const handleClose = React.useCallback(() => {
      if (!isControlled) {
        setUncontrolledOpen(false);
      }
      onClose?.();
    }, [isControlled, onClose]);

    // Khóa cuộn trang khi Drawer mở
    useBodyScrollLock(isOpen);

    // Bẫy tiêu điểm (Focus Trap) trong phạm vi Drawer
    useFocusTrap({
      enabled: isOpen,
      containerRef: drawerRef,
      initialFocusRef,
      returnFocusRef: triggerRef || lastActiveElementRef,
    });

    // Đóng khi nhấn phím Escape
    useEscapeKey(isOpen && keyboard, handleClose);

    const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
      if (maskClosable && e.target === e.currentTarget) {
        handleClose();
      }
    };

    if (!isOpen && destroyOnClose) {
      return null;
    }

    const isHorizontal = placement === 'right' || placement === 'left';
    const dimensionStyle: React.CSSProperties = isHorizontal
      ? { width: normalizeDimension(width, 380) }
      : { height: normalizeDimension(height, 380) };

    const drawerPlacementClass = `ds-drawer--${placement}`;
    const resolvedTitleId = title ? titleId : undefined;
    const resolvedAriaLabelledby = ariaLabelledby || resolvedTitleId;

    const showDefaultFooter = footer === undefined && (onConfirm !== undefined || onCancel !== undefined);

    return (
      <Portal>
        {mask && isOpen && (
          <div
            className="ds-drawer-mask"
            onClick={handleBackdropClick}
            aria-hidden="true"
          />
        )}
        <div
          ref={(node) => {
            drawerRef.current = node;
            if (typeof ref === 'function') {
              ref(node);
            } else if (ref) {
              (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
            }
          }}
          role="dialog"
          aria-modal={isOpen ? 'true' : undefined}
          aria-label={ariaLabel}
          aria-labelledby={resolvedAriaLabelledby}
          aria-describedby={ariaDescribedby}
          tabIndex={-1}
          hidden={!isOpen}
          aria-hidden={!isOpen ? 'true' : undefined}
          className={['ds-drawer', drawerPlacementClass, className].filter(Boolean).join(' ')}
          style={{
            ...dimensionStyle,
            ...style,
            ...(!isOpen ? { display: 'none' } : {}),
          }}
          {...restProps}
        >
          {(title || closable || extra) && (
            <div className="ds-drawer__header">
              {title && (
                <h2 id={resolvedTitleId} className="ds-drawer__title">
                  {title}
                </h2>
              )}
              {extra && <div className="ds-drawer__header-extra">{extra}</div>}
              {closable && (
                <button
                  type="button"
                  aria-label="Đóng"
                  className="ds-drawer__close-btn"
                  onClick={handleClose}
                >
                  {closeIcon || <CloseIcon />}
                </button>
              )}
            </div>
          )}

          <div className="ds-drawer__body">{children}</div>

          {footer !== undefined && footer !== null && (
            <div className="ds-drawer__footer">{footer}</div>
          )}

          {showDefaultFooter && (
            <div className="ds-drawer__footer">
              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  onCancel?.();
                  handleClose();
                }}
              >
                {cancelText}
              </Button>
              <Button
                variant="primary"
                size="md"
                loading={confirmLoading}
                onClick={() => {
                  onConfirm?.();
                }}
              >
                {confirmText}
              </Button>
            </div>
          )}
        </div>
      </Portal>
    );
  }
);

Drawer.displayName = 'Drawer';

