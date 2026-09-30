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
exports.Switch = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = require("clsx");
const SelectionShell_1 = require("../_internal/SelectionShell");
require("./Switch.css");
/**
 * Airdata Design System — Switch Component
 *
 * Production-ready instant setting toggle adhering to Phase 02A contract.
 * Uses a native `<input type="checkbox" role="switch">` to preserve native form
 * participation, standard Space-key toggle, and assistive technology switch semantics.
 */
exports.Switch = React.forwardRef(function Switch(props, ref) {
    const { id, size = 'md', label, helperText, errorMessage, invalid = false, required = false, disabled = false, className, controlClassName, ...rest } = props;
    // Development-only guard: Warn when a visible-label strategy is supplied but resolves to an empty/non-rendering value
    if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
        const labelVal = props.label;
        if ('label' in props &&
            (labelVal === null ||
                labelVal === undefined ||
                labelVal === false ||
                (typeof labelVal === 'string' && labelVal.trim() === ''))) {
            console.warn('[Airdata Design System] Switch: Provided `label` is empty or non-rendering. An accessible name must provide meaningful text for assistive technologies.');
        }
    }
    // Stable React 18 ID generation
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
    const switchClasses = (0, clsx_1.clsx)('ds-switch', `ds-switch--${size}`, {
        'ds-switch--invalid': effectiveInvalid,
        'ds-switch--disabled': disabled,
    });
    return ((0, jsx_runtime_1.jsx)(SelectionShell_1.SelectionShell, { size: size, label: label, controlId: controlId, helperText: helperText, errorMessage: errorMessage, isInvalid: effectiveInvalid, required: required, disabled: disabled, className: className, children: (0, jsx_runtime_1.jsxs)("span", { className: switchClasses, children: [(0, jsx_runtime_1.jsx)("input", { ref: ref, ...rest, id: controlId, type: "checkbox", role: "switch", disabled: disabled, required: required, "aria-invalid": effectiveInvalid ? 'true' : undefined, "aria-describedby": ariaDescribedBy, className: (0, clsx_1.clsx)('ds-switch__input', controlClassName) }), (0, jsx_runtime_1.jsx)("span", { className: "ds-switch__track", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("span", { className: "ds-switch__thumb" }) })] }) }));
});
exports.Switch.displayName = 'Switch';
//# sourceMappingURL=Switch.js.map