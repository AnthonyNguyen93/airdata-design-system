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
exports.Alert = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
function renderDefaultIcon(variant) {
    switch (variant) {
        case 'success':
            return ((0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 20 20", fill: "currentColor", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { fillRule: "evenodd", d: "M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z", clipRule: "evenodd" }) }));
        case 'warning':
            return ((0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 20 20", fill: "currentColor", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { fillRule: "evenodd", d: "M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z", clipRule: "evenodd" }) }));
        case 'error':
            return ((0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 20 20", fill: "currentColor", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { fillRule: "evenodd", d: "M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z", clipRule: "evenodd" }) }));
        case 'info':
        default:
            return ((0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 20 20", fill: "currentColor", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { fillRule: "evenodd", d: "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.247.25v3.5a.25.25 0 01-.247.25H9a.75.75 0 000 1.5h2a.75.75 0 000-1.5h-.253a.25.25 0 01-.247-.25v-4.25A.75.75 0 009.75 9H9z", clipRule: "evenodd" }) }));
    }
}
exports.Alert = React.forwardRef(function Alert({ variant = 'info', title, children, icon, action, dismissible = false, onDismiss, className, role, ...rest }, ref) {
    if (process.env.NODE_ENV !== 'production' && dismissible && !onDismiss) {
        console.warn('[Airdata Design System] Alert: `dismissible={true}` was provided without an `onDismiss` handler.');
    }
    // Ordinary semantic container by default to prevent over-announcing static content.
    // Consumers can explicitly provide role="status" (polite) or role="alert" (assertive) when dynamically announcing.
    // Determine effective icon
    const resolvedIcon = icon === null ? null : (icon ?? renderDefaultIcon(variant));
    return ((0, jsx_runtime_1.jsxs)("div", { ref: ref, role: role, className: (0, clsx_1.default)('ds-alert', `ds-alert--${variant}`, className), ...rest, children: [resolvedIcon && ((0, jsx_runtime_1.jsx)("span", { className: "ds-alert__icon", "aria-hidden": "true", children: resolvedIcon })), (0, jsx_runtime_1.jsxs)("div", { className: "ds-alert__content", children: [title && (0, jsx_runtime_1.jsx)("div", { className: "ds-alert__title", children: title }), children && (0, jsx_runtime_1.jsx)("div", { className: "ds-alert__body", children: children }), action && (0, jsx_runtime_1.jsx)("div", { className: "ds-alert__action", children: action })] }), dismissible && ((0, jsx_runtime_1.jsx)("button", { type: "button", className: "ds-alert__dismiss", "aria-label": "Dismiss alert", onClick: onDismiss, children: (0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 24 24", width: "16", height: "16", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("line", { x1: "18", y1: "6", x2: "6", y2: "18" }), (0, jsx_runtime_1.jsx)("line", { x1: "6", y1: "6", x2: "18", y2: "18" })] }) }))] }));
});
exports.Alert.displayName = 'Alert';
//# sourceMappingURL=Alert.js.map