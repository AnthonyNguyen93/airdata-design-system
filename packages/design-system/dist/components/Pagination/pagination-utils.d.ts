export type PaginationItem = {
    type: 'page';
    value: number;
} | {
    type: 'ellipsis';
    key: string;
};
/**
 * Deterministic pagination page-range algorithm.
 * Guarantees steady element count across edge, middle, and boundary transitions
 * to prevent layout shifts during page changes.
 */
export declare function getPaginationItems(currentPage: number, totalPages: number, siblingCount?: number, boundaryCount?: number): PaginationItem[];
//# sourceMappingURL=pagination-utils.d.ts.map