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
exports.Menu = Menu;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const MenuContext_1 = require("./MenuContext");
function Menu({ open: controlledOpen, defaultOpen = false, onOpenChange, children, }) {
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
    const isControlled = controlledOpen !== undefined;
    const isOpen = isControlled ? controlledOpen : uncontrolledOpen;
    const triggerRef = React.useRef(null);
    const contentRef = React.useRef(null);
    const contentId = React.useId();
    const [items, setItems] = React.useState([]);
    const [focusedIndex, setFocusedIndex] = React.useState(-1);
    const setIsOpen = React.useCallback((nextOpen) => {
        if (!isControlled) {
            setUncontrolledOpen(nextOpen);
        }
        onOpenChange?.(nextOpen);
        if (!nextOpen) {
            setFocusedIndex(-1);
        }
    }, [isControlled, onOpenChange]);
    const toggleOpen = React.useCallback(() => {
        setIsOpen(!isOpen);
    }, [isOpen, setIsOpen]);
    const close = React.useCallback(() => {
        setIsOpen(false);
    }, [setIsOpen]);
    const closeAndRestoreFocus = React.useCallback(() => {
        setIsOpen(false);
        triggerRef.current?.focus();
    }, [setIsOpen]);
    const registerItem = React.useCallback((item) => {
        setItems(prev => {
            const idx = prev.findIndex(i => i.id === item.id);
            if (idx >= 0) {
                const copy = [...prev];
                copy[idx] = item;
                return copy;
            }
            return [...prev, item];
        });
    }, []);
    const unregisterItem = React.useCallback((id) => {
        setItems(prev => prev.filter(i => i.id !== id));
    }, []);
    // When menu opens, automatically focus the first enabled item
    React.useEffect(() => {
        if (isOpen && items.length > 0 && focusedIndex === -1) {
            const firstEnabled = items.findIndex(i => !i.disabled);
            if (firstEnabled >= 0) {
                setFocusedIndex(firstEnabled);
            }
        }
    }, [isOpen, items, focusedIndex]);
    // Sync actual DOM focus to focused item
    React.useEffect(() => {
        if (isOpen && focusedIndex >= 0 && items[focusedIndex]?.ref.current) {
            items[focusedIndex].ref.current?.focus();
        }
    }, [isOpen, focusedIndex, items]);
    const contextValue = React.useMemo(() => ({
        isOpen,
        setIsOpen,
        toggleOpen,
        triggerRef,
        contentRef,
        contentId,
        focusedIndex,
        setFocusedIndex,
        items,
        registerItem,
        unregisterItem,
        close,
        closeAndRestoreFocus,
    }), [
        isOpen,
        setIsOpen,
        toggleOpen,
        contentId,
        focusedIndex,
        items,
        registerItem,
        unregisterItem,
        close,
        closeAndRestoreFocus,
    ]);
    return ((0, jsx_runtime_1.jsx)(MenuContext_1.MenuContext.Provider, { value: contextValue, children: children }));
}
//# sourceMappingURL=Menu.js.map