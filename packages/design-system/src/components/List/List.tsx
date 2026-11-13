import React from 'react';
import {
  ListProps,
  ListItemProps,
  ListItemMetaProps,
} from './List.types';
import { Empty } from '../Empty';

export const ListItemMeta: React.FC<ListItemMetaProps> = ({
  avatar,
  title,
  description,
  className,
  style,
}) => {
  const metaClasses = ['ds-list__item-meta', className].filter(Boolean).join(' ');

  return (
    <div className={metaClasses} style={style}>
      {avatar && <div className="ds-list__item-meta-avatar">{avatar}</div>}
      <div className="ds-list__item-meta-content">
        {title && <h4 className="ds-list__item-meta-title">{title}</h4>}
        {description && (
          <div className="ds-list__item-meta-description">{description}</div>
        )}
      </div>
    </div>
  );
};
ListItemMeta.displayName = 'ListItemMeta';

export const ListItem: React.FC<ListItemProps> & {
  Meta: typeof ListItemMeta;
} = ({ actions, extra, children, className, ...rest }) => {
  const itemClasses = ['ds-list__item', className].filter(Boolean).join(' ');

  const actionsNode =
    actions && actions.length > 0 ? (
      <ul className="ds-list__item-actions" role="list">
        {actions.map((action, i) => (
          <li key={`action-${i}`} className="ds-list__item-action">
            {action}
            {i < actions.length - 1 && (
              <span className="ds-list__item-action-split" aria-hidden="true" />
            )}
          </li>
        ))}
      </ul>
    ) : null;

  return (
    <li className={itemClasses} {...rest}>
      <div className="ds-list__item-main">{children}</div>
      {actionsNode}
      {extra && <div className="ds-list__item-extra">{extra}</div>}
    </li>
  );
};
ListItem.displayName = 'ListItem';
ListItem.Meta = ListItemMeta;

export const List = React.forwardRef<HTMLDivElement, ListProps>(
  (
    {
      dataSource,
      renderItem,
      header,
      footer,
      loadMore,
      bordered = false,
      split = true,
      size = 'large',
      loading = false,
      emptyText,
      children,
      className,
      style,
      ...rest
    },
    ref
  ) => {
    const sizeClass =
      size === 'small'
        ? 'ds-list--sm'
        : size === 'medium'
        ? 'ds-list--md'
        : 'ds-list--lg';

    const rootClasses = [
      'ds-list',
      sizeClass,
      bordered ? 'ds-list--bordered' : '',
      split ? 'ds-list--split' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    let content: React.ReactNode = null;

    if (dataSource && dataSource.length > 0 && renderItem) {
      content = (
        <ul className="ds-list__items" role="list">
          {dataSource.map((item, index) => (
            <React.Fragment key={index}>
              {renderItem(item, index)}
            </React.Fragment>
          ))}
        </ul>
      );
    } else if (children) {
      content = (
        <ul className="ds-list__items" role="list">
          {children}
        </ul>
      );
    } else {
      content = (
        <div className="ds-list__empty">
          {emptyText ?? <Empty description="Chưa có dữ liệu" />}
        </div>
      );
    }

    return (
      <div ref={ref} className={rootClasses} style={style} {...rest}>
        {header && <div className="ds-list__header">{header}</div>}
        {content}
        {footer && <div className="ds-list__footer">{footer}</div>}
        {loadMore && <div className="ds-list__loadmore">{loadMore}</div>}
      </div>
    );
  }
) as unknown as (<T = any>(
  props: ListProps<T> & React.RefAttributes<HTMLDivElement>
) => React.ReactElement) & {
  displayName?: string;
  Item: typeof ListItem;
};

(List as any).displayName = 'List';
(List as any).Item = ListItem;
