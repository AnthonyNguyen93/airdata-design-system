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
exports.Radio = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = require("clsx");
const SelectionShell_1 = require("../_internal/SelectionShell");
require("./Radio.css");
/**
 * Airdata Design System — Radio Component
 *
 * Production-ready mutually exclusive selection control adhering to Phase 02A contract.
 * Uses a native `<input type="radio">` requiring both `name` and `value` props to ensure
 * accessible grouping and unambiguous form submission.
 */
exports.Radio = React.forwardRef(function Radio(props, ref) {
    const { id, name, value, size = 'md', label, helperText, required = false, disabled = false, className, controlClassName, ...rest } = props;
    // Development-only guard: Warn when a visible-label strategy is supplied but resolves to an empty/non-rendering value
    if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
        const labelVal = props.label;
        if ('label' in props &&
            (labelVal === null ||
                labelVal === undefined ||
                labelVal === false ||
                (typeof labelVal === 'string' && labelVal.trim() === ''))) {
            console.warn('[Airdata Design System] Radio: Provided `label` is empty or non-rendering. An accessible name must provide meaningful text for assistive technologies.');
        }
    }
    // Stable React 18 ID generation
    const reactId = React.useId();
    const controlId = id || reactId;
    const helperId = `${controlId}-helper`;
    // Merge consumer-provided aria-describedby with helper ID
    const describedByParts = [rest['aria-describedby'], helperText ? helperId : undefined]
        .filter(Boolean)
        .join(' ');
    const ariaDescribedBy = describedByParts
        ? Array.from(new Set(describedByParts.split(/\s+/))).join(' ')
        : undefined;
    const radioClasses = (0, clsx_1.clsx)('ds-radio', `ds-radio--${size}`, {
        'ds-radio--disabled': disabled,
    });
    return ((0, jsx_runtime_1.jsx)(SelectionShell_1.SelectionShell, { size: size, label: label, controlId: controlId, helperText: helperText, isInvalid: false, required: false, disabled: disabled, className: className, children: (0, jsx_runtime_1.jsxs)("span", { className: radioClasses, children: [(0, jsx_runtime_1.jsx)("input", { ref: ref, ...rest, id: controlId, type: "radio", name: name, value: value, disabled: disabled, required: required, "aria-describedby": ariaDescribedBy, className: (0, clsx_1.clsx)('ds-radio__input', controlClassName) }), (0, jsx_runtime_1.jsx)("span", { className: "ds-radio__indicator", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("span", { className: "ds-radio__dot" }) })] }) }));
});
exports.Radio.displayName = 'Radio';
//# sourceMappingURL=Radio.js.map