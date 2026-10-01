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
exports.MenuContent = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const MenuContext_1 = require("./MenuContext");
const Portal_1 = require("../_internal/Portal");
const usePositioning_1 = require("../_internal/usePositioning");
const useOutsidePointer_1 = require("../_internal/useOutsidePointer");
const useEscapeKey_1 = require("../_internal/useEscapeKey");
const Slot_1 = require("../_internal/Slot");
exports.MenuContent = React.forwardRef(function MenuContent({ side = 'bottom', align = 'start', offset = 4, children, className, style, ...restProps }, forwardedRef) {
    const { isOpen, triggerRef, contentRef, contentId, items, focusedIndex, setFocusedIndex, close, closeAndRestoreFocus, } = (0, MenuContext_1.useMenuContext)();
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
    const handleKeyDown = (event) => {
        if (!isOpen || items.length === 0)
            return;
        const enabledIndices = items
            .map((item, idx) => (!item.disabled ? idx : -1))
            .filter(idx => idx !== -1);
        if (enabledIndices.length === 0)
            return;
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            const currentPos = enabledIndices.indexOf(focusedIndex);
            const nextPos = (currentPos + 1) % enabledIndices.length;
            setFocusedIndex(enabledIndices[nextPos]);
        }
        else if (event.key === 'ArrowUp') {
            event.preventDefault();
            const currentPos = enabledIndices.indexOf(focusedIndex);
            const prevPos = (currentPos - 1 + enabledIndices.length) % enabledIndices.length;
            setFocusedIndex(enabledIndices[prevPos]);
        }
        else if (event.key === 'Home') {
            event.preventDefault();
            setFocusedIndex(enabledIndices[0]);
        }
        else if (event.key === 'End') {
            event.preventDefault();
            setFocusedIndex(enabledIndices[enabledIndices.length - 1]);
        }
        else if (event.key === 'Tab') {
            closeAndRestoreFocus();
        }
    };
    if (!isOpen)
        return null;
    const mergedRef = (0, Slot_1.mergeRefs)(forwardedRef, contentRef);
    return ((0, jsx_runtime_1.jsx)(Portal_1.Portal, { children: (0, jsx_runtime_1.jsx)("div", { ref: mergedRef, id: contentId, role: "menu", tabIndex: -1, onKeyDown: handleKeyDown, className: (0, clsx_1.default)('ds-menu-content', `ds-menu-content--${position.actualSide}`, `ds-menu-content--align-${position.actualAlign}`, className), style: {
                position: 'fixed',
                top: `${position.y}px`,
                left: `${position.x}px`,
                ...style,
            }, ...restProps, children: children }) }));
});
//# sourceMappingURL=MenuContent.js.map