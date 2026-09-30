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
exports.Spinner = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
exports.Spinner = React.forwardRef(function Spinner({ size = 'md', label, className, role, 'aria-hidden': ariaHiddenProp, ...rest }, ref) {
    const hasLabel = Boolean(label && label.trim().length > 0);
    // If label is provided, expose status live region; otherwise mark decorative
    const resolvedRole = role ?? (hasLabel ? 'status' : undefined);
    const resolvedAriaHidden = ariaHiddenProp ?? (hasLabel ? undefined : true);
    return ((0, jsx_runtime_1.jsxs)("span", { ref: ref, role: resolvedRole, "aria-live": hasLabel ? 'polite' : undefined, "aria-hidden": resolvedAriaHidden, className: (0, clsx_1.default)('ds-spinner', `ds-spinner--${size}`, className), ...rest, children: [(0, jsx_runtime_1.jsx)("span", { className: "ds-spinner__ring", "aria-hidden": "true" }), hasLabel && ((0, jsx_runtime_1.jsx)("span", { className: "ds-spinner__sr-only", children: label }))] }));
});
exports.Spinner.displayName = 'Spinner';
//# sourceMappingURL=Spinner.js.map