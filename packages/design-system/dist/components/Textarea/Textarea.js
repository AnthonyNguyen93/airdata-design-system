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
exports.Textarea = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = require("clsx");
const FieldShell_1 = require("../_internal/FieldShell");
require("./Textarea.css");
const DEFAULT_ROWS = {
    sm: 2,
    md: 3,
    lg: 4,
};
/**
 * Airdata Design System — Textarea Component
 *
 * Multi-line text entry field adhering to Phase 02A accessibility contract.
 * Renders a native `<textarea>` element with vertical resize by default,
 * token-derived min-heights from locked spacing primitives, and stable React useId association.
 */
exports.Textarea = React.forwardRef(function Textarea(props, ref) {
    const { id, size = 'md', resize = 'vertical', rows, label, helperText, errorMessage, invalid = false, required = false, disabled = false, readOnly = false, className, controlClassName, ...rest } = props;
    // Development-only guard: Warn when a visible-label strategy is supplied but resolves to an empty/non-rendering value
    if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
        const labelVal = props.label;
        if ('label' in props &&
            (labelVal === null ||
                labelVal === undefined ||
                labelVal === false ||
                (typeof labelVal === 'string' && labelVal.trim() === ''))) {
            console.warn('[Airdata Design System] Textarea: Provided `label` is empty or non-rendering. An accessible name must provide meaningful text for assistive technologies.');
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
    const effectiveRows = rows ?? DEFAULT_ROWS[size];
    const textareaClasses = (0, clsx_1.clsx)('ds-textarea', `ds-textarea--${size}`, `ds-textarea--resize-${resize}`, {
        'ds-textarea--invalid': effectiveInvalid,
        'ds-textarea--disabled': disabled,
        'ds-textarea--readonly': readOnly,
    }, controlClassName);
    return ((0, jsx_runtime_1.jsx)(FieldShell_1.FieldShell, { size: size, label: label, controlId: controlId, helperText: helperText, errorMessage: errorMessage, isInvalid: effectiveInvalid, required: required, disabled: disabled, readOnly: readOnly, className: className, children: (0, jsx_runtime_1.jsx)("textarea", { ref: ref, ...rest, id: controlId, rows: effectiveRows, disabled: disabled, required: required, readOnly: readOnly, "aria-invalid": effectiveInvalid ? 'true' : undefined, "aria-describedby": ariaDescribedBy, className: textareaClasses }) }));
});
exports.Textarea.displayName = 'Textarea';
//# sourceMappingURL=Textarea.js.map