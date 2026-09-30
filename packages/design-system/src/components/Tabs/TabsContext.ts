'use client';

import * as React from 'react';
import { TabsActivationMode, TabsOrientation, TabsSize } from './Tabs.types';

export interface TabItemMeta {
  value: string;
  disabled?: boolean;
  element: HTMLButtonElement | null;
}

export interface TabsContextValue {
  value: string;
  setValue: (value: string) => void;
  focusedValue: string;
  setFocusedValue: (value: string) => void;
  orientation: TabsOrientation;
  activationMode: TabsActivationMode;
  size: TabsSize;
  baseId: string;
  registerTab: (item: TabItemMeta) => void;
  unregisterTab: (value: string) => void;
  getTabTriggerId: (value: string) => string;
  getTabPanelId: (value: string) => string;
}

export const TabsContext = React.createContext<TabsContextValue | null>(null);

export function useTabsContext(): TabsContextValue {
  const context = React.useContext(TabsContext);
  if (!context) {
    throw new Error('Tabs compound components must be rendered inside a <Tabs> container');
  }
  return context;
}
