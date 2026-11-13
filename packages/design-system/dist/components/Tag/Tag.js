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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Tag = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const DefaultCloseIcon = () => ((0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 10 10", width: "10", height: "10", fill: "currentColor", "aria-hidden": "true", style: { display: 'block' }, children: (0, jsx_runtime_1.jsx)("path", { d: "M1.41 0L0 1.41 3.59 5 0 8.59 1.41 10 5 6.41 8.59 10 10 8.59 6.41 5 10 1.41 8.59 0 5 3.59z" }) }));
exports.Tag = React.forwardRef(({ color = 'volcano', icon, closable = false, closeAriaLabel = 'Đóng thẻ', closeIcon, disabled = false, visible, onClose, children, className, style, ...restProps }, ref) => {
    const [internalVisible, setInternalVisible] = React.useState(true);
    const tagRef = React.useRef(null);
    // Merge internal ref with forwarded ref
    React.useImperativeHandle(ref, () => tagRef.current);
    const isVisible = visible !== undefined ? visible : internalVisible;
    if (!isVisible) {
        return null;
    }
    const handleClose = (e) => {
        e.stopPropagation();
        if (disabled)
            return;
        // Xử lý focus chuyển tiếp khi thẻ bị đóng/xóa
        const tagEl = tagRef.current;
        if (tagEl && (document.activeElement === tagEl || tagEl.contains(document.activeElement))) {
            const nextSibling = tagEl.nextElementSibling;
            const prevSibling = tagEl.previousElementSibling;
            const parent = tagEl.parentElement;
            // Ưu tiên: nút bấm/phần tử nhận focus bên trong thẻ liền kề
            const nextTarget = nextSibling?.querySelector('button:not([disabled]), [tabindex="0"], a[href], input:not([disabled])') || (nextSibling && nextSibling.tabIndex >= 0 ? nextSibling : null);
            const prevTarget = prevSibling?.querySelector('button:not([disabled]), [tabindex="0"], a[href], input:not([disabled])') || (prevSibling && prevSibling.tabIndex >= 0 ? prevSibling : null);
            const target = nextTarget || prevTarget;
            const executeFocus = () => {
                if (target && document.contains(target) && typeof target.focus === 'function') {
                    target.focus();
                }
                else if (parent && document.contains(parent)) {
                    const fallbackInParent = parent.querySelector('button:not([disabled]), [tabindex="0"], a[href], input:not([disabled])');
                    if (fallbackInParent && typeof fallbackInParent.focus === 'function') {
                        fallbackInParent.focus();
                    }
                    else if (typeof parent.focus === 'function') {
                        if (parent.getAttribute('tabindex') === null) {
                            parent.setAttribute('tabindex', '-1');
                        }
                        parent.focus();
                    }
                }
            };
            if (typeof requestAnimationFrame === 'function') {
                requestAnimationFrame(executeFocus);
            }
            else {
                setTimeout(executeFocus, 0);
            }
        }
        if (visible === undefined) {
            setInternalVisible(false);
        }
        onClose?.(e);
    };
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
            e.preventDefault();
            handleClose(e);
        }
    };
    const colorClass = `ds-tag--${color}`;
    const disabledClass = disabled ? 'ds-tag--disabled' : undefined;
    return ((0, jsx_runtime_1.jsxs)("span", { ref: tagRef, className: [
            'ds-tag',
            colorClass,
            disabledClass,
            className,
        ]
            .filter(Boolean)
            .join(' '), style: style, "aria-disabled": disabled ? 'true' : undefined, ...restProps, children: [icon && (0, jsx_runtime_1.jsx)("span", { className: "ds-tag__icon", children: icon }), (0, jsx_runtime_1.jsx)("span", { className: "ds-tag__content", children: children }), closable && !disabled && ((0, jsx_runtime_1.jsx)("button", { type: "button", className: "ds-tag__close", "aria-label": closeAriaLabel, onClick: handleClose, onKeyDown: handleKeyDown, children: closeIcon || (0, jsx_runtime_1.jsx)(DefaultCloseIcon, {}) }))] }));
});
exports.Tag.displayName = 'Tag';
//# sourceMappingURL=Tag.js.map