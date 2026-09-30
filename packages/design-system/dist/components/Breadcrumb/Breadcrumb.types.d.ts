import * as React from 'react';
export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
    children: React.ReactNode;
    separator?: React.ReactNode;
    'aria-label'?: string;
    className?: string;
}
export interface BreadcrumbItemProps extends React.HTMLAttributes<HTMLElement> {
    children: React.ReactNode;
    href?: string;
    current?: boolean;
    icon?: React.ReactNode;
    className?: string;
}
//# sourceMappingURL=Breadcrumb.types.d.ts.map