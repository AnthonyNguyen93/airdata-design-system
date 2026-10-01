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
exports.Popover = Popover;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const PopoverContext_1 = require("./PopoverContext");
function Popover({ open: controlledOpen, defaultOpen = false, onOpenChange, children, }) {
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
    const isControlled = controlledOpen !== undefined;
    const isOpen = isControlled ? controlledOpen : uncontrolledOpen;
    const triggerRef = React.useRef(null);
    const contentRef = React.useRef(null);
    const contentId = React.useId();
    const setIsOpen = React.useCallback((nextOpen) => {
        if (!isControlled) {
            setUncontrolledOpen(nextOpen);
        }
        onOpenChange?.(nextOpen);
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
    const contextValue = React.useMemo(() => ({
        isOpen,
        setIsOpen,
        toggleOpen,
        close,
        closeAndRestoreFocus,
        triggerRef,
        contentRef,
        contentId,
    }), [isOpen, setIsOpen, toggleOpen, close, closeAndRestoreFocus, contentId]);
    return ((0, jsx_runtime_1.jsx)(PopoverContext_1.PopoverContext.Provider, { value: contextValue, children: children }));
}
//# sourceMappingURL=Popover.js.map