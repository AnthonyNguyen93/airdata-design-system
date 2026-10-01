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
exports.Table = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const TableContext_1 = require("./TableContext");
exports.Table = React.forwardRef(function Table({ size = 'md', density = 'comfortable', striped = false, hoverable = true, stickyHeader = false, className, children, ...props }, ref) {
    const contextValue = React.useMemo(() => ({
        size,
        density,
        striped,
        hoverable,
        stickyHeader,
    }), [size, density, striped, hoverable, stickyHeader]);
    return ((0, jsx_runtime_1.jsx)(TableContext_1.TableContext.Provider, { value: contextValue, children: (0, jsx_runtime_1.jsx)("table", { ref: ref, className: (0, clsx_1.default)('ds-table', `ds-table--${size}`, `ds-table--${density}`, striped && 'ds-table--striped', hoverable && 'ds-table--hoverable', stickyHeader && 'ds-table--sticky-header', className), ...props, children: children }) }));
});
exports.Table.displayName = 'Table';
//# sourceMappingURL=Table.js.map