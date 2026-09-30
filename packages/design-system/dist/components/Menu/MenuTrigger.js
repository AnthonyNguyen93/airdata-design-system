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
exports.MenuTrigger = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const MenuContext_1 = require("./MenuContext");
const Slot_1 = require("../_internal/Slot");
exports.MenuTrigger = React.forwardRef(function MenuTrigger({ asChild = false, children, className, ...restProps }, forwardedRef) {
    const { isOpen, toggleOpen, setIsOpen, triggerRef, contentId, items, setFocusedIndex } = (0, MenuContext_1.useMenuContext)();
    const mergedRef = (0, Slot_1.mergeRefs)(forwardedRef, triggerRef);
    const handleClick = (0, Slot_1.composeEventHandlers)(restProps.onClick, () => {
        toggleOpen();
    });
    const handleKeyDown = (0, Slot_1.composeEventHandlers)(restProps.onKeyDown, (event) => {
        if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setIsOpen(true);
            const firstEnabled = items.findIndex(i => !i.disabled);
            if (firstEnabled >= 0) {
                setFocusedIndex(firstEnabled);
            }
        }
        else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setIsOpen(true);
            const lastEnabled = [...items].reverse().find(i => !i.disabled);
            if (lastEnabled) {
                const idx = items.findIndex(i => i.id === lastEnabled.id);
                setFocusedIndex(idx);
            }
        }
    });
    const triggerProps = {
        ...restProps,
        ref: mergedRef,
        'aria-haspopup': 'menu',
        'aria-expanded': isOpen,
        'aria-controls': isOpen ? contentId : undefined,
        onClick: handleClick,
        onKeyDown: handleKeyDown,
    };
    if (asChild && React.isValidElement(children)) {
        const childProps = children.props;
        return React.cloneElement(children, {
            ...triggerProps,
            ref: (0, Slot_1.mergeRefs)(mergedRef, children.ref),
            className: (0, clsx_1.default)(childProps.className, className),
            'aria-haspopup': 'menu',
            'aria-expanded': isOpen,
            'aria-controls': isOpen ? contentId : undefined,
            onClick: (0, Slot_1.composeEventHandlers)(childProps.onClick, handleClick),
            onKeyDown: (0, Slot_1.composeEventHandlers)(childProps.onKeyDown, handleKeyDown),
        });
    }
    return ((0, jsx_runtime_1.jsx)("button", { type: "button", className: (0, clsx_1.default)('ds-menu-trigger', className), ...triggerProps, children: children }));
});
//# sourceMappingURL=MenuTrigger.js.map