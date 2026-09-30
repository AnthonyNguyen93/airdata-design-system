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
Object.defineProperty(exports, "__esModule", { value: true });
exports.IconButton = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = require("clsx");
require("../Button/Button.css");
require("./IconButton.css");
/**
 * Airdata Design System — IconButton Component
 *
 * Compact square button for actions represented by an icon.
 * Enforces an accessible name via `aria-label` or `aria-labelledby`.
 *
 * Marked 'use client' to ensure robust event interception and activation suppression
 * across Next.js 14 App Router boundaries without serialization restrictions.
 */
exports.IconButton = React.forwardRef(function IconButton(props, ref) {
    const { variant = 'ghost', size = 'md', icon, loading = false, disabled = false, type = 'button', className, onClick, ...rest } = props;
    // Activity guard: suppress activation when disabled or actively loading
    const handleClick = (e) => {
        if (disabled || loading) {
            e.preventDefault();
            return;
        }
        onClick?.(e);
    };
    const buttonClasses = (0, clsx_1.clsx)('ds-button', 'ds-icon-button', `ds-button--${variant}`, `ds-button--${size}`, {
        'ds-button--loading': loading,
    }, className);
    return ((0, jsx_runtime_1.jsxs)("button", { ref: ref, ...rest, type: type, className: buttonClasses, disabled: disabled, "aria-busy": loading ? 'true' : rest['aria-busy'], onClick: handleClick, children: [(0, jsx_runtime_1.jsx)("span", { className: "ds-button__content", children: (0, jsx_runtime_1.jsx)("span", { className: "ds-button__icon", "aria-hidden": "true", children: icon }) }), loading && ((0, jsx_runtime_1.jsx)("span", { className: "ds-button__spinner-container", "aria-hidden": "true", children: (0, jsx_runtime_1.jsxs)("svg", { className: "ds-button__spinner", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "12", cy: "12", r: "10", strokeOpacity: "0.25" }), (0, jsx_runtime_1.jsx)("path", { d: "M12 2a10 10 0 0 1 10 10" })] }) }))] }));
});
exports.IconButton.displayName = 'IconButton';
//# sourceMappingURL=IconButton.js.map