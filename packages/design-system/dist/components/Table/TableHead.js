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
exports.TableHead = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
/**
 * Temporary sort indicator icon component
 * Marked as temporary pending Phase 03A Iconography
 */
function TemporarySortIndicator({ direction }) {
    if (direction === 'asc') {
        return ((0, jsx_runtime_1.jsx)("svg", { className: "ds-table-sort-icon ds-table-sort-icon--asc", width: "14", height: "14", viewBox: "0 0 16 16", fill: "currentColor", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { d: "M8 4l4 5H4l4-5z" }) }));
    }
    if (direction === 'desc') {
        return ((0, jsx_runtime_1.jsx)("svg", { className: "ds-table-sort-icon ds-table-sort-icon--desc", width: "14", height: "14", viewBox: "0 0 16 16", fill: "currentColor", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { d: "M8 12L4 7h8l-4 5z" }) }));
    }
    // Unsorted / none state: dual neutral arrows
    return ((0, jsx_runtime_1.jsx)("svg", { className: "ds-table-sort-icon ds-table-sort-icon--none", width: "14", height: "14", viewBox: "0 0 16 16", fill: "currentColor", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { d: "M8 2.5l3 3.5H5l3-3.5zm0 11l-3-3.5h6l-3 3.5z" }) }));
}
exports.TableHead = React.forwardRef(function TableHead({ scope = 'col', align = 'start', sortable = false, sortDirection = 'none', onSort, sortButtonLabel, className, children, ...props }, ref) {
    const ariaSortValue = sortable
        ? sortDirection === 'asc'
            ? 'ascending'
            : sortDirection === 'desc'
                ? 'descending'
                : 'none'
        : undefined;
    const accessibleSortLabel = React.useMemo(() => {
        if (!sortable)
            return undefined;
        if (sortButtonLabel)
            return sortButtonLabel;
        if (typeof children === 'string') {
            const nextAction = sortDirection === 'asc'
                ? 'sắp xếp giảm dần'
                : sortDirection === 'desc'
                    ? 'hủy sắp xếp'
                    : 'sắp xếp tăng dần';
            return `${children} (${nextAction})`;
        }
        return undefined;
    }, [sortable, sortButtonLabel, children, sortDirection]);
    return ((0, jsx_runtime_1.jsx)("th", { ref: ref, scope: scope, "aria-sort": ariaSortValue, className: (0, clsx_1.default)('ds-table-head', align && `ds-table-cell--align-${align}`, sortable && 'ds-table-head--sortable', sortable && sortDirection !== 'none' && 'ds-table-head--sorted', className), ...props, children: sortable ? ((0, jsx_runtime_1.jsxs)("button", { type: "button", className: "ds-table-head-sort-button", onClick: onSort, "aria-label": accessibleSortLabel, children: [(0, jsx_runtime_1.jsx)("span", { className: "ds-table-head-label", children: children }), (0, jsx_runtime_1.jsx)("span", { className: "ds-table-head-sort-indicator", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)(TemporarySortIndicator, { direction: sortDirection }) })] })) : (children) }));
});
exports.TableHead.displayName = 'TableHead';
//# sourceMappingURL=TableHead.js.map