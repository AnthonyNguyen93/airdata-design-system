import * as React from 'react';
export type TabsOrientation = 'horizontal' | 'vertical';
export type TabsActivationMode = 'automatic' | 'manual';
export type TabsSize = 'sm' | 'md' | 'lg';
export interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    orientation?: TabsOrientation;
    activationMode?: TabsActivationMode;
    size?: TabsSize;
    children: React.ReactNode;
    className?: string;
}
export interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    'aria-label'?: string;
    className?: string;
}
export interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    value: string;
    disabled?: boolean;
    icon?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
}
export interface TabsPanelProps extends React.HTMLAttributes<HTMLDivElement> {
    value: string;
    children: React.ReactNode;
    /**
     * By default, tabIndex is omitted so interactive children receive focus directly
     * without an extra container tab stop. Provide tabIndex={0} when the panel contains
     * static text or scrollable content that is not otherwise focusable (WAI-ARIA APG).
     */
    tabIndex?: number;
    className?: string;
}
//# sourceMappingURL=Tabs.types.d.ts.map