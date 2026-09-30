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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MenuItem = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const MenuContext_1 = require("./MenuContext");
const Slot_1 = require("../_internal/Slot");
exports.MenuItem = React.forwardRef(function MenuItem({ disabled = false, destructive = false, icon, shortcut, onSelect, children, className, onClick, onKeyDown, onMouseEnter, ...restProps }, forwardedRef) {
    const { registerItem, unregisterItem, items, focusedIndex, setFocusedIndex, closeAndRestoreFocus, } = (0, MenuContext_1.useMenuContext)();
    const id = React.useId();
    const itemRef = React.useRef(null);
    React.useEffect(() => {
        registerItem({ id, ref: itemRef, disabled });
        return () => unregisterItem(id);
    }, [id, disabled, registerItem, unregisterItem]);
    const itemIndex = items.findIndex(i => i.id === id);
    const isFocused = focusedIndex === itemIndex;
    const handleClick = (event) => {
        if (disabled)
            return;
        onClick?.(event);
        onSelect?.();
        closeAndRestoreFocus();
    };
    const handleKeyDown = (event) => {
        if (disabled)
            return;
        onKeyDown?.(event);
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onSelect?.();
            closeAndRestoreFocus();
        }
    };
    const handleMouseEnter = (event) => {
        onMouseEnter?.(event);
        if (!disabled && itemIndex >= 0) {
            setFocusedIndex(itemIndex);
        }
    };
    const mergedRef = (0, Slot_1.mergeRefs)(forwardedRef, itemRef);
    return ((0, jsx_runtime_1.jsxs)("button", { ref: mergedRef, type: "button", role: "menuitem", disabled: disabled, "aria-disabled": disabled, tabIndex: isFocused ? 0 : -1, onClick: handleClick, onKeyDown: handleKeyDown, onMouseEnter: handleMouseEnter, className: (0, clsx_1.default)('ds-menu-item', destructive && 'ds-menu-item--destructive', isFocused && 'ds-menu-item--focused', className), ...restProps, children: [icon && (0, jsx_runtime_1.jsx)("span", { className: "ds-menu-item__icon", "aria-hidden": "true", children: icon }), (0, jsx_runtime_1.jsx)("span", { className: "ds-menu-item__label", children: children }), shortcut && (0, jsx_runtime_1.jsx)("span", { className: "ds-menu-item__shortcut", "aria-hidden": "true", children: shortcut })] }));
});
//# sourceMappingURL=MenuItem.js.map