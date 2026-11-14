'use client';

import * as React from 'react';
import { createRoot, Root } from 'react-dom/client';
import {
  NotificationArgsProps,
  NotificationInstance,
  NotificationType,
} from './Notification.types';
import {
  NotificationContainer,
  InternalNotificationItem,
} from './NotificationContainer';

let noticeKeyCounter = 0;
let globalNotices: InternalNotificationItem[] = [];
let globalRoot: Root | null = null;
let globalRootElement: HTMLElement | null = null;

function renderGlobalContainer() {
  if (typeof document === 'undefined') return;

  if (!globalRootElement) {
    globalRootElement = document.createElement('div');
    globalRootElement.id = 'ds-notification-root';
    document.body.appendChild(globalRootElement);
  }

  if (!globalRoot) {
    globalRoot = createRoot(globalRootElement);
  }

  globalRoot.render(
    <NotificationContainer
      notices={[...globalNotices]}
      onCloseNotice={notification.close}
    />
  );
}

function openNotice(args: NotificationArgsProps, type: NotificationType = 'open') {
  noticeKeyCounter += 1;
  const key = args.key || `notice_${Date.now()}_${noticeKeyCounter}`;

  let safeOnClose = args.onClose;
  if (args.onClose) {
    let closed = false;
    safeOnClose = () => {
      if (!closed) {
        closed = true;
        args.onClose?.();
      }
    };
  }

  const noticeItem: InternalNotificationItem = {
    ...args,
    key,
    type: args.type || type,
    onClose: safeOnClose,
  };

  const existingIndex = globalNotices.findIndex((n) => n.key === key);
  if (existingIndex >= 0) {
    // In-place update preserving stable identifier and existing configuration
    globalNotices[existingIndex] = {
      ...globalNotices[existingIndex],
      ...noticeItem,
      onClose: safeOnClose || globalNotices[existingIndex].onClose,
    };
  } else {
    globalNotices.push(noticeItem);
  }

  renderGlobalContainer();
}

export const notification: NotificationInstance = {
  open: (args: NotificationArgsProps) => openNotice(args, args.type || 'open'),
  info: (args: NotificationArgsProps) => openNotice(args, 'info'),
  success: (args: NotificationArgsProps) => openNotice(args, 'success'),
  warning: (args: NotificationArgsProps) => openNotice(args, 'warning'),
  error: (args: NotificationArgsProps) => openNotice(args, 'error'),
  close: (key: string) => {
    const item = globalNotices.find((n) => n.key === key);
    if (item) {
      item.onClose?.();
      globalNotices = globalNotices.filter((n) => n.key !== key);
      renderGlobalContainer();
    }
  },
  destroy: () => {
    const toClose = [...globalNotices];
    globalNotices = [];
    toClose.forEach((n) => n.onClose?.());
    if (globalRoot && globalRootElement) {
      globalRoot.render(null);
      globalRootElement.remove();
      globalRootElement = null;
      globalRoot = null;
    }
  },
};

/**
 * React Hook for scoped Notifications within a React component subtree.
 * Returns [api, contextHolder].
 */
export function useNotification(): [NotificationInstance, React.ReactElement] {
  const [localNotices, setLocalNotices] = React.useState<InternalNotificationItem[]>([]);

  const closeLocalNotice = React.useCallback((key: string) => {
    setLocalNotices((prev) => {
      const item = prev.find((n) => n.key === key);
      item?.onClose?.();
      return prev.filter((n) => n.key !== key);
    });
  }, []);

  const openLocalNotice = React.useCallback(
    (args: NotificationArgsProps, type: NotificationType = 'open') => {
      noticeKeyCounter += 1;
      const key = args.key || `notice_local_${Date.now()}_${noticeKeyCounter}`;

      let safeOnClose = args.onClose;
      if (args.onClose) {
        let closed = false;
        safeOnClose = () => {
          if (!closed) {
            closed = true;
            args.onClose?.();
          }
        };
      }

      const noticeItem: InternalNotificationItem = {
        ...args,
        key,
        type: args.type || type,
        onClose: safeOnClose,
      };

      setLocalNotices((prev) => {
        const index = prev.findIndex((n) => n.key === key);
        if (index >= 0) {
          const next = [...prev];
          next[index] = {
            ...prev[index],
            ...noticeItem,
            onClose: safeOnClose || prev[index].onClose,
          };
          return next;
        }
        return [...prev, noticeItem];
      });
    },
    []
  );

  const localApi = React.useMemo<NotificationInstance>(() => {
    return {
      open: (args) => openLocalNotice(args, args.type || 'open'),
      info: (args) => openLocalNotice(args, 'info'),
      success: (args) => openLocalNotice(args, 'success'),
      warning: (args) => openLocalNotice(args, 'warning'),
      error: (args) => openLocalNotice(args, 'error'),
      close: (key: string) => closeLocalNotice(key),
      destroy: () => {
        setLocalNotices((prev) => {
          prev.forEach((n) => n.onClose?.());
          return [];
        });
      },
    };
  }, [openLocalNotice, closeLocalNotice]);

  const contextHolder = (
    <NotificationContainer
      notices={localNotices}
      onCloseNotice={closeLocalNotice}
    />
  );

  return [localApi, contextHolder];
}

