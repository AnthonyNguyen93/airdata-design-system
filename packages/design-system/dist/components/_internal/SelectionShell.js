"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SelectionShell = SelectionShell;
const jsx_runtime_1 = require("react/jsx-runtime");
const clsx_1 = require("clsx");
require("./SelectionShell.css");
/**
 * Airdata Design System — Internal Shared Selection Shell
 *
 * Private, unexported internal support infrastructure for Checkbox, Radio, and Switch layout composition.
 * Not a public Selection component; do NOT expose or export a public Selection API.
 * Renders the visible <label>, associated required marker, control container,
 * and helper/error feedback messages with stable ID associations.
 */
function SelectionShell({ size = 'md', label, controlId, helperText, errorMessage, isInvalid = false, required = false, disabled = false, className, children, }) {
    const helperId = `${controlId}-helper`;
    const errorId = `${controlId}-error`;
    const hasVisibleLabel = label !== undefined &&
        label !== null &&
        label !== false &&
        label !== '';
    const rootClasses = (0, clsx_1.clsx)('ds-selection', `ds-selection--${size}`, {
        'ds-selection--invalid': isInvalid,
        'ds-selection--disabled': disabled,
        'ds-selection--has-label': hasVisibleLabel,
    }, className);
    const feedbackContent = helperText || (isInvalid && errorMessage) ? ((0, jsx_runtime_1.jsxs)("div", { className: "ds-selection__feedback", children: [isInvalid && errorMessage && ((0, jsx_runtime_1.jsx)("p", { id: errorId, className: "ds-selection__error", children: errorMessage })), helperText && ((0, jsx_runtime_1.jsx)("p", { id: helperId, className: "ds-selection__helper", children: helperText }))] })) : null;
    if (hasVisibleLabel) {
        return ((0, jsx_runtime_1.jsxs)("div", { className: rootClasses, children: [(0, jsx_runtime_1.jsxs)("label", { htmlFor: controlId, className: "ds-selection__main", children: [(0, jsx_runtime_1.jsx)("span", { className: "ds-selection__control", children: children }), (0, jsx_runtime_1.jsxs)("span", { className: "ds-selection__label", children: [(0, jsx_runtime_1.jsx)("span", { className: "ds-selection__label-text", children: label }), required && ((0, jsx_runtime_1.jsx)("span", { className: "ds-selection__required-marker", "aria-hidden": "true", children: "*" }))] })] }), feedbackContent] }));
    }
    return ((0, jsx_runtime_1.jsxs)("div", { className: rootClasses, children: [(0, jsx_runtime_1.jsx)("div", { className: "ds-selection__main", children: (0, jsx_runtime_1.jsx)("span", { className: "ds-selection__control", children: children }) }), feedbackContent] }));
}
//# sourceMappingURL=SelectionShell.js.map