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
  const noticeRef = React.useRef<HTMLDivElement>(null);
  const isHoveredRef = React.useRef(false);
  const isFocusedRef = React.useRef(false);
  const timerRef = React.useRef<any>(null);
  const remainingTimeRef = React.useRef<number>(
    typeof duration === 'number' && duration > 0 ? duration * 1000 : 0
  );
  const startTimeRef = React.useRef<number>(Date.now());
  const closedRef = React.useRef(false);

  const handleClose = React.useCallback(() => {
    if (closedRef.current) return;
    closedRef.current = true;

    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    onClose?.();
    onInternalClose(noticeKey);
  }, [noticeKey, onClose, onInternalClose]);

  const pauseTimer = React.useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
      const elapsed = Date.now() - startTimeRef.current;
      remainingTimeRef.current = Math.max(0, remainingTimeRef.current - elapsed);
    }
  }, []);

  const resumeTimer = React.useCallback(() => {
    // Only resume if NEITHER hovered NOR focused, and remaining time > 0
    if (!isHoveredRef.current && !isFocusedRef.current && remainingTimeRef.current > 0) {
      startTimeRef.current = Date.now();
      timerRef.current = setTimeout(() => {
        handleClose();
      }, remainingTimeRef.current);
    }
  }, [handleClose]);

  // Handle duration prop changes (e.g. updating same key notice with new duration)
  React.useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (typeof duration === 'number' && duration > 0) {
      remainingTimeRef.current = duration * 1000;
      if (!isHoveredRef.current && !isFocusedRef.current) {
        startTimeRef.current = Date.now();
        timerRef.current = setTimeout(() => {
          handleClose();
        }, remainingTimeRef.current);
      }
    } else {
      // duration is null, undefined, or <= 0 -> persistent, no timer
      remainingTimeRef.current = 0;
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [duration, handleClose]);

  // Unmount cleanup: always clear running timer
  React.useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const handleMouseEnter = React.useCallback(() => {
    isHoveredRef.current = true;
    pauseTimer();
  }, [pauseTimer]);

  const handleMouseLeave = React.useCallback(() => {
    isHoveredRef.current = false;
    resumeTimer();
  }, [resumeTimer]);

  const handleFocus = React.useCallback(() => {
    isFocusedRef.current = true;
    pauseTimer();
  }, [pauseTimer]);

  const handleBlur = React.useCallback((e: React.FocusEvent<HTMLDivElement> | FocusEvent) => {
    // CRITICAL: If focus moves between elements within the SAME notice (e.g. between action button and close button),
    // do NOT mark isFocusedRef as false and do NOT resume or restart the timer!
    if (e.relatedTarget && noticeRef.current?.contains(e.relatedTarget as Node)) {
      return;
    }
    isFocusedRef.current = false;
    resumeTimer();
  }, [resumeTimer]);

  // Native DOM event listeners for robust capture across both React and simulated events
  React.useEffect(() => {
    const el = noticeRef.current;
    if (!el) return;

    const onMouseEnterNative = () => handleMouseEnter();
    const onMouseLeaveNative = (e: MouseEvent) => {
      if (e.relatedTarget && el.contains(e.relatedTarget as Node)) return;
      handleMouseLeave();
    };
    const onFocusInNative = () => handleFocus();
    const onFocusOutNative = (e: FocusEvent) => {
      if (e.relatedTarget && el.contains(e.relatedTarget as Node)) return;
      handleBlur(e);
    };

    el.addEventListener('mouseenter', onMouseEnterNative);
    el.addEventListener('mouseleave', onMouseLeaveNative);
    el.addEventListener('mouseover', onMouseEnterNative);
    el.addEventListener('mouseout', onMouseLeaveNative);
    el.addEventListener('focusin', onFocusInNative);
    el.addEventListener('focusout', onFocusOutNative);

    return () => {
      el.removeEventListener('mouseenter', onMouseEnterNative);
      el.removeEventListener('mouseleave', onMouseLeaveNative);
      el.removeEventListener('mouseover', onMouseEnterNative);
      el.removeEventListener('mouseout', onMouseLeaveNative);
      el.removeEventListener('focusin', onFocusInNative);
      el.removeEventListener('focusout', onFocusOutNative);
    };
  }, [handleMouseEnter, handleMouseLeave, handleFocus, handleBlur]);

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
      ref={noticeRef}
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

