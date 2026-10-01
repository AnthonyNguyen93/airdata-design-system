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
exports.TooltipTrigger = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const TooltipContext_1 = require("./TooltipContext");
const Slot_1 = require("../_internal/Slot");
exports.TooltipTrigger = React.forwardRef(function TooltipTrigger({ asChild = false, children, className, ...restProps }, forwardedRef) {
    const { isOpen, triggerRef, contentId, disabled, openWithDelay, closeImmediately, setIsOpen, } = (0, TooltipContext_1.useTooltipContext)();
    const mergedRef = (0, Slot_1.mergeRefs)(forwardedRef, triggerRef);
    const handlePointerEnter = (0, Slot_1.composeEventHandlers)(restProps.onPointerEnter, () => {
        if (!disabled)
            openWithDelay();
    });
    const handlePointerLeave = (0, Slot_1.composeEventHandlers)(restProps.onPointerLeave, () => {
        closeImmediately();
    });
    const handleFocus = (0, Slot_1.composeEventHandlers)(restProps.onFocus, () => {
        if (!disabled)
            setIsOpen(true);
    });
    const handleBlur = (0, Slot_1.composeEventHandlers)(restProps.onBlur, () => {
        closeImmediately();
    });
    const handleKeyDown = (0, Slot_1.composeEventHandlers)(restProps.onKeyDown, (event) => {
        if (event.key === 'Escape') {
            closeImmediately();
        }
    });
    const triggerProps = {
        ...restProps,
        ref: mergedRef,
        'aria-describedby': isOpen ? contentId : undefined,
        onPointerEnter: handlePointerEnter,
        onPointerLeave: handlePointerLeave,
        onFocus: handleFocus,
        onBlur: handleBlur,
        onKeyDown: handleKeyDown,
    };
    if (asChild && React.isValidElement(children)) {
        const childProps = children.props;
        return React.cloneElement(children, {
            ...triggerProps,
            ref: (0, Slot_1.mergeRefs)(mergedRef, children.ref),
            className: (0, clsx_1.default)(childProps.className, className),
            'aria-describedby': isOpen ? (0, clsx_1.default)(childProps['aria-describedby'], contentId) : childProps['aria-describedby'],
            onPointerEnter: (0, Slot_1.composeEventHandlers)(childProps.onPointerEnter, handlePointerEnter),
            onPointerLeave: (0, Slot_1.composeEventHandlers)(childProps.onPointerLeave, handlePointerLeave),
            onFocus: (0, Slot_1.composeEventHandlers)(childProps.onFocus, handleFocus),
            onBlur: (0, Slot_1.composeEventHandlers)(childProps.onBlur, handleBlur),
            onKeyDown: (0, Slot_1.composeEventHandlers)(childProps.onKeyDown, handleKeyDown),
        });
    }
    return ((0, jsx_runtime_1.jsx)("button", { type: "button", className: (0, clsx_1.default)('ds-tooltip-trigger', className), ...triggerProps, children: children }));
});
//# sourceMappingURL=TooltipTrigger.js.map