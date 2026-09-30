'use client';

import * as React from 'react';
import clsx from 'clsx';
import { TabsProps } from './Tabs.types';
import { TabItemMeta, TabsContext, TabsContextValue } from './TabsContext';

export const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  {
    value: controlledValue,
    defaultValue,
    onValueChange,
    orientation = 'horizontal',
    activationMode = 'automatic',
    size = 'md',
    children,
    className,
    ...rest
  },
  ref
) {
  const isControlled = controlledValue !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = React.useState<string>(defaultValue ?? '');
  const currentValue = isControlled ? controlledValue : uncontrolledValue;
  const [focusedValue, setFocusedValue] = React.useState<string>(currentValue);

  const reactId = React.useId();
  // Strip colons from React 18 useId for clean HTML-safe IDs
  const baseId = `ds-tabs-${reactId.replace(/:/g, '')}`;

  const tabsRef = React.useRef<TabItemMeta[]>([]);

  const registerTab = React.useCallback((item: TabItemMeta) => {
    const existingIndex = tabsRef.current.findIndex((t) => t.value === item.value);
    if (existingIndex >= 0) {
      tabsRef.current[existingIndex] = item;
    } else {
      tabsRef.current.push(item);
    }
    // Set initial value if neither value nor defaultValue was set
    setUncontrolledValue((prev) => (prev ? prev : item.value));
  }, []);

  const unregisterTab = React.useCallback((val: string) => {
    tabsRef.current = tabsRef.current.filter((t) => t.value !== val);
  }, []);

  const setValue = React.useCallback(
    (newValue: string) => {
      if (!isControlled) {
        setUncontrolledValue(newValue);
      }
      setFocusedValue(newValue);
      onValueChange?.(newValue);
    },
    [isControlled, onValueChange]
  );

  const getTabTriggerId = React.useCallback(
    (val: string) => `${baseId}-tab-${val}`,
    [baseId]
  );

  const getTabPanelId = React.useCallback(
    (val: string) => `${baseId}-panel-${val}`,
    [baseId]
  );

  const contextValue = React.useMemo<TabsContextValue>(
    () => ({
      value: currentValue,
      setValue,
      focusedValue,
      setFocusedValue,
      orientation,
      activationMode,
      size,
      baseId,
      registerTab,
      unregisterTab,
      getTabTriggerId,
      getTabPanelId,
    }),
    [
      currentValue,
      setValue,
      focusedValue,
      orientation,
      activationMode,
      size,
      baseId,
      registerTab,
      unregisterTab,
      getTabTriggerId,
      getTabPanelId,
    ]
  );

  return (
    <TabsContext.Provider value={contextValue}>
      <div
        ref={ref}
        className={clsx(
          'ds-tabs',
          `ds-tabs--${orientation}`,
          `ds-tabs--${size}`,
          className
        )}
        data-orientation={orientation}
        {...rest}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
});

Tabs.displayName = 'Tabs';
