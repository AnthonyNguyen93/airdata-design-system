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
exports.Empty = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const DefaultEmptyImage = () => ((0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 120 100", fill: "none", xmlns: "http://www.w3.org/2000/svg", "aria-hidden": "true", className: "ds-empty__default-svg", children: [(0, jsx_runtime_1.jsx)("ellipse", { cx: "60", cy: "88", rx: "48", ry: "7", fill: "#F1F5F9" }), (0, jsx_runtime_1.jsx)("ellipse", { cx: "60", cy: "88", rx: "34", ry: "4.5", fill: "#E2E8F0" }), (0, jsx_runtime_1.jsx)("path", { d: "M26 40C26 36.6863 28.6863 34 32 34H50.5C52.1287 34 53.6859 34.6622 54.8115 35.8354L58.5 39.6806C59.6256 40.8538 61.1828 41.516 62.8115 41.516H88C91.3137 41.516 94 44.2023 94 47.516V76C94 79.3137 91.3137 82 88 82H32C28.6863 82 26 79.3137 26 76V40Z", fill: "#CBD5E1" }), (0, jsx_runtime_1.jsx)("rect", { x: "36", y: "24", width: "48", height: "46", rx: "4", fill: "#FFFFFF", stroke: "#E2E8F0", strokeWidth: "1.5" }), (0, jsx_runtime_1.jsx)("line", { x1: "44", y1: "34", x2: "64", y2: "34", stroke: "#94A3B8", strokeWidth: "2.5", strokeLinecap: "round" }), (0, jsx_runtime_1.jsx)("line", { x1: "44", y1: "42", x2: "76", y2: "42", stroke: "#CBD5E1", strokeWidth: "2", strokeLinecap: "round" }), (0, jsx_runtime_1.jsx)("line", { x1: "44", y1: "49", x2: "70", y2: "49", stroke: "#E2E8F0", strokeWidth: "2", strokeLinecap: "round" }), (0, jsx_runtime_1.jsx)("path", { d: "M24 48C24 45.7909 25.7909 44 28 44H92C94.2091 44 96 45.7909 96 48L92.5 78.5C92.2 81 90.2 83 87.7 83H32.3C29.8 83 27.8 81 27.5 78.5L24 48Z", fill: "#E2E8F0" }), (0, jsx_runtime_1.jsx)("path", { d: "M27.5 78.5L24 48C24 45.7909 25.7909 44 28 44H92C94.2091 44 96 45.7909 96 48L92.5 78.5C92.2 81 90.2 83 87.7 83H32.3C29.8 83 27.8 81 27.5 78.5Z", stroke: "#CBD5E1", strokeWidth: "1.5" }), (0, jsx_runtime_1.jsx)("circle", { cx: "60", cy: "62", r: "7", fill: "#FFFFFF", stroke: "#16610E", strokeWidth: "1.5" }), (0, jsx_runtime_1.jsx)("circle", { cx: "60", cy: "62", r: "3.5", fill: "#16610E" })] }));
exports.Empty = React.forwardRef(function Empty({ message = 'Chưa có dữ liệu', description, image, imageStyle, extra, className, children, ...rest }, ref) {
    const renderedImage = image !== undefined ? image : (0, jsx_runtime_1.jsx)(DefaultEmptyImage, {});
    return ((0, jsx_runtime_1.jsxs)("div", { ref: ref, className: (0, clsx_1.default)('ds-empty', className), ...rest, children: [renderedImage && ((0, jsx_runtime_1.jsx)("div", { className: "ds-empty__image", style: imageStyle, children: renderedImage })), message && (0, jsx_runtime_1.jsx)("p", { className: "ds-empty__message", children: message }), description && (0, jsx_runtime_1.jsx)("p", { className: "ds-empty__description", children: description }), extra && (0, jsx_runtime_1.jsx)("div", { className: "ds-empty__extra", children: extra }), children && (0, jsx_runtime_1.jsx)("div", { className: "ds-empty__content", children: children })] }));
});
exports.Empty.displayName = 'Empty';
//# sourceMappingURL=Empty.js.map