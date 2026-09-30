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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BreadcrumbItem = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
exports.BreadcrumbItem = React.forwardRef(function BreadcrumbItem({ children, href, current = false, icon, className, ...rest }, ref) {
    const content = ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [icon && ((0, jsx_runtime_1.jsx)("span", { className: "ds-breadcrumb__icon", "aria-hidden": "true", children: icon })), (0, jsx_runtime_1.jsx)("span", { className: "ds-breadcrumb__label", children: children })] }));
    if (current) {
        return ((0, jsx_runtime_1.jsx)("span", { ref: ref, className: (0, clsx_1.default)('ds-breadcrumb__link', 'ds-breadcrumb__link--current', className), "aria-current": "page", ...rest, children: content }));
    }
    if (href) {
        return ((0, jsx_runtime_1.jsx)("a", { ref: ref, href: href, className: (0, clsx_1.default)('ds-breadcrumb__link', className), ...rest, children: content }));
    }
    return ((0, jsx_runtime_1.jsx)("span", { ref: ref, className: (0, clsx_1.default)('ds-breadcrumb__text', className), ...rest, children: content }));
});
exports.BreadcrumbItem.displayName = 'BreadcrumbItem';
//# sourceMappingURL=BreadcrumbItem.js.map