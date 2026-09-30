'use client';

import * as React from 'react';
import clsx from 'clsx';
import { TabsPanelProps } from './Tabs.types';
import { useTabsContext } from './TabsContext';

export const TabsPanel = React.forwardRef<HTMLDivElement, TabsPanelProps>(function TabsPanel(
  { value, children, className, tabIndex, ...rest },
  ref
) {
  const { value: activeValue, getTabTriggerId, getTabPanelId } = useTabsContext();

  const isSelected = activeValue === value;
  if (!isSelected) {
    return null;
  }

  const triggerId = getTabTriggerId(value);
  const panelId = getTabPanelId(value);

  return (
    <div
      ref={ref}
      role="tabpanel"
      id={panelId}
      aria-labelledby={triggerId}
      tabIndex={tabIndex}
      className={clsx('ds-tabs__panel', className)}
      {...rest}
    >
      {children}
    </div>
  );
});

TabsPanel.displayName = 'TabsPanel';
