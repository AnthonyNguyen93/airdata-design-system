"use strict";
'use client';
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Pagination = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const pagination_utils_1 = require("./pagination-utils");
const ChevronLeft = ((0, jsx_runtime_1.jsx)("svg", { width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", className: "ds-pagination__icon", children: (0, jsx_runtime_1.jsx)("path", { d: "M10 12l-4-4 4-4" }) }));
const ChevronRight = ((0, jsx_runtime_1.jsx)("svg", { width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", className: "ds-pagination__icon", children: (0, jsx_runtime_1.jsx)("path", { d: "M6 12l4-4-4-4" }) }));
exports.Pagination = React.forwardRef(function Pagination({ page, totalPages, onPageChange, siblingCount = 1, boundaryCount = 1, disabled = false, 'aria-label': ariaLabel = 'Pagination', className, ...rest }, ref) {
    const safeTotalPages = Math.max(1, Math.floor(totalPages || 1));
    const safeCurrentPage = Math.min(Math.max(1, Math.floor(page || 1)), safeTotalPages);
    const items = (0, pagination_utils_1.getPaginationItems)(safeCurrentPage, safeTotalPages, siblingCount, boundaryCount);
    const isPrevDisabled = disabled || safeCurrentPage <= 1;
    const isNextDisabled = disabled || safeCurrentPage >= safeTotalPages;
    const handlePageClick = (targetPage) => {
        if (disabled || targetPage === safeCurrentPage)
            return;
        onPageChange?.(targetPage);
    };
    const handlePrevClick = () => {
        if (isPrevDisabled)
            return;
        onPageChange?.(safeCurrentPage - 1);
    };
    const handleNextClick = () => {
        if (isNextDisabled)
            return;
        onPageChange?.(safeCurrentPage + 1);
    };
    return ((0, jsx_runtime_1.jsx)("nav", { ref: ref, role: "navigation", "aria-label": ariaLabel, className: (0, clsx_1.default)('ds-pagination', className), ...rest, children: (0, jsx_runtime_1.jsxs)("ul", { className: "ds-pagination__list", children: [(0, jsx_runtime_1.jsx)("li", { className: "ds-pagination__item", children: (0, jsx_runtime_1.jsx)("button", { type: "button", className: (0, clsx_1.default)('ds-pagination__btn', 'ds-pagination__btn--nav', 'ds-pagination__btn--prev'), "aria-label": "Previous page", "aria-disabled": isPrevDisabled || undefined, disabled: isPrevDisabled, onClick: handlePrevClick, children: ChevronLeft }) }), items.map((item, index) => {
                    if (item.type === 'ellipsis') {
                        return ((0, jsx_runtime_1.jsx)("li", { className: "ds-pagination__item", children: (0, jsx_runtime_1.jsx)("span", { className: "ds-pagination__ellipsis", "aria-hidden": "true", children: "\u2026" }) }, `ellipsis-${item.key}-${index}`));
                    }
                    const isCurrent = item.value === safeCurrentPage;
                    return ((0, jsx_runtime_1.jsx)("li", { className: "ds-pagination__item", children: (0, jsx_runtime_1.jsx)("button", { type: "button", className: (0, clsx_1.default)('ds-pagination__btn', 'ds-pagination__btn--page', isCurrent && 'ds-pagination__btn--active'), "aria-label": `Page ${item.value}`, "aria-current": isCurrent ? 'page' : undefined, disabled: disabled, onClick: () => handlePageClick(item.value), children: item.value }) }, `page-${item.value}`));
                }), (0, jsx_runtime_1.jsx)("li", { className: "ds-pagination__item", children: (0, jsx_runtime_1.jsx)("button", { type: "button", className: (0, clsx_1.default)('ds-pagination__btn', 'ds-pagination__btn--nav', 'ds-pagination__btn--next'), "aria-label": "Next page", "aria-disabled": isNextDisabled || undefined, disabled: isNextDisabled, onClick: handleNextClick, children: ChevronRight }) })] }) }));
});
exports.Pagination.displayName = 'Pagination';
//# sourceMappingURL=Pagination.js.map