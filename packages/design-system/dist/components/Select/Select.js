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
exports.Select = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = require("clsx");
const FieldShell_1 = require("../_internal/FieldShell");
require("./Select.css");
/**
 * Airdata Design System — Select Component
 *
 * Production-ready native single-select primitive adhering to Phase 02A accessibility contract.
 * Semantic root is a real HTML <select> element with native <option> and <optgroup> children.
 * Min-height geometry matches locked Input and Button tiers (32px, 40px, 48px).
 * Features stable React useId association, merged aria-describedby feedback, and token-driven visual styling.
 */
exports.Select = React.forwardRef(function Select(props, ref) {
    const { id, size = 'md', label, helperText, errorMessage, invalid = false, required = false, disabled = false, className, controlClassName, children, ...rest } = props;
    // Development-only guard: Warn when a visible-label strategy is supplied but resolves to an empty/non-rendering value
    if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
        const labelVal = props.label;
        if ('label' in props &&
            (labelVal === null ||
                labelVal === undefined ||
                labelVal === false ||
                (typeof labelVal === 'string' && labelVal.trim() === ''))) {
            console.warn('[Airdata Design System] Select: Provided `label` is empty or non-rendering. An accessible name must provide meaningful text for assistive technologies.');
        }
    }
    // Stable React 18 ID generation for SSR hydration consistency
    const reactId = React.useId();
    const controlId = id || reactId;
    // Effective invalid rule: explicit invalid=true OR meaningful errorMessage exists
    const effectiveInvalid = Boolean(invalid || (typeof errorMessage === 'string' ? errorMessage.trim().length > 0 : Boolean(errorMessage)));
    const helperId = `${controlId}-helper`;
    const errorId = `${controlId}-error`;
    // Merge consumer-provided aria-describedby with helper and error IDs without overriding
    const describedByParts = [
        rest['aria-describedby'],
        helperText ? helperId : undefined,
        effectiveInvalid && errorMessage ? errorId : undefined,
    ]
        .filter(Boolean)
        .join(' ');
    const ariaDescribedBy = describedByParts
        ? Array.from(new Set(describedByParts.split(/\s+/))).join(' ')
        : undefined;
    const selectWrapperClasses = (0, clsx_1.clsx)('ds-select', `ds-select--${size}`, {
        'ds-select--invalid': effectiveInvalid,
        'ds-select--disabled': disabled,
    });
    const controlClasses = (0, clsx_1.clsx)('ds-select__control', `ds-select__control--${size}`, {
        'ds-select__control--invalid': effectiveInvalid,
        'ds-select__control--disabled': disabled,
    }, controlClassName);
    return ((0, jsx_runtime_1.jsx)(FieldShell_1.FieldShell, { size: size, label: label, controlId: controlId, helperText: helperText, errorMessage: errorMessage, isInvalid: effectiveInvalid, required: required, disabled: disabled, className: className, children: (0, jsx_runtime_1.jsxs)("div", { className: selectWrapperClasses, children: [(0, jsx_runtime_1.jsx)("select", { ref: ref, ...rest, id: controlId, disabled: disabled, required: required, "aria-invalid": effectiveInvalid ? 'true' : undefined, "aria-describedby": ariaDescribedBy, className: controlClasses, children: children }), (0, jsx_runtime_1.jsx)("svg", { className: "ds-select__chevron", "aria-hidden": "true", focusable: "false", viewBox: "0 0 16 16", fill: "none", xmlns: "http://www.w3.org/2000/svg", children: (0, jsx_runtime_1.jsx)("path", { d: "M3.5 6L8 10.5L12.5 6", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }) })] }) }));
});
exports.Select.displayName = 'Select';
//# sourceMappingURL=Select.js.map