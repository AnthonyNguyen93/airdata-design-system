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
exports.Drawer = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const Portal_1 = require("../_internal/Portal");
const useBodyScrollLock_1 = require("../_internal/useBodyScrollLock");
const useFocusTrap_1 = require("../_internal/useFocusTrap");
const useEscapeKey_1 = require("../_internal/useEscapeKey");
const Button_1 = require("../Button");
function CloseIcon() {
    return ((0, jsx_runtime_1.jsx)("svg", { width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { d: "M11 3L3 11M3 3l8 8" }) }));
}
function normalizeDimension(val, fallback = 380) {
    if (val === undefined || val === null)
        return typeof fallback === 'number' ? `${fallback}px` : fallback;
    return typeof val === 'number' ? `${val}px` : val;
}
exports.Drawer = React.forwardRef(({ open: controlledOpen, defaultOpen = false, onClose, title, placement = 'right', width, height, closable = true, closeIcon, mask = true, maskClosable = true, keyboard = true, footer, extra, onConfirm, onCancel, confirmText = 'Xác nhận', cancelText = 'Hủy', confirmLoading = false, initialFocusRef, triggerRef, destroyOnClose = true, children, className, style, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledby, 'aria-describedby': ariaDescribedby, ...restProps }, ref) => {
    const isControlled = controlledOpen !== undefined;
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
    const isOpen = isControlled ? controlledOpen : uncontrolledOpen;
    const drawerRef = React.useRef(null);
    const lastActiveElementRef = React.useRef(null);
    const titleId = React.useId();
    // Lưu lại phần tử đang được focus trước khi mở Drawer để trả lại focus khi đóng
    React.useEffect(() => {
        if (isOpen) {
            lastActiveElementRef.current = document.activeElement;
        }
    }, [isOpen]);
    const handleClose = React.useCallback(() => {
        if (!isControlled) {
            setUncontrolledOpen(false);
        }
        onClose?.();
    }, [isControlled, onClose]);
    // Khóa cuộn trang khi Drawer mở
    (0, useBodyScrollLock_1.useBodyScrollLock)(isOpen);
    // Bẫy tiêu điểm (Focus Trap) trong phạm vi Drawer
    (0, useFocusTrap_1.useFocusTrap)({
        enabled: isOpen,
        containerRef: drawerRef,
        initialFocusRef,
        returnFocusRef: triggerRef || lastActiveElementRef,
    });
    // Đóng khi nhấn phím Escape
    (0, useEscapeKey_1.useEscapeKey)(isOpen && keyboard, handleClose);
    const handleBackdropClick = (e) => {
        if (maskClosable && e.target === e.currentTarget) {
            handleClose();
        }
    };
    if (!isOpen && destroyOnClose) {
        return null;
    }
    const isHorizontal = placement === 'right' || placement === 'left';
    const dimensionStyle = isHorizontal
        ? { width: normalizeDimension(width, 380) }
        : { height: normalizeDimension(height, 380) };
    const drawerPlacementClass = `ds-drawer--${placement}`;
    const resolvedTitleId = title ? titleId : undefined;
    const resolvedAriaLabelledby = ariaLabelledby || resolvedTitleId;
    const showDefaultFooter = footer === undefined && (onConfirm !== undefined || onCancel !== undefined);
    return ((0, jsx_runtime_1.jsxs)(Portal_1.Portal, { children: [mask && isOpen && ((0, jsx_runtime_1.jsx)("div", { className: "ds-drawer-mask", onClick: handleBackdropClick, "aria-hidden": "true" })), (0, jsx_runtime_1.jsxs)("div", { ref: (node) => {
                    drawerRef.current = node;
                    if (typeof ref === 'function') {
                        ref(node);
                    }
                    else if (ref) {
                        ref.current = node;
                    }
                }, role: "dialog", "aria-modal": isOpen ? 'true' : undefined, "aria-label": ariaLabel, "aria-labelledby": resolvedAriaLabelledby, "aria-describedby": ariaDescribedby, tabIndex: -1, hidden: !isOpen, "aria-hidden": !isOpen ? 'true' : undefined, className: ['ds-drawer', drawerPlacementClass, className].filter(Boolean).join(' '), style: {
                    ...dimensionStyle,
                    ...style,
                    ...(!isOpen ? { display: 'none' } : {}),
                }, ...restProps, children: [(title || closable || extra) && ((0, jsx_runtime_1.jsxs)("div", { className: "ds-drawer__header", children: [title && ((0, jsx_runtime_1.jsx)("h2", { id: resolvedTitleId, className: "ds-drawer__title", children: title })), extra && (0, jsx_runtime_1.jsx)("div", { className: "ds-drawer__header-extra", children: extra }), closable && ((0, jsx_runtime_1.jsx)("button", { type: "button", "aria-label": "\u0110\u00F3ng", className: "ds-drawer__close-btn", onClick: handleClose, children: closeIcon || (0, jsx_runtime_1.jsx)(CloseIcon, {}) }))] })), (0, jsx_runtime_1.jsx)("div", { className: "ds-drawer__body", children: children }), footer !== undefined && footer !== null && ((0, jsx_runtime_1.jsx)("div", { className: "ds-drawer__footer", children: footer })), showDefaultFooter && ((0, jsx_runtime_1.jsxs)("div", { className: "ds-drawer__footer", children: [(0, jsx_runtime_1.jsx)(Button_1.Button, { variant: "secondary", size: "md", onClick: () => {
                                    onCancel?.();
                                    handleClose();
                                }, children: cancelText }), (0, jsx_runtime_1.jsx)(Button_1.Button, { variant: "primary", size: "md", loading: confirmLoading, onClick: () => {
                                    onConfirm?.();
                                }, children: confirmText })] }))] })] }));
});
exports.Drawer.displayName = 'Drawer';
//# sourceMappingURL=Drawer.js.map