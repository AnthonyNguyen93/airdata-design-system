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
exports.DialogContent = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const DialogContext_1 = require("./DialogContext");
const Portal_1 = require("../_internal/Portal");
const useFocusTrap_1 = require("../_internal/useFocusTrap");
const useEscapeKey_1 = require("../_internal/useEscapeKey");
const useBodyScrollLock_1 = require("../_internal/useBodyScrollLock");
const Slot_1 = require("../_internal/Slot");
exports.DialogContent = React.forwardRef(function DialogContent({ closeOnOutsideClick = true, closeOnEscape = true, initialFocusRef, children, className, ...restProps }, forwardedRef) {
    const { isOpen, setIsOpen, triggerRef, contentRef, titleId, descriptionId, hasDescription, } = (0, DialogContext_1.useDialogContext)();
    (0, useBodyScrollLock_1.useBodyScrollLock)(isOpen);
    (0, useFocusTrap_1.useFocusTrap)({
        enabled: isOpen,
        containerRef: contentRef,
        initialFocusRef,
        returnFocusRef: triggerRef,
    });
    (0, useEscapeKey_1.useEscapeKey)(isOpen && closeOnEscape, () => {
        setIsOpen(false);
    });
    const handleBackdropClick = (event) => {
        if (closeOnOutsideClick && event.target === event.currentTarget) {
            setIsOpen(false);
        }
    };
    if (!isOpen)
        return null;
    const mergedRef = (0, Slot_1.mergeRefs)(forwardedRef, contentRef);
    return ((0, jsx_runtime_1.jsx)(Portal_1.Portal, { children: (0, jsx_runtime_1.jsx)("div", { className: "ds-dialog-backdrop", onClick: handleBackdropClick, children: (0, jsx_runtime_1.jsx)("div", { ref: mergedRef, role: "dialog", "aria-modal": "true", "aria-labelledby": titleId, "aria-describedby": hasDescription ? descriptionId : undefined, tabIndex: -1, className: (0, clsx_1.default)('ds-dialog-content', className), onClick: e => e.stopPropagation(), ...restProps, children: children }) }) }));
});
//# sourceMappingURL=DialogContent.js.map