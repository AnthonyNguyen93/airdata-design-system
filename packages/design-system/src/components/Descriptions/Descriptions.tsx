import React from 'react';
import {
  DescriptionsProps,
  DescriptionsItemProps,
  DescriptionsItemType,
} from './Descriptions.types';

export const DescriptionsItem: React.FC<DescriptionsItemProps> = () => null;
DescriptionsItem.displayName = 'DescriptionsItem';

interface InternalItem {
  key: string | number;
  label?: React.ReactNode;
  span: number;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export const Descriptions = React.forwardRef<HTMLDivElement, DescriptionsProps>(
  (
    {
      title,
      extra,
      layout = 'horizontal',
      size = 'medium',
      bordered = false,
      column = 3,
      colon = true,
      items,
      children,
      className,
      style,
      ...rest
    },
    ref
  ) => {
    // 1. Gather all items either from `items` prop or React children
    const resolvedItems: InternalItem[] = [];

    if (items && items.length > 0) {
      items.forEach((item, index) => {
        resolvedItems.push({
          key: item.key ?? `item-${index}`,
          label: item.label,
          span: Math.max(1, Math.min(item.span ?? 1, column)),
          children: item.children,
          className: item.className,
          style: item.style,
        });
      });
    } else if (children) {
      React.Children.forEach(children, (child, index) => {
        if (!React.isValidElement(child)) return;
        const childProps = child.props as DescriptionsItemProps;
        resolvedItems.push({
          key: child.key ?? `child-${index}`,
          label: childProps.label,
          span: Math.max(1, Math.min(childProps.span ?? 1, column)),
          children: childProps.children,
          className: childProps.className,
          style: childProps.style,
        });
      });
    }

    // 2. Chunk items into rows respecting column limit
    const rows: InternalItem[][] = [];
    let currentRow: InternalItem[] = [];
    let currentSpan = 0;

    resolvedItems.forEach((item) => {
      if (currentSpan + item.span > column) {
        if (currentRow.length > 0) {
          rows.push(currentRow);
          currentRow = [];
          currentSpan = 0;
        }
      }
      currentRow.push(item);
      currentSpan += item.span;
      if (currentSpan >= column) {
        rows.push(currentRow);
        currentRow = [];
        currentSpan = 0;
      }
    });

    if (currentRow.length > 0) {
      // Expand last item of last row to fill remaining columns if needed
      const lastItem = currentRow[currentRow.length - 1];
      const remainingSpan = column - currentSpan;
      if (remainingSpan > 0 && lastItem) {
        lastItem.span += remainingSpan;
      }
      rows.push(currentRow);
    }

    // 3. Class names
    const sizeClass = size === 'small' ? 'ds-descriptions--sm' : 'ds-descriptions--md';
    const layoutClass = `ds-descriptions--${layout}`;
    const borderedClass = bordered ? 'ds-descriptions--bordered' : '';
    const rootClasses = ['ds-descriptions', sizeClass, layoutClass, borderedClass, className]
      .filter(Boolean)
      .join(' ');

    const showColon = colon && layout === 'horizontal' && !bordered;

    return (
      <div ref={ref} className={rootClasses} style={style} {...rest}>
        {(title || extra) && (
          <div className="ds-descriptions__header">
            {title && <div className="ds-descriptions__title">{title}</div>}
            {extra && <div className="ds-descriptions__extra">{extra}</div>}
          </div>
        )}
        <dl className="ds-descriptions__view">
          {rows.map((row, rowIndex) => (
            <div key={`row-${rowIndex}`} className="ds-descriptions__row">
              {row.map((item) => {
                const itemWidthPercent = `${(item.span / column) * 100}%`;
                const itemClasses = ['ds-descriptions__item', item.className]
                  .filter(Boolean)
                  .join(' ');

                const labelClasses = [
                  'ds-descriptions__item-label',
                  showColon ? 'ds-descriptions__item-label--colon' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <div
                    key={item.key}
                    className={itemClasses}
                    style={{
                      flex: `0 0 ${itemWidthPercent}`,
                      maxWidth: itemWidthPercent,
                      ...item.style,
                    }}
                  >
                    {item.label !== undefined && item.label !== null && (
                      <dt className={labelClasses}>{item.label}</dt>
                    )}
                    <dd className="ds-descriptions__item-content">{item.children}</dd>
                  </div>
                );
              })}
            </div>
          ))}
        </dl>
      </div>
    );
  }
) as React.ForwardRefExoticComponent<
  DescriptionsProps & React.RefAttributes<HTMLDivElement>
> & {
  Item: typeof DescriptionsItem;
};

Descriptions.displayName = 'Descriptions';
Descriptions.Item = DescriptionsItem;
