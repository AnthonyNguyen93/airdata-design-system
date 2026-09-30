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
exports.Breadcrumb = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const DefaultChevron = ((0, jsx_runtime_1.jsx)("svg", { width: "14", height: "14", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", className: "ds-breadcrumb__separator-icon", children: (0, jsx_runtime_1.jsx)("path", { d: "M6 12l4-4-4-4" }) }));
exports.Breadcrumb = React.forwardRef(function Breadcrumb({ children, separator = DefaultChevron, 'aria-label': ariaLabel = 'Breadcrumb', className, ...rest }, ref) {
    const validChildren = React.Children.toArray(children).filter(React.isValidElement);
    return ((0, jsx_runtime_1.jsx)("nav", { ref: ref, "aria-label": ariaLabel, className: (0, clsx_1.default)('ds-breadcrumb', className), ...rest, children: (0, jsx_runtime_1.jsx)("ol", { className: "ds-breadcrumb__list", children: validChildren.map((child, index) => {
                const isLast = index === validChildren.length - 1;
                return ((0, jsx_runtime_1.jsxs)("li", { className: "ds-breadcrumb__item", children: [child, !isLast && ((0, jsx_runtime_1.jsx)("span", { className: "ds-breadcrumb__separator", "aria-hidden": "true", children: separator }))] }, child.key ?? index));
            }) }) }));
});
exports.Breadcrumb.displayName = 'Breadcrumb';
//# sourceMappingURL=Breadcrumb.js.map