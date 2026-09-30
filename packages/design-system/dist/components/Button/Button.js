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
exports.Button = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = require("clsx");
require("./Button.css");
/**
 * Airdata Design System — Button Component
 *
 * Production-ready action component adhering to the Phase 02A accessibility contract.
 * Renders a native `<button>` element with safe default `type="button"`, token-driven
 * variants, and distinct loading and disabled state semantics.
 *
 * Designed as a clean library primitive compatible with both Server and Client Components.
 */
exports.Button = React.forwardRef(function Button({ variant = 'secondary', size = 'md', leadingIcon, trailingIcon, loading = false, fullWidth = false, disabled = false, type = 'button', className, children, onClick, ...rest }, ref) {
    // Activity guard: suppress activation when disabled or actively loading
    const handleClick = (e) => {
        if (disabled || loading) {
            e.preventDefault();
            return;
        }
        onClick?.(e);
    };
    const buttonClasses = (0, clsx_1.clsx)('ds-button', `ds-button--${variant}`, `ds-button--${size}`, {
        'ds-button--loading': loading,
        'ds-button--full-width': fullWidth,
    }, className);
    return ((0, jsx_runtime_1.jsxs)("button", { ref: ref, ...rest, type: type, className: buttonClasses, disabled: disabled, "aria-busy": loading ? 'true' : rest['aria-busy'], onClick: handleClick, children: [(0, jsx_runtime_1.jsxs)("span", { className: "ds-button__content", children: [leadingIcon && ((0, jsx_runtime_1.jsx)("span", { className: "ds-button__icon ds-button__icon--leading", "aria-hidden": "true", children: leadingIcon })), children && (0, jsx_runtime_1.jsx)("span", { className: "ds-button__label", children: children }), trailingIcon && ((0, jsx_runtime_1.jsx)("span", { className: "ds-button__icon ds-button__icon--trailing", "aria-hidden": "true", children: trailingIcon }))] }), loading && ((0, jsx_runtime_1.jsx)("span", { className: "ds-button__spinner-container", "aria-hidden": "true", children: (0, jsx_runtime_1.jsxs)("svg", { className: "ds-button__spinner", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "12", cy: "12", r: "10", strokeOpacity: "0.25" }), (0, jsx_runtime_1.jsx)("path", { d: "M12 2a10 10 0 0 1 10 10" })] }) }))] }));
});
exports.Button.displayName = 'Button';
//# sourceMappingURL=Button.js.map