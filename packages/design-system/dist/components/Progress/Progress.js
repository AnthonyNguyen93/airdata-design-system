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
exports.Progress = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
exports.Progress = React.forwardRef(function Progress({ value, max = 100, label, showValue = false, size = 'md', variant = 'brand', className, 'aria-label': ariaLabelProp, 'aria-labelledby': ariaLabelledByProp, ...rest }, ref) {
    // Validate and clamp max
    let safeMax = 100;
    if (typeof max === 'number' && max > 0) {
        safeMax = max;
    }
    else if (process.env.NODE_ENV !== 'production') {
        console.warn(`[Airdata Design System] Progress: \`max\` must be a positive number greater than 0. Received: ${max}. Falling back to 100.`);
    }
    // Clamp current value safely
    const clampedValue = Math.min(Math.max(0, value), safeMax);
    const percentage = Math.round((clampedValue / safeMax) * 100);
    // Generate unique accessible label ID if label is supplied
    const reactId = React.useId();
    const labelId = `ds-progress-label-${reactId}`;
    const effectiveLabelledBy = ariaLabelledByProp ?? (label ? labelId : undefined);
    return ((0, jsx_runtime_1.jsxs)("div", { ref: ref, className: (0, clsx_1.default)('ds-progress', `ds-progress--${size}`, `ds-progress--${variant}`, className), ...rest, children: [(label || showValue) && ((0, jsx_runtime_1.jsxs)("div", { className: "ds-progress__header", children: [label && ((0, jsx_runtime_1.jsx)("span", { id: labelId, className: "ds-progress__label", children: label })), showValue && (0, jsx_runtime_1.jsxs)("span", { className: "ds-progress__value", children: [percentage, "%"] })] })), (0, jsx_runtime_1.jsx)("div", { role: "progressbar", "aria-valuenow": clampedValue, "aria-valuemin": 0, "aria-valuemax": safeMax, "aria-valuetext": `${percentage}%`, "aria-label": ariaLabelProp, "aria-labelledby": effectiveLabelledBy, className: "ds-progress__track", children: (0, jsx_runtime_1.jsx)("div", { className: "ds-progress__fill", style: { width: `${percentage}%` } }) })] }));
});
exports.Progress.displayName = 'Progress';
//# sourceMappingURL=Progress.js.map