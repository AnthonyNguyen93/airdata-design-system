import * as React from 'react';
export interface PaginationProps extends React.HTMLAttributes<HTMLElement> {
    page: number;
    totalPages: number;
    onPageChange?: (page: number) => void;
    siblingCount?: number;
    boundaryCount?: number;
    disabled?: boolean;
    'aria-label'?: string;
    className?: string;
}
//# sourceMappingURL=Pagination.types.d.ts.map