export type PaginationItem =
  | { type: 'page'; value: number }
  | { type: 'ellipsis'; key: string };

function range(start: number, end: number): number[] {
  if (start > end) return [];
  const length = end - start + 1;
  return Array.from({ length }, (_, i) => start + i);
}

/**
 * Deterministic pagination page-range algorithm.
 * Guarantees steady element count across edge, middle, and boundary transitions
 * to prevent layout shifts during page changes.
 */
export function getPaginationItems(
  currentPage: number,
  totalPages: number,
  siblingCount: number = 1,
  boundaryCount: number = 1
): PaginationItem[] {
  const safeTotal = Math.max(1, Math.floor(totalPages || 1));
  const safeCurrent = Math.min(Math.max(1, Math.floor(currentPage || 1)), safeTotal);

  // Total visible slots if all pages fit without ellipsis
  const totalSlots = boundaryCount * 2 + siblingCount * 2 + 3;

  if (safeTotal <= totalSlots) {
    return range(1, safeTotal).map((page) => ({ type: 'page', value: page }));
  }

  const leftSibling = Math.max(safeCurrent - siblingCount, boundaryCount + 1);
  const rightSibling = Math.min(safeCurrent + siblingCount, safeTotal - boundaryCount);

  const shouldShowLeftEllipsis = leftSibling > boundaryCount + 2;
  const shouldShowRightEllipsis = rightSibling < safeTotal - (boundaryCount + 1);

  const startBoundaries = range(1, boundaryCount);
  const endBoundaries = range(safeTotal - boundaryCount + 1, safeTotal);

  // Case 1: Only right ellipsis is shown (near start)
  if (!shouldShowLeftEllipsis && shouldShowRightEllipsis) {
    const leftRangeCount = boundaryCount + siblingCount * 2 + 2;
    const leftPages = range(1, leftRangeCount);
    return [
      ...leftPages.map((page) => ({ type: 'page' as const, value: page })),
      { type: 'ellipsis' as const, key: 'right-ellipsis' },
      ...endBoundaries.map((page) => ({ type: 'page' as const, value: page })),
    ];
  }

  // Case 2: Only left ellipsis is shown (near end)
  if (shouldShowLeftEllipsis && !shouldShowRightEllipsis) {
    const rightRangeCount = boundaryCount + siblingCount * 2 + 2;
    const rightPages = range(safeTotal - rightRangeCount + 1, safeTotal);
    return [
      ...startBoundaries.map((page) => ({ type: 'page' as const, value: page })),
      { type: 'ellipsis' as const, key: 'left-ellipsis' },
      ...rightPages.map((page) => ({ type: 'page' as const, value: page })),
    ];
  }

  // Case 3: Both left and right ellipsis are shown (middle)
  return [
    ...startBoundaries.map((page) => ({ type: 'page' as const, value: page })),
    { type: 'ellipsis' as const, key: 'left-ellipsis' },
    ...range(leftSibling, rightSibling).map((page) => ({ type: 'page' as const, value: page })),
    { type: 'ellipsis' as const, key: 'right-ellipsis' },
    ...endBoundaries.map((page) => ({ type: 'page' as const, value: page })),
  ];
}
