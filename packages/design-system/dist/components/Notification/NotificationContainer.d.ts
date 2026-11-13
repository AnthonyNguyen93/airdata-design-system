import * as React from 'react';
import { NotificationArgsProps } from './Notification.types';
export interface InternalNotificationItem extends NotificationArgsProps {
    key: string;
}
interface NotificationContainerProps {
    notices: InternalNotificationItem[];
    onCloseNotice: (key: string) => void;
}
export declare const NotificationContainer: React.FC<NotificationContainerProps>;
export {};
//# sourceMappingURL=NotificationContainer.d.ts.map