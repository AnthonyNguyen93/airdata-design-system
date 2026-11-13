"use strict";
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
exports.Result = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
function SuccessCircleIcon() {
    return ((0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 72 72", fill: "none", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "36", cy: "36", r: "34", stroke: "currentColor", strokeWidth: "4" }), (0, jsx_runtime_1.jsx)("path", { d: "M23 36.5L32 45.5L49 28.5", stroke: "currentColor", strokeWidth: "4.5", strokeLinecap: "round", strokeLinejoin: "round" })] }));
}
function ErrorCircleIcon() {
    return ((0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 72 72", fill: "none", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "36", cy: "36", r: "34", stroke: "currentColor", strokeWidth: "4" }), (0, jsx_runtime_1.jsx)("path", { d: "M26 26L46 46M46 26L26 46", stroke: "currentColor", strokeWidth: "4.5", strokeLinecap: "round", strokeLinejoin: "round" })] }));
}
function WarningCircleIcon() {
    return ((0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 72 72", fill: "none", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "36", cy: "36", r: "34", stroke: "currentColor", strokeWidth: "4" }), (0, jsx_runtime_1.jsx)("path", { d: "M36 22V38", stroke: "currentColor", strokeWidth: "4.5", strokeLinecap: "round" }), (0, jsx_runtime_1.jsx)("circle", { cx: "36", cy: "49", r: "2.75", fill: "currentColor" })] }));
}
function InfoCircleIcon() {
    return ((0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 72 72", fill: "none", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "36", cy: "36", r: "34", stroke: "currentColor", strokeWidth: "4" }), (0, jsx_runtime_1.jsx)("circle", { cx: "36", cy: "23", r: "2.75", fill: "currentColor" }), (0, jsx_runtime_1.jsx)("path", { d: "M36 32V49", stroke: "currentColor", strokeWidth: "4.5", strokeLinecap: "round" })] }));
}
function renderDefaultIcon(status) {
    switch (status) {
        case 'success':
            return (0, jsx_runtime_1.jsx)(SuccessCircleIcon, {});
        case 'error':
            return (0, jsx_runtime_1.jsx)(ErrorCircleIcon, {});
        case 'warning':
            return (0, jsx_runtime_1.jsx)(WarningCircleIcon, {});
        case 'info':
            return (0, jsx_runtime_1.jsx)(InfoCircleIcon, {});
        case '404':
            return (0, jsx_runtime_1.jsx)("span", { className: "ds-result__icon--code", children: "404" });
        case '403':
            return (0, jsx_runtime_1.jsx)("span", { className: "ds-result__icon--code", children: "403" });
        case '500':
            return (0, jsx_runtime_1.jsx)("span", { className: "ds-result__icon--code", children: "500" });
        default:
            return (0, jsx_runtime_1.jsx)(InfoCircleIcon, {});
    }
}
exports.Result = React.forwardRef(({ status = 'info', title, subTitle, icon, extra, children, className, style, role, ...restProps }, ref) => {
    const resultClasses = [
        'ds-result',
        `ds-result--${status}`,
        className,
    ]
        .filter(Boolean)
        .join(' ');
    const iconNode = icon !== undefined ? icon : renderDefaultIcon(status);
    return ((0, jsx_runtime_1.jsxs)("div", { ref: ref, className: resultClasses, style: style, role: role, ...restProps, children: [iconNode && (0, jsx_runtime_1.jsx)("div", { className: "ds-result__icon", "aria-hidden": "true", children: iconNode }), title && (0, jsx_runtime_1.jsx)("h2", { className: "ds-result__title", children: title }), subTitle && (0, jsx_runtime_1.jsx)("div", { className: "ds-result__subtitle", children: subTitle }), extra && (0, jsx_runtime_1.jsx)("div", { className: "ds-result__extra", children: extra }), children && (0, jsx_runtime_1.jsx)("div", { className: "ds-result__content", children: children })] }));
});
exports.Result.displayName = 'Result';
//# sourceMappingURL=Result.js.map