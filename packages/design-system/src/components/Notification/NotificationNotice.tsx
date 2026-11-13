'use client';

import * as React from 'react';
import { NotificationNoticeProps } from './Notification.types';

const NoticeInfoIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" className="ds-notification-notice__icon-svg" aria-hidden="true">
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
    <path d="M12 16v-4M12 8h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const NoticeSuccessIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" className="ds-notification-notice__icon-svg" aria-hidden="true">
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
    <path d="M8 12l2.5 2.5L16 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const NoticeWarningIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" className="ds-notification-notice__icon-svg" aria-hidden="true">
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
    <path d="M12 8v5M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const NoticeErrorIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" className="ds-notification-notice__icon-svg" aria-hidden="true">
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
    <path d="M15 9l-6 6M9 9l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const NoticeCloseIcon: React.FC = () => (
  <svg viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
    <path d="M2.47 2.47a.75.75 0 011.06 0L7 5.94l3.47-3.47a.75.75 0 111.06 1.06L8.06 7l3.47 3.47a.75.75 0 11-1.06 1.06L7 8.06l-3.47 3.47a.75.75 0 01-1.06-1.06L5.94 7 2.47 3.53a.75.75 0 010-1.06z" />
  </svg>
);

export const NotificationNotice: React.FC<NotificationNoticeProps> = ({
  noticeKey,
  message,
  description,
  btn,
  duration = 4.5,
  type = 'open',
  icon,
  onClose,
  onClick,
  closeIcon,
  role,
  'aria-live': ariaLive,
  className,
  style,
  id,
  onInternalClose,
}) => {
  const isHoveredRef = React.useRef(false);
  const isFocusedRef = React.useRef(false);
  const timerRef = React.useRef<any>(null);
  const remainingTimeRef = React.useRef<number>(
    typeof duration === 'number' && duration > 0 ? duration * 1000 : 0
  );
  const startTimeRef = React.useRef<number>(Date.now());

  const handleClose = React.useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    onClose?.();
    onInternalClose(noticeKey);
  }, [noticeKey, onClose, onInternalClose]);

  const startTimer = React.useCallback(() => {
    if (remainingTimeRef.current <= 0) return;
    startTimeRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      handleClose();
    }, remainingTimeRef.current);
  }, [handleClose]);

  const pauseTimer = React.useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
      const elapsed = Date.now() - startTimeRef.current;
      remainingTimeRef.current = Math.max(0, remainingTimeRef.current - elapsed);
    }
  }, []);

  const resumeTimer = React.useCallback(() => {
    if (!isHoveredRef.current && !isFocusedRef.current && remainingTimeRef.current > 0) {
      startTimer();
    }
  }, [startTimer]);

  React.useEffect(() => {
    if (duration !== null && duration !== undefined && duration > 0) {
      startTimer();
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [duration, startTimer]);

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    pauseTimer();
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    resumeTimer();
  };

  const handleFocus = () => {
    isFocusedRef.current = true;
    pauseTimer();
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
    resumeTimer();
  };

  // Resolve icon
  let resolvedIcon: React.ReactNode = null;
  if (icon !== false) {
    if (icon) {
      resolvedIcon = icon;
    } else if (type === 'info') {
      resolvedIcon = <NoticeInfoIcon />;
    } else if (type === 'success') {
      resolvedIcon = <NoticeSuccessIcon />;
    } else if (type === 'warning') {
      resolvedIcon = <NoticeWarningIcon />;
    } else if (type === 'error') {
      resolvedIcon = <NoticeErrorIcon />;
    }
  }

  const resolvedRole = role || (type === 'error' ? 'alert' : 'status');
  const resolvedAriaLive = ariaLive || (type === 'error' ? 'assertive' : 'polite');

  return (
    <div
      id={id || `notification-${noticeKey}`}
      role={resolvedRole}
      aria-live={resolvedAriaLive}
      className={[
        'ds-notification-notice',
        type && `ds-notification-notice--${type}`,
        resolvedIcon && 'ds-notification-notice--with-icon',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      data-notice-key={noticeKey}
    >
      {resolvedIcon && (
        <div className="ds-notification-notice__icon">
          {resolvedIcon}
        </div>
      )}

      <div className="ds-notification-notice__content">
        <div className="ds-notification-notice__title">{message}</div>
        {description && (
          <div className="ds-notification-notice__description">{description}</div>
        )}
        {btn && <div className="ds-notification-notice__action">{btn}</div>}
      </div>

      {closeIcon !== false && (
        <button
          type="button"
          aria-label="Đóng thông báo"
          className="ds-notification-notice__close-btn"
          onClick={(e) => {
            e.stopPropagation();
            handleClose();
          }}
        >
          {closeIcon || <NoticeCloseIcon />}
        </button>
      )}
    </div>
  );
};

