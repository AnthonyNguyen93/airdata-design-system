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
exports.DialogClose = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const DialogContext_1 = require("./DialogContext");
const Slot_1 = require("../_internal/Slot");
exports.DialogClose = React.forwardRef(function DialogClose({ asChild = false, children, className, ...restProps }, forwardedRef) {
    const { setIsOpen } = (0, DialogContext_1.useDialogContext)();
    const handleClick = (0, Slot_1.composeEventHandlers)(restProps.onClick, () => {
        setIsOpen(false);
    });
    if (asChild && React.isValidElement(children)) {
        const childProps = children.props;
        return React.cloneElement(children, {
            ...restProps,
            ref: forwardedRef,
            className: (0, clsx_1.default)(childProps.className, className),
            onClick: (0, Slot_1.composeEventHandlers)(childProps.onClick, handleClick),
        });
    }
    return ((0, jsx_runtime_1.jsx)("button", { ref: forwardedRef, type: "button", className: (0, clsx_1.default)('ds-dialog-close', className), ...restProps, onClick: handleClick, children: children || 'Close' }));
});
//# sourceMappingURL=DialogClose.js.map