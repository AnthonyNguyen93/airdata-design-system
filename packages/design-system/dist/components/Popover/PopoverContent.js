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
exports.PopoverContent = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const PopoverContext_1 = require("./PopoverContext");
const Portal_1 = require("../_internal/Portal");
const usePositioning_1 = require("../_internal/usePositioning");
const useOutsidePointer_1 = require("../_internal/useOutsidePointer");
const useEscapeKey_1 = require("../_internal/useEscapeKey");
const Slot_1 = require("../_internal/Slot");
const FOCUSABLE_SELECTOR = 'a[href], area[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, object, embed, [tabindex]:not([tabindex="-1"]), [contenteditable]';
exports.PopoverContent = React.forwardRef(function PopoverContent({ side = 'bottom', align = 'center', offset = 8, children, className, style, autoFocus = false, tabIndex = -1, ...restProps }, forwardedRef) {
    const { isOpen, close, closeAndRestoreFocus, triggerRef, contentRef, contentId } = (0, PopoverContext_1.usePopoverContext)();
    (0, useOutsidePointer_1.useOutsidePointer)({
        enabled: isOpen,
        refs: [triggerRef, contentRef],
        onOutsidePointer: () => {
            close();
        },
    });
    (0, useEscapeKey_1.useEscapeKey)(isOpen, () => {
        closeAndRestoreFocus();
    });
    const position = (0, usePositioning_1.usePositioning)({
        triggerRef,
        contentRef,
        side,
        align,
        offset,
        enabled: isOpen,
    });
    React.useEffect(() => {
        if (isOpen && autoFocus && contentRef.current) {
            const focusable = contentRef.current.querySelectorAll(FOCUSABLE_SELECTOR);
            const firstInteractive = Array.from(focusable).find(el => el.offsetParent !== null || el === document.activeElement);
            if (firstInteractive) {
                firstInteractive.focus();
            }
            else {
                contentRef.current.focus();
            }
        }
    }, [isOpen, autoFocus, contentRef]);
    if (process.env.NODE_ENV !== 'production') {
        if (restProps.role === 'dialog') {
            const hasName = Boolean(restProps['aria-label'] || restProps['aria-labelledby']);
            if (!hasName) {
                console.warn('Airdata Popover: When role="dialog" is explicitly supplied to PopoverContent, an accessible name must be provided via aria-label or aria-labelledby.');
            }
        }
    }
    if (!isOpen)
        return null;
    const mergedRef = (0, Slot_1.mergeRefs)(forwardedRef, contentRef);
    return ((0, jsx_runtime_1.jsx)(Portal_1.Portal, { children: (0, jsx_runtime_1.jsx)("div", { ref: mergedRef, id: contentId, tabIndex: tabIndex, className: (0, clsx_1.default)('ds-popover-content', `ds-popover-content--${position.actualSide}`, `ds-popover-content--align-${position.actualAlign}`, className), style: {
                position: 'fixed',
                top: `${position.y}px`,
                left: `${position.x}px`,
                ...style,
            }, ...restProps, children: children }) }));
});
//# sourceMappingURL=PopoverContent.js.map