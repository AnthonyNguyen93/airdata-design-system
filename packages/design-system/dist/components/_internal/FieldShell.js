"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FieldShell = FieldShell;
const jsx_runtime_1 = require("react/jsx-runtime");
const clsx_1 = require("clsx");
require("./FieldShell.css");
/**
 * Airdata Design System — Internal Shared Field Shell
 *
 * Private, unexported internal support infrastructure for field layout composition.
 * Not a public Field component; do NOT expose or export a public Field API.
 * Renders the visible <label>, associated required marker, control container,
 * and helper/error feedback messages with stable ID associations.
 */
function FieldShell({ size = 'md', label, controlId, helperText, errorMessage, isInvalid = false, required = false, disabled = false, readOnly = false, className, children, }) {
    const helperId = `${controlId}-helper`;
    const errorId = `${controlId}-error`;
    const hasVisibleLabel = label !== undefined &&
        label !== null &&
        label !== false &&
        label !== '';
    const fieldClasses = (0, clsx_1.clsx)('ds-field', `ds-field--${size}`, {
        'ds-field--invalid': isInvalid,
        'ds-field--disabled': disabled,
        'ds-field--readonly': readOnly,
    }, className);
    return ((0, jsx_runtime_1.jsxs)("div", { className: fieldClasses, children: [hasVisibleLabel && ((0, jsx_runtime_1.jsxs)("label", { htmlFor: controlId, className: "ds-field__label", children: [(0, jsx_runtime_1.jsx)("span", { className: "ds-field__label-text", children: label }), required && ((0, jsx_runtime_1.jsx)("span", { className: "ds-field__required-marker", "aria-hidden": "true", children: "*" }))] })), (0, jsx_runtime_1.jsx)("div", { className: "ds-field__control-container", children: children }), (helperText || (isInvalid && errorMessage)) && ((0, jsx_runtime_1.jsxs)("div", { className: "ds-field__feedback", children: [isInvalid && errorMessage && ((0, jsx_runtime_1.jsx)("p", { id: errorId, className: "ds-field__error", children: errorMessage })), helperText && ((0, jsx_runtime_1.jsx)("p", { id: helperId, className: "ds-field__helper", children: helperText }))] }))] }));
}
//# sourceMappingURL=FieldShell.js.map