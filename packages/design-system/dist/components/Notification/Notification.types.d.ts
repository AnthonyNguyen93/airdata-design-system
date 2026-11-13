import * as React from 'react';
export type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'open';
export type NotificationPlacement = 'topRight' | 'topLeft' | 'bottomRight' | 'bottomLeft' | 'top' | 'bottom';
export interface NotificationArgsProps {
    /** Unique stable identifier for this notification. If updated with same key, updates in-place */
    key?: string;
    /** Primary title of notification */
    message: React.ReactNode;
    /** Detailed description content */
    description?: React.ReactNode;
    /** Optional custom action button or element (rendered in footer) */
    btn?: React.ReactNode;
    /** Auto-dismiss duration in seconds. Default: 4.5. Set null or 0 for persistent */
    duration?: number | null;
    /** Type of notification: 'info' | 'success' | 'warning' | 'error' | 'open' */
    type?: NotificationType;
    /** Custom icon or false to omit icon (matching Figma Icon=false variant) */
    icon?: React.ReactNode | false;
    /** Screen position placement. Default: 'topRight' */
    placement?: NotificationPlacement;
    /** Callback fired when notification is closed */
    onClose?: () => void;
    /** Callback fired when notification card is clicked */
    onClick?: () => void;
    /** Custom close button node or false to hide close button */
    closeIcon?: React.ReactNode | false;
    /** WAI-ARIA role for announcement. Default: 'status' (or 'alert' for error) */
    role?: 'status' | 'alert';
    /** WAI-ARIA live region politeness. Default: 'polite' (or 'assertive' for error) */
    'aria-live'?: 'polite' | 'assertive';
    className?: string;
    style?: React.CSSProperties;
    id?: string;
}
export interface NotificationInstance {
    open: (args: NotificationArgsProps) => void;
    info: (args: NotificationArgsProps) => void;
    success: (args: NotificationArgsProps) => void;
    warning: (args: NotificationArgsProps) => void;
    error: (args: NotificationArgsProps) => void;
    close: (key: string) => void;
    destroy: () => void;
}
export interface NotificationNoticeProps extends NotificationArgsProps {
    noticeKey: string;
    onInternalClose: (key: string) => void;
}
//# sourceMappingURL=Notification.types.d.ts.map