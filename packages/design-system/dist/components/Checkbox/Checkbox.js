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
exports.Checkbox = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = require("clsx");
const SelectionShell_1 = require("../_internal/SelectionShell");
require("./Checkbox.css");
/**
 * Safe isomorphic layout effect that avoids SSR warnings in Next.js App Router
 */
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;
/**
 * Utility to compose multiple refs (supporting callback refs and object refs)
 */
function useComposedRefs(...refs) {
    return React.useCallback((node) => {
        refs.forEach((r) => {
            if (!r)
                return;
            if (typeof r === 'function') {
                r(node);
            }
            else {
                r.current = node;
            }
        });
    }, refs // eslint-disable-line react-hooks/exhaustive-deps
    );
}
/**
 * Airdata Design System — Checkbox Component
 *
 * Production-ready binary and indeterminate selection control adhering to Phase 02A contract.
 * Uses a native `<input type="checkbox">` with DOM property synchronization for `.indeterminate`,
 * wrapped in an internal SelectionShell for accessible labeling and description association.
 */
exports.Checkbox = React.forwardRef(function Checkbox(props, ref) {
    const { id, size = 'md', label, helperText, errorMessage, invalid = false, indeterminate = false, required = false, disabled = false, className, controlClassName, ...rest } = props;
    // Development-only guard: Warn when a visible-label strategy is supplied but resolves to an empty/non-rendering value
    if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
        const labelVal = props.label;
        if ('label' in props &&
            (labelVal === null ||
                labelVal === undefined ||
                labelVal === false ||
                (typeof labelVal === 'string' && labelVal.trim() === ''))) {
            console.warn('[Airdata Design System] Checkbox: Provided `label` is empty or non-rendering. An accessible name must provide meaningful text for assistive technologies.');
        }
    }
    // Stable React 18 ID generation
    const reactId = React.useId();
    const controlId = id || reactId;
    // Ref composition and indeterminate DOM property synchronization
    const internalRef = React.useRef(null);
    const composedRef = useComposedRefs(ref, internalRef);
    useIsomorphicLayoutEffect(() => {
        if (internalRef.current) {
            internalRef.current.indeterminate = Boolean(indeterminate);
        }
    });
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
    const checkboxClasses = (0, clsx_1.clsx)('ds-checkbox', `ds-checkbox--${size}`, {
        'ds-checkbox--invalid': effectiveInvalid,
        'ds-checkbox--disabled': disabled,
        'ds-checkbox--indeterminate': indeterminate,
    });
    return ((0, jsx_runtime_1.jsx)(SelectionShell_1.SelectionShell, { size: size, label: label, controlId: controlId, helperText: helperText, errorMessage: errorMessage, isInvalid: effectiveInvalid, required: required, disabled: disabled, className: className, children: (0, jsx_runtime_1.jsxs)("span", { className: checkboxClasses, children: [(0, jsx_runtime_1.jsx)("input", { ref: composedRef, ...rest, id: controlId, type: "checkbox", disabled: disabled, required: required, "aria-invalid": effectiveInvalid ? 'true' : undefined, "aria-describedby": ariaDescribedBy, className: (0, clsx_1.clsx)('ds-checkbox__input', controlClassName) }), (0, jsx_runtime_1.jsxs)("span", { className: "ds-checkbox__indicator", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("svg", { className: "ds-checkbox__mark ds-checkbox__mark--check", viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { d: "M3.5 8.5L6.5 11.5L12.5 4.5", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }) }), (0, jsx_runtime_1.jsx)("svg", { className: "ds-checkbox__mark ds-checkbox__mark--dash", viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("line", { x1: "3.5", y1: "8", x2: "12.5", y2: "8", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" }) })] })] }) }));
});
exports.Checkbox.displayName = 'Checkbox';
//# sourceMappingURL=Checkbox.js.map