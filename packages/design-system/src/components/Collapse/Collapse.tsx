import * as React from 'react';
import {
  CollapseProps,
  CollapsePanelProps,
  CollapseActiveKey,
  CollapseItemType,
} from './Collapse.types';

function ChevronRightIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.5 2.5L8 6L4.5 9.5" />
    </svg>
  );
}

function normalizeActiveKeys(keyInput?: CollapseActiveKey): (string | number)[] {
  if (keyInput === undefined || keyInput === null) return [];
  if (Array.isArray(keyInput)) return keyInput;
  return [keyInput];
}

export const CollapsePanel: React.FC<CollapsePanelProps> = ({ children }) => {
  return <>{children}</>;
};

CollapsePanel.displayName = 'CollapsePanel';

export const Collapse = React.forwardRef<HTMLDivElement, CollapseProps>(
  (
    {
      items,
      children,
      activeKey: controlledActiveKey,
      defaultActiveKey,
      onChange,
      accordion = false,
      borderless = false,
      expandIconPosition = 'start',
      expandIcon,
      className,
      style,
      ...restProps
    },
    ref
  ) => {
    const isControlled = controlledActiveKey !== undefined;
    const [uncontrolledKeys, setUncontrolledKeys] = React.useState<(string | number)[]>(() =>
      normalizeActiveKeys(defaultActiveKey)
    );

    const activeKeys = isControlled ? normalizeActiveKeys(controlledActiveKey) : uncontrolledKeys;
    const baseId = React.useId();

    const handleToggle = (key: string | number, disabled?: boolean) => {
      if (disabled) return;

      let nextKeys: (string | number)[];
      const isAlreadyActive = activeKeys.includes(key);

      if (accordion) {
        nextKeys = isAlreadyActive ? [] : [key];
      } else {
        if (isAlreadyActive) {
          nextKeys = activeKeys.filter((k) => k !== key);
        } else {
          nextKeys = [...activeKeys, key];
        }
      }

      if (!isControlled) {
        setUncontrolledKeys(nextKeys);
      }

      const reportedKey = accordion ? (nextKeys[0] !== undefined ? nextKeys[0] : '') : nextKeys;
      onChange?.(reportedKey);
    };

    // Chuẩn hóa danh sách các item từ props items hoặc từ children <Collapse.Panel>
    const normalizedItems = React.useMemo<CollapseItemType[]>(() => {
      if (items && Array.isArray(items)) {
        return items;
      }

      const extracted: CollapseItemType[] = [];
      React.Children.forEach(children, (child, index) => {
        if (React.isValidElement<CollapsePanelProps>(child)) {
          const itemKey = child.key !== null && child.key !== undefined ? child.key : String(index);
          extracted.push({
            key: itemKey,
            label: child.props.header,
            children: child.props.children,
            disabled: child.props.disabled,
            extra: child.props.extra,
            showArrow: child.props.showArrow,
            className: child.props.className,
            style: child.props.style,
          });
        }
      });
      return extracted;
    }, [items, children]);

    const rootClasses = [
      'ds-collapse',
      borderless ? 'ds-collapse--borderless' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div ref={ref} className={rootClasses} style={style} {...restProps}>
        {normalizedItems.map((item, index) => {
          const itemKey = item.key !== undefined ? item.key : String(index);
          const isOpen = activeKeys.includes(itemKey);
          const headerId = `collapse-header-${baseId}-${index}`;
          const panelId = `collapse-panel-${baseId}-${index}`;
          const showArrow = item.showArrow !== false;

          const itemClasses = [
            'ds-collapse-item',
            isOpen ? 'ds-collapse-item--active' : '',
            item.disabled ? 'ds-collapse-item--disabled' : '',
            item.className,
          ]
            .filter(Boolean)
            .join(' ');

          const headerButtonClasses = [
            'ds-collapse-header',
            expandIconPosition === 'end' ? 'ds-collapse-header--icon-end' : '',
          ]
            .filter(Boolean)
            .join(' ');

          const arrowClasses = [
            'ds-collapse-arrow',
            isOpen ? 'ds-collapse-arrow--expanded' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div key={itemKey} className={itemClasses} style={item.style}>
              <div className="ds-collapse-header-wrap">
                <button
                  type="button"
                  id={headerId}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  disabled={item.disabled}
                  className={headerButtonClasses}
                  onClick={() => handleToggle(itemKey, item.disabled)}
                >
                  {showArrow && (
                    <span className={arrowClasses} aria-hidden="true">
                      {expandIcon ? (
                        expandIcon({ isOpen, disabled: item.disabled })
                      ) : (
                        <ChevronRightIcon />
                      )}
                    </span>
                  )}
                  <span className="ds-collapse-title">{item.label}</span>
                </button>
                {item.extra && <div className="ds-collapse-extra">{item.extra}</div>}
              </div>
              <div
                id={panelId}
                role="region"
                aria-labelledby={headerId}
                hidden={!isOpen}
                className={`ds-collapse-content ${
                  isOpen ? 'ds-collapse-content--open' : 'ds-collapse-content--closed'
                }`}
              >
                <div className="ds-collapse-content-box">{item.children}</div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }
) as React.ForwardRefExoticComponent<
  CollapseProps & React.RefAttributes<HTMLDivElement>
> & {
  Panel: React.FC<CollapsePanelProps>;
};

Collapse.displayName = 'Collapse';
Collapse.Panel = CollapsePanel;

