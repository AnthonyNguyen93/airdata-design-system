import React from 'react';
import {
  TimelineProps,
  TimelineItemProps,
  TimelineItemType,
  TimelineItemStatus,
} from './Timeline.types';

const STATUS_TEXT_MAP: Record<TimelineItemStatus, string> = {
  completed: 'Hoàn thành',
  'in-progress': 'Đang xử lý',
  pending: 'Chờ duyệt',
  warning: 'Cần chú ý',
  failed: 'Không thành công',
};

export const TimelineItem: React.FC<TimelineItemProps> = () => null;
TimelineItem.displayName = 'TimelineItem';

interface InternalTimelineItem extends TimelineItemProps {
  key: string | number;
  isLast?: boolean;
  computedPosition?: 'left' | 'right';
}

export const Timeline = React.forwardRef<HTMLUListElement, TimelineProps>(
  (
    {
      mode = 'left',
      pending = false,
      pendingDot,
      reverse = false,
      items,
      children,
      className,
      style,
      ...rest
    },
    ref
  ) => {
    // 1. Gather all items
    const rawItems: InternalTimelineItem[] = [];

    if (items && items.length > 0) {
      items.forEach((item, index) => {
        rawItems.push({
          ...item,
          key: item.key ?? `item-${index}`,
        });
      });
    } else if (children) {
      React.Children.forEach(children, (child, index) => {
        if (!React.isValidElement(child)) return;
        const childProps = child.props as TimelineItemProps;
        rawItems.push({
          ...childProps,
          key: child.key ?? `child-${index}`,
        });
      });
    }

    if (pending) {
      const pendingContent =
        typeof pending === 'boolean' ? 'Đang cập nhật tiếp theo...' : pending;
      rawItems.push({
        key: 'timeline-pending-item',
        color: 'gray',
        dot: pendingDot,
        status: 'pending',
        children: pendingContent,
      });
    }

    const resolvedItems = reverse ? [...rawItems].reverse() : rawItems;

    // 2. Class names
    const modeClass = `ds-timeline--${mode}`;
    const rootClasses = ['ds-timeline', modeClass, className].filter(Boolean).join(' ');

    return (
      <ul ref={ref} className={rootClasses} style={style} role="list" {...rest}>
        {resolvedItems.map((item, index) => {
          const isLast = index === resolvedItems.length - 1;
          const computedPosition =
            item.position ??
            (mode === 'alternate'
              ? index % 2 === 0
                ? 'left'
                : 'right'
              : mode === 'right'
              ? 'right'
              : 'left');

          const color = item.color ?? (item.status === 'failed' ? 'error' : item.status === 'completed' ? 'success' : item.status === 'warning' ? 'warning' : 'primary');
          const isStandardColor = ['primary', 'success', 'warning', 'error', 'gray'].includes(color);

          const headClasses = [
            'ds-timeline__item-head',
            item.dot ? 'ds-timeline__item-head--custom' : '',
            isStandardColor ? `ds-timeline__item-head--${color}` : '',
          ]
            .filter(Boolean)
            .join(' ');

          const headStyle: React.CSSProperties = isStandardColor
            ? {}
            : { borderColor: color, color };

          const itemClasses = [
            'ds-timeline__item',
            isLast ? 'ds-timeline__item--last' : '',
            `ds-timeline__item--${computedPosition}`,
            item.className,
          ]
            .filter(Boolean)
            .join(' ');

          const statusText =
            item.statusText ?? (item.status ? STATUS_TEXT_MAP[item.status] : null);

          return (
            <li key={item.key} className={itemClasses} style={item.style}>
              <div className="ds-timeline__item-tail" aria-hidden="true" />
              <div className={headClasses} style={headStyle} aria-hidden="true">
                {item.dot}
              </div>
              <div className="ds-timeline__item-content">
                {item.label && (
                  <div className="ds-timeline__item-label">{item.label}</div>
                )}
                <div>
                  {item.children}
                  {statusText && (
                    <span
                      className={`ds-timeline__status-badge ds-timeline__status-badge--${
                        item.status ?? 'pending'
                      }`}
                      aria-label={`Trạng thái: ${statusText}`}
                    >
                      {statusText}
                    </span>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    );
  }
) as React.ForwardRefExoticComponent<
  TimelineProps & React.RefAttributes<HTMLUListElement>
> & {
  Item: typeof TimelineItem;
};

Timeline.displayName = 'Timeline';
Timeline.Item = TimelineItem;
