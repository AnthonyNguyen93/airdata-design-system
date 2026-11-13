'use client';

import * as React from 'react';
import { NotificationArgsProps, NotificationPlacement } from './Notification.types';
import { NotificationNotice } from './NotificationNotice';
import { Portal } from '../_internal/Portal';

export interface InternalNotificationItem extends NotificationArgsProps {
  key: string;
}

interface NotificationContainerProps {
  notices: InternalNotificationItem[];
  onCloseNotice: (key: string) => void;
}

export const NotificationContainer: React.FC<NotificationContainerProps> = ({
  notices,
  onCloseNotice,
}) => {
  if (notices.length === 0) {
    return null;
  }

  // Group by placement
  const grouped = notices.reduce<Record<NotificationPlacement, InternalNotificationItem[]>>(
    (acc, notice) => {
      const placement = notice.placement || 'topRight';
      if (!acc[placement]) {
        acc[placement] = [];
      }
      acc[placement].push(notice);
      return acc;
    },
    {} as Record<NotificationPlacement, InternalNotificationItem[]>
  );

  return (
    <Portal>
      {Object.entries(grouped).map(([placement, items]) => (
        <div
          key={placement}
          role="region"
          aria-label="Thông báo"
          className={[
            'ds-notification-container',
            `ds-notification-container--${placement}`,
          ].join(' ')}
        >
          {items.map(({ key, ...restItem }) => (
            <NotificationNotice
              key={key}
              noticeKey={key}
              {...restItem}
              onInternalClose={onCloseNotice}
            />
          ))}
        </div>
      ))}
    </Portal>
  );
};
